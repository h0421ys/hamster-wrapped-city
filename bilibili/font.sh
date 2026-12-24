#!/bin/bash
# 重新做随包字体：只留 B站版用到的字。需要 pip install fonttools brotli
set -e
cd "$(dirname "$0")"
node build.mjs --chars
tmp=$(mktemp -d)
curl -fsSL -o "$tmp/font.ttf" https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf
python3 -m fontTools.subset "$tmp/font.ttf" --text-file=font-chars.txt --unicodes=U+20-7E,U+D7 --flavor=woff2 --output-file=font.woff2
rm -r "$tmp"
ls -l font.woff2
