package model

import (
	"time"

	"github.com/google/uuid"
)

// Extension represents a PBX extension
type Extension struct {
	ID                       uuid.UUID `json:"id" db:"id"`
	AccountID                uuid.UUID `json:"account_id" db:"account_id"`
	ExtensionNumber          string    `json:"extension_number" db:"extension_number"`
	Name                     string    `json:"name,omitempty" db:"name"`
	Email                    string    `json:"email,omitempty" db:"email"`
	SIPUsername              string    `json:"sip_username" db:"sip_username"`
	SIPPassword              string    `json:"-" db:"sip_password"`
	SIPDomain                string    `json:"sip_domain,omitempty" db:"sip_domain"`
	CallerIDName             string    `json:"caller_id_name,omitempty" db:"caller_id_name"`
	CallerIDNumber           string    `json:"caller_id_number,omitempty" db:"caller_id_number"`
	VoicemailEnabled         bool      `json:"voicemail_enabled" db:"voicemail_enabled"`
	VoicemailPIN             string    `json:"-" db:"voicemail_pin"`
	VoicemailEmailNotify     bool      `json:"voicemail_email_notify" db:"voicemail_email_notify"`
	CallRecordingEnabled     bool      `json:"call_recording_enabled" db:"call_recording_enabled"`
	CallRecordingFormat      string    `json:"call_recording_format" db:"call_recording_format"`
	CallWaitingEnabled       bool      `json:"call_waiting_enabled" db:"call_waiting_enabled"`
	DNDEnabled               bool      `json:"dnd_enabled" db:"dnd_enabled"`
	ForwardAlwaysEnabled     bool      `json:"forward_always_enabled" db:"forward_always_enabled"`
	ForwardAlwaysDestination string    `json:"forward_always_destination,omitempty" db:"forward_always_destination"`
	ForwardBusyEnabled       bool      `json:"forward_busy_enabled" db:"forward_busy_enabled"`
	ForwardBusyDestination   string    `json:"forward_busy_destination,omitempty" db:"forward_busy_destination"`
	ForwardNoAnswerEnabled   bool      `json:"forward_noanswer_enabled" db:"forward_noanswer_enabled"`
	ForwardNoAnswerDest      string    `json:"forward_noanswer_destination,omitempty" db:"forward_noanswer_destination"`
	ForwardNoAnswerTimeout   int       `json:"forward_noanswer_timeout" db:"forward_noanswer_timeout"`
	Status                   string    `json:"status" db:"status"`
	MaxConcurrentCalls       int       `json:"max_concurrent_calls" db:"max_concurrent_calls"`
	CreatedAt                time.Time `json:"created_at" db:"created_at"`
	UpdatedAt                time.Time `json:"updated_at" db:"updated_at"`

	// Runtime data
	Registered   bool   `json:"registered,omitempty" db:"-"`
	RegisteredIP string `json:"registered_ip,omitempty" db:"-"`
	ActiveCalls  int    `json:"active_calls,omitempty" db:"-"`
}

// ExtensionCreate represents input for creating an extension
type ExtensionCreate struct {
	AccountID            uuid.UUID `json:"account_id" binding:"required"`
	ExtensionNumber      string    `json:"extension_number" binding:"required"`
	Name                 string    `json:"name"`
	Email                string    `json:"email"`
	SIPPassword          string    `json:"sip_password"`
	CallerIDName         string    `json:"caller_id_name"`
	CallerIDNumber       string    `json:"caller_id_number"`
	VoicemailEnabled     bool      `json:"voicemail_enabled"`
	VoicemailPIN         string    `json:"voicemail_pin"`
	CallRecordingEnabled bool      `json:"call_recording_enabled"`
	MaxConcurrentCalls   int       `json:"max_concurrent_calls"`
}

// GreetingType defines how IVR greetings are played
type GreetingType string

const (
	GreetingTypeTTS       GreetingType = "TTS"
	GreetingTypeFile      GreetingType = "FILE"
	GreetingTypeRecording GreetingType = "RECORDING"
)

// IVRActionType defines what happens when an IVR option is selected
type IVRActionType string

