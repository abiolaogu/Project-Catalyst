package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/model"
)

func TestWebRTCHandler_CreateSession(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("success", func(t *testing.T) {
		reqBody := model.WebRTCSessionRequest{
			RemoteParty: "+1234567890",
			Direction:   "outbound",
		}
		jsonBody, _ := json.Marshal(reqBody)

		expectedSession := &model.WebRTCSession{
			ID:          uuid.New(),
			SessionID:   "sess-123",
			RemoteParty: &reqBody.RemoteParty,
			State:       model.WebRTCStateInitializing,
			CreatedAt:   time.Now(),
		}

		mockSvc.On("CreateSession", mock.Anything, mock.MatchedBy(func(req *model.WebRTCSessionRequest) bool {
			return req.RemoteParty == reqBody.RemoteParty
		})).Return(expectedSession, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusCreated, w.Code)
		var resp model.WebRTCSession
		err := json.Unmarshal(w.Body.Bytes(), &resp)
		assert.NoError(t, err)
		assert.Equal(t, expectedSession.SessionID, resp.SessionID)
	})

	t.Run("invalid json", func(t *testing.T) {
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session", bytes.NewBufferString("{invalid"))
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusBadRequest, w.Code)
	})
}

func TestWebRTCHandler_GetSession(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("found", func(t *testing.T) {
		sessionID := "sess-123"
		expectedSession := &model.WebRTCSession{
			ID:        uuid.New(),
			SessionID: sessionID,
		}

		mockSvc.On("GetSession", mock.Anything, sessionID).Return(expectedSession, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/webrtc/session/"+sessionID, nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("not found", func(t *testing.T) {
		sessionID := "sess-missing"
		mockSvc.On("GetSession", mock.Anything, sessionID).Return(nil, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/webrtc/session/"+sessionID, nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusNotFound, w.Code)
	})
}

func TestWebRTCHandler_TerminateSession(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("success", func(t *testing.T) {
		sessionID := "sess-123"
		mockSvc.On("TerminateSession", mock.Anything, sessionID).Return(nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("DELETE", "/api/webrtc/session/"+sessionID, nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestWebRTCHandler_SDP(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	sessionID := "sess-123"
	sdp := "v=0..."

	t.Run("set local sdp", func(t *testing.T) {
		mockSvc.On("SetLocalSDP", mock.Anything, sessionID, sdp).Return(nil)

		body := map[string]string{"sdp": sdp}
		jsonBody, _ := json.Marshal(body)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session/"+sessionID+"/sdp/local", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("set remote sdp", func(t *testing.T) {
		mockSvc.On("SetRemoteSDP", mock.Anything, sessionID, sdp).Return(nil)

		body := map[string]string{"sdp": sdp}
		jsonBody, _ := json.Marshal(body)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session/"+sessionID+"/sdp/remote", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestWebRTCHandler_ICECandidates(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	sessionID := "sess-123"
	candidate := model.ICECandidate{
		Candidate: "candidate:...",
	}

	t.Run("add local candidate", func(t *testing.T) {
		mockSvc.On("AddLocalICECandidate", mock.Anything, sessionID, mock.MatchedBy(func(c *model.ICECandidate) bool {
			return c.Candidate == candidate.Candidate
		})).Return(nil)

		jsonBody, _ := json.Marshal(candidate)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session/"+sessionID+"/ice/local", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("add remote candidate", func(t *testing.T) {
		mockSvc.On("AddRemoteICECandidate", mock.Anything, sessionID, mock.MatchedBy(func(c *model.ICECandidate) bool {
			return c.Candidate == candidate.Candidate
		})).Return(nil)

		jsonBody, _ := json.Marshal(candidate)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/webrtc/session/"+sessionID+"/ice/remote", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestWebRTCHandler_GetCodecs(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockWebRTCService)
	router := gin.New()
	RegisterWebRTCRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("success", func(t *testing.T) {
		expectedCodecs := []*model.Codec{
			{Name: "OPUS", Type: "audio"},
		}
		mockSvc.On("GetSupportedCodecs", mock.Anything, "audio").Return(expectedCodecs, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/webrtc/codecs?type=audio", nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
		var resp map[string][]*model.Codec
		err := json.Unmarshal(w.Body.Bytes(), &resp)
		assert.NoError(t, err)
		assert.Len(t, resp["codecs"], 1)
		assert.Equal(t, "OPUS", resp["codecs"][0].Name)
	})
}
