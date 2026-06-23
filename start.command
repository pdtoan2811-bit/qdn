#!/bin/bash
#
# Double-click this file in Finder to preview the app locally.
# No Shopify account, no Partner app, no CLI — just the UI in your browser.
#
# Opens http://localhost:3000/preview
#

cd "$(dirname "$0")" || exit 1

echo "=================================================="
echo "  Collection Sorter — LOCAL preview (no Shopify)"
echo "=================================================="
echo

# 1. Node check
if ! command -v node >/dev/null 2>&1; then
  echo "❌ Node.js is not installed. Get it from https://nodejs.org (v20+)."
  read -r -p "Press Return to close..."
  exit 1
fi
echo "✓ Node $(node -v)"

# 2. Install dependencies on first run
if [ ! -d node_modules ]; then
  echo "→ Installing dependencies (first run only, ~1 min)..."
  npm install || { echo "❌ npm install failed."; read -r -p "Press Return to close..."; exit 1; }
fi

# 3. Open the browser once the server is listening (runs in the background)
(
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null http://localhost:3000/preview 2>/dev/null; then
      open "http://localhost:3000/preview"
      break
    fi
    sleep 1
  done
) &

# 4. Start the local preview server (mocked data, no authentication)
echo
echo "→ Starting local preview at http://localhost:3000/preview"
echo "   Your browser will open automatically. Press Ctrl+C to stop."
echo
npm run preview

echo
read -r -p "Server stopped. Press Return to close..."
