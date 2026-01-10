package repository

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/example/voice-switch-im/backend/internal/model"
)

// CarrierRepository defines the interface for carrier data access
type CarrierRepository interface {
	Create(ctx context.Context, carrier *model.CarrierCreate) (*model.Carrier, error)
	GetByID(ctx context.Context, id uuid.UUID) (*model.Carrier, error)
	List(ctx context.Context, page, limit int) ([]*model.Carrier, int, error)
	ListCursor(ctx context.Context, cursor *model.Cursor, limit int) (*model.CursorResult[*model.Carrier], error)
	Update(ctx context.Context, id uuid.UUID, update *model.CarrierUpdate) error
	Delete(ctx context.Context, id uuid.UUID) error
	GetStats(ctx context.Context, id uuid.UUID, startDate, endDate time.Time) (*model.CarrierStats, error)
	GetSummary(ctx context.Context) (*model.CarrierSummary, error)

	// Batch operations for high throughput
	CreateBatch(ctx context.Context, carriers []*model.CarrierCreate) ([]*model.Carrier, error)
	UpdateBatch(ctx context.Context, updates map[uuid.UUID]*model.CarrierUpdate) error
	DeleteBatch(ctx context.Context, ids []uuid.UUID) error
	GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*model.Carrier, error)
	GetStatsBatch(ctx context.Context, ids []uuid.UUID, startDate, endDate time.Time) (map[uuid.UUID]*model.CarrierStats, error)
}

type carrierRepository struct {
	db    *pgxpool.Pool
	stmts *preparedStatements
}

type preparedStatements struct {
	getByID    string
	list       string
	listCursor string
	summary    string
	getStats   string
	create     string
	update     string
	delete     string
}

// NewCarrierRepository creates a new carrier repository with optimized query handling
func NewCarrierRepository(db *pgxpool.Pool) CarrierRepository {
	return &carrierRepository{
		db: db,
		stmts: &preparedStatements{
			getByID: `
				SELECT id, name, ip_address, port, transport, auth_type, username,
				       max_concurrent_calls, status, created_at, updated_at
				FROM carriers
				WHERE id = $1`,

			// Optimized: Single query with window function for count (eliminates N+1)
			list: `
				SELECT id, name, ip_address, port, transport, auth_type, username,
				       max_concurrent_calls, status, created_at, updated_at,
				       COUNT(*) OVER() AS total_count
				FROM carriers
				ORDER BY created_at DESC
				LIMIT $1 OFFSET $2`,

			// Cursor-based pagination for O(1) performance
			listCursor: `
				SELECT id, name, ip_address, port, transport, auth_type, username,
				       max_concurrent_calls, status, created_at, updated_at,
				       COUNT(*) OVER() AS total_count
				FROM carriers
				WHERE ($1::timestamptz IS NULL OR created_at < $1)
				  AND ($2::uuid IS NULL OR id < $2)
				ORDER BY created_at DESC, id DESC
				LIMIT $3`,

			// Optimized summary query - single query instead of list + filter
			summary: `
				SELECT
					COUNT(*) AS total_carriers,
					COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active_carriers,
					COALESCE(SUM(max_concurrent_calls) FILTER (WHERE status = 'ACTIVE'), 0) AS total_capacity
				FROM carriers`,

			// Optimized stats query using materialized view when available
			getStats: `
				SELECT
					COALESCE(SUM(attempts), 0) AS attempts,
					COALESCE(SUM(answered), 0) AS answered,
					COALESCE(AVG(avg_pdd_ms), 0) AS avg_pdd,
					COALESCE(AVG(avg_duration), 0) AS avg_duration,
					COALESCE(SUM(revenue), 0) AS revenue,
					COALESCE(SUM(cost), 0) AS cost
				FROM analytics.carrier_perf_daily
				WHERE carrier_id = $1
				  AND date >= $2
				  AND date < $3`,

			create: `
				INSERT INTO carriers (name, ip_address, port, transport, auth_type, username, password, max_concurrent_calls, status)
				VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE')
				RETURNING id, name, ip_address, port, transport, auth_type, username, max_concurrent_calls, status, created_at, updated_at`,

			update: `
				UPDATE carriers
				SET name = COALESCE($1, name),
				    port = COALESCE($2, port),
				    max_concurrent_calls = COALESCE($3, max_concurrent_calls),
				    status = COALESCE($4, status),
				    updated_at = NOW()
				WHERE id = $5`,

			delete: `DELETE FROM carriers WHERE id = $1`,
		},
	}
}

