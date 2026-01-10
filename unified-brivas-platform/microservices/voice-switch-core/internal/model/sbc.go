package model

import (
	"time"

	"github.com/google/uuid"
)

// RTPProxyMode defines how RTP traffic is handled
type RTPProxyMode string

const (
	RTPProxyModeNever   RTPProxyMode = "NEVER"
	RTPProxyModeAlways  RTPProxyMode = "ALWAYS"
	RTPProxyModeAuto    RTPProxyMode = "AUTO"
	RTPProxyModeNATOnly RTPProxyMode = "NAT_ONLY"
)

// DTMFMode defines how DTMF tones are handled
type DTMFMode string

const (
	DTMFModeRFC2833 DTMFMode = "RFC2833"
	DTMFModeInband  DTMFMode = "INBAND"
	DTMFModeInfo    DTMFMode = "INFO"
	DTMFModeAuto    DTMFMode = "AUTO"
)

// SBCProfile represents an SBC configuration profile
type SBCProfile struct {
	ID          uuid.UUID `json:"id" db:"id"`
	Name        string    `json:"name" db:"name"`
	Description string    `json:"description,omitempty" db:"description"`

	// Topology hiding
	TopologyHidingEnabled bool `json:"topology_hiding_enabled" db:"topology_hiding_enabled"`
	HideVia               bool `json:"hide_via" db:"hide_via"`
	HideContact           bool `json:"hide_contact" db:"hide_contact"`
	HideRoute             bool `json:"hide_route" db:"hide_route"`
	HideRecordRoute       bool `json:"hide_record_route" db:"hide_record_route"`

	// NAT handling
	NATTraversalEnabled bool         `json:"nat_traversal_enabled" db:"nat_traversal_enabled"`
	RTPProxyMode        RTPProxyMode `json:"rtp_proxy_mode" db:"rtp_proxy_mode"`
	SymmetricRTP        bool         `json:"symmetric_rtp" db:"symmetric_rtp"`

	// Security
	DOSProtectionEnabled       bool `json:"dos_protection_enabled" db:"dos_protection_enabled"`
	MaxRegistrationsPerIP      int  `json:"max_registrations_per_ip" db:"max_registrations_per_ip"`
	MaxCallsPerIP              int  `json:"max_calls_per_ip" db:"max_calls_per_ip"`
	RegistrationFloodThreshold int  `json:"registration_flood_threshold" db:"registration_flood_threshold"`
	CallFloodThreshold         int  `json:"call_flood_threshold" db:"call_flood_threshold"`
	BlacklistEnabled           bool `json:"blacklist_enabled" db:"blacklist_enabled"`
	WhitelistEnabled           bool `json:"whitelist_enabled" db:"whitelist_enabled"`

	// Media handling
	TranscodingEnabled bool     `json:"transcoding_enabled" db:"transcoding_enabled"`
	SupportedCodecs    string   `json:"supported_codecs" db:"supported_codecs"`
	DTMFMode           DTMFMode `json:"dtmf_mode" db:"dtmf_mode"`

	// Header manipulation
	HeaderManipulationRules []HeaderManipulationRule `json:"header_manipulation_rules,omitempty" db:"header_manipulation_rules"`

	Status    string    `json:"status" db:"status"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
}

// HeaderManipulationRule defines a rule for manipulating SIP headers
type HeaderManipulationRule struct {
	Header    string `json:"header"`
	Action    string `json:"action"` // ADD, REMOVE, MODIFY, REPLACE
	Value     string `json:"value,omitempty"`
	Condition string `json:"condition,omitempty"`
	Direction string `json:"direction"` // INBOUND, OUTBOUND, BOTH
}

// SBCProfileCreate represents input for creating an SBC profile
type SBCProfileCreate struct {
	Name                    string                   `json:"name" binding:"required"`
	Description             string                   `json:"description"`
	TopologyHidingEnabled   bool                     `json:"topology_hiding_enabled"`
	HideVia                 bool                     `json:"hide_via"`
	HideContact             bool                     `json:"hide_contact"`
	HideRoute               bool                     `json:"hide_route"`
	HideRecordRoute         bool                     `json:"hide_record_route"`
	NATTraversalEnabled     bool                     `json:"nat_traversal_enabled"`
	RTPProxyMode            RTPProxyMode             `json:"rtp_proxy_mode"`
	SymmetricRTP            bool                     `json:"symmetric_rtp"`
	DOSProtectionEnabled    bool                     `json:"dos_protection_enabled"`
	MaxRegistrationsPerIP   int                      `json:"max_registrations_per_ip"`
	MaxCallsPerIP           int                      `json:"max_calls_per_ip"`
	TranscodingEnabled      bool                     `json:"transcoding_enabled"`
	SupportedCodecs         string                   `json:"supported_codecs"`
	DTMFMode                DTMFMode                 `json:"dtmf_mode"`
	HeaderManipulationRules []HeaderManipulationRule `json:"header_manipulation_rules"`
}

// ACLType defines the type of access control list
type ACLType string

const (
	ACLTypeWhitelist ACLType = "WHITELIST"
	ACLTypeBlacklist ACLType = "BLACKLIST"
)

// IPACL represents an IP access control list entry
type IPACL struct {
	ID           uuid.UUID  `json:"id" db:"id"`
	Name         string     `json:"name" db:"name"`
	ACLType      ACLType    `json:"acl_type" db:"acl_type"`
	IPAddress    string     `json:"ip_address" db:"ip_address"`
	PrefixLength int        `json:"prefix_length" db:"prefix_length"`
	Description  string     `json:"description,omitempty" db:"description"`
	Enabled      bool       `json:"enabled" db:"enabled"`
	ExpiresAt    *time.Time `json:"expires_at,omitempty" db:"expires_at"`
	CreatedAt    time.Time  `json:"created_at" db:"created_at"`
}

// IPACLCreate represents input for creating an IP ACL entry
type IPACLCreate struct {
	Name         string     `json:"name" binding:"required"`
	ACLType      ACLType    `json:"acl_type" binding:"required"`
	IPAddress    string     `json:"ip_address" binding:"required"`
	PrefixLength int        `json:"prefix_length"`
	Description  string     `json:"description"`
	ExpiresAt    *time.Time `json:"expires_at"`
}

// FraudRuleType defines the type of fraud detection rule
type FraudRuleType string

const (
	FraudRuleTypeDestination FraudRuleType = "DESTINATION"
	FraudRuleTypeDuration    FraudRuleType = "DURATION"
	FraudRuleTypeVolume      FraudRuleType = "VOLUME"
	FraudRuleTypePattern     FraudRuleType = "PATTERN"
	FraudRuleTypeVelocity    FraudRuleType = "VELOCITY"
	FraudRuleTypeGeo         FraudRuleType = "GEO"
)

// FraudAction defines the action to take when fraud is detected
type FraudAction string

const (
	FraudActionAlert      FraudAction = "ALERT"
	FraudActionBlock      FraudAction = "BLOCK"
	FraudActionLimit      FraudAction = "LIMIT"
	FraudActionDisconnect FraudAction = "DISCONNECT"
)

// Severity defines alert severity levels
type Severity string

const (
	SeverityLow      Severity = "LOW"
	SeverityMedium   Severity = "MEDIUM"
	SeverityHigh     Severity = "HIGH"
	SeverityCritical Severity = "CRITICAL"
)

// FraudRule represents a fraud detection rule
type FraudRule struct {
	ID          uuid.UUID              `json:"id" db:"id"`
	Name        string                 `json:"name" db:"name"`
	Description string                 `json:"description,omitempty" db:"description"`
	RuleType    FraudRuleType          `json:"rule_type" db:"rule_type"`
	Condition   map[string]interface{} `json:"condition" db:"condition"`
	Action      FraudAction            `json:"action" db:"action"`
	Severity    Severity               `json:"severity" db:"severity"`
	Enabled     bool                   `json:"enabled" db:"enabled"`
	CreatedAt   time.Time              `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time              `json:"updated_at" db:"updated_at"`
}

