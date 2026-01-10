package model

import (
	"time"

	"github.com/google/uuid"
)

// RateType defines how rates are calculated
type RateType string

const (
	RateTypePerMinute RateType = "PER_MINUTE"
	RateTypePerSecond RateType = "PER_SECOND"
	RateTypePerCall   RateType = "PER_CALL"
	RateTypeFlat      RateType = "FLAT"
)

// TransactionType defines types of balance transactions
type TransactionType string

const (
	TransactionTypePayment    TransactionType = "PAYMENT"
	TransactionTypeCharge     TransactionType = "CHARGE"
	TransactionTypeRefund     TransactionType = "REFUND"
	TransactionTypeAdjustment TransactionType = "ADJUSTMENT"
	TransactionTypeTopup      TransactionType = "TOPUP"
	TransactionTypeTransfer   TransactionType = "TRANSFER"
	TransactionTypeInvoice    TransactionType = "INVOICE"
	TransactionTypeCredit     TransactionType = "CREDIT"
)

// InvoiceStatus defines invoice states
type InvoiceStatus string

const (
	InvoiceStatusDraft     InvoiceStatus = "DRAFT"
	InvoiceStatusPending   InvoiceStatus = "PENDING"
	InvoiceStatusSent      InvoiceStatus = "SENT"
	InvoiceStatusPaid      InvoiceStatus = "PAID"
	InvoiceStatusPartial   InvoiceStatus = "PARTIAL"
	InvoiceStatusOverdue   InvoiceStatus = "OVERDUE"
	InvoiceStatusCancelled InvoiceStatus = "CANCELLED"
	InvoiceStatusVoid      InvoiceStatus = "VOID"
)

// RatePlan represents a collection of rates
type RatePlan struct {
	ID               uuid.UUID  `json:"id" db:"id"`
	Name             string     `json:"name" db:"name"`
	Description      string     `json:"description,omitempty" db:"description"`
	Currency         string     `json:"currency" db:"currency"`
	RateType         RateType   `json:"rate_type" db:"rate_type"`
	BillingIncrement int        `json:"billing_increment" db:"billing_increment"`
	MinDuration      int        `json:"min_duration" db:"min_duration"`
	ConnectionFee    float64    `json:"connection_fee" db:"connection_fee"`
	EffectiveFrom    *time.Time `json:"effective_from,omitempty" db:"effective_from"`
	EffectiveTo      *time.Time `json:"effective_to,omitempty" db:"effective_to"`
	Status           string     `json:"status" db:"status"`
	PlanType         string     `json:"plan_type" db:"plan_type"` // CUSTOMER, VENDOR
	CreatedAt        time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at" db:"updated_at"`
}

// VendorInvoice represents a bill received from a carrier
type VendorInvoice struct {
	ID                 uuid.UUID  `json:"id" db:"id"`
	CarrierID          uuid.UUID  `json:"carrier_id" db:"carrier_id"`
	InvoiceNumber      string     `json:"invoice_number" db:"invoice_number"`
	BillingPeriodStart time.Time  `json:"billing_period_start" db:"billing_period_start"`
	BillingPeriodEnd   time.Time  `json:"billing_period_end" db:"billing_period_end"`
	TotalAmount        float64    `json:"total_amount" db:"total_amount"`
	Currency           string     `json:"currency" db:"currency"`
	Status             string     `json:"status" db:"status"` // RECEIVED, VERIFIED, DISPUTED, PAID
	DisputeAmount      float64    `json:"dispute_amount" db:"dispute_amount"`
	DisputeReason      string     `json:"dispute_reason,omitempty" db:"dispute_reason"`
	PDFPath            string     `json:"pdf_path,omitempty" db:"pdf_path"`
	ReceivedAt         time.Time  `json:"received_at" db:"received_at"`
	VerifiedAt         *time.Time `json:"verified_at,omitempty" db:"verified_at"`
	PaidAt             *time.Time `json:"paid_at,omitempty" db:"paid_at"`
	CreatedAt          time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at" db:"updated_at"`
}

// RatePlanCreate represents input for creating a rate plan
type RatePlanCreate struct {
	Name             string     `json:"name" binding:"required"`
	Description      string     `json:"description"`
	Currency         string     `json:"currency"`
	RateType         RateType   `json:"rate_type"`
	BillingIncrement int        `json:"billing_increment"`
	MinDuration      int        `json:"min_duration"`
	ConnectionFee    float64    `json:"connection_fee"`
	EffectiveFrom    *time.Time `json:"effective_from"`
	EffectiveTo      *time.Time `json:"effective_to"`
}

