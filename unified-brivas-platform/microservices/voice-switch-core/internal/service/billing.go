package service

import (
	"context"
	"math"
	"sync"
	"time"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

// BillingService defines the billing operations interface
type BillingService interface {
	CalculateRate(ctx context.Context, req *model.RatingRequest) (*model.RatingResponse, error)
	CreateVendorInvoice(ctx context.Context, invoice *model.VendorInvoice) (*model.VendorInvoice, error)
	ProcessCDR(ctx context.Context, cdr *model.CDR) error
	// P0: Prepaid Reauthorization
	AuthorizePrepaidCall(ctx context.Context, req *PrepaidAuthRequest) (*PrepaidAuthResponse, error)
	ReauthorizeCall(ctx context.Context, req *ReauthorizeRequest) (*ReauthorizeResponse, error)
	DebitPrepaidBalance(ctx context.Context, accountID uuid.UUID, amount float64, callID string) error
}

// PrepaidAuthRequest represents a prepaid call authorization request
type PrepaidAuthRequest struct {
	AccountID         uuid.UUID `json:"account_id"`
	DestinationNumber string    `json:"destination_number"`
	MaxDuration       int       `json:"max_duration"` // max seconds requested
}

// PrepaidAuthResponse represents a prepaid authorization response
type PrepaidAuthResponse struct {
	Authorized    bool    `json:"authorized"`
	MaxDuration   int     `json:"max_duration"`  // max seconds allowed
	RecheckAfter  int     `json:"recheck_after"` // seconds until reauth needed
	Balance       float64 `json:"balance"`
	RatePerMinute float64 `json:"rate_per_minute"`
	EstimatedCost float64 `json:"estimated_cost"`
	SessionID     string  `json:"session_id"`
	Error         string  `json:"error,omitempty"`
}

// ReauthorizeRequest represents a mid-call reauthorization request
type ReauthorizeRequest struct {
	SessionID         string    `json:"session_id"`
	AccountID         uuid.UUID `json:"account_id"`
	CallID            string    `json:"call_id"`
	CurrentDuration   int       `json:"current_duration"` // seconds elapsed
	DestinationNumber string    `json:"destination_number"`
}

// ReauthorizeResponse represents the response to a reauthorization request
type ReauthorizeResponse struct {
	Authorized       bool    `json:"authorized"`
	ExtendedDuration int     `json:"extended_duration"`  // additional seconds allowed
	TotalMaxDuration int     `json:"total_max_duration"` // total max including current
	RecheckAfter     int     `json:"recheck_after"`      // next reauth interval
	RemainingBalance float64 `json:"remaining_balance"`
	CurrentCharges   float64 `json:"current_charges"`
	ShouldDisconnect bool    `json:"should_disconnect"`
	DisconnectReason string  `json:"disconnect_reason,omitempty"`
}

// ActiveCallSession tracks active prepaid calls for reauthorization
type ActiveCallSession struct {
	SessionID         string
	AccountID         uuid.UUID
	CallID            string
	DestinationNumber string
	RatePerMinute     float64
	StartTime         time.Time
	LastReauthTime    time.Time
	TotalAuthorized   int     // total seconds authorized
	TotalCharged      float64 // total amount charged
	mu                sync.RWMutex
}

type billingService struct {
	logger         *zap.Logger
	activeSessions map[string]*ActiveCallSession
	sessionsMu     sync.RWMutex
	// repo repository.BillingRepository
}

// NewBillingService creates a new billing service with prepaid support
func NewBillingService(logger *zap.Logger) BillingService {
	return &billingService{
		logger:         logger,
		activeSessions: make(map[string]*ActiveCallSession),
	}
}

// CalculateRate calculates the rate for a call based on destination and plan
func (s *billingService) CalculateRate(ctx context.Context, req *model.RatingRequest) (*model.RatingResponse, error) {
	s.logger.Info("Calculating rate",
		zap.String("dest", req.DestinationNumber),
		zap.String("direction", req.Direction))

	// Mock rate lookup - would query rate tables
	ratePerMin := 0.015 // $0.015/min
	connectionFee := 0.0
	billingIncrement := 60

	// Calculate billable duration
	durationMin := math.Ceil(float64(req.Duration)/float64(billingIncrement)) * float64(billingIncrement) / 60.0
	totalCost := durationMin*ratePerMin + connectionFee

	return &model.RatingResponse{
		Success:          true,
		DestinationName:  "Test Destination",
		Rate:             ratePerMin,
		ConnectionFee:    connectionFee,
		BillingIncrement: billingIncrement,
		BillableDuration: int(durationMin * 60),
		TotalCost:        totalCost,
		Currency:         "USD",
	}, nil
}

// AuthorizePrepaidCall authorizes a new prepaid call
func (s *billingService) AuthorizePrepaidCall(ctx context.Context, req *PrepaidAuthRequest) (*PrepaidAuthResponse, error) {
	s.logger.Info("Authorizing prepaid call",
		zap.String("account_id", req.AccountID.String()),
		zap.String("dest", req.DestinationNumber))

	// Get account balance (mock)
	balance := 10.00 // $10 balance

	// Get rate for destination
	ratingReq := &model.RatingRequest{
		AccountID:         req.AccountID,
		DestinationNumber: req.DestinationNumber,
		Duration:          60, // 1 minute for rate lookup
		Direction:         "OUTBOUND",
	}
	rateResp, err := s.CalculateRate(ctx, ratingReq)
	if err != nil {
		return &PrepaidAuthResponse{
			Authorized: false,
			Error:      "rate lookup failed",
		}, nil
	}

	// Calculate max duration based on balance
	ratePerMin := rateResp.Rate
	if ratePerMin <= 0 {
		return &PrepaidAuthResponse{
			Authorized: false,
			Error:      "invalid rate",
		}, nil
	}

	maxMinutes := balance / ratePerMin
	maxSeconds := int(maxMinutes * 60)

	// Cap at requested max or 60 minutes
	if req.MaxDuration > 0 && req.MaxDuration < maxSeconds {
		maxSeconds = req.MaxDuration
	}
	if maxSeconds > 3600 {
		maxSeconds = 3600
	}

	// Minimum 30 seconds required
	if maxSeconds < 30 {
		return &PrepaidAuthResponse{
			Authorized: false,
			Balance:    balance,
			Error:      "insufficient balance for minimum call duration",
		}, nil
	}

	// Create session for tracking
	sessionID := uuid.New().String()
	session := &ActiveCallSession{
		SessionID:         sessionID,
		AccountID:         req.AccountID,
		DestinationNumber: req.DestinationNumber,
		RatePerMinute:     ratePerMin,
		StartTime:         time.Now(),
		LastReauthTime:    time.Now(),
		TotalAuthorized:   maxSeconds,
	}

	s.sessionsMu.Lock()
	s.activeSessions[sessionID] = session
	s.sessionsMu.Unlock()

	// Calculate recheck interval (every 60 seconds or halfway through authorized time)
	recheckAfter := 60
	if maxSeconds/2 < recheckAfter {
		recheckAfter = maxSeconds / 2
	}

	return &PrepaidAuthResponse{
		Authorized:    true,
		MaxDuration:   maxSeconds,
		RecheckAfter:  recheckAfter,
		Balance:       balance,
		RatePerMinute: ratePerMin,
		EstimatedCost: float64(maxSeconds) / 60.0 * ratePerMin,
		SessionID:     sessionID,
	}, nil
}

// ReauthorizeCall handles mid-call reauthorization for prepaid calls
func (s *billingService) ReauthorizeCall(ctx context.Context, req *ReauthorizeRequest) (*ReauthorizeResponse, error) {
	s.logger.Info("Reauthorizing call",
		zap.String("session_id", req.SessionID),
		zap.Int("current_duration", req.CurrentDuration))

	s.sessionsMu.RLock()
	session, exists := s.activeSessions[req.SessionID]
	s.sessionsMu.RUnlock()

	if !exists {
		return &ReauthorizeResponse{
			Authorized:       false,
			ShouldDisconnect: true,
			DisconnectReason: "session_not_found",
		}, nil
	}

	session.mu.Lock()
	defer session.mu.Unlock()

	// Calculate current charges (for logging purposes)
	durationMinutes := float64(req.CurrentDuration) / 60.0
	_ = durationMinutes * session.RatePerMinute

	// Get current balance (mock - in production query DB)
	currentBalance := 10.00 - session.TotalCharged // Starting balance minus previous charges

	// Debit for time used since last reauth
	timeSinceLastReauth := req.CurrentDuration - int(time.Since(session.LastReauthTime).Seconds())
	if timeSinceLastReauth < 0 {
		timeSinceLastReauth = 0
	}
	incrementalCharge := float64(timeSinceLastReauth) / 60.0 * session.RatePerMinute

	session.TotalCharged += incrementalCharge
	session.LastReauthTime = time.Now()

	remainingBalance := currentBalance - incrementalCharge

	// Check if balance allows continuation
	if remainingBalance <= 0 {
		return &ReauthorizeResponse{
			Authorized:       false,
			RemainingBalance: 0,
			CurrentCharges:   session.TotalCharged,
			ShouldDisconnect: true,
			DisconnectReason: "insufficient_balance",
		}, nil
	}

	// Calculate additional time allowed
	additionalMinutes := remainingBalance / session.RatePerMinute
	additionalSeconds := int(additionalMinutes * 60)

	// Cap at 60 minutes extension
	if additionalSeconds > 3600 {
		additionalSeconds = 3600
	}

	// Minimum 30 seconds required
	if additionalSeconds < 30 {
		return &ReauthorizeResponse{
			Authorized:       false,
			RemainingBalance: remainingBalance,
			CurrentCharges:   session.TotalCharged,
			ShouldDisconnect: true,
			DisconnectReason: "balance_near_zero",
		}, nil
	}

	session.TotalAuthorized = req.CurrentDuration + additionalSeconds

	// Calculate next recheck
	recheckAfter := 60
	if additionalSeconds/2 < recheckAfter {
		recheckAfter = additionalSeconds / 2
	}

	s.logger.Info("Call reauthorized",
		zap.Int("extended_seconds", additionalSeconds),
		zap.Float64("remaining_balance", remainingBalance))

	return &ReauthorizeResponse{
		Authorized:       true,
		ExtendedDuration: additionalSeconds,
		TotalMaxDuration: session.TotalAuthorized,
		RecheckAfter:     recheckAfter,
		RemainingBalance: remainingBalance,
		CurrentCharges:   session.TotalCharged,
		ShouldDisconnect: false,
	}, nil
}

// DebitPrepaidBalance debits the prepaid balance for a completed call
func (s *billingService) DebitPrepaidBalance(ctx context.Context, accountID uuid.UUID, amount float64, callID string) error {
	s.logger.Info("Debiting prepaid balance",
		zap.String("account_id", accountID.String()),
		zap.Float64("amount", amount),
		zap.String("call_id", callID))

	// In production: atomic balance update in database
	return nil
}

// CreateVendorInvoice records a vendor invoice for reconciliation
func (s *billingService) CreateVendorInvoice(ctx context.Context, invoice *model.VendorInvoice) (*model.VendorInvoice, error) {
	return invoice, nil
}

// ProcessCDR handles post-call billing
func (s *billingService) ProcessCDR(ctx context.Context, cdr *model.CDR) error {
	return nil
}

// CleanupExpiredSessions removes old sessions (called periodically)
func (s *billingService) CleanupExpiredSessions() {
	s.sessionsMu.Lock()
	defer s.sessionsMu.Unlock()

	cutoff := time.Now().Add(-2 * time.Hour)
	for id, session := range s.activeSessions {
		if session.StartTime.Before(cutoff) {
			delete(s.activeSessions, id)
		}
	}
}
