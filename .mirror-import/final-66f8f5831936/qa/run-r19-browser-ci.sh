#!/usr/bin/env bash
# Hosted Actions only; no local cloud-browser state is opened or cleaned.
set -euo pipefail
if [[ "${GITHUB_ACTIONS:-}" != true || "${CI:-}" != true ]]; then
  echo 'This entry point is restricted to GitHub Actions. Use syntax and pure validator tests locally.' >&2
  exit 2
fi
if [[ "${GITHUB_REPOSITORY:-}" != nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang || "${GITHUB_REF:-}" != refs/heads/development/site-compatible-resume ]]; then
  echo 'Only the approved repository development branch may run this suite.' >&2
  exit 2
fi
ci_repo=$(cd "$(dirname "$0")/.." && pwd)
ci_output="${RUNNER_TEMP:?RUNNER_TEMP is required}/r19-browser-results"
mkdir -p "$ci_output"
if [[ -e "$ci_output/bootstrap.log" ]]; then
  echo 'Refusing to overwrite a previous CI attempt.' >&2
  exit 2
fi
exec > >(tee "$ci_output/bootstrap.log") 2>&1
ci_deps=$(mktemp -d "$RUNNER_TEMP/r19-browser-deps.XXXXXX")
trap 'rm -rf -- "$ci_deps"' EXIT
ci_chrome=${CHROME_PATH:-$(command -v google-chrome || command -v google-chrome-stable || true)}
if [[ -z "$ci_chrome" || ! -x "$ci_chrome" ]]; then
  echo 'The hosted runner has no preinstalled Google Chrome; no browser download or security fallback is attempted.' >&2
  exit 2
fi
"$ci_chrome" --version
npm install --prefix "$ci_deps" --ignore-scripts --no-audit --no-fund playwright-core@1.56.1
node "$ci_repo/qa/run-r19-browser-ci.mjs" \
  --output "$ci_output" \
  --playwright-module "$ci_deps/node_modules/playwright-core/index.mjs" \
  --chrome "$ci_chrome"
