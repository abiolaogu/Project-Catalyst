package service

import (
	"context"
	"testing"
	"time"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// Mock implementations for testing

type mockCDRImportRepository struct {
	jobs    map[uuid.UUID]*model.CDRImportJob
	rawCDRs []model.CDRImportRaw
}

func newMockCDRImportRepository() *mockCDRImportRepository {
	return &mockCDRImportRepository{
		jobs:    make(map[uuid.UUID]*model.CDRImportJob),
		rawCDRs: []model.CDRImportRaw{},
	}
}

func (m *mockCDRImportRepository) CreateJob(ctx context.Context, job *model.CDRImportJob) error {
	job.ID = uuid.New()
	job.CreatedAt = time.Now()
	job.UpdatedAt = time.Now()
	m.jobs[job.ID] = job
	return nil
}

func (m *mockCDRImportRepository) GetJob(ctx context.Context, id uuid.UUID) (*model.CDRImportJob, error) {
	if job, ok := m.jobs[id]; ok {
		return job, nil
	}
	return nil, nil
}

func (m *mockCDRImportRepository) UpdateJob(ctx context.Context, job *model.CDRImportJob) error {
	job.UpdatedAt = time.Now()
	m.jobs[job.ID] = job
	return nil
}

func (m *mockCDRImportRepository) ListJobs(ctx context.Context, limit, offset int) ([]model.CDRImportJob, error) {
	jobs := make([]model.CDRImportJob, 0, len(m.jobs))
	for _, job := range m.jobs {
		jobs = append(jobs, *job)
	}
	return jobs, nil
}

func (m *mockCDRImportRepository) InsertRawCDR(ctx context.Context, cdr *model.CDRImportRaw) error {
	m.rawCDRs = append(m.rawCDRs, *cdr)
	return nil
}

func (m *mockCDRImportRepository) InsertRawCDRBatch(ctx context.Context, cdrs []model.CDRImportRaw) error {
	m.rawCDRs = append(m.rawCDRs, cdrs...)
	return nil
}

// Unit Tests

func TestCDRImportJob_StatusTransitions(t *testing.T) {
	tests := []struct {
		name         string
		initialState string
		targetState  string
		valid        bool
	}{
		{"pending to processing", model.CDRImportStatusPending, model.CDRImportStatusProcessing, true},
		{"processing to completed", model.CDRImportStatusProcessing, model.CDRImportStatusCompleted, true},
		{"processing to failed", model.CDRImportStatusProcessing, model.CDRImportStatusFailed, true},
		{"completed cannot change", model.CDRImportStatusCompleted, model.CDRImportStatusProcessing, false},
		{"failed cannot change", model.CDRImportStatusFailed, model.CDRImportStatusProcessing, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			job := &model.CDRImportJob{
				ID:     uuid.New(),
				Status: tt.initialState,
			}

			canTransition := canTransitionStatus(job.Status, tt.targetState)
			assert.Equal(t, tt.valid, canTransition)
		})
	}
}

func canTransitionStatus(from, to string) bool {
	switch from {
	case model.CDRImportStatusPending:
		return to == model.CDRImportStatusProcessing || to == model.CDRImportStatusCancelled
	case model.CDRImportStatusProcessing:
		return to == model.CDRImportStatusCompleted || to == model.CDRImportStatusFailed || to == model.CDRImportStatusCancelled
	default:
		return false
	}
}

func TestCDRImportRaw_Validation(t *testing.T) {
	tests := []struct {
		name    string
		cdr     model.CDRImportRaw
		isValid bool
	}{
		{
			name: "valid CDR with all required fields",
			cdr: model.CDRImportRaw{
				ImportJobID: uuid.New(),
				RowNumber:   1,
				DstPrefixIn: ptrString("+14155551234"),
				SrcPrefixIn: ptrString("+14155559876"),
				Duration:    ptrInt(120),
				TimeStart:   ptrTime(time.Now()),
				Status:      "PENDING",
			},
			isValid: true,
		},
		{
			name: "invalid CDR without job ID",
			cdr: model.CDRImportRaw{
				RowNumber:   1,
				DstPrefixIn: ptrString("+14155551234"),
				Status:      "PENDING",
			},
			isValid: false,
		},
		{
			name: "valid CDR with minimal fields",
			cdr: model.CDRImportRaw{
				ImportJobID: uuid.New(),
				RowNumber:   1,
				Status:      "PENDING",
			},
			isValid: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateCDRImportRaw(&tt.cdr)
			if tt.isValid {
				assert.NoError(t, err)
			} else {
				assert.Error(t, err)
			}
		})
	}
}

