---
name: Vite workflow port detection fix
description: How to fix DIDNT_OPEN_A_PORT for the ascend web artifact workflow
---

The Replit workflow system consistently failed to detect port 3000 for the `artifacts/ascend: web` workflow with `DIDNT_OPEN_A_PORT`, even though Vite was actually serving on that port.

**Root cause:** A combination of issues:
1. `strictPort: true` caused Vite to fail silently if a zombie process from a previous failed restart held port 3000 in TIME_WAIT
2. The `cd /home/runner/workspace/artifacts/ascend && pnpm run dev` run command added a bash wrapper shell that orphaned on workflow kill (SIGKILL hit the bash parent, not the vite child)
3. Port 3000 had some conflict history in this environment

**Fix applied:**
- `vite.config.ts`: Use `port: 5173`, `strictPort: false`, `host: "0.0.0.0"` — removed hard PORT env var requirement (just use `process.env.BASE_PATH ?? "/"`)
- `artifact.toml`: `localPort = 5173`, `PORT = "5173"`, run = `pnpm --filter @workspace/ascend run dev` (no cd wrapper)
- `package.json`: `"dev": "vite dev"` (not `vite --config vite.config.ts`)

**Why:** `pnpm --filter` runs pnpm directly without a shell wrapper, so SIGKILL from the workflow system hits the actual node process cleanly. Port 5173 was free of any history. `strictPort: false` means Vite can fall back rather than crashing.

**How to apply:** For any new web artifact in this monorepo that has workflow detection issues, use port 5173+, `strictPort: false`, and the `pnpm --filter` run command style.
