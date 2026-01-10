package service

import (
	"context"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"
	"fmt"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/repository"
)

// STIRSHAKENService defines the interface for STIR/SHAKEN operations
type STIRSHAKENService interface {
	// Identity creation
	CreateIdentity(ctx context.Context, req *CreateIdentityRequest) (string, error)

	// Identity verification
	VerifyIdentity(ctx context.Context, identity string) (*VerificationResult, error)

	// Certificate management
	GetCertificate(ctx context.Context, certID string) (*model.STIRSHAKENCert, error)
	ImportCertificate(ctx context.Context, cert *model.STIRSHAKENCert) error
	ListCertificates(ctx context.Context) ([]*model.STIRSHAKENCert, error)

	// Status lookup
	GetStatusByID(ctx context.Context, statusID int) (*model.STIRSHAKENStatus, error)
	GetStatusByCode(ctx context.Context, code string) (*model.STIRSHAKENStatus, error)
}

// CreateIdentityRequest for creating a STIR/SHAKEN identity header
type CreateIdentityRequest struct {
	OriginationID     string `json:"originationId"`
	DestinationNumber string `json:"destinationNumber"`
	AttestationLevel  string `json:"attestationLevel"` // A, B, or C
	CallerID          string `json:"callerId"`
	CertificateID     string `json:"certificateId"`
}

// VerificationResult contains the result of identity verification
type VerificationResult struct {
	Verified         bool                  `json:"verified"`
	StatusID         int                   `json:"statusId"`
	StatusCode       string                `json:"statusCode"`
	AttestationLevel string                `json:"attestationLevel,omitempty"`
	OriginatingID    string                `json:"originatingId,omitempty"`
	DestinationTN    string                `json:"destinationTn,omitempty"`
	CallerID         string                `json:"callerId,omitempty"`
	IssuedAt         *time.Time            `json:"issuedAt,omitempty"`
	ExpiresAt        *time.Time            `json:"expiresAt,omitempty"`
	Error            string                `json:"error,omitempty"`
	Certificate      *model.STIRSHAKENCert `json:"certificate,omitempty"`
}

// PASSporTHeader is the JWT header for PASSporT
type PASSporTHeader struct {
	Alg string `json:"alg"` // ES256
	Ppt string `json:"ppt"` // shaken
	Typ string `json:"typ"` // passport
	X5u string `json:"x5u"` // Certificate URL
}

// PASSporTPayload is the JWT payload for PASSporT
type PASSporTPayload struct {
	Attest string `json:"attest"` // A, B, C
	Dest   struct {
		TN []string `json:"tn"`
	} `json:"dest"`
	IAT  int64 `json:"iat"`
	Orig struct {
		TN string `json:"tn"`
	} `json:"orig"`
	OrigID string `json:"origid"`
}

// stirShakenService implements STIRSHAKENService
type stirShakenService struct {
	repo          repository.STIRSHAKENRepository
	signingCertID string
	tokenExpiry   time.Duration
	maxAgeSeconds int64
}

// STIRSHAKENConfig holds configuration for the service
type STIRSHAKENConfig struct {
	Repo          repository.STIRSHAKENRepository
	SigningCertID string        // Default certificate ID for signing
	TokenExpiry   time.Duration // Identity token expiry (default 60s)
	MaxAgeSeconds int64         // Max age for verification (default 60s)
}

// NewSTIRSHAKENService creates a new STIR/SHAKEN service
func NewSTIRSHAKENService(cfg STIRSHAKENConfig) STIRSHAKENService {
	tokenExpiry := cfg.TokenExpiry
	if tokenExpiry == 0 {
		tokenExpiry = 60 * time.Second
	}
	maxAge := cfg.MaxAgeSeconds
	if maxAge == 0 {
		maxAge = 60
	}

	return &stirShakenService{
		repo:          cfg.Repo,
		signingCertID: cfg.SigningCertID,
		tokenExpiry:   tokenExpiry,
		maxAgeSeconds: maxAge,
	}
}

