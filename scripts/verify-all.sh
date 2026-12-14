#!/usr/bin/env bash
# 本地门禁（与 CI 同口径）：基线副本未被改 → 压制守卫 → lint（eslint + tsc + prettier）→ 单测 → README 与数据一致 → 构建。
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

bash scripts/baseline/sync.sh --check
bash scripts/baseline/suppression-guard.sh
bun install --frozen-lockfile
bun run lint
bun test
bun run readme --check
bun run build
bash scripts/baseline/cleanup-worktrees.sh || true
echo "verify-all 通过"
