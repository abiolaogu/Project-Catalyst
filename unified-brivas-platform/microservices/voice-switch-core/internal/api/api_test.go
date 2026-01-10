package api

import (
	"context"
	"time"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/google/uuid"
	"github.com/stretchr/testify/mock"
)

// MockWebRTCService is a mock implementation of WebRTCService
type MockWebRTCService struct {
	mock.Mock
}

func (m *MockWebRTCService) CreateSession(ctx context.Context, req *model.WebRTCSessionRequest) (*model.WebRTCSession, error) {
	args := m.Called(ctx, req)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.WebRTCSession), args.Error(1)
}

func (m *MockWebRTCService) GetSession(ctx context.Context, sessionID string) (*model.WebRTCSession, error) {
	args := m.Called(ctx, sessionID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.WebRTCSession), args.Error(1)
}

func (m *MockWebRTCService) ListActiveSessions(ctx context.Context, accountID *uuid.UUID) ([]*model.WebRTCSession, error) {
	args := m.Called(ctx, accountID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*model.WebRTCSession), args.Error(1)
}

func (m *MockWebRTCService) TerminateSession(ctx context.Context, sessionID string) error {
	args := m.Called(ctx, sessionID)
	return args.Error(0)
}

func (m *MockWebRTCService) SetLocalSDP(ctx context.Context, sessionID string, sdp string) error {
	args := m.Called(ctx, sessionID, sdp)
	return args.Error(0)
}

func (m *MockWebRTCService) SetRemoteSDP(ctx context.Context, sessionID string, sdp string) error {
	args := m.Called(ctx, sessionID, sdp)
	return args.Error(0)
}

func (m *MockWebRTCService) AddLocalICECandidate(ctx context.Context, sessionID string, candidate *model.ICECandidate) error {
	args := m.Called(ctx, sessionID, candidate)
	return args.Error(0)
}

func (m *MockWebRTCService) AddRemoteICECandidate(ctx context.Context, sessionID string, candidate *model.ICECandidate) error {
	args := m.Called(ctx, sessionID, candidate)
	return args.Error(0)
}

func (m *MockWebRTCService) GetICECandidates(ctx context.Context, sessionID string) ([]model.ICECandidate, error) {
	args := m.Called(ctx, sessionID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]model.ICECandidate), args.Error(1)
}

func (m *MockWebRTCService) UpdateState(ctx context.Context, sessionID string, state string) error {
	args := m.Called(ctx, sessionID, state)
	return args.Error(0)
}

func (m *MockWebRTCService) UpdateICEConnectionState(ctx context.Context, sessionID string, state string) error {
	args := m.Called(ctx, sessionID, state)
	return args.Error(0)
}

func (m *MockWebRTCService) GetSupportedCodecs(ctx context.Context, codecType string) ([]*model.Codec, error) {
	args := m.Called(ctx, codecType)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*model.Codec), args.Error(1)
}

func (m *MockWebRTCService) NegotiateCodecs(ctx context.Context, sessionID string, offeredCodecs []string) ([]string, error) {
	args := m.Called(ctx, sessionID, offeredCodecs)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]string), args.Error(1)
}

// MockCarrierService is a mock implementation of CarrierService
type MockCarrierService struct {
	mock.Mock
}

func (m *MockCarrierService) List(ctx context.Context, page, limit int) ([]*model.Carrier, int, error) {
	args := m.Called(ctx, page, limit)
	if args.Get(0) == nil {
		return nil, 0, args.Error(2)
	}
	return args.Get(0).([]*model.Carrier), args.Get(1).(int), args.Error(2)
}

func (m *MockCarrierService) Create(ctx context.Context, req *model.CarrierCreate) (*model.Carrier, error) {
	args := m.Called(ctx, req)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.Carrier), args.Error(1)
}

func (m *MockCarrierService) GetByID(ctx context.Context, id uuid.UUID) (*model.Carrier, error) {
	args := m.Called(ctx, id)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.Carrier), args.Error(1)
}

func (m *MockCarrierService) Update(ctx context.Context, id uuid.UUID, req *model.CarrierUpdate) error {
	args := m.Called(ctx, id, req)
	return args.Error(0)
}

func (m *MockCarrierService) Delete(ctx context.Context, id uuid.UUID) error {
	args := m.Called(ctx, id)
	return args.Error(0)
}

func (m *MockCarrierService) GetStats(ctx context.Context, id uuid.UUID, start, end time.Time) (*model.CarrierStats, error) {
	args := m.Called(ctx, id, start, end)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.CarrierStats), args.Error(1)
}

func (m *MockCarrierService) ListCursor(ctx context.Context, cursor *model.Cursor, limit int) (*model.CursorResult[*model.Carrier], error) {
	args := m.Called(ctx, cursor, limit)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.CursorResult[*model.Carrier]), args.Error(1)
}

func (m *MockCarrierService) GetSummary(ctx context.Context) (*model.CarrierSummary, error) {
	args := m.Called(ctx)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*model.CarrierSummary), args.Error(1)
}

func (m *MockCarrierService) CreateBatch(ctx context.Context, carriers []*model.CarrierCreate) ([]*model.Carrier, error) {
	args := m.Called(ctx, carriers)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*model.Carrier), args.Error(1)
}

func (m *MockCarrierService) UpdateBatch(ctx context.Context, updates map[uuid.UUID]*model.CarrierUpdate) error {
	args := m.Called(ctx, updates)
	return args.Error(0)
}

func (m *MockCarrierService) DeleteBatch(ctx context.Context, ids []uuid.UUID) error {
	args := m.Called(ctx, ids)
	return args.Error(0)
}

func (m *MockCarrierService) GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*model.Carrier, error) {
	args := m.Called(ctx, ids)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*model.Carrier), args.Error(1)
}

func (m *MockCarrierService) GetStatsBatch(ctx context.Context, ids []uuid.UUID, startDate, endDate time.Time) (map[uuid.UUID]*model.CarrierStats, error) {
	args := m.Called(ctx, ids, startDate, endDate)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(map[uuid.UUID]*model.CarrierStats), args.Error(1)
}
