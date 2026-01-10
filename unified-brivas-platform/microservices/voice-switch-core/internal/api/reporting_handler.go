package api

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"go.uber.org/zap"
)

// ReportingHandler holds dependencies for reporting endpoints
type ReportingHandler struct {
	db     *sqlx.DB
	logger *zap.Logger
}

// NewReportingHandler creates a new reporting handler
func NewReportingHandler(db *sqlx.DB, logger *zap.Logger) *ReportingHandler {
	return &ReportingHandler{db: db, logger: logger}
}

// RegisterReportingRoutes registers reporting API routes
func RegisterReportingRoutes(rg *gin.RouterGroup, db *sqlx.DB, logger *zap.Logger) {
	h := NewReportingHandler(db, logger)
	reports := rg.Group("/reports")
	{
		reports.GET("/profit-loss", h.profitLossReport)
		reports.GET("/asr-acd", h.asrAcdReport)
		reports.GET("/destinations", h.destinationReport)
		reports.GET("/traffic", h.trafficReport)
		reports.GET("/carrier-summary", h.carrierSummaryReport)
		reports.GET("/daily-summary", h.dailySummaryReport)
	}
}

// ProfitLossReport represents profit/loss metrics
type ProfitLossReport struct {
	Period        string  `json:"period"`
	TotalCalls    int     `json:"totalCalls"`
	SuccessCalls  int     `json:"successCalls"`
	TotalDuration int     `json:"totalDuration"`
	Revenue       float64 `json:"revenue"`
	Cost          float64 `json:"cost"`
	Profit        float64 `json:"profit"`
	Margin        float64 `json:"margin"`
}

// profitLossReport generates profit/loss report
func (h *ReportingHandler) profitLossReport(c *gin.Context) {
	startDateStr := c.DefaultQuery("start_date", time.Now().AddDate(0, 0, -30).Format("2006-01-02"))
	endDateStr := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))
	groupBy := c.DefaultQuery("group_by", "day") // day, week, month

	startDate, _ := time.Parse("2006-01-02", startDateStr)
	endDate, _ := time.Parse("2006-01-02", endDateStr)

	var dateFormat string
	switch groupBy {
	case "week":
		dateFormat = "IYYY-IW"
	case "month":
		dateFormat = "YYYY-MM"
	default:
		dateFormat = "YYYY-MM-DD"
	}

	query := `
		SELECT 
			TO_CHAR(start_time, $3) as period,
			COUNT(*) as total_calls,
			COUNT(*) FILTER (WHERE sip_code = 200) as success_calls,
			COALESCE(SUM(duration), 0) as total_duration,
			COALESCE(SUM(revenue), 0) as revenue,
			COALESCE(SUM(cost), 0) as cost,
			COALESCE(SUM(revenue - cost), 0) as profit
		FROM cdrs
		WHERE start_time >= $1 AND start_time < $2
		GROUP BY TO_CHAR(start_time, $3)
		ORDER BY period DESC
	`

	var reports []ProfitLossReport
	rows, err := h.db.Queryx(query, startDate, endDate.Add(24*time.Hour), dateFormat)
	if err != nil {
		h.logger.Error("profit-loss query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}
	defer rows.Close()

	for rows.Next() {
		var r ProfitLossReport
		if err := rows.StructScan(&r); err != nil {
			continue
		}
		if r.Revenue > 0 {
			r.Margin = (r.Profit / r.Revenue) * 100
		}
		reports = append(reports, r)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":      reports,
		"startDate": startDateStr,
		"endDate":   endDateStr,
		"groupBy":   groupBy,
	})
}

// ASRACDReport represents ASR/ACD metrics
type ASRACDReport struct {
	CarrierID   *uuid.UUID `json:"carrierId" db:"carrier_id"`
	CarrierName string     `json:"carrierName" db:"carrier_name"`
	TotalCalls  int        `json:"totalCalls" db:"total_calls"`
	Answered    int        `json:"answered" db:"answered"`
	ASR         float64    `json:"asr" db:"asr"`
	ACD         float64    `json:"acd" db:"acd"`
	AvgPDD      float64    `json:"avgPdd" db:"avg_pdd"`
}

