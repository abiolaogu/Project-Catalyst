package repository

import (
	"context"
	"database/sql"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"

	"github.com/example/voice-switch-im/backend/internal/model"
)

// CDRImportRepository defines the interface for CDR import data access
type CDRImportRepository interface {
	// Import Job operations
	CreateImportJob(ctx context.Context, job *model.CDRImportJob) error
	GetImportJob(ctx context.Context, id uuid.UUID) (*model.CDRImportJob, error)
	ListImportJobs(ctx context.Context, page, limit int) ([]*model.CDRImportJob, int, error)
	UpdateImportJobStatus(ctx context.Context, id uuid.UUID, status string, errorMsg *string) error
	UpdateImportJobProgress(ctx context.Context, id uuid.UUID, processed, success, failed int) error
	UpdateImportJobTotalRows(ctx context.Context, id uuid.UUID, total int) error
	UpdateImportJobStartedAt(ctx context.Context, id uuid.UUID) error
	UpdateImportJobCompletedAt(ctx context.Context, id uuid.UUID) error

	// CDR Raw data operations
	InsertCDRBatch(ctx context.Context, cdrs []*model.CDRImportRaw) error
	GetCDRsByJobID(ctx context.Context, jobID uuid.UUID, page, limit int) ([]*model.CDRImportRaw, error)
	GetFailedCDRsByJobID(ctx context.Context, jobID uuid.UUID) ([]*model.CDRImportRaw, error)
}

// cdrImportRepository implements CDRImportRepository
type cdrImportRepository struct {
	db *sqlx.DB
}

// NewCDRImportRepository creates a new CDR import repository
func NewCDRImportRepository(db *sqlx.DB) CDRImportRepository {
	return &cdrImportRepository{db: db}
}

// CreateImportJob creates a new import job
func (r *cdrImportRepository) CreateImportJob(ctx context.Context, job *model.CDRImportJob) error {
	query := `
		INSERT INTO cdr_import_jobs (id, filename, file_size, file_hash, status, created_by, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	`
	_, err := r.db.ExecContext(ctx, query,
		job.ID, job.Filename, job.FileSize, job.FileHash, job.Status, job.CreatedBy, job.CreatedAt, job.UpdatedAt)
	return err
}

// GetImportJob retrieves an import job by ID
func (r *cdrImportRepository) GetImportJob(ctx context.Context, id uuid.UUID) (*model.CDRImportJob, error) {
	query := `SELECT * FROM cdr_import_jobs WHERE id = $1`
	var job model.CDRImportJob
	err := r.db.GetContext(ctx, &job, query, id)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return &job, err
}

// ListImportJobs lists import jobs with pagination
func (r *cdrImportRepository) ListImportJobs(ctx context.Context, page, limit int) ([]*model.CDRImportJob, int, error) {
	offset := (page - 1) * limit

	// Get total count
	var total int
	countQuery := `SELECT COUNT(*) FROM cdr_import_jobs`
	if err := r.db.GetContext(ctx, &total, countQuery); err != nil {
		return nil, 0, err
	}

	// Get jobs
	query := `
		SELECT * FROM cdr_import_jobs 
		ORDER BY created_at DESC 
		LIMIT $1 OFFSET $2
	`
	var jobs []*model.CDRImportJob
	if err := r.db.SelectContext(ctx, &jobs, query, limit, offset); err != nil {
		return nil, 0, err
	}

	return jobs, total, nil
}

// UpdateImportJobStatus updates the status of an import job
func (r *cdrImportRepository) UpdateImportJobStatus(ctx context.Context, id uuid.UUID, status string, errorMsg *string) error {
	query := `UPDATE cdr_import_jobs SET status = $1, error_message = $2, updated_at = NOW() WHERE id = $3`
	_, err := r.db.ExecContext(ctx, query, status, errorMsg, id)
	return err
}