const (
	IVRActionExtension     IVRActionType = "EXTENSION"
	IVRActionQueue         IVRActionType = "QUEUE"
	IVRActionRingGroup     IVRActionType = "RING_GROUP"
	IVRActionVoicemail     IVRActionType = "VOICEMAIL"
	IVRActionIVR           IVRActionType = "IVR"
	IVRActionExternal      IVRActionType = "EXTERNAL"
	IVRActionHangup        IVRActionType = "HANGUP"
	IVRActionDirectory     IVRActionType = "DIRECTORY"
	IVRActionPlayback      IVRActionType = "PLAYBACK"
	IVRActionTimeCondition IVRActionType = "TIME_CONDITION"
)

// IVRMenu represents an IVR menu
type IVRMenu struct {
	ID                 uuid.UUID    `json:"id" db:"id"`
	AccountID          uuid.UUID    `json:"account_id" db:"account_id"`
	Name               string       `json:"name" db:"name"`
	Description        string       `json:"description,omitempty" db:"description"`
	GreetingType       GreetingType `json:"greeting_type" db:"greeting_type"`
	GreetingText       string       `json:"greeting_text,omitempty" db:"greeting_text"`
	GreetingFilePath   string       `json:"greeting_file_path,omitempty" db:"greeting_file_path"`
	Timeout            int          `json:"timeout" db:"timeout"`
	MaxRetries         int          `json:"max_retries" db:"max_retries"`
	InvalidAction      string       `json:"invalid_action" db:"invalid_action"`
	InvalidDestination string       `json:"invalid_destination,omitempty" db:"invalid_destination"`
	TimeoutAction      string       `json:"timeout_action" db:"timeout_action"`
	TimeoutDestination string       `json:"timeout_destination,omitempty" db:"timeout_destination"`
	DTMFMode           string       `json:"dtmf_mode" db:"dtmf_mode"`
	Status             string       `json:"status" db:"status"`
	CreatedAt          time.Time    `json:"created_at" db:"created_at"`
	UpdatedAt          time.Time    `json:"updated_at" db:"updated_at"`

	// Related data
	Options []IVROption `json:"options,omitempty" db:"-"`
}

// IVROption represents a single option in an IVR menu
type IVROption struct {
	ID          uuid.UUID     `json:"id" db:"id"`
	IVRMenuID   uuid.UUID     `json:"ivr_menu_id" db:"ivr_menu_id"`
	Digit       string        `json:"digit" db:"digit"`
	Description string        `json:"description,omitempty" db:"description"`
	ActionType  IVRActionType `json:"action_type" db:"action_type"`
	ActionValue string        `json:"action_value" db:"action_value"`
	CreatedAt   time.Time     `json:"created_at" db:"created_at"`
}

// IVRMenuCreate represents input for creating an IVR menu
type IVRMenuCreate struct {
	AccountID          uuid.UUID         `json:"account_id" binding:"required"`
	Name               string            `json:"name" binding:"required"`
	Description        string            `json:"description"`
	GreetingType       GreetingType      `json:"greeting_type"`
	GreetingText       string            `json:"greeting_text"`
	GreetingFilePath   string            `json:"greeting_file_path"`
	Timeout            int               `json:"timeout"`
	MaxRetries         int               `json:"max_retries"`
	InvalidAction      string            `json:"invalid_action"`
	InvalidDestination string            `json:"invalid_destination"`
	TimeoutAction      string            `json:"timeout_action"`
	TimeoutDestination string            `json:"timeout_destination"`
	Options            []IVROptionCreate `json:"options"`
}

// IVROptionCreate represents input for creating an IVR option
type IVROptionCreate struct {
	Digit       string        `json:"digit" binding:"required"`
	Description string        `json:"description"`
	ActionType  IVRActionType `json:"action_type" binding:"required"`
	ActionValue string        `json:"action_value" binding:"required"`
}

// QueueStrategy defines how calls are distributed in a queue
type QueueStrategy string

const (
	QueueStrategyRingAll     QueueStrategy = "RING_ALL"
	QueueStrategyRoundRobin  QueueStrategy = "ROUND_ROBIN"
	QueueStrategyLeastRecent QueueStrategy = "LEAST_RECENT"
	QueueStrategyFewestCalls QueueStrategy = "FEWEST_CALLS"
	QueueStrategyRandom      QueueStrategy = "RANDOM"
	QueueStrategyLinear      QueueStrategy = "LINEAR"
	QueueStrategySkillBased  QueueStrategy = "SKILL_BASED"
)

