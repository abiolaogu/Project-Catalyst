package service

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"
	"github.com/xuri/excelize/v2"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/repository"
)

// CDRImportService defines the interface for CDR import operations
type CDRImportService interface {
	// ImportFromExcel imports CDRs from an Excel file
	ImportFromExcel(ctx context.Context, filePath string, createdBy *uuid.UUID) (*model.CDRImportResult, error)

	// ImportBatch imports a batch of CDR records
	ImportBatch(ctx context.Context, jobID uuid.UUID, cdrs []*model.CDRImportRaw) error

	// GetImportStatus returns the status of an import job
	GetImportStatus(ctx context.Context, jobID uuid.UUID) (*model.CDRImportJob, error)

	// GetImportJobs returns a list of import jobs with pagination
	GetImportJobs(ctx context.Context, page, limit int) ([]*model.CDRImportJob, int, error)

	// CancelImport cancels a running import job
	CancelImport(ctx context.Context, jobID uuid.UUID) error

	// ValidateCDR validates a CDR record and returns any errors
	ValidateCDR(cdr *model.CDRImportRaw) []model.CDRImportError
}

// cdrImportService implements CDRImportService
type cdrImportService struct {
	repo       repository.CDRImportRepository
	batchSize  int
	workerPool int
	mu         sync.RWMutex
	cancelled  map[uuid.UUID]bool
}

// CDRImportConfig holds configuration for CDR import service
type CDRImportConfig struct {
	Repo       repository.CDRImportRepository
	BatchSize  int
	WorkerPool int
}

// NewCDRImportService creates a new CDR import service
func NewCDRImportService(cfg CDRImportConfig) CDRImportService {
	batchSize := cfg.BatchSize
	if batchSize <= 0 {
		batchSize = 1000
	}
	workerPool := cfg.WorkerPool
	if workerPool <= 0 {
		workerPool = 4
	}

	return &cdrImportService{
		repo:       cfg.Repo,
		batchSize:  batchSize,
		workerPool: workerPool,
		cancelled:  make(map[uuid.UUID]bool),
	}
}

