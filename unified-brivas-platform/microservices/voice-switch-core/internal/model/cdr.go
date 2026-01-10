package model

import (
	"time"

	"github.com/google/uuid"
)

// CallDirection defines the direction of a call
type CallDirection string

const (
	CallDirectionInbound  CallDirection = "INBOUND"
	CallDirectionOutbound CallDirection = "OUTBOUND"
	CallDirectionLocal    CallDirection = "LOCAL"
)

// CallType defines the type of call
type CallType string

const (
	CallTypeVoice CallType = "VOICE"
	CallTypeFax   CallType = "FAX"
	CallTypeVideo CallType = "VIDEO"
	CallTypeSMS   CallType = "SMS"
)

// HangupSource defines who hung up the call
type HangupSource string

const (
	HangupSourceCaller  HangupSource = "CALLER"
	HangupSourceCallee  HangupSource = "CALLEE"
	HangupSourceSystem  HangupSource = "SYSTEM"
	HangupSourceTimeout HangupSource = "TIMEOUT"
)

// CDR represents a Call Detail Record
type CDR struct {
	ID     uuid.UUID `json:"id" db:"id"`
	CallID string    `json:"call_id" db:"call_id"`

	// Account references
	AccountID   *uuid.UUID `json:"account_id,omitempty" db:"account_id"`
	CustomerID  *uuid.UUID `json:"customer_id,omitempty" db:"customer_id"`
	VendorID    *uuid.UUID `json:"vendor_id,omitempty" db:"vendor_id"`
	CarrierID   *uuid.UUID `json:"carrier_id,omitempty" db:"carrier_id"`
	SIPTrunkID  *uuid.UUID `json:"sip_trunk_id,omitempty" db:"sip_trunk_id"`
	DIDID       *uuid.UUID `json:"did_id,omitempty" db:"did_id"`
	ExtensionID *uuid.UUID `json:"extension_id,omitempty" db:"extension_id"`

	// Call details
	Direction         CallDirection `json:"direction" db:"direction"`
	CallType          CallType      `json:"call_type" db:"call_type"`
	SourceNumber      string        `json:"source_number" db:"source_number"`
	DestinationNumber string        `json:"destination_number" db:"destination_number"`
	DestinationPrefix string        `json:"destination_prefix,omitempty" db:"destination_prefix"`
	DestinationName   string        `json:"destination_name,omitempty" db:"destination_name"`

	// Timestamps
	StartTime        time.Time  `json:"start_time" db:"start_time"`
	AnswerTime       *time.Time `json:"answer_time,omitempty" db:"answer_time"`
	EndTime          *time.Time `json:"end_time,omitempty" db:"end_time"`
	Duration         int        `json:"duration" db:"duration"`
	BillableDuration int        `json:"billable_duration" db:"billable_duration"`
	PDD              *int       `json:"pdd,omitempty" db:"pdd"`
	RingTime         *int       `json:"ring_time,omitempty" db:"ring_time"`

	// SIP details
	SIPCode      *int          `json:"sip_code,omitempty" db:"sip_code"`
	SIPReason    string        `json:"sip_reason,omitempty" db:"sip_reason"`
	HangupCause  string        `json:"hangup_cause,omitempty" db:"hangup_cause"`
	HangupSource *HangupSource `json:"hangup_source,omitempty" db:"hangup_source"`

	// Media details
	Codec              string   `json:"codec,omitempty" db:"codec"`
	RTPPacketsSent     *int64   `json:"rtp_packets_sent,omitempty" db:"rtp_packets_sent"`
	RTPPacketsReceived *int64   `json:"rtp_packets_received,omitempty" db:"rtp_packets_received"`
	RTPPacketsLost     *int64   `json:"rtp_packets_lost,omitempty" db:"rtp_packets_lost"`
	RTPJitter          *float64 `json:"rtp_jitter,omitempty" db:"rtp_jitter"`
	MOS                *float64 `json:"mos,omitempty" db:"mos"`

	// Routing
	RoutingPlanID *uuid.UUID `json:"routing_plan_id,omitempty" db:"routing_plan_id"`
	RouteAttempts int        `json:"route_attempts" db:"route_attempts"`

	// Billing
	Rate      *float64   `json:"rate,omitempty" db:"rate"`
	Cost      *float64   `json:"cost,omitempty" db:"cost"`
	SellRate  *float64   `json:"sell_rate,omitempty" db:"sell_rate"`
	Revenue   *float64   `json:"revenue,omitempty" db:"revenue"`
	Margin    *float64   `json:"margin,omitempty" db:"margin"`
	Currency  string     `json:"currency" db:"currency"`
	Billed    bool       `json:"billed" db:"billed"`
	InvoiceID *uuid.UUID `json:"invoice_id,omitempty" db:"invoice_id"`

	// Additional info
	UserAgent     string                 `json:"user_agent,omitempty" db:"user_agent"`
	OriginationIP string                 `json:"origination_ip,omitempty" db:"origination_ip"`
	TerminationIP string                 `json:"termination_ip,omitempty" db:"termination_ip"`
	RecordingPath string                 `json:"recording_path,omitempty" db:"recording_path"`
	CustomFields  map[string]interface{} `json:"custom_fields,omitempty" db:"custom_fields"`

	CreatedAt time.Time `json:"created_at" db:"created_at"`

	// Joined data
	AccountName string `json:"account_name,omitempty" db:"account_name"`
	CarrierName string `json:"carrier_name,omitempty" db:"carrier_name"`
}

