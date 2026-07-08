#!/bin/zsh
cd "$(dirname "$0")"

export PATH="/Users/bode/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"

echo "Starting CRE Broker BD Dashboard..."
echo ""

OLD_PID=$(lsof -ti tcp:3001 2>/dev/null)
if [ -n "$OLD_PID" ]; then
  echo "Stopping old server on port 3001..."
  kill $OLD_PID 2>/dev/null || true
  sleep 1
fi

echo "Building latest version..."
./node_modules/.bin/next build

echo ""
echo "Opening app at http://localhost:3001"
open "http://localhost:3001"

echo ""
echo "Keep this window open while using the app."
./node_modules/.bin/next start --hostname 127.0.0.1 --port 3001