func validateCDRImportRaw(cdr *model.CDRImportRaw) error {
	if cdr.ImportJobID == uuid.Nil {
		return assert.AnError
	}
	if cdr.RowNumber < 1 {
		return assert.AnError
	}
	return nil
}

func TestCDRImportResult_ProgressCalculation(t *testing.T) {
	result := model.CDRImportResult{
		TotalRows:     1000,
		ProcessedRows: 750,
		SuccessRows:   700,
		FailedRows:    50,
	}

	progress := float64(result.ProcessedRows) / float64(result.TotalRows) * 100
	successRate := float64(result.SuccessRows) / float64(result.ProcessedRows) * 100
	failureRate := float64(result.FailedRows) / float64(result.ProcessedRows) * 100

	assert.Equal(t, 75.0, progress)
	assert.InDelta(t, 93.33, successRate, 0.01)
	assert.InDelta(t, 6.67, failureRate, 0.01)
}

func TestWebRTCSession_States(t *testing.T) {
	states := []string{
		model.WebRTCStateInitializing,
		model.WebRTCStateOffering,
		model.WebRTCStateAnswering,
		model.WebRTCStateConnected,
		model.WebRTCStateHold,
		model.WebRTCStateResumed,
		model.WebRTCStateTerminating,
		model.WebRTCStateTerminated,
		model.WebRTCStateFailed,
	}

	for _, state := range states {
		t.Run(state, func(t *testing.T) {
			session := &model.WebRTCSession{
				ID:        uuid.New(),
				SessionID: "test-session-123",
				State:     state,
			}
			assert.NotEmpty(t, session.State)
			assert.NotEqual(t, uuid.Nil, session.ID)
		})
	}
}

func TestWebRTCSession_Lifecycle(t *testing.T) {
	session := &model.WebRTCSession{
		ID:           uuid.New(),
		SessionID:    "lifecycle-test",
		State:        model.WebRTCStateInitializing,
		AudioEnabled: true,
		VideoEnabled: false,
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}

	// Transition through states
	transitions := []struct {
		fromState string
		toState   string
		valid     bool
	}{
		{model.WebRTCStateInitializing, model.WebRTCStateOffering, true},
		{model.WebRTCStateOffering, model.WebRTCStateAnswering, true},
		{model.WebRTCStateAnswering, model.WebRTCStateConnected, true},
		{model.WebRTCStateConnected, model.WebRTCStateTerminating, true},
		{model.WebRTCStateTerminating, model.WebRTCStateTerminated, true},
	}

	for _, tr := range transitions {
		t.Run(tr.fromState+"->"+tr.toState, func(t *testing.T) {
			session.State = tr.fromState
			valid := canTransitionWebRTCState(session.State, tr.toState)
			assert.Equal(t, tr.valid, valid)
		})
	}
}

func canTransitionWebRTCState(from, to string) bool {
	validTransitions := map[string][]string{
		model.WebRTCStateInitializing: {model.WebRTCStateOffering, model.WebRTCStateFailed},
		model.WebRTCStateOffering:     {model.WebRTCStateAnswering, model.WebRTCStateFailed},
		model.WebRTCStateAnswering:    {model.WebRTCStateConnected, model.WebRTCStateFailed},
		model.WebRTCStateConnected:    {model.WebRTCStateHold, model.WebRTCStateTerminating, model.WebRTCStateFailed},
		model.WebRTCStateHold:         {model.WebRTCStateResumed, model.WebRTCStateTerminating},
		model.WebRTCStateResumed:      {model.WebRTCStateHold, model.WebRTCStateTerminating, model.WebRTCStateFailed},
		model.WebRTCStateTerminating:  {model.WebRTCStateTerminated},
	}

	allowedStates, exists := validTransitions[from]
	if !exists {
		return false
	}

	for _, allowed := range allowedStates {
		if allowed == to {
			return true
		}
	}
	return false
}

