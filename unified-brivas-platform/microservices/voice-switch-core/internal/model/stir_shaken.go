package model

import (
	"time"

	"github.com/google/uuid"
)

// STIRSHAKENCert represents a STIR/SHAKEN certificate
type STIRSHAKENCert struct {
	ID              uuid.UUID `json:"id" db:"id"`
	OrganizationID  uuid.UUID `json:"organizationId" db:"organization_id"`
	CertificateType string    `json:"certificateType" db:"certificate_type"` // A, B, C, D
	CertificatePEM  string    `json:"certificatePem" db:"certificate_pem"`
	PrivateKeyPEM   string    `json:"-" db:"private_key_pem"` // Never expose in JSON
	PublicKeyPEM    string    `json:"publicKeyPem" db:"public_key_pem"`
	SerialNumber    string    `json:"serialNumber" db:"serial_number"`
	Issuer          string    `json:"issuer" db:"issuer"`
	Subject         string    `json:"subject" db:"subject"`
	NotBefore       time.Time `json:"notBefore" db:"not_before"`
	NotAfter        time.Time `json:"notAfter" db:"not_after"`
	SPC             string    `json:"spc" db:"spc"` // Service Provider Code
	Enabled         bool      `json:"enabled" db:"enabled"`
	Status          string    `json:"status" db:"-"` // Virtual field for service compatibility
	CreatedAt       time.Time `json:"createdAt" db:"created_at"`
	UpdatedAt       time.Time `json:"updatedAt" db:"updated_at"`
}

// STIRSHAKENStatus represents the verification status
type STIRSHAKENStatus struct {
	ID          int       `json:"id" db:"id"`
	Code        string    `json:"code" db:"code"`
	Description string    `json:"description" db:"description"`
	CreatedAt   time.Time `json:"createdAt" db:"created_at"`
}