// FraudRuleCreate represents input for creating a fraud rule
type FraudRuleCreate struct {
	Name        string                 `json:"name" binding:"required"`
	Description string                 `json:"description"`
	RuleType    FraudRuleType          `json:"rule_type" binding:"required"`
	Condition   map[string]interface{} `json:"condition" binding:"required"`
	Action      FraudAction            `json:"action"`
	Severity    Severity               `json:"severity"`
}

// FraudAlertStatus defines the status of a fraud alert
type FraudAlertStatus string

const (
	FraudAlertStatusNew           FraudAlertStatus = "NEW"
	FraudAlertStatusAcknowledged  FraudAlertStatus = "ACKNOWLEDGED"
	FraudAlertStatusInvestigating FraudAlertStatus = "INVESTIGATING"
	FraudAlertStatusResolved      FraudAlertStatus = "RESOLVED"
	FraudAlertStatusFalsePositive FraudAlertStatus = "FALSE_POSITIVE"
)

// FraudAlert represents a fraud alert
type FraudAlert struct {
	ID          uuid.UUID              `json:"id" db:"id"`
	RuleID      *uuid.UUID             `json:"rule_id,omitempty" db:"rule_id"`
	AccountID   *uuid.UUID             `json:"account_id,omitempty" db:"account_id"`
	CallID      string                 `json:"call_id,omitempty" db:"call_id"`
	AlertType   string                 `json:"alert_type" db:"alert_type"`
	Severity    Severity               `json:"severity" db:"severity"`
	Description string                 `json:"description,omitempty" db:"description"`
	Details     map[string]interface{} `json:"details,omitempty" db:"details"`
	Status      FraudAlertStatus       `json:"status" db:"status"`
	ResolvedBy  *uuid.UUID             `json:"resolved_by,omitempty" db:"resolved_by"`
	ResolvedAt  *time.Time             `json:"resolved_at,omitempty" db:"resolved_at"`
	CreatedAt   time.Time              `json:"created_at" db:"created_at"`

	// Joined data
	RuleName    string `json:"rule_name,omitempty" db:"rule_name"`
	AccountName string `json:"account_name,omitempty" db:"account_name"`
}

