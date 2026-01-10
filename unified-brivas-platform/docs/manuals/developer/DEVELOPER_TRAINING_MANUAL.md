# Voice-Switch-IM: Developer Training Manual

> **Audience**: Software Developers, Integration Engineers
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: API Fundamentals (1 hr)

### Learning Objectives
- Understand API architecture
- Authenticate to APIs
- Make basic API calls

### Content

1. **API Overview**
   | API Type | Endpoint | Use Case |
   |----------|----------|----------|
   | REST | `/api/v1/*` | CRUD operations |
   | GraphQL | `/v1/graphql` | Complex queries |
   | WebSocket | `/ws/*` | Real-time events |

2. **Authentication**
   ```bash
   # Get JWT token
   curl -X POST https://api.voice-switch.com/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"dev@example.com","password":"***"}'
   
   # Use token
   curl https://api.voice-switch.com/api/v1/carriers \
     -H "Authorization: Bearer <JWT>"
   ```

3. **Rate Limits**
   - 1000 requests/minute per API key
   - 429 response when exceeded
   - `X-RateLimit-*` headers

---

## Module 2: REST API Deep Dive (1.5 hr)

### Learning Objectives
- Perform CRUD on all resources
- Handle pagination
- Manage errors

### Content

1. **Carrier Management**
   ```bash
   # Create carrier
   POST /api/v1/carriers
   {
     "name": "Acme Telecom",
     "ip_address": "203.0.113.10",
     "port": 5060,
     "transport": "UDP",
     "auth_type": "IP"
   }
   
   # List with pagination
   GET /api/v1/carriers?page=1&limit=20
   ```

2. **CDR Queries**
   ```bash
   # Query CDRs
   GET /api/v1/cdrs?start_time=2026-01-01&end_time=2026-01-10
   
   # Bulk import
   POST /api/v1/cdrs/import
   Content-Type: multipart/form-data
   file=@cdrs.csv
   ```

3. **Error Handling**
   ```json
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Invalid IP address format",
       "field": "ip_address"
     }
   }
   ```

---

## Module 3: GraphQL API (1 hr)

### Learning Objectives
- Write GraphQL queries
- Use subscriptions
- Optimize performance

### Content

1. **Basic Queries**
   ```graphql
   query GetCarriers {
     carriers(limit: 10) {
       id
       name
       status
       stats {
         totalCalls
         asr
       }
     }
   }
   ```

2. **Mutations**
   ```graphql
   mutation CreateCarrier($input: CarrierInput!) {
     insert_carriers_one(object: $input) {
       id
       name
     }
   }
   ```

3. **Subscriptions**
   ```graphql
   subscription ActiveCalls {
     active_calls(where: {carrier_id: {_eq: "..."}}) {
       call_id
       ani
       dnis
       duration
     }
   }
   ```

---

## Module 4: WebRTC Integration (1.5 hr)

### Learning Objectives
- Implement browser calling
- Handle ICE negotiation
- Build custom UI

### Content

1. **SDK Setup**
   ```javascript
   import { VoiceSwitchClient } from '@voice-switch/webrtc-sdk';
   
   const client = new VoiceSwitchClient({
     wsUrl: 'wss://api.voice-switch.com/ws/webrtc',
     token: 'JWT_TOKEN'
   });
   ```

2. **Making a Call**
   ```javascript
   const session = await client.createSession({
     direction: 'OUTBOUND',
     destination: '+15551234567',
     codecs: ['OPUS', 'PCMU']
   });
   
   session.on('connected', () => console.log('Call connected'));
   session.on('ended', (reason) => console.log('Call ended:', reason));
   ```

3. **Handling Events**
   ```javascript
   client.on('incoming', (session) => {
     // Show incoming call UI
     session.accept();
   });
   ```

---

## Module 5: Webhook Integration (45 min)

### Learning Objectives
- Configure webhooks
- Process events
- Implement retry logic

### Content

1. **Webhook Configuration**
   ```bash
   POST /api/v1/webhooks
   {
     "url": "https://yourapp.com/webhook",
     "events": ["call.started", "call.ended", "sms.received"],
     "secret": "your_signing_secret"
   }
   ```

2. **Event Processing**
   ```python
   @app.post("/webhook")
   async def handle_webhook(request: Request):
       payload = await request.json()
       signature = request.headers.get("X-Signature")
       
       if not verify_signature(payload, signature, SECRET):
           raise HTTPException(403, "Invalid signature")
       
       match payload["event"]:
           case "call.ended":
               process_cdr(payload["data"])
   ```

---

## Module 6: Extension Development (1 hr)

### Learning Objectives
- Create custom dialplans
- Write Kamailio scripts
- Build FreeSWITCH apps

### Content

1. **Kamailio Route Script**
   ```cfg
   route[CUSTOM_LOGIC] {
     if ($rU =~ "^1800") {
       # Toll-free handling
       xlog("L_INFO", "Toll-free call to $rU\n");
       rewritehost("tollfree-gateway.local");
     }
   }
   ```

2. **FreeSWITCH Dialplan**
   ```xml
   <extension name="custom_ivr">
     <condition field="destination_number" expression="^9999$">
       <action application="answer"/>
       <action application="lua" data="custom_ivr.lua"/>
     </condition>
   </extension>
   ```

---

## API Reference

- [OpenAPI Spec](https://api.voice-switch.com/docs/openapi.yaml)
- [GraphQL Schema](https://api.voice-switch.com/docs/schema.graphql)
- [SDK Documentation](https://docs.voice-switch.com/sdk)

---

*For API sandbox access, register at `developer.voice-switch.com`*
