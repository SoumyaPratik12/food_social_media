#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -f ".env.production" ]]; then
  echo ".env.production not found. Copy .env.production.example to .env.production and set secure values."
  exit 1
fi

docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d
echo "TasteTribe production stack is running."
echo "Frontend: http://localhost"
echo "API health: http://localhost/api/health"
