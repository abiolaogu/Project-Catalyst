package service

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"sync"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// AIIVRService handles AI-powered IVR interactions
type AIIVRService interface {
	CreateSession(ctx context.Context, config *AIIVRConfig, callID string) (*AIIVRSession, error)
	ProcessAudio(ctx context.Context, sessionID string, audioData []byte) (*AIIVRResponse, error)
	EndSession(ctx context.Context, sessionID string) (*SessionSummary, error)
	GetTranscript(ctx context.Context, sessionID string) (*CallTranscript, error)
}

// AIIVRConfig represents the configuration for an AI IVR
type AIIVRConfig struct {
	ID                  uuid.UUID  `json:"id" db:"id"`
	AccountID           uuid.UUID  `json:"account_id" db:"account_id"`
	Name                string     `json:"name" db:"name"`
	SystemPrompt        string     `json:"system_prompt" db:"system_prompt"`
	Model               string     `json:"model" db:"model"`               // gpt-4, gpt-3.5-turbo
	ASRProvider         string     `json:"asr_provider" db:"asr_provider"` // whisper, deepgram
	TTSProvider         string     `json:"tts_provider" db:"tts_provider"` // elevenlabs, azure
	VoiceID             string     `json:"voice_id" db:"voice_id"`
	MaxTurns            int        `json:"max_turns" db:"max_turns"`
	TimeoutSeconds      int        `json:"timeout_seconds" db:"timeout_seconds"`
	FallbackExtensionID *uuid.UUID `json:"fallback_extension_id,omitempty" db:"fallback_extension_id"`
}

// AIIVRSession represents an active AI IVR session
type AIIVRSession struct {
	ID           string            `json:"session_id"`
	CallID       string            `json:"call_id"`
	Config       *AIIVRConfig      `json:"config"`
	Messages     []ChatMessage     `json:"messages"`
	TurnCount    int               `json:"turn_count"`
	StartTime    time.Time         `json:"start_time"`
	LastActivity time.Time         `json:"last_activity"`
	Status       string            `json:"status"` // ACTIVE, COMPLETED, TRANSFERRED, TIMEOUT
	Transcript   []TranscriptEntry `json:"transcript"`
	mu           sync.RWMutex
}

// ChatMessage represents a message in the conversation
type ChatMessage struct {
	Role      string    `json:"role"` // system, user, assistant
	Content   string    `json:"content"`
	Timestamp time.Time `json:"timestamp"`
}

// TranscriptEntry represents a single entry in the call transcript
type TranscriptEntry struct {
	Speaker    string    `json:"speaker"` // CALLER, AI
	Text       string    `json:"text"`
	Timestamp  time.Time `json:"timestamp"`
	Confidence float64   `json:"confidence,omitempty"`
}

// AIIVRResponse represents the AI's response to user input
type AIIVRResponse struct {
	SessionID      string     `json:"session_id"`
	UserTranscript string     `json:"user_transcript"`
	AIResponse     string     `json:"ai_response"`
	AudioURL       string     `json:"audio_url,omitempty"`
	AudioData      []byte     `json:"audio_data,omitempty"`
	Intent         string     `json:"intent,omitempty"`
	Entities       []Entity   `json:"entities,omitempty"`
	Action         *IVRAction `json:"action,omitempty"`
	ShouldEnd      bool       `json:"should_end"`
	Confidence     float64    `json:"confidence"`
}

// Entity represents an extracted entity from user input
type Entity struct {
	Type  string `json:"type"`
	Value string `json:"value"`
	Span  string `json:"span"`
}

// IVRAction represents an action to take based on AI analysis
type IVRAction struct {
	Type        string                 `json:"type"` // TRANSFER, DTMF, HANGUP, WAIT
	Destination string                 `json:"destination,omitempty"`
	Data        map[string]interface{} `json:"data,omitempty"`
}

// SessionSummary represents the summary of a completed session
type SessionSummary struct {
	SessionID     string    `json:"session_id"`
	CallID        string    `json:"call_id"`
	Duration      int       `json:"duration_seconds"`
	TurnCount     int       `json:"turn_count"`
	Outcome       string    `json:"outcome"`
	Intent        string    `json:"primary_intent"`
	Sentiment     string    `json:"sentiment"`
	Summary       string    `json:"summary"`
	TransferredTo string    `json:"transferred_to,omitempty"`
	EndTime       time.Time `json:"end_time"`
}

