package model

import (
	"time"

	"github.com/google/uuid"
)

// Carrier represents a voice carrier/interconnect partner
type Carrier struct {
	ID                 uuid.UUID `json:"id" db:"id"`
	Name               string    `json:"name" db:"name"`
	IPAddress          string    `json:"ip_address" db:"ip_address"`
	Port               int       `json:"port" db:"port"`
	Transport          string    `json:"transport" db:"transport"`
	AuthType           string    `json:"auth_type" db:"auth_type"`
	Username           *string   `json:"username,omitempty" db:"username"`
	Password           *string   `json:"-" db:"password"`
	MaxConcurrentCalls int       `json:"max_concurrent_calls" db:"max_concurrent_calls"`
	Status             string    `json:"status" db:"status"`
	BillingCycle       string    `json:"billing_cycle" db:"billing_cycle"`
	CreditLimit        float64   `json:"credit_limit" db:"credit_limit"`
	Currency           string    `json:"currency" db:"currency"`
	Balance            float64   `json:"balance" db:"balance"`
	CreatedAt          time.Time `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time `json:"updated_at" db:"updated_at"`
}

// CarrierCreate represents the payload for creating a new carrier
type CarrierCreate struct {
	Name               string  `json:"name" binding:"required"`
	IPAddress          string  `json:"ip_address" binding:"required,ip"`
	Port               int     `json:"port" binding:"required,min=1,max=65535"`
	Transport          string  `json:"transport" binding:"required,oneof=UDP TCP TLS"`
	AuthType           string  `json:"auth_type" binding:"required,oneof=IP DIGEST CERTIFICATE"`
	Username           *string `json:"username,omitempty"`
	Password           *string `json:"password,omitempty"`
	MaxConcurrentCalls int     `json:"max_concurrent_calls" binding:"required,min=1"`
}

// CarrierUpdate represents the payload for updating a carrier
type CarrierUpdate struct {
	Name               *string `json:"name,omitempty"`
	Port               *int    `json:"port,omitempty" binding:"omitempty,min=1,max=65535"`
	MaxConcurrentCalls *int    `json:"max_concurrent_calls,omitempty" binding:"omitempty,min=1"`
	Status             *string `json:"status,omitempty" binding:"omitempty,oneof=ACTIVE INACTIVE SUSPENDED"`
}

// CarrierStats represents carrier performance statistics
type CarrierStats struct {
	CarrierID uuid.UUID `json:"carrier_id"`
	Period    struct {
		Start string `json:"start"`
		End   string `json:"end"`
	} `json:"period"`
	Metrics struct {
		Attempts int     `json:"attempts"`
		Answered int     `json:"answered"`
		ASR      float64 `json:"asr"`
		ACD      float64 `json:"acd"`
		AvgPDD   float64 `json:"avg_pdd"`
		Revenue  float64 `json:"revenue"`
		Cost     float64 `json:"cost"`
		Margin   float64 `json:"margin"`
	} `json:"metrics"`
}

// CarrierSummary represents aggregated carrier statistics
type CarrierSummary struct {
	TotalCarriers   int     `json:"totalCarriers"`
	ActiveCarriers  int     `json:"activeCarriers"`
	TotalCapacity   int64   `json:"totalCapacity"`
	TotalCalls24h   int64   `json:"totalCalls24h"`
	ActiveCalls     int     `json:"activeCalls"`
	AvgASR          float64 `json:"avgASR"`
	TotalRevenue24h float64 `json:"totalRevenue24h"`
}

// Cursor represents pagination cursor for keyset pagination
type Cursor struct {
	ID        *uuid.UUID `json:"id,omitempty"`
	CreatedAt *time.Time `json:"created_at,omitempty"`
}

// CursorResult represents a paginated result with cursor
type CursorResult[T any] struct {
	Items      []T     `json:"items"`
	Total      int     `json:"total"`
	HasMore    bool    `json:"has_more"`
	NextCursor *Cursor `json:"next_cursor,omitempty"`
}

// PaginatedResult represents a paginated result with offset-based pagination
type PaginatedResult[T any] struct {
	Data       []T `json:"data"`
	Pagination struct {
		Page  int `json:"page"`
		Limit int `json:"limit"`
		Total int `json:"total"`
	} `json:"pagination"`
}

// Note: Route and RouteCreate are defined in route.go