// Rate represents a rate for a specific destination prefix
type Rate struct {
	ID               uuid.UUID  `json:"id" db:"id"`
	RatePlanID       uuid.UUID  `json:"rate_plan_id" db:"rate_plan_id"`
	Prefix           string     `json:"prefix" db:"prefix"`
	DestinationName  string     `json:"destination_name,omitempty" db:"destination_name"`
	CountryCode      string     `json:"country_code,omitempty" db:"country_code"`
	Rate             float64    `json:"rate" db:"rate"`
	ConnectionFee    float64    `json:"connection_fee" db:"connection_fee"`
	BillingIncrement *int       `json:"billing_increment,omitempty" db:"billing_increment"`
	MinDuration      *int       `json:"min_duration,omitempty" db:"min_duration"`
	EffectiveFrom    *time.Time `json:"effective_from,omitempty" db:"effective_from"`
	EffectiveTo      *time.Time `json:"effective_to,omitempty" db:"effective_to"`
	CreatedAt        time.Time  `json:"created_at" db:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at" db:"updated_at"`
}

// RateCreate represents input for creating a rate
type RateCreate struct {
	RatePlanID       uuid.UUID  `json:"rate_plan_id" binding:"required"`
	Prefix           string     `json:"prefix" binding:"required"`
	DestinationName  string     `json:"destination_name"`
	CountryCode      string     `json:"country_code"`
	Rate             float64    `json:"rate" binding:"required"`
	ConnectionFee    float64    `json:"connection_fee"`
	BillingIncrement *int       `json:"billing_increment"`
	MinDuration      *int       `json:"min_duration"`
	EffectiveFrom    *time.Time `json:"effective_from"`
	EffectiveTo      *time.Time `json:"effective_to"`
}

// RateBulkImport represents a bulk rate import
type RateBulkImport struct {
	RatePlanID uuid.UUID    `json:"rate_plan_id" binding:"required"`
	Rates      []RateCreate `json:"rates" binding:"required"`
}

// AccountRatePlan links an account to a rate plan
type AccountRatePlan struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	AccountID     uuid.UUID  `json:"account_id" db:"account_id"`
	RatePlanID    uuid.UUID  `json:"rate_plan_id" db:"rate_plan_id"`
	Direction     string     `json:"direction" db:"direction"`
	MarkupType    string     `json:"markup_type" db:"markup_type"`
	MarkupValue   float64    `json:"markup_value" db:"markup_value"`
	EffectiveFrom *time.Time `json:"effective_from,omitempty" db:"effective_from"`
	EffectiveTo   *time.Time `json:"effective_to,omitempty" db:"effective_to"`
	CreatedAt     time.Time  `json:"created_at" db:"created_at"`

	// Joined data
	RatePlanName string `json:"rate_plan_name,omitempty" db:"rate_plan_name"`
}

// BalanceTransaction represents a balance change
type BalanceTransaction struct {
	ID               uuid.UUID       `json:"id" db:"id"`
	AccountID        uuid.UUID       `json:"account_id" db:"account_id"`
	TransactionType  TransactionType `json:"transaction_type" db:"transaction_type"`
	Amount           float64         `json:"amount" db:"amount"`
	BalanceBefore    float64         `json:"balance_before" db:"balance_before"`
	BalanceAfter     float64         `json:"balance_after" db:"balance_after"`
	Currency         string          `json:"currency" db:"currency"`
	Description      string          `json:"description,omitempty" db:"description"`
	ReferenceType    string          `json:"reference_type,omitempty" db:"reference_type"`
	ReferenceID      *uuid.UUID      `json:"reference_id,omitempty" db:"reference_id"`
	PaymentMethod    string          `json:"payment_method,omitempty" db:"payment_method"`
	PaymentReference string          `json:"payment_reference,omitempty" db:"payment_reference"`
	Status           string          `json:"status" db:"status"`
	CreatedBy        *uuid.UUID      `json:"created_by,omitempty" db:"created_by"`
	CreatedAt        time.Time       `json:"created_at" db:"created_at"`
}

// BalanceTransactionCreate represents input for creating a transaction
type BalanceTransactionCreate struct {
	AccountID        uuid.UUID       `json:"account_id" binding:"required"`
	TransactionType  TransactionType `json:"transaction_type" binding:"required"`
	Amount           float64         `json:"amount" binding:"required"`
	Description      string          `json:"description"`
	PaymentMethod    string          `json:"payment_method"`
	PaymentReference string          `json:"payment_reference"`
}

