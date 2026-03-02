#!/usr/bin/env bash
set -euo pipefail

# ===========================================
# DigitalOcean Droplet Deploy Script
# ===========================================
#
# Usage:
#   ./deploy.sh setup     — First-time setup (install Docker, configure firewall)
#   ./deploy.sh deploy    — Build and start all services
#   ./deploy.sh update    — Pull latest code, rebuild, and restart
#   ./deploy.sh logs      — Tail all service logs
#   ./deploy.sh status    — Show service status
#
# Prerequisites:
#   - Ubuntu 22.04+ Droplet
#   - Domain api.monitr.xyz proxied through Cloudflare
#   - Cloudflare Origin Certificate saved to nginx/ssl/
#   - .env file with API keys in the project root

DOMAIN="${DOMAIN:-api.monitr.xyz}"
BRANCH="${DEPLOY_BRANCH:-demo}"
COMPOSE="docker compose"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[deploy]${NC} $1"; }
warn() { echo -e "${YELLOW}[deploy]${NC} $1"; }
err()  { echo -e "${RED}[deploy]${NC} $1"; exit 1; }

# ── First-time Droplet setup ──
cmd_setup() {
    log "Installing Docker and Docker Compose..."
    if command -v docker &>/dev/null; then
        log "Docker already installed, skipping..."
    else
        curl -fsSL https://get.docker.com | sh
    fi
    systemctl enable docker
    systemctl start docker

    log "Configuring UFW firewall..."
    ufw allow OpenSSH
    ufw allow 80/tcp
    ufw allow 443/tcp
    ufw --force enable

    log "Creating directories..."
    mkdir -p nginx/conf.d nginx/ssl

    log "Setup complete. Next steps:"
    log "  1. Copy your .env file to this directory"
    log "  2. Save Cloudflare Origin Cert to nginx/ssl/fullchain.pem"
    log "  3. Save Cloudflare Origin Key  to nginx/ssl/privkey.pem"
    log "  4. Run: ./deploy.sh deploy"
}

# ── Build and deploy ──
cmd_deploy() {
    log "Building and starting services..."

    if [ ! -f .env ]; then
        warn "No .env file found — services will use defaults"
    fi

    if [ ! -f nginx/ssl/fullchain.pem ]; then
        err "Missing nginx/ssl/fullchain.pem — create a Cloudflare Origin Certificate first"
    fi

    $COMPOSE build --no-cache backend
    $COMPOSE up -d

    log "Waiting for health check..."
    sleep 10

    if curl -sf "http://localhost/health" > /dev/null 2>&1; then
        log "Deploy successful — all services healthy"
    else
        warn "Health check failed — check logs with: ./deploy.sh logs"
    fi

    $COMPOSE ps
}

# ── Update (pull + rebuild + restart) ──
cmd_update() {
    log "Pulling latest code from ${BRANCH}..."
    git pull origin "${BRANCH}"

    log "Rebuilding backend..."
    $COMPOSE build backend

    log "Rolling restart..."
    $COMPOSE up -d --no-deps backend
    sleep 5

    # Reload nginx to pick up any config changes
    $COMPOSE exec nginx nginx -s reload 2>/dev/null || true

    if curl -sf "http://localhost/health" > /dev/null 2>&1; then
        log "Update successful"
    else
        warn "Health check failed after update — check logs"
    fi
}

# ── Logs ──
cmd_logs() {
    $COMPOSE logs -f --tail=100 "$@"
}

# ── Status ──
cmd_status() {
    $COMPOSE ps
    echo ""
    log "Health check:"
    curl -s "http://localhost/health" | python3 -m json.tool 2>/dev/null || echo "Health endpoint not reachable"
}

# ── Main ──
case "${1:-}" in
    setup)  cmd_setup ;;
    deploy) cmd_deploy ;;
    update) cmd_update ;;
    logs)   cmd_logs "${@:2}" ;;
    status) cmd_status ;;
    *)
        echo "Usage: $0 {setup|deploy|update|logs|status}"
        echo ""
        echo "Commands:"
        echo "  setup   — First-time Droplet setup (Docker, firewall)"
        echo "  deploy  — Build and start all services"
        echo "  update  — Pull, rebuild, and restart"
        echo "  logs    — Tail service logs"
        echo "  status  — Show service status and health"
        exit 1
        ;;
esac
