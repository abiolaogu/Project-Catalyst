package model

import (
	"time"

	"github.com/google/uuid"
)

// WebRTCSessionRequest represents a request to create a WebRTC session
type WebRTCSessionRequest struct {
	AccountID    *uuid.UUID `json:"accountId"`
	ExtensionID  *uuid.UUID `json:"extensionId"`
	AudioEnabled bool       `json:"audioEnabled"`
	VideoEnabled bool       `json:"videoEnabled"`
	Direction    string     `json:"direction"`
	RemoteParty  string     `json:"remoteParty"`
}

// WebRTCSession represents a WebRTC session
type WebRTCSession struct {
	ID                 uuid.UUID  `json:"id" db:"id"`
	SessionID          string     `json:"sessionId" db:"session_id"`
	AccountID          *uuid.UUID `json:"accountId" db:"account_id"`
	ExtensionID        *uuid.UUID `json:"extensionId" db:"extension_id"`
	State              string     `json:"state" db:"state"`
	LocalSDP           *string    `json:"localSdp" db:"local_sdp"`
	RemoteSDP          *string    `json:"remoteSdp" db:"remote_sdp"`
	LocalCandidates    *string    `json:"localCandidates" db:"local_ice_candidates"`
	RemoteCandidates   *string    `json:"remoteCandidates" db:"remote_ice_candidates"`
	ICEConnectionState *string    `json:"iceConnectionState" db:"ice_connection_state"`
	AudioEnabled       bool       `json:"audioEnabled" db:"audio_enabled"`
	VideoEnabled       bool       `json:"videoEnabled" db:"video_enabled"`
	ScreenShareEnabled bool       `json:"screenShareEnabled" db:"screen_share_enabled"`
	AudioCodec         *string    `json:"audioCodec" db:"audio_codec"`
	VideoCodec         *string    `json:"videoCodec" db:"video_codec"`
	CallID             *string    `json:"callId" db:"call_id"`
	Direction          *string    `json:"direction" db:"direction"`
	RemoteParty        *string    `json:"remoteParty" db:"remote_party"`
	CreatedAt          time.Time  `json:"createdAt" db:"created_at"`
	ConnectedAt        *time.Time `json:"connectedAt" db:"connected_at"`
	TerminatedAt       *time.Time `json:"terminatedAt" db:"terminated_at"`
	DisconnectedAt     *time.Time `json:"disconnectedAt" db:"-"` // Virtual field for compatibility
	UpdatedAt          time.Time  `json:"updatedAt" db:"updated_at"`
}

// WebRTCSessionState constants
const (
	WebRTCStateInitializing = "INITIALIZING"
	WebRTCStateOffering     = "OFFERING"
	WebRTCStateAnswering    = "ANSWERING"
	WebRTCStateConnected    = "CONNECTED"
	WebRTCStateHold         = "HOLD"
	WebRTCStateResumed      = "RESUMED"
	WebRTCStateTerminating  = "TERMINATING"
	WebRTCStateTerminated   = "TERMINATED"
	WebRTCStateFailed       = "FAILED"
)

// ICECandidate represents an ICE candidate
type ICECandidate struct {
	Candidate        string `json:"candidate"`
	SDPMid           string `json:"sdpMid"`
	SDPMLineIndex    int    `json:"sdpMLineIndex"`
	UsernameFragment string `json:"usernameFragment"`
}

// Codec represents a media codec
type Codec struct {
	ID              uuid.UUID `json:"id" db:"id"`
	Name            string    `json:"name" db:"name"`
	Type            string    `json:"type" db:"codec_type"` // AUDIO, VIDEO
	ClockRate       int       `json:"clockRate" db:"clock_rate"`
	Channels        int       `json:"channels" db:"channels"`
	PayloadType     int       `json:"payloadType" db:"payload_type"`
	Bitrate         int       `json:"bitrate" db:"bitrate"`
	Enabled         bool      `json:"enabled" db:"enabled"`
	WebRTCSupported bool      `json:"webRtcSupported" db:"webrtc_supported"`
}
