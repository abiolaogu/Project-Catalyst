package service

import (
	"context"
	"fmt"
	"net/http"
	"sync"
	"time"

	"go.uber.org/zap"
)

// LRNService handles Local Routing Number lookups for number portability
type LRNService interface {
	LookupLRN(ctx context.Context, phoneNumber string) (*LRNResult, error)
	BulkLookup(ctx context.Context, phoneNumbers []string) (map[string]*LRNResult, error)
	GetCachedLRN(ctx context.Context, phoneNumber string) (*LRNResult, error)
}

// LRNResult represents the result of an LRN lookup
type LRNResult struct {
	PhoneNumber string    `json:"phone_number"`
	LRN         string    `json:"lrn"`  // Local Routing Number
	OCN         string    `json:"ocn"`  // Operating Company Number
	SPID        string    `json:"spid"` // Service Provider ID
	CarrierName string    `json:"carrier_name"`
	LineType    string    `json:"line_type"` // LANDLINE, MOBILE, VOIP, TOLLFREE
	Ported      bool      `json:"ported"`
	LookupTime  time.Time `json:"lookup_time"`
	ExpiresAt   time.Time `json:"expires_at"`
	Cached      bool      `json:"cached"`
}

// LRNProvider defines the interface for LRN lookup providers
type LRNProvider interface {
	Lookup(ctx context.Context, phoneNumber string) (*LRNResult, error)
	Name() string
}

type lrnService struct {
	logger    *zap.Logger
	providers []LRNProvider
	cache     map[string]*LRNResult
	cacheMu   sync.RWMutex
	cacheTTL  time.Duration
}

// NewLRNService creates a new LRN lookup service
func NewLRNService(logger *zap.Logger) LRNService {
	svc := &lrnService{
		logger:   logger,
		cache:    make(map[string]*LRNResult),
		cacheTTL: 24 * time.Hour,
	}

	// Initialize providers
	svc.providers = []LRNProvider{
		NewNeustarLRNProvider("", ""),
	}

	// Start cache cleanup goroutine
	go svc.cleanupCache()

	return svc
}

// LookupLRN performs an LRN lookup for a phone number
func (s *lrnService) LookupLRN(ctx context.Context, phoneNumber string) (*LRNResult, error) {
	s.logger.Info("Looking up LRN", zap.String("phone", phoneNumber))

	// Check cache first
	if cached, err := s.GetCachedLRN(ctx, phoneNumber); err == nil && cached != nil {
		s.logger.Debug("LRN cache hit", zap.String("phone", phoneNumber))
		cached.Cached = true
		return cached, nil
	}

	// Query providers in order
	for _, provider := range s.providers {
		result, err := provider.Lookup(ctx, phoneNumber)
		if err != nil {
			s.logger.Warn("LRN provider failed",
				zap.String("provider", provider.Name()),
				zap.Error(err))
			continue
		}

		// Cache result
		s.cacheResult(phoneNumber, result)
		return result, nil
	}

	// Fallback: return original number as LRN (non-ported)
	return &LRNResult{
		PhoneNumber: phoneNumber,
		LRN:         phoneNumber,
		Ported:      false,
		LookupTime:  time.Now(),
		ExpiresAt:   time.Now().Add(s.cacheTTL),
	}, nil
}

// BulkLookup performs LRN lookups for multiple numbers
func (s *lrnService) BulkLookup(ctx context.Context, phoneNumbers []string) (map[string]*LRNResult, error) {
	results := make(map[string]*LRNResult)
	var wg sync.WaitGroup
	var mu sync.Mutex

	for _, number := range phoneNumbers {
		wg.Add(1)
		go func(num string) {
			defer wg.Done()
			result, err := s.LookupLRN(ctx, num)
			if err == nil {
				mu.Lock()
				results[num] = result
				mu.Unlock()
			}
		}(number)
	}

	wg.Wait()
	return results, nil
}

