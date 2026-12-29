#!/usr/bin/env bash
# Capture the docs screenshots with headless Chrome.
# Usage: ./scripts/screenshot.sh [base-url]
set -euo pipefail

BASE="${1:-http://localhost:3000}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/docs/screenshots"
PROFILE="$(mktemp -d)"
CHROME="${CHROME:-google-chrome}"
mkdir -p "$OUT"

shot() { # name width height url
  "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
    --force-device-scale-factor=1 --virtual-time-budget=6000 \
    --user-data-dir="$PROFILE" --window-size="$2,$3" \
    --screenshot="$OUT/$1.png" "$4" 2>/dev/null
  echo "saved $OUT/$1.png"
}

shot 01-landing 1440 1120 "$BASE/"
shot 04-login 1440 950 "$BASE/login"
shot 02-admin-dashboard 1440 1260 "$BASE/login/demo/admin"
shot 03-invoices 1440 1100 "$BASE/app/invoices"
shot 05-mobile-owner 900 900 "$BASE/login/demo/merchant"

rm -rf "$PROFILE"
