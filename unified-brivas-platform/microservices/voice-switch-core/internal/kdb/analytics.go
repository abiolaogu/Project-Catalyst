package kdb

import (
	"fmt"
	"sync"
	"time"

	"github.com/google/uuid"
)

// AnalyticsService provides high-level analytics functions powered by kdb+
type AnalyticsService struct {
	client      *Client
	gateway     *Client
	rdb         *Client
	tickerplant *Client
	mu          sync.RWMutex
	config      *AnalyticsConfig
}

// AnalyticsConfig holds configuration for the analytics service
type AnalyticsConfig struct {
	KdbHost           string
	KdbPort           int
	GatewayHost       string
	GatewayPort       int
	TickerplantHost   string
	TickerplantPort   int
	RdbHost           string
	RdbPort           int
	Enabled           bool
	ConnectionTimeout time.Duration
}

// DefaultAnalyticsConfig returns default analytics configuration
func DefaultAnalyticsConfig() *AnalyticsConfig {
	return &AnalyticsConfig{
		KdbHost:           "localhost",
		KdbPort:           5000,
		GatewayHost:       "localhost",
		GatewayPort:       5010,
		TickerplantHost:   "localhost",
		TickerplantPort:   5011,
		RdbHost:           "localhost",
		RdbPort:           5012,
		Enabled:           true,
		ConnectionTimeout: 30 * time.Second,
	}
}

// NewAnalyticsService creates a new analytics service
func NewAnalyticsService(config *AnalyticsConfig) (*AnalyticsService, error) {
	if config == nil {
		config = DefaultAnalyticsConfig()
	}

	if !config.Enabled {
		return &AnalyticsService{config: config}, nil
	}

	svc := &AnalyticsService{config: config}

	// Connect to gateway (primary endpoint for queries)
	gwConfig := &Config{
		Host:    config.GatewayHost,
		Port:    config.GatewayPort,
		Timeout: config.ConnectionTimeout,
	}
	var err error
	svc.gateway, err = NewClient(gwConfig)
	if err != nil {
		// Gateway optional, fall back to direct connections
		fmt.Printf("Warning: Gateway connection failed: %v\n", err)
	}

	// Connect to tickerplant for publishing
	tpConfig := &Config{
		Host:    config.TickerplantHost,
		Port:    config.TickerplantPort,
		Timeout: config.ConnectionTimeout,
	}
	svc.tickerplant, err = NewClient(tpConfig)
	if err != nil {
		fmt.Printf("Warning: Tickerplant connection failed: %v\n", err)
	}

	// Connect to RDB for real-time queries (fallback if gateway unavailable)
	rdbConfig := &Config{
		Host:    config.RdbHost,
		Port:    config.RdbPort,
		Timeout: config.ConnectionTimeout,
	}
	svc.rdb, err = NewClient(rdbConfig)
	if err != nil {
		fmt.Printf("Warning: RDB connection failed: %v\n", err)
	}

	return svc, nil
}

