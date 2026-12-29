#!/usr/bin/env bash
# Regenerate docs/screenshots: creates a demo company and a team member through
# the real forms, captures every screen, deletes the company, captures the result.
set -euo pipefail
BASE="${1:-http://localhost:3000}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/docs/screenshots"
CHROME="${CHROME:-google-chrome}"
JAR="$(mktemp)"
mkdir -p "$OUT"
shot() { local prof; prof="$(mktemp -d)"; "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=5000 --user-data-dir="$prof" --window-size="$2,$3" --screenshot="$OUT/$1.png" "$4" >/dev/null 2>&1; rm -rf "$prof"; echo "saved $1.png"; }
admin() { echo "$BASE/login/demo/admin?next=$1"; }
q() { python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1"; }

curl -s -c "$JAR" -o /dev/null -d 'email=admin@smartcrm.app&password=admin1234' "$BASE/login"
curl -s -b "$JAR" -o /dev/null --data-urlencode 'name=شركة الرواد للتجارة' --data-urlencode 'name_en=Rowad Trading' \
  --data-urlencode 'industry=تجارة تجزئة' -d 'city=القاهرة&size=medium&owner_id=1&phone=0100 999 8877&site=rowad-trade.com' "$BASE/app/companies"
curl -s -b "$JAR" -o /dev/null --data-urlencode 'name=سلمى منير' --data-urlencode 'name_en=Salma Moneer' \
  -d 'email=salma.moneer@smartcrm.app&password=salma12345&role=staff&phone=0100 777 6655' "$BASE/app/team"
TEAM_ID="$(node -e "const{DatabaseSync}=require('node:sqlite');const d=new DatabaseSync('$ROOT/data/crm.db');console.log(d.prepare(\"select id from users where email='salma.moneer@smartcrm.app'\").get().id)")"

CO_ID="$(node -e "const{DatabaseSync}=require('node:sqlite');const d=new DatabaseSync('$ROOT/data/crm.db');console.log(d.prepare('select max(id) as id from companies').get().id)")"

shot 01-landing-ar 1280 1300 "$BASE/"
shot 02-landing-en 1280 1300 "$BASE/?lang=en"
shot 03-login-ar 1280 900 "$BASE/login"
shot 04-login-en 1280 900 "$BASE/login?lang=en"
shot 05-dashboard-ar 1280 1100 "$(admin /app)"
shot 06-dashboard-en 1280 1100 "$(admin '/app?lang=en')"
shot 07-companies-ar 1280 1000 "$(admin /app/companies)"
shot 08-companies-en 1280 1000 "$(admin '/app/companies?lang=en')"
shot 09-company-form-ar 1280 1000 "$(admin /app/companies/new)"
shot 10-company-created-ar 1280 1000 "$(admin "/app/companies?q=$(q الرواد)")"
shot 11-delete-confirm-ar 1280 760 "$(admin /app/companies/$CO_ID/delete)"
curl -s -b "$JAR" -X POST -o /dev/null "$BASE/app/companies/$CO_ID/delete"
shot 12-company-deleted-ar 1280 1000 "$(admin "/app/companies?q=$(q الرواد)")"
shot 13-team-added-ar 1280 900 "$(admin /app/team)"
curl -s -b "$JAR" -X POST -o /dev/null "$BASE/app/team/$TEAM_ID/delete"
shot 14-team-ar 1280 900 "$(admin /app/team)"
shot 15-team-en 1280 900 "$(admin '/app/team?lang=en')"
shot 16-pipeline-ar 1280 950 "$(admin /app/pipeline)"
shot 17-tasks-ar 1280 950 "$(admin /app/tasks)"
shot 18-reports-ar 1280 900 "$(admin /app/reports)"
shot 19-phone-sales 900 900 "$BASE/m/sales"
shot 20-w390-landing 390 900 "$BASE/"
shot 21-w390-dashboard 390 900 "$(admin /app)"
shot 22-w390-table 390 900 "$(admin /app/companies)"
shot 23-w390-login 390 900 "$BASE/login"
shot 24-w768-dashboard 768 900 "$(admin /app)"
shot 25-w1920-dashboard 1920 1080 "$(admin /app)"
rm -f "$JAR"
