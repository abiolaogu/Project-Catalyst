package model

import (
	"time"

	"github.com/google/uuid"
)

type Route struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	Prefix        string     `json:"prefix" db:"prefix"`
	CarrierID     uuid.UUID  `json:"carrier_id" db:"carrier_id"`
	Priority      int        `json:"priority" db:"priority"`
	Rate          float64    `json:"rate" db:"rate"`
	EffectiveDate time.Time  `json:"effective_date" db:"effective_date"`
	ExpiryDate    *time.Time `json:"expiry_date,omitempty" db:"expiry_date"`
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`
}

type RouteCreate struct {
	Prefix        string     `json:"prefix" binding:"required"`
	CarrierID     uuid.UUID  `json:"carrier_id" binding:"required"`
	Priority      int        `json:"priority" binding:"required,min=1"`
	Rate          float64    `json:"rate" binding:"required,min=0"`
	EffectiveDate time.Time  `json:"effective_date" binding:"required"`
	ExpiryDate    *time.Time `json:"expiry_date,omitempty"`
}
