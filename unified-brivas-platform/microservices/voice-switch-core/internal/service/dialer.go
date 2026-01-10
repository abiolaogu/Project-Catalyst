package service

import (
	"context"
	"errors"
	"math"
	"sync"
	"sync/atomic"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// DialerService handles predictive/power dialer operations
type DialerService interface {
	CreateCampaign(ctx context.Context, req *CreateCampaignRequest) (*DialerCampaign, error)
	StartCampaign(ctx context.Context, campaignID uuid.UUID) error
	PauseCampaign(ctx context.Context, campaignID uuid.UUID) error
	StopCampaign(ctx context.Context, campaignID uuid.UUID) error
	GetCampaign(ctx context.Context, campaignID uuid.UUID) (*DialerCampaign, error)
	ImportLeads(ctx context.Context, campaignID uuid.UUID, leads []*DialerLead) (int, error)
	GetCampaignStats(ctx context.Context, campaignID uuid.UUID) (*CampaignStats, error)
	RegisterAgent(ctx context.Context, campaignID uuid.UUID, agentID uuid.UUID) error
	UnregisterAgent(ctx context.Context, campaignID uuid.UUID, agentID uuid.UUID) error
}

// CampaignType defines the type of dialing campaign
type CampaignType string

const (
	CampaignPreview     CampaignType = "PREVIEW"     // Agent sees info before dialing
	CampaignProgressive CampaignType = "PROGRESSIVE" // One call per available agent
	CampaignPredictive  CampaignType = "PREDICTIVE"  // Overcalls based on prediction
	CampaignPower       CampaignType = "POWER"       // Multiple simultaneous calls
)

// CreateCampaignRequest represents a request to create a dialer campaign
type CreateCampaignRequest struct {
	AccountID         uuid.UUID         `json:"account_id"`
	Name              string            `json:"name"`
	CampaignType      CampaignType      `json:"campaign_type"`
	CallerID          string            `json:"caller_id"`
	PacingRatio       float64           `json:"pacing_ratio"`        // Lines per agent (predictive)
	AbandonRateTarget float64           `json:"abandon_rate_target"` // Target abandon rate
	MaxAttempts       int               `json:"max_attempts"`
	RetryIntervalMins int               `json:"retry_interval_minutes"`
	Schedule          *CampaignSchedule `json:"schedule,omitempty"`
	DialTimeout       int               `json:"dial_timeout_seconds"`
	AnswerTimeout     int               `json:"answer_timeout_seconds"`
	WrapUpTime        int               `json:"wrap_up_seconds"`
	ScriptURL         string            `json:"script_url,omitempty"`
}

// CampaignSchedule defines when the campaign can operate
type CampaignSchedule struct {
	Timezone  string   `json:"timezone"`
	StartTime string   `json:"start_time"` // HH:MM format
	EndTime   string   `json:"end_time"`
	Days      []string `json:"days"` // MON, TUE, etc.
}

// DialerCampaign represents a dialing campaign
type DialerCampaign struct {
	ID                uuid.UUID         `json:"id" db:"id"`
	AccountID         uuid.UUID         `json:"account_id" db:"account_id"`
	Name              string            `json:"name" db:"name"`
	CampaignType      CampaignType      `json:"campaign_type" db:"campaign_type"`
	CallerID          string            `json:"caller_id" db:"caller_id"`
	PacingRatio       float64           `json:"pacing_ratio" db:"pacing_ratio"`
	AbandonRateTarget float64           `json:"abandon_rate_target" db:"abandon_rate_target"`
	MaxAttempts       int               `json:"max_attempts" db:"max_attempts"`
	RetryIntervalMins int               `json:"retry_interval_minutes" db:"retry_interval_minutes"`
	Schedule          *CampaignSchedule `json:"schedule,omitempty"`
	Status            string            `json:"status" db:"status"` // DRAFT, ACTIVE, PAUSED, COMPLETED
	TotalLeads        int               `json:"total_leads" db:"total_leads"`
	DialedLeads       int               `json:"dialed_leads" db:"dialed_leads"`
	ConnectedLeads    int               `json:"connected_leads" db:"connected_leads"`
	StartTime         *time.Time        `json:"start_time,omitempty" db:"start_time"`
	EndTime           *time.Time        `json:"end_time,omitempty" db:"end_time"`
	CreatedAt         time.Time         `json:"created_at" db:"created_at"`
	UpdatedAt         time.Time         `json:"updated_at" db:"updated_at"`

	// Runtime state
	agents         map[uuid.UUID]*Agent
	agentsMu       sync.RWMutex
	leads          []*DialerLead
	leadsMu        sync.RWMutex
	activeCalls    int32
	totalCalls     int64
	answeredCalls  int64
	abandonedCalls int64
	stopCh         chan struct{}
}

// DialerLead represents a lead in a dialer campaign
type DialerLead struct {
	ID            uuid.UUID              `json:"id" db:"id"`
	CampaignID    uuid.UUID              `json:"campaign_id" db:"campaign_id"`
	PhoneNumber   string                 `json:"phone_number" db:"phone_number"`
	FirstName     string                 `json:"first_name,omitempty" db:"first_name"`
	LastName      string                 `json:"last_name,omitempty" db:"last_name"`
	CustomData    map[string]interface{} `json:"custom_data,omitempty" db:"custom_data"`
	AttemptCount  int                    `json:"attempt_count" db:"attempt_count"`
	LastAttemptAt *time.Time             `json:"last_attempt_at,omitempty" db:"last_attempt_at"`
	LastResult    string                 `json:"last_result,omitempty" db:"last_result"`
	Status        string                 `json:"status" db:"status"` // PENDING, DIALING, CONNECTED, NO_ANSWER, BUSY, FAILED, DNC, COMPLETED
	AssignedAgent *uuid.UUID             `json:"assigned_agent_id,omitempty" db:"assigned_agent_id"`
	CreatedAt     time.Time              `json:"created_at" db:"created_at"`
}

// Agent represents a dialer agent
type Agent struct {
	ID          uuid.UUID `json:"id"`
	Name        string    `json:"name"`
	Status      string    `json:"status"` // AVAILABLE, ON_CALL, WRAP_UP, PAUSED
	CurrentCall *string   `json:"current_call,omitempty"`
	LastCallAt  time.Time `json:"last_call_at"`
}

// CampaignStats represents campaign statistics
type CampaignStats struct {
	CampaignID     uuid.UUID `json:"campaign_id"`
	TotalLeads     int       `json:"total_leads"`
	DialedLeads    int       `json:"dialed_leads"`
	ConnectedLeads int       `json:"connected_leads"`
	PendingLeads   int       `json:"pending_leads"`
	ContactRate    float64   `json:"contact_rate"`
	AbandonRate    float64   `json:"abandon_rate"`
	AvgTalkTime    int       `json:"avg_talk_time_seconds"`
	ActiveAgents   int       `json:"active_agents"`
	ActiveCalls    int       `json:"active_calls"`
	CPH            float64   `json:"calls_per_hour"`
}

type dialerService struct {
	logger    *zap.Logger
	campaigns map[uuid.UUID]*DialerCampaign
	mu        sync.RWMutex
}

// NewDialerService creates a new dialer service
func NewDialerService(logger *zap.Logger) DialerService {
	return &dialerService{
		logger:    logger,
		campaigns: make(map[uuid.UUID]*DialerCampaign),
	}
}

// CreateCampaign creates a new dialer campaign
func (s *dialerService) CreateCampaign(ctx context.Context, req *CreateCampaignRequest) (*DialerCampaign, error) {
	s.logger.Info("Creating dialer campaign",
		zap.String("name", req.Name),
		zap.String("type", string(req.CampaignType)))

	// Validate
	if req.Name == "" || req.CallerID == "" {
		return nil, errors.New("name and caller_id are required")
	}

	// Set defaults
	if req.PacingRatio <= 0 {
		req.PacingRatio = 1.2 // 20% overcall
	}
	if req.AbandonRateTarget <= 0 {
		req.AbandonRateTarget = 0.03 // 3% abandon target
	}
	if req.MaxAttempts <= 0 {
		req.MaxAttempts = 3
	}
	if req.RetryIntervalMins <= 0 {
		req.RetryIntervalMins = 60
	}

	campaign := &DialerCampaign{
		ID:                uuid.New(),
		AccountID:         req.AccountID,
		Name:              req.Name,
		CampaignType:      req.CampaignType,
		CallerID:          req.CallerID,
		PacingRatio:       req.PacingRatio,
		AbandonRateTarget: req.AbandonRateTarget,
		MaxAttempts:       req.MaxAttempts,
		RetryIntervalMins: req.RetryIntervalMins,
		Schedule:          req.Schedule,
		Status:            "DRAFT",
		CreatedAt:         time.Now(),
		UpdatedAt:         time.Now(),
		agents:            make(map[uuid.UUID]*Agent),
		leads:             []*DialerLead{},
		stopCh:            make(chan struct{}),
	}

	s.mu.Lock()
	s.campaigns[campaign.ID] = campaign
	s.mu.Unlock()

	return campaign, nil
}

// StartCampaign starts a dialer campaign
func (s *dialerService) StartCampaign(ctx context.Context, campaignID uuid.UUID) error {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return errors.New("campaign not found")
	}

	if campaign.Status == "ACTIVE" {
		return errors.New("campaign already running")
	}

	campaign.Status = "ACTIVE"
	now := time.Now()
	campaign.StartTime = &now
	campaign.stopCh = make(chan struct{})

	// Start dialing goroutine
	go s.runDialingEngine(campaign)

	s.logger.Info("Campaign started", zap.String("campaign_id", campaignID.String()))
	return nil
}

