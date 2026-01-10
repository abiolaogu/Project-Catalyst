package service

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"sync/atomic"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// SMSService handles SMS/MMS messaging operations
type SMSService interface {
	SendSMS(ctx context.Context, req *SendSMSRequest) (*SMSResult, error)
	SendMMS(ctx context.Context, req *SendMMSRequest) (*SMSResult, error)
	GetMessage(ctx context.Context, messageID uuid.UUID) (*SMSMessage, error)
	GetMessagesByAccount(ctx context.Context, accountID uuid.UUID, limit, offset int) ([]*SMSMessage, error)
	HandleDeliveryReceipt(ctx context.Context, receipt *DeliveryReceipt) error
	HandleInboundMessage(ctx context.Context, msg *InboundSMS) error
}

// SendSMSRequest represents a request to send an SMS
type SendSMSRequest struct {
	AccountID   uuid.UUID `json:"account_id"`
	From        string    `json:"from"`
	To          string    `json:"to"`
	Body        string    `json:"body"`
	CallbackURL string    `json:"callback_url,omitempty"`
	Priority    string    `json:"priority,omitempty"` // NORMAL, HIGH
}

// SendMMSRequest represents a request to send an MMS
type SendMMSRequest struct {
	AccountID   uuid.UUID `json:"account_id"`
	From        string    `json:"from"`
	To          string    `json:"to"`
	Body        string    `json:"body,omitempty"`
	MediaURLs   []string  `json:"media_urls"`
	CallbackURL string    `json:"callback_url,omitempty"`
}

// SMSResult represents the result of sending a message
type SMSResult struct {
	MessageID   uuid.UUID `json:"message_id"`
	Status      string    `json:"status"`
	Segments    int       `json:"segments"`
	Cost        float64   `json:"cost"`
	ProviderID  string    `json:"provider_id,omitempty"`
	Error       string    `json:"error,omitempty"`
	SubmittedAt time.Time `json:"submitted_at"`
}

// SMSMessage represents a stored SMS message
type SMSMessage struct {
	ID                uuid.UUID  `json:"id" db:"id"`
	AccountID         uuid.UUID  `json:"account_id" db:"account_id"`
	ProviderID        uuid.UUID  `json:"provider_id" db:"provider_id"`
	Direction         string     `json:"direction" db:"direction"`
	MessageType       string     `json:"message_type" db:"message_type"`
	From              string     `json:"from_number" db:"from_number"`
	To                string     `json:"to_number" db:"to_number"`
	Body              string     `json:"body" db:"body"`
	MediaURLs         []string   `json:"media_urls" db:"media_urls"`
	Segments          int        `json:"segments" db:"segments"`
	Status            string     `json:"status" db:"status"`
	ProviderMessageID string     `json:"provider_message_id" db:"provider_message_id"`
	Cost              float64    `json:"cost" db:"cost"`
	ErrorCode         string     `json:"error_code,omitempty" db:"error_code"`
	ErrorMessage      string     `json:"error_message,omitempty" db:"error_message"`
	SentAt            *time.Time `json:"sent_at,omitempty" db:"sent_at"`
	DeliveredAt       *time.Time `json:"delivered_at,omitempty" db:"delivered_at"`
	CreatedAt         time.Time  `json:"created_at" db:"created_at"`
}

// DeliveryReceipt represents a delivery receipt from the provider
type DeliveryReceipt struct {
	ProviderMessageID string    `json:"provider_message_id"`
	Status            string    `json:"status"`
	ErrorCode         string    `json:"error_code,omitempty"`
	Timestamp         time.Time `json:"timestamp"`
}

// InboundSMS represents an inbound SMS message
type InboundSMS struct {
	From      string    `json:"from"`
	To        string    `json:"to"`
	Body      string    `json:"body"`
	MediaURLs []string  `json:"media_urls,omitempty"`
	Timestamp time.Time `json:"timestamp"`
}

// SMPPProvider represents an SMPP connection for sending SMS
type SMPPProvider struct {
	ID             uuid.UUID
	Name           string
	Host           string
	Port           int
	SystemID       string
	Password       string
	SystemType     string
	MaxConnections int
	TPSLimit       int
	Status         string
	Priority       int

	// Connection pool
	connections   int32
	messageCount  int64
	lastMessageAt time.Time
	mu            sync.RWMutex
}

