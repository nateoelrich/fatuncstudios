#!/usr/bin/env bash
#
# Builds both flyer PDFs from flyer.html.tmpl.
#
#   fat-unc-studios-flyer.pdf        black field, the website's own look
#   fat-unc-studios-flyer-light.pdf  white paper, for long or low-ink runs
#
# Same template and same layout for both — theme-light.css is appended as an
# override sheet for the light one, so a copy change only ever has to be made
# once. The template carries three placeholders so the repo doesn't have to
# store a multi-megabyte base64 blob in the file you actually edit:
# __FONTS__ (the Google Fonts faces the website uses), __QR__
# (assets/fat-unc-qr.jpg) and __THEME__.
set -euo pipefail

cd "$(dirname "$0")"

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

mkdir -p build

build_variant() {
	local theme_css="$1" out_pdf="$2" out_html="build/$3"

	python3 - "$theme_css" "$out_html" <<'PY'
import base64, pathlib, sys

theme_path, out_html = sys.argv[1], sys.argv[2]
theme = pathlib.Path(theme_path).read_text() if theme_path else ''
qr = base64.b64encode(pathlib.Path('assets/fat-unc-qr.jpg').read_bytes()).decode()

html = pathlib.Path('flyer.html.tmpl').read_text()
html = html.replace('__FONTS__', pathlib.Path('assets/fonts-inline.css').read_text())
html = html.replace('__QR__', 'data:image/jpeg;base64,' + qr)
html = html.replace('__THEME__', theme)
pathlib.Path(out_html).write_text(html)
PY

	# --headless=new honours print-color-adjust; the old headless silently
	# dropped filled backgrounds, which on the dark sheet meant a blank page.
	"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
		--print-to-pdf="$out_pdf" "file://$PWD/$out_html" 2>/dev/null

	echo "wrote $PWD/$out_pdf"
}

build_variant "" fat-unc-studios-flyer.pdf flyer.html
build_variant theme-light.css fat-unc-studios-flyer-light.pdf flyer-light.html