// PauseCampaign pauses a running campaign
func (s *dialerService) PauseCampaign(ctx context.Context, campaignID uuid.UUID) error {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return errors.New("campaign not found")
	}

	campaign.Status = "PAUSED"
	close(campaign.stopCh)
	return nil
}

// StopCampaign stops a campaign completely
func (s *dialerService) StopCampaign(ctx context.Context, campaignID uuid.UUID) error {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return errors.New("campaign not found")
	}

	campaign.Status = "COMPLETED"
	now := time.Now()
	campaign.EndTime = &now
	close(campaign.stopCh)
	return nil
}

// GetCampaign retrieves a campaign by ID
func (s *dialerService) GetCampaign(ctx context.Context, campaignID uuid.UUID) (*DialerCampaign, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	if campaign, exists := s.campaigns[campaignID]; exists {
		return campaign, nil
	}
	return nil, errors.New("campaign not found")
}

// ImportLeads imports leads into a campaign
func (s *dialerService) ImportLeads(ctx context.Context, campaignID uuid.UUID, leads []*DialerLead) (int, error) {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return 0, errors.New("campaign not found")
	}

	campaign.leadsMu.Lock()
	defer campaign.leadsMu.Unlock()

	imported := 0
	for _, lead := range leads {
		lead.ID = uuid.New()
		lead.CampaignID = campaignID
		lead.Status = "PENDING"
		lead.CreatedAt = time.Now()
		campaign.leads = append(campaign.leads, lead)
		imported++
	}

	campaign.TotalLeads += imported
	s.logger.Info("Leads imported",
		zap.String("campaign_id", campaignID.String()),
		zap.Int("count", imported))

	return imported, nil
}

