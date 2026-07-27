#!/bin/bash
set -euo pipefail
test -f index.html
git diff --check