type smsService struct {
	logger    *zap.Logger
	providers []*SMPPProvider
	messages  map[uuid.UUID]*SMSMessage // In-memory for demo
	mu        sync.RWMutex

	// Rate limiting
	tpsCounter   int64
	tpsResetTime time.Time
	maxTPS       int64
}

// NewSMSService creates a new SMS service
func NewSMSService(logger *zap.Logger) SMSService {
	svc := &smsService{
		logger:       logger,
		messages:     make(map[uuid.UUID]*SMSMessage),
		maxTPS:       1000, // 1000 messages per second
		tpsResetTime: time.Now(),
	}

	// Initialize default SMPP provider (mock)
	svc.providers = []*SMPPProvider{
		{
			ID:             uuid.New(),
			Name:           "Primary SMSC",
			Host:           "smpp.provider.com",
			Port:           2775,
			SystemID:       "voice_switch",
			MaxConnections: 10,
			TPSLimit:       100,
			Status:         "ACTIVE",
			Priority:       1,
		},
	}

	return svc
}

// SendSMS sends an SMS message
func (s *smsService) SendSMS(ctx context.Context, req *SendSMSRequest) (*SMSResult, error) {
	s.logger.Info("Sending SMS",
		zap.String("from", req.From),
		zap.String("to", req.To),
		zap.Int("body_len", len(req.Body)))

	// Rate limit check
	if !s.checkRateLimit() {
		return nil, errors.New("rate limit exceeded")
	}

	// Validate request
	if req.From == "" || req.To == "" || req.Body == "" {
		return nil, errors.New("from, to, and body are required")
	}

	// Calculate segments (160 chars for GSM-7, 70 for UCS-2)
	segments := s.calculateSegments(req.Body)

	// Calculate cost (mock: $0.0075 per segment)
	cost := float64(segments) * 0.0075

	// Create message record
	msg := &SMSMessage{
		ID:          uuid.New(),
		AccountID:   req.AccountID,
		Direction:   "OUTBOUND",
		MessageType: "SMS",
		From:        req.From,
		To:          req.To,
		Body:        req.Body,
		Segments:    segments,
		Status:      "PENDING",
		Cost:        cost,
		CreatedAt:   time.Now(),
	}

	// Select provider and send
	provider := s.selectProvider()
	if provider == nil {
		return nil, errors.New("no available SMS providers")
	}

	// Send via SMPP (mock - in production would use go-smpp)
	providerMsgID, err := s.sendViaSMPP(ctx, provider, msg)
	if err != nil {
		msg.Status = "FAILED"
		msg.ErrorMessage = err.Error()
	} else {
		msg.Status = "SENT"
		msg.ProviderMessageID = providerMsgID
		now := time.Now()
		msg.SentAt = &now
	}

	// Store message
	s.mu.Lock()
	s.messages[msg.ID] = msg
	s.mu.Unlock()

	return &SMSResult{
		MessageID:   msg.ID,
		Status:      msg.Status,
		Segments:    segments,
		Cost:        cost,
		ProviderID:  providerMsgID,
		SubmittedAt: time.Now(),
	}, nil
}

// SendMMS sends an MMS message
func (s *smsService) SendMMS(ctx context.Context, req *SendMMSRequest) (*SMSResult, error) {
	s.logger.Info("Sending MMS",
		zap.String("from", req.From),
		zap.String("to", req.To),
		zap.Int("media_count", len(req.MediaURLs)))

	if len(req.MediaURLs) == 0 {
		return nil, errors.New("MMS requires at least one media URL")
	}

	// Create message record
	msg := &SMSMessage{
		ID:          uuid.New(),
		AccountID:   req.AccountID,
		Direction:   "OUTBOUND",
		MessageType: "MMS",
		From:        req.From,
		To:          req.To,
		Body:        req.Body,
		MediaURLs:   req.MediaURLs,
		Segments:    1,
		Status:      "SENT",
		Cost:        0.025, // $0.025 per MMS
		CreatedAt:   time.Now(),
	}

	now := time.Now()
	msg.SentAt = &now

	s.mu.Lock()
	s.messages[msg.ID] = msg
	s.mu.Unlock()

	return &SMSResult{
		MessageID:   msg.ID,
		Status:      "SENT",
		Segments:    1,
		Cost:        msg.Cost,
		SubmittedAt: now,
	}, nil
}