// GetCampaignStats retrieves campaign statistics
func (s *dialerService) GetCampaignStats(ctx context.Context, campaignID uuid.UUID) (*CampaignStats, error) {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return nil, errors.New("campaign not found")
	}

	// Calculate stats
	pendingLeads := 0
	campaign.leadsMu.RLock()
	for _, lead := range campaign.leads {
		if lead.Status == "PENDING" {
			pendingLeads++
		}
	}
	campaign.leadsMu.RUnlock()

	campaign.agentsMu.RLock()
	activeAgents := 0
	for _, agent := range campaign.agents {
		if agent.Status == "AVAILABLE" || agent.Status == "ON_CALL" {
			activeAgents++
		}
	}
	campaign.agentsMu.RUnlock()

	var contactRate, abandonRate float64
	totalCalls := atomic.LoadInt64(&campaign.totalCalls)
	if totalCalls > 0 {
		contactRate = float64(campaign.answeredCalls) / float64(totalCalls) * 100
		abandonRate = float64(campaign.abandonedCalls) / float64(campaign.answeredCalls) * 100
	}

	return &CampaignStats{
		CampaignID:     campaignID,
		TotalLeads:     campaign.TotalLeads,
		DialedLeads:    campaign.DialedLeads,
		ConnectedLeads: campaign.ConnectedLeads,
		PendingLeads:   pendingLeads,
		ContactRate:    contactRate,
		AbandonRate:    abandonRate,
		ActiveAgents:   activeAgents,
		ActiveCalls:    int(atomic.LoadInt32(&campaign.activeCalls)),
	}, nil
}

