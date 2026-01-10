# Voice-Switch-IM Retail Business Manual

## Version 2.0 | Small & Medium Business Guide

---

## Table of Contents

1. [Welcome](#welcome)
2. [Account Setup](#account-setup)
3. [Phone System Configuration](#phone-system-configuration)
4. [Managing Extensions](#managing-extensions)
5. [Auto-Attendant & IVR](#auto-attendant--ivr)
6. [Call Queues](#call-queues)
7. [Ring Groups](#ring-groups)
8. [Voicemail](#voicemail)
9. [DIDs & Phone Numbers](#dids--phone-numbers)
10. [Call Recording](#call-recording)
11. [Reports & Analytics](#reports--analytics)
12. [Billing](#billing)
13. [Mobile & Remote Work](#mobile--remote-work)
14. [Troubleshooting](#troubleshooting)

---

## 1. Welcome

### 1.1 Welcome to Voice-Switch-IM Business

Congratulations on choosing Voice-Switch-IM for your business communications! This manual will guide you through setting up and managing your business phone system.

### 1.2 What's Included

Your business account includes:

| Feature | Basic | Professional | Enterprise |
|---------|-------|--------------|------------|
| Extensions | 5 | 25 | Unlimited |
| DIDs | 1 | 5 | 20+ |
| Auto-Attendant | ✓ | ✓ | ✓ |
| Call Queues | - | 2 | 10+ |
| Ring Groups | 2 | 5 | Unlimited |
| Call Recording | - | ✓ | ✓ |
| Analytics | Basic | Advanced | Full |
| API Access | - | - | ✓ |

### 1.3 Quick Start Guide

```
Step 1: Log in to your business portal
Step 2: Configure your company settings
Step 3: Set up extensions for your team
Step 4: Configure your main phone number
Step 5: Create your auto-attendant greeting
Step 6: Start making and receiving calls!
```

---

## 2. Account Setup

### 2.1 Accessing Your Business Portal

```
URL: https://business.voiceswitch.com
Email: your-business-email@company.com
Password: Your secure password
```

### 2.2 Company Settings

Navigate to **Settings > Company Profile**

```yaml
Company Information:
  Business Name: ABC Company Inc.
  Industry: Professional Services
  Time Zone: America/New_York
  Business Hours:
    Monday-Friday: 9:00 AM - 5:00 PM
    Saturday: 10:00 AM - 2:00 PM
    Sunday: Closed

Contact Information:
  Main Number: +1 (555) 123-4567
  Support Email: support@abccompany.com
  Address: 123 Business Ave, New York, NY 10001
```

### 2.3 User Management

Add administrators and managers:

```
┌────────────────────────────────────────────────────────────┐
│  Team Members                                [+ Add User]  │
├────────────────────────────────────────────────────────────┤
│  Name           │ Email              │ Role    │ Status   │
├─────────────────┼────────────────────┼─────────┼──────────┤
│  John Smith     │ john@company.com   │ Admin   │ ✓ Active │
│  Jane Doe       │ jane@company.com   │ Manager │ ✓ Active │
│  Bob Wilson     │ bob@company.com    │ User    │ ✓ Active │
└─────────────────┴────────────────────┴─────────┴──────────┘

Roles:
  Admin   - Full access to all settings
  Manager - Manage extensions, view reports
  User    - Own extension settings only
```

---

## 3. Phone System Configuration

### 3.1 System Overview

```
                    ┌─────────────────┐
                    │  Main Number    │
                    │ (555) 123-4567  │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ Auto-Attendant  │
                    │  "Press 1..."   │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
   ┌────▼────┐         ┌────▼────┐         ┌────▼────┐
   │ Press 1 │         │ Press 2 │         │ Press 3 │
   │  Sales  │         │ Support │         │  Admin  │
   └────┬────┘         └────┬────┘         └────┬────┘
        │                   │                   │
   ┌────▼────┐         ┌────▼────┐         ┌────▼────┐
   │  Ring   │         │  Call   │         │  Ext    │
   │  Group  │         │  Queue  │         │  100    │
   └─────────┘         └─────────┘         └─────────┘
```

### 3.2 Call Flow Settings

Navigate to **Phone System > Call Flow**

```yaml
Incoming Call Handling:
  During Business Hours:
    Route to: Auto-Attendant
    Greeting: "Thank you for calling ABC Company..."

  After Hours:
    Route to: After-Hours Message
    Message: "Our office is currently closed..."
    Option: Press 1 for urgent matters → On-call phone

  Holidays:
    Route to: Holiday Message
    Message: "Happy Holidays! Our office is closed..."
```

---

## 4. Managing Extensions

### 4.1 Creating Extensions

Navigate to **Extensions > Add New**

```yaml
Extension Details:
  Extension Number: 101
  Display Name: John Smith
  Email: john@company.com
  Department: Sales

SIP Credentials:
  Username: 101_abc_company
  Password: [Auto-generated]
  Server: sip.voiceswitch.com

Call Settings:
  Caller ID (Internal): John Smith
  Caller ID (External): (555) 123-4567
  Voicemail: Enabled
  Call Recording: As needed
```

### 4.2 Extension Settings

Each extension can configure:

```
┌─────────────────────────────────────────────────────────────┐
│  Extension 101 - John Smith                                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Status: 🟢 Available    [▼ Change Status]                  │
│                                                             │
│  Call Handling:                                             │
│  ├─ Ring Time: 20 seconds                                   │
│  ├─ If Busy: Forward to Voicemail                          │
│  ├─ If No Answer: Forward to Voicemail                     │
│  └─ If Unavailable: Forward to Reception (100)             │
│                                                             │
│  Features:                                                  │
│  ├─ ☑ Voicemail                                            │
│  ├─ ☑ Call Waiting                                         │
│  ├─ ☑ Call Transfer                                        │
│  ├─ ☐ Do Not Disturb                                       │
│  └─ ☐ Call Recording (all calls)                           │
│                                                             │
│  Devices:                                                   │
│  ├─ Desk Phone: Yealink T46S    ✓ Registered               │
│  ├─ Mobile App: iPhone          ✓ Registered               │
│  └─ Softphone: Zoiper           ○ Not registered           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4.3 Bulk Extension Setup

For larger teams, use CSV import:

```csv
extension,name,email,department,voicemail
101,John Smith,john@company.com,Sales,true
102,Jane Doe,jane@company.com,Sales,true
103,Bob Wilson,bob@company.com,Support,true
104,Alice Brown,alice@company.com,Support,true
105,Reception,reception@company.com,Admin,true
```

---

## 5. Auto-Attendant & IVR

### 5.1 Setting Up Auto-Attendant

Navigate to **Phone System > Auto-Attendant**

```yaml
Main Greeting:
  Type: ● Text-to-Speech  ○ Upload Recording  ○ Record Now

  Script:
  "Thank you for calling ABC Company.
   For Sales, press 1.
   For Support, press 2.
   For Accounting, press 3.
   To reach an extension directly, press 4.
   For our company directory, press 9.
   To speak with a receptionist, press 0 or stay on the line."

Menu Options:
  Press 1 → Ring Group: Sales Team
  Press 2 → Call Queue: Support Queue
  Press 3 → Extension: 110 (Accounting)
  Press 4 → Extension Dialing
  Press 9 → Company Directory
  Press 0 → Extension: 100 (Reception)
  Timeout → Extension: 100 (Reception)

Settings:
  Menu Timeout: 10 seconds
  Max Retries: 3
  Invalid Key: "Sorry, that's not a valid option. Please try again."
```

### 5.2 Multi-Level IVR

For complex organizations:

```
Level 1: Language Selection
  ├─ Press 1: English → Level 2 (English)
  └─ Press 2: Spanish → Level 2 (Spanish)

Level 2: Department Selection
  ├─ Press 1: Sales
  │   ├─ Press 1: New Customers → Sales Queue
  │   └─ Press 2: Existing Customers → Account Managers
  ├─ Press 2: Support
  │   ├─ Press 1: Technical Support → Tech Queue
  │   └─ Press 2: Billing → Billing Queue
  └─ Press 0: Operator
```

### 5.3 After-Hours Handling

```yaml
After Hours Menu:
  Greeting: "You've reached ABC Company after business hours.
            Our office hours are Monday through Friday,
            9 AM to 5 PM Eastern Time."

  Options:
    Press 1: Leave voicemail for Sales
    Press 2: Leave voicemail for Support
    Press 3: Emergency on-call (forward to mobile)
    Default: General voicemail box
```

---

## 6. Call Queues

### 6.1 Creating a Call Queue

Navigate to **Phone System > Call Queues > Add New**

```yaml
Queue Configuration:
  Name: Customer Support
  Extension: 200

Agents:
  - Extension 103 (Bob Wilson) - Priority 1
  - Extension 104 (Alice Brown) - Priority 1
  - Extension 105 (Charlie Davis) - Priority 2

Queue Settings:
  Strategy: Round Robin
  Ring Time per Agent: 15 seconds
  Wrap-Up Time: 30 seconds
  Max Queue Size: 10 callers
  Max Wait Time: 300 seconds (5 minutes)

Announcements:
  Welcome: "All of our support agents are currently busy.
           Please hold and your call will be answered
           in the order received."
  Position: Every 60 seconds
            "You are caller number {position} in the queue."
  Hold Music: Default (or upload custom)
  Periodic: Every 90 seconds
           "Thank you for your patience. Your call is
           important to us."
```

### 6.2 Queue Strategies

| Strategy | Description | Best For |
|----------|-------------|----------|
| Ring All | Ring all agents simultaneously | Small teams |
| Round Robin | Rotate through agents | Even distribution |
| Least Recent | Ring agent idle longest | Fairness |
| Fewest Calls | Ring agent with fewest calls | Load balancing |
| Random | Random agent selection | General use |
| Linear | Fixed order (1, 2, 3...) | Skill-based |

### 6.3 Queue Dashboard

```
┌────────────────────────────────────────────────────────────┐
│  Support Queue - Live Dashboard                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Current Status:                                           │
│  ├─ Callers Waiting: 3                                     │
│  ├─ Longest Wait: 2:45                                     │
│  ├─ Agents Available: 2/4                                  │
│  └─ Calls in Progress: 2                                   │
│                                                            │
│  Agents:                                                   │
│  ┌──────────────┬──────────┬────────────┬────────────────┐│
│  │ Agent        │ Status   │ On Call    │ Calls Today    ││
│  ├──────────────┼──────────┼────────────┼────────────────┤│
│  │ Bob Wilson   │ 🟢 Avail │ -          │ 12             ││
│  │ Alice Brown  │ 📞 Busy  │ 3:45       │ 15             ││
│  │ Charlie Davis│ 📞 Busy  │ 1:20       │ 11             ││
│  │ Dana Evans   │ ⏸️ Paused │ -          │ 8              ││
│  └──────────────┴──────────┴────────────┴────────────────┘│
│                                                            │
│  Today's Stats:                                            │
│  ├─ Total Calls: 46                                        │
│  ├─ Answered: 42 (91%)                                     │
│  ├─ Abandoned: 4 (9%)                                      │
│  ├─ Avg Wait Time: 1:15                                    │
│  └─ Avg Handle Time: 4:30                                  │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## 7. Ring Groups

### 7.1 Creating a Ring Group

Navigate to **Phone System > Ring Groups > Add New**

```yaml
Ring Group Configuration:
  Name: Sales Team
  Extension: 300

Members:
  - Extension 101 (John Smith)
  - Extension 102 (Jane Doe)
  - Extension 106 (Mike Johnson)

Ring Strategy: Ring All
Ring Time: 20 seconds

If No Answer:
  ● Forward to Voicemail (Sales mailbox)
  ○ Forward to Extension
  ○ Play busy tone

Caller ID:
  Show: Original Caller ID
  Prefix: [SALES]
```

### 7.2 Ring Strategies

```
Ring All:
  ┌─────┐ ┌─────┐ ┌─────┐
  │ 101 │ │ 102 │ │ 106 │  All ring simultaneously
  └─────┘ └─────┘ └─────┘

Round Robin:
  ┌─────┐        ┌─────┐        ┌─────┐
  │ 101 │   →    │ 102 │   →    │ 106 │  Take turns
  └─────┘        └─────┘        └─────┘

Sequential:
  ┌─────┐        ┌─────┐        ┌─────┐
  │ 101 │   →    │ 102 │   →    │ 106 │  Fixed order
  └─────┘        └─────┘        └─────┘
  (if busy)      (if busy)      (if busy)
```

---

## 8. Voicemail

### 8.1 Company Voicemail Settings

Navigate to **Phone System > Voicemail**

```yaml
Company Voicemail Boxes:
  - General (mailbox 100): general@company.com
  - Sales (mailbox 200): sales@company.com
  - Support (mailbox 300): support@company.com

Default Settings:
  Message Length: 180 seconds
  Retention: 30 days
  Notification: Email with attachment
  Format: MP3
```

### 8.2 Personal Voicemail

Each extension can customize:

```
┌─────────────────────────────────────────────────────────────┐
│  Voicemail Settings - Extension 101                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Greeting:                                                  │
│  ● Default: "Please leave a message after the tone"        │
│  ○ Custom: [Record New]                                    │
│  ○ Temporary: "I'm out of office until..."                 │
│                                                             │
│  Notifications:                                             │
│  ☑ Email: john@company.com                                 │
│    ☑ Attach voicemail as MP3                               │
│  ☑ SMS: +1 (555) 000-0000                                  │
│  ☐ App push notification                                   │
│                                                             │
│  PIN: ****  [Change PIN]                                   │
│                                                             │
│  Messages: 5 new, 12 saved                                 │
│  [Listen to Messages]                                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8.3 Visual Voicemail

Access messages from the portal:

```
┌────────────────────────────────────────────────────────────┐
│  Voicemail Inbox (5 new)                                   │
├────────────────────────────────────────────────────────────┤
│  ● +1 (555) 987-6543      Today 2:30 PM     0:45  [▶][📥] │
│  ● +1 (555) 123-4567      Today 11:15 AM    1:23  [▶][📥] │
│  ● Unknown                Today 9:00 AM     0:32  [▶][📥] │
│  ○ +1 (555) 222-3333      Yesterday         2:10  [▶][📥] │
│  ○ +1 (555) 444-5555      Jan 15            0:55  [▶][📥] │
└────────────────────────────────────────────────────────────┘

● = New  ○ = Listened  [▶] = Play  [📥] = Download
```

---

## 9. DIDs & Phone Numbers

### 9.1 Managing Your Numbers

Navigate to **Phone Numbers > My Numbers**

```
┌────────────────────────────────────────────────────────────┐
│  Your Phone Numbers                        [+ Add Number]  │
├────────────────────────────────────────────────────────────┤
│  Number           │ Type      │ Routes To    │ Status     │
├───────────────────┼───────────┼──────────────┼────────────┤
│  (555) 123-4567   │ Main      │ Auto-Attend. │ ✓ Active   │
│  (555) 123-4568   │ Sales     │ Ring Group   │ ✓ Active   │
│  (555) 123-4569   │ Support   │ Call Queue   │ ✓ Active   │
│  (800) 555-1234   │ Toll-Free │ Auto-Attend. │ ✓ Active   │
│  (555) 123-4570   │ Fax       │ Fax Service  │ ✓ Active   │
└───────────────────┴───────────┴──────────────┴────────────┘
```

### 9.2 Adding New Numbers

```yaml
Add Phone Number:
  Number Type:
    ○ Local Number (area code selection)
    ○ Toll-Free (800, 888, 877...)
    ○ Port Existing Number

  Area Code: 555
  Quantity: 1

  Route To:
    ○ Auto-Attendant
    ○ Extension
    ○ Ring Group
    ○ Call Queue

  Monthly Cost: $2.99
  [Add to Account]
```

### 9.3 Number Porting

Transfer existing numbers to Voice-Switch-IM:

```
Porting Process:
  Step 1: Submit port request
  Step 2: Provide LOA (Letter of Authorization)
  Step 3: Provide recent bill from current provider
  Step 4: Wait for port completion (5-10 business days)

Status Tracking:
  ┌────────────────────────────────────────────────────────┐
  │  Port Request #12345                                   │
  │  Number: (555) 999-8888                               │
  │  ─────────────────────────────────────────────────── │
  │  ✓ Request Submitted        Jan 15                    │
  │  ✓ Documents Verified       Jan 16                    │
  │  ✓ Port Confirmed          Jan 17                    │
  │  ○ Port in Progress        Estimated: Jan 22         │
  │  ○ Port Complete                                      │
  └────────────────────────────────────────────────────────┘
```

---

## 10. Call Recording

### 10.1 Recording Settings

Navigate to **Phone System > Call Recording**

```yaml
Recording Policy:
  ☑ Enable call recording

  Apply To:
    ☑ Inbound calls
    ☑ Outbound calls
    ☐ Internal calls

  Extensions:
    ● All extensions
    ○ Selected extensions only

  Announcement:
    ☑ "This call may be recorded for quality purposes"
    Play for: ● Both parties  ○ Caller only

Storage:
  Retention: 90 days
  Format: MP3
  Storage Used: 2.4 GB of 10 GB
```

### 10.2 Accessing Recordings

```
┌────────────────────────────────────────────────────────────┐
│  Call Recordings                           [Export All]    │
├────────────────────────────────────────────────────────────┤
│  Date       │ From          │ To          │ Dur  │ Action │
├─────────────┼───────────────┼─────────────┼──────┼────────┤
│  Today 2:30 │ +1 555 123..  │ Ext 101     │ 5:23 │ [▶][📥]│
│  Today 11:15│ Ext 102       │ +1 555 987..│ 3:45 │ [▶][📥]│
│  Yesterday  │ +1 555 444..  │ Queue 200   │ 8:12 │ [▶][📥]│
└─────────────┴───────────────┴─────────────┴──────┴────────┘

Filter: [All Extensions ▼] [Date Range: Last 7 Days ▼]
```

---

## 11. Reports & Analytics

### 11.1 Dashboard Overview

```
┌────────────────────────────────────────────────────────────┐
│  Business Analytics - January 2024                         │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Call Volume                    Service Level              │
│  ┌─────────────────────┐        ┌─────────────────────┐   │
│  │ Total: 2,450        │        │ Answered: 94%       │   │
│  │ Inbound: 1,800      │        │ Missed: 6%          │   │
│  │ Outbound: 650       │        │ Target: 90% ✓       │   │
│  └─────────────────────┘        └─────────────────────┘   │
│                                                            │
│  Call Distribution by Hour                                 │
│  ████████████████████████████                             │
│  9am  10   11   12   1pm  2    3    4    5pm              │
│                                                            │
│  Top Extensions by Call Volume                             │
│  1. John Smith (101)     - 320 calls                      │
│  2. Jane Doe (102)       - 285 calls                      │
│  3. Support Queue (200)  - 580 calls                      │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### 11.2 Available Reports

| Report | Description | Schedule |
|--------|-------------|----------|
| Call Summary | Daily call volumes | Daily |
| Extension Activity | Per-extension stats | Weekly |
| Queue Performance | Wait times, abandons | Daily |
| Cost Analysis | Per-destination costs | Monthly |
| Missed Calls | Unanswered call log | Daily |

### 11.3 Custom Reports

```yaml
Create Custom Report:
  Name: Sales Team Performance

  Metrics:
    ☑ Total calls
    ☑ Talk time
    ☑ Average call duration
    ☐ Hold time

  Filter:
    Extensions: Sales Ring Group (300)
    Date Range: Last 30 days

  Schedule:
    ● Weekly (Monday 8 AM)
    ○ Monthly (1st of month)
    ○ One-time

  Delivery:
    ☑ Email to: manager@company.com
```

---

## 12. Billing

### 12.1 Your Plan

```
┌────────────────────────────────────────────────────────────┐
│  Current Plan: Professional                                │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Monthly Fee: $49.99                                       │
│                                                            │
│  Included:                                                 │
│  ├─ 25 Extensions (using 12)                              │
│  ├─ 5 DIDs (using 4)                                       │
│  ├─ 1,000 minutes domestic                                │
│  ├─ Unlimited internal calls                              │
│  └─ Call recording                                        │
│                                                            │
│  Additional Charges This Month:                           │
│  ├─ Extra minutes (234): $11.70                           │
│  ├─ International calls: $45.30                           │
│  └─ SMS (50): $2.50                                        │
│                                                            │
│  Total This Month: $109.49                                │
│                                                            │
│  [View Invoice]  [Upgrade Plan]                           │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### 12.2 Usage Details

```
Domestic Minutes:
  Included: 1,000
  Used: 1,234
  Overage: 234 @ $0.05/min = $11.70

International Calls:
  UK (44): 120 mins @ $0.15 = $18.00
  Germany (49): 85 mins @ $0.12 = $10.20
  Canada (1): 142 mins @ $0.05 = $7.10
  Other: Various = $10.00
  Total: $45.30
```

---

## 13. Mobile & Remote Work

### 13.1 Mobile App

Download the business mobile app:

```
Features:
  ✓ Make/receive calls using office number
  ✓ Access company directory
  ✓ Transfer calls to colleagues
  ✓ Check voicemail
  ✓ View call history
  ✓ Set presence status

Available on:
  📱 iOS: App Store
  📱 Android: Google Play
```

### 13.2 Remote Phones

For home offices or remote workers:

```yaml
Remote Phone Setup:
  Option 1: IP Desk Phone
    - Ship preconfigured phone
    - Plug into home internet
    - Automatic registration

  Option 2: Softphone
    - Download free softphone app
    - Enter SIP credentials
    - Works on any computer

  Option 3: Mobile App
    - Use smartphone as extension
    - Works over WiFi or cellular

  Option 4: Browser Phone
    - No software needed
    - Works in Chrome/Firefox
    - Click-to-call from portal
```

---

## 14. Troubleshooting

### 14.1 Common Issues

#### Calls Not Ringing

1. Check extension registration status
2. Verify Do Not Disturb is off
3. Check call forwarding settings
4. Test with internal call first

#### Poor Call Quality

1. Check internet connection speed
2. Use wired connection if possible
3. Close bandwidth-heavy applications
4. Check QoS settings on router

#### Voicemail Not Working

1. Verify voicemail is enabled
2. Check notification email settings
3. Clear old messages if mailbox full
4. Reset voicemail PIN

### 14.2 Self-Service Tools

Navigate to **Help > Diagnostics**

```
System Diagnostics:
  ✓ Internet Connection: Good (50 Mbps down / 10 Mbps up)
  ✓ Server Connection: OK (latency 45ms)
  ✓ Extension Registration: All 12 extensions online
  ⚠ Audio Ports: Some ports blocked (see recommendations)

  Recommendations:
  - Open UDP ports 10000-20000 for better audio quality
  - Enable QoS for VoIP traffic on your router
```

### 14.3 Getting Support

```
Self-Help:
  - Knowledge Base: help.voiceswitch.com
  - Video Tutorials: Available in portal
  - FAQ: Common questions answered

Contact Support:
  - Live Chat: Click bubble in bottom-right
  - Email: business-support@voiceswitch.com
  - Phone: +1-800-555-BIZV (24/7)

For Emergencies:
  - Call: +1-800-555-BIZV, press 9
  - Available 24/7 for service outages
```

---

## Quick Reference

### Feature Codes

| Code | Function |
|------|----------|
| *97 | Voicemail |
| *72 | Enable call forward |
| *73 | Disable call forward |
| *78 | Enable DND |
| *79 | Disable DND |
| *67 | Block caller ID (per call) |
| **1234 | Direct dial extension 1234 |

### Emergency Numbers

- Police/Fire/Medical: 911
- Company Emergency: Extension 999
- IT Support: Extension 0

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Business Communications*
