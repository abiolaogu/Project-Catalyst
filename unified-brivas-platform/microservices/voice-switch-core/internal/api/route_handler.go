package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"

	"github.com/example/voice-switch-im/backend/internal/model"
	"github.com/example/voice-switch-im/backend/internal/service"
)

func RegisterRouteRoutes(rg *gin.RouterGroup, routeService service.RouteService, logger *zap.Logger) {
	routes := rg.Group("/routes")
	routes.GET("", listRoutes(routeService, logger))
	routes.POST("", createRoute(routeService, logger))
	routes.DELETE("/:id", deleteRoute(routeService, logger))
}

func listRoutes(service service.RouteService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var carrierID *uuid.UUID
		if v := c.Query("carrier_id"); v != "" {
			id, err := uuid.Parse(v)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid carrier_id"})
				return
			}
			carrierID = &id
		}

		routes, err := service.List(c.Request.Context(), carrierID)
		if err != nil {
			logger.Error("failed to list routes", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list routes"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"data": routes})
	}
}

func createRoute(service service.RouteService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req model.RouteCreate
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		route, err := service.Create(c.Request.Context(), &req)
		if err != nil {
			logger.Error("failed to create route", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create route"})
			return
		}

		c.JSON(http.StatusCreated, route)
	}
}

func deleteRoute(service service.RouteService, logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		id, err := uuid.Parse(c.Param("id"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid route ID"})
			return
		}

		if err := service.Delete(c.Request.Context(), id); err != nil {
			logger.Error("failed to delete route", zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete route"})
			return
		}

		c.Status(http.StatusNoContent)
	}
}
