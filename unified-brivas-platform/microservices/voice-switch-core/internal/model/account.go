package model

import (
	"time"

	"github.com/google/uuid"
)

// AccountType defines the type of account
type AccountType string

const (
	AccountTypeCustomer AccountType = "CUSTOMER"
	AccountTypeVendor   AccountType = "VENDOR"
	AccountTypeReseller AccountType = "RESELLER"
	AccountTypeRetail   AccountType = "RETAIL"
)

// BillingType defines the billing model
type BillingType string

const (
	BillingTypePrepaid    BillingType = "PREPAID"
	BillingTypePostpaid   BillingType = "POSTPAID"
	BillingTypeConvergent BillingType = "CONVERGENT"
)

// BillingCycle defines the billing cycle
type BillingCycle string

const (
	BillingCycleDaily    BillingCycle = "DAILY"
	BillingCycleWeekly   BillingCycle = "WEEKLY"
	BillingCycleBiweekly BillingCycle = "BIWEEKLY"
	BillingCycleMonthly  BillingCycle = "MONTHLY"
)

// Account represents a customer, vendor, or reseller account
type Account struct {
	ID                 uuid.UUID    `json:"id" db:"id"`
	AccountType        AccountType  `json:"account_type" db:"account_type"`
	Name               string       `json:"name" db:"name"`
	CompanyName        string       `json:"company_name,omitempty" db:"company_name"`
	Email              string       `json:"email" db:"email"`
	Phone              string       `json:"phone,omitempty" db:"phone"`
	Address            string       `json:"address,omitempty" db:"address"`
	City               string       `json:"city,omitempty" db:"city"`
	Country            string       `json:"country,omitempty" db:"country"`
	Timezone           string       `json:"timezone" db:"timezone"`
	Currency           string       `json:"currency" db:"currency"`
	Language           string       `json:"language" db:"language"`
	Status             string       `json:"status" db:"status"`
	CreditLimit        float64      `json:"credit_limit" db:"credit_limit"`
	Balance            float64      `json:"balance" db:"balance"`
	PrepaidBalance     float64      `json:"prepaid_balance" db:"prepaid_balance"`
	BillingType        BillingType  `json:"billing_type" db:"billing_type"`
	BillingCycle       BillingCycle `json:"billing_cycle" db:"billing_cycle"`
	InvoiceDelivery    string       `json:"invoice_delivery" db:"invoice_delivery"`
	TaxExempt          bool         `json:"tax_exempt" db:"tax_exempt"`
	TaxID              string       `json:"tax_id,omitempty" db:"tax_id"`
	ParentAccountID    *uuid.UUID   `json:"parent_account_id,omitempty" db:"parent_account_id"`
	MaxConcurrentCalls int          `json:"max_concurrent_calls" db:"max_concurrent_calls"`
	MaxCPS             int          `json:"max_cps" db:"max_cps"`
	CreatedAt          time.Time    `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time    `json:"updated_at" db:"updated_at"`
}

// AccountCreate represents the input for creating an account
type AccountCreate struct {
	AccountType        AccountType  `json:"account_type" binding:"required"`
	Name               string       `json:"name" binding:"required"`
	CompanyName        string       `json:"company_name"`
	Email              string       `json:"email" binding:"required,email"`
	Phone              string       `json:"phone"`
	Address            string       `json:"address"`
	City               string       `json:"city"`
	Country            string       `json:"country"`
	Timezone           string       `json:"timezone"`
	Currency           string       `json:"currency"`
	BillingType        BillingType  `json:"billing_type"`
	BillingCycle       BillingCycle `json:"billing_cycle"`
	CreditLimit        float64      `json:"credit_limit"`
	MaxConcurrentCalls int          `json:"max_concurrent_calls"`
	MaxCPS             int          `json:"max_cps"`
	ParentAccountID    *uuid.UUID   `json:"parent_account_id"`
}

// AccountUpdate represents the input for updating an account
type AccountUpdate struct {
	Name               *string       `json:"name"`
	CompanyName        *string       `json:"company_name"`
	Email              *string       `json:"email"`
	Phone              *string       `json:"phone"`
	Address            *string       `json:"address"`
	City               *string       `json:"city"`
	Country            *string       `json:"country"`
	Timezone           *string       `json:"timezone"`
	Currency           *string       `json:"currency"`
	Status             *string       `json:"status"`
	BillingType        *BillingType  `json:"billing_type"`
	BillingCycle       *BillingCycle `json:"billing_cycle"`
	CreditLimit        *float64      `json:"credit_limit"`
	MaxConcurrentCalls *int          `json:"max_concurrent_calls"`
	MaxCPS             *int          `json:"max_cps"`
	TaxExempt          *bool         `json:"tax_exempt"`
	TaxID              *string       `json:"tax_id"`
}

// AccountStats represents real-time statistics for an account
type AccountStats struct {
	AccountID          uuid.UUID `json:"account_id"`
	ActiveCalls        int       `json:"active_calls"`
	CallsPerSecond     float64   `json:"calls_per_second"`
	TotalCallsToday    int       `json:"total_calls_today"`
	AnsweredCallsToday int       `json:"answered_calls_today"`
	ASR                float64   `json:"asr"`
	ACD                int       `json:"acd"`
	RevenueToday       float64   `json:"revenue_today"`
	CostToday          float64   `json:"cost_today"`
	Balance            float64   `json:"balance"`
	CreditAvailable    float64   `json:"credit_available"`
}

// AccountFilter represents filters for querying accounts
type AccountFilter struct {
	AccountType *AccountType `json:"account_type"`
	Status      *string      `json:"status"`
	BillingType *BillingType `json:"billing_type"`
	Search      *string      `json:"search"`
}