// ImportFromExcel imports CDRs from an Excel file
func (s *cdrImportService) ImportFromExcel(ctx context.Context, filePath string, createdBy *uuid.UUID) (*model.CDRImportResult, error) {
	// Open the file
	file, err := os.Open(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open file: %w", err)
	}
	defer file.Close()

	// Get file info
	fileInfo, err := file.Stat()
	if err != nil {
		return nil, fmt.Errorf("failed to stat file: %w", err)
	}

	// Calculate file hash
	hash := sha256.New()
	if _, err := io.Copy(hash, file); err != nil {
		return nil, fmt.Errorf("failed to hash file: %w", err)
	}
	fileHash := hex.EncodeToString(hash.Sum(nil))

	// Reset file reader
	file.Seek(0, 0)

	// Create import job
	job := &model.CDRImportJob{
		ID:        uuid.New(),
		Filename:  filePath,
		FileSize:  fileInfo.Size(),
		FileHash:  fileHash,
		Status:    model.CDRImportStatusPending,
		CreatedBy: createdBy,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	if err := s.repo.CreateImportJob(ctx, job); err != nil {
		return nil, fmt.Errorf("failed to create import job: %w", err)
	}

	// Start processing in a goroutine
	go s.processExcelFile(context.Background(), job.ID, filePath)

	return &model.CDRImportResult{
		JobID:  job.ID,
		Status: job.Status,
	}, nil
}

// processExcelFile processes an Excel file asynchronously
func (s *cdrImportService) processExcelFile(ctx context.Context, jobID uuid.UUID, filePath string) {
	startTime := time.Now()

	// Update job status to processing
	if err := s.repo.UpdateImportJobStatus(ctx, jobID, model.CDRImportStatusProcessing, nil); err != nil {
		s.failJob(ctx, jobID, fmt.Errorf("failed to update job status: %w", err))
		return
	}
	s.repo.UpdateImportJobStartedAt(ctx, jobID)

	// Open Excel file
	f, err := excelize.OpenFile(filePath)
	if err != nil {
		s.failJob(ctx, jobID, fmt.Errorf("failed to open excel file: %w", err))
		return
	}
	defer f.Close()

	// Get first sheet name
	sheetName := f.GetSheetName(0)
	if sheetName == "" {
		s.failJob(ctx, jobID, fmt.Errorf("no sheets found in file"))
		return
	}

	// Get all rows
	rows, err := f.GetRows(sheetName)
	if err != nil {
		s.failJob(ctx, jobID, fmt.Errorf("failed to get rows: %w", err))
		return
	}

	if len(rows) < 2 {
		s.failJob(ctx, jobID, fmt.Errorf("file has no data rows"))
		return
	}

	// Parse header row
	headers := rows[0]
	columnMap := s.mapColumns(headers)

	// Update total rows (excluding header)
	totalRows := len(rows) - 1
	s.repo.UpdateImportJobTotalRows(ctx, jobID, totalRows)

	// Process rows in batches
	var batch []*model.CDRImportRaw
	var processedRows, successRows, failedRows int

	for i := 1; i < len(rows); i++ {
		// Check if cancelled
		s.mu.RLock()
		cancelled := s.cancelled[jobID]
		s.mu.RUnlock()
		if cancelled {
			s.repo.UpdateImportJobStatus(ctx, jobID, model.CDRImportStatusCancelled, nil)
			return
		}

		row := rows[i]
		cdr := s.parseRow(jobID, i, row, columnMap)

		// Validate CDR
		errors := s.ValidateCDR(cdr)
		if len(errors) > 0 {
			cdr.Status = "FAILED"
			errMsg := errors[0].Error
			cdr.ErrorMessage = &errMsg
			failedRows++
		} else {
			cdr.Status = "PENDING"
			successRows++
		}

		batch = append(batch, cdr)

		// Process batch
		if len(batch) >= s.batchSize {
			if err := s.repo.InsertCDRBatch(ctx, batch); err != nil {
				// Log error but continue
				fmt.Printf("Error inserting batch: %v\n", err)
			}
			processedRows += len(batch)
			s.repo.UpdateImportJobProgress(ctx, jobID, processedRows, successRows, failedRows)
			batch = nil
		}
	}

	// Process remaining batch
	if len(batch) > 0 {
		if err := s.repo.InsertCDRBatch(ctx, batch); err != nil {
			fmt.Printf("Error inserting final batch: %v\n", err)
		}
		processedRows += len(batch)
	}

	// Update final status
	s.repo.UpdateImportJobProgress(ctx, jobID, processedRows, successRows, failedRows)
	s.repo.UpdateImportJobStatus(ctx, jobID, model.CDRImportStatusCompleted, nil)
	s.repo.UpdateImportJobCompletedAt(ctx, jobID)

	duration := time.Since(startTime)
	fmt.Printf("CDR Import completed: %d rows in %v\n", processedRows, duration)
}

// mapColumns creates a mapping from column names to indices
func (s *cdrImportService) mapColumns(headers []string) map[string]int {
	columnMap := make(map[string]int)
	for i, header := range headers {
		// Normalize header name
		normalized := strings.ToLower(strings.TrimSpace(header))
		normalized = strings.ReplaceAll(normalized, " ", "_")
		columnMap[normalized] = i
	}
	return columnMap
}

// parseRow parses a row into a CDRImportRaw record
func (s *cdrImportService) parseRow(jobID uuid.UUID, rowNum int, row []string, columnMap map[string]int) *model.CDRImportRaw {
	cdr := &model.CDRImportRaw{
		ImportJobID: jobID,
		RowNumber:   rowNum,
		CreatedAt:   time.Now(),
	}

	// Helper functions
	getStr := func(key string) *string {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			val := row[idx]
			return &val
		}
		return nil
	}

	getInt := func(key string) *int {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			if v, err := strconv.Atoi(row[idx]); err == nil {
				return &v
			}
		}
		return nil
	}

	getInt64 := func(key string) *int64 {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			if v, err := strconv.ParseInt(row[idx], 10, 64); err == nil {
				return &v
			}
		}
		return nil
	}

	getFloat := func(key string) *float64 {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			if v, err := strconv.ParseFloat(row[idx], 64); err == nil {
				return &v
			}
		}
		return nil
	}

	getBool := func(key string) *bool {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			val := strings.ToLower(row[idx])
			result := val == "true" || val == "1" || val == "yes" || val == "t"
			return &result
		}
		return nil
	}

	parseTime := func(key string) *time.Time {
		if idx, ok := columnMap[key]; ok && idx < len(row) && row[idx] != "" {
			// Try multiple time formats
			formats := []string{
				"2006-01-02 15:04:05",
				"2006-01-02T15:04:05Z",
				"2006-01-02T15:04:05",
				"01/02/2006 15:04:05",
				time.RFC3339,
			}
			for _, format := range formats {
				if t, err := time.Parse(format, row[idx]); err == nil {
					return &t
				}
			}
		}
		return nil
	}

	// Map fields - supports both full CDR format (67 cols) and simplified (18 cols)
	cdr.ExternalID = getInt64("id")
	cdr.CustomerID = getInt("customer")
	if cdr.CustomerID == nil {
		cdr.CustomerID = getInt("customer_id")
	}
	cdr.VendorID = getInt("vendor")
	if cdr.VendorID == nil {
		cdr.VendorID = getInt("vendor_id")
	}
	cdr.CustomerAccID = getInt("customer_acc_id")
	cdr.VendorAccID = getInt("vendor_acc_id")
	cdr.OrigGwID = getInt("orig_gw_id")
	cdr.TermGwID = getInt("term_gw")
	if cdr.TermGwID == nil {
		cdr.TermGwID = getInt("term_gw_id")
	}
	cdr.Duration = getInt("duration")
	cdr.DstPrefixIn = getStr("dst_prefix_in")
	cdr.DstPrefixOut = getStr("dst_prefix_out")
	cdr.SrcPrefixIn = getStr("src_prefix_in")
	cdr.SrcPrefixOut = getStr("src_prefix_out")
	cdr.TimeStart = parseTime("time_start")
	cdr.TimeConnect = parseTime("time_connect")
	cdr.TimeEnd = parseTime("time_end")
	cdr.SignTermPort = getInt("sign_term_port")
	cdr.LegaDisconnectCode = getInt("lega_disconnect_code")
	cdr.LegaDisconnectReason = getStr("lega_disconnect_reason")
	cdr.PopID = getInt("pop")
	if cdr.PopID == nil {
		cdr.PopID = getInt("pop_id")
	}
	cdr.LegbDisconnectCode = getInt("legb_disconnect_code")
	cdr.Pdd = getInt("pdd")
	cdr.PaiIn = getStr("pai_in")
	cdr.DstNetworkName = getStr("dst_network_name")
	cdr.CustomerPrice = getFloat("customer_price")
	cdr.VendorPrice = getFloat("vendor_price")
	cdr.Profit = getFloat("profit")
	cdr.Success = getBool("success")
	cdr.LegaSSStatusID = getInt("lega_ss_status_id")
	cdr.LegbSSStatusID = getInt("legb_ss_status_id")

	return cdr
}