// Invoice represents a billing invoice
type Invoice struct {
	ID                 uuid.UUID     `json:"id" db:"id"`
	InvoiceNumber      string        `json:"invoice_number" db:"invoice_number"`
	AccountID          uuid.UUID     `json:"account_id" db:"account_id"`
	BillingPeriodStart time.Time     `json:"billing_period_start" db:"billing_period_start"`
	BillingPeriodEnd   time.Time     `json:"billing_period_end" db:"billing_period_end"`
	Subtotal           float64       `json:"subtotal" db:"subtotal"`
	TaxAmount          float64       `json:"tax_amount" db:"tax_amount"`
	TotalAmount        float64       `json:"total_amount" db:"total_amount"`
	PaidAmount         float64       `json:"paid_amount" db:"paid_amount"`
	Currency           string        `json:"currency" db:"currency"`
	Status             InvoiceStatus `json:"status" db:"status"`
	DueDate            *time.Time    `json:"due_date,omitempty" db:"due_date"`
	Notes              string        `json:"notes,omitempty" db:"notes"`
	PDFPath            string        `json:"pdf_path,omitempty" db:"pdf_path"`
	SentAt             *time.Time    `json:"sent_at,omitempty" db:"sent_at"`
	PaidAt             *time.Time    `json:"paid_at,omitempty" db:"paid_at"`
	CreatedAt          time.Time     `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time     `json:"updated_at" db:"updated_at"`

	// Related data
	LineItems   []InvoiceLineItem `json:"line_items,omitempty" db:"-"`
	AccountName string            `json:"account_name,omitempty" db:"account_name"`
}

// InvoiceLineItem represents a line item on an invoice
type InvoiceLineItem struct {
	ID          uuid.UUID `json:"id" db:"id"`
	InvoiceID   uuid.UUID `json:"invoice_id" db:"invoice_id"`
	Description string    `json:"description" db:"description"`
	Quantity    float64   `json:"quantity" db:"quantity"`
	UnitPrice   float64   `json:"unit_price" db:"unit_price"`
	Amount      float64   `json:"amount" db:"amount"`
	TaxRate     float64   `json:"tax_rate" db:"tax_rate"`
	TaxAmount   float64   `json:"tax_amount" db:"tax_amount"`
	ItemType    string    `json:"item_type" db:"item_type"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
}

// InvoiceCreate represents input for creating an invoice
type InvoiceCreate struct {
	AccountID          uuid.UUID `json:"account_id" binding:"required"`
	BillingPeriodStart time.Time `json:"billing_period_start" binding:"required"`
	BillingPeriodEnd   time.Time `json:"billing_period_end" binding:"required"`
	DueDate            time.Time `json:"due_date"`
	Notes              string    `json:"notes"`
}

// RatingRequest represents a request to rate a call
type RatingRequest struct {
	AccountID         uuid.UUID `json:"account_id"`
	DestinationNumber string    `json:"destination_number"`
	Duration          int       `json:"duration"`
	Direction         string    `json:"direction"`
}

// RatingResponse represents the result of rating
type RatingResponse struct {
	Success          bool    `json:"success"`
	Prefix           string  `json:"prefix"`
	DestinationName  string  `json:"destination_name"`
	Rate             float64 `json:"rate"`
	ConnectionFee    float64 `json:"connection_fee"`
	BillingIncrement int     `json:"billing_increment"`
	BillableDuration int     `json:"billable_duration"`
	TotalCost        float64 `json:"total_cost"`
	Currency         string  `json:"currency"`
	Error            string  `json:"error,omitempty"`
}

// PrepaidAuthRequest represents a prepaid authorization request
type PrepaidAuthRequest struct {
	AccountID         uuid.UUID `json:"account_id"`
	DestinationNumber string    `json:"destination_number"`
	MaxDuration       int       `json:"max_duration"` // requested max duration in seconds
}

// PrepaidAuthResponse represents a prepaid authorization response
type PrepaidAuthResponse struct {
	Authorized       bool    `json:"authorized"`
	MaxDuration      int     `json:"max_duration"` // authorized duration in seconds
	Balance          float64 `json:"balance"`
	RatePerMinute    float64 `json:"rate_per_minute"`
	ReauthorizeAfter int     `json:"reauthorize_after"` // seconds until reauthorization
	Error            string  `json:"error,omitempty"`
}

// ConvergentBalance represents balance across multiple services
type ConvergentBalance struct {
	AccountID    uuid.UUID `json:"account_id"`
	TotalBalance float64   `json:"total_balance"`
	VoiceBalance float64   `json:"voice_balance"`
	SMSBalance   float64   `json:"sms_balance"`
	DataBalance  float64   `json:"data_balance"`
	Currency     string    `json:"currency"`
	LastUpdated  time.Time `json:"last_updated"`
}
