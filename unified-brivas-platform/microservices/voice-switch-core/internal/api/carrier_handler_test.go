package api

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"go.uber.org/zap"
)

func TestCarrierHandler_List(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockCarrierService)
	router := gin.New()
	RegisterCarrierRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("success", func(t *testing.T) {
		carriers := []*model.Carrier{
			{ID: uuid.New(), Name: "Carrier A", Status: "ACTIVE"},
		}
		mockSvc.On("List", mock.Anything, 1, 20).Return(carriers, 1, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/carriers", nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})
}

func TestCarrierHandler_Create(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockCarrierService)
	router := gin.New()
	RegisterCarrierRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("success", func(t *testing.T) {
		reqBody := model.CarrierCreate{
			Name:               "New Carrier",
			IPAddress:          "192.168.1.100",
			Port:               5060,
			Transport:          "UDP",
			AuthType:           "IP",
			MaxConcurrentCalls: 100,
		}
		created := &model.Carrier{ID: uuid.New(), Name: "New Carrier"}

		mockSvc.On("Create", mock.Anything, mock.MatchedBy(func(r *model.CarrierCreate) bool {
			return r.Name == reqBody.Name
		})).Return(created, nil)

		jsonBody, _ := json.Marshal(reqBody)
		w := httptest.NewRecorder()
		req, _ := http.NewRequest("POST", "/api/carriers", bytes.NewBuffer(jsonBody))
		req.Header.Set("Content-Type", "application/json")
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusCreated, w.Code)
	})
}

func TestCarrierHandler_Get(t *testing.T) {
	gin.SetMode(gin.TestMode)
	logger := zap.NewNop()
	mockSvc := new(MockCarrierService)
	router := gin.New()
	RegisterCarrierRoutes(router.Group("/api"), mockSvc, logger)

	t.Run("found", func(t *testing.T) {
		id := uuid.New()
		carrier := &model.Carrier{ID: id, Name: "Carrier A"}

		mockSvc.On("GetByID", mock.Anything, id).Return(carrier, nil)

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/carriers/"+id.String(), nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusOK, w.Code)
	})

	t.Run("not found", func(t *testing.T) {
		id := uuid.New()
		mockSvc.On("GetByID", mock.Anything, id).Return(nil, assert.AnError) // Service returns error for not found usually, or nil. Handler checks err first.

		w := httptest.NewRecorder()
		req, _ := http.NewRequest("GET", "/api/carriers/"+id.String(), nil)
		router.ServeHTTP(w, req)

		assert.Equal(t, http.StatusNotFound, w.Code)
	})
}
