package service

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"

	"github.com/example/voice-switch-im/backend/internal/cache"
	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/repository"
)

// CarrierService defines the interface for carrier business logic
type CarrierService interface {
	Create(ctx context.Context, carrier *model.CarrierCreate) (*model.Carrier, error)
	GetByID(ctx context.Context, id uuid.UUID) (*model.Carrier, error)
	List(ctx context.Context, page, limit int) ([]*model.Carrier, int, error)
	ListCursor(ctx context.Context, cursor *model.Cursor, limit int) (*model.CursorResult[*model.Carrier], error)
	Update(ctx context.Context, id uuid.UUID, update *model.CarrierUpdate) error
	Delete(ctx context.Context, id uuid.UUID) error
	GetStats(ctx context.Context, id uuid.UUID, startDate, endDate time.Time) (*model.CarrierStats, error)
	GetSummary(ctx context.Context) (*model.CarrierSummary, error)

	// Batch operations
	CreateBatch(ctx context.Context, carriers []*model.CarrierCreate) ([]*model.Carrier, error)
	UpdateBatch(ctx context.Context, updates map[uuid.UUID]*model.CarrierUpdate) error
	DeleteBatch(ctx context.Context, ids []uuid.UUID) error
	GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*model.Carrier, error)
	GetStatsBatch(ctx context.Context, ids []uuid.UUID, startDate, endDate time.Time) (map[uuid.UUID]*model.CarrierStats, error)
}

type carrierService struct {
	repo      repository.CarrierRepository
	cache     *cache.MultiLevelCache
	cacheTTL  time.Duration
	cacheKeys cache.CacheKey
}

// CarrierServiceConfig holds service configuration
type CarrierServiceConfig struct {
	Repo     repository.CarrierRepository
	Cache    *cache.MultiLevelCache
	CacheTTL time.Duration
}

// NewCarrierService creates a new carrier service with caching
func NewCarrierService(cfg CarrierServiceConfig) CarrierService {
	return &carrierService{
		repo:     cfg.Repo,
		cache:    cfg.Cache,
		cacheTTL: cfg.CacheTTL,
	}
}

func (s *carrierService) Create(ctx context.Context, carrier *model.CarrierCreate) (*model.Carrier, error) {
	result, err := s.repo.Create(ctx, carrier)
	if err != nil {
		return nil, err
	}

	// Invalidate list and summary caches
	s.invalidateListCaches(ctx)

	// Cache the new carrier
	s.cacheCarrier(ctx, result)

	return result, nil
}

func (s *carrierService) GetByID(ctx context.Context, id uuid.UUID) (*model.Carrier, error) {
	// Try cache first
	if s.cache != nil {
		key := s.cacheKeys.Carrier(id.String())
		if data, ok := s.cache.Get(ctx, key); ok {
			var carrier model.Carrier
			if err := cache.UnmarshalCache(data, &carrier); err == nil {
				return &carrier, nil
			}
		}
	}

	// Cache miss, fetch from database
	carrier, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Cache the result
	s.cacheCarrier(ctx, carrier)

	return carrier, nil
}

func (s *carrierService) List(ctx context.Context, page, limit int) ([]*model.Carrier, int, error) {
	// Validate pagination
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}

	// Try cache first for first page (most common)
	if s.cache != nil && page == 1 {
		key := s.cacheKeys.CarrierList(page, limit)
		if data, ok := s.cache.Get(ctx, key); ok {
			var result struct {
				Carriers []*model.Carrier
				Total    int
			}
			if err := cache.UnmarshalCache(data, &result); err == nil {
				return result.Carriers, result.Total, nil
			}
		}
	}

	// Cache miss, fetch from database
	carriers, total, err := s.repo.List(ctx, page, limit)
	if err != nil {
		return nil, 0, err
	}

	// Cache the first page
	if s.cache != nil && page == 1 {
		key := s.cacheKeys.CarrierList(page, limit)
		result := struct {
			Carriers []*model.Carrier
			Total    int
		}{carriers, total}
		if data, err := cache.MarshalCache(result); err == nil {
			s.cache.Set(ctx, key, data, s.cacheTTL)
		}
	}

	return carriers, total, nil
}

