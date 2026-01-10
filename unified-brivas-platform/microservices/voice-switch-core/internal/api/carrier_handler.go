package api

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/service"
)

func RegisterCarrierRoutes(rg *gin.RouterGroup, carrierService service.CarrierService, logger *zap.Logger) {
	carriers := rg.Group("/carriers")
	carriers.GET("", listCarriers(carrierService, logger))
	carriers.POST("", createCarrier(carrierService, logger))
	carriers.GET("/:id", getCarrier(carrierService, logger))
	carriers.PUT("/:id", updateCarrier(carrierService, logger))
	carriers.DELETE("/:id", deleteCarrier(carrierService, logger))
	carriers.GET("/:id/stats", getCarrierStats(carrierService, logger))
	carriers.GET("/summary", getCarrierSummary(carrierService, logger))
}

func listCarriers(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

		carriers, total, err := service.List(c.Request.Context(), page, limit)
		if err != nil {
			logger.Error("failed to list carriers", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list carriers"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"data": carriers,
			"pagination": gin.H{
				"page":  page,
				"limit": limit,
				"total": total,
			},
		})
	}
}

func createCarrier(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req model.CarrierCreate
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		carrier, err := service.Create(c.Request.Context(), &req)
		if err != nil {
			logger.Error("failed to create carrier", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create carrier"})
			return
		}

		c.JSON(http.StatusCreated, carrier)
	}
}

func getCarrier(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := uuid.Parse(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
			return
		}

		carrier, err := service.GetByID(c.Request.Context(), id)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "carrier not found"})
			return
		}

		c.JSON(http.StatusOK, carrier)
	}
}

func updateCarrier(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := uuid.Parse(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
			return
		}

		var req model.CarrierUpdate
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := service.Update(c.Request.Context(), id, &req); err != nil {
			logger.Error("failed to update carrier", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update carrier"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "carrier updated successfully"})
	}
}

func deleteCarrier(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := uuid.Parse(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
			return
		}

		if err := service.Delete(c.Request.Context(), id); err != nil {
			logger.Error("failed to delete carrier", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete carrier"})
			return
		}

		c.Status(http.StatusNoContent)
	}
}

func getCarrierStats(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := uuid.Parse(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
			return
		}

		startDateStr := c.DefaultQuery("start_date", time.Now().AddDate(0, 0, -7).Format("2006-01-02"))
		endDateStr := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))

		startDate, err := time.Parse("2006-01-02", startDateStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid start_date format"})
			return
		}

		endDate, err := time.Parse("2006-01-02", endDateStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid end_date format"})
			return
		}

		stats, err := service.GetStats(c.Request.Context(), id, startDate, endDate)
		if err != nil {
			logger.Error("failed to get carrier stats", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get carrier stats"})
			return
		}

		c.JSON(http.StatusOK, stats)
	}
}

func getCarrierSummary(service service.CarrierService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		carriers, total, err := service.List(c.Request.Context(), 1, 100)
		if err != nil {
			logger.Error("failed to summarise carriers", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get carrier summary"})
			return
		}

		active := 0
		for _, carrier := range carriers {
			if carrier.Status == "ACTIVE" {
				active++
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"totalCarriers":   total,
			"activeCarriers":  active,
			"totalCalls24h":   0,
			"activeCalls":     0,
			"avgASR":          0,
			"totalRevenue24h": 0,
		})
	}
}