// GetCachedLRN retrieves LRN from cache
func (s *lrnService) GetCachedLRN(ctx context.Context, phoneNumber string) (*LRNResult, error) {
	s.cacheMu.RLock()
	defer s.cacheMu.RUnlock()

	if result, exists := s.cache[phoneNumber]; exists {
		if time.Now().Before(result.ExpiresAt) {
			return result, nil
		}
	}
	return nil, fmt.Errorf("not cached")
}

func (s *lrnService) cacheResult(phoneNumber string, result *LRNResult) {
	s.cacheMu.Lock()
	defer s.cacheMu.Unlock()
	result.ExpiresAt = time.Now().Add(s.cacheTTL)
	s.cache[phoneNumber] = result
}

func (s *lrnService) cleanupCache() {
	ticker := time.NewTicker(1 * time.Hour)
	for range ticker.C {
		s.cacheMu.Lock()
		now := time.Now()
		for num, result := range s.cache {
			if now.After(result.ExpiresAt) {
				delete(s.cache, num)
			}
		}
		s.cacheMu.Unlock()
	}
}

// NeustarLRNProvider implements LRN lookups via Neustar/iconectiv
type NeustarLRNProvider struct {
	apiKey    string
	apiSecret string
	baseURL   string
	client    *http.Client
}

func NewNeustarLRNProvider(apiKey, apiSecret string) *NeustarLRNProvider {
	return &NeustarLRNProvider{
		apiKey:    apiKey,
		apiSecret: apiSecret,
		baseURL:   "https://api.neustar.biz/lrn/v1",
		client:    &http.Client{Timeout: 5 * time.Second},
	}
}

func (p *NeustarLRNProvider) Name() string {
	return "neustar"
}

func (p *NeustarLRNProvider) Lookup(ctx context.Context, phoneNumber string) (*LRNResult, error) {
	// Mock implementation - in production would call Neustar API
	return &LRNResult{
		PhoneNumber: phoneNumber,
		LRN:         phoneNumber, // Same if not ported
		OCN:         "1234",
		CarrierName: "Example Carrier",
		LineType:    "MOBILE",
		Ported:      false,
		LookupTime:  time.Now(),
	}, nil
}

// CNAMService handles Caller ID Name lookups
type CNAMService interface {
	LookupCNAM(ctx context.Context, phoneNumber string) (*CNAMResult, error)
}

// CNAMResult represents the result of a CNAM lookup
type CNAMResult struct {
	PhoneNumber string    `json:"phone_number"`
	CallerName  string    `json:"caller_name"`
	LookupTime  time.Time `json:"lookup_time"`
	ExpiresAt   time.Time `json:"expires_at"`
	Cached      bool      `json:"cached"`
}

type cnamService struct {
	logger   *zap.Logger
	cache    map[string]*CNAMResult
	cacheMu  sync.RWMutex
	cacheTTL time.Duration
}

// NewCNAMService creates a new CNAM lookup service
func NewCNAMService(logger *zap.Logger) CNAMService {
	return &cnamService{
		logger:   logger,
		cache:    make(map[string]*CNAMResult),
		cacheTTL: 24 * time.Hour,
	}
}

// LookupCNAM performs a CNAM lookup for a phone number
func (s *cnamService) LookupCNAM(ctx context.Context, phoneNumber string) (*CNAMResult, error) {
	s.logger.Info("Looking up CNAM", zap.String("phone", phoneNumber))

	// Check cache
	s.cacheMu.RLock()
	if cached, exists := s.cache[phoneNumber]; exists && time.Now().Before(cached.ExpiresAt) {
		s.cacheMu.RUnlock()
		cached.Cached = true
		return cached, nil
	}
	s.cacheMu.RUnlock()

	// Mock lookup - in production would call Telnyx/Twilio CNAM API
	result := &CNAMResult{
		PhoneNumber: phoneNumber,
		CallerName:  "WIRELESS CALLER", // Default for mobile
		LookupTime:  time.Now(),
		ExpiresAt:   time.Now().Add(s.cacheTTL),
	}

	// Cache result
	s.cacheMu.Lock()
	s.cache[phoneNumber] = result
	s.cacheMu.Unlock()

	return result, nil
}