// CallTranscript represents the full transcript of a call
type CallTranscript struct {
	CallID    string            `json:"call_id"`
	SessionID string            `json:"session_id"`
	Duration  int               `json:"duration_seconds"`
	Entries   []TranscriptEntry `json:"entries"`
	Summary   string            `json:"summary"`
	Language  string            `json:"language"`
	Sentiment string            `json:"sentiment"`
	Keywords  []string          `json:"keywords"`
}

type aiIVRService struct {
	logger        *zap.Logger
	sessions      map[string]*AIIVRSession
	sessionsMu    sync.RWMutex
	openAIKey     string
	whisperURL    string
	elevenLabsKey string
	httpClient    *http.Client
}

// NewAIIVRService creates a new AI IVR service
func NewAIIVRService(logger *zap.Logger, openAIKey string) AIIVRService {
	return &aiIVRService{
		logger:     logger,
		sessions:   make(map[string]*AIIVRSession),
		openAIKey:  openAIKey,
		whisperURL: "https://api.openai.com/v1/audio/transcriptions",
		httpClient: &http.Client{Timeout: 30 * time.Second},
	}
}

// CreateSession creates a new AI IVR session
func (s *aiIVRService) CreateSession(ctx context.Context, config *AIIVRConfig, callID string) (*AIIVRSession, error) {
	s.logger.Info("Creating AI IVR session",
		zap.String("call_id", callID),
		zap.String("config_name", config.Name))

	session := &AIIVRSession{
		ID:           uuid.New().String(),
		CallID:       callID,
		Config:       config,
		Messages:     []ChatMessage{{Role: "system", Content: config.SystemPrompt, Timestamp: time.Now()}},
		TurnCount:    0,
		StartTime:    time.Now(),
		LastActivity: time.Now(),
		Status:       "ACTIVE",
		Transcript:   []TranscriptEntry{},
	}

	s.sessionsMu.Lock()
	s.sessions[session.ID] = session
	s.sessionsMu.Unlock()

	return session, nil
}

// ProcessAudio processes incoming audio and returns AI response
func (s *aiIVRService) ProcessAudio(ctx context.Context, sessionID string, audioData []byte) (*AIIVRResponse, error) {
	s.sessionsMu.RLock()
	session, exists := s.sessions[sessionID]
	s.sessionsMu.RUnlock()

	if !exists {
		return nil, errors.New("session not found")
	}

	session.mu.Lock()
	defer session.mu.Unlock()

	// 1. Transcribe audio using Whisper
	transcript, confidence, err := s.transcribeAudio(ctx, audioData)
	if err != nil {
		s.logger.Error("Transcription failed", zap.Error(err))
		return nil, fmt.Errorf("transcription failed: %w", err)
	}

	s.logger.Info("Audio transcribed",
		zap.String("transcript", transcript),
		zap.Float64("confidence", confidence))

	// Add to transcript
	session.Transcript = append(session.Transcript, TranscriptEntry{
		Speaker:    "CALLER",
		Text:       transcript,
		Timestamp:  time.Now(),
		Confidence: confidence,
	})

	// Add user message to conversation
	session.Messages = append(session.Messages, ChatMessage{
		Role:      "user",
		Content:   transcript,
		Timestamp: time.Now(),
	})

	// 2. Process with GPT-4 for understanding and response
	aiResponse, intent, entities, action, err := s.processWithLLM(ctx, session)
	if err != nil {
		s.logger.Error("LLM processing failed", zap.Error(err))
		return nil, fmt.Errorf("LLM processing failed: %w", err)
	}

	// Add assistant message
	session.Messages = append(session.Messages, ChatMessage{
		Role:      "assistant",
		Content:   aiResponse,
		Timestamp: time.Now(),
	})

	session.Transcript = append(session.Transcript, TranscriptEntry{
		Speaker:   "AI",
		Text:      aiResponse,
		Timestamp: time.Now(),
	})

	session.TurnCount++
	session.LastActivity = time.Now()

	// Check if should end
	shouldEnd := session.TurnCount >= session.Config.MaxTurns ||
		(action != nil && (action.Type == "HANGUP" || action.Type == "TRANSFER"))

	if shouldEnd {
		session.Status = "COMPLETED"
	}

	// 3. Generate TTS audio (mock - would use ElevenLabs)
	// audioResponse, _ := s.generateTTS(ctx, aiResponse, session.Config.VoiceID)

	return &AIIVRResponse{
		SessionID:      sessionID,
		UserTranscript: transcript,
		AIResponse:     aiResponse,
		Intent:         intent,
		Entities:       entities,
		Action:         action,
		ShouldEnd:      shouldEnd,
		Confidence:     confidence,
	}, nil
}

