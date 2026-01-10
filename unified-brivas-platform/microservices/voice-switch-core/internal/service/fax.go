package service

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// FaxService handles fax operations (T.38/SpanDSP)
type FaxService interface {
	SendFax(ctx context.Context, req *SendFaxRequest) (*FaxResult, error)
	ReceiveFax(ctx context.Context, callID, from, to string) (*FaxMessage, error)
	GetFax(ctx context.Context, faxID uuid.UUID) (*FaxMessage, error)
	ListFaxes(ctx context.Context, accountID uuid.UUID, limit, offset int) ([]*FaxMessage, error)
}

type SendFaxRequest struct {
	AccountID    uuid.UUID `json:"account_id"`
	From         string    `json:"from"`
	To           string    `json:"to"`
	DocumentURL  string    `json:"document_url"`
	DocumentData []byte    `json:"document_data,omitempty"`
	Resolution   string    `json:"resolution"` // STANDARD, FINE, SUPERFINE
	EmailOnSent  string    `json:"email_on_sent,omitempty"`
}

type FaxResult struct {
	FaxID       uuid.UUID `json:"fax_id"`
	Status      string    `json:"status"`
	Pages       int       `json:"pages"`
	Cost        float64   `json:"cost"`
	SubmittedAt time.Time `json:"submitted_at"`
	Error       string    `json:"error,omitempty"`
}

type FaxMessage struct {
	ID              uuid.UUID `json:"id" db:"id"`
	AccountID       uuid.UUID `json:"account_id" db:"account_id"`
	Direction       string    `json:"direction" db:"direction"`
	From            string    `json:"from_number" db:"from_number"`
	To              string    `json:"to_number" db:"to_number"`
	Pages           int       `json:"pages" db:"pages"`
	Status          string    `json:"status" db:"status"`
	PDFPath         string    `json:"pdf_path" db:"pdf_path"`
	TIFFPath        string    `json:"tiff_path" db:"tiff_path"`
	Resolution      string    `json:"resolution" db:"resolution"`
	EmailSentTo     string    `json:"email_sent_to,omitempty" db:"email_sent_to"`
	DurationSeconds int       `json:"duration_seconds" db:"duration_seconds"`
	ErrorCode       string    `json:"error_code,omitempty" db:"error_code"`
	ErrorMessage    string    `json:"error_message,omitempty" db:"error_message"`
	CreatedAt       time.Time `json:"created_at" db:"created_at"`
}

type faxService struct {
	logger  *zap.Logger
	faxes   map[uuid.UUID]*FaxMessage
	faxesMu sync.RWMutex
}

func NewFaxService(logger *zap.Logger) FaxService {
	return &faxService{
		logger: logger,
		faxes:  make(map[uuid.UUID]*FaxMessage),
	}
}

func (s *faxService) SendFax(ctx context.Context, req *SendFaxRequest) (*FaxResult, error) {
	s.logger.Info("Sending fax", zap.String("to", req.To))

	if req.To == "" || (req.DocumentURL == "" && len(req.DocumentData) == 0) {
		return nil, errors.New("to and document are required")
	}

	fax := &FaxMessage{
		ID:         uuid.New(),
		AccountID:  req.AccountID,
		Direction:  "OUTBOUND",
		From:       req.From,
		To:         req.To,
		Pages:      1,
		Status:     "SENDING",
		Resolution: req.Resolution,
		CreatedAt:  time.Now(),
	}

	if fax.Resolution == "" {
		fax.Resolution = "FINE"
	}

	s.faxesMu.Lock()
	s.faxes[fax.ID] = fax
	s.faxesMu.Unlock()

	// In production: convert PDF to TIFF, send via T.38/SpanDSP
	go s.processFaxSend(fax)

	return &FaxResult{
		FaxID:       fax.ID,
		Status:      "SENDING",
		Pages:       fax.Pages,
		Cost:        0.10,
		SubmittedAt: time.Now(),
	}, nil
}

func (s *faxService) processFaxSend(fax *FaxMessage) {
	time.Sleep(5 * time.Second) // Simulate fax transmission

	s.faxesMu.Lock()
	fax.Status = "SENT"
	fax.DurationSeconds = 30
	s.faxesMu.Unlock()

	s.logger.Info("Fax sent", zap.String("fax_id", fax.ID.String()))
}

func (s *faxService) ReceiveFax(ctx context.Context, callID, from, to string) (*FaxMessage, error) {
	s.logger.Info("Receiving fax", zap.String("from", from))

	fax := &FaxMessage{
		ID:        uuid.New(),
		Direction: "INBOUND",
		From:      from,
		To:        to,
		Status:    "RECEIVING",
		CreatedAt: time.Now(),
	}

	s.faxesMu.Lock()
	s.faxes[fax.ID] = fax
	s.faxesMu.Unlock()

	// In production: handle T.38 stream, convert to PDF, email
	go s.processFaxReceive(fax)

	return fax, nil
}

func (s *faxService) processFaxReceive(fax *FaxMessage) {
	time.Sleep(10 * time.Second)

	s.faxesMu.Lock()
	fax.Status = "RECEIVED"
	fax.Pages = 2
	fax.PDFPath = "/faxes/" + fax.ID.String() + ".pdf"
	s.faxesMu.Unlock()

	// Send email notification
	s.logger.Info("Fax received", zap.String("fax_id", fax.ID.String()))
}

func (s *faxService) GetFax(ctx context.Context, faxID uuid.UUID) (*FaxMessage, error) {
	s.faxesMu.RLock()
	defer s.faxesMu.RUnlock()

	if fax, exists := s.faxes[faxID]; exists {
		return fax, nil
	}
	return nil, errors.New("fax not found")
}

func (s *faxService) ListFaxes(ctx context.Context, accountID uuid.UUID, limit, offset int) ([]*FaxMessage, error) {
	s.faxesMu.RLock()
	defer s.faxesMu.RUnlock()

	var faxes []*FaxMessage
	for _, fax := range s.faxes {
		if fax.AccountID == accountID {
			faxes = append(faxes, fax)
		}
	}
	return faxes, nil
}
