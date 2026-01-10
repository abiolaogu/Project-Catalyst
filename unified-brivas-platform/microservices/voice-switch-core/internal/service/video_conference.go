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

// VideoConferenceService handles video conferencing operations
type VideoConferenceService interface {
	CreateRoom(ctx context.Context, req *CreateRoomRequest) (*VideoRoom, error)
	JoinRoom(ctx context.Context, roomID, participantID string) (*JoinRoomResponse, error)
	LeaveRoom(ctx context.Context, roomID, participantID string) error
	EndRoom(ctx context.Context, roomID string) error
	GetRoom(ctx context.Context, roomID string) (*VideoRoom, error)
	ListActiveRooms(ctx context.Context, accountID uuid.UUID) ([]*VideoRoom, error)
	StartRecording(ctx context.Context, roomID string) error
	StopRecording(ctx context.Context, roomID string) (*RecordingInfo, error)
	MuteParticipant(ctx context.Context, roomID, participantID string, audioMuted, videoMuted bool) error
}

// CreateRoomRequest represents a request to create a video room
type CreateRoomRequest struct {
	AccountID       uuid.UUID  `json:"account_id"`
	Name            string     `json:"name"`
	MaxParticipants int        `json:"max_participants"`
	EnableRecording bool       `json:"enable_recording"`
	EnableChat      bool       `json:"enable_chat"`
	WaitingRoom     bool       `json:"waiting_room"`
	Password        string     `json:"password,omitempty"`
	ScheduledStart  *time.Time `json:"scheduled_start,omitempty"`
	Duration        int        `json:"duration_minutes,omitempty"`
}

// VideoRoom represents a video conference room
type VideoRoom struct {
	ID              string         `json:"room_id"`
	AccountID       uuid.UUID      `json:"account_id"`
	Name            string         `json:"name"`
	Status          string         `json:"status"` // WAITING, ACTIVE, ENDED
	MaxParticipants int            `json:"max_participants"`
	Participants    []*Participant `json:"participants"`
	EnableRecording bool           `json:"enable_recording"`
	IsRecording     bool           `json:"is_recording"`
	EnableChat      bool           `json:"enable_chat"`
	WaitingRoom     bool           `json:"waiting_room"`
	CreatedAt       time.Time      `json:"created_at"`
	StartedAt       *time.Time     `json:"started_at,omitempty"`
	EndedAt         *time.Time     `json:"ended_at,omitempty"`
	Duration        int            `json:"duration_seconds,omitempty"`
	JanusRoomID     int64          `json:"janus_room_id,omitempty"`
	mu              sync.RWMutex
}

// Participant represents a participant in a video room
type Participant struct {
	ID          string     `json:"participant_id"`
	DisplayName string     `json:"display_name"`
	UserID      *uuid.UUID `json:"user_id,omitempty"`
	Role        string     `json:"role"` // HOST, MODERATOR, PARTICIPANT
	AudioMuted  bool       `json:"audio_muted"`
	VideoMuted  bool       `json:"video_muted"`
	HandRaised  bool       `json:"hand_raised"`
	JoinedAt    time.Time  `json:"joined_at"`
	JanusHandle int64      `json:"janus_handle,omitempty"`
}

// JoinRoomResponse contains the data needed to join a room
type JoinRoomResponse struct {
	RoomID      string      `json:"room_id"`
	JanusURL    string      `json:"janus_url"`
	JanusRoomID int64       `json:"janus_room_id"`
	Token       string      `json:"token"`
	ICEServers  []ICEServer `json:"ice_servers"`
}

// ICEServer represents a STUN/TURN server configuration
type ICEServer struct {
	URLs       []string `json:"urls"`
	Username   string   `json:"username,omitempty"`
	Credential string   `json:"credential,omitempty"`
}

// RecordingInfo contains information about a recording
type RecordingInfo struct {
	RecordingID string    `json:"recording_id"`
	RoomID      string    `json:"room_id"`
	Duration    int       `json:"duration_seconds"`
	FileSize    int64     `json:"file_size_bytes"`
	URL         string    `json:"url"`
	CreatedAt   time.Time `json:"created_at"`
}