func (r *carrierRepository) Create(ctx context.Context, carrier *model.CarrierCreate) (*model.Carrier, error) {
	var result model.Carrier
	if err := r.db.QueryRow(ctx, r.stmts.create,
		carrier.Name,
		carrier.IPAddress,
		carrier.Port,
		carrier.Transport,
		carrier.AuthType,
		carrier.Username,
		carrier.Password,
		carrier.MaxConcurrentCalls,
	).Scan(
		&result.ID,
		&result.Name,
		&result.IPAddress,
		&result.Port,
		&result.Transport,
		&result.AuthType,
		&result.Username,
		&result.MaxConcurrentCalls,
		&result.Status,
		&result.CreatedAt,
		&result.UpdatedAt,
	); err != nil {
		return nil, fmt.Errorf("failed to create carrier: %w", err)
	}

	return &result, nil
}

func (r *carrierRepository) GetByID(ctx context.Context, id uuid.UUID) (*model.Carrier, error) {
	var carrier model.Carrier
	err := r.db.QueryRow(ctx, r.stmts.getByID, id).Scan(
		&carrier.ID,
		&carrier.Name,
		&carrier.IPAddress,
		&carrier.Port,
		&carrier.Transport,
		&carrier.AuthType,
		&carrier.Username,
		&carrier.MaxConcurrentCalls,
		&carrier.Status,
		&carrier.CreatedAt,
		&carrier.UpdatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, fmt.Errorf("carrier not found")
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get carrier: %w", err)
	}

	return &carrier, nil
}

// List retrieves carriers with optimized single-query pagination
func (r *carrierRepository) List(ctx context.Context, page, limit int) ([]*model.Carrier, int, error) {
	offset := (page - 1) * limit

	rows, err := r.db.Query(ctx, r.stmts.list, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to list carriers: %w", err)
	}
	defer rows.Close()

	var carriers []*model.Carrier
	var total int

	for rows.Next() {
		var carrier model.Carrier
		if err := rows.Scan(
			&carrier.ID,
			&carrier.Name,
			&carrier.IPAddress,
			&carrier.Port,
			&carrier.Transport,
			&carrier.AuthType,
			&carrier.Username,
			&carrier.MaxConcurrentCalls,
			&carrier.Status,
			&carrier.CreatedAt,
			&carrier.UpdatedAt,
			&total,
		); err != nil {
			return nil, 0, fmt.Errorf("failed to scan carrier: %w", err)
		}
		carriers = append(carriers, &carrier)
	}

	if err := rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating carriers: %w", err)
	}

	return carriers, total, nil
}

// ListCursor implements cursor-based pagination for O(1) performance on large datasets
func (r *carrierRepository) ListCursor(ctx context.Context, cursor *model.Cursor, limit int) (*model.CursorResult[*model.Carrier], error) {
	var cursorTime *time.Time
	var cursorID *uuid.UUID

	if cursor != nil {
		cursorTime = cursor.CreatedAt
		cursorID = cursor.ID
	}

	rows, err := r.db.Query(ctx, r.stmts.listCursor, cursorTime, cursorID, limit+1)
	if err != nil {
		return nil, fmt.Errorf("failed to list carriers: %w", err)
	}
	defer rows.Close()

	var carriers []*model.Carrier
	var total int

	for rows.Next() {
		var carrier model.Carrier
		if err := rows.Scan(
			&carrier.ID,
			&carrier.Name,
			&carrier.IPAddress,
			&carrier.Port,
			&carrier.Transport,
			&carrier.AuthType,
			&carrier.Username,
			&carrier.MaxConcurrentCalls,
			&carrier.Status,
			&carrier.CreatedAt,
			&carrier.UpdatedAt,
			&total,
		); err != nil {
			return nil, fmt.Errorf("failed to scan carrier: %w", err)
		}
		carriers = append(carriers, &carrier)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating carriers: %w", err)
	}

	result := &model.CursorResult[*model.Carrier]{
		Items: carriers,
		Total: total,
	}

	// Check if there are more results
	if len(carriers) > limit {
		result.HasMore = true
		result.Items = carriers[:limit]
		lastItem := carriers[limit-1]
		result.NextCursor = &model.Cursor{
			ID:        &lastItem.ID,
			CreatedAt: &lastItem.CreatedAt,
		}
	}

	return result, nil
}

