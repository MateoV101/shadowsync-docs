#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out="${1:-$here/../../docs/assets/images}"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
W=1400
H=880
profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT
for theme in light dark; do
	"$chrome" --headless=new --hide-scrollbars --disable-gpu --no-first-run --no-default-browser-check \
		--user-data-dir="$profile" --force-device-scale-factor=2 --window-size=$W,$H \
		--screenshot="$out/architecture-$theme.png" "file://$here/architecture.html?$theme" >/dev/null 2>&1
	python3 -c 'import sys; from PIL import Image; p = sys.argv[1]; Image.open(p).convert("RGB").quantize(256, dither=Image.Dither.NONE).save(p, optimize=True)' "$out/architecture-$theme.png"
	w=$(sips -g pixelWidth "$out/architecture-$theme.png" | awk '/pixelWidth/ {print $2}')
	h=$(sips -g pixelHeight "$out/architecture-$theme.png" | awk '/pixelHeight/ {print $2}')
	size=$(wc -c < "$out/architecture-$theme.png" | tr -d ' ')
	echo "architecture-$theme.png ${w}x${h} $size bytes"
	[ "$w" -eq $((W * 2)) ] && [ "$h" -eq $((H * 2)) ] || { echo "expected $((W * 2))x$((H * 2))"; exit 1; }
	[ "$size" -lt 409600 ] || { echo "over 400 KB"; exit 1; }
done
