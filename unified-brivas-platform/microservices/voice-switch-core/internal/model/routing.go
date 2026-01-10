package model

import (
	"time"

	"github.com/google/uuid"
)

// RoutingType defines the type of routing algorithm
type RoutingType string

const (
	RoutingTypeLCR        RoutingType = "LCR"
	RoutingTypeQuality    RoutingType = "QUALITY"
	RoutingTypePriority   RoutingType = "PRIORITY"
	RoutingTypeWeight     RoutingType = "WEIGHT"
	RoutingTypeRoundRobin RoutingType = "ROUND_ROBIN"
	RoutingTypeFailover   RoutingType = "FAILOVER"
	RoutingTypeTimeBased  RoutingType = "TIME_BASED"
)

// RoutingPlan represents a routing plan
type RoutingPlan struct {
	ID          uuid.UUID   `json:"id" db:"id"`
	Name        string      `json:"name" db:"name"`
	Description string      `json:"description,omitempty" db:"description"`
	RoutingType RoutingType `json:"routing_type" db:"routing_type"`
	Status      string      `json:"status" db:"status"`
	CreatedAt   time.Time   `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time   `json:"updated_at" db:"updated_at"`

	// Related data
	Rules []RoutingRule `json:"rules,omitempty" db:"-"`
}

// RoutingPlanCreate represents input for creating a routing plan
type RoutingPlanCreate struct {
	Name        string      `json:"name" binding:"required"`
	Description string      `json:"description"`
	RoutingType RoutingType `json:"routing_type" binding:"required"`
}

// RoutingRule represents a single routing rule within a plan
type RoutingRule struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	RoutingPlanID uuid.UUID  `json:"routing_plan_id" db:"routing_plan_id"`
	Name          string     `json:"name" db:"name"`
	Prefix        string     `json:"prefix" db:"prefix"`
	PrefixLength  int        `json:"prefix_length,omitempty" db:"prefix_length"`
	CarrierID     uuid.UUID  `json:"carrier_id" db:"carrier_id"`
	Priority      int        `json:"priority" db:"priority"`
	Weight        int        `json:"weight" db:"weight"`
	CostPerMinute float64    `json:"cost_per_minute,omitempty" db:"cost_per_minute"`
	MinASR        float64    `json:"min_asr,omitempty" db:"min_asr"`
	MinACD        int        `json:"min_acd,omitempty" db:"min_acd"`
	TimeStart     *string    `json:"time_start,omitempty" db:"time_start"`
	TimeEnd       *string    `json:"time_end,omitempty" db:"time_end"`
	DaysOfWeek    string     `json:"days_of_week,omitempty" db:"days_of_week"`
	EffectiveFrom *time.Time `json:"effective_from,omitempty" db:"effective_from"`
	EffectiveTo   *time.Time `json:"effective_to,omitempty" db:"effective_to"`
	Enabled       bool       `json:"enabled" db:"enabled"`
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at" db:"updated_at"`

	// Joined data
	CarrierName string `json:"carrier_name,omitempty" db:"carrier_name"`
}

// RoutingRuleCreate represents input for creating a routing rule
type RoutingRuleCreate struct {
	RoutingPlanID uuid.UUID  `json:"routing_plan_id" binding:"required"`
	Name          string     `json:"name" binding:"required"`
	Prefix        string     `json:"prefix" binding:"required"`
	PrefixLength  int        `json:"prefix_length"`
	CarrierID     uuid.UUID  `json:"carrier_id" binding:"required"`
	Priority      int        `json:"priority"`
	Weight        int        `json:"weight"`
	CostPerMinute float64    `json:"cost_per_minute"`
	MinASR        float64    `json:"min_asr"`
	MinACD        int        `json:"min_acd"`
	TimeStart     *string    `json:"time_start"`
	TimeEnd       *string    `json:"time_end"`
	DaysOfWeek    string     `json:"days_of_week"`
	EffectiveFrom *time.Time `json:"effective_from"`
	EffectiveTo   *time.Time `json:"effective_to"`
}

// AccountRouting links an account to a routing plan
type AccountRouting struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	AccountID     uuid.UUID  `json:"account_id" db:"account_id"`
	RoutingPlanID uuid.UUID  `json:"routing_plan_id" db:"routing_plan_id"`
	Priority      int        `json:"priority" db:"priority"`
	EffectiveFrom *time.Time `json:"effective_from,omitempty" db:"effective_from"`
	EffectiveTo   *time.Time `json:"effective_to,omitempty" db:"effective_to"`
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`

	// Joined data
	RoutingPlanName string `json:"routing_plan_name,omitempty" db:"routing_plan_name"`
}

// RouteCandidate represents a potential route for a call
type RouteCandidate struct {
	CarrierID     uuid.UUID `json:"carrier_id"`
	CarrierName   string    `json:"carrier_name"`
	Priority      int       `json:"priority"`
	Weight        int       `json:"weight"`
	CostPerMinute float64   `json:"cost_per_minute"`
	ASR           float64   `json:"asr"`
	ACD           int       `json:"acd"`
	ActiveCalls   int       `json:"active_calls"`
	MaxCalls      int       `json:"max_calls"`
	Score         float64   `json:"score"`

	// Carrier connection details
	IPAddress     string `json:"ip_address"`
	Port          int    `json:"port"`
	Transport     string `json:"transport"`
	TechPrefix    string `json:"tech_prefix,omitempty"`
	StripDigits   int    `json:"strip_digits"`
	PrependDigits string `json:"prepend_digits,omitempty"`
}

// RoutingRequest represents a request to find routes
type RoutingRequest struct {
	AccountID         uuid.UUID `json:"account_id"`
	SourceNumber      string    `json:"source_number"`
	DestinationNumber string    `json:"destination_number"`
	CallType          string    `json:"call_type"`
	MaxRoutes         int       `json:"max_routes"`
}

// RoutingResponse represents the result of routing
type RoutingResponse struct {
	Success    bool             `json:"success"`
	Routes     []RouteCandidate `json:"routes"`
	RatedPrice float64          `json:"rated_price,omitempty"`
	Currency   string           `json:"currency,omitempty"`
	Error      string           `json:"error,omitempty"`
}

// LCRConfig holds configuration for Least Cost Routing
type LCRConfig struct {
	EnableQualityBonus  bool    `json:"enable_quality_bonus"`
	ASRWeight           float64 `json:"asr_weight"`
	ACDWeight           float64 `json:"acd_weight"`
	CostWeight          float64 `json:"cost_weight"`
	MinASRThreshold     float64 `json:"min_asr_threshold"`
	MinACDThreshold     int     `json:"min_acd_threshold"`
	PreferLocalCarriers bool    `json:"prefer_local_carriers"`
}

// QualityBasedRoutingConfig holds configuration for quality-based routing
type QualityBasedRoutingConfig struct {
	PrimaryMetric        string  `json:"primary_metric"` // ASR, ACD, MOS, PDD
	SecondaryMetric      string  `json:"secondary_metric"`
	MinQualityScore      float64 `json:"min_quality_score"`
	FailoverOnLowQuality bool    `json:"failover_on_low_quality"`
	SamplePeriodMinutes  int     `json:"sample_period_minutes"`
}
