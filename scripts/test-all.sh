#!/usr/bin/env bash
set -euo pipefail

echo "Running backend tests..."
pushd "$(dirname "$0")/../backend" >/dev/null
if [[ ! -d ".venv" ]]; then
  python -m venv .venv
fi
if [[ -f ".venv/Scripts/python" ]]; then
  PYTHON_BIN=".venv/Scripts/python"
else
  PYTHON_BIN=".venv/bin/python"
fi
"$PYTHON_BIN" -m pip install -r requirements.txt
"$PYTHON_BIN" -m pytest -q
popd >/dev/null

echo "Running frontend tests..."
pushd "$(dirname "$0")/../frontend" >/dev/null
npm install
npm run test
npm run build
popd >/dev/null
