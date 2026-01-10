package service

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"go.uber.org/zap"
)

// QualityPushService sends quality alerts to users
type QualityPushService interface {
	SendQualityAlert(ctx context.Context, alert *QoSAlert) error
	SendInAppNotification(ctx context.Context, userID, message string, data map[string]interface{}) error
}

// PushConfig contains push notification configuration
type PushConfig struct {
	FCMServerKey string
	APNsCertPath string
	APNsKeyPath  string
	APNsBundleID string
	WebhookURL   string
}

type qualityPushService struct {
	logger     *zap.Logger
	config     *PushConfig
	httpClient *http.Client
}

// NewQualityPushService creates a new quality push service
func NewQualityPushService(logger *zap.Logger, config *PushConfig) QualityPushService {
	return &qualityPushService{
		logger: logger,
		config: config,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

// SendQualityAlert sends a quality alert to the user
func (s *qualityPushService) SendQualityAlert(ctx context.Context, alert *QoSAlert) error {
	s.logger.Info("Sending quality alert",
		zap.String("user_id", alert.UserID),
		zap.String("call_id", alert.CallID),
		zap.String("severity", string(alert.Severity)),
		zap.String("metric", alert.Metric),
		zap.String("message", alert.Message))

	// Build push payload
	payload := map[string]interface{}{
		"type":     "call_quality_alert",
		"priority": getPriorityFromSeverity(alert.Severity),
		"data": map[string]interface{}{
			"call_id":     alert.CallID,
			"severity":    alert.Severity,
			"metric":      alert.Metric,
			"value":       alert.Value,
			"threshold":   alert.Threshold,
			"message":     alert.Message,
			"suggestions": alert.Suggestions,
			"timestamp":   alert.Timestamp.Unix(),
		},
		"notification": map[string]interface{}{
			"title": getNotificationTitle(alert.Severity),
			"body":  alert.Message,
			"icon":  getNotificationIcon(alert.Severity),
			"sound": "default",
		},
	}

	// Send via FCM (mock implementation)
	if err := s.sendFCM(ctx, alert.UserID, payload); err != nil {
		s.logger.Warn("Failed to send FCM", zap.Error(err))
	}

	// Also send in-app WebSocket notification
	if err := s.sendWebSocket(ctx, alert.UserID, payload); err != nil {
		s.logger.Warn("Failed to send WebSocket", zap.Error(err))
	}

	return nil
}

// SendInAppNotification sends a generic in-app notification
func (s *qualityPushService) SendInAppNotification(ctx context.Context, userID, message string, data map[string]interface{}) error {
	payload := map[string]interface{}{
		"type":    "in_app_notification",
		"message": message,
		"data":    data,
	}

	return s.sendWebSocket(ctx, userID, payload)
}

// sendFCM sends notification via Firebase Cloud Messaging
func (s *qualityPushService) sendFCM(ctx context.Context, userID string, payload map[string]interface{}) error {
	// In production, this would:
	// 1. Look up user's FCM token from database
	// 2. Send to FCM API
	// Mock implementation for now

	s.logger.Debug("FCM push sent",
		zap.String("user_id", userID),
		zap.Any("payload", payload))

	return nil
}

// sendWebSocket sends notification via WebSocket/NATS
func (s *qualityPushService) sendWebSocket(ctx context.Context, userID string, payload map[string]interface{}) error {
	// Publish to NATS for real-time delivery
	// The client-facing WebSocket service subscribes to NATS

	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	// Mock - in production, publish to NATS
	s.logger.Debug("WebSocket notification sent",
		zap.String("user_id", userID),
		zap.String("payload", string(payloadBytes)))

	return nil
}

func getPriorityFromSeverity(severity QualityLevel) string {
	switch severity {
	case QualityCritical:
		return "high"
	case QualityPoor:
		return "high"
	case QualityFair:
		return "normal"
	default:
		return "low"
	}
}

func getNotificationTitle(severity QualityLevel) string {
	switch severity {
	case QualityCritical:
		return "⚠️ Connection Problem"
	case QualityPoor:
		return "📶 Poor Connection"
	case QualityFair:
		return "📡 Connection Notice"
	default:
		return "Call Quality"
	}
}

func getNotificationIcon(severity QualityLevel) string {
	switch severity {
	case QualityCritical:
		return "ic_signal_critical"
	case QualityPoor:
		return "ic_signal_poor"
	case QualityFair:
		return "ic_signal_fair"
	default:
		return "ic_signal_good"
	}
}

// QualityAlertMessage represents the JSON structure for push
type QualityAlertMessage struct {
	Type         string           `json:"type"`
	Priority     string           `json:"priority"`
	Data         QualityAlertData `json:"data"`
	Notification NotificationData `json:"notification"`
}

type QualityAlertData struct {
	CallID      string       `json:"call_id"`
	Severity    QualityLevel `json:"severity"`
	Metric      string       `json:"metric"`
	Value       float64      `json:"value"`
	Threshold   float64      `json:"threshold"`
	Message     string       `json:"message"`
	Suggestions []string     `json:"suggestions"`
	Timestamp   int64        `json:"timestamp"`
}

type NotificationData struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	Icon  string `json:"icon"`
	Sound string `json:"sound"`
}

// Example quality messages for different scenarios
var QualityMessages = map[string]map[QualityLevel]string{
	"rtt": {
		QualityPoor: "High latency detected - you may experience delays in the conversation",
		QualityFair: "Moderate latency detected - slight delays possible",
	},
	"packet_loss": {
		QualityCritical: "Your internet connection is very unstable - call may drop",
		QualityPoor:     "Significant packet loss - audio may cut out frequently",
		QualityFair:     "Some packet loss detected - occasional audio gaps possible",
	},
	"jitter": {
		QualityPoor: "High jitter detected - audio may sound choppy or robotic",
		QualityFair: "Moderate jitter - audio quality may vary",
	},
	"network": {
		QualityPoor: "Your network is congested - try moving to a better location",
		QualityFair: "Network load is high - consider closing other apps",
	},
}

// Example suggestions for users
var QualitySuggestions = map[string][]string{
	"wifi_weak": {
		"Move closer to your Wi-Fi router",
		"Reduce the number of devices on your network",
		"Consider switching to mobile data",
	},
	"cellular_weak": {
		"Move to an area with better signal",
		"Try connecting to Wi-Fi if available",
		"Move near a window for better reception",
	},
	"congestion": {
		"Close bandwidth-heavy applications (streaming, downloads)",
		"Pause cloud backups temporarily",
		"Ask others on your network to reduce usage",
	},
	"general": {
		"Restart your app if issues persist",
		"Check for app updates",
		"Try rejoining the call",
	},
}

// DiagnoseNetworkIssue provides intelligent diagnostics
func DiagnoseNetworkIssue(metrics *QoSMetrics) (string, []string) {
	var diagnosis string
	var suggestions []string

	if metrics.PacketLossPct > 10 && metrics.JitterMs > 100 {
		diagnosis = "Your network is severely congested"
		suggestions = append(suggestions, QualitySuggestions["congestion"]...)
	} else if metrics.RTTMs > 300 && metrics.NetworkType == "wifi" {
		diagnosis = "Your Wi-Fi signal appears weak"
		suggestions = append(suggestions, QualitySuggestions["wifi_weak"]...)
	} else if metrics.RTTMs > 300 && metrics.NetworkType == "cellular" {
		diagnosis = "Your cellular signal appears weak"
		suggestions = append(suggestions, QualitySuggestions["cellular_weak"]...)
	} else if metrics.PacketLossPct > 5 {
		diagnosis = "Your internet connection is experiencing packet loss"
		suggestions = append(suggestions, QualitySuggestions["general"]...)
	} else {
		diagnosis = "Minor connection issues detected"
		suggestions = append(suggestions, QualitySuggestions["general"]...)
	}

	return diagnosis, suggestions
}

// FormatUserFriendlyMessage creates a user-friendly message
func FormatUserFriendlyMessage(alert *QoSAlert) string {
	switch alert.Metric {
	case "rtt":
		if alert.Value > 500 {
			return fmt.Sprintf("Very high delay (%.0fms) - the other person may hear you with a significant delay", alert.Value)
		}
		return fmt.Sprintf("High delay detected (%.0fms) - you may notice a slight lag in the conversation", alert.Value)
	case "packet_loss":
		if alert.Value > 10 {
			return fmt.Sprintf("Severe connection issues (%.1f%% packet loss) - audio and video may freeze", alert.Value)
		}
		return fmt.Sprintf("Some data is being lost (%.1f%%) - you may hear occasional dropouts", alert.Value)
	case "jitter":
		return fmt.Sprintf("Audio quality unstable (%.0fms jitter) - voices may sound distorted", alert.Value)
	default:
		return alert.Message
	}
}