// FraudAlertFilter represents filters for querying fraud alerts
type FraudAlertFilter struct {
	AccountID *uuid.UUID        `json:"account_id"`
	RuleID    *uuid.UUID        `json:"rule_id"`
	Severity  *Severity         `json:"severity"`
	Status    *FraudAlertStatus `json:"status"`
	DateFrom  *time.Time        `json:"date_from"`
	DateTo    *time.Time        `json:"date_to"`
}

// SecurityEvent represents a security-related event
type SecurityEvent struct {
	ID          uuid.UUID              `json:"id"`
	EventType   string                 `json:"event_type"`
	SourceIP    string                 `json:"source_ip"`
	UserAgent   string                 `json:"user_agent,omitempty"`
	Method      string                 `json:"method,omitempty"`
	URI         string                 `json:"uri,omitempty"`
	AccountID   *uuid.UUID             `json:"account_id,omitempty"`
	Description string                 `json:"description"`
	Details     map[string]interface{} `json:"details,omitempty"`
	Severity    Severity               `json:"severity"`
	CreatedAt   time.Time              `json:"created_at"`
}

// SIPRegistration represents a SIP registration
type SIPRegistration struct {
	ID           uuid.UUID  `json:"id"`
	Username     string     `json:"username"`
	Domain       string     `json:"domain"`
	ContactURI   string     `json:"contact_uri"`
	Expires      int        `json:"expires"`
	UserAgent    string     `json:"user_agent,omitempty"`
	SourceIP     string     `json:"source_ip"`
	SourcePort   int        `json:"source_port"`
	Transport    string     `json:"transport"`
	ExtensionID  *uuid.UUID `json:"extension_id,omitempty"`
	SIPTrunkID   *uuid.UUID `json:"sip_trunk_id,omitempty"`
	RegisteredAt time.Time  `json:"registered_at"`
	ExpiresAt    time.Time  `json:"expires_at"`
}

// ActiveCall represents a currently active call
type ActiveCall struct {
	CallID            string     `json:"call_id"`
	AccountID         *uuid.UUID `json:"account_id,omitempty"`
	CarrierID         *uuid.UUID `json:"carrier_id,omitempty"`
	SourceNumber      string     `json:"source_number"`
	DestinationNumber string     `json:"destination_number"`
	Direction         string     `json:"direction"`
	State             string     `json:"state"` // RINGING, CONNECTED, ON_HOLD
	StartTime         time.Time  `json:"start_time"`
	AnswerTime        *time.Time `json:"answer_time,omitempty"`
	Duration          int        `json:"duration"`
	Codec             string     `json:"codec,omitempty"`
	OriginationIP     string     `json:"origination_ip,omitempty"`
	TerminationIP     string     `json:"termination_ip,omitempty"`
}