func (s *carrierService) ListCursor(ctx context.Context, cursor *model.Cursor, limit int) (*model.CursorResult[*model.Carrier], error) {
	if limit < 1 || limit > 100 {
		limit = 20
	}
	return s.repo.ListCursor(ctx, cursor, limit)
}

func (s *carrierService) Update(ctx context.Context, id uuid.UUID, update *model.CarrierUpdate) error {
	if err := s.repo.Update(ctx, id, update); err != nil {
		return err
	}

	// Invalidate caches
	s.invalidateCarrierCache(ctx, id)
	s.invalidateListCaches(ctx)

	return nil
}

func (s *carrierService) Delete(ctx context.Context, id uuid.UUID) error {
	if err := s.repo.Delete(ctx, id); err != nil {
		return err
	}

	// Invalidate caches
	s.invalidateCarrierCache(ctx, id)
	s.invalidateListCaches(ctx)

	return nil
}

func (s *carrierService) GetStats(ctx context.Context, id uuid.UUID, startDate, endDate time.Time) (*model.CarrierStats, error) {
	// Try cache first
	if s.cache != nil {
		key := s.cacheKeys.CarrierStats(id.String(), startDate.Format("2006-01-02"), endDate.Format("2006-01-02"))
		if data, ok := s.cache.Get(ctx, key); ok {
			var stats model.CarrierStats
			if err := cache.UnmarshalCache(data, &stats); err == nil {
				return &stats, nil
			}
		}
	}

	// Cache miss, fetch from database
	stats, err := s.repo.GetStats(ctx, id, startDate, endDate)
	if err != nil {
		return nil, err
	}

	// Cache the result (stats can be cached longer for historical data)
	if s.cache != nil {
		key := s.cacheKeys.CarrierStats(id.String(), startDate.Format("2006-01-02"), endDate.Format("2006-01-02"))
		if data, err := cache.MarshalCache(stats); err == nil {
			// Cache for longer if it's historical data
			ttl := s.cacheTTL
			if endDate.Before(time.Now().Add(-24 * time.Hour)) {
				ttl = s.cacheTTL * 6 // Historical data can be cached longer
			}
			s.cache.Set(ctx, key, data, ttl)
		}
	}

	return stats, nil
}

func (s *carrierService) GetSummary(ctx context.Context) (*model.CarrierSummary, error) {
	// Try cache first
	if s.cache != nil {
		key := s.cacheKeys.CarrierSummary()
		if data, ok := s.cache.Get(ctx, key); ok {
			var summary model.CarrierSummary
			if err := cache.UnmarshalCache(data, &summary); err == nil {
				return &summary, nil
			}
		}
	}

	// Cache miss, fetch from database
	summary, err := s.repo.GetSummary(ctx)
	if err != nil {
		return nil, err
	}

	// Cache the result
	if s.cache != nil {
		key := s.cacheKeys.CarrierSummary()
		if data, err := cache.MarshalCache(summary); err == nil {
			s.cache.Set(ctx, key, data, s.cacheTTL)
		}
	}

	return summary, nil
}

// Batch operations

func (s *carrierService) CreateBatch(ctx context.Context, carriers []*model.CarrierCreate) ([]*model.Carrier, error) {
	if len(carriers) == 0 {
		return nil, nil
	}

	// Validate
	for i, c := range carriers {
		if c.Name == "" {
			return nil, fmt.Errorf("carrier %d: name is required", i)
		}
	}

	result, err := s.repo.CreateBatch(ctx, carriers)
	if err != nil {
		return nil, err
	}

	// Invalidate list caches and cache new carriers
	s.invalidateListCaches(ctx)
	for _, carrier := range result {
		s.cacheCarrier(ctx, carrier)
	}

	return result, nil
}

func (s *carrierService) UpdateBatch(ctx context.Context, updates map[uuid.UUID]*model.CarrierUpdate) error {
	if err := s.repo.UpdateBatch(ctx, updates); err != nil {
		return err
	}

	// Invalidate caches
	for id := range updates {
		s.invalidateCarrierCache(ctx, id)
	}
	s.invalidateListCaches(ctx)

	return nil
}

func (s *carrierService) DeleteBatch(ctx context.Context, ids []uuid.UUID) error {
	if err := s.repo.DeleteBatch(ctx, ids); err != nil {
		return err
	}

	// Invalidate caches
	for _, id := range ids {
		s.invalidateCarrierCache(ctx, id)
	}
	s.invalidateListCaches(ctx)

	return nil
}

