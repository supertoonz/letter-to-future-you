#!/bin/sh
# Opens the page in your browser with a stand-in database, so you can try it without publishing.
# Nothing is sent anywhere: the data lives in the browser tab and is gone when the tab closes.
# Usage: sh tests/preview.sh [before|openday]     (default: before)
ROOT=$(cd "$(dirname "$0")/.." && pwd)
sed 's#<link rel="stylesheet" href="styles.css">#&<script src="tests/e2e/mock.js"></script>#' "$ROOT/index.html" > "$ROOT/preview.html"
case "$1" in
  openday) q="?keep=1&now=2026-12-22T09:00:00%2B07:00" ;;
  *)       q="?keep=1" ;;
esac
url="file://$ROOT/preview.html$q"
echo "Preview: $url"
echo "You are Anong, the host. Add &me=u_b to the address to play as Boon, a teammate who is not the host."
# set NO_OPEN=1 to build preview.html without opening a browser
if [ -z "$NO_OPEN" ]; then open "$url" 2>/dev/null || xdg-open "$url" 2>/dev/null || true; fi
