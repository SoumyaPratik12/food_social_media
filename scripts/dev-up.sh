#!/usr/bin/env bash
set -euo pipefail

echo "Starting backend (Docker Compose)..."
pushd "$(dirname "$0")/../backend" >/dev/null
docker compose up --build -d
popd >/dev/null

echo "Installing frontend dependencies..."
pushd "$(dirname "$0")/../frontend" >/dev/null
npm install

echo "Starting frontend dev server..."
npm run dev
popd >/dev/null
