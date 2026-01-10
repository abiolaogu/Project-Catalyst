package service

import (
	"context"
	"sync"
	"time"

	"go.uber.org/zap"
)

// QoSThreshold defines quality thresholds
type QoSThreshold struct {
	Good float64
	Fair float64
	Poor float64
}

// QoSThresholds contains all quality thresholds
var QoSThresholds = struct {
	RTTMs         QoSThreshold
	JitterMs      QoSThreshold
	PacketLossPct QoSThreshold
	MOS           QoSThreshold
}{
	RTTMs:         {Good: 100, Fair: 300, Poor: 500},
	JitterMs:      {Good: 30, Fair: 100, Poor: 200},
	PacketLossPct: {Good: 1, Fair: 5, Poor: 10},
	MOS:           {Good: 4.0, Fair: 3.0, Poor: 2.5},
}

// QualityLevel represents the quality assessment
type QualityLevel string

const (
	QualityExcellent QualityLevel = "excellent"
	QualityGood      QualityLevel = "good"
	QualityFair      QualityLevel = "fair"
	QualityPoor      QualityLevel = "poor"
	QualityCritical  QualityLevel = "critical"
)

// QoSAlert represents a quality alert to send to user
type QoSAlert struct {
	CallID      string       `json:"call_id"`
	UserID      string       `json:"user_id"`
	Severity    QualityLevel `json:"severity"`
	Metric      string       `json:"metric"`
	Value       float64      `json:"value"`
	Threshold   float64      `json:"threshold"`
	Message     string       `json:"message"`
	Suggestions []string     `json:"suggestions"`
	Timestamp   time.Time    `json:"timestamp"`
}

// QoSMonitorService monitors call quality and generates alerts
type QoSMonitorService interface {
	ReportMetrics(ctx context.Context, callID, userID string, metrics *QoSMetrics) error
	GetCallQuality(ctx context.Context, callID string) (*QoSMetrics, error)
	SubscribeAlerts(ctx context.Context, userID string) (<-chan *QoSAlert, error)
	Close()
}

type qosMonitorService struct {
	logger       *zap.Logger
	pushService  QualityPushService
	callMetrics  map[string]*QoSMetrics
	alertSubs    map[string]chan *QoSAlert
	mu           sync.RWMutex
	alertHistory map[string]time.Time // Prevent alert spam
}

// NewQoSMonitorService creates a new QoS monitoring service
func NewQoSMonitorService(logger *zap.Logger, pushService QualityPushService) QoSMonitorService {
	return &qosMonitorService{
		logger:       logger,
		pushService:  pushService,
		callMetrics:  make(map[string]*QoSMetrics),
		alertSubs:    make(map[string]chan *QoSAlert),
		alertHistory: make(map[string]time.Time),
	}
}

// ReportMetrics receives metrics from client and evaluates quality
func (s *qosMonitorService) ReportMetrics(ctx context.Context, callID, userID string, metrics *QoSMetrics) error {
	s.mu.Lock()
	s.callMetrics[callID] = metrics
	s.mu.Unlock()

	s.logger.Debug("Received QoS metrics",
		zap.String("call_id", callID),
		zap.Float64("rtt_ms", metrics.RTTMs),
		zap.Float64("jitter_ms", metrics.JitterMs),
		zap.Float64("packet_loss", metrics.PacketLossPct))

	// Evaluate each metric and generate alerts if needed
	alerts := s.evaluateMetrics(callID, userID, metrics)

	for _, alert := range alerts {
		// Check if we recently sent this alert (avoid spam)
		alertKey := callID + ":" + alert.Metric
		s.mu.RLock()
		lastAlert, exists := s.alertHistory[alertKey]
		s.mu.RUnlock()

		if exists && time.Since(lastAlert) < 30*time.Second {
			continue // Skip, too soon
		}

		// Record alert time
		s.mu.Lock()
		s.alertHistory[alertKey] = time.Now()
		s.mu.Unlock()

		// Send push notification
		if s.pushService != nil {
			go s.pushService.SendQualityAlert(ctx, alert)
		}

		// Notify subscribers
		s.mu.RLock()
		if ch, ok := s.alertSubs[userID]; ok {
			select {
			case ch <- alert:
			default:
				// Channel full, skip
			}
		}
		s.mu.RUnlock()
	}

	return nil
}

