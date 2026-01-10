# Changelog

All notable changes to the Unified Brivas Platform will be documented in this file.

## [1.2.0] - 2026-01-05

### Features
- **Observability Suite (Phase 13)**:
    - Added Apache Superset (BI) on port 8091.
    - Added Grafana (Ops) on port 3002.
    - Added OTel Collector for centralized telemetry.
    - Enabled ClickHouse protocol on LumaDB (port 8123).
- **Search Engine (Phase 11)**:
    - Integrated Quickwit for high-performance log search.
    - Added `search-service` microservice.
    - Added "Command Center" (Cmd+K) global search UI.
- **Innovation (Phase 12)**:
    - Added AI Sentiment Analysis endpoint (`/v1/messages/analyze`) to `instant-messaging`.
    - Added Real-time Toast Notifications to Dashboard.

### Improvements
- **Engineering**:
    - Optimized `brivas-core` error mapping for reqwest/gRPC.
    - Cleaned up `brivas-sigtran` technical debt (unused imports).
- **UX**:
    - Modernized "Glassmorphism" UI for Dashboard.

### Infrastructure
- **Deployment**:
    - Updated `docker-compose.yml` with observability stack.
    - Updated `docs/DEPLOYMENT.md` with React 19 build instructions.