// RegisterAgent registers an agent for a campaign
func (s *dialerService) RegisterAgent(ctx context.Context, campaignID, agentID uuid.UUID) error {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return errors.New("campaign not found")
	}

	campaign.agentsMu.Lock()
	campaign.agents[agentID] = &Agent{
		ID:     agentID,
		Status: "AVAILABLE",
	}
	campaign.agentsMu.Unlock()

	return nil
}

// UnregisterAgent removes an agent from a campaign
func (s *dialerService) UnregisterAgent(ctx context.Context, campaignID, agentID uuid.UUID) error {
	s.mu.RLock()
	campaign, exists := s.campaigns[campaignID]
	s.mu.RUnlock()

	if !exists {
		return errors.New("campaign not found")
	}

	campaign.agentsMu.Lock()
	delete(campaign.agents, agentID)
	campaign.agentsMu.Unlock()

	return nil
}

// runDialingEngine runs the predictive dialing engine
func (s *dialerService) runDialingEngine(campaign *DialerCampaign) {
	s.logger.Info("Dialing engine started", zap.String("campaign_id", campaign.ID.String()))

	ticker := time.NewTicker(500 * time.Millisecond)
	defer ticker.Stop()

	for {
		select {
		case <-campaign.stopCh:
			s.logger.Info("Dialing engine stopped", zap.String("campaign_id", campaign.ID.String()))
			return
		case <-ticker.C:
			s.processDialingCycle(campaign)
		}
	}
}

func (s *dialerService) processDialingCycle(campaign *DialerCampaign) {
	// Count available agents
	campaign.agentsMu.RLock()
	availableAgents := 0
	for _, agent := range campaign.agents {
		if agent.Status == "AVAILABLE" {
			availableAgents++
		}
	}
	campaign.agentsMu.RUnlock()

	if availableAgents == 0 {
		return
	}

	// Calculate calls to make based on pacing ratio
	activeCalls := atomic.LoadInt32(&campaign.activeCalls)
	targetCalls := int(math.Ceil(float64(availableAgents) * campaign.PacingRatio))
	callsToMake := targetCalls - int(activeCalls)

	if callsToMake <= 0 {
		return
	}

	// Get next leads
	campaign.leadsMu.Lock()
	var leadsToCall []*DialerLead
	for _, lead := range campaign.leads {
		if len(leadsToCall) >= callsToMake {
			break
		}
		if lead.Status == "PENDING" && lead.AttemptCount < campaign.MaxAttempts {
			lead.Status = "DIALING"
			leadsToCall = append(leadsToCall, lead)
		}
	}
	campaign.leadsMu.Unlock()

	// Initiate calls
	for _, lead := range leadsToCall {
		go s.dialLead(campaign, lead)
	}
}

func (s *dialerService) dialLead(campaign *DialerCampaign, lead *DialerLead) {
	atomic.AddInt32(&campaign.activeCalls, 1)
	atomic.AddInt64(&campaign.totalCalls, 1)
	defer atomic.AddInt32(&campaign.activeCalls, -1)

	// Simulate dialing (in production: integrate with SIP)
	time.Sleep(2 * time.Second)

	// Simulate answer (50% answer rate)
	if time.Now().UnixNano()%2 == 0 {
		lead.Status = "CONNECTED"
		campaign.ConnectedLeads++
		atomic.AddInt64(&campaign.answeredCalls, 1)
	} else {
		lead.Status = "NO_ANSWER"
	}

	now := time.Now()
	lead.LastAttemptAt = &now
	lead.AttemptCount++
	campaign.DialedLeads++
}