// CDRCreate represents input for creating a CDR
type CDRCreate struct {
	CallID            string                 `json:"call_id" binding:"required"`
	AccountID         *uuid.UUID             `json:"account_id"`
	CustomerID        *uuid.UUID             `json:"customer_id"`
	VendorID          *uuid.UUID             `json:"vendor_id"`
	CarrierID         *uuid.UUID             `json:"carrier_id"`
	SIPTrunkID        *uuid.UUID             `json:"sip_trunk_id"`
	DIDID             *uuid.UUID             `json:"did_id"`
	ExtensionID       *uuid.UUID             `json:"extension_id"`
	Direction         CallDirection          `json:"direction" binding:"required"`
	CallType          CallType               `json:"call_type"`
	SourceNumber      string                 `json:"source_number"`
	DestinationNumber string                 `json:"destination_number" binding:"required"`
	StartTime         time.Time              `json:"start_time" binding:"required"`
	AnswerTime        *time.Time             `json:"answer_time"`
	EndTime           *time.Time             `json:"end_time"`
	SIPCode           *int                   `json:"sip_code"`
	SIPReason         string                 `json:"sip_reason"`
	HangupCause       string                 `json:"hangup_cause"`
	HangupSource      *HangupSource          `json:"hangup_source"`
	Codec             string                 `json:"codec"`
	OriginationIP     string                 `json:"origination_ip"`
	TerminationIP     string                 `json:"termination_ip"`
	UserAgent         string                 `json:"user_agent"`
	RoutingPlanID     *uuid.UUID             `json:"routing_plan_id"`
	RouteAttempts     int                    `json:"route_attempts"`
	CustomFields      map[string]interface{} `json:"custom_fields"`
}

// CDRFilter represents filters for querying CDRs
type CDRFilter struct {
	AccountID         *uuid.UUID     `json:"account_id"`
	CustomerID        *uuid.UUID     `json:"customer_id"`
	VendorID          *uuid.UUID     `json:"vendor_id"`
	CarrierID         *uuid.UUID     `json:"carrier_id"`
	Direction         *CallDirection `json:"direction"`
	SourceNumber      *string        `json:"source_number"`
	DestinationNumber *string        `json:"destination_number"`
	DestinationPrefix *string        `json:"destination_prefix"`
	StartTimeFrom     *time.Time     `json:"start_time_from"`
	StartTimeTo       *time.Time     `json:"start_time_to"`
	MinDuration       *int           `json:"min_duration"`
	MaxDuration       *int           `json:"max_duration"`
	SIPCode           *int           `json:"sip_code"`
	Billed            *bool          `json:"billed"`
}

// CDRSummary represents aggregated CDR statistics
type CDRSummary struct {
	Period           string  `json:"period"`
	TotalCalls       int64   `json:"total_calls"`
	AnsweredCalls    int64   `json:"answered_calls"`
	FailedCalls      int64   `json:"failed_calls"`
	ASR              float64 `json:"asr"`
	ACD              float64 `json:"acd"`
	TotalDuration    int64   `json:"total_duration"`
	BillableDuration int64   `json:"billable_duration"`
	TotalCost        float64 `json:"total_cost"`
	TotalRevenue     float64 `json:"total_revenue"`
	TotalMargin      float64 `json:"total_margin"`
	AvgPDD           float64 `json:"avg_pdd"`
	AvgMOS           float64 `json:"avg_mos"`
}