func (s *carrierService) GetByIDs(ctx context.Context, ids []uuid.UUID) ([]*model.Carrier, error) {
	if len(ids) == 0 {
		return nil, nil
	}

	// Try to get from cache first
	var uncachedIDs []uuid.UUID
	cachedCarriers := make([]*model.Carrier, 0, len(ids))

	if s.cache != nil {
		for _, id := range ids {
			key := s.cacheKeys.Carrier(id.String())
			if data, ok := s.cache.Get(ctx, key); ok {
				var carrier model.Carrier
				if err := cache.UnmarshalCache(data, &carrier); err == nil {
					cachedCarriers = append(cachedCarriers, &carrier)
					continue
				}
			}
			uncachedIDs = append(uncachedIDs, id)
		}
	} else {
		uncachedIDs = ids
	}

	// Fetch uncached carriers from database
	if len(uncachedIDs) > 0 {
		dbCarriers, err := s.repo.GetByIDs(ctx, uncachedIDs)
		if err != nil {
			return nil, err
		}

		// Cache the fetched carriers
		for _, carrier := range dbCarriers {
			s.cacheCarrier(ctx, carrier)
		}

		cachedCarriers = append(cachedCarriers, dbCarriers...)
	}

	return cachedCarriers, nil
}

func (s *carrierService) GetStatsBatch(ctx context.Context, ids []uuid.UUID, startDate, endDate time.Time) (map[uuid.UUID]*model.CarrierStats, error) {
	if len(ids) == 0 {
		return nil, nil
	}

	// Try to get from cache first
	var uncachedIDs []uuid.UUID
	result := make(map[uuid.UUID]*model.CarrierStats, len(ids))

	if s.cache != nil {
		for _, id := range ids {
			key := s.cacheKeys.CarrierStats(id.String(), startDate.Format("2006-01-02"), endDate.Format("2006-01-02"))
			if data, ok := s.cache.Get(ctx, key); ok {
				var stats model.CarrierStats
				if err := cache.UnmarshalCache(data, &stats); err == nil {
					result[id] = &stats
					continue
				}
			}
			uncachedIDs = append(uncachedIDs, id)
		}
	} else {
		uncachedIDs = ids
	}

	// Fetch uncached stats from database
	if len(uncachedIDs) > 0 {
		dbStats, err := s.repo.GetStatsBatch(ctx, uncachedIDs, startDate, endDate)
		if err != nil {
			return nil, err
		}

		// Cache the fetched stats
		for id, stats := range dbStats {
			if s.cache != nil {
				key := s.cacheKeys.CarrierStats(id.String(), startDate.Format("2006-01-02"), endDate.Format("2006-01-02"))
				if data, err := cache.MarshalCache(stats); err == nil {
					ttl := s.cacheTTL
					if endDate.Before(time.Now().Add(-24 * time.Hour)) {
						ttl = s.cacheTTL * 6
					}
					s.cache.Set(ctx, key, data, ttl)
				}
			}
			result[id] = stats
		}
	}

	return result, nil
}

// Helper methods

func (s *carrierService) cacheCarrier(ctx context.Context, carrier *model.Carrier) {
	if s.cache == nil {
		return
	}

	key := s.cacheKeys.Carrier(carrier.ID.String())
	if data, err := cache.MarshalCache(carrier); err == nil {
		s.cache.Set(ctx, key, data, s.cacheTTL)
	}
}

func (s *carrierService) invalidateCarrierCache(ctx context.Context, id uuid.UUID) {
	if s.cache == nil {
		return
	}

	key := s.cacheKeys.Carrier(id.String())
	s.cache.Delete(ctx, key)
}

func (s *carrierService) invalidateListCaches(ctx context.Context) {
	if s.cache == nil {
		return
	}

	// Invalidate common list cache keys
	s.cache.Delete(ctx, s.cacheKeys.CarrierList(1, 20))
	s.cache.Delete(ctx, s.cacheKeys.CarrierList(1, 50))
	s.cache.Delete(ctx, s.cacheKeys.CarrierList(1, 100))
	s.cache.Delete(ctx, s.cacheKeys.CarrierSummary())
}
