#!/usr/bin/env bash
# Browser check for lesson pages: page overflow at mobile/desktop widths,
# JS errors, and screenshots for visual review.
#
# Usage (from repo root):
#   bash .claude/skills/write-lessons/ui_check.sh comparator parity
# Output: overflow report on stdout; PNGs in $OUT (default $TEMP/ui-check).
#
# Why a probe page with iframes: headless Chrome enforces a minimum window
# width (~500px), so --window-size=390 does NOT emulate a phone. Iframes of a
# fixed width do. The probe must be served from the repo (same origin) so it
# can read iframe.contentDocument; it is deleted on exit.
set -u
PORT="${PORT:-8765}"
OUT="${OUT:-${TEMP:-/tmp}/ui-check}"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
[ $# -ge 1 ] || { echo "usage: $0 <lesson-id>..."; exit 2; }
mkdir -p "$OUT"
OUT_WIN="$(cd "$OUT" && pwd -W 2>/dev/null || pwd)"

python -m http.server "$PORT" >/dev/null 2>&1 &
SERVER=$!
cleanup() {
  rm -f _ui_probe.html _ui_shot.html
  kill "$SERVER" 2>/dev/null
  # On Windows, kill the real listener too (python may be a child process).
  for p in $(netstat -ano 2>/dev/null | grep ":$PORT " | grep LISTENING | awk '{print $5}' | sort -u); do
    taskkill //PID "$p" //F >/dev/null 2>&1
  done
}
trap cleanup EXIT
timeout 20 bash -c "until curl -sf http://localhost:$PORT/ >/dev/null; do sleep 1; done" || { echo "server did not start"; exit 1; }

# 1) Overflow + JS error report.
{
  echo '<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">'
  for id in "$@"; do
    for w in 390 1280; do
      echo "<iframe data-id=\"$id\" src=\"index.html#/lesson/$id\" style=\"width:${w}px;height:1500px;border:0\"></iframe>"
    done
  done
  cat <<'EOF'
<pre id="o"></pre>
<script>
document.querySelectorAll('iframe').forEach(f => {
  f.contentWindow.addEventListener('error', e => (f.errs = (f.errs || []).concat(e.message)));
});
setTimeout(() => {
  const lines = [...document.querySelectorAll('iframe')].map(f => {
    const d = f.contentDocument, de = d.documentElement;
    const sections = d.querySelectorAll('.lesson-section').length;
    const over = de.scrollWidth > de.clientWidth + 2;
    let culprit = '';
    if (over) {
      const wide = [...d.querySelectorAll('.lesson-section > *')]
        .filter(e => e.getBoundingClientRect().right > de.clientWidth + 2)
        .map(e => e.tagName + '.' + e.className + ' "' + (e.textContent || '').slice(0, 40) + '"');
      culprit = '\n    wide: ' + wide.slice(0, 3).join('\n          ');
    }
    return `${over ? 'OVERFLOW' : 'ok      '} ${f.dataset.id} @${f.style.width}: clientW=${de.clientWidth} scrollW=${de.scrollWidth} sections=${sections}` +
      (f.errs ? '\n    JS errors: ' + f.errs.join(' | ') : '') + culprit;
  });
  document.getElementById('o').textContent = lines.join('\n');
}, 3000);
</script></body></html>
EOF
} > _ui_probe.html
"$CHROME" --headless=new --disable-gpu --virtual-time-budget=8000 --window-size=1400,1600 \
  --dump-dom "http://localhost:$PORT/_ui_probe.html" 2>/dev/null \
  | sed -n '/<pre id="o">/,/<\/pre>/p' | sed 's/<[^>]*>//g; s/&gt;/>/g; s/&lt;/</g; s/&amp;/\&/g'

# 2) Screenshots: full-page desktop + 390px-wide mobile (via iframe).
for id in "$@"; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 \
    --window-size=1280,9000 --screenshot="$OUT_WIN/$id-desktop.png" \
    "http://localhost:$PORT/#/lesson/$id" 2>/dev/null
  echo "<!doctype html><html><body style=\"margin:0\"><iframe src=\"index.html#/lesson/$id\" style=\"width:390px;height:14000px;border:0\"></iframe></body></html>" > _ui_shot.html
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 \
    --window-size=390,14000 --screenshot="$OUT_WIN/$id-mobile.png" \
    "http://localhost:$PORT/_ui_shot.html" 2>/dev/null
done

# 3) Slice tall screenshots so the Read tool shows them at legible scale.
python -I - "$OUT_WIN" "$@" <<'EOF'
import sys
from PIL import Image
out, ids = sys.argv[1], sys.argv[2:]
for i in ids:
    for kind, step in (("desktop", 1400), ("mobile", 2000)):
        im = Image.open(f"{out}/{i}-{kind}.png")
        w, h = im.size
        for n, y in enumerate(range(0, h, step)):
            im.crop((0, y, w, min(h, y + step))).save(f"{out}/{i}-{kind}-{n:02d}.png")
print("screenshots:", out)
EOF