// GetMessage retrieves a message by ID
func (s *smsService) GetMessage(ctx context.Context, messageID uuid.UUID) (*SMSMessage, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	if msg, exists := s.messages[messageID]; exists {
		return msg, nil
	}
	return nil, errors.New("message not found")
}

// GetMessagesByAccount retrieves messages for an account
func (s *smsService) GetMessagesByAccount(ctx context.Context, accountID uuid.UUID, limit, offset int) ([]*SMSMessage, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	var messages []*SMSMessage
	for _, msg := range s.messages {
		if msg.AccountID == accountID {
			messages = append(messages, msg)
		}
	}
	return messages, nil
}

// HandleDeliveryReceipt processes a delivery receipt
func (s *smsService) HandleDeliveryReceipt(ctx context.Context, receipt *DeliveryReceipt) error {
	s.logger.Info("Processing delivery receipt",
		zap.String("provider_id", receipt.ProviderMessageID),
		zap.String("status", receipt.Status))

	// Update message status based on receipt
	s.mu.Lock()
	defer s.mu.Unlock()

	for _, msg := range s.messages {
		if msg.ProviderMessageID == receipt.ProviderMessageID {
			msg.Status = receipt.Status
			if receipt.Status == "DELIVERED" {
				msg.DeliveredAt = &receipt.Timestamp
			}
			if receipt.ErrorCode != "" {
				msg.ErrorCode = receipt.ErrorCode
			}
			break
		}
	}

	return nil
}

// HandleInboundMessage processes an inbound SMS
func (s *smsService) HandleInboundMessage(ctx context.Context, inbound *InboundSMS) error {
	s.logger.Info("Processing inbound SMS",
		zap.String("from", inbound.From),
		zap.String("to", inbound.To))

	// Determine account by "to" number
	// In production: lookup DID ownership

	msg := &SMSMessage{
		ID:          uuid.New(),
		Direction:   "INBOUND",
		MessageType: "SMS",
		From:        inbound.From,
		To:          inbound.To,
		Body:        inbound.Body,
		MediaURLs:   inbound.MediaURLs,
		Status:      "RECEIVED",
		CreatedAt:   time.Now(),
	}

	if len(inbound.MediaURLs) > 0 {
		msg.MessageType = "MMS"
	}

	s.mu.Lock()
	s.messages[msg.ID] = msg
	s.mu.Unlock()

	// Trigger webhook for inbound message
	// s.triggerWebhook(msg)

	return nil
}

func (s *smsService) selectProvider() *SMPPProvider {
	// Simple round-robin, in production would consider load and health
	for _, p := range s.providers {
		if p.Status == "ACTIVE" {
			return p
		}
	}
	return nil
}

func (s *smsService) sendViaSMPP(ctx context.Context, provider *SMPPProvider, msg *SMSMessage) (string, error) {
	// Mock SMPP send - in production would use go-smpp library
	//
	// tx := smpp.NewTransmitter(net.JoinHostPort(provider.Host, fmt.Sprintf("%d", provider.Port)), time.Second*10)
	// resp, err := tx.Submit(pdu)

	providerMsgID := fmt.Sprintf("SMPP-%d", time.Now().UnixNano())
	atomic.AddInt64(&provider.messageCount, 1)
	return providerMsgID, nil
}

func (s *smsService) calculateSegments(body string) int {
	// GSM-7 encoding: 160 chars per segment, 153 for multi-part
	// UCS-2 encoding: 70 chars per segment, 67 for multi-part

	length := len(body)
	if s.isGSM7(body) {
		if length <= 160 {
			return 1
		}
		return (length + 152) / 153
	}
	// UCS-2
	if length <= 70 {
		return 1
	}
	return (length + 66) / 67
}

func (s *smsService) isGSM7(text string) bool {
	// Check if text is GSM-7 compatible
	gsm7 := "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞ ÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà"
	for _, r := range text {
		found := false
		for _, g := range gsm7 {
			if r == g {
				found = true
				break
			}
		}
		if !found {
			return false
		}
	}
	return true
}

func (s *smsService) checkRateLimit() bool {
	now := time.Now()
	if now.Sub(s.tpsResetTime) >= time.Second {
		atomic.StoreInt64(&s.tpsCounter, 0)
		s.tpsResetTime = now
	}

	current := atomic.AddInt64(&s.tpsCounter, 1)
	return current <= s.maxTPS
}
