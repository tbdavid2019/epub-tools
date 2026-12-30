// domutils 4 移除了 isTag（改由 domhandler 提供），但 css-select 6 仍把
// domutils 整包當 adapter 用、會呼叫 adapter.isTag。安裝後在 css-select 的
// ESM 與 CJS 入口補上 isTag shim，避免執行期 adapter.isTag is not a function。
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const isTag =
  '((node) => node != null && (node.type === "tag" || node.type === "script" || node.type === "style"))';

const targets = [
  {
    file: join(root, "node_modules/css-select/dist/esm/index.js"),
    from: 'import * as DomUtils from "domutils";',
    to:
      'import * as DomUtilsImport from "domutils";\n' +
      `const DomUtils = { ...DomUtilsImport, isTag: DomUtilsImport.isTag ?? ${isTag} };`,
  },
  {
    file: join(root, "node_modules/css-select/dist/commonjs/index.js"),
    from: 'const DomUtils = __importStar(require("domutils"));',
    to:
      'const DomUtilsImport = __importStar(require("domutils"));\n' +
      `const DomUtils = { ...DomUtilsImport, isTag: DomUtilsImport.isTag ?? ${isTag} };`,
  },
];

for (const { file, from, to } of targets) {
  if (!existsSync(file)) continue;
  const source = readFileSync(file, "utf8");
  if (source.includes("DomUtilsImport")) continue;
  if (!source.includes(from)) {
    console.warn(`[patch-css-select-is-tag] pattern not found, skipped: ${file}`);
    continue;
  }
  writeFileSync(file, source.replace(from, to));
  console.log(`[patch-css-select-is-tag] patched ${file}`);
}
