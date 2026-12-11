import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const widgetsDir = path.join(root, "widgets");
const jsFiles = fs.readdirSync(widgetsDir).filter((f) => f.endsWith(".js")).sort();

let checked = 0;
for (const file of jsFiles) {
  execFileSync(process.execPath, ["--check", path.join(widgetsDir, file)], { stdio: "pipe" });
  checked++;
}

const manifest = JSON.parse(fs.readFileSync(path.join(widgetsDir, "manifest.json"), "utf8"));
if (!Array.isArray(manifest.widgets) || manifest.widgets.length < 12) {
  throw new Error(`Expected >= 12 widgets in manifest.json, got ${manifest.widgets?.length}`);
}

console.log(`PASS: ${checked}/${jsFiles.length} widget JS files passed node --check + manifest.json validated (${manifest.widgets.length} cataloged widgets).`);