// CallQueue represents an ACD queue
type CallQueue struct {
	ID                  uuid.UUID     `json:"id" db:"id"`
	AccountID           uuid.UUID     `json:"account_id" db:"account_id"`
	Name                string        `json:"name" db:"name"`
	Strategy            QueueStrategy `json:"strategy" db:"strategy"`
	MOHType             string        `json:"moh_type" db:"moh_type"`
	MOHFilePath         string        `json:"moh_file_path,omitempty" db:"moh_file_path"`
	AnnounceFrequency   int           `json:"announce_frequency" db:"announce_frequency"`
	AnnouncePosition    bool          `json:"announce_position" db:"announce_position"`
	AnnounceHoldTime    bool          `json:"announce_hold_time" db:"announce_hold_time"`
	MaxWaitTime         int           `json:"max_wait_time" db:"max_wait_time"`
	MaxQueueLength      int           `json:"max_queue_length" db:"max_queue_length"`
	ServiceLevelSeconds int           `json:"service_level_seconds" db:"service_level_seconds"`
	WrapUpTime          int           `json:"wrap_up_time" db:"wrap_up_time"`
	RingTimeout         int           `json:"ring_timeout" db:"ring_timeout"`
	RetryTimeout        int           `json:"retry_timeout" db:"retry_timeout"`
	JoinEmpty           string        `json:"join_empty" db:"join_empty"`
	LeaveWhenEmpty      string        `json:"leave_when_empty" db:"leave_when_empty"`
	Status              string        `json:"status" db:"status"`
	CreatedAt           time.Time     `json:"created_at" db:"created_at"`
	UpdatedAt           time.Time     `json:"updated_at" db:"updated_at"`

	// Related data
	Members []QueueMember `json:"members,omitempty" db:"-"`

	// Runtime stats
	CallsWaiting    int     `json:"calls_waiting,omitempty" db:"-"`
	AgentsAvailable int     `json:"agents_available,omitempty" db:"-"`
	AgentsBusy      int     `json:"agents_busy,omitempty" db:"-"`
	AvgWaitTime     int     `json:"avg_wait_time,omitempty" db:"-"`
	ServiceLevel    float64 `json:"service_level,omitempty" db:"-"`
}

// QueueMember represents an agent in a queue
type QueueMember struct {
	ID             uuid.UUID              `json:"id" db:"id"`
	QueueID        uuid.UUID              `json:"queue_id" db:"queue_id"`
	ExtensionID    *uuid.UUID             `json:"extension_id,omitempty" db:"extension_id"`
	ExternalNumber string                 `json:"external_number,omitempty" db:"external_number"`
	Penalty        int                    `json:"penalty" db:"penalty"`
	Paused         bool                   `json:"paused" db:"paused"`
	Skills         map[string]interface{} `json:"skills,omitempty" db:"skills"`
	CreatedAt      time.Time              `json:"created_at" db:"created_at"`

	// Runtime data
	Status       string     `json:"status,omitempty" db:"-"`
	CallsTaken   int        `json:"calls_taken,omitempty" db:"-"`
	LastCallTime *time.Time `json:"last_call_time,omitempty" db:"-"`
}

// QueueCreate represents input for creating a queue
type QueueCreate struct {
	AccountID           uuid.UUID     `json:"account_id" binding:"required"`
	Name                string        `json:"name" binding:"required"`
	Strategy            QueueStrategy `json:"strategy"`
	MOHType             string        `json:"moh_type"`
	MOHFilePath         string        `json:"moh_file_path"`
	AnnounceFrequency   int           `json:"announce_frequency"`
	AnnouncePosition    bool          `json:"announce_position"`
	AnnounceHoldTime    bool          `json:"announce_hold_time"`
	MaxWaitTime         int           `json:"max_wait_time"`
	MaxQueueLength      int           `json:"max_queue_length"`
	ServiceLevelSeconds int           `json:"service_level_seconds"`
	WrapUpTime          int           `json:"wrap_up_time"`
	RingTimeout         int           `json:"ring_timeout"`
	RetryTimeout        int           `json:"retry_timeout"`
}

// RingGroupStrategy defines how calls are distributed in a ring group
type RingGroupStrategy string

const (
	RingGroupStrategyRingAll    RingGroupStrategy = "RING_ALL"
	RingGroupStrategyRoundRobin RingGroupStrategy = "ROUND_ROBIN"
	RingGroupStrategyRandom     RingGroupStrategy = "RANDOM"
	RingGroupStrategySequential RingGroupStrategy = "SEQUENTIAL"
)

