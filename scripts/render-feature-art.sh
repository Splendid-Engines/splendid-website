#!/usr/bin/env bash
# Render the brand-kit feature art for one writing piece.
# Usage: scripts/render-feature-art.sh <slug> <k> [extra query, e.g. "ph=ian"]
#   k = community | essay | report
# Writes public/assets/img/writing/<slug>-social.jpg (1200x630, og:image),
#        public/assets/img/writing/<slug>-portrait.jpg (1080x1350, LinkedIn post),
#        public/assets/img/writing/<slug>-feature.jpg (1600x900, on-site blog image).
# Needs google-chrome (or chromium) and python3 with Pillow. Serves public/ on :8765.
set -euo pipefail
SLUG="$1"; K="$2"; EXTRA="${3:-}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/assets/img/writing"; TMP="$(mktemp -d)"
CHROME="$(command -v google-chrome || command -v chromium || command -v chromium-browser)"
( cd "$ROOT/public" && python3 -m http.server 8765 >/dev/null 2>&1 ) & SRV=$!
trap 'kill $SRV 2>/dev/null; rm -rf "$TMP"' EXIT
sleep 1
U="http://localhost:8765/our-brand/feature-art/?k=$K&$EXTRA"
shot(){ "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars \
  --virtual-time-budget=5000 --window-size="$2" --screenshot="$TMP/$1.png" "$U&f=$3" >/dev/null 2>&1; }
shot social 1200,630 og
shot portrait 1080,1350 sq
shot feature 1600,900 bl
for n in social portrait feature; do
  python3 -c "from PIL import Image; Image.open('$TMP/$n.png').convert('RGB').save('$OUT/$SLUG-$n.jpg', quality=86, optimize=True, progressive=True)"
done
ls -la "$OUT/$SLUG"-{social,portrait,feature}.jpg
