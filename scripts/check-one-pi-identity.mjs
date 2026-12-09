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
console.log("one-pi identity ok");
