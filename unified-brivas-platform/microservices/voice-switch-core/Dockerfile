# Voice-Switch-Core - Go Backend from Voice-Switch-IM
# Carrier-grade VoIP services: AI-IVR, billing, CDR, E911, STIR/SHAKEN

FROM golang:1.24-bookworm AS builder

WORKDIR /app

# Copy go mod files
COPY go.mod go.sum* ./
RUN go mod download || true

# Copy source
COPY . .

# Build
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o voice-switch-core ./cmd/main.go

FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates wget && \
    rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/voice-switch-core /usr/local/bin/voice-switch-core

ENV API_PORT=8080
ENV GIN_MODE=release

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget -q --spider http://localhost:8080/health || exit 1

CMD ["/usr/local/bin/voice-switch-core"]
