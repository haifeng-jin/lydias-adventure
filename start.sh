#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🎒 正在启动 Lydia 的清晨上学记..."
echo "👉 请在浏览器中打开: http://localhost:${PORT}"
echo "按 Ctrl+C 停止服务。"
exec python3 -m http.server "${PORT}" --bind 127.0.0.1 --directory "${DIR}"
