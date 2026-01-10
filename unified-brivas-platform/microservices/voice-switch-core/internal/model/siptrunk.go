package model

import (
	"time"

	"github.com/google/uuid"
)

// TrunkType defines the type of SIP trunk
type TrunkType string

const (
	TrunkTypeInbound       TrunkType = "INBOUND"
	TrunkTypeOutbound      TrunkType = "OUTBOUND"
	TrunkTypeBidirectional TrunkType = "BIDIRECTIONAL"
)

// AuthType defines the authentication method
type AuthType string

const (
	AuthTypeIP       AuthType = "IP"
	AuthTypeDigest   AuthType = "DIGEST"
	AuthTypeBoth     AuthType = "BOTH"
	AuthTypeRegister AuthType = "REGISTER"
)

// SIPTrunk represents a SIP trunk configuration
type SIPTrunk struct {
	ID                 uuid.UUID `json:"id" db:"id"`
	Name               string    `json:"name" db:"name"`
	AccountID          uuid.UUID `json:"account_id" db:"account_id"`
	TrunkType          TrunkType `json:"trunk_type" db:"trunk_type"`
	IPAddress          string    `json:"ip_address,omitempty" db:"ip_address"`
	Port               int       `json:"port" db:"port"`
	Transport          string    `json:"transport" db:"transport"`
	AuthType           AuthType  `json:"auth_type" db:"auth_type"`
	AuthUsername       string    `json:"auth_username,omitempty" db:"auth_username"`
	AuthPassword       string    `json:"-" db:"auth_password"`
	RegisterEnabled    bool      `json:"register_enabled" db:"register_enabled"`
	RegisterServer     string    `json:"register_server,omitempty" db:"register_server"`
	RegisterInterval   int       `json:"register_interval" db:"register_interval"`
	CodecPriority      string    `json:"codec_priority" db:"codec_priority"`
	MaxConcurrentCalls int       `json:"max_concurrent_calls" db:"max_concurrent_calls"`
	MaxCPS             int       `json:"max_cps" db:"max_cps"`
	CIDType            string    `json:"cid_type" db:"cid_type"`
	CustomCID          string    `json:"custom_cid,omitempty" db:"custom_cid"`
	Status             string    `json:"status" db:"status"`
	CreatedAt          time.Time `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time `json:"updated_at" db:"updated_at"`

	// Runtime stats
	ActiveCalls int     `json:"active_calls,omitempty" db:"-"`
	CurrentCPS  float64 `json:"current_cps,omitempty" db:"-"`

	// Joined data
	AccountName string `json:"account_name,omitempty" db:"account_name"`
}

// SIPTrunkCreate represents input for creating a SIP trunk
type SIPTrunkCreate struct {
	Name               string    `json:"name" binding:"required"`
	AccountID          uuid.UUID `json:"account_id" binding:"required"`
	TrunkType          TrunkType `json:"trunk_type"`
	IPAddress          string    `json:"ip_address"`
	Port               int       `json:"port"`
	Transport          string    `json:"transport"`
	AuthType           AuthType  `json:"auth_type"`
	AuthUsername       string    `json:"auth_username"`
	AuthPassword       string    `json:"auth_password"`
	RegisterEnabled    bool      `json:"register_enabled"`
	RegisterServer     string    `json:"register_server"`
	RegisterInterval   int       `json:"register_interval"`
	CodecPriority      string    `json:"codec_priority"`
	MaxConcurrentCalls int       `json:"max_concurrent_calls"`
	MaxCPS             int       `json:"max_cps"`
	CIDType            string    `json:"cid_type"`
	CustomCID          string    `json:"custom_cid"`
}

// SIPTrunkUpdate represents input for updating a SIP trunk
type SIPTrunkUpdate struct {
	Name               *string    `json:"name"`
	TrunkType          *TrunkType `json:"trunk_type"`
	IPAddress          *string    `json:"ip_address"`
	Port               *int       `json:"port"`
	Transport          *string    `json:"transport"`
	AuthType           *AuthType  `json:"auth_type"`
	AuthUsername       *string    `json:"auth_username"`
	AuthPassword       *string    `json:"auth_password"`
	RegisterEnabled    *bool      `json:"register_enabled"`
	RegisterServer     *string    `json:"register_server"`
	RegisterInterval   *int       `json:"register_interval"`
	CodecPriority      *string    `json:"codec_priority"`
	MaxConcurrentCalls *int       `json:"max_concurrent_calls"`
	MaxCPS             *int       `json:"max_cps"`
	CIDType            *string    `json:"cid_type"`
	CustomCID          *string    `json:"custom_cid"`
	Status             *string    `json:"status"`
}

// DIDType defines the type of DID number
type DIDType string

const (
	DIDTypeLocal         DIDType = "LOCAL"
	DIDTypeTollFree      DIDType = "TOLL_FREE"
	DIDTypeMobile        DIDType = "MOBILE"
	DIDTypeInternational DIDType = "INTERNATIONAL"
)

// DIDStatus defines the status of a DID
type DIDStatus string

const (
	DIDStatusAvailable DIDStatus = "AVAILABLE"
	DIDStatusAssigned  DIDStatus = "ASSIGNED"
	DIDStatusReserved  DIDStatus = "RESERVED"
	DIDStatusPorting   DIDStatus = "PORTING"
	DIDStatusSuspended DIDStatus = "SUSPENDED"
)

// DestinationType defines where calls to a DID are routed
type DestinationType string

const (
	DestinationTypeSIPTrunk  DestinationType = "SIP_TRUNK"
	DestinationTypeSIPURI    DestinationType = "SIP_URI"
	DestinationTypeExtension DestinationType = "EXTENSION"
	DestinationTypeIVR       DestinationType = "IVR"
	DestinationTypeQueue     DestinationType = "QUEUE"
	DestinationTypeRingGroup DestinationType = "RING_GROUP"
	DestinationTypeVoicemail DestinationType = "VOICEMAIL"
	DestinationTypeExternal  DestinationType = "EXTERNAL"
)

// DIDNumber represents a DID/DDI number
type DIDNumber struct {
	ID                uuid.UUID        `json:"id" db:"id"`
	Number            string           `json:"number" db:"number"`
	CountryCode       string           `json:"country_code,omitempty" db:"country_code"`
	AreaCode          string           `json:"area_code,omitempty" db:"area_code"`
	NPANXX            string           `json:"npa_nxx,omitempty" db:"npa_nxx"`
	DIDType           DIDType          `json:"did_type" db:"did_type"`
	ProviderID        *uuid.UUID       `json:"provider_id,omitempty" db:"provider_id"`
	AccountID         *uuid.UUID       `json:"account_id,omitempty" db:"account_id"`
	SIPTrunkID        *uuid.UUID       `json:"sip_trunk_id,omitempty" db:"sip_trunk_id"`
	Status            DIDStatus        `json:"status" db:"status"`
	MonthlyCost       float64          `json:"monthly_cost" db:"monthly_cost"`
	SetupCost         float64          `json:"setup_cost" db:"setup_cost"`
	DestinationType   DestinationType  `json:"destination_type" db:"destination_type"`
	DestinationValue  string           `json:"destination_value,omitempty" db:"destination_value"`
	FailoverDestType  *DestinationType `json:"failover_destination_type,omitempty" db:"failover_destination_type"`
	FailoverDestValue string           `json:"failover_destination_value,omitempty" db:"failover_destination_value"`
	E911Enabled       bool             `json:"e911_enabled" db:"e911_enabled"`
	E911AddressID     *uuid.UUID       `json:"e911_address_id,omitempty" db:"e911_address_id"`
	CNAMEnabled       bool             `json:"cnam_enabled" db:"cnam_enabled"`
	CNAMName          string           `json:"cnam_name,omitempty" db:"cnam_name"`
	SMSEnabled        bool             `json:"sms_enabled" db:"sms_enabled"`
	FaxEnabled        bool             `json:"fax_enabled" db:"fax_enabled"`
	CreatedAt         time.Time        `json:"created_at" db:"created_at"`
	UpdatedAt         time.Time        `json:"updated_at" db:"updated_at"`

	// Joined data
	AccountName  string `json:"account_name,omitempty" db:"account_name"`
	ProviderName string `json:"provider_name,omitempty" db:"provider_name"`
}

// DIDCreate represents input for creating/importing a DID
type DIDCreate struct {
	Number      string     `json:"number" binding:"required"`
	CountryCode string     `json:"country_code"`
	AreaCode    string     `json:"area_code"`
	DIDType     DIDType    `json:"did_type"`
	ProviderID  *uuid.UUID `json:"provider_id"`
	MonthlyCost float64    `json:"monthly_cost"`
	SetupCost   float64    `json:"setup_cost"`
}

// DIDAssign represents input for assigning a DID
type DIDAssign struct {
	AccountID         uuid.UUID        `json:"account_id" binding:"required"`
	SIPTrunkID        *uuid.UUID       `json:"sip_trunk_id"`
	DestinationType   DestinationType  `json:"destination_type" binding:"required"`
	DestinationValue  string           `json:"destination_value" binding:"required"`
	FailoverDestType  *DestinationType `json:"failover_destination_type"`
	FailoverDestValue string           `json:"failover_destination_value"`
}

// DIDFilter represents filters for querying DIDs
type DIDFilter struct {
	Number      *string    `json:"number"`
	CountryCode *string    `json:"country_code"`
	AreaCode    *string    `json:"area_code"`
	DIDType     *DIDType   `json:"did_type"`
	Status      *DIDStatus `json:"status"`
	AccountID   *uuid.UUID `json:"account_id"`
	ProviderID  *uuid.UUID `json:"provider_id"`
}