// JanusClient handles communication with Janus Gateway
type JanusClient struct {
	baseURL    string
	adminKey   string
	httpClient *http.Client
}

type videoConferenceService struct {
	logger      *zap.Logger
	rooms       map[string]*VideoRoom
	roomsMu     sync.RWMutex
	janusClient *JanusClient
	turnServers []ICEServer
}

// NewVideoConferenceService creates a new video conference service
func NewVideoConferenceService(logger *zap.Logger, janusURL, janusAdminKey string) VideoConferenceService {
	return &videoConferenceService{
		logger: logger,
		rooms:  make(map[string]*VideoRoom),
		janusClient: &JanusClient{
			baseURL:    janusURL,
			adminKey:   janusAdminKey,
			httpClient: &http.Client{Timeout: 10 * time.Second},
		},
		turnServers: []ICEServer{
			{URLs: []string{"stun:stun.l.google.com:19302"}},
			// Add TURN servers for NAT traversal
		},
	}
}

// CreateRoom creates a new video conference room
func (s *videoConferenceService) CreateRoom(ctx context.Context, req *CreateRoomRequest) (*VideoRoom, error) {
	s.logger.Info("Creating video room",
		zap.String("name", req.Name),
		zap.Int("max_participants", req.MaxParticipants))

	if req.MaxParticipants <= 0 {
		req.MaxParticipants = 100
	}

	roomID := uuid.New().String()[:8]

	// Create room in Janus (mock - in production call Janus admin API)
	janusRoomID := time.Now().UnixNano() % 1000000

	room := &VideoRoom{
		ID:              roomID,
		AccountID:       req.AccountID,
		Name:            req.Name,
		Status:          "WAITING",
		MaxParticipants: req.MaxParticipants,
		Participants:    []*Participant{},
		EnableRecording: req.EnableRecording,
		EnableChat:      req.EnableChat,
		WaitingRoom:     req.WaitingRoom,
		CreatedAt:       time.Now(),
		JanusRoomID:     janusRoomID,
	}

	s.roomsMu.Lock()
	s.rooms[roomID] = room
	s.roomsMu.Unlock()

	s.logger.Info("Video room created",
		zap.String("room_id", roomID),
		zap.Int64("janus_room_id", janusRoomID))

	return room, nil
}

// JoinRoom adds a participant to a video room
func (s *videoConferenceService) JoinRoom(ctx context.Context, roomID, participantID string) (*JoinRoomResponse, error) {
	s.roomsMu.RLock()
	room, exists := s.rooms[roomID]
	s.roomsMu.RUnlock()

	if !exists {
		return nil, errors.New("room not found")
	}

	room.mu.Lock()
	defer room.mu.Unlock()

	if len(room.Participants) >= room.MaxParticipants {
		return nil, errors.New("room is full")
	}

	// Add participant
	participant := &Participant{
		ID:       participantID,
		Role:     "PARTICIPANT",
		JoinedAt: time.Now(),
	}

	// First participant becomes host
	if len(room.Participants) == 0 {
		participant.Role = "HOST"
		room.Status = "ACTIVE"
		now := time.Now()
		room.StartedAt = &now
	}

	room.Participants = append(room.Participants, participant)

	// Generate token for Janus connection
	token := uuid.New().String()

	return &JoinRoomResponse{
		RoomID:      roomID,
		JanusURL:    s.janusClient.baseURL,
		JanusRoomID: room.JanusRoomID,
		Token:       token,
		ICEServers:  s.turnServers,
	}, nil
}

