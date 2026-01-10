package repository

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/example/voice-switch-im/backend/internal/model"
)

type RouteRepository interface {
	List(ctx context.Context, carrierID *uuid.UUID) ([]*model.Route, error)
	Create(ctx context.Context, route *model.RouteCreate) (*model.Route, error)
	Delete(ctx context.Context, id uuid.UUID) error
}

type routeRepository struct {
	db *pgxpool.Pool
}

func NewRouteRepository(db *pgxpool.Pool) RouteRepository {
	return &routeRepository{db: db}
}

func (r *routeRepository) List(ctx context.Context, carrierID *uuid.UUID) ([]*model.Route, error) {
	query := `
SELECT id, prefix, carrier_id, priority, rate, effective_date, expiry_date, created_at
FROM routes
WHERE ($1::uuid IS NULL OR carrier_id = $1)
ORDER BY priority ASC, created_at DESC
`

	rows, err := r.db.Query(ctx, query, carrierID)
	if err != nil {
		return nil, fmt.Errorf("failed to list routes: %w", err)
	}
	defer rows.Close()

	var routes []*model.Route
	for rows.Next() {
		var route model.Route
		if err := rows.Scan(
			&route.ID,
			&route.Prefix,
			&route.CarrierID,
			&route.Priority,
			&route.Rate,
			&route.EffectiveDate,
			&route.ExpiryDate,
			&route.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan route: %w", err)
		}
		routes = append(routes, &route)
	}

	return routes, nil
}

func (r *routeRepository) Create(ctx context.Context, route *model.RouteCreate) (*model.Route, error) {
	query := `
INSERT INTO routes (prefix, carrier_id, priority, rate, effective_date, expiry_date)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, prefix, carrier_id, priority, rate, effective_date, expiry_date, created_at
`

	var result model.Route
	if err := r.db.QueryRow(ctx, query,
		route.Prefix,
		route.CarrierID,
		route.Priority,
		route.Rate,
		route.EffectiveDate,
		route.ExpiryDate,
	).Scan(
		&result.ID,
		&result.Prefix,
		&result.CarrierID,
		&result.Priority,
		&result.Rate,
		&result.EffectiveDate,
		&result.ExpiryDate,
		&result.CreatedAt,
	); err != nil {
		return nil, fmt.Errorf("failed to create route: %w", err)
	}

	return &result, nil
}

func (r *routeRepository) Delete(ctx context.Context, id uuid.UUID) error {
	result, err := r.db.Exec(ctx, "DELETE FROM routes WHERE id = $1", id)
	if err != nil {
		return fmt.Errorf("failed to delete route: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("route not found")
	}
	return nil
}