// RealtimeStats represents real-time call statistics
type RealtimeStats struct {
	ID             uuid.UUID  `json:"id" db:"id"`
	EntityType     string     `json:"entity_type" db:"entity_type"`
	EntityID       *uuid.UUID `json:"entity_id,omitempty" db:"entity_id"`
	StatTime       time.Time  `json:"stat_time" db:"stat_time"`
	ActiveCalls    int        `json:"active_calls" db:"active_calls"`
	CallsPerSecond float64    `json:"calls_per_second" db:"calls_per_second"`
	TotalCalls     int        `json:"total_calls" db:"total_calls"`
	AnsweredCalls  int        `json:"answered_calls" db:"answered_calls"`
	FailedCalls    int        `json:"failed_calls" db:"failed_calls"`
	ASR            float64    `json:"asr" db:"asr"`
	ACD            int        `json:"acd" db:"acd"`
	PDDAvg         int        `json:"pdd_avg" db:"pdd_avg"`
	MOSAvg         float64    `json:"mos_avg" db:"mos_avg"`
	Revenue        float64    `json:"revenue" db:"revenue"`
	Cost           float64    `json:"cost" db:"cost"`
	Margin         float64    `json:"margin" db:"margin"`
	CreatedAt      time.Time  `json:"created_at" db:"created_at"`
}

// DailyCDRSummary represents daily aggregated CDR data
type DailyCDRSummary struct {
	Day               time.Time  `json:"day" db:"day"`
	AccountID         *uuid.UUID `json:"account_id,omitempty" db:"account_id"`
	CustomerID        *uuid.UUID `json:"customer_id,omitempty" db:"customer_id"`
	VendorID          *uuid.UUID `json:"vendor_id,omitempty" db:"vendor_id"`
	CarrierID         *uuid.UUID `json:"carrier_id,omitempty" db:"carrier_id"`
	Direction         string     `json:"direction" db:"direction"`
	DestinationPrefix string     `json:"destination_prefix,omitempty" db:"destination_prefix"`
	TotalCalls        int64      `json:"total_calls" db:"total_calls"`
	AnsweredCalls     int64      `json:"answered_calls" db:"answered_calls"`
	FailedCalls       int64      `json:"failed_calls" db:"failed_calls"`
	ASR               float64    `json:"asr" db:"asr"`
	ACD               float64    `json:"acd" db:"acd"`
	TotalDuration     int64      `json:"total_duration" db:"total_duration"`
	BillableDuration  int64      `json:"total_billable_duration" db:"total_billable_duration"`
	TotalCost         float64    `json:"total_cost" db:"total_cost"`
	TotalRevenue      float64    `json:"total_revenue" db:"total_revenue"`
	TotalMargin       float64    `json:"total_margin" db:"total_margin"`
}

// TopDestination represents a top destination by volume or revenue
type TopDestination struct {
	Prefix          string  `json:"prefix"`
	DestinationName string  `json:"destination_name"`
	TotalCalls      int64   `json:"total_calls"`
	AnsweredCalls   int64   `json:"answered_calls"`
	TotalDuration   int64   `json:"total_duration"`
	TotalRevenue    float64 `json:"total_revenue"`
	ASR             float64 `json:"asr"`
	ACD             float64 `json:"acd"`
}

// CarrierPerformance represents carrier quality metrics
type CarrierPerformance struct {
	CarrierID     uuid.UUID `json:"carrier_id"`
	CarrierName   string    `json:"carrier_name"`
	TotalCalls    int64     `json:"total_calls"`
	AnsweredCalls int64     `json:"answered_calls"`
	ASR           float64   `json:"asr"`
	ACD           float64   `json:"acd"`
	AvgPDD        float64   `json:"avg_pdd"`
	AvgMOS        float64   `json:"avg_mos"`
	TotalCost     float64   `json:"total_cost"`
	CostPerMinute float64   `json:"cost_per_minute"`
}