// LeaveRoom removes a participant from a video room
func (s *videoConferenceService) LeaveRoom(ctx context.Context, roomID, participantID string) error {
	s.roomsMu.RLock()
	room, exists := s.rooms[roomID]
	s.roomsMu.RUnlock()

	if !exists {
		return errors.New("room not found")
	}

	room.mu.Lock()
	defer room.mu.Unlock()

	// Remove participant
	for i, p := range room.Participants {
		if p.ID == participantID {
			room.Participants = append(room.Participants[:i], room.Participants[i+1:]...)
			break
		}
	}

	// If no participants left, end the room
	if len(room.Participants) == 0 {
		room.Status = "ENDED"
		now := time.Now()
		room.EndedAt = &now
		if room.StartedAt != nil {
			room.Duration = int(now.Sub(*room.StartedAt).Seconds())
		}
	}

	return nil
}

// EndRoom ends a video conference room
func (s *videoConferenceService) EndRoom(ctx context.Context, roomID string) error {
	s.roomsMu.Lock()
	room, exists := s.rooms[roomID]
	if !exists {
		s.roomsMu.Unlock()
		return errors.New("room not found")
	}
	s.roomsMu.Unlock()

	room.mu.Lock()
	room.Status = "ENDED"
	now := time.Now()
	room.EndedAt = &now
	if room.StartedAt != nil {
		room.Duration = int(now.Sub(*room.StartedAt).Seconds())
	}
	room.mu.Unlock()

	// Destroy room in Janus
	// s.janusClient.DestroyRoom(room.JanusRoomID)

	s.logger.Info("Video room ended",
		zap.String("room_id", roomID),
		zap.Int("duration", room.Duration))

	return nil
}

// GetRoom retrieves a video room by ID
func (s *videoConferenceService) GetRoom(ctx context.Context, roomID string) (*VideoRoom, error) {
	s.roomsMu.RLock()
	defer s.roomsMu.RUnlock()

	if room, exists := s.rooms[roomID]; exists {
		return room, nil
	}
	return nil, errors.New("room not found")
}

// ListActiveRooms lists all active rooms for an account
func (s *videoConferenceService) ListActiveRooms(ctx context.Context, accountID uuid.UUID) ([]*VideoRoom, error) {
	s.roomsMu.RLock()
	defer s.roomsMu.RUnlock()

	var rooms []*VideoRoom
	for _, room := range s.rooms {
		if room.AccountID == accountID && room.Status != "ENDED" {
			rooms = append(rooms, room)
		}
	}
	return rooms, nil
}

// StartRecording starts recording a video room
func (s *videoConferenceService) StartRecording(ctx context.Context, roomID string) error {
	s.roomsMu.RLock()
	room, exists := s.rooms[roomID]
	s.roomsMu.RUnlock()

	if !exists {
		return errors.New("room not found")
	}

	room.mu.Lock()
	room.IsRecording = true
	room.mu.Unlock()

	s.logger.Info("Recording started", zap.String("room_id", roomID))
	return nil
}

// StopRecording stops recording and returns recording info
func (s *videoConferenceService) StopRecording(ctx context.Context, roomID string) (*RecordingInfo, error) {
	s.roomsMu.RLock()
	room, exists := s.rooms[roomID]
	s.roomsMu.RUnlock()

	if !exists {
		return nil, errors.New("room not found")
	}

	room.mu.Lock()
	room.IsRecording = false
	room.mu.Unlock()

	return &RecordingInfo{
		RecordingID: uuid.New().String(),
		RoomID:      roomID,
		Duration:    300, // 5 min mock
		URL:         fmt.Sprintf("/recordings/%s.mp4", roomID),
		CreatedAt:   time.Now(),
	}, nil
}

// MuteParticipant mutes/unmutes a participant
func (s *videoConferenceService) MuteParticipant(ctx context.Context, roomID, participantID string, audioMuted, videoMuted bool) error {
	s.roomsMu.RLock()
	room, exists := s.rooms[roomID]
	s.roomsMu.RUnlock()

	if !exists {
		return errors.New("room not found")
	}

	room.mu.Lock()
	defer room.mu.Unlock()

	for _, p := range room.Participants {
		if p.ID == participantID {
			p.AudioMuted = audioMuted
			p.VideoMuted = videoMuted
			break
		}
	}

	return nil
}
