#!/usr/bin/env bash
# Run on an isolated host. The historical browser workload launches a temporary browser
# with a new context per sample. The local access fixture is never used in a player profile.
set -euo pipefail
mode=${1:-browser}
case "$mode" in core|browser) ;; *) echo "Expected core or browser" >&2; exit 2 ;; esac
repo=$(cd "$(dirname "$0")/.." && pwd)
outputs=$(mkdir -p "${2:-qa/results/v050}" && cd "${2:-qa/results/v050}" && pwd)
fixtures="$repo/qa/fixtures/v050"
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
for artifact in source-preflight v044-core-performance v050-core-performance opt-browser-performance; do
  if [[ -e "$outputs/$artifact.json" ]]; then
    echo "Use a fresh output directory to keep independent measurements separate" >&2
    exit 2
  fi
done
node "$repo/qa/v050-source-preflight.mjs" > "$outputs/source-preflight.json"
test "$(git hash-object "$fixtures/preview-historical.mjs")" = 7f2ba7ba9fe576e74a3184cecfc808401abf96c7
for role in source-e8d558 source-752; do
  cp -R "$fixtures/$role" "$work/$role"
  mkdir -p "$work/$role/scripts" "$work/$role/qa/results"
  cp "$fixtures/preview-historical.mjs" "$work/$role/scripts/preview.mjs"
done
baseline="$work/source-e8d558"
cd "$work/source-752"
export TTPT_BASELINE_SOURCE_COMMIT=e8d55847901d47d1b8a22caa79dd65c05a338165
export TTPT_SOURCE_COMMIT=752fbf90a3311b277dba637ae391ad3c1696ada7
TTPT_SOURCE_COMMIT="$TTPT_BASELINE_SOURCE_COMMIT" node qa/opt-core-performance.mjs "$baseline" "$outputs/v044-core-performance.json"
node qa/opt-core-performance.mjs . "$outputs/v050-core-performance.json"
if [[ "$mode" == core ]]; then exit 0; fi
# On hosted Linux runners google-chrome is preinstalled; an explicit path is also supported.
export CHROME_PATH=${CHROME_PATH:-$(command -v google-chrome)}
"$CHROME_PATH" --version
# Install the existing QA driver outside both measured source trees.
npm install --prefix "$work" --ignore-scripts --no-audit --no-fund playwright-core@1.56.1
# The recovered workload uses isolated ports 4191 and 4192. Refuse occupied ports.
node --input-type=module - <<'JS'
import net from 'node:net';
for (const port of [4191,4192]) {
  const socket = net.createServer();
  await new Promise((ok,fail)=>socket.once('error',fail).listen(port,'127.0.0.1',ok));
  await new Promise(ok=>socket.close(ok));
}
JS
unset PORT SITES_MANAGED_LINUX_CONTAINER
node qa/opt-browser-performance.mjs "$baseline"
cp qa/results/opt-browser-performance.json qa/results/opt-perf-{baseline,candidate}.png "$outputs/"
node "$repo/qa/check-v050-browser-performance.mjs" "$outputs"
