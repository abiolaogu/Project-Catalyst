package service

import (
	"context"
	"sync"
	"time"

	"go.uber.org/zap"
)

// CallPathType represents the media routing path
type CallPathType string

const (
	// PathP2P routes media directly between clients (unbilled)
	PathP2P CallPathType = "p2p"
	// PathCore routes media through RTPEngine (billed)
	PathCore CallPathType = "core"
	// PathTURN routes through TURN relay (P2P fallback)
	PathTURN CallPathType = "turn"
)

// CallType represents the type of call
type CallType string

const (
	CallTypeAppToApp  CallType = "app-to-app"
	CallTypeAppToPSTN CallType = "app-to-pstn"
	CallTypePSTNToApp CallType = "pstn-to-app"
	CallTypeCarrier   CallType = "carrier"
)

// CallRouteRequest contains information to determine call path
type CallRouteRequest struct {
	CallID       string
	CallerID     string
	CalleeID     string
	CallType     CallType
	CallerOnline bool
	CalleeOnline bool
	CallerTier   string // "free", "premium", "enterprise"
	CalleeTier   string
	NetworkType  string // "wifi", "cellular", "unknown"
}

// CallRouteResponse contains the routing decision
type CallRouteResponse struct {
	Path           CallPathType
	ICEServers     []ICEServer
	RequiresTURN   bool
	Billable       bool
	RecordMedia    bool
	RecordSignal   bool
	QoSEnabled     bool
	MaxDurationSec int
}

// ICEServer represents a STUN/TURN server configuration
type ICEServer struct {
	URLs       []string `json:"urls"`
	Username   string   `json:"username,omitempty"`
	Credential string   `json:"credential,omitempty"`
}

// CallPathRouter decides between P2P and Core media paths
type CallPathRouter interface {
	RouteCall(ctx context.Context, req *CallRouteRequest) (*CallRouteResponse, error)
	GetICEServers(ctx context.Context, callType CallType) ([]ICEServer, error)
}

type callPathRouter struct {
	logger      *zap.Logger
	stunServers []string
	turnServers []ICEServer
	mu          sync.RWMutex
}

// NewCallPathRouter creates a new call path router
func NewCallPathRouter(logger *zap.Logger) CallPathRouter {
	return &callPathRouter{
		logger: logger,
		stunServers: []string{
			"stun:stun.l.google.com:19302",
			"stun:stun1.l.google.com:19302",
			"stun:coturn:3478", // Internal STUN
		},
		turnServers: []ICEServer{
			{
				URLs:       []string{"turn:coturn:3478", "turns:coturn:5349"},
				Username:   "voiceswitch",
				Credential: "voiceswitch_turn_secret",
			},
		},
	}
}

// RouteCall determines the optimal path for a call
func (r *callPathRouter) RouteCall(ctx context.Context, req *CallRouteRequest) (*CallRouteResponse, error) {
	r.logger.Info("Routing call",
		zap.String("call_id", req.CallID),
		zap.String("call_type", string(req.CallType)),
		zap.Bool("caller_online", req.CallerOnline),
		zap.Bool("callee_online", req.CalleeOnline))

	// Decision logic
	response := &CallRouteResponse{
		RecordSignal: true, // Always record signaling for analytics
		QoSEnabled:   true, // Always monitor QoS
	}

	switch req.CallType {
	case CallTypeAppToApp:
		// App-to-app calls: P2P if both online
		if req.CallerOnline && req.CalleeOnline {
			response.Path = PathP2P
			response.Billable = false
			response.RecordMedia = false // No media through core
			response.RequiresTURN = false
			response.MaxDurationSec = 0 // Unlimited for P2P
			r.logger.Info("Routing to P2P path (unbilled)",
				zap.String("call_id", req.CallID))
		} else {
			// One party offline - cannot do P2P
			response.Path = PathCore
			response.Billable = false // Still unbilled, just relayed
			response.RecordMedia = false
		}

	case CallTypeAppToPSTN, CallTypePSTNToApp:
		// PSTN calls: Always through core, always billed
		response.Path = PathCore
		response.Billable = true
		response.RecordMedia = true
		response.MaxDurationSec = 3600 // 1 hour max for billed calls
		r.logger.Info("Routing to Core path (billed - PSTN)",
			zap.String("call_id", req.CallID))

	case CallTypeCarrier:
		// Carrier interconnect: Always through core
		response.Path = PathCore
		response.Billable = true
		response.RecordMedia = true
		response.MaxDurationSec = 7200 // 2 hours for carrier
		r.logger.Info("Routing to Core path (billed - carrier)",
			zap.String("call_id", req.CallID))

	default:
		// Default to core for safety
		response.Path = PathCore
		response.Billable = true
		response.RecordMedia = true
	}

	// Add ICE servers for P2P/TURN paths
	if response.Path == PathP2P || response.Path == PathTURN {
		iceServers, _ := r.GetICEServers(ctx, req.CallType)
		response.ICEServers = iceServers
	}

	return response, nil
}

// GetICEServers returns ICE server configuration
func (r *callPathRouter) GetICEServers(ctx context.Context, callType CallType) ([]ICEServer, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	servers := make([]ICEServer, 0)

	// Add STUN servers (always for P2P)
	for _, stun := range r.stunServers {
		servers = append(servers, ICEServer{
			URLs: []string{stun},
		})
	}

	// Add TURN servers (fallback)
	servers = append(servers, r.turnServers...)

	return servers, nil
}

// P2PCallSession tracks a P2P call for signaling/analytics
type P2PCallSession struct {
	CallID         string
	CallerID       string
	CalleeID       string
	StartTime      time.Time
	EndTime        time.Time
	Path           CallPathType
	ICEState       string
	ConnectionType string // "direct", "relay", "turn"
	QoSMetrics     *QoSMetrics
}

// QoSMetrics contains call quality metrics
type QoSMetrics struct {
	RTTMs          float64   `json:"rtt_ms"`
	JitterMs       float64   `json:"jitter_ms"`
	PacketLossPct  float64   `json:"packet_loss_pct"`
	AudioMOS       float64   `json:"audio_mos"`
	VideoFrameRate float64   `json:"video_frame_rate"`
	VideoBitrate   int       `json:"video_bitrate"`
	AudioBitrate   int       `json:"audio_bitrate"`
	NetworkType    string    `json:"network_type"`
	Timestamp      time.Time `json:"timestamp"`
}