// CreateIdentity creates a STIR/SHAKEN Identity header
func (s *stirShakenService) CreateIdentity(ctx context.Context, req *CreateIdentityRequest) (string, error) {
	// Get signing certificate
	certIDStr := req.CertificateID
	if certIDStr == "" {
		certIDStr = s.signingCertID
	}

	certID, err := uuid.Parse(certIDStr)
	if err != nil {
		return "", fmt.Errorf("invalid certificate ID: %w", err)
	}

	cert, err := s.repo.GetCertificateByID(ctx, certID)
	if err != nil {
		return "", fmt.Errorf("failed to get signing certificate: %w", err)
	}

	if cert == nil {
		return "", fmt.Errorf("signing certificate not found: %s", certID)
	}

	if !cert.Enabled {
		return "", fmt.Errorf("certificate is not active")
	}

	if cert.PrivateKeyPEM == "" {
		return "", fmt.Errorf("certificate has no private key")
	}

	// Validate attestation level
	attestation := strings.ToUpper(req.AttestationLevel)
	if attestation != "A" && attestation != "B" && attestation != "C" {
		return "", fmt.Errorf("invalid attestation level: %s (must be A, B, or C)", attestation)
	}

	// Parse private key
	block, _ := pem.Decode([]byte(cert.PrivateKeyPEM))
	if block == nil {
		return "", fmt.Errorf("failed to parse private key PEM")
	}

	privateKey, err := x509.ParseECPrivateKey(block.Bytes)
	if err != nil {
		return "", fmt.Errorf("failed to parse EC private key: %w", err)
	}

	// Create PASSporT
	now := time.Now()
	origID := req.OriginationID
	if origID == "" {
		origID = uuid.New().String()
	}

	claims := jwt.MapClaims{
		"attest": attestation,
		"dest": map[string]interface{}{
			"tn": []string{req.DestinationNumber},
		},
		"iat": now.Unix(),
		"orig": map[string]interface{}{
			"tn": req.CallerID,
		},
		"origid": origID,
	}

	token := jwt.NewWithClaims(jwt.SigningMethodES256, claims)
	token.Header["ppt"] = "shaken"
	token.Header["typ"] = "passport"
	token.Header["x5u"] = fmt.Sprintf("https://cert.stir.example.com/%s", cert.ID.String())

	// Sign the token
	signedToken, err := token.SignedString(privateKey)
	if err != nil {
		return "", fmt.Errorf("failed to sign token: %w", err)
	}

	// Format as SIP Identity header
	identity := fmt.Sprintf("%s;info=<%s>;alg=ES256;ppt=shaken",
		signedToken,
		token.Header["x5u"])

	return identity, nil
}