// asrAcdReport generates ASR/ACD quality report
func (h *ReportingHandler) asrAcdReport(c *gin.Context) {
	startDateStr := c.DefaultQuery("start_date", time.Now().AddDate(0, 0, -7).Format("2006-01-02"))
	endDateStr := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))

	startDate, _ := time.Parse("2006-01-02", startDateStr)
	endDate, _ := time.Parse("2006-01-02", endDateStr)

	query := `
		SELECT 
			c.carrier_id,
			carr.name as carrier_name,
			COUNT(*) as total_calls,
			COUNT(*) FILTER (WHERE c.sip_code = 200) as answered,
			ROUND(
				(COUNT(*) FILTER (WHERE c.sip_code = 200)::numeric / NULLIF(COUNT(*), 0) * 100), 2
			) as asr,
			ROUND(
				AVG(c.duration) FILTER (WHERE c.sip_code = 200), 2
			) as acd,
			ROUND(
				AVG(c.pdd) FILTER (WHERE c.pdd > 0), 2
			) as avg_pdd
		FROM cdrs c
		LEFT JOIN carriers carr ON c.carrier_id = carr.id
		WHERE c.start_time >= $1 AND c.start_time < $2
		GROUP BY c.carrier_id, carr.name
		ORDER BY total_calls DESC
	`

	var reports []ASRACDReport
	if err := h.db.SelectContext(c.Request.Context(), &reports, query, startDate, endDate.Add(24*time.Hour)); err != nil {
		h.logger.Error("asr-acd query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":      reports,
		"startDate": startDateStr,
		"endDate":   endDateStr,
	})
}

// DestinationReport represents destination-based metrics
type DestinationReport struct {
	DestPrefix  string  `json:"destPrefix" db:"dest_prefix"`
	CountryCode string  `json:"countryCode" db:"country_code"`
	TotalCalls  int     `json:"totalCalls" db:"total_calls"`
	TotalMin    float64 `json:"totalMin" db:"total_min"`
	ASR         float64 `json:"asr" db:"asr"`
	Revenue     float64 `json:"revenue" db:"revenue"`
	Cost        float64 `json:"cost" db:"cost"`
	Profit      float64 `json:"profit" db:"profit"`
}

// destinationReport generates destination analysis report
func (h *ReportingHandler) destinationReport(c *gin.Context) {
	startDateStr := c.DefaultQuery("start_date", time.Now().AddDate(0, 0, -7).Format("2006-01-02"))
	endDateStr := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))

	startDate, _ := time.Parse("2006-01-02", startDateStr)
	endDate, _ := time.Parse("2006-01-02", endDateStr)

	query := `
		SELECT 
			LEFT(dst_number, 3) as dest_prefix,
			LEFT(dst_number, 2) as country_code,
			COUNT(*) as total_calls,
			ROUND(SUM(duration)::numeric / 60, 2) as total_min,
			ROUND(
				(COUNT(*) FILTER (WHERE sip_code = 200)::numeric / NULLIF(COUNT(*), 0) * 100), 2
			) as asr,
			COALESCE(SUM(revenue), 0) as revenue,
			COALESCE(SUM(cost), 0) as cost,
			COALESCE(SUM(revenue - cost), 0) as profit
		FROM cdrs
		WHERE start_time >= $1 AND start_time < $2
		GROUP BY LEFT(dst_number, 3), LEFT(dst_number, 2)
		ORDER BY total_calls DESC
		LIMIT $3
	`

	var reports []DestinationReport
	if err := h.db.SelectContext(c.Request.Context(), &reports, query, startDate, endDate.Add(24*time.Hour), limit); err != nil {
		h.logger.Error("destination query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":      reports,
		"startDate": startDateStr,
		"endDate":   endDateStr,
	})
}

