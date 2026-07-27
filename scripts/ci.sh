#!/bin/bash
set -euo pipefail
test -f index.html
test -f kids-arts.html
node scripts/validate_arts_timeline.mjs
git diff --check
