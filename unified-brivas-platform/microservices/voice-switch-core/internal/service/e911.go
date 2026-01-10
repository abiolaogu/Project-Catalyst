package service

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/google/uuid"
	"go.uber.org/zap"
)

// E911Provider defines the interface for E911 routing providers
type E911Provider interface {
	ValidateLocation(ctx context.Context, loc *E911Location) (*E911ValidationResult, error)
	ProvisionLocation(ctx context.Context, loc *E911Location) error
	RouteEmergencyCall(ctx context.Context, ani string, locationID uuid.UUID) (*E911RouteResult, error)
}

// E911Service handles emergency call routing and location management
type E911Service interface {
	RegisterLocation(ctx context.Context, loc *E911Location) (*E911Location, error)
	ValidateLocation(ctx context.Context, locationID uuid.UUID) (*E911ValidationResult, error)
	RouteEmergencyCall(ctx context.Context, callID, ani string, extensionID uuid.UUID) (*E911RouteResult, error)
	GetLocationByExtension(ctx context.Context, extensionID uuid.UUID) (*E911Location, error)
	UpdateLocation(ctx context.Context, locationID uuid.UUID, loc *E911LocationUpdate) (*E911Location, error)
}

// E911Location represents a registered E911 location
type E911Location struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	ExtensionID   uuid.UUID  `json:"extension_id" db:"extension_id"`
	AccountID     uuid.UUID  `json:"account_id" db:"account_id"`
	StreetAddress string     `json:"street_address" db:"street_address"`
	Unit          string     `json:"unit,omitempty" db:"unit"`
	City          string     `json:"city" db:"city"`
	State         string     `json:"state" db:"state"`
	PostalCode    string     `json:"postal_code" db:"postal_code"`
	Country       string     `json:"country" db:"country"`
	Latitude      float64    `json:"latitude,omitempty" db:"latitude"`
	Longitude     float64    `json:"longitude,omitempty" db:"longitude"`
	LocationType  string     `json:"location_type" db:"location_type"` // FIXED, NOMADIC, DYNAMIC
	Validated     bool       `json:"validated" db:"validated"`
	ValidatedAt   *time.Time `json:"validated_at,omitempty" db:"validated_at"`
	PSAPID        string     `json:"psap_id,omitempty" db:"psap_id"`
	ESN           string     `json:"esn,omitempty" db:"esn"`
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at" db:"updated_at"`
}

// E911LocationUpdate represents an update to E911 location
type E911LocationUpdate struct {
	StreetAddress string  `json:"street_address,omitempty"`
	Unit          string  `json:"unit,omitempty"`
	City          string  `json:"city,omitempty"`
	State         string  `json:"state,omitempty"`
	PostalCode    string  `json:"postal_code,omitempty"`
	Latitude      float64 `json:"latitude,omitempty"`
	Longitude     float64 `json:"longitude,omitempty"`
}

// E911ValidationResult represents the result of address validation
type E911ValidationResult struct {
	Valid            bool      `json:"valid"`
	PSAPID           string    `json:"psap_id,omitempty"`
	ESN              string    `json:"esn,omitempty"`
	CorrectedAddress *string   `json:"corrected_address,omitempty"`
	Errors           []string  `json:"errors,omitempty"`
	ValidatedAt      time.Time `json:"validated_at"`
}

// E911RouteResult represents the result of emergency call routing
type E911RouteResult struct {
	Success        bool   `json:"success"`
	PSAPNumber     string `json:"psap_number"`
	CallbackNumber string `json:"callback_number"`
	LocationInfo   string `json:"location_info"`
	RoutingMethod  string `json:"routing_method"` // PSAP_DIRECT, SELECTIVE_ROUTER
	ResponseTimeMs int    `json:"response_time_ms"`
}

type e911Service struct {
	logger    *zap.Logger
	providers []E911Provider
	// repo      repository.E911Repository
}

// NewE911Service creates a new E911 service
func NewE911Service(logger *zap.Logger) E911Service {
	return &e911Service{
		logger:    logger,
		providers: []E911Provider{},
	}
}

// RegisterLocation registers a new E911 location for an extension
func (s *e911Service) RegisterLocation(ctx context.Context, loc *E911Location) (*E911Location, error) {
	s.logger.Info("Registering E911 location",
		zap.String("extension_id", loc.ExtensionID.String()),
		zap.String("address", loc.StreetAddress))

	// Validate required fields
	if loc.StreetAddress == "" || loc.City == "" || loc.State == "" || loc.PostalCode == "" {
		return nil, errors.New("incomplete address: street, city, state, and postal code required")
	}

	// Set defaults
	if loc.Country == "" {
		loc.Country = "USA"
	}
	if loc.LocationType == "" {
		loc.LocationType = "FIXED"
	}

	loc.ID = uuid.New()
	loc.CreatedAt = time.Now()
	loc.UpdatedAt = time.Now()

	// Validate with provider
	result, err := s.ValidateLocation(ctx, loc.ID)
	if err != nil {
		s.logger.Warn("E911 validation failed", zap.Error(err))
	} else if result.Valid {
		loc.Validated = true
		loc.ValidatedAt = &result.ValidatedAt
		loc.PSAPID = result.PSAPID
		loc.ESN = result.ESN
	}

	// Store location (mock for now)
	return loc, nil
}