// trafficReport generates traffic volume report
func (h *ReportingHandler) trafficReport(c *gin.Context) {
	startDateStr := c.DefaultQuery("start_date", time.Now().AddDate(0, 0, -7).Format("2006-01-02"))
	endDateStr := c.DefaultQuery("end_date", time.Now().Format("2006-01-02"))
	interval := c.DefaultQuery("interval", "hour") // hour, day

	startDate, _ := time.Parse("2006-01-02", startDateStr)
	endDate, _ := time.Parse("2006-01-02", endDateStr)

	var dateFormat string
	if interval == "day" {
		dateFormat = "YYYY-MM-DD"
	} else {
		dateFormat = "YYYY-MM-DD HH24:00"
	}

	query := `
		SELECT 
			TO_CHAR(start_time, $3) as period,
			COUNT(*) as total_calls,
			COUNT(*) FILTER (WHERE sip_code = 200) as answered,
			COALESCE(SUM(duration), 0) as total_duration,
			MAX(concurrent_calls) as peak_concurrent
		FROM cdrs
		LEFT JOIN LATERAL (
			SELECT COUNT(*) as concurrent_calls 
			FROM cdrs c2 
			WHERE c2.start_time <= cdrs.start_time 
			AND c2.end_time >= cdrs.start_time
		) cc ON true
		WHERE start_time >= $1 AND start_time < $2
		GROUP BY TO_CHAR(start_time, $3)
		ORDER BY period
	`

	type TrafficPoint struct {
		Period         string `json:"period" db:"period"`
		TotalCalls     int    `json:"totalCalls" db:"total_calls"`
		Answered       int    `json:"answered" db:"answered"`
		TotalDuration  int    `json:"totalDuration" db:"total_duration"`
		PeakConcurrent int    `json:"peakConcurrent" db:"peak_concurrent"`
	}

	var data []TrafficPoint
	if err := h.db.SelectContext(c.Request.Context(), &data, query, startDate, endDate.Add(24*time.Hour), dateFormat); err != nil {
		h.logger.Error("traffic query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":      data,
		"startDate": startDateStr,
		"endDate":   endDateStr,
		"interval":  interval,
	})
}

// carrierSummaryReport generates carrier performance summary
func (h *ReportingHandler) carrierSummaryReport(c *gin.Context) {
	query := `
		SELECT 
			carr.id,
			carr.name,
			carr.status,
			COALESCE(stats.total_calls, 0) as total_calls,
			COALESCE(stats.asr, 0) as asr,
			COALESCE(stats.acd, 0) as acd,
			COALESCE(stats.revenue, 0) as revenue
		FROM carriers carr
		LEFT JOIN LATERAL (
			SELECT 
				COUNT(*) as total_calls,
				ROUND((COUNT(*) FILTER (WHERE sip_code = 200)::numeric / NULLIF(COUNT(*), 0) * 100), 2) as asr,
				ROUND(AVG(duration) FILTER (WHERE sip_code = 200), 2) as acd,
				SUM(revenue) as revenue
			FROM cdrs c
			WHERE c.carrier_id = carr.id
			AND c.start_time >= NOW() - INTERVAL '24 hours'
		) stats ON true
		ORDER BY stats.total_calls DESC NULLS LAST
	`

	type CarrierSummary struct {
		ID         uuid.UUID `json:"id" db:"id"`
		Name       string    `json:"name" db:"name"`
		Status     string    `json:"status" db:"status"`
		TotalCalls int       `json:"totalCalls" db:"total_calls"`
		ASR        float64   `json:"asr" db:"asr"`
		ACD        float64   `json:"acd" db:"acd"`
		Revenue    float64   `json:"revenue" db:"revenue"`
	}

	var data []CarrierSummary
	if err := h.db.SelectContext(c.Request.Context(), &data, query); err != nil {
		h.logger.Error("carrier summary query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": data})
}

// dailySummaryReport returns daily aggregated CDR summary
func (h *ReportingHandler) dailySummaryReport(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "30"))

	query := `
		SELECT * FROM mv_daily_cdr_summary 
		ORDER BY call_date DESC 
		LIMIT $1
	`

	type DailySummary struct {
		CallDate      time.Time `json:"callDate" db:"call_date"`
		TotalCalls    int       `json:"totalCalls" db:"total_calls"`
		SuccessCalls  int       `json:"successCalls" db:"success_calls"`
		FailedCalls   int       `json:"failedCalls" db:"failed_calls"`
		TotalDuration int       `json:"totalDuration" db:"total_duration"`
		TotalRevenue  float64   `json:"totalRevenue" db:"total_revenue"`
		TotalCost     float64   `json:"totalCost" db:"total_cost"`
		TotalProfit   float64   `json:"totalProfit" db:"total_profit"`
		AvgASR        float64   `json:"avgAsr" db:"avg_asr"`
		AvgACD        float64   `json:"avgAcd" db:"avg_acd"`
	}

	var data []DailySummary
	if err := h.db.SelectContext(c.Request.Context(), &data, query, limit); err != nil {
		h.logger.Error("daily summary query failed", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "report generation failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": data})
}
