#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -d launch-kit/node_modules/next ]]; then npm --prefix launch-kit ci; fi
STUDIO_EXPORT=1 NEXT_PUBLIC_STATIC_KIT=1 NEXT_TELEMETRY_DISABLED=1 npm --prefix launch-kit run build
node tools/deploy-kit.mjs --check
node tools/kit-check.mjs
if [[ " $* " == *" --cli "* ]]; then
  exec node tools/deploy-kit.mjs "$@"
fi
if [[ -z "${VERCEL_TOKEN:-}" && -f .env.local ]]; then
  exec node --env-file=.env.local tools/deploy-kit.mjs "$@"
fi
if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  read -rs -p 'Vercel token for avi (hidden): ' VERCEL_TOKEN </dev/tty
  printf '\n'
fi
VERCEL_TOKEN="$VERCEL_TOKEN" node tools/deploy-kit.mjs "$@"