// Close closes all connections
func (s *AnalyticsService) Close() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	var errs []error
	if s.client != nil {
		if err := s.client.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	if s.gateway != nil {
		if err := s.gateway.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	if s.tickerplant != nil {
		if err := s.tickerplant.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	if s.rdb != nil {
		if err := s.rdb.Close(); err != nil {
			errs = append(errs, err)
		}
	}

	if len(errs) > 0 {
		return fmt.Errorf("close errors: %v", errs)
	}
	return nil
}

// IsEnabled returns whether analytics is enabled
func (s *AnalyticsService) IsEnabled() bool {
	return s.config.Enabled
}

// query executes a query, preferring gateway, falling back to RDB
func (s *AnalyticsService) query(q string) (interface{}, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	if s.gateway != nil {
		return s.gateway.Query(q)
	}
	if s.rdb != nil {
		return s.rdb.Query(q)
	}
	return nil, fmt.Errorf("no available kdb+ connections")
}

// CDRRecord represents a Call Detail Record for kdb+
type CDRRecord struct {
	Time         time.Time
	CallID       uuid.UUID
	AccountID    uuid.UUID
	CarrierID    uuid.UUID
	SourceNumber string
	DestNumber   string
	SourceIP     int32
	DestIP       int32
	Duration     int32
	BillableSecs int32
	Status       string
	SIPCode      int32
	PDD          float64
	RatePerMin   float64
	Cost         float64
	Revenue      float64
	Codec        string
	MOS          float64
	Jitter       float64
	PacketLoss   float64
}

// PublishCDR publishes a CDR to the tickerplant for real-time processing
func (s *AnalyticsService) PublishCDR(cdr *CDRRecord) error {
	if !s.config.Enabled || s.tickerplant == nil {
		return nil
	}

	// Build update message
	q := fmt.Sprintf(
		"`cdr insert (.z.p;%s;%s;%s;`$\"%s\";`$\"%s\";%di;%di;%di;%di;`%s;%di;%.6f;%.6f;%.6f;%.6f;`$\"%s\";%.2f;%.2f;%.2f)",
		formatUUID(cdr.CallID),
		formatUUID(cdr.AccountID),
		formatUUID(cdr.CarrierID),
		cdr.SourceNumber,
		cdr.DestNumber,
		cdr.SourceIP,
		cdr.DestIP,
		cdr.Duration,
		cdr.BillableSecs,
		cdr.Status,
		cdr.SIPCode,
		cdr.PDD,
		cdr.RatePerMin,
		cdr.Cost,
		cdr.Revenue,
		cdr.Codec,
		cdr.MOS,
		cdr.Jitter,
		cdr.PacketLoss,
	)

	return s.tickerplant.Async(q)
}

// PublishCDRBatch publishes multiple CDRs efficiently
func (s *AnalyticsService) PublishCDRBatch(cdrs []*CDRRecord) error {
	if !s.config.Enabled || s.tickerplant == nil || len(cdrs) == 0 {
		return nil
	}

	// For bulk insert, we'd build a table in q format
	// This is a simplified version; production would use proper serialization
	for _, cdr := range cdrs {
		if err := s.PublishCDR(cdr); err != nil {
			return err
		}
	}
	return nil
}

// TrafficStats represents real-time traffic statistics
type TrafficStats struct {
	TotalCalls    int64
	AnsweredCalls int64
	TotalMinutes  float64
	ASR           float64
	ACD           float64
	CPS           float64
	TotalCost     float64
	TotalRevenue  float64
	Margin        float64
}

// GetRealtimeTraffic returns real-time traffic statistics
func (s *AnalyticsService) GetRealtimeTraffic(minutes int) (*TrafficStats, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".analytics.realtimeTraffic[%d]", minutes)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseTrafficStats(result)
}

// CarrierStats represents carrier performance statistics
type CarrierStats struct {
	CarrierID     uuid.UUID
	TotalCalls    int64
	AnsweredCalls int64
	FailedCalls   int64
	TotalMinutes  float64
	ASR           float64
	ACD           float64
	AvgPDD        float64
	TotalCost     float64
	TotalRevenue  float64
	Margin        float64
}

// GetCarrierStats returns statistics for a specific carrier
func (s *AnalyticsService) GetCarrierStats(carrierID uuid.UUID, minutes int) (*CarrierStats, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".analytics.carrierStats[%s;%d]", formatUUID(carrierID), minutes)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseCarrierStats(carrierID, result)
}

// GetAllCarrierStats returns statistics for all carriers
func (s *AnalyticsService) GetAllCarrierStats(minutes int) ([]CarrierStats, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".analytics.allCarrierStats[%d]", minutes)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseAllCarrierStats(result)
}

// DestinationStats represents destination analytics
type DestinationStats struct {
	Prefix        string
	TotalCalls    int64
	AnsweredCalls int64
	TotalMinutes  float64
	ASR           float64
	ACD           float64
	AvgRate       float64
	TotalCost     float64
}

// GetDestinationStats returns statistics by destination prefix
func (s *AnalyticsService) GetDestinationStats(minutes, prefixLen int) ([]DestinationStats, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".analytics.destStats[%d;%d]", minutes, prefixLen)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseDestinationStats(result)
}

// FraudAlert represents a fraud alert
type FraudAlert struct {
	Time        time.Time
	AlertID     uuid.UUID
	AccountID   uuid.UUID
	RuleType    string
	Severity    string
	SourceIP    int32
	DestNumber  string
	CallCount   int32
	Description string
	Status      string
}

// GetFraudAlerts returns recent fraud alerts
func (s *AnalyticsService) GetFraudAlerts(minutes int) ([]FraudAlert, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".rt.recentAlerts[%d]", minutes)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseFraudAlerts(result)
}

