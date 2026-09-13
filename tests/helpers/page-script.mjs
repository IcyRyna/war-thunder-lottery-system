import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// 页面脚本都是 `window.X = ...` 形式的全局挂载，测试里用同样的方式加载：
// 按 index.html 的引用顺序传入，保持与浏览器一致的执行链。
export function loadPageWindow(...scriptPaths) {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  for (const rel of scriptPaths) {
    const source = readFileSync(path.join(PROJECT_ROOT, rel), "utf8");
    new Function("window", source)(sandbox.window);
  }
  return sandbox.window;
}
