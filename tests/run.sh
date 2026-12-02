#!/bin/sh
# Plays the page through in headless Chrome against an in-memory stand-in for the artifact database.
# Usage: sh tests/run.sh   (set CHROME to the browser binary if it is not in the default macOS location)
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CHROME=${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
[ -x "$CHROME" ] || { echo "Chrome not found. Set CHROME to the browser binary."; exit 2; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cp "$ROOT"/index.html "$ROOT"/styles.css "$ROOT"/*.js "$ROOT"/tests/e2e/*.js "$TMP"/
failed=0
run() { # name, extra head scripts, test script, query string
  head="<script src=\"mock.js\"></script>"
  [ -n "$2" ] && head="$head<script src=\"$2\"></script>"
  sed "s#<link rel=\"stylesheet\" href=\"styles.css\">#&$head#; s#</body>#<script src=\"$3\"></script></body>#" "$ROOT/index.html" > "$TMP/$1.html"
  out=$("$CHROME" --headless=new --disable-gpu --no-first-run --allow-file-access-from-files --virtual-time-budget=60000 --dump-dom "file://$TMP/$1.html$4" 2>/dev/null | sed -n '/@@START/,/@@END/p' | sed 's/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g')
  echo "== $1"; echo "$out" | grep -v '^@@'
  echo "$out" | grep -q '^PASS' || { echo "no results from $1"; failed=1; }
  echo "$out" | grep -qE '^(FAIL|CRASH|JSERROR)' && failed=1
}
run play "" play.test.js ""
run second second.seed.js second.test.js "?me=u_b"
run returning returning.seed.js returning.test.js "?me=u_b"
run slowconfig slowconfig.seed.js slowconfig.test.js "?me=u_b&slow=config&now=2026-12-23T12:00:00%2B07:00"
run earlyclock earlyclock.seed.js earlyclock.test.js "?me=u_b"
run pages-editor "" pages.test.js "#/team"
run pages-member second.seed.js pages.test.js "?me=u_b#/team"
run startup-signedout "" startup.test.js "?signedout=1"
run startup-stalled "" startup.test.js "?stall=1"
run noconfig second.seed.js noconfig.test.js "?me=u_b&drop=config"
[ $failed -eq 0 ] && echo "ALL PASSED" || echo "SOME FAILED"
exit $failed
