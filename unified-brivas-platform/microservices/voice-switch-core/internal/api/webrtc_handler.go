package api

import (
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/service"
)

// RegisterWebRTCRoutes registers WebRTC API routes
func RegisterWebRTCRoutes(rg *gin.RouterGroup, webrtcService service.WebRTCService, logger *zap.Logger) {
	webrtc := rg.Group("/webrtc")
	{
		webrtc.POST("/session", createWebRTCSession(webrtcService, logger))
		webrtc.GET("/session/:sessionId", getWebRTCSession(webrtcService, logger))
		webrtc.DELETE("/session/:sessionId", terminateWebRTCSession(webrtcService, logger))
		webrtc.POST("/session/:sessionId/sdp/local", setLocalSDP(webrtcService, logger))
		webrtc.POST("/session/:sessionId/sdp/remote", setRemoteSDP(webrtcService, logger))
		webrtc.POST("/session/:sessionId/ice/local", addLocalICECandidate(webrtcService, logger))
		webrtc.POST("/session/:sessionId/ice/remote", addRemoteICECandidate(webrtcService, logger))
		webrtc.GET("/codecs", getCodecs(webrtcService, logger))
	}
}

// createWebRTCSession creates a new WebRTC session
func createWebRTCSession(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req model.WebRTCSessionRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		req.Direction = strings.ToUpper(req.Direction)
		session, err := svc.CreateSession(c.Request.Context(), &req)
		if err != nil {
			logger.Error("failed to create WebRTC session", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create session"})
			return
		}

		c.JSON(http.StatusCreated, session)
	}
}

// getWebRTCSession gets a WebRTC session by ID
func getWebRTCSession(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		session, err := svc.GetSession(c.Request.Context(), sessionID)
		if err != nil {
			logger.Error("failed to get WebRTC session", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get session"})
			return
		}

		if session == nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "session not found"})
			return
		}

		c.JSON(http.StatusOK, session)
	}
}

// terminateWebRTCSession terminates a WebRTC session
func terminateWebRTCSession(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		if err := svc.TerminateSession(c.Request.Context(), sessionID); err != nil {
			logger.Error("failed to terminate WebRTC session", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to terminate session"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "session terminated"})
	}
}

// setLocalSDP sets the local SDP for a session
func setLocalSDP(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		var req struct {
			SDP string `json:"sdp" binding:"required"`
		}
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := svc.SetLocalSDP(c.Request.Context(), sessionID, req.SDP); err != nil {
			logger.Error("failed to set local SDP", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to set local SDP"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "local SDP set"})
	}
}

// setRemoteSDP sets the remote SDP for a session
func setRemoteSDP(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		var req struct {
			SDP string `json:"sdp" binding:"required"`
		}
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := svc.SetRemoteSDP(c.Request.Context(), sessionID, req.SDP); err != nil {
			logger.Error("failed to set remote SDP", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to set remote SDP"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "remote SDP set"})
	}
}

// addLocalICECandidate adds a local ICE candidate
func addLocalICECandidate(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		var candidate model.ICECandidate
		if err := c.ShouldBindJSON(&candidate); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := svc.AddLocalICECandidate(c.Request.Context(), sessionID, &candidate); err != nil {
			logger.Error("failed to add local ICE candidate", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to add ICE candidate"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "ICE candidate added"})
	}
}

// addRemoteICECandidate adds a remote ICE candidate
func addRemoteICECandidate(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		sessionID := c.Param("sessionId")

		var candidate model.ICECandidate
		if err := c.ShouldBindJSON(&candidate); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := svc.AddRemoteICECandidate(c.Request.Context(), sessionID, &candidate); err != nil {
			logger.Error("failed to add remote ICE candidate", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to add ICE candidate"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "ICE candidate added"})
	}
}

// getCodecs returns supported codecs
func getCodecs(svc service.WebRTCService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		codecType := c.DefaultQuery("type", "")

		codecs, err := svc.GetSupportedCodecs(c.Request.Context(), codecType)
		if err != nil {
			logger.Error("failed to get codecs", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get codecs"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"codecs": codecs})
	}
}

// RegisterSTIRSHAKENRoutes registers STIR/SHAKEN API routes
func RegisterSTIRSHAKENRoutes(rg *gin.RouterGroup, ssService service.STIRSHAKENService, logger *zap.Logger) {
	stir := rg.Group("/stir-shaken")
	{
		stir.POST("/verify", verifyIdentity(ssService, logger))
		stir.POST("/sign", createIdentity(ssService, logger))
		stir.GET("/certificates", listCertificates(ssService, logger))
		stir.GET("/certificates/:id", getCertificate(ssService, logger))
		stir.GET("/status/:id", getSTIRStatus(ssService, logger))
	}
}

// verifyIdentity verifies a STIR/SHAKEN identity
func verifyIdentity(svc service.STIRSHAKENService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			Identity string `json:"identity" binding:"required"`
		}
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		result, err := svc.VerifyIdentity(c.Request.Context(), req.Identity)
		if err != nil {
			logger.Error("failed to verify identity", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "verification failed"})
			return
		}

		c.JSON(http.StatusOK, result)
	}
}

// createIdentity creates a STIR/SHAKEN identity header
func createIdentity(svc service.STIRSHAKENService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req service.CreateIdentityRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		identity, err := svc.CreateIdentity(c.Request.Context(), &req)
		if err != nil {
			logger.Error("failed to create identity", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"identity": identity})
	}
}

// listCertificates lists STIR/SHAKEN certificates
func listCertificates(svc service.STIRSHAKENService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		certs, err := svc.ListCertificates(c.Request.Context())
		if err != nil {
			logger.Error("failed to list certificates", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list certificates"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"certificates": certs})
	}
}

// getCertificate gets a certificate by ID
func getCertificate(svc service.STIRSHAKENService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		certID := c.Param("id")

		cert, err := svc.GetCertificate(c.Request.Context(), certID)
		if err != nil {
			logger.Error("failed to get certificate", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get certificate"})
			return
		}

		if cert == nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "certificate not found"})
			return
		}

		c.JSON(http.StatusOK, cert)
	}
}

// getSTIRStatus gets STIR/SHAKEN status by ID
func getSTIRStatus(svc service.STIRSHAKENService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		idStr := c.Param("id")
		id := 0
		if _, err := uuid.Parse(idStr); err != nil {
			// Try as integer
			if parsed, err := time.ParseDuration(idStr); err == nil {
				id = int(parsed)
			}
		}

		status, err := svc.GetStatusByID(c.Request.Context(), id)
		if err != nil {
			logger.Error("failed to get STIR status", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get status"})
			return
		}

		if status == nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "status not found"})
			return
		}

		c.JSON(http.StatusOK, status)
	}
}