// evaluateMetrics checks metrics against thresholds
func (s *qosMonitorService) evaluateMetrics(callID, userID string, metrics *QoSMetrics) []*QoSAlert {
	var alerts []*QoSAlert

	// Check RTT
	if metrics.RTTMs > QoSThresholds.RTTMs.Poor {
		alerts = append(alerts, &QoSAlert{
			CallID:    callID,
			UserID:    userID,
			Severity:  QualityPoor,
			Metric:    "rtt",
			Value:     metrics.RTTMs,
			Threshold: QoSThresholds.RTTMs.Poor,
			Message:   "High latency detected - you may experience delays",
			Suggestions: []string{
				"Move closer to your Wi-Fi router",
				"Reduce network activity on other devices",
				"Consider switching to mobile data",
			},
			Timestamp: time.Now(),
		})
	} else if metrics.RTTMs > QoSThresholds.RTTMs.Fair {
		alerts = append(alerts, &QoSAlert{
			CallID:    callID,
			UserID:    userID,
			Severity:  QualityFair,
			Metric:    "rtt",
			Value:     metrics.RTTMs,
			Threshold: QoSThresholds.RTTMs.Fair,
			Message:   "Moderate latency - call quality may vary",
			Suggestions: []string{
				"Check your internet connection",
			},
			Timestamp: time.Now(),
		})
	}

	// Check Packet Loss
	if metrics.PacketLossPct > QoSThresholds.PacketLossPct.Poor {
		alerts = append(alerts, &QoSAlert{
			CallID:    callID,
			UserID:    userID,
			Severity:  QualityCritical,
			Metric:    "packet_loss",
			Value:     metrics.PacketLossPct,
			Threshold: QoSThresholds.PacketLossPct.Poor,
			Message:   "Your internet connection is unstable",
			Suggestions: []string{
				"Close bandwidth-heavy apps (streaming, downloads)",
				"Move to an area with better signal",
				"Switch to a different network if available",
			},
			Timestamp: time.Now(),
		})
	} else if metrics.PacketLossPct > QoSThresholds.PacketLossPct.Fair {
		alerts = append(alerts, &QoSAlert{
			CallID:    callID,
			UserID:    userID,
			Severity:  QualityFair,
			Metric:    "packet_loss",
			Value:     metrics.PacketLossPct,
			Threshold: QoSThresholds.PacketLossPct.Fair,
			Message:   "Some data packets are being lost",
			Suggestions: []string{
				"Audio may occasionally cut out",
				"Check your Wi-Fi signal strength",
			},
			Timestamp: time.Now(),
		})
	}

	// Check Jitter
	if metrics.JitterMs > QoSThresholds.JitterMs.Poor {
		alerts = append(alerts, &QoSAlert{
			CallID:    callID,
			UserID:    userID,
			Severity:  QualityPoor,
			Metric:    "jitter",
			Value:     metrics.JitterMs,
			Threshold: QoSThresholds.JitterMs.Poor,
			Message:   "Audio quality is degraded",
			Suggestions: []string{
				"Audio may sound choppy or robotic",
				"Try reducing video quality",
				"Close other applications",
			},
			Timestamp: time.Now(),
		})
	}

	return alerts
}

// GetCallQuality returns current quality metrics for a call
func (s *qosMonitorService) GetCallQuality(ctx context.Context, callID string) (*QoSMetrics, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	if metrics, ok := s.callMetrics[callID]; ok {
		return metrics, nil
	}
	return nil, nil
}

// SubscribeAlerts subscribes to quality alerts for a user
func (s *qosMonitorService) SubscribeAlerts(ctx context.Context, userID string) (<-chan *QoSAlert, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	ch := make(chan *QoSAlert, 10)
	s.alertSubs[userID] = ch
	return ch, nil
}

// Close cleans up resources
func (s *qosMonitorService) Close() {
	s.mu.Lock()
	defer s.mu.Unlock()

	for _, ch := range s.alertSubs {
		close(ch)
	}
}