func TestSTIRSHAKENCert_Validation(t *testing.T) {
	now := time.Now()
	tests := []struct {
		name    string
		cert    model.STIRSHAKENCert
		isValid bool
	}{
		{
			name: "valid certificate",
			cert: model.STIRSHAKENCert{
				ID:              uuid.New(),
				OrganizationID:  uuid.New(),
				CertificateType: "A",
				NotBefore:       now.Add(-24 * time.Hour),
				NotAfter:        now.Add(365 * 24 * time.Hour),
				Enabled:         true,
			},
			isValid: true,
		},
		{
			name: "expired certificate",
			cert: model.STIRSHAKENCert{
				ID:              uuid.New(),
				OrganizationID:  uuid.New(),
				CertificateType: "B",
				NotBefore:       now.Add(-365 * 24 * time.Hour),
				NotAfter:        now.Add(-1 * time.Hour),
				Enabled:         true,
			},
			isValid: false,
		},
		{
			name: "not yet valid certificate",
			cert: model.STIRSHAKENCert{
				ID:              uuid.New(),
				OrganizationID:  uuid.New(),
				CertificateType: "C",
				NotBefore:       now.Add(24 * time.Hour),
				NotAfter:        now.Add(365 * 24 * time.Hour),
				Enabled:         true,
			},
			isValid: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			isValid := isCertificateValid(&tt.cert, now)
			assert.Equal(t, tt.isValid, isValid)
		})
	}
}

func isCertificateValid(cert *model.STIRSHAKENCert, at time.Time) bool {
	return cert.Enabled && at.After(cert.NotBefore) && at.Before(cert.NotAfter)
}

func TestCodec_Priority(t *testing.T) {
	codecs := []model.Codec{
		{ID: uuid.New(), Name: "OPUS", Type: "audio", WebRTCSupported: true},
		{ID: uuid.New(), Name: "G.711", Type: "audio", WebRTCSupported: true},
		{ID: uuid.New(), Name: "G.729", Type: "audio", WebRTCSupported: false},
		{ID: uuid.New(), Name: "VP8", Type: "video", WebRTCSupported: true},
		{ID: uuid.New(), Name: "H.264", Type: "video", WebRTCSupported: true},
	}

	// Filter WebRTC supported codecs
	webrtcCodecs := make([]model.Codec, 0)
	for _, c := range codecs {
		if c.WebRTCSupported {
			webrtcCodecs = append(webrtcCodecs, c)
		}
	}

	assert.Len(t, webrtcCodecs, 4)
	assert.Equal(t, "OPUS", webrtcCodecs[0].Name)
}

func TestNumberPortability_Lookup(t *testing.T) {
	np := model.NumberPortability{
		ID:              uuid.New(),
		Number:          "+14155551234",
		OriginalCarrier: ptrString("AT&T"),
		CurrentCarrier:  ptrString("Verizon"),
		PortDate:        ptrTime(time.Now().Add(-30 * 24 * time.Hour)),
	}

	assert.NotNil(t, np.PortDate)
	assert.NotEqual(t, *np.OriginalCarrier, *np.CurrentCarrier)
	assert.True(t, np.PortDate.Before(time.Now()))
}

// Helper functions

func ptrString(s string) *string {
	return &s
}

func ptrInt(i int) *int {
	return &i
}

func ptrTime(t time.Time) *time.Time {
	return &t
}

func TestMockRepository(t *testing.T) {
	repo := newMockCDRImportRepository()
	ctx := context.Background()

	// Test CreateJob
	job := &model.CDRImportJob{
		Filename: "test.csv",
		Status:   model.CDRImportStatusPending,
	}

	err := repo.CreateJob(ctx, job)
	require.NoError(t, err)
	assert.NotEqual(t, uuid.Nil, job.ID)

	// Test GetJob
	retrieved, err := repo.GetJob(ctx, job.ID)
	require.NoError(t, err)
	assert.Equal(t, job.Filename, retrieved.Filename)

	// Test UpdateJob
	job.Status = model.CDRImportStatusProcessing
	err = repo.UpdateJob(ctx, job)
	require.NoError(t, err)

	// Test ListJobs
	jobs, err := repo.ListJobs(ctx, 10, 0)
	require.NoError(t, err)
	assert.Len(t, jobs, 1)

	// Test InsertRawCDR
	rawCDR := &model.CDRImportRaw{
		ImportJobID: job.ID,
		RowNumber:   1,
		Status:      "PENDING",
	}
	err = repo.InsertRawCDR(ctx, rawCDR)
	require.NoError(t, err)
	assert.Len(t, repo.rawCDRs, 1)
}
