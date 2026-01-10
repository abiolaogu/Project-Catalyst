package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/example/voice-switch-im/backend/internal/kdb"
)

// KDBAnalyticsHandler handles kdb+ analytics API requests
type KDBAnalyticsHandler struct {
	analytics *kdb.AnalyticsService
}

// NewKDBAnalyticsHandler creates a new KDB analytics handler
func NewKDBAnalyticsHandler(analytics *kdb.AnalyticsService) *KDBAnalyticsHandler {
	return &KDBAnalyticsHandler{analytics: analytics}
}

// RegisterRoutes registers kdb+ analytics routes
func (h *KDBAnalyticsHandler) RegisterRoutes(r *gin.RouterGroup) {
	kdbGroup := r.Group("/kdb")
	{
		kdbGroup.GET("/health", h.Health)
		kdbGroup.GET("/traffic", h.GetTraffic)
		kdbGroup.GET("/carriers", h.GetAllCarrierStats)
		kdbGroup.GET("/carriers/:id", h.GetCarrierStats)
		kdbGroup.GET("/destinations", h.GetDestinationStats)
		kdbGroup.GET("/qos/:carrierId", h.GetQoSMetrics)
		kdbGroup.GET("/fraud/alerts", h.GetFraudAlerts)
		kdbGroup.GET("/calls/active", h.GetActiveCalls)
		kdbGroup.GET("/metrics/cps", h.GetCPS)
		kdbGroup.GET("/metrics/asr", h.GetASR)
		kdbGroup.GET("/metrics/acd", h.GetACD)
	}
}

// Health returns kdb+ connection health status
// @Summary Get kdb+ health status
// @Tags KDB Analytics
// @Produce json
// @Success 200 {object} map[string]bool
// @Router /api/v1/kdb/health [get]
func (h *KDBAnalyticsHandler) Health(c *gin.Context) {
	status := h.analytics.Health()
	c.JSON(http.StatusOK, gin.H{
		"status":  "ok",
		"kdb":     status,
		"enabled": h.analytics.IsEnabled(),
	})
}

// GetTraffic returns real-time traffic statistics
// @Summary Get real-time traffic statistics
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {object} kdb.TrafficStats
// @Failure 400 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/traffic [get]
func (h *KDBAnalyticsHandler) GetTraffic(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 5)

	stats, err := h.analytics.GetRealtimeTraffic(minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// GetAllCarrierStats returns statistics for all carriers
// @Summary Get all carrier statistics
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {array} kdb.CarrierStats
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/carriers [get]
func (h *KDBAnalyticsHandler) GetAllCarrierStats(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 5)

	stats, err := h.analytics.GetAllCarrierStats(minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// GetCarrierStats returns statistics for a specific carrier
// @Summary Get carrier statistics
// @Tags KDB Analytics
// @Produce json
// @Param id path string true "Carrier ID"
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {object} kdb.CarrierStats
// @Failure 400 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/carriers/{id} [get]
func (h *KDBAnalyticsHandler) GetCarrierStats(c *gin.Context) {
	carrierID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
		return
	}

	minutes := parseIntParam(c, "minutes", 5)

	stats, err := h.analytics.GetCarrierStats(carrierID, minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// GetDestinationStats returns statistics by destination prefix
// @Summary Get destination statistics
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(5)
// @Param prefixLen query int false "Prefix length for grouping" default(3)
// @Success 200 {array} kdb.DestinationStats
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/destinations [get]
func (h *KDBAnalyticsHandler) GetDestinationStats(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 5)
	prefixLen := parseIntParam(c, "prefixLen", 3)

	stats, err := h.analytics.GetDestinationStats(minutes, prefixLen)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// GetQoSMetrics returns QoS metrics for a carrier
// @Summary Get QoS metrics
// @Tags KDB Analytics
// @Produce json
// @Param carrierId path string true "Carrier ID"
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {object} kdb.QoSMetrics
// @Failure 400 {object} ErrorResponse
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/qos/{carrierId} [get]
func (h *KDBAnalyticsHandler) GetQoSMetrics(c *gin.Context) {
	carrierID, err := uuid.Parse(c.Param("carrierId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier ID"})
		return
	}

	minutes := parseIntParam(c, "minutes", 5)

	metrics, err := h.analytics.GetQoSMetrics(carrierID, minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, metrics)
}

// GetFraudAlerts returns recent fraud alerts
// @Summary Get fraud alerts
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(60)
// @Success 200 {array} kdb.FraudAlert
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/fraud/alerts [get]
func (h *KDBAnalyticsHandler) GetFraudAlerts(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 60)

	alerts, err := h.analytics.GetFraudAlerts(minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, alerts)
}

// GetActiveCalls returns currently active calls
// @Summary Get active calls
// @Tags KDB Analytics
// @Produce json
// @Success 200 {array} kdb.ActiveCall
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/calls/active [get]
func (h *KDBAnalyticsHandler) GetActiveCalls(c *gin.Context) {
	calls, err := h.analytics.GetActiveCalls()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, calls)
}

// GetCPS returns current calls per second
// @Summary Get calls per second
// @Tags KDB Analytics
// @Produce json
// @Param seconds query int false "Time window in seconds" default(10)
// @Success 200 {object} map[string]float64
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/metrics/cps [get]
func (h *KDBAnalyticsHandler) GetCPS(c *gin.Context) {
	seconds := parseIntParam(c, "seconds", 10)

	cps, err := h.analytics.GetCPS(seconds)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"cps": cps, "window_seconds": seconds})
}

// GetASR returns current Answer Seizure Ratio
// @Summary Get ASR (Answer Seizure Ratio)
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {object} map[string]float64
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/metrics/asr [get]
func (h *KDBAnalyticsHandler) GetASR(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 5)

	asr, err := h.analytics.GetASR(minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"asr": asr, "window_minutes": minutes})
}

// GetACD returns current Average Call Duration
// @Summary Get ACD (Average Call Duration)
// @Tags KDB Analytics
// @Produce json
// @Param minutes query int false "Time window in minutes" default(5)
// @Success 200 {object} map[string]float64
// @Failure 500 {object} ErrorResponse
// @Router /api/v1/kdb/metrics/acd [get]
func (h *KDBAnalyticsHandler) GetACD(c *gin.Context) {
	minutes := parseIntParam(c, "minutes", 5)

	acd, err := h.analytics.GetACD(minutes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"acd": acd, "window_minutes": minutes})
}

// parseIntParam parses an integer query parameter with a default value
func parseIntParam(c *gin.Context, name string, defaultValue int) int {
	if val := c.Query(name); val != "" {
		if i, err := strconv.Atoi(val); err == nil {
			return i
		}
	}
	return defaultValue
}