// EndSession ends an AI IVR session and returns summary
func (s *aiIVRService) EndSession(ctx context.Context, sessionID string) (*SessionSummary, error) {
	s.sessionsMu.Lock()
	session, exists := s.sessions[sessionID]
	if !exists {
		s.sessionsMu.Unlock()
		return nil, errors.New("session not found")
	}
	delete(s.sessions, sessionID)
	s.sessionsMu.Unlock()

	session.mu.Lock()
	defer session.mu.Unlock()

	duration := int(time.Since(session.StartTime).Seconds())

	// Generate summary using GPT
	summary, sentiment := s.generateSummary(ctx, session)

	return &SessionSummary{
		SessionID: sessionID,
		CallID:    session.CallID,
		Duration:  duration,
		TurnCount: session.TurnCount,
		Outcome:   session.Status,
		Summary:   summary,
		Sentiment: sentiment,
		EndTime:   time.Now(),
	}, nil
}

// GetTranscript retrieves the transcript for a session
func (s *aiIVRService) GetTranscript(ctx context.Context, sessionID string) (*CallTranscript, error) {
	s.sessionsMu.RLock()
	session, exists := s.sessions[sessionID]
	s.sessionsMu.RUnlock()

	if !exists {
		return nil, errors.New("session not found")
	}

	session.mu.RLock()
	defer session.mu.RUnlock()

	return &CallTranscript{
		CallID:    session.CallID,
		SessionID: sessionID,
		Duration:  int(time.Since(session.StartTime).Seconds()),
		Entries:   session.Transcript,
		Language:  "en",
	}, nil
}

func (s *aiIVRService) transcribeAudio(ctx context.Context, audioData []byte) (string, float64, error) {
	// In production: call Whisper API
	// For demo, return mock transcription
	return "Hello, I would like to check my account balance", 0.95, nil
}

func (s *aiIVRService) processWithLLM(ctx context.Context, session *AIIVRSession) (string, string, []Entity, *IVRAction, error) {
	// Build messages for GPT API
	messages := make([]map[string]string, len(session.Messages))
	for i, msg := range session.Messages {
		messages[i] = map[string]string{
			"role":    msg.Role,
			"content": msg.Content,
		}
	}

	// In production: call OpenAI GPT-4 API
	// requestBody := map[string]interface{}{
	// 	"model": session.Config.Model,
	// 	"messages": messages,
	// 	"functions": []map[string]interface{}{...}, // Function calling for actions
	// }

	// Mock response for demo
	response := "I can help you with that. Your current account balance is $245.67. Is there anything else I can help you with today?"
	intent := "BALANCE_INQUIRY"
	entities := []Entity{
		{Type: "action", Value: "check_balance", Span: "check my account balance"},
	}

	return response, intent, entities, nil, nil
}

func (s *aiIVRService) generateSummary(ctx context.Context, session *AIIVRSession) (string, string) {
	// Build conversation text
	var conversationText string
	for _, entry := range session.Transcript {
		conversationText += fmt.Sprintf("%s: %s\n", entry.Speaker, entry.Text)
	}

	// In production: call GPT for summarization
	summary := "Customer called to check account balance. Balance of $245.67 was provided. Call completed successfully."
	sentiment := "NEUTRAL"

	return summary, sentiment
}

func (s *aiIVRService) generateTTS(ctx context.Context, text, voiceID string) ([]byte, error) {
	// In production: call ElevenLabs API
	// POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}
	return nil, nil
}