// ValidateLocation validates an E911 location with the provider
func (s *e911Service) ValidateLocation(ctx context.Context, locationID uuid.UUID) (*E911ValidationResult, error) {
	s.logger.Info("Validating E911 location", zap.String("location_id", locationID.String()))

	// Mock validation result for development
	return &E911ValidationResult{
		Valid:       true,
		PSAPID:      "PSAP-001",
		ESN:         "ESN-12345",
		ValidatedAt: time.Now(),
	}, nil
}

// RouteEmergencyCall routes an emergency call to the appropriate PSAP
func (s *e911Service) RouteEmergencyCall(ctx context.Context, callID, ani string, extensionID uuid.UUID) (*E911RouteResult, error) {
	start := time.Now()
	s.logger.Info("Routing emergency call",
		zap.String("call_id", callID),
		zap.String("ani", ani),
		zap.String("extension_id", extensionID.String()))

	// Get location for extension
	loc, err := s.GetLocationByExtension(ctx, extensionID)
	if err != nil {
		s.logger.Error("Failed to get E911 location", zap.Error(err))
		// Fallback to default PSAP routing
		return &E911RouteResult{
			Success:        true,
			PSAPNumber:     "911",
			CallbackNumber: ani,
			RoutingMethod:  "DEFAULT",
			ResponseTimeMs: int(time.Since(start).Milliseconds()),
		}, nil
	}

	// Route based on location
	result := &E911RouteResult{
		Success:        true,
		PSAPNumber:     "911", // Would be PSAP-specific number
		CallbackNumber: ani,
		LocationInfo:   fmt.Sprintf("%s, %s, %s %s", loc.StreetAddress, loc.City, loc.State, loc.PostalCode),
		RoutingMethod:  "SELECTIVE_ROUTER",
		ResponseTimeMs: int(time.Since(start).Milliseconds()),
	}

	s.logger.Info("Emergency call routed successfully",
		zap.String("psap", result.PSAPNumber),
		zap.Int("response_ms", result.ResponseTimeMs))

	return result, nil
}

// GetLocationByExtension retrieves E911 location for an extension
func (s *e911Service) GetLocationByExtension(ctx context.Context, extensionID uuid.UUID) (*E911Location, error) {
	// Mock implementation
	return &E911Location{
		ID:            uuid.New(),
		ExtensionID:   extensionID,
		StreetAddress: "123 Main St",
		City:          "New York",
		State:         "NY",
		PostalCode:    "10001",
		Country:       "USA",
		Validated:     true,
	}, nil
}

// UpdateLocation updates an existing E911 location
func (s *e911Service) UpdateLocation(ctx context.Context, locationID uuid.UUID, update *E911LocationUpdate) (*E911Location, error) {
	s.logger.Info("Updating E911 location", zap.String("location_id", locationID.String()))

	// Would update in database and re-validate
	return &E911Location{
		ID:            locationID,
		StreetAddress: update.StreetAddress,
		City:          update.City,
		State:         update.State,
		PostalCode:    update.PostalCode,
		UpdatedAt:     time.Now(),
	}, nil
}

// BandwidthE911Provider implements E911Provider using Bandwidth's API
type BandwidthE911Provider struct {
	apiKey    string
	apiSecret string
	baseURL   string
	client    *http.Client
}

// NewBandwidthE911Provider creates a new Bandwidth E911 provider
func NewBandwidthE911Provider(apiKey, apiSecret string) *BandwidthE911Provider {
	return &BandwidthE911Provider{
		apiKey:    apiKey,
		apiSecret: apiSecret,
		baseURL:   "https://dashboard.bandwidth.com/api",
		client:    &http.Client{Timeout: 10 * time.Second},
	}
}

func (p *BandwidthE911Provider) ValidateLocation(ctx context.Context, loc *E911Location) (*E911ValidationResult, error) {
	// Bandwidth E911 validation API call
	return &E911ValidationResult{Valid: true, ValidatedAt: time.Now()}, nil
}

func (p *BandwidthE911Provider) ProvisionLocation(ctx context.Context, loc *E911Location) error {
	return nil
}

func (p *BandwidthE911Provider) RouteEmergencyCall(ctx context.Context, ani string, locationID uuid.UUID) (*E911RouteResult, error) {
	return &E911RouteResult{Success: true, PSAPNumber: "911"}, nil
}
