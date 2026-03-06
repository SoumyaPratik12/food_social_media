#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

docker compose --env-file .env.production -f docker-compose.prod.yml down
echo "TasteTribe production stack stopped."
