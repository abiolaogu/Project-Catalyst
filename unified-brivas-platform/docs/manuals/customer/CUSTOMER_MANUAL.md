# Voice-Switch-IM Customer User Manual

## Version 2.0 | End User Guide

---

## Table of Contents

1. [Welcome](#welcome)
2. [Getting Started](#getting-started)
3. [Your Dashboard](#your-dashboard)
4. [Making Calls](#making-calls)
5. [Managing Your Account](#managing-your-account)
6. [Billing & Payments](#billing--payments)
7. [Call History & CDRs](#call-history--cdrs)
8. [Extensions & Features](#extensions--features)
9. [Mobile App](#mobile-app)
10. [Troubleshooting](#troubleshooting)
11. [Support](#support)

---

## 1. Welcome

Welcome to Voice-Switch-IM! This guide will help you get the most out of your VoIP service. Whether you're making international calls, managing your PBX extensions, or tracking your usage, this manual covers everything you need to know.

### 1.1 What You Can Do

- Make and receive high-quality voice calls
- Manage multiple phone extensions
- Track your call history and costs
- Top up your account online
- Configure voicemail and call forwarding
- Access your account from anywhere

---

## 2. Getting Started

### 2.1 Logging In

1. Go to your customer portal:
   ```
   https://portal.voiceswitch.com
   ```

2. Enter your credentials:
   - **Email**: Your registered email address
   - **Password**: Your account password

3. Click **Sign In**

### 2.2 First-Time Setup

When you first log in, complete these steps:

#### Step 1: Verify Your Information
```
Account Details:
  ☑ Email verified
  ☑ Phone number confirmed
  ☑ Billing address set
```

#### Step 2: Configure Your Device
```
SIP Credentials:
  Username: your_extension_1001
  Password: ********** [Show]
  Server: sip.voiceswitch.com
  Port: 5060

  [Copy to Clipboard] [Send to Email]
```

#### Step 3: Test Your Connection
```
Connection Test:
  ✓ Registration: Successful
  ✓ Audio: Working
  ✓ NAT: Detected and configured

  [Run Test Again]
```

### 2.3 Supported Devices

| Device Type | Examples | Setup Guide |
|-------------|----------|-------------|
| Softphone | Zoiper, MicroSIP | [Link] |
| IP Phone | Yealink, Polycom | [Link] |
| Mobile App | iOS, Android | [Link] |
| Web Phone | Browser-based | Built-in |

---

## 3. Your Dashboard

### 3.1 Dashboard Overview

```
┌──────────────────────────────────────────────────────────────┐
│  Good morning, John!                    [Notifications] [👤] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Account Balance          Calls This Month                   │
│  ┌────────────────┐       ┌────────────────┐                │
│  │   $125.50      │       │     247        │                │
│  │   Available    │       │   Total Calls  │                │
│  │                │       │                │                │
│  │  [Add Credit]  │       │  45h 23m used  │                │
│  └────────────────┘       └────────────────┘                │
│                                                              │
│  Quick Actions                                               │
│  ┌────────┬────────┬────────┬────────┐                      │
│  │ 📞 Web │ 📄 CDRs│ 📊 Rates│ ⚙️ Set │                      │
│  │  Phone │        │        │ tings  │                      │
│  └────────┴────────┴────────┴────────┘                      │
│                                                              │
│  Recent Calls                                                │
│  ────────────────────────────────────────────────────────── │
│  📞 +1 (555) 123-4567    Today 2:30 PM     5:23   $0.08    │
│  📞 +44 20 7946 0958     Today 10:15 AM    12:45  $1.91    │
│  📱 +1 (555) 987-6543    Yesterday         2:10   $0.03    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Understanding Your Metrics

| Metric | What It Means |
|--------|---------------|
| **Balance** | Money available for calls |
| **Calls This Month** | Number of calls made |
| **Minutes Used** | Total talk time |
| **Estimated Remaining** | Approximate minutes left based on usage |

---

## 4. Making Calls

### 4.1 Using the Web Phone

1. Click **Web Phone** on your dashboard
2. Enter the number you want to call
3. Click the green **Call** button

```
┌─────────────────────────────┐
│       WEB PHONE             │
├─────────────────────────────┤
│                             │
│  +1 (555) 123-4567         │
│  ───────────────────────── │
│                             │
│   [1]    [2]    [3]        │
│   [4]    [5]    [6]        │
│   [7]    [8]    [9]        │
│   [*]    [0]    [#]        │
│                             │
│   [🔊]   [📞 CALL]  [⌫]    │
│                             │
└─────────────────────────────┘
```

### 4.2 Dialing Formats

| Destination | Format | Example |
|-------------|--------|---------|
| US/Canada | 1 + area code + number | 1-555-123-4567 |
| International | 011 + country + number | 011-44-20-7946-0958 |
| UK | 44 + number | 44-20-7946-0958 |
| Emergency | 911 | 911 |

### 4.3 Call Quality Tips

For the best call quality:

- ✅ Use a wired internet connection when possible
- ✅ Close bandwidth-heavy applications
- ✅ Use a headset for better audio
- ✅ Keep your device updated
- ❌ Avoid WiFi with weak signal
- ❌ Don't make calls during large downloads

---

## 5. Managing Your Account

### 5.1 Profile Settings

Navigate to **Settings > Profile**

```yaml
Personal Information:
  Name: John Smith
  Email: john.smith@email.com  [Verified ✓]
  Phone: +1 (555) 000-0000     [Verify]

Password:
  Current: ********
  [Change Password]

Two-Factor Authentication:
  Status: Enabled ✓
  Method: Authenticator App
  [Manage 2FA]
```

### 5.2 Notification Preferences

```
Email Notifications:
  ☑ Low balance alerts (when < $10)
  ☑ Weekly usage summary
  ☑ Invoice ready
  ☐ Promotional offers

SMS Notifications:
  ☑ Low balance alerts
  ☐ Call summaries
```

### 5.3 Security Settings

```
Security:
  Last login: Today, 10:30 AM from 192.168.1.100
  Active sessions: 2

  Recent Activity:
  ──────────────────────────────────────
  Today 10:30 AM    Login      Chrome/Windows
  Yesterday 3:15 PM Login      Mobile App/iOS
  Jan 15, 9:00 AM   Password   Changed

  [View All Activity]  [Sign Out All Devices]
```

---

## 6. Billing & Payments

### 6.1 Adding Credit

Navigate to **Billing > Add Credit**

```
┌─────────────────────────────────────┐
│  Add Credit to Your Account         │
├─────────────────────────────────────┤
│                                     │
│  Select Amount:                     │
│  ○ $10    ○ $25    ● $50    ○ $100 │
│  ○ Custom: $[____]                  │
│                                     │
│  Payment Method:                    │
│  ● Visa ending in 4242              │
│  ○ PayPal                           │
│  ○ New card...                      │
│                                     │
│  ─────────────────────────────────│
│  Amount:         $50.00             │
│  Processing fee: $0.00              │
│  Total:          $50.00             │
│                                     │
│  [Pay Now]                          │
│                                     │
└─────────────────────────────────────┘
```

### 6.2 Auto-Recharge

Never run out of credit:

```yaml
Auto-Recharge Settings:
  Status: ☑ Enabled

  Trigger: When balance falls below $10
  Recharge Amount: $50
  Payment Method: Visa ending in 4242

  Monthly Limit: $200 (prevents runaway charges)
```

### 6.3 Viewing Invoices

Navigate to **Billing > Invoices**

```
┌────────────────────────────────────────────────────────────┐
│  Invoices                                                  │
├────────────────────────────────────────────────────────────┤
│  Invoice #   │ Date       │ Amount  │ Status  │ Action    │
├──────────────┼────────────┼─────────┼─────────┼───────────┤
│  INV-0124    │ Jan 31     │ $45.00  │ ✓ Paid  │ [📥 PDF]  │
│  INV-0123    │ Dec 31     │ $38.50  │ ✓ Paid  │ [📥 PDF]  │
│  INV-0122    │ Nov 30     │ $52.00  │ ✓ Paid  │ [📥 PDF]  │
└──────────────┴────────────┴─────────┴─────────┴───────────┘
```

### 6.4 Understanding Your Rates

Navigate to **Rates > View All**

```
Search Rates: [United Kingdom____________] [Search]

Results for "United Kingdom":
┌──────────────────────────────────────────────────────────┐
│  Destination          │ Prefix │ Rate/min │ Connection  │
├───────────────────────┼────────┼──────────┼─────────────┤
│  UK - Landline        │ 44     │ $0.015   │ $0.00       │
│  UK - Mobile          │ 447    │ $0.025   │ $0.00       │
│  UK - London          │ 4420   │ $0.012   │ $0.00       │
│  UK - Premium         │ 4490   │ $0.150   │ $0.00       │
└───────────────────────┴────────┴──────────┴─────────────┘

Billing: 6-second increments, minimum 6 seconds
```

---

## 7. Call History & CDRs

### 7.1 Viewing Call History

Navigate to **Calls > History**

```
┌────────────────────────────────────────────────────────────────┐
│  Call History                           Filter: [Last 7 Days ▼]│
├────────────────────────────────────────────────────────────────┤
│  Direction │ Number          │ Date/Time    │ Duration│ Cost  │
├────────────┼─────────────────┼──────────────┼─────────┼───────┤
│  📤 Out    │ +1 555 123 4567 │ Today 2:30pm │ 5:23    │ $0.08 │
│  📤 Out    │ +44 20 7946 095 │ Today 10:15  │ 12:45   │ $1.91 │
│  📥 In     │ +1 555 987 6543 │ Yesterday    │ 2:10    │ $0.00 │
│  ❌ Missed │ +1 555 111 2222 │ Yesterday    │ -       │ -     │
│  📤 Out    │ +49 30 1234567  │ Jan 15       │ 8:30    │ $1.02 │
└────────────┴─────────────────┴──────────────┴─────────┴───────┘

[Export CSV]  [Export PDF]
```

### 7.2 Call Details

Click on any call to see details:

```
┌─────────────────────────────────────┐
│  Call Details                       │
├─────────────────────────────────────┤
│  Call ID:      cdr-2024-abc123      │
│  Direction:    Outbound             │
│  From:         +1 555 000 0001      │
│  To:           +44 20 7946 0958     │
│  Destination:  UK - London          │
│                                     │
│  Start Time:   Jan 20, 10:15:23 AM  │
│  Answer Time:  Jan 20, 10:15:26 AM  │
│  End Time:     Jan 20, 10:28:08 AM  │
│                                     │
│  Duration:     12:45 (765 seconds)  │
│  Rate:         $0.015/min           │
│  Total Cost:   $1.91                │
│                                     │
│  Status:       ✓ Completed          │
│  Quality:      ★★★★☆ (Good)         │
└─────────────────────────────────────┘
```

### 7.3 Exporting Records

```
Export Call Records:
  Date Range: [Jan 1, 2024] to [Jan 31, 2024]

  Format:
    ● CSV (spreadsheet)
    ○ PDF (printable)
    ○ JSON (technical)

  Include:
    ☑ Call details
    ☑ Costs
    ☐ Technical data (SIP codes)

  [Download Export]
```

---

## 8. Extensions & Features

### 8.1 Managing Extensions

If you have a business account with multiple extensions:

Navigate to **Extensions > Manage**

```
┌────────────────────────────────────────────────────────────┐
│  Your Extensions                                           │
├────────────────────────────────────────────────────────────┤
│  Ext  │ Name          │ Status  │ Features     │ Actions  │
├───────┼───────────────┼─────────┼──────────────┼──────────┤
│  1001 │ John Smith    │ 🟢 Online│ VM, CF, REC  │ [⚙️]     │
│  1002 │ Jane Doe      │ 🔴 Off   │ VM, CF       │ [⚙️]     │
│  1003 │ Reception     │ 🟢 Online│ VM, AA       │ [⚙️]     │
│  1004 │ Conference    │ 🟡 DND   │ CONF         │ [⚙️]     │
└───────┴───────────────┴─────────┴──────────────┴──────────┘

VM=Voicemail  CF=Call Forward  REC=Recording  AA=Auto-Attendant
```

### 8.2 Voicemail Setup

```yaml
Voicemail Settings (Extension 1001):
  Status: ☑ Enabled

  Greeting:
    ● Default greeting
    ○ Custom recording: [Record New]

  Notification:
    ☑ Email notifications
    Email: john.smith@email.com
    ☑ Attach voicemail as MP3

  PIN: ****  [Change PIN]

  Storage:
    Messages: 12 of 50 used
    [Manage Messages]
```

### 8.3 Call Forwarding

```yaml
Call Forwarding Settings:

  Always Forward:
    Status: ○ Off  ● On
    Forward to: +1 555 999 8888

  Forward When Busy:
    Status: ☑ Enabled
    Forward to: Voicemail

  Forward When No Answer:
    Status: ☑ Enabled
    Ring time: 20 seconds
    Forward to: +1 555 999 8888

  Forward When Unreachable:
    Status: ☑ Enabled
    Forward to: Voicemail
```

### 8.4 Do Not Disturb

```
Do Not Disturb:
  Status: ● Off  ○ On  ○ Scheduled

  Schedule (if enabled):
    Days: Mon Tue Wed Thu Fri
    Start: 6:00 PM
    End: 8:00 AM

  Allow calls from:
    ☑ VIP contacts
    ☐ All contacts
    ☐ Nobody
```

---

## 9. Mobile App

### 9.1 Download the App

```
Download Voice-Switch Mobile:

  📱 iOS (iPhone/iPad)
     [Download on App Store]
     Requires iOS 14 or later

  📱 Android
     [Get it on Google Play]
     Requires Android 8.0 or later
```

### 9.2 App Features

| Feature | Description |
|---------|-------------|
| Make Calls | Call over WiFi or mobile data |
| Receive Calls | Get incoming calls anywhere |
| Voicemail | Listen and manage messages |
| Call History | View your recent calls |
| Contacts | Sync with your phone contacts |
| Balance | Check and top up balance |

### 9.3 Setting Up the App

1. Download and open the app
2. Tap **Sign In**
3. Enter your portal credentials
4. Allow microphone and notification permissions
5. The app will auto-configure your extension

```
App Setup Complete! ✓

Your extension 1001 is ready.
You can now make and receive calls.

[Make a Test Call]  [Skip]
```

---

## 10. Troubleshooting

### 10.1 Common Issues

#### "No audio on calls"

**Possible causes:**
- Microphone permissions denied
- Firewall blocking audio
- Wrong audio device selected

**Solutions:**
1. Check browser/app permissions for microphone
2. Try a different network
3. Select correct audio device in settings

#### "Calls not connecting"

**Possible causes:**
- Insufficient balance
- Network issues
- Device not registered

**Solutions:**
1. Check your balance and add credit
2. Test your internet connection
3. Re-register your device

#### "Poor call quality"

**Possible causes:**
- Slow internet connection
- Network congestion
- WiFi interference

**Solutions:**
1. Run a speed test (need >1 Mbps up/down)
2. Use wired connection if possible
3. Move closer to WiFi router
4. Close other bandwidth-heavy apps

### 10.2 Connection Test

Navigate to **Settings > Connection Test**

```
Connection Test Results:
─────────────────────────────
Server Connection:    ✓ OK
Registration:         ✓ OK
NAT Detection:        ✓ Symmetric NAT detected
Audio Codecs:         ✓ G.729, G.711 available
Latency:              45ms (Good)
Packet Loss:          0.1% (Excellent)
Jitter:               12ms (Good)

Overall: Ready for calling ✓
```

### 10.3 Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "403 Forbidden" | Authentication failed | Check credentials |
| "408 Timeout" | Server not responding | Check internet |
| "480 Unavailable" | Destination busy/offline | Try again later |
| "486 Busy" | Called party is busy | Call back later |
| "503 Service Unavailable" | System overloaded | Wait and retry |

---

## 11. Support

### 11.1 Getting Help

**Self-Service:**
- Knowledge Base: [help.voiceswitch.com](https://help.voiceswitch.com)
- Video Tutorials: [tutorials.voiceswitch.com](https://tutorials.voiceswitch.com)
- FAQ: [faq.voiceswitch.com](https://faq.voiceswitch.com)

**Contact Support:**
- Email: support@voiceswitch.com
- Phone: +1-800-555-VOIP
- Live Chat: Available in portal (bottom right)
- Hours: 24/7

### 11.2 Before Contacting Support

Please have ready:
- Your account email or customer ID
- Description of the issue
- When the issue started
- Steps you've already tried
- Screenshots if applicable

### 11.3 Submitting a Ticket

Navigate to **Help > Submit Ticket**

```
┌─────────────────────────────────────┐
│  Submit Support Ticket              │
├─────────────────────────────────────┤
│  Category: [Billing Issue     ▼]    │
│                                     │
│  Subject:                           │
│  [Incorrect charge on invoice    ]  │
│                                     │
│  Description:                       │
│  ┌─────────────────────────────────┐│
│  │I noticed a charge of $15.00    ││
│  │on my January invoice that I    ││
│  │don't recognize. The call was   ││
│  │supposedly made on Jan 15...    ││
│  └─────────────────────────────────┘│
│                                     │
│  Attachments: [+ Add File]          │
│                                     │
│  [Submit Ticket]                    │
└─────────────────────────────────────┘
```

---

## Quick Reference

### Important Numbers

| Service | Number |
|---------|--------|
| Voicemail | *97 |
| Check Balance | *123 |
| Echo Test | *43 |
| Support | *0 |

### Keyboard Shortcuts (Web Phone)

| Key | Action |
|-----|--------|
| Enter | Place call |
| Esc | End call |
| M | Mute/unmute |
| H | Hold/resume |

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Customer Portal*