// VerifyIdentity verifies a STIR/SHAKEN Identity header
func (s *stirShakenService) VerifyIdentity(ctx context.Context, identity string) (*VerificationResult, error) {
	result := &VerificationResult{
		Verified:   false,
		StatusID:   0,
		StatusCode: "NOT_PRESENT",
	}

	if identity == "" {
		return result, nil
	}

	// Parse Identity header
	parts := strings.Split(identity, ";")
	if len(parts) == 0 {
		result.StatusID = 4
		result.StatusCode = "INVALID_SIGNATURE"
		result.Error = "empty identity header"
		return result, nil
	}

	tokenStr := parts[0]

	// Parse the token without verification first to get claims
	token, _, err := new(jwt.Parser).ParseUnverified(tokenStr, jwt.MapClaims{})
	if err != nil {
		result.StatusID = 4
		result.StatusCode = "INVALID_SIGNATURE"
		result.Error = fmt.Sprintf("failed to parse token: %v", err)
		return result, nil
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		result.StatusID = 4
		result.StatusCode = "INVALID_SIGNATURE"
		result.Error = "invalid claims format"
		return result, nil
	}

	// Extract x5u from header to get certificate
	x5u, _ := token.Header["x5u"].(string)

	// Check token age
	iat, ok := claims["iat"].(float64)
	if !ok {
		result.StatusID = 4
		result.StatusCode = "INVALID_SIGNATURE"
		result.Error = "missing iat claim"
		return result, nil
	}

	issuedAt := time.Unix(int64(iat), 0)
	result.IssuedAt = &issuedAt

	age := time.Since(issuedAt).Seconds()
	if age > float64(s.maxAgeSeconds) {
		result.StatusID = 6
		result.StatusCode = "STALE"
		result.Error = fmt.Sprintf("identity too old: %.0fs (max %ds)", age, s.maxAgeSeconds)
		return result, nil
	}

	// Extract attestation
	if attest, ok := claims["attest"].(string); ok {
		result.AttestationLevel = attest
	}

	// Extract origination ID
	if origid, ok := claims["origid"].(string); ok {
		result.OriginatingID = origid
	}

	// Extract caller ID
	if orig, ok := claims["orig"].(map[string]interface{}); ok {
		if tn, ok := orig["tn"].(string); ok {
			result.CallerID = tn
		}
	}

	// Extract destination
	if dest, ok := claims["dest"].(map[string]interface{}); ok {
		if tns, ok := dest["tn"].([]interface{}); ok && len(tns) > 0 {
			if tn, ok := tns[0].(string); ok {
				result.DestinationTN = tn
			}
		}
	}

	// Try to verify signature using certificate
	certIDStr := s.extractCertIDFromX5U(x5u)
	if certIDStr != "" {
		certID, err := uuid.Parse(certIDStr)
		if err == nil {
			cert, err := s.repo.GetCertificateByID(ctx, certID)
			if err != nil || cert == nil {
				result.StatusID = 7
				result.StatusCode = "NO_CERT"
				result.Error = "certificate not found"
				return result, nil
			}

			if !cert.Enabled {
				result.StatusID = 5
				result.StatusCode = "INVALID_CERT"
				result.Error = fmt.Sprintf("certificate not active")
				return result, nil
			}

			// Parse public key and verify
			if cert.PublicKeyPEM != "" {
				block, _ := pem.Decode([]byte(cert.PublicKeyPEM))
				if block != nil {
					pubKey, err := x509.ParsePKIXPublicKey(block.Bytes)
					if err == nil {
						// Re-parse and verify token
						_, err = jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
							return pubKey, nil
						})

						if err != nil {
							result.StatusID = 4
							result.StatusCode = "INVALID_SIGNATURE"
							result.Error = fmt.Sprintf("signature verification failed: %v", err)
							return result, nil
						}
					}
				}
			}

			result.Certificate = cert
		}
	}

	// Set success status based on attestation
	result.Verified = true
	switch result.AttestationLevel {
	case "A":
		result.StatusID = 1
		result.StatusCode = "VERIFIED_A"
	case "B":
		result.StatusID = 2
		result.StatusCode = "VERIFIED_B"
	case "C":
		result.StatusID = 3
		result.StatusCode = "VERIFIED_C"
	default:
		result.StatusID = 1
		result.StatusCode = "VERIFIED_A"
	}

	return result, nil
}

// GetCertificate retrieves a certificate by ID
func (s *stirShakenService) GetCertificate(ctx context.Context, certID string) (*model.STIRSHAKENCert, error) {
	id, err := uuid.Parse(certID)
	if err != nil {
		return nil, fmt.Errorf("invalid certificate ID: %w", err)
	}
	return s.repo.GetCertificateByID(ctx, id)
}

// ImportCertificate imports a new certificate
func (s *stirShakenService) ImportCertificate(ctx context.Context, cert *model.STIRSHAKENCert) error {
	return s.repo.CreateCertificate(ctx, cert)
}

// ListCertificates lists all certificates
func (s *stirShakenService) ListCertificates(ctx context.Context) ([]*model.STIRSHAKENCert, error) {
	// Use default limit of 100
	certs, err := s.repo.ListCertificates(ctx, 100, 0)
	if err != nil {
		return nil, err
	}

	// Convert []model to []*model
	result := make([]*model.STIRSHAKENCert, len(certs))
	for i := range certs {
		result[i] = &certs[i]
	}
	return result, nil
}

// GetStatusByID retrieves a status by ID
func (s *stirShakenService) GetStatusByID(ctx context.Context, statusID int) (*model.STIRSHAKENStatus, error) {
	return s.repo.GetStatusByID(ctx, statusID)
}

// GetStatusByCode retrieves a status by code
func (s *stirShakenService) GetStatusByCode(ctx context.Context, code string) (*model.STIRSHAKENStatus, error) {
	return s.repo.GetStatusByCode(ctx, code)
}

// Helper to extract cert ID from x5u URL
func (s *stirShakenService) extractCertIDFromX5U(x5u string) string {
	if x5u == "" {
		return ""
	}

	// Extract certificate ID from URL path
	parts := strings.Split(x5u, "/")
	if len(parts) > 0 {
		return parts[len(parts)-1]
	}
	return ""
}

// Helper to decode base64url without padding
func decodeBase64URL(s string) ([]byte, error) {
	// Add padding if needed
	switch len(s) % 4 {
	case 2:
		s += "=="
	case 3:
		s += "="
	}
	return base64.URLEncoding.DecodeString(s)
}
