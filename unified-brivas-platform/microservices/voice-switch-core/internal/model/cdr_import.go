package model

import (
	"time"

	"github.com/google/uuid"
)

// CDRImportJob represents a bulk CDR import job
type CDRImportJob struct {
	ID            uuid.UUID  `json:"id" db:"id"`
	Filename      string     `json:"filename" db:"filename"`
	FileSize      int64      `json:"fileSize" db:"file_size"`
	FileHash      string     `json:"fileHash" db:"file_hash"`
	TotalRows     int        `json:"totalRows" db:"total_rows"`
	ProcessedRows int        `json:"processedRows" db:"processed_rows"`
	SuccessRows   int        `json:"successRows" db:"success_rows"`
	FailedRows    int        `json:"failedRows" db:"failed_rows"`
	Status        string     `json:"status" db:"status"`
	StartedAt     *time.Time `json:"startedAt" db:"started_at"`
	CompletedAt   *time.Time `json:"completedAt" db:"completed_at"`
	ErrorMessage  *string    `json:"errorMessage" db:"error_message"`
	CreatedBy     *uuid.UUID `json:"createdBy" db:"created_by"`
	CreatedAt     time.Time  `json:"createdAt" db:"created_at"`
	UpdatedAt     time.Time  `json:"updatedAt" db:"updated_at"`
}

// CDRImportJobStatus constants
const (
	CDRImportStatusPending    = "PENDING"
	CDRImportStatusProcessing = "PROCESSING"
	CDRImportStatusCompleted  = "COMPLETED"
	CDRImportStatusFailed     = "FAILED"
	CDRImportStatusCancelled  = "CANCELLED"
)

// CDRImportRaw represents a raw CDR record from import
type CDRImportRaw struct {
	ID                   int64      `json:"id" db:"id"`
	ImportJobID          uuid.UUID  `json:"importJobId" db:"import_job_id"`
	RowNumber            int        `json:"rowNumber" db:"row_number"`
	ExternalID           *int64     `json:"externalId" db:"external_id"`
	CustomerID           *int       `json:"customerId" db:"customer_id"`
	VendorID             *int       `json:"vendorId" db:"vendor_id"`
	CustomerAccID        *int       `json:"customerAccId" db:"customer_acc_id"`
	VendorAccID          *int       `json:"vendorAccId" db:"vendor_acc_id"`
	OrigGwID             *int       `json:"origGwId" db:"orig_gw_id"`
	TermGwID             *int       `json:"termGwId" db:"term_gw_id"`
	Duration             *int       `json:"duration" db:"duration"`
	DstPrefixIn          *string    `json:"dstPrefixIn" db:"dst_prefix_in"`
	DstPrefixOut         *string    `json:"dstPrefixOut" db:"dst_prefix_out"`
	SrcPrefixIn          *string    `json:"srcPrefixIn" db:"src_prefix_in"`
	SrcPrefixOut         *string    `json:"srcPrefixOut" db:"src_prefix_out"`
	TimeStart            *time.Time `json:"timeStart" db:"time_start"`
	TimeConnect          *time.Time `json:"timeConnect" db:"time_connect"`
	TimeEnd              *time.Time `json:"timeEnd" db:"time_end"`
	SignTermPort         *int       `json:"signTermPort" db:"sign_term_port"`
	LegaDisconnectCode   *int       `json:"legaDisconnectCode" db:"lega_disconnect_code"`
	LegaDisconnectReason *string    `json:"legaDisconnectReason" db:"lega_disconnect_reason"`
	PopID                *int       `json:"popId" db:"pop_id"`
	LegbDisconnectCode   *int       `json:"legbDisconnectCode" db:"legb_disconnect_code"`
	Pdd                  *int       `json:"pdd" db:"pdd"`
	PaiIn                *string    `json:"paiIn" db:"pai_in"`
	DstNetworkName       *string    `json:"dstNetworkName" db:"dst_network_name"`
	CustomerPrice        *float64   `json:"customerPrice" db:"customer_price"`
	VendorPrice          *float64   `json:"vendorPrice" db:"vendor_price"`
	Profit               *float64   `json:"profit" db:"profit"`
	Success              *bool      `json:"success" db:"success"`
	LegaSSStatusID       *int       `json:"legaSsStatusId" db:"lega_ss_status_id"`
	LegbSSStatusID       *int       `json:"legbSsStatusId" db:"legb_ss_status_id"`
	Status               string     `json:"status" db:"status"`
	ErrorMessage         *string    `json:"errorMessage" db:"error_message"`
	ProcessedAt          *time.Time `json:"processedAt" db:"processed_at"`
	CreatedAt            time.Time  `json:"createdAt" db:"created_at"`
}

// CDRImportRequest represents a request to import CDRs
type CDRImportRequest struct {
	Filename   string     `json:"filename"`
	FileFormat string     `json:"fileFormat"` // XLSX, CSV
	CreatedBy  *uuid.UUID `json:"createdBy"`
}

// CDRImportResult represents the result of a CDR import
type CDRImportResult struct {
	JobID         uuid.UUID        `json:"jobId"`
	Status        string           `json:"status"`
	TotalRows     int              `json:"totalRows"`
	ProcessedRows int              `json:"processedRows"`
	SuccessRows   int              `json:"successRows"`
	FailedRows    int              `json:"failedRows"`
	Errors        []CDRImportError `json:"errors,omitempty"`
	StartedAt     *time.Time       `json:"startedAt"`
	CompletedAt   *time.Time       `json:"completedAt"`
	Duration      string           `json:"duration,omitempty"`
}

// CDRImportError represents an error during CDR import
type CDRImportError struct {
	RowNumber int    `json:"rowNumber"`
	Field     string `json:"field,omitempty"`
	Error     string `json:"error"`
}

// NumberPortability represents number portability lookup
type NumberPortability struct {
	ID                uuid.UUID  `json:"id" db:"id"`
	Number            string     `json:"number" db:"number"`
	PortedFromCarrier *string    `json:"portedFromCarrier" db:"ported_from_carrier"`
	PortedToCarrier   *string    `json:"portedToCarrier" db:"ported_to_carrier"`
	OriginalCarrier   *string    `json:"originalCarrier" db:"original_carrier"`
	CurrentCarrier    *string    `json:"currentCarrier" db:"current_carrier"`
	PortDate          *time.Time `json:"portDate" db:"port_date"`
	CountryCode       *string    `json:"countryCode" db:"country_code"`
	LastLookupAt      *time.Time `json:"lastLookupAt" db:"last_lookup_at"`
	CreatedAt         time.Time  `json:"createdAt" db:"created_at"`
	UpdatedAt         time.Time  `json:"updatedAt" db:"updated_at"`
}