// QoSMetrics represents Quality of Service metrics
type QoSMetrics struct {
	AvgMOS          float64
	AvgJitter       float64
	AvgPacketLoss   float64
	AvgPDD          float64
	P95PDD          float64
	P99PDD          float64
	CallsWithIssues int64
	TotalCalls      int64
}

// GetQoSMetrics returns QoS metrics for a carrier
func (s *AnalyticsService) GetQoSMetrics(carrierID uuid.UUID, minutes int) (*QoSMetrics, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".qos.carrierQuality[%s;%d]", formatUUID(carrierID), minutes)
	result, err := s.query(q)
	if err != nil {
		return nil, err
	}

	return parseQoSMetrics(result)
}

// GetCPS returns current calls per second
func (s *AnalyticsService) GetCPS(seconds int) (float64, error) {
	if !s.config.Enabled {
		return 0, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".rt.cps[%d]", seconds)
	result, err := s.query(q)
	if err != nil {
		return 0, err
	}

	if f, ok := result.(float64); ok {
		return f, nil
	}
	return 0, fmt.Errorf("unexpected result type")
}

// GetASR returns current Answer Seizure Ratio
func (s *AnalyticsService) GetASR(minutes int) (float64, error) {
	if !s.config.Enabled {
		return 0, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".rt.asr[%d]", minutes)
	result, err := s.query(q)
	if err != nil {
		return 0, err
	}

	if f, ok := result.(float64); ok {
		return f, nil
	}
	return 0, fmt.Errorf("unexpected result type")
}

// GetACD returns current Average Call Duration
func (s *AnalyticsService) GetACD(minutes int) (float64, error) {
	if !s.config.Enabled {
		return 0, fmt.Errorf("analytics not enabled")
	}

	q := fmt.Sprintf(".rt.acd[%d]", minutes)
	result, err := s.query(q)
	if err != nil {
		return 0, err
	}

	if f, ok := result.(float64); ok {
		return f, nil
	}
	return 0, fmt.Errorf("unexpected result type")
}

// ActiveCall represents an active call
type ActiveCall struct {
	CallID       uuid.UUID
	AccountID    uuid.UUID
	CarrierID    uuid.UUID
	SourceNumber string
	DestNumber   string
	StartTime    time.Time
	Status       string
}

// GetActiveCalls returns currently active calls
func (s *AnalyticsService) GetActiveCalls() ([]ActiveCall, error) {
	if !s.config.Enabled {
		return nil, fmt.Errorf("analytics not enabled")
	}

	result, err := s.query(".rt.activeCalls[]")
	if err != nil {
		return nil, err
	}

	return parseActiveCalls(result)
}

// Health returns the health status of kdb+ connections
func (s *AnalyticsService) Health() map[string]bool {
	s.mu.RLock()
	defer s.mu.RUnlock()

	status := make(map[string]bool)
	status["enabled"] = s.config.Enabled

	if s.gateway != nil {
		_, err := s.gateway.Query("1+1")
		status["gateway"] = err == nil
	}
	if s.tickerplant != nil {
		_, err := s.tickerplant.Query("1+1")
		status["tickerplant"] = err == nil
	}
	if s.rdb != nil {
		_, err := s.rdb.Query("1+1")
		status["rdb"] = err == nil
	}

	return status
}

// Helper functions

func formatUUID(u uuid.UUID) string {
	return fmt.Sprintf("\"G\"$\"%s\"", u.String())
}

func parseTrafficStats(result interface{}) (*TrafficStats, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	stats := &TrafficStats{}
	if v, ok := m["totalCalls"].(int64); ok {
		stats.TotalCalls = v
	}
	if v, ok := m["answeredCalls"].(int64); ok {
		stats.AnsweredCalls = v
	}
	if v, ok := m["totalMinutes"].(float64); ok {
		stats.TotalMinutes = v
	}
	if v, ok := m["asr"].(float64); ok {
		stats.ASR = v
	}
	if v, ok := m["acd"].(float64); ok {
		stats.ACD = v
	}
	if v, ok := m["cps"].(float64); ok {
		stats.CPS = v
	}
	if v, ok := m["totalCost"].(float64); ok {
		stats.TotalCost = v
	}
	if v, ok := m["totalRevenue"].(float64); ok {
		stats.TotalRevenue = v
	}
	if v, ok := m["margin"].(float64); ok {
		stats.Margin = v
	}

	return stats, nil
}

