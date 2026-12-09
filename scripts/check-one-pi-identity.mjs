import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const pkg = JSON.parse(read("apps/desktop/package.json"));
const protocol = read("packages/shared/src/protocol.ts");
const paths = read("apps/desktop/electron/main/data-paths.ts");
const host = read("crates/host-core/src/main.rs");

function must(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

must(/export const APP_NAME = "One-Pi"/.test(protocol), "APP_NAME");
must(/export const APP_ID = "net\.aiuo\.one-pi"/.test(protocol), "APP_ID");
must(paths.includes('INSTALLATION_DATA_DIR_NAME = ".one-pi"'), "data dir");
must(paths.includes('DEVELOPMENT_DATA_DIR_NAME = ".one-pi-dev"'), "dev data dir");
must(host.includes('.join(".one-pi")'), "host-core data dir");
must(pkg.build.productName === "One-Pi", "productName");
must(pkg.build.appId === "net.aiuo.one-pi", "appId");
must(pkg.build.linux.executableName === "one-pi", "executable");
must(pkg.build.desktopName == null, "build.desktopName is not valid in electron-builder 26");
must(pkg.build.linux.desktopName == null, "linux.desktopName is not valid in electron-builder 26");
must(pkg.build.deb.packageName === "one-pi", "deb package");
must(pkg.build.rpm.packageName === "one-pi", "rpm package");
must(pkg.desktopName === "one-pi.desktop", "desktop file");
must(pkg.build.deb.packageName !== "pi-desktop", "deb must not replace pi-desktop");
must(!host.includes('.join(".pi-desktop")'), "host-core must not default to ~/.pi-desktop");

const ownSources = [
  "packages/agent-runtime/src/one-pi-home.ts",
  "packages/agent-runtime/src/custom-system-prompt.ts",
  "packages/agent-runtime/src/native-pi-session.ts",
  "packages/agent-runtime/src/project-instructions.ts",
  "packages/agent-runtime/src/prompt-templates.ts",
  "packages/agent-runtime/src/extensions/discovery.ts",
  "packages/agent-runtime/src/subagent-definitions.ts",
  "packages/agent-runtime/src/mode-definitions.ts",
  "apps/desktop/electron/main/runtime/mode-catalog.ts",
  "apps/desktop/src/components/settings/AgentMcpPage.tsx",
  "apps/desktop/src/components/settings/AgentSkillsPage.tsx",
  "apps/desktop/src/components/settings/AgentSubagentsPage.tsx",
  "crates/host-core/src/agent_capabilities.rs",
  "crates/host-core/src/config_sync/domains_capture.rs",
];
const forbidden = [
  'join(homedir(), ".pi"',
  'join(homedir(), ".agents"',
  'home.join(".pi")',
  'join(".pi").join("agent")',
  '"~/.agents/',
  '"~/.pi/',
  "`.agents/",
];
for (const file of ownSources) {
  const source = read(file);
  for (const needle of forbidden) {
    must(!source.includes(needle), `${file} still contains ${needle}`);
  }
}
must(read("packages/agent-runtime/src/one-pi-home.ts").includes('ONE_PI_DIR_NAME = ".one-pi"'), "one-pi home");
must(read("crates/host-core/src/agent_capabilities.rs").includes('AGENTS_DIR: &str = ".one-pi/agents"'), "project agents dir");
must(read("crates/host-core/src/agent_capabilities.rs").includes('installation_data_dir().join("agents")'), "global agents dir");
const importer = read("apps/desktop/electron/main/importers/pi.ts");
must(importer.includes('".pi", "agent", "sessions"'), "pi importer must keep reading ~/.pi");


const artifacts = read("crates/host-core/src/plans/artifact.rs");
must(artifacts.includes('WORKSPACE_STATE_DIR: &str = ".one-pi"'), "plan artifacts use .one-pi");
must(!artifacts.includes('".pi"') && !artifacts.includes(".pi/"), "plan artifacts must not use .pi");
const builtinGoal = read("packages/agent-runtime/src/mode-definitions.ts");
must(builtinGoal.includes('path: ".one-pi/goals/{{run.id}}.md"'), "builtin goal artifact");
must(!builtinGoal.includes(".pi/goals"), "builtin goal must not use .pi/goals");
const planPrompt = read("packages/agent-runtime/src/mode-prompts.ts");
must(planPrompt.includes("host writes a new .one-pi/plan artifact"), "plan prompt path");
must(!planPrompt.includes(".pi/plan"), "plan prompt must not use .pi/plan");

console.log("one-pi identity ok");