// UpdateImportJobProgress updates the progress of an import job
func (r *cdrImportRepository) UpdateImportJobProgress(ctx context.Context, id uuid.UUID, processed, success, failed int) error {
	query := `
		UPDATE cdr_import_jobs 
		SET processed_rows = $1, success_rows = $2, failed_rows = $3, updated_at = NOW() 
		WHERE id = $4
	`
	_, err := r.db.ExecContext(ctx, query, processed, success, failed, id)
	return err
}

// UpdateImportJobTotalRows updates the total rows of an import job
func (r *cdrImportRepository) UpdateImportJobTotalRows(ctx context.Context, id uuid.UUID, total int) error {
	query := `UPDATE cdr_import_jobs SET total_rows = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, total, id)
	return err
}

// UpdateImportJobStartedAt updates the started_at timestamp
func (r *cdrImportRepository) UpdateImportJobStartedAt(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE cdr_import_jobs SET started_at = NOW(), updated_at = NOW() WHERE id = $1`
	_, err := r.db.ExecContext(ctx, query, id)
	return err
}

// UpdateImportJobCompletedAt updates the completed_at timestamp
func (r *cdrImportRepository) UpdateImportJobCompletedAt(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE cdr_import_jobs SET completed_at = NOW(), updated_at = NOW() WHERE id = $1`
	_, err := r.db.ExecContext(ctx, query, id)
	return err
}

// InsertCDRBatch inserts a batch of CDR records
func (r *cdrImportRepository) InsertCDRBatch(ctx context.Context, cdrs []*model.CDRImportRaw) error {
	if len(cdrs) == 0 {
		return nil
	}

	query := `
		INSERT INTO cdr_import_raw (
			import_job_id, row_number, external_id, customer_id, vendor_id,
			customer_acc_id, vendor_acc_id, orig_gw_id, term_gw_id,
			duration, dst_prefix_in, dst_prefix_out, src_prefix_in, src_prefix_out,
			time_start, time_connect, time_end, sign_term_port,
			lega_disconnect_code, lega_disconnect_reason, pop_id, legb_disconnect_code,
			pdd, pai_in, dst_network_name, customer_price, vendor_price, profit,
			success, lega_ss_status_id, legb_ss_status_id, status, error_message, created_at
		) VALUES (
			:import_job_id, :row_number, :external_id, :customer_id, :vendor_id,
			:customer_acc_id, :vendor_acc_id, :orig_gw_id, :term_gw_id,
			:duration, :dst_prefix_in, :dst_prefix_out, :src_prefix_in, :src_prefix_out,
			:time_start, :time_connect, :time_end, :sign_term_port,
			:lega_disconnect_code, :lega_disconnect_reason, :pop_id, :legb_disconnect_code,
			:pdd, :pai_in, :dst_network_name, :customer_price, :vendor_price, :profit,
			:success, :lega_ss_status_id, :legb_ss_status_id, :status, :error_message, :created_at
		)
	`

	_, err := r.db.NamedExecContext(ctx, query, cdrs)
	return err
}

// GetCDRsByJobID retrieves CDRs by job ID with pagination
func (r *cdrImportRepository) GetCDRsByJobID(ctx context.Context, jobID uuid.UUID, page, limit int) ([]*model.CDRImportRaw, error) {
	offset := (page - 1) * limit
	query := `
		SELECT * FROM cdr_import_raw 
		WHERE import_job_id = $1 
		ORDER BY row_number 
		LIMIT $2 OFFSET $3
	`
	var cdrs []*model.CDRImportRaw
	err := r.db.SelectContext(ctx, &cdrs, query, jobID, limit, offset)
	return cdrs, err
}

// GetFailedCDRsByJobID retrieves failed CDRs by job ID
func (r *cdrImportRepository) GetFailedCDRsByJobID(ctx context.Context, jobID uuid.UUID) ([]*model.CDRImportRaw, error) {
	query := `
		SELECT * FROM cdr_import_raw 
		WHERE import_job_id = $1 AND status = 'FAILED'
		ORDER BY row_number
	`
	var cdrs []*model.CDRImportRaw
	err := r.db.SelectContext(ctx, &cdrs, query, jobID)
	return cdrs, err
}