func parseCarrierStats(carrierID uuid.UUID, result interface{}) (*CarrierStats, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	stats := &CarrierStats{CarrierID: carrierID}
	if v, ok := m["totalCalls"].(int64); ok {
		stats.TotalCalls = v
	}
	if v, ok := m["answeredCalls"].(int64); ok {
		stats.AnsweredCalls = v
	}
	if v, ok := m["failedCalls"].(int64); ok {
		stats.FailedCalls = v
	}
	if v, ok := m["totalMinutes"].(float64); ok {
		stats.TotalMinutes = v
	}
	if v, ok := m["asr"].(float64); ok {
		stats.ASR = v
	}
	if v, ok := m["acd"].(float64); ok {
		stats.ACD = v
	}
	if v, ok := m["avgPdd"].(float64); ok {
		stats.AvgPDD = v
	}
	if v, ok := m["totalCost"].(float64); ok {
		stats.TotalCost = v
	}
	if v, ok := m["totalRevenue"].(float64); ok {
		stats.TotalRevenue = v
	}
	if v, ok := m["margin"].(float64); ok {
		stats.Margin = v
	}

	return stats, nil
}

func parseAllCarrierStats(result interface{}) ([]CarrierStats, error) {
	// Parse table result
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	// Get column data
	carrierIDs, _ := m["carrierId"].([]uuid.UUID)
	totalCalls, _ := m["totalCalls"].([]int64)
	answeredCalls, _ := m["answeredCalls"].([]int64)
	failedCalls, _ := m["failedCalls"].([]int64)
	totalMinutes, _ := m["totalMinutes"].([]float64)
	asrs, _ := m["asr"].([]float64)
	acds, _ := m["acd"].([]float64)
	avgPdds, _ := m["avgPdd"].([]float64)
	totalCosts, _ := m["totalCost"].([]float64)
	totalRevenues, _ := m["totalRevenue"].([]float64)

	n := len(carrierIDs)
	stats := make([]CarrierStats, n)
	for i := 0; i < n; i++ {
		stats[i] = CarrierStats{
			CarrierID: carrierIDs[i],
		}
		if i < len(totalCalls) {
			stats[i].TotalCalls = totalCalls[i]
		}
		if i < len(answeredCalls) {
			stats[i].AnsweredCalls = answeredCalls[i]
		}
		if i < len(failedCalls) {
			stats[i].FailedCalls = failedCalls[i]
		}
		if i < len(totalMinutes) {
			stats[i].TotalMinutes = totalMinutes[i]
		}
		if i < len(asrs) {
			stats[i].ASR = asrs[i]
		}
		if i < len(acds) {
			stats[i].ACD = acds[i]
		}
		if i < len(avgPdds) {
			stats[i].AvgPDD = avgPdds[i]
		}
		if i < len(totalCosts) {
			stats[i].TotalCost = totalCosts[i]
		}
		if i < len(totalRevenues) {
			stats[i].TotalRevenue = totalRevenues[i]
		}
	}

	return stats, nil
}

func parseDestinationStats(result interface{}) ([]DestinationStats, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	prefixes, _ := m["destPrefix"].([]string)
	totalCalls, _ := m["totalCalls"].([]int64)
	answeredCalls, _ := m["answeredCalls"].([]int64)
	totalMinutes, _ := m["totalMinutes"].([]float64)
	asrs, _ := m["asr"].([]float64)
	acds, _ := m["acd"].([]float64)
	avgRates, _ := m["avgRate"].([]float64)
	totalCosts, _ := m["totalCost"].([]float64)

	n := len(prefixes)
	stats := make([]DestinationStats, n)
	for i := 0; i < n; i++ {
		stats[i] = DestinationStats{Prefix: prefixes[i]}
		if i < len(totalCalls) {
			stats[i].TotalCalls = totalCalls[i]
		}
		if i < len(answeredCalls) {
			stats[i].AnsweredCalls = answeredCalls[i]
		}
		if i < len(totalMinutes) {
			stats[i].TotalMinutes = totalMinutes[i]
		}
		if i < len(asrs) {
			stats[i].ASR = asrs[i]
		}
		if i < len(acds) {
			stats[i].ACD = acds[i]
		}
		if i < len(avgRates) {
			stats[i].AvgRate = avgRates[i]
		}
		if i < len(totalCosts) {
			stats[i].TotalCost = totalCosts[i]
		}
	}

	return stats, nil
}

