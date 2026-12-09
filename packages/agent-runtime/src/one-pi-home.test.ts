import { homedir } from "node:os";
import { join, sep } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  onePiAgentDir,
  onePiDataDir,
  onePiGlobalAgentsDir,
  onePiModesDir,
  onePiProjectAgentsDir,
  onePiProjectRoot,
} from "./one-pi-home.js";

const ENV = ["PI_DESKTOP_DATA_DIR", "PI_DESKTOP_AGENTS_DIR", "PI_DESKTOP_DEV"] as const;
const saved = Object.fromEntries(ENV.map((key) => [key, process.env[key]]));

function clearEnv(): void {
  for (const key of ENV) delete process.env[key];
}

function segments(path: string): string[] {
  return path.split(sep);
}

afterEach(() => {
  for (const key of ENV) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("one-pi home", () => {
  it("keeps packaged defaults off ~/.pi, ~/.agents, and ~/.pi-desktop", () => {
    clearEnv();
    const home = homedir();
    expect(onePiDataDir()).toBe(join(home, ".one-pi"));
    expect(onePiAgentDir()).toBe(join(home, ".one-pi", "agent"));
    expect(onePiModesDir()).toBe(join(home, ".one-pi", "modes"));
    expect(onePiGlobalAgentsDir()).toBe(join(home, ".one-pi", "agents"));
    expect(onePiProjectRoot("/w")).toBe(join("/w", ".one-pi"));
    expect(onePiProjectAgentsDir("/w")).toBe(join("/w", ".one-pi", "agents"));
    for (const path of [onePiAgentDir(), onePiModesDir(), onePiGlobalAgentsDir(), onePiProjectAgentsDir("/w")]) {
      expect(segments(path)).not.toContain(".pi");
      expect(segments(path)).not.toContain(".agents");
      expect(segments(path)).not.toContain(".pi-desktop");
    }
  });

  it("follows the installation data dir and the agents override", () => {
    clearEnv();
    process.env.PI_DESKTOP_DEV = "1";
    expect(onePiAgentDir()).toBe(join(homedir(), ".one-pi-dev", "agent"));
    process.env.PI_DESKTOP_DATA_DIR = "/tmp/one-pi-profile";
    expect(onePiModesDir()).toBe(join("/tmp/one-pi-profile", "modes"));
    process.env.PI_DESKTOP_AGENTS_DIR = "/tmp/agents-root";
    expect(onePiGlobalAgentsDir()).toBe("/tmp/agents-root");
  });
});
