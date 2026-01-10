package repository

import (
	"context"
	"strings"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type webrtcRepository struct {
	db *pgxpool.Pool
}

// NewWebRTCRepository creates a new WebRTC repository
func NewWebRTCRepository(db *pgxpool.Pool) WebRTCRepository {
	return &webrtcRepository{
		db: db,
	}
}

func (r *webrtcRepository) CreateSession(ctx context.Context, session *model.WebRTCSession) error {
	query := `
		INSERT INTO webrtc_sessions (
			session_id, account_id, remote_party, direction, state, 
			local_sdp, remote_sdp, local_ice_candidates, remote_ice_candidates, 
			created_at, updated_at
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		session.SessionID,
		session.AccountID,
		session.RemoteParty,
		session.Direction,
		session.State,
		session.LocalSDP,
		session.RemoteSDP,
		session.LocalCandidates,
		session.RemoteCandidates,
	).Scan(&session.ID, &session.CreatedAt, &session.UpdatedAt)
}

func (r *webrtcRepository) GetSession(ctx context.Context, id uuid.UUID) (*model.WebRTCSession, error) {
	query := `SELECT * FROM webrtc_sessions WHERE id = $1`
	var session model.WebRTCSession
	err := r.db.QueryRow(ctx, query, id).Scan(
		&session.ID, &session.SessionID, &session.AccountID, &session.RemoteParty,
		&session.Direction, &session.State, &session.LocalSDP, &session.RemoteSDP,
		&session.LocalCandidates, &session.RemoteCandidates,
		&session.CreatedAt, &session.UpdatedAt, &session.TerminatedAt, &session.DisconnectedAt,
	)
	if err != nil {
		return nil, err
	}
	return &session, nil
}

func (r *webrtcRepository) GetBySessionID(ctx context.Context, sessionID string) (*model.WebRTCSession, error) {
	query := `SELECT * FROM webrtc_sessions WHERE session_id = $1`
	var session model.WebRTCSession
	err := r.db.QueryRow(ctx, query, sessionID).Scan(
		&session.ID, &session.SessionID, &session.AccountID, &session.RemoteParty,
		&session.Direction, &session.State, &session.LocalSDP, &session.RemoteSDP,
		&session.LocalCandidates, &session.RemoteCandidates,
		&session.CreatedAt, &session.UpdatedAt, &session.TerminatedAt, &session.DisconnectedAt,
	)
	if err != nil {
		return nil, err
	}
	return &session, nil
}

func (r *webrtcRepository) UpdateSession(ctx context.Context, session *model.WebRTCSession) error {
	query := `
		UPDATE webrtc_sessions SET 
			state = $1, local_sdp = $2, remote_sdp = $3, 
			local_ice_candidates = $4, remote_ice_candidates = $5,
			terminated_at = $6, disconnected_at = $7, updated_at = NOW()
		WHERE id = $8`
	_, err := r.db.Exec(ctx, query,
		session.State, session.LocalSDP, session.RemoteSDP,
		session.LocalCandidates, session.RemoteCandidates,
		session.TerminatedAt, session.DisconnectedAt, session.ID,
	)
	return err
}

func (r *webrtcRepository) DeleteSession(ctx context.Context, id uuid.UUID) error {
	_, err := r.db.Exec(ctx, `DELETE FROM webrtc_sessions WHERE id = $1`, id)
	return err
}

func (r *webrtcRepository) ListActiveSessions(ctx context.Context, limit, offset int) ([]model.WebRTCSession, error) {
	query := `SELECT * FROM webrtc_sessions WHERE state != 'terminated' LIMIT $1 OFFSET $2`
	rows, err := r.db.Query(ctx, query, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var sessions []model.WebRTCSession
	for rows.Next() {
		var s model.WebRTCSession
		if err := rows.Scan(
			&s.ID, &s.SessionID, &s.AccountID, &s.RemoteParty,
			&s.Direction, &s.State, &s.LocalSDP, &s.RemoteSDP,
			&s.LocalCandidates, &s.RemoteCandidates,
			&s.CreatedAt, &s.UpdatedAt, &s.TerminatedAt, &s.DisconnectedAt,
		); err != nil {
			return nil, err
		}
		sessions = append(sessions, s)
	}
	return sessions, nil
}

func (r *webrtcRepository) GetCodecsByType(ctx context.Context, codecType string) ([]*model.Codec, error) {
	query := `SELECT id, name, codec_type, clock_rate, channels, payload_type FROM codecs`
	var args []interface{}
	if codecType != "" {
		query += ` WHERE codec_type = $1`
		args = append(args, strings.ToLower(codecType))
	}
	query += ` ORDER BY name`

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var codecs []*model.Codec
	for rows.Next() {
		var c model.Codec
		if err := rows.Scan(&c.ID, &c.Name, &c.Type, &c.ClockRate, &c.Channels, &c.PayloadType); err != nil {
			return nil, err
		}
		codecs = append(codecs, &c)
	}
	return codecs, nil
}
