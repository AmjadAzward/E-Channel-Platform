#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
node build.mjs --local
bash scripts/services.sh &
services=$!
trap 'kill "$services" 2>/dev/null || true' EXIT
node scripts/local.mjs "$services"
