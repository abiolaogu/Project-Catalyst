# Billing Service Dockerfile
# Multi-stage build for minimal image size

FROM rust:1.82-bookworm AS builder

WORKDIR /app

# Install required dependencies
RUN apt-get update && apt-get install -y \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy manifests
COPY Cargo.toml Cargo.lock ./
COPY shared ./shared
COPY crates ./crates
COPY microservices/billing ./microservices/billing

# Build release binary
RUN cargo build --release -p billing

# Runtime stage
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    ca-certificates \
    libssl3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Create non-root user
RUN groupadd -r brivas && useradd -r -g brivas brivas

# Copy binary from builder
COPY --from=builder /app/target/release/billing /app/billing

# Set ownership
RUN chown -R brivas:brivas /app

USER brivas

EXPOSE 8080 9090

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

CMD ["/app/billing"]
