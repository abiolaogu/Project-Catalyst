# SMSC Dockerfile
# Multi-stage build for Rust SMSC service

FROM rust:1.82-bookworm AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY shared ./shared
COPY crates ./crates
COPY microservices/smsc ./microservices/smsc

RUN cargo build --release -p smsc

FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    ca-certificates \
    libssl3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN groupadd -r brivas && useradd -r -g brivas brivas

COPY --from=builder /app/target/release/smsc /app/smsc

RUN chown -R brivas:brivas /app

USER brivas

EXPOSE 8080 2775

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

CMD ["/app/smsc"]