func (r *carrierRepository) Update(ctx context.Context, id uuid.UUID, update *model.CarrierUpdate) error {
	result, err := r.db.Exec(ctx, r.stmts.update,
		update.Name,
		update.Port,
		update.MaxConcurrentCalls,
		update.Status,
		id,
	)
	if err != nil {
		return fmt.Errorf("failed to update carrier: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("carrier not found")
	}

	return nil
}

func (r *carrierRepository) Delete(ctx context.Context, id uuid.UUID) error {
	result, err := r.db.Exec(ctx, r.stmts.delete, id)
	if err != nil {
		return fmt.Errorf("failed to delete carrier: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("carrier not found")
	}
	return nil
}

// GetStats retrieves carrier statistics, preferring the materialized view for performance
func (r *carrierRepository) GetStats(ctx context.Context, id uuid.UUID, startDate, endDate time.Time) (*model.CarrierStats, error) {
	var (
		attempts    int
		answered    int
		avgPDD      float64
		avgDuration float64
		revenue     float64
		cost        float64
	)

	// Try materialized view first (much faster)
	err := r.db.QueryRow(ctx, r.stmts.getStats, id, startDate.Format("2006-01-02"), endDate.Format("2006-01-02")).Scan(
		&attempts,
		&answered,
		&avgPDD,
		&avgDuration,
		&revenue,
		&cost,
	)

	if err != nil {
		// Fallback to raw CDR table if materialized view is not available
		fallbackQuery := `
			SELECT
				COALESCE(COUNT(*), 0) as attempts,
				COALESCE(COUNT(*) FILTER (WHERE final_code = 200), 0) as answered,
				COALESCE(AVG(pdd_ms), 0) as avg_pdd,
				COALESCE(AVG(duration_sec) FILTER (WHERE final_code = 200), 0) as avg_duration,
				COALESCE(SUM(revenue), 0) as revenue,
				COALESCE(SUM(cost), 0) as cost
			FROM analytics.c4_cdr_fact
			WHERE carrier_id = $1
			  AND start_ts >= $2
			  AND start_ts < $3`

		if err := r.db.QueryRow(ctx, fallbackQuery, id, startDate, endDate).Scan(
			&attempts,
			&answered,
			&avgPDD,
			&avgDuration,
			&revenue,
			&cost,
		); err != nil {
			return nil, fmt.Errorf("failed to get carrier stats: %w", err)
		}
	}

	stats := &model.CarrierStats{CarrierID: id}
	stats.Period.Start = startDate.Format("2006-01-02")
	stats.Period.End = endDate.Format("2006-01-02")
	stats.Metrics.Attempts = attempts
	stats.Metrics.Answered = answered
	if attempts > 0 {
		stats.Metrics.ASR = float64(answered) / float64(attempts)
	}
	stats.Metrics.ACD = avgDuration
	stats.Metrics.AvgPDD = avgPDD
	stats.Metrics.Revenue = revenue
	stats.Metrics.Cost = cost
	stats.Metrics.Margin = revenue - cost

	return stats, nil
}

// GetSummary retrieves carrier summary with a single optimized query
func (r *carrierRepository) GetSummary(ctx context.Context) (*model.CarrierSummary, error) {
	var summary model.CarrierSummary
	err := r.db.QueryRow(ctx, r.stmts.summary).Scan(
		&summary.TotalCarriers,
		&summary.ActiveCarriers,
		&summary.TotalCapacity,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to get carrier summary: %w", err)
	}
	return &summary, nil
}

// CreateBatch creates multiple carriers in a single transaction
func (r *carrierRepository) CreateBatch(ctx context.Context, carriers []*model.CarrierCreate) ([]*model.Carrier, error) {
	if len(carriers) == 0 {
		return nil, nil
	}

	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	// Use COPY for maximum insert performance
	batch := &pgx.Batch{}
	for _, carrier := range carriers {
		batch.Queue(r.stmts.create,
			carrier.Name,
			carrier.IPAddress,
			carrier.Port,
			carrier.Transport,
			carrier.AuthType,
			carrier.Username,
			carrier.Password,
			carrier.MaxConcurrentCalls,
		)
	}

	results := tx.SendBatch(ctx, batch)
	defer results.Close()

	created := make([]*model.Carrier, 0, len(carriers))
	for range carriers {
		var result model.Carrier
		if err := results.QueryRow().Scan(
			&result.ID,
			&result.Name,
			&result.IPAddress,
			&result.Port,
			&result.Transport,
			&result.AuthType,
			&result.Username,
			&result.MaxConcurrentCalls,
			&result.Status,
			&result.CreatedAt,
			&result.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to create carrier: %w", err)
		}
		created = append(created, &result)
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	return created, nil
}

// UpdateBatch updates multiple carriers in a single transaction
func (r *carrierRepository) UpdateBatch(ctx context.Context, updates map[uuid.UUID]*model.CarrierUpdate) error {
	if len(updates) == 0 {
		return nil
	}

	tx, err := r.db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	batch := &pgx.Batch{}
	for id, update := range updates {
		batch.Queue(r.stmts.update,
			update.Name,
			update.Port,
			update.MaxConcurrentCalls,
			update.Status,
			id,
		)
	}

	results := tx.SendBatch(ctx, batch)
	if err := results.Close(); err != nil {
		return fmt.Errorf("failed to execute batch update: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	return nil
}

// DeleteBatch deletes multiple carriers in a single query
func (r *carrierRepository) DeleteBatch(ctx context.Context, ids []uuid.UUID) error {
	if len(ids) == 0 {
		return nil
	}

	query := `DELETE FROM carriers WHERE id = ANY($1)`
	result, err := r.db.Exec(ctx, query, ids)
	if err != nil {
		return fmt.Errorf("failed to delete carriers: %w", err)
	}

	if result.RowsAffected() == 0 {
		return fmt.Errorf("no carriers found")
	}

	return nil
}

// GetByIDs retrieves multiple carriers by ID in a single query
func (r *carrierRepository) GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*model.Carrier, error) {
	if len(ids) == 0 {
		return nil, nil
	}

	query := `
		SELECT id, name, ip_address, port, transport, auth_type, username,
		       max_concurrent_calls, status, created_at, updated_at
		FROM carriers
		WHERE id = ANY($1)
		ORDER BY created_at DESC`

	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get carriers: %w", err)
	}
	defer rows.Close()

	carriers := make([]*model.Carrier, 0, len(ids))
	for rows.Next() {
		var carrier model.Carrier
		if err := rows.Scan(
			&carrier.ID,
			&carrier.Name,
			&carrier.IPAddress,
			&carrier.Port,
			&carrier.Transport,
			&carrier.AuthType,
			&carrier.Username,
			&carrier.MaxConcurrentCalls,
			&carrier.Status,
			&carrier.CreatedAt,
			&carrier.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan carrier: %w", err)
		}
		carriers = append(carriers, &carrier)
	}

	return carriers, nil
}

// GetStatsBatch retrieves stats for multiple carriers in a single query
func (r *carrierRepository) GetStatsBatch(ctx context.Context, ids []uuid.UUID, startDate, endDate time.Time) (map[uuid.UUID]*model.CarrierStats, error) {
	if len(ids) == 0 {
		return nil, nil
	}

	query := `
		SELECT
			carrier_id,
			COALESCE(SUM(attempts), 0) AS attempts,
			COALESCE(SUM(answered), 0) AS answered,
			COALESCE(AVG(avg_pdd_ms), 0) AS avg_pdd,
			COALESCE(AVG(avg_duration), 0) AS avg_duration,
			COALESCE(SUM(revenue), 0) AS revenue,
			COALESCE(SUM(cost), 0) AS cost
		FROM analytics.carrier_perf_daily
		WHERE carrier_id = ANY($1)
		  AND date >= $2
		  AND date < $3
		GROUP BY carrier_id`

	rows, err := r.db.Query(ctx, query, ids, startDate.Format("2006-01-02"), endDate.Format("2006-01-02"))
	if err != nil {
		return nil, fmt.Errorf("failed to get carrier stats batch: %w", err)
	}
	defer rows.Close()

	result := make(map[uuid.UUID]*model.CarrierStats, len(ids))

	for rows.Next() {
		var (
			carrierID   uuid.UUID
			attempts    int
			answered    int
			avgPDD      float64
			avgDuration float64
			revenue     float64
			cost        float64
		)

		if err := rows.Scan(&carrierID, &attempts, &answered, &avgPDD, &avgDuration, &revenue, &cost); err != nil {
			return nil, fmt.Errorf("failed to scan stats: %w", err)
		}

		stats := &model.CarrierStats{CarrierID: carrierID}
		stats.Period.Start = startDate.Format("2006-01-02")
		stats.Period.End = endDate.Format("2006-01-02")
		stats.Metrics.Attempts = attempts
		stats.Metrics.Answered = answered
		if attempts > 0 {
			stats.Metrics.ASR = float64(answered) / float64(attempts)
		}
		stats.Metrics.ACD = avgDuration
		stats.Metrics.AvgPDD = avgPDD
		stats.Metrics.Revenue = revenue
		stats.Metrics.Cost = cost
		stats.Metrics.Margin = revenue - cost

		result[carrierID] = stats
	}

	return result, nil
}