// ValidateCDR validates a CDR record
func (s *cdrImportService) ValidateCDR(cdr *model.CDRImportRaw) []model.CDRImportError {
	var errors []model.CDRImportError

	// Required fields
	if cdr.TimeStart == nil {
		errors = append(errors, model.CDRImportError{
			RowNumber: cdr.RowNumber,
			Field:     "time_start",
			Error:     "time_start is required",
		})
	}

	// Duration validation
	if cdr.Duration != nil && *cdr.Duration < 0 {
		errors = append(errors, model.CDRImportError{
			RowNumber: cdr.RowNumber,
			Field:     "duration",
			Error:     "duration cannot be negative",
		})
	}

	// Price validation
	if cdr.CustomerPrice != nil && *cdr.CustomerPrice < 0 {
		errors = append(errors, model.CDRImportError{
			RowNumber: cdr.RowNumber,
			Field:     "customer_price",
			Error:     "customer_price cannot be negative",
		})
	}

	return errors
}

// ImportBatch imports a batch of CDR records
func (s *cdrImportService) ImportBatch(ctx context.Context, jobID uuid.UUID, cdrs []*model.CDRImportRaw) error {
	return s.repo.InsertCDRBatch(ctx, cdrs)
}

// GetImportStatus returns the status of an import job
func (s *cdrImportService) GetImportStatus(ctx context.Context, jobID uuid.UUID) (*model.CDRImportJob, error) {
	return s.repo.GetImportJob(ctx, jobID)
}

// GetImportJobs returns a list of import jobs
func (s *cdrImportService) GetImportJobs(ctx context.Context, page, limit int) ([]*model.CDRImportJob, int, error) {
	return s.repo.ListImportJobs(ctx, page, limit)
}

// CancelImport cancels a running import job
func (s *cdrImportService) CancelImport(ctx context.Context, jobID uuid.UUID) error {
	s.mu.Lock()
	s.cancelled[jobID] = true
	s.mu.Unlock()
	return nil
}

// failJob marks a job as failed
func (s *cdrImportService) failJob(ctx context.Context, jobID uuid.UUID, err error) {
	errMsg := err.Error()
	s.repo.UpdateImportJobStatus(ctx, jobID, model.CDRImportStatusFailed, &errMsg)
}
