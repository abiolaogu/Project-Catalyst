package service

import (
	"context"

	"github.com/google/uuid"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/repository"
)

type RouteService interface {
	List(ctx context.Context, carrierID *uuid.UUID) ([]*model.Route, error)
	Create(ctx context.Context, route *model.RouteCreate) (*model.Route, error)
	Delete(ctx context.Context, id uuid.UUID) error
}

type routeService struct {
	repo repository.RouteRepository
}

func NewRouteService(repo repository.RouteRepository) RouteService {
	return &routeService{repo: repo}
}

func (s *routeService) List(ctx context.Context, carrierID *uuid.UUID) ([]*model.Route, error) {
	return s.repo.List(ctx, carrierID)
}

func (s *routeService) Create(ctx context.Context, route *model.RouteCreate) (*model.Route, error) {
	return s.repo.Create(ctx, route)
}

func (s *routeService) Delete(ctx context.Context, id uuid.UUID) error {
	return s.repo.Delete(ctx, id)
}
