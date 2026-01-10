package service

import (
	"context"
	"errors"
	"sync"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// TranscriptionService handles real-time call transcription
type TranscriptionService interface {
	StartTranscription(ctx context.Context, callID string, opts *TranscriptionOptions) (*TranscriptionSession, error)
	ProcessAudioChunk(ctx context.Context, sessionID string, audioData []byte) (*TranscriptionChunk, error)
	EndTranscription(ctx context.Context, sessionID string) (*TranscriptionResult, error)
}

type TranscriptionOptions struct {
	Language          string   `json:"language"`
	EnableDiarization bool     `json:"enable_diarization"`
	VocabularyHints   []string `json:"vocabulary_hints,omitempty"`
}

type TranscriptionSession struct {
	ID        string                `json:"session_id"`
	CallID    string                `json:"call_id"`
	Options   *TranscriptionOptions `json:"options"`
	StartTime time.Time             `json:"start_time"`
	Status    string                `json:"status"`
	Chunks    []*TranscriptionChunk `json:"chunks"`
	FullText  string                `json:"full_text"`
	mu        sync.RWMutex
}

type TranscriptionChunk struct {
	ChunkID    string    `json:"chunk_id"`
	Text       string    `json:"text"`
	StartTime  float64   `json:"start_time"`
	EndTime    float64   `json:"end_time"`
	Speaker    string    `json:"speaker,omitempty"`
	Confidence float64   `json:"confidence"`
	IsFinal    bool      `json:"is_final"`
	ReceivedAt time.Time `json:"received_at"`
}

type TranscriptionResult struct {
	SessionID   string                `json:"session_id"`
	CallID      string                `json:"call_id"`
	FullText    string                `json:"full_text"`
	Summary     string                `json:"summary,omitempty"`
	Duration    float64               `json:"duration_seconds"`
	Language    string                `json:"language"`
	Sentiment   string                `json:"sentiment,omitempty"`
	Segments    []*TranscriptionChunk `json:"segments"`
	CompletedAt time.Time             `json:"completed_at"`
}

type transcriptionService struct {
	logger     *zap.Logger
	sessions   map[string]*TranscriptionSession
	sessionsMu sync.RWMutex
}

func NewTranscriptionService(logger *zap.Logger) TranscriptionService {
	return &transcriptionService{
		logger:   logger,
		sessions: make(map[string]*TranscriptionSession),
	}
}

func (s *transcriptionService) StartTranscription(ctx context.Context, callID string, opts *TranscriptionOptions) (*TranscriptionSession, error) {
	if opts.Language == "" {
		opts.Language = "en"
	}

	session := &TranscriptionSession{
		ID:        uuid.New().String(),
		CallID:    callID,
		Options:   opts,
		StartTime: time.Now(),
		Status:    "ACTIVE",
		Chunks:    []*TranscriptionChunk{},
	}

	s.sessionsMu.Lock()
	s.sessions[session.ID] = session
	s.sessionsMu.Unlock()

	s.logger.Info("Transcription started", zap.String("session_id", session.ID))
	return session, nil
}

func (s *transcriptionService) ProcessAudioChunk(ctx context.Context, sessionID string, audioData []byte) (*TranscriptionChunk, error) {
	s.sessionsMu.RLock()
	session, exists := s.sessions[sessionID]
	s.sessionsMu.RUnlock()

	if !exists {
		return nil, errors.New("session not found")
	}

	// Whisper API call would go here
	text := "Sample transcription text"

	session.mu.Lock()
	startTime := time.Since(session.StartTime).Seconds()

	chunk := &TranscriptionChunk{
		ChunkID:    uuid.New().String(),
		Text:       text,
		StartTime:  startTime,
		EndTime:    startTime + 1.0,
		Confidence: 0.95,
		IsFinal:    true,
		ReceivedAt: time.Now(),
	}

	session.Chunks = append(session.Chunks, chunk)
	session.FullText += " " + text
	session.mu.Unlock()

	return chunk, nil
}

func (s *transcriptionService) EndTranscription(ctx context.Context, sessionID string) (*TranscriptionResult, error) {
	s.sessionsMu.Lock()
	session, exists := s.sessions[sessionID]
	if exists {
		delete(s.sessions, sessionID)
	}
	s.sessionsMu.Unlock()

	if !exists {
		return nil, errors.New("session not found")
	}

	session.Status = "COMPLETED"

	return &TranscriptionResult{
		SessionID:   sessionID,
		CallID:      session.CallID,
		FullText:    session.FullText,
		Duration:    time.Since(session.StartTime).Seconds(),
		Language:    session.Options.Language,
		Segments:    session.Chunks,
		CompletedAt: time.Now(),
	}, nil
}
