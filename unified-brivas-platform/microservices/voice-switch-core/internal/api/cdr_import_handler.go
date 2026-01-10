package api

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/service"
)

// RegisterCDRImportRoutes registers CDR import API routes
func RegisterCDRImportRoutes(rg *gin.RouterGroup, cdrImportService service.CDRImportService, logger *zap.Logger) {
	cdr := rg.Group("/cdr")
	{
		// Import operations
		cdr.POST("/import", uploadCDRFile(cdrImportService, logger))
		cdr.GET("/import/jobs", listImportJobs(cdrImportService, logger))
		cdr.GET("/import/jobs/:jobId", getImportJobStatus(cdrImportService, logger))
		cdr.POST("/import/jobs/:jobId/cancel", cancelImportJob(cdrImportService, logger))
	}
}

// uploadCDRFile handles CDR file upload and starts import
func uploadCDRFile(svc service.CDRImportService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		file, header, err := c.Request.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "no file uploaded"})
			return
		}
		defer file.Close()

		// Validate file extension
		ext := filepath.Ext(header.Filename)
		if ext != ".xlsx" && ext != ".xls" && ext != ".csv" {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "invalid file format. Supported: .xlsx, .xls, .csv",
			})
			return
		}

		// Create temp directory for uploads
		uploadDir := "/tmp/cdr-imports"
		if err := os.MkdirAll(uploadDir, 0755); err != nil {
			logger.Error("failed to create upload directory", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "upload failed"})
			return
		}

		// Save file
		tempPath := filepath.Join(uploadDir, uuid.New().String()+ext)
		dst, err := os.Create(tempPath)
		if err != nil {
			logger.Error("failed to create temp file", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "upload failed"})
			return
		}
		defer dst.Close()

		if _, err := io.Copy(dst, file); err != nil {
			logger.Error("failed to save uploaded file", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "upload failed"})
			return
		}

		// Get user ID from context (auth middleware)
		var createdBy *uuid.UUID
		if userID, exists := c.Get("userID"); exists {
			if uid, ok := userID.(uuid.UUID); ok {
				createdBy = &uid
			}
		}

		// Start import
		result, err := svc.ImportFromExcel(c.Request.Context(), tempPath, createdBy)
		if err != nil {
			logger.Error("failed to start CDR import", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusAccepted, gin.H{
			"message": "CDR import started",
			"jobId":   result.JobID,
			"status":  result.Status,
		})
	}
}

// listImportJobs lists CDR import jobs
func listImportJobs(svc service.CDRImportService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

		jobs, total, err := svc.GetImportJobs(c.Request.Context(), page, limit)
		if err != nil {
			logger.Error("failed to list import jobs", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list jobs"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"data": jobs,
			"pagination": gin.H{
				"page":  page,
				"limit": limit,
				"total": total,
			},
		})
	}
}

// getImportJobStatus gets the status of an import job
func getImportJobStatus(svc service.CDRImportService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		jobIDStr := c.Param("jobId")
		jobID, err := uuid.Parse(jobIDStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid job ID"})
			return
		}

		job, err := svc.GetImportStatus(c.Request.Context(), jobID)
		if err != nil {
			logger.Error("failed to get import job", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get job status"})
			return
		}

		if job == nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "job not found"})
			return
		}

		c.JSON(http.StatusOK, job)
	}
}

// cancelImportJob cancels a running import job
func cancelImportJob(svc service.CDRImportService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		jobIDStr := c.Param("jobId")
		jobID, err := uuid.Parse(jobIDStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid job ID"})
			return
		}

		if err := svc.CancelImport(c.Request.Context(), jobID); err != nil {
			logger.Error("failed to cancel import job", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to cancel job"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "import job cancelled"})
	}
}
