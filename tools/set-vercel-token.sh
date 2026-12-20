#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
IFS= read -rs -p 'Paste your Vercel token for avi, then press Enter: ' token </dev/tty
printf '\n'
if [[ -z "$token" || "$token" =~ [[:space:]] ]]; then
 echo 'Invalid input. No changes made.' >&2
 exit 1
fi
printf '%s' "$token" | node --input-type=module -e '
import fs from "node:fs"
const token=fs.readFileSync(0,"utf8")
const file=".env.local"
const current=fs.existsSync(file)?fs.readFileSync(file,"utf8"):""
const kept=current.split(/\r?\n/).filter(s=>!/^\s*(?:export\s+)?VERCEL_TOKEN\s*=/.test(s)).join("\n").trimEnd()
const tmp=file+"."+process.pid
fs.writeFileSync(tmp,(kept?kept+"\n":"")+"VERCEL_TOKEN="+token+"\n",{mode:0o600,flag:"wx"})
fs.renameSync(tmp,file)
'
unset token
echo 'Saved locally. No token printed.'