// RingGroup represents a ring group
type RingGroup struct {
	ID                uuid.UUID         `json:"id" db:"id"`
	AccountID         uuid.UUID         `json:"account_id" db:"account_id"`
	Name              string            `json:"name" db:"name"`
	Strategy          RingGroupStrategy `json:"strategy" db:"strategy"`
	RingTimeout       int               `json:"ring_timeout" db:"ring_timeout"`
	FailoverDestType  *DestinationType  `json:"failover_destination_type,omitempty" db:"failover_destination_type"`
	FailoverDestValue string            `json:"failover_destination_value,omitempty" db:"failover_destination_value"`
	Status            string            `json:"status" db:"status"`
	CreatedAt         time.Time         `json:"created_at" db:"created_at"`
	UpdatedAt         time.Time         `json:"updated_at" db:"updated_at"`

	// Related data
	Members []RingGroupMember `json:"members,omitempty" db:"-"`
}

// RingGroupMember represents a member of a ring group
type RingGroupMember struct {
	ID             uuid.UUID  `json:"id" db:"id"`
	RingGroupID    uuid.UUID  `json:"ring_group_id" db:"ring_group_id"`
	ExtensionID    *uuid.UUID `json:"extension_id,omitempty" db:"extension_id"`
	ExternalNumber string     `json:"external_number,omitempty" db:"external_number"`
	Delay          int        `json:"delay" db:"delay"`
	CreatedAt      time.Time  `json:"created_at" db:"created_at"`
}

// ConferenceBridge represents a conference bridge
type ConferenceBridge struct {
	ID                uuid.UUID `json:"id" db:"id"`
	AccountID         uuid.UUID `json:"account_id" db:"account_id"`
	Name              string    `json:"name" db:"name"`
	ConferenceNumber  string    `json:"conference_number" db:"conference_number"`
	ModeratorPIN      string    `json:"moderator_pin,omitempty" db:"moderator_pin"`
	ParticipantPIN    string    `json:"participant_pin,omitempty" db:"participant_pin"`
	MaxParticipants   int       `json:"max_participants" db:"max_participants"`
	MOHEnabled        bool      `json:"moh_enabled" db:"moh_enabled"`
	RecordEnabled     bool      `json:"record_enabled" db:"record_enabled"`
	AnnounceJoinLeave bool      `json:"announce_join_leave" db:"announce_join_leave"`
	MuteOnJoin        bool      `json:"mute_on_join" db:"mute_on_join"`
	WaitForModerator  bool      `json:"wait_for_moderator" db:"wait_for_moderator"`
	Status            string    `json:"status" db:"status"`
	CreatedAt         time.Time `json:"created_at" db:"created_at"`
	UpdatedAt         time.Time `json:"updated_at" db:"updated_at"`

	// Runtime stats
	ActiveParticipants int  `json:"active_participants,omitempty" db:"-"`
	IsLocked           bool `json:"is_locked,omitempty" db:"-"`
}

// ConferenceCreate represents input for creating a conference bridge
type ConferenceCreate struct {
	AccountID         uuid.UUID `json:"account_id" binding:"required"`
	Name              string    `json:"name" binding:"required"`
	ConferenceNumber  string    `json:"conference_number" binding:"required"`
	ModeratorPIN      string    `json:"moderator_pin"`
	ParticipantPIN    string    `json:"participant_pin"`
	MaxParticipants   int       `json:"max_participants"`
	MOHEnabled        bool      `json:"moh_enabled"`
	RecordEnabled     bool      `json:"record_enabled"`
	AnnounceJoinLeave bool      `json:"announce_join_leave"`
	MuteOnJoin        bool      `json:"mute_on_join"`
	WaitForModerator  bool      `json:"wait_for_moderator"`
}

// VoicemailMessage represents a voicemail message
type VoicemailMessage struct {
	ID           uuid.UUID `json:"id"`
	ExtensionID  uuid.UUID `json:"extension_id"`
	CallerNumber string    `json:"caller_number"`
	CallerName   string    `json:"caller_name,omitempty"`
	Duration     int       `json:"duration"`
	FilePath     string    `json:"file_path"`
	Read         bool      `json:"read"`
	CreatedAt    time.Time `json:"created_at"`
}
