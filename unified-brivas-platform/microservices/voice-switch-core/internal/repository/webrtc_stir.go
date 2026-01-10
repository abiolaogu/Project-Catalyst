package repository

import (
	"context"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/google/uuid"
)

// WebRTCRepository interface for WebRTC session persistence
type WebRTCRepository interface {
	CreateSession(ctx context.Context, session *model.WebRTCSession) error
	GetSession(ctx context.Context, id uuid.UUID) (*model.WebRTCSession, error)
	GetBySessionID(ctx context.Context, sessionID string) (*model.WebRTCSession, error)
	UpdateSession(ctx context.Context, session *model.WebRTCSession) error
	DeleteSession(ctx context.Context, id uuid.UUID) error
	ListActiveSessions(ctx context.Context, limit, offset int) ([]model.WebRTCSession, error)
	GetCodecsByType(ctx context.Context, codecType string) ([]*model.Codec, error)
}

// STIRSHAKENRepository interface for STIR/SHAKEN certificate management
type STIRSHAKENRepository interface {
	CreateCertificate(ctx context.Context, cert *model.STIRSHAKENCert) error
	GetCertificateByID(ctx context.Context, id uuid.UUID) (*model.STIRSHAKENCert, error)
	GetCertByOrgID(ctx context.Context, orgID uuid.UUID) (*model.STIRSHAKENCert, error)
	GetActiveCert(ctx context.Context, orgID uuid.UUID) (*model.STIRSHAKENCert, error)
	UpdateCertificate(ctx context.Context, cert *model.STIRSHAKENCert) error
	DeleteCertificate(ctx context.Context, id uuid.UUID) error
	ListCertificates(ctx context.Context, limit, offset int) ([]model.STIRSHAKENCert, error)
	GetStatusByID(ctx context.Context, id int) (*model.STIRSHAKENStatus, error)
	GetStatusByCode(ctx context.Context, code string) (*model.STIRSHAKENStatus, error)
}
