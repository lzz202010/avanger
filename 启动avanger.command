#!/bin/bash
# 双击启动 avanger 本地预览（自动选择 8336 或 8338 空闲端口）
cd "$(dirname "$0")"
PORT=8336
if lsof -i :$PORT >/dev/null 2>&1; then PORT=8338; fi
( sleep 1; open "http://localhost:$PORT/" ) &
python3 -m http.server $PORT
