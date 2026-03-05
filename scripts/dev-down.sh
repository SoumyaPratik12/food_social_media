#!/usr/bin/env bash
set -euo pipefail

echo "Stopping backend containers..."
pushd "$(dirname "$0")/../backend" >/dev/null
docker compose down
popd >/dev/null