func parseFraudAlerts(result interface{}) ([]FraudAlert, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	times, _ := m["time"].([]time.Time)
	alertIDs, _ := m["alertId"].([]uuid.UUID)
	accountIDs, _ := m["accountId"].([]uuid.UUID)
	ruleTypes, _ := m["ruleType"].([]string)
	severities, _ := m["severity"].([]string)
	sourceIPs, _ := m["sourceIp"].([]int32)
	destNumbers, _ := m["destNumber"].([]string)
	callCounts, _ := m["callCount"].([]int32)
	descriptions, _ := m["description"].([]string)
	statuses, _ := m["status"].([]string)

	n := len(times)
	alerts := make([]FraudAlert, n)
	for i := 0; i < n; i++ {
		alerts[i] = FraudAlert{Time: times[i]}
		if i < len(alertIDs) {
			alerts[i].AlertID = alertIDs[i]
		}
		if i < len(accountIDs) {
			alerts[i].AccountID = accountIDs[i]
		}
		if i < len(ruleTypes) {
			alerts[i].RuleType = ruleTypes[i]
		}
		if i < len(severities) {
			alerts[i].Severity = severities[i]
		}
		if i < len(sourceIPs) {
			alerts[i].SourceIP = sourceIPs[i]
		}
		if i < len(destNumbers) {
			alerts[i].DestNumber = destNumbers[i]
		}
		if i < len(callCounts) {
			alerts[i].CallCount = callCounts[i]
		}
		if i < len(descriptions) {
			alerts[i].Description = descriptions[i]
		}
		if i < len(statuses) {
			alerts[i].Status = statuses[i]
		}
	}

	return alerts, nil
}

func parseQoSMetrics(result interface{}) (*QoSMetrics, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	qos := &QoSMetrics{}
	if v, ok := m["avgMos"].(float64); ok {
		qos.AvgMOS = v
	}
	if v, ok := m["avgJitter"].(float64); ok {
		qos.AvgJitter = v
	}
	if v, ok := m["avgPacketLoss"].(float64); ok {
		qos.AvgPacketLoss = v
	}
	if v, ok := m["avgPdd"].(float64); ok {
		qos.AvgPDD = v
	}
	if v, ok := m["p95Pdd"].(float64); ok {
		qos.P95PDD = v
	}
	if v, ok := m["p99Pdd"].(float64); ok {
		qos.P99PDD = v
	}
	if v, ok := m["callsWithIssues"].(int64); ok {
		qos.CallsWithIssues = v
	}
	if v, ok := m["totalCalls"].(int64); ok {
		qos.TotalCalls = v
	}

	return qos, nil
}

func parseActiveCalls(result interface{}) ([]ActiveCall, error) {
	m, ok := result.(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("unexpected result format")
	}

	callIDs, _ := m["callId"].([]uuid.UUID)
	accountIDs, _ := m["accountId"].([]uuid.UUID)
	carrierIDs, _ := m["carrierId"].([]uuid.UUID)
	sourceNumbers, _ := m["sourceNumber"].([]string)
	destNumbers, _ := m["destNumber"].([]string)
	startTimes, _ := m["startTime"].([]time.Time)
	statuses, _ := m["status"].([]string)

	n := len(callIDs)
	calls := make([]ActiveCall, n)
	for i := 0; i < n; i++ {
		calls[i] = ActiveCall{CallID: callIDs[i]}
		if i < len(accountIDs) {
			calls[i].AccountID = accountIDs[i]
		}
		if i < len(carrierIDs) {
			calls[i].CarrierID = carrierIDs[i]
		}
		if i < len(sourceNumbers) {
			calls[i].SourceNumber = sourceNumbers[i]
		}
		if i < len(destNumbers) {
			calls[i].DestNumber = destNumbers[i]
		}
		if i < len(startTimes) {
			calls[i].StartTime = startTimes[i]
		}
		if i < len(statuses) {
			calls[i].Status = statuses[i]
		}
	}

	return calls, nil
}
