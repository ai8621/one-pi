/**
 * One-Pi's own agent, mode, and capability roots.
 *
 * Packaged data lives in `~/.one-pi` (development: `~/.one-pi-dev`, or
 * `PI_DESKTOP_DATA_DIR`). Agent files, modes, MCP servers, skills, and
 * subagents stay under that root so they do not share `~/.pi`, `~/.pi/agent`,
 * `~/.pi/modes`, or `~/.agents` with an installed PI-Desktop or the pi CLI.
 * A workspace uses `<workspace>/.one-pi` for the same reason.
 * Plan and goal approvals are `<workspace>/.one-pi/plan` and
 * `<workspace>/.one-pi/goal`. The builtin goal mode writes
 * `<workspace>/.one-pi/goals`. These are not shared with `.pi`.
 *
 * Importers that only read another tool's config must keep those foreign
 * paths. Do not route them through this module.
 */
import { homedir } from "node:os";
import { join } from "node:path";

export const ONE_PI_DIR_NAME = ".one-pi";
export const ONE_PI_DEV_DIR_NAME = ".one-pi-dev";

/** Installation data root. An explicit data dir wins over the dev/packaged name. */
export function onePiDataDir(home: string = homedir()): string {
  const override = process.env.PI_DESKTOP_DATA_DIR?.trim();
  if (override) return override;
  if (process.env.PI_DESKTOP_DEV === "1") return join(home, ONE_PI_DEV_DIR_NAME);
  return join(home, ONE_PI_DIR_NAME);
}

/** `~/.one-pi/agent` — SYSTEM.md, AGENTS.md, prompts, auth, and models. */
export function onePiAgentDir(home?: string): string {
  return join(onePiDataDir(home), "agent");
}

/** `~/.one-pi/modes`. */
export function onePiModesDir(home?: string): string {
  return join(onePiDataDir(home), "modes");
}

/**
 * Global capability root (`skills`, `servers`, `subagents`).
 * `PI_DESKTOP_AGENTS_DIR` replaces the whole root, matching host-core.
 */
export function onePiGlobalAgentsDir(home?: string): string {
  const override = process.env.PI_DESKTOP_AGENTS_DIR?.trim();
  if (override) return override;
  return join(onePiDataDir(home), "agents");
}

/** `<workspace>/.one-pi`. */
export function onePiProjectRoot(projectPath: string): string {
  return join(projectPath, ONE_PI_DIR_NAME);
}

/** `<workspace>/.one-pi/agents`. */
export function onePiProjectAgentsDir(projectPath: string): string {
  return join(onePiProjectRoot(projectPath), "agents");
}
