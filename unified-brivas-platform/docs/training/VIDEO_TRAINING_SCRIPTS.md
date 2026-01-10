# Voice-Switch-IM Video Training Scripts

## Video Training Curriculum

This document contains scripts and storyboards for video training materials across all user categories.

---

## Table of Contents

### Administrator Training Series
1. [ADM-01: Platform Overview](#adm-01-platform-overview)
2. [ADM-02: Carrier Management](#adm-02-carrier-management)
3. [ADM-03: Route Configuration](#adm-03-route-configuration)
4. [ADM-04: Security & Fraud Prevention](#adm-04-security--fraud-prevention)
5. [ADM-05: Monitoring & Analytics](#adm-05-monitoring--analytics)

### Reseller Training Series
6. [RES-01: Getting Started as a Reseller](#res-01-getting-started-as-a-reseller)
7. [RES-02: Customer Management](#res-02-customer-management)
8. [RES-03: Rate Plans & Pricing](#res-03-rate-plans--pricing)
9. [RES-04: Billing & Invoicing](#res-04-billing--invoicing)

### Business User Training Series
10. [BIZ-01: Setting Up Your Business Phone System](#biz-01-setting-up-your-business-phone-system)
11. [BIZ-02: Managing Extensions](#biz-02-managing-extensions)
12. [BIZ-03: Auto-Attendant Configuration](#biz-03-auto-attendant-configuration)
13. [BIZ-04: Call Queues & Ring Groups](#biz-04-call-queues--ring-groups)

### End User Training Series
14. [USR-01: Making Your First Call](#usr-01-making-your-first-call)
15. [USR-02: Managing Your Account](#usr-02-managing-your-account)
16. [USR-03: Mobile App Setup](#usr-03-mobile-app-setup)

---

# Administrator Training Series

## ADM-01: Platform Overview

**Duration:** 8 minutes
**Target Audience:** System Administrators
**Prerequisites:** Admin portal access

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: Voice-Switch-IM logo with title "Administrator Training: Platform Overview"
Audio: Brief intro music

[SCENE 2: Welcome]
Duration: 20 seconds
Visual: Instructor on camera
Audio/Narration:
"Welcome to Voice-Switch-IM Administrator Training. In this video, you'll learn
about the platform architecture, key components, and how to navigate the
admin dashboard. By the end, you'll understand the system's capabilities
and be ready to start configuring your VoIP infrastructure."

[SCENE 3: Platform Architecture]
Duration: 90 seconds
Visual: Animated architecture diagram
Audio/Narration:
"Voice-Switch-IM is built on a scalable microservices architecture.
Let's walk through the key components:

[Animate: API Servers]
First, we have the API servers. These handle all REST API requests from
the web interface, mobile apps, and external integrations. They're
stateless and can scale horizontally to handle increased load.

[Animate: Database Layer]
Next is the database layer. We use PostgreSQL for persistent storage
of carriers, routes, accounts, and CDRs. For high-volume deployments,
YugabyteDB provides distributed SQL capabilities.

[Animate: Cache Layer]
The cache layer uses Redis or DragonflyDB to store frequently accessed
data like rate lookups and session information, reducing database load
and improving response times.

[Animate: Analytics]
Finally, kdb+ powers our real-time analytics engine, processing
millions of CDRs per second for instant traffic insights."

[SCENE 4: Dashboard Tour]
Duration: 120 seconds
Visual: Screen recording of admin dashboard
Audio/Narration:
"Let's explore the admin dashboard.

[Navigate to Dashboard]
When you log in, you'll see the main dashboard showing key metrics:
- Active carriers and their status
- Total routes configured
- Today's call volume
- Real-time traffic graph

[Click on Navigation]
The left sidebar provides quick access to all sections:
- Carriers: Manage your upstream and downstream carriers
- Routes: Configure call routing rules
- Accounts: Manage user and reseller accounts
- Billing: Handle rate plans and invoicing
- CDRs: View detailed call records
- Analytics: Access traffic and quality reports
- Security: Configure fraud prevention and access controls
- Settings: System-wide configuration

[Show Widgets]
Each dashboard widget is interactive. Click on any metric to drill
down into detailed reports. You can customize the dashboard layout
by dragging widgets to your preferred positions."

[SCENE 5: Key Features Overview]
Duration: 90 seconds
Visual: Feature highlight graphics
Audio/Narration:
"Voice-Switch-IM provides comprehensive VoIP management:

[Feature 1 - Animated icon]
Carrier Management: Connect to multiple upstream carriers with
automatic failover and load balancing.

[Feature 2 - Animated icon]
Intelligent Routing: LCR, quality-based, and time-based routing
algorithms optimize call delivery.

[Feature 3 - Animated icon]
Real-Time Billing: Prepaid and postpaid billing with instant
balance updates and automatic low-balance alerts.

[Feature 4 - Animated icon]
Security: IP ACLs, fraud detection rules, and comprehensive
audit logging protect your platform.

[Feature 5 - Animated icon]
Analytics: kdb+ powered analytics provide millisecond-latency
queries across billions of CDRs."

[SCENE 6: Next Steps]
Duration: 30 seconds
Visual: Course outline with checkmarks
Audio/Narration:
"In the next videos, we'll dive deep into each feature:
- Video 2: Carrier Management
- Video 3: Route Configuration
- Video 4: Security Setup
- Video 5: Monitoring & Analytics

Click the next video to continue, or visit our knowledge base
for additional resources. Thanks for watching!"

[SCENE 7: End Card]
Duration: 5 seconds
Visual: Logo, "Next Video: Carrier Management" button
Audio: Outro music
```

### Production Notes
- Use clean, modern graphics with brand colors
- Screen recordings at 1080p minimum
- Include closed captions
- Add chapter markers for each scene

---

## ADM-02: Carrier Management

**Duration:** 12 minutes
**Target Audience:** System Administrators
**Prerequisites:** ADM-01

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: "Administrator Training: Carrier Management"

[SCENE 2: Introduction]
Duration: 30 seconds
Visual: Instructor + carrier network diagram
Audio/Narration:
"In this video, you'll learn how to add, configure, and manage carriers
in Voice-Switch-IM. We'll cover authentication methods, capacity settings,
codec configuration, and monitoring carrier performance."

[SCENE 3: Understanding Carriers]
Duration: 60 seconds
Visual: Animated diagram showing carrier relationships
Audio/Narration:
"Carriers are your interconnection points to the PSTN and other VoIP networks.

[Animate: Upstream carrier]
Upstream carriers, or vendors, terminate your outbound calls to destinations.
You pay them for minutes used.

[Animate: Downstream carrier]
Downstream carriers, or customers, send traffic to you for termination.
They pay you for minutes.

[Animate: Both directions]
Some carriers are bidirectional, handling both inbound and outbound traffic."

[SCENE 4: Adding a New Carrier - Demo]
Duration: 180 seconds
Visual: Screen recording with callouts
Audio/Narration:
"Let's add a new carrier. I'll walk through each step.

[Navigate: Carriers > Add New]
Click 'Add New Carrier' to open the creation form.

[Fill: Basic Information]
Enter the carrier name - make it descriptive, like 'Acme Telecom - US'.
Set the IP address where we'll send traffic, and the SIP port, typically 5060.
Choose the transport protocol - UDP is most common, but TLS adds encryption.

[Fill: Authentication]
For authentication, you have three options:
- IP-based: Traffic is allowed from whitelisted IPs only
- Digest: Username and password authentication
- TLS Certificate: Most secure, uses client certificates

For this demo, we'll use IP-based authentication.

[Fill: Capacity Settings]
Set the maximum concurrent calls this carrier can handle.
Set the CPS limit to prevent overwhelming the carrier.
These limits protect both your platform and the carrier's infrastructure.

[Fill: Codec Configuration]
Prioritize codecs based on your agreement with the carrier.
G.729 uses low bandwidth but requires licensing.
G.711 is uncompressed and widely supported.
Click and drag to reorder codec priority.

[Click: Save]
Click Save to create the carrier. It's now active and ready for routing."

[SCENE 5: Carrier Status Management]
Duration: 90 seconds
Visual: Screen recording + status diagram
Audio/Narration:
"Managing carrier status is crucial for maintaining service quality.

[Show status dropdown]
Carriers can be in one of four states:
- Active: Accepting traffic normally
- Inactive: Manually disabled, no traffic sent
- Suspended: Disabled due to payment or compliance issues
- Testing: Only receives test traffic

[Demonstrate status change]
To change status, click the status badge and select the new state.
When setting to Inactive or Suspended, traffic automatically fails
over to the next available route.

[Show bulk operations]
For multiple carriers, use the bulk action checkbox to change
status for several carriers at once."

[SCENE 6: Performance Monitoring]
Duration: 90 seconds
Visual: Analytics dashboard + graphs
Audio/Narration:
"Monitor carrier performance to ensure quality service.

[Navigate: Carrier > Stats]
Click on any carrier to view its statistics. You'll see:

[Highlight metrics]
- ASR (Answer Seizure Ratio): What percentage of calls are answered?
  Target above 50% for most destinations.

- ACD (Average Call Duration): How long are calls lasting?
  Low ACD might indicate quality issues.

- PDD (Post Dial Delay): How quickly do calls connect?
  Target under 3 seconds.

[Show trend graph]
The trend graph shows these metrics over time. Look for sudden
drops that might indicate carrier issues.

[Show alerts]
Configure alerts to notify you when metrics fall below thresholds."

[SCENE 7: Troubleshooting Tips]
Duration: 60 seconds
Visual: Troubleshooting flowchart
Audio/Narration:
"When carrier issues arise, follow this troubleshooting process:

[Step 1]
First, check the carrier status. Is it Active?

[Step 2]
Verify IP connectivity using the built-in ping test.

[Step 3]
Check recent CDRs for SIP error codes. 403 means authentication failed,
408 means timeout, 503 means carrier overloaded.

[Step 4]
Review the carrier's rate deck - the destination might not be covered.

[Step 5]
Contact the carrier's NOC if issues persist."

[SCENE 8: Summary]
Duration: 30 seconds
Visual: Key points summary
Audio/Narration:
"You've learned how to add carriers, configure authentication and capacity,
and monitor performance. In the next video, we'll use these carriers
to build routing rules."
```

---

## ADM-03: Route Configuration

**Duration:** 15 minutes
**Target Audience:** System Administrators
**Prerequisites:** ADM-02

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: "Administrator Training: Route Configuration"

[SCENE 2: Introduction]
Duration: 30 seconds
Audio/Narration:
"Routing is the heart of any softswitch. In this video, you'll learn
how to create routes, understand routing algorithms, and implement
Least Cost Routing for optimal call delivery."

[SCENE 3: Routing Concepts]
Duration: 120 seconds
Visual: Animated routing diagram
Audio/Narration:
"When a call comes in, the routing engine determines which carrier
should handle it. Let's understand the key concepts:

[Animate: Prefix matching]
Routes are matched by prefix. When a call goes to 12125551234,
the system looks for routes matching:
- 12125551234 (exact match)
- 1212555123
- 121255512
- 12125551
... and so on, until it finds a match.

The longest matching prefix wins, ensuring specific routes
take priority over general ones.

[Animate: Multiple routes]
Multiple routes can match the same prefix. The routing algorithm
determines which route to use based on priority, cost, or quality.

[Animate: Failover]
If the primary route fails, the system automatically tries
the next route in the list, ensuring call completion."

[SCENE 4: Creating Routes - Demo]
Duration: 180 seconds
Visual: Screen recording with annotations
Audio/Narration:
"Let's create routes for US destinations.

[Navigate: Routes > Add New]
Click 'Add New Route' to begin.

[Fill: Basic Info]
Name the route descriptively: 'US Domestic - Premium'
Enter the prefix: '1' for all US numbers
Select the carrier that will handle this traffic

[Fill: Priority and Rates]
Set priority to 1 for your primary route
Enter the cost per minute: 0.008 USD
Set billing increment: 6 seconds is standard

[Fill: Scheduling]
Set effective date for when this route becomes active
Optionally set an expiry date for promotional rates

[Click: Save]
Save the route. Let's add a backup route.

[Create second route]
Add another route with the same prefix
Use a different carrier
Set priority to 2
This becomes our failover route"

[SCENE 5: Routing Algorithms]
Duration: 120 seconds
Visual: Algorithm comparison graphics
Audio/Narration:
"Voice-Switch-IM supports multiple routing algorithms:

[LCR Animation]
Least Cost Routing selects the cheapest carrier. Great for
maximizing margins, but doesn't consider quality.

[Quality Animation]
Quality-based routing prioritizes carriers with best ASR and ACD.
Choose this when quality matters more than cost.

[Priority Animation]
Priority routing uses your assigned priority values. Simple and
predictable, ideal for contractual commitments.

[Weight Animation]
Weighted routing distributes traffic proportionally. Send 70%
to carrier A and 30% to carrier B.

[Round Robin Animation]
Round Robin cycles through carriers sequentially. Each carrier
gets equal traffic.

[Failover Animation]
Failover only uses secondary routes when primary fails. Minimum
traffic to backup carriers.

You can configure the algorithm in Settings > Routing Engine."

[SCENE 6: LCR Deep Dive]
Duration: 120 seconds
Visual: LCR calculation walkthrough
Audio/Narration:
"Let's examine how LCR calculates the best route.

[Show formula]
The LCR score combines cost and quality:
Score = (1 - Cost_Weight) × Quality + Cost_Weight × Cost_Score

[Example calculation]
For a call to UK mobile:
- Carrier A: $0.015/min, 75% ASR
- Carrier B: $0.018/min, 82% ASR
- Carrier C: $0.012/min, 68% ASR

With 70% cost weight:
- Carrier A: 0.3 × 0.75 + 0.7 × 0.80 = 0.785
- Carrier B: 0.3 × 0.82 + 0.7 × 0.67 = 0.715
- Carrier C: 0.3 × 0.68 + 0.7 × 1.00 = 0.904

Carrier C wins on cost, but watch for quality drops!"

[SCENE 7: Route Testing]
Duration: 60 seconds
Visual: Test interface demo
Audio/Narration:
"Always test routes before going live.

[Navigate: Routes > Test]
Enter a test number to see which routes match
Review the route selection and scoring
Make a test call to verify audio quality
Check the CDR to confirm billing accuracy"

[SCENE 8: Summary]
Duration: 30 seconds
Visual: Key takeaways
Audio/Narration:
"You now understand route creation, matching, and algorithms.
Next, we'll cover security configuration to protect your platform."
```

---

## ADM-04: Security & Fraud Prevention

**Duration:** 10 minutes
**Target Audience:** System Administrators
**Prerequisites:** ADM-03

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: "Administrator Training: Security & Fraud Prevention"

[SCENE 2: Introduction]
Duration: 30 seconds
Audio/Narration:
"VoIP fraud costs the industry billions annually. In this video,
you'll learn to protect your platform with IP access controls,
fraud detection rules, and security best practices."

[SCENE 3: IP Access Control]
Duration: 120 seconds
Visual: Screen recording + diagrams
Audio/Narration:
"IP ACLs are your first line of defense.

[Navigate: Security > IP ACLs]
The whitelist contains IPs allowed to send traffic.
The blacklist blocks known bad actors.

[Demo: Add whitelist entry]
Add customer IPs to the whitelist:
- Enter the IP address or CIDR range
- Add a description for reference
- Set to ALLOW

[Demo: Add blacklist entry]
Block malicious IPs:
- Enter the offending IP
- Add the reason for blocking
- Set to DENY

[Show auto-block]
Enable auto-blocking to automatically ban IPs that
trigger security rules, like too many failed registrations."

[SCENE 4: Fraud Detection Rules]
Duration: 180 seconds
Visual: Rule configuration interface
Audio/Narration:
"Fraud detection rules identify suspicious patterns.

[Navigate: Security > Fraud Rules]
Let's configure common fraud scenarios:

[Rule 1: High Volume]
Create a volume rule to detect unusual call quantities:
- Type: VOLUME
- Threshold: 1000 calls per hour
- Action: ALERT

This catches compromised accounts making mass calls.

[Rule 2: Expensive Destinations]
Block calls to high-cost destinations:
- Type: DESTINATION
- Prefixes: 881, 882, 883 (satellite)
- Action: BLOCK

Fraudsters target expensive destinations for profit.

[Rule 3: Velocity]
Detect rapid-fire calling:
- Type: VELOCITY
- Threshold: 100 calls per minute
- Action: LIMIT

Legitimate users rarely make 100 calls per minute.

[Rule 4: Geographic]
Flag unusual geographic patterns:
- Type: GEOGRAPHIC
- Alert when same account calls 10+ countries in an hour"

[SCENE 5: Responding to Fraud]
Duration: 90 seconds
Visual: Alert dashboard + response workflow
Audio/Narration:
"When fraud is detected, act quickly.

[Show alert dashboard]
The fraud dashboard shows active alerts with severity.
Red indicates critical issues requiring immediate action.

[Response workflow]
Step 1: Review the alert details and call patterns
Step 2: Determine if it's legitimate or fraudulent
Step 3: Take action - block the account or IP
Step 4: Document the incident
Step 5: Implement rules to prevent recurrence

[Show account suspension]
To suspend a compromised account immediately,
click Suspend on the account page."

[SCENE 6: Best Practices]
Duration: 60 seconds
Visual: Security checklist graphic
Audio/Narration:
"Follow these security best practices:

1. Require strong passwords for all accounts
2. Enable two-factor authentication for admins
3. Review access logs weekly
4. Keep fraud rules updated with new patterns
5. Monitor unusual traffic spikes
6. Audit carrier connections regularly
7. Keep systems patched and updated"

[SCENE 7: Summary]
Duration: 30 seconds
Audio/Narration:
"You've learned to configure IP ACLs, fraud detection rules,
and respond to security incidents. In our final admin video,
we'll cover monitoring and analytics."
```

---

## ADM-05: Monitoring & Analytics

**Duration:** 10 minutes
**Target Audience:** System Administrators
**Prerequisites:** ADM-04

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: "Administrator Training: Monitoring & Analytics"

[SCENE 2: Introduction]
Duration: 30 seconds
Audio/Narration:
"Effective monitoring ensures service quality and helps identify
issues before they impact customers. Let's explore the analytics
capabilities powered by kdb+."

[SCENE 3: Real-Time Dashboard]
Duration: 120 seconds
Visual: Live dashboard demo
Audio/Narration:
"The real-time dashboard shows current system status.

[Highlight: Active calls]
The active calls widget shows current concurrent calls.
Click to see individual call details.

[Highlight: CPS gauge]
Calls per second indicates current load.
Spikes might indicate traffic surges or attacks.

[Highlight: ASR/ACD]
Live ASR and ACD help identify quality issues immediately.
A sudden ASR drop often indicates carrier problems.

[Highlight: Traffic graph]
The traffic graph shows call volume over time.
Identify peak hours and plan capacity accordingly."

[SCENE 4: kdb+ Analytics]
Duration: 120 seconds
Visual: Analytics queries demo
Audio/Narration:
"kdb+ enables millisecond queries across massive datasets.

[Navigate: Analytics > Traffic]
Traffic analytics show aggregate statistics.
Filter by carrier, destination, or time range.

[Navigate: Analytics > Carriers]
Compare carrier performance side by side.
Identify which carriers deliver best quality for each destination.

[Navigate: Analytics > Destinations]
Destination analytics reveal traffic patterns.
See which countries generate most revenue.

[Navigate: Analytics > QoS]
Quality of Service metrics include MOS scores,
jitter, and packet loss for deeper troubleshooting."

[SCENE 5: Alerting Configuration]
Duration: 90 seconds
Visual: Alert setup interface
Audio/Narration:
"Configure alerts to catch issues proactively.

[Navigate: Settings > Alerts]
Create alert rules for key metrics:

[Demo: ASR Alert]
- Metric: ASR
- Condition: Below 40%
- Duration: 5 minutes
- Notification: Email + SMS

[Demo: Capacity Alert]
- Metric: Concurrent calls
- Condition: Above 90% capacity
- Notification: Slack webhook

[Show notification history]
Review triggered alerts in the notification history.
Acknowledge and resolve alerts as issues are fixed."

[SCENE 6: Reports]
Duration: 90 seconds
Visual: Report generation interface
Audio/Narration:
"Generate reports for stakeholders and analysis.

[Navigate: Reports > Generate]
Select report type:
- Traffic Summary
- Revenue Report
- Quality Report
- CDR Export

Set the date range and filters.
Schedule recurring reports for automated delivery.

[Show sample report]
Reports include charts, tables, and summary statistics.
Export as PDF for presentations or CSV for analysis."

[SCENE 7: Series Conclusion]
Duration: 60 seconds
Visual: Course completion certificate
Audio/Narration:
"Congratulations! You've completed the Administrator Training Series.

You've learned to:
- Navigate the admin platform
- Manage carriers and routes
- Configure security and fraud prevention
- Monitor system performance

Continue your learning with our advanced topics:
- API integration
- High availability setup
- Multi-tenant configuration

Visit our knowledge base for additional resources.
Thank you for choosing Voice-Switch-IM!"
```

---

# Reseller Training Series

## RES-01: Getting Started as a Reseller

**Duration:** 10 minutes
**Target Audience:** Reseller Partners
**Prerequisites:** None

### Script

```
[SCENE 1: Title Card]
Duration: 5 seconds
Visual: "Reseller Training: Getting Started"

[SCENE 2: Welcome]
Duration: 45 seconds
Audio/Narration:
"Welcome to the Voice-Switch-IM Reseller Program! As a reseller,
you can build your own telecom business using our enterprise
infrastructure. In this video, you'll learn to navigate your
portal, understand your account, and prepare for success."

[SCENE 3: Reseller Portal Tour]
Duration: 150 seconds
Visual: Screen recording of reseller portal
Audio/Narration:
"Let's explore your reseller portal.

[Login screen]
Log in with your reseller credentials at your dedicated URL.

[Dashboard overview]
Your dashboard shows key business metrics:
- Active customers: How many accounts you have
- Revenue: Your billing to customers
- Margin: Your profit after costs
- Minutes: Total traffic volume

[Navigation]
The sidebar provides access to:
- Customers: Manage your sub-accounts
- Rate Plans: Create and manage pricing
- Routes: View available destinations
- CDRs: Access call records
- Invoices: Billing to and from
- Reports: Business analytics
- Settings: Portal configuration

[Balance section]
Your balance shows available credit with us.
Credit limit shows your maximum exposure."

[SCENE 4: Understanding Your Rates]
Duration: 90 seconds
Visual: Rate comparison diagrams
Audio/Narration:
"Your success depends on understanding the rate structure.

[Diagram: Buy vs Sell]
Buy rates: What you pay us (wholesale)
Sell rates: What you charge customers (retail)
Margin: Sell - Buy = Your profit

[Example]
US calls: You pay $0.008/min
You charge: $0.012/min
Your margin: $0.004/min (33%)

On 100,000 minutes:
- Customer pays you: $1,200
- You pay us: $800
- Your profit: $400"

[SCENE 5: First Steps Checklist]
Duration: 60 seconds
Visual: Animated checklist
Audio/Narration:
"Complete these steps to get started:

☐ Review available routes and rates
☐ Create your first rate plan
☐ Set up your white-label branding
☐ Add your first customer
☐ Make test calls to verify quality
☐ Configure billing preferences

Let's tackle each in the upcoming videos."

[SCENE 6: Support Resources]
Duration: 30 seconds
Audio/Narration:
"You're not alone. Access support through:
- Live chat in your portal
- Email: reseller-support@voiceswitch.com
- Your dedicated account manager
- Knowledge base articles

Next video: Managing your customers."
```

---

## RES-02: Customer Management

**Duration:** 12 minutes
**Target Audience:** Reseller Partners
**Prerequisites:** RES-01

[Abbreviated script structure - follows same pattern]

### Key Scenes:
1. Creating customers
2. Customer types and settings
3. Assigning rate plans
4. Managing customer status
5. Bulk operations
6. Customer support tips

---

## RES-03: Rate Plans & Pricing

**Duration:** 10 minutes
**Target Audience:** Reseller Partners
**Prerequisites:** RES-02

### Key Scenes:
1. Rate plan concepts
2. Creating custom rate plans
3. Markup strategies
4. Competitive pricing analysis
5. Rate plan assignment
6. Margin optimization

---

## RES-04: Billing & Invoicing

**Duration:** 8 minutes
**Target Audience:** Reseller Partners
**Prerequisites:** RES-03

### Key Scenes:
1. Understanding billing cycles
2. Generating customer invoices
3. Payment collection
4. Your invoices from platform
5. Reconciliation
6. Dispute handling

---

# Business User Training Series

## BIZ-01: Setting Up Your Business Phone System

**Duration:** 12 minutes
**Target Audience:** Business Administrators
**Prerequisites:** None

### Key Scenes:
1. Welcome and account overview
2. Company settings configuration
3. Phone system architecture
4. Call flow design
5. Number management
6. Testing your setup

---

## BIZ-02: Managing Extensions

**Duration:** 10 minutes
**Target Audience:** Business Administrators
**Prerequisites:** BIZ-01

### Key Scenes:
1. Extension concepts
2. Creating extensions
3. User permissions
4. Device registration
5. Extension features
6. Bulk management

---

## BIZ-03: Auto-Attendant Configuration

**Duration:** 10 minutes
**Target Audience:** Business Administrators
**Prerequisites:** BIZ-02

### Key Scenes:
1. Auto-attendant overview
2. Recording greetings
3. Menu configuration
4. Multi-level IVR
5. After-hours handling
6. Testing and refinement

---

## BIZ-04: Call Queues & Ring Groups

**Duration:** 12 minutes
**Target Audience:** Business Administrators
**Prerequisites:** BIZ-03

### Key Scenes:
1. Queue vs ring group comparison
2. Creating call queues
3. Queue strategies
4. Creating ring groups
5. Agent management
6. Performance monitoring

---

# End User Training Series

## USR-01: Making Your First Call

**Duration:** 5 minutes
**Target Audience:** End Users
**Prerequisites:** None

### Script

```
[SCENE 1: Title Card]
Duration: 3 seconds
Visual: "User Training: Making Your First Call"

[SCENE 2: Welcome]
Duration: 20 seconds
Audio/Narration:
"Welcome to Voice-Switch-IM! Making calls is easy. This quick
video shows you how to use the web phone, mobile app, and
check your rates."

[SCENE 3: Web Phone Demo]
Duration: 90 seconds
Visual: Screen recording of web phone
Audio/Narration:
"The easiest way to call is using the web phone.

[Click: Web Phone]
Click the Web Phone button on your dashboard.

[Demo: Enter number]
Enter the number using your keyboard or click the dial pad.
For international calls, include the country code.

[Demo: Click call]
Click the green call button to connect.
You'll hear ringing, then the call connects.

[Demo: During call]
During the call, you can:
- Mute your microphone
- Put the call on hold
- Transfer to another number
- End the call

[Demo: End call]
Click the red button to hang up."

[SCENE 4: Checking Rates]
Duration: 45 seconds
Visual: Rate lookup interface
Audio/Narration:
"Before international calls, check the rate.

[Navigate: Rates]
Go to Rates and search for your destination.
You'll see the per-minute cost.

[Example]
UK landlines: $0.015/min
UK mobile: $0.025/min
A 10-minute call to UK mobile costs $0.25"

[SCENE 5: Mobile App Preview]
Duration: 30 seconds
Audio/Narration:
"Want to call from your phone? Download our mobile app.
We'll cover setup in the next video.

Start making calls and save on your phone bill!"
```

---

## USR-02: Managing Your Account

**Duration:** 6 minutes
**Target Audience:** End Users
**Prerequisites:** USR-01

### Key Scenes:
1. Dashboard overview
2. Adding credit
3. Viewing call history
4. Account settings
5. Notifications
6. Getting help

---

## USR-03: Mobile App Setup

**Duration:** 5 minutes
**Target Audience:** End Users
**Prerequisites:** USR-02

### Key Scenes:
1. Downloading the app
2. Login and permissions
3. Making calls
4. Receiving calls
5. App settings
6. Troubleshooting tips

---

# Production Guidelines

## Video Specifications

| Aspect | Specification |
|--------|---------------|
| Resolution | 1920x1080 (1080p) minimum |
| Frame Rate | 30 fps |
| Format | MP4 (H.264) |
| Audio | AAC, 128kbps minimum |
| Captions | SRT/VTT files required |

## Branding Guidelines

- Use brand colors consistently
- Include logo in intro and outro
- Maintain professional tone
- Use approved fonts

## Accessibility Requirements

- Closed captions for all videos
- Audio descriptions for complex visuals
- High contrast graphics
- Clear, moderate speaking pace

## Review Process

1. Script review by product team
2. Draft video review
3. Accessibility review
4. Final approval
5. Publishing and distribution

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Training Department*
