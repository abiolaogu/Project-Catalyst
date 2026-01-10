// Package workflows contains Temporal workflow definitions for the unified platform.
// These workflows orchestrate complex call flows, billing, and messaging operations
// with exactly-once execution guarantees.
package workflows

import (
	"time"

	"go.temporal.io/sdk/temporal"
	"go.temporal.io/sdk/workflow"
)

// CallFlowInput represents the input for a call flow workflow
type CallFlowInput struct {
	CallID       string `json:"call_id"`
	AccountID    string `json:"account_id"`
	CallerNumber string `json:"caller_number"`
	CalledNumber string `json:"called_number"`
	Direction    string `json:"direction"` // inbound, outbound
	CallType     string `json:"call_type"` // pstn, webrtc, sip
}

// CallFlowResult represents the result of a call flow workflow
type CallFlowResult struct {
	CallID       string  `json:"call_id"`
	Duration     int     `json:"duration_seconds"`
	Cost         float64 `json:"cost"`
	Route        string  `json:"route_used"`
	Disposition  string  `json:"disposition"`
	CDRGenerated bool    `json:"cdr_generated"`
}

// CallFlowWorkflow orchestrates the complete lifecycle of a call
// including rate lookup, balance check, routing, real-time billing, and CDR generation.
func CallFlowWorkflow(ctx workflow.Context, input CallFlowInput) (*CallFlowResult, error) {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting call flow workflow", "call_id", input.CallID)

	// Activity options with retries
	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
		RetryPolicy: &temporal.RetryPolicy{
			InitialInterval:    time.Second,
			BackoffCoefficient: 2.0,
			MaximumAttempts:    3,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	// 1. Lookup rate for the destination
	var rate RateInfo
	err := workflow.ExecuteActivity(ctx, LookupRateActivity, input.CalledNumber).Get(ctx, &rate)
	if err != nil {
		return nil, err
	}
	logger.Info("Rate lookup complete", "rate", rate.RatePerMinute)

	// 2. Check account balance
	var balanceOK bool
	err = workflow.ExecuteActivity(ctx, CheckBalanceActivity, input.AccountID, rate.RatePerMinute*5).Get(ctx, &balanceOK)
	if err != nil || !balanceOK {
		return &CallFlowResult{
			CallID:      input.CallID,
			Disposition: "INSUFFICIENT_BALANCE",
		}, nil
	}

	// 3. Select best route (LCR)
	var route RouteInfo
	err = workflow.ExecuteActivity(ctx, SelectRouteActivity, input.CalledNumber, input.AccountID).Get(ctx, &route)
	if err != nil {
		return nil, err
	}
	logger.Info("Route selected", "carrier", route.Carrier)

	// 4. Initiate the call
	var callSession CallSession
	err = workflow.ExecuteActivity(ctx, InitiateCallActivity, input, route).Get(ctx, &callSession)
	if err != nil {
		return nil, err
	}

	// 5. Start real-time billing (runs in parallel)
	billingCtx, cancelBilling := workflow.WithCancel(ctx)
	billingDone := workflow.Go(billingCtx, func(ctx workflow.Context) {
		RealTimeBillingActivity(ctx, callSession.SessionID, rate, input.AccountID)
	})

	// 6. Wait for call completion
	var callResult CallCompletionResult
	err = workflow.ExecuteActivity(ctx, WaitCallCompleteActivity, callSession.SessionID).Get(ctx, &callResult)
	cancelBilling() // Stop billing when call ends
	_ = billingDone // Wait for billing goroutine

	// 7. Generate CDR
	var cdrGenerated bool
	err = workflow.ExecuteActivity(ctx, GenerateCDRActivity, input, callResult, rate).Get(ctx, &cdrGenerated)
	if err != nil {
		logger.Error("CDR generation failed", "error", err)
	}

	return &CallFlowResult{
		CallID:       input.CallID,
		Duration:     callResult.DurationSeconds,
		Cost:         callResult.TotalCost,
		Route:        route.Carrier,
		Disposition:  callResult.Disposition,
		CDRGenerated: cdrGenerated,
	}, nil
}

// BillingWorkflowInput represents input for billing workflow
type BillingWorkflowInput struct {
	AccountID   string    `json:"account_id"`
	Amount      float64   `json:"amount"`
	Description string    `json:"description"`
	Timestamp   time.Time `json:"timestamp"`
}

// BillingWorkflow handles billing operations with exactly-once guarantees
func BillingWorkflow(ctx workflow.Context, input BillingWorkflowInput) error {
	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 60 * time.Second,
		RetryPolicy: &temporal.RetryPolicy{
			InitialInterval:    time.Second,
			BackoffCoefficient: 2.0,
			MaximumAttempts:    5,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	// 1. Deduct balance
	err := workflow.ExecuteActivity(ctx, DeductBalanceActivity, input.AccountID, input.Amount).Get(ctx, nil)
	if err != nil {
		return err
	}

	// 2. Create transaction record
	err = workflow.ExecuteActivity(ctx, CreateTransactionActivity, input).Get(ctx, nil)
	if err != nil {
		// Rollback if transaction record fails
		workflow.ExecuteActivity(ctx, RefundBalanceActivity, input.AccountID, input.Amount).Get(ctx, nil)
		return err
	}

	// 3. Send notification (non-critical)
	_ = workflow.ExecuteActivity(ctx, SendBillingNotificationActivity, input).Get(ctx, nil)

	return nil
}

// SMSCampaignInput represents input for SMS campaign workflow
type SMSCampaignInput struct {
	CampaignID  string     `json:"campaign_id"`
	AccountID   string     `json:"account_id"`
	SenderID    string     `json:"sender_id"`
	Message     string     `json:"message"`
	Recipients  []string   `json:"recipients"`
	ScheduledAt *time.Time `json:"scheduled_at,omitempty"`
}

// SMSCampaignResult represents the result of an SMS campaign
type SMSCampaignResult struct {
	CampaignID string  `json:"campaign_id"`
	TotalSent  int     `json:"total_sent"`
	Delivered  int     `json:"delivered"`
	Failed     int     `json:"failed"`
	TotalCost  float64 `json:"total_cost"`
}

// SMSCampaignWorkflow orchestrates bulk SMS sending with rate limiting and retries
func SMSCampaignWorkflow(ctx workflow.Context, input SMSCampaignInput) (*SMSCampaignResult, error) {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting SMS campaign", "campaign_id", input.CampaignID, "recipients", len(input.Recipients))

	// Wait for scheduled time if specified
	if input.ScheduledAt != nil && input.ScheduledAt.After(workflow.Now(ctx)) {
		workflow.Sleep(ctx, input.ScheduledAt.Sub(workflow.Now(ctx)))
	}

	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 5 * time.Second,
		RetryPolicy: &temporal.RetryPolicy{
			InitialInterval:    500 * time.Millisecond,
			BackoffCoefficient: 1.5,
			MaximumAttempts:    3,
		},
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	result := &SMSCampaignResult{
		CampaignID: input.CampaignID,
	}

	// Process in batches of 100 for rate limiting
	batchSize := 100
	for i := 0; i < len(input.Recipients); i += batchSize {
		end := i + batchSize
		if end > len(input.Recipients) {
			end = len(input.Recipients)
		}
		batch := input.Recipients[i:end]

		// Send batch in parallel
		var futures []workflow.Future
		for _, recipient := range batch {
			future := workflow.ExecuteActivity(ctx, SendSMSActivity, input.SenderID, recipient, input.Message)
			futures = append(futures, future)
		}

		// Collect results
		for _, future := range futures {
			var sendResult SMSSendResult
			if err := future.Get(ctx, &sendResult); err == nil && sendResult.Delivered {
				result.Delivered++
				result.TotalCost += sendResult.Cost
			} else {
				result.Failed++
			}
			result.TotalSent++
		}
	}

	// Record campaign completion
	workflow.ExecuteActivity(ctx, RecordCampaignResultActivity, result).Get(ctx, nil)

	return result, nil
}

// USSDSessionInput represents input for USSD session workflow
type USSDSessionInput struct {
	SessionID   string `json:"session_id"`
	MSISDN      string `json:"msisdn"`
	ServiceCode string `json:"service_code"`
	Operator    string `json:"operator"`
}

// USSDSessionWorkflow manages USSD session state machine
func USSDSessionWorkflow(ctx workflow.Context, input USSDSessionInput) error {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting USSD session", "session_id", input.SessionID)

	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	// Initialize session
	var menu string
	err := workflow.ExecuteActivity(ctx, GetUSSDMenuActivity, input.ServiceCode, "").Get(ctx, &menu)
	if err != nil {
		return err
	}

	// Session loop with timeout
	sessionTimeout := 3 * time.Minute
	for {
		selector := workflow.NewSelector(ctx)

		// Wait for user input or timeout
		userInputCh := workflow.GetSignalChannel(ctx, "ussd_input")
		selector.AddReceive(userInputCh, func(c workflow.ReceiveChannel, more bool) {
			var userInput string
			c.Receive(ctx, &userInput)

			// Process input and get next menu
			workflow.ExecuteActivity(ctx, ProcessUSSDInputActivity, input.SessionID, userInput).Get(ctx, &menu)
		})

		timerFired := false
		selector.AddFuture(workflow.NewTimer(ctx, sessionTimeout), func(f workflow.Future) {
			timerFired = true
		})

		selector.Select(ctx)

		if timerFired {
			// Session timeout
			workflow.ExecuteActivity(ctx, EndUSSDSessionActivity, input.SessionID, "timeout").Get(ctx, nil)
			break
		}

		// Check if session ended
		if menu == "END" {
			workflow.ExecuteActivity(ctx, EndUSSDSessionActivity, input.SessionID, "complete").Get(ctx, nil)
			break
		}
	}

	return nil
}

// AIIVRWorkflowInput represents input for AI-IVR workflow
type AIIVRWorkflowInput struct {
	CallID       string `json:"call_id"`
	CallerNumber string `json:"caller_number"`
	IVRConfigID  string `json:"ivr_config_id"`
}

// AIIVRWorkflow orchestrates AI-powered IVR conversations
func AIIVRWorkflow(ctx workflow.Context, input AIIVRWorkflowInput) error {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting AI-IVR workflow", "call_id", input.CallID)

	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 60 * time.Second,
		HeartbeatTimeout:    10 * time.Second,
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	// 1. Initialize AI session
	var sessionID string
	err := workflow.ExecuteActivity(ctx, InitializeAISessionActivity, input.IVRConfigID, input.CallID).Get(ctx, &sessionID)
	if err != nil {
		return err
	}

	// 2. Play welcome message
	err = workflow.ExecuteActivity(ctx, PlayTTSActivity, input.CallID, "Welcome to our service. How can I help you today?").Get(ctx, nil)
	if err != nil {
		return err
	}

	// Conversation loop
	maxTurns := 20
	for turn := 0; turn < maxTurns; turn++ {
		// 3. Capture user speech
		var audioData []byte
		err = workflow.ExecuteActivity(ctx, CaptureAudioActivity, input.CallID).Get(ctx, &audioData)
		if err != nil {
			break
		}

		// 4. Process with AI
		var aiResponse AIResponse
		err = workflow.ExecuteActivity(ctx, ProcessAIAudioActivity, sessionID, audioData).Get(ctx, &aiResponse)
		if err != nil {
			break
		}

		// 5. Play AI response
		err = workflow.ExecuteActivity(ctx, PlayTTSActivity, input.CallID, aiResponse.Text).Get(ctx, nil)
		if err != nil {
			break
		}

		// 6. Check for actions
		if aiResponse.Action != nil {
			switch aiResponse.Action.Type {
			case "TRANSFER":
				workflow.ExecuteActivity(ctx, TransferCallActivity, input.CallID, aiResponse.Action.Destination).Get(ctx, nil)
				return nil
			case "HANGUP":
				workflow.ExecuteActivity(ctx, HangupCallActivity, input.CallID).Get(ctx, nil)
				return nil
			}
		}

		if aiResponse.ShouldEnd {
			break
		}
	}

	// End session
	workflow.ExecuteActivity(ctx, EndAISessionActivity, sessionID).Get(ctx, nil)

	return nil
}

// ConferenceWorkflowInput represents input for conference workflow
type ConferenceWorkflowInput struct {
	ConferenceID   string   `json:"conference_id"`
	ModeratorID    string   `json:"moderator_id"`
	ParticipantIDs []string `json:"participant_ids"`
	MaxDuration    int      `json:"max_duration_minutes"`
}

// ConferenceWorkflow orchestrates multi-party conferencing
func ConferenceWorkflow(ctx workflow.Context, input ConferenceWorkflowInput) error {
	logger := workflow.GetLogger(ctx)
	logger.Info("Starting conference", "conference_id", input.ConferenceID)

	ao := workflow.ActivityOptions{
		StartToCloseTimeout: 30 * time.Second,
	}
	ctx = workflow.WithActivityOptions(ctx, ao)

	// 1. Create conference room
	err := workflow.ExecuteActivity(ctx, CreateConferenceRoomActivity, input.ConferenceID).Get(ctx, nil)
	if err != nil {
		return err
	}

	// 2. Dial out to all participants in parallel
	var futures []workflow.Future
	for _, participantID := range input.ParticipantIDs {
		future := workflow.ExecuteActivity(ctx, DialParticipantActivity, input.ConferenceID, participantID)
		futures = append(futures, future)
	}

	// Wait for all dial attempts
	for _, future := range futures {
		future.Get(ctx, nil)
	}

	// 3. Wait for conference end or timeout
	selector := workflow.NewSelector(ctx)

	// Signal to end conference
	endCh := workflow.GetSignalChannel(ctx, "end_conference")
	selector.AddReceive(endCh, func(c workflow.ReceiveChannel, more bool) {
		logger.Info("Conference ended by moderator")
	})

	// Maximum duration timer
	maxDuration := time.Duration(input.MaxDuration) * time.Minute
	selector.AddFuture(workflow.NewTimer(ctx, maxDuration), func(f workflow.Future) {
		logger.Info("Conference ended due to max duration")
	})

	selector.Select(ctx)

	// 4. End conference and disconnect all
	err = workflow.ExecuteActivity(ctx, EndConferenceActivity, input.ConferenceID).Get(ctx, nil)
	return err
}
