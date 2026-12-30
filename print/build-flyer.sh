#!/usr/bin/env bash
#
# Builds print/fat-unc-studios-flyer.pdf from flyer.html.tmpl.
#
# The template carries two placeholders so the repo doesn't have to store a
# multi-megabyte base64 blob: __FONTS__ (the Google Fonts faces the website
# uses) and __QR__ (assets/fat-unc-qr.jpg). Both get inlined here, which is
# what makes the generated HTML render the same with no network and no font
# install — Chrome is only asked to lay out and print it.
set -euo pipefail

cd "$(dirname "$0")"

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONT_CSS="assets/fonts-inline.css"
QR="assets/fat-unc-qr.jpg"
OUT_HTML="build/flyer.html"
OUT_PDF="fat-unc-studios-flyer.pdf"

mkdir -p build

python3 - "$FONT_CSS" "$QR" <<'PY'
import base64, sys, pathlib

fonts = pathlib.Path(sys.argv[1]).read_text()
qr = base64.b64encode(pathlib.Path(sys.argv[2]).read_bytes()).decode()

html = pathlib.Path('flyer.html.tmpl').read_text()
html = html.replace('__FONTS__', fonts)
html = html.replace('__QR__', 'data:image/jpeg;base64,' + qr)
pathlib.Path('build/flyer.html').write_text(html)
PY

# --headless=new honours print-color-adjust; the old headless silently dropped
# filled backgrounds, which on a black flyer meant a blank page.
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
	--print-to-pdf="$OUT_PDF" "file://$PWD/$OUT_HTML" 2>/dev/null

echo "wrote $PWD/$OUT_PDF"
