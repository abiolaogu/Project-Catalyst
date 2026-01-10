# API Gateway Dockerfile (Go)
# Multi-stage build

FROM golang:1.24-bookworm AS builder

WORKDIR /app

# Copy go mod files
COPY go.mod go.sum ./
RUN go mod download

# Copy source
COPY apps/api-gateway ./apps/api-gateway
COPY packages ./packages

# Build binary
WORKDIR /app/apps/api-gateway
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-w -s" -o /app/api-gateway .

# Runtime stage
FROM gcr.io/distroless/static-debian12:nonroot

WORKDIR /app

COPY --from=builder /app/api-gateway /app/api-gateway

USER nonroot:nonroot

EXPOSE 8080

CMD ["/app/api-gateway"]
