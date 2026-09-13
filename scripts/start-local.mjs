import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || "0.0.0.0";
const publicDir = path.join(root, "public");

function lanAddresses() {
  return Object.values(os.networkInterfaces())
    .flatMap((entries) => entries || [])
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address);
}

console.log("本地端已准备启动，抽奖记录、存档和爆率保存在当前浏览器的本地存储中");
console.log(`电脑访问：http://127.0.0.1:${port}`);
for (const address of lanAddresses()) console.log(`手机同一 Wi-Fi 访问：http://${address}:${port}`);

const child = spawn(process.execPath, [path.join(root, "server", "server.mjs")], {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    HOST: host,
    PORT: String(port),
    PUBLIC_DIR: publicDir,
    LOCAL_ONLY: "1"
  }
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => child.kill(signal));
}

child.once("error", (error) => {
  console.error(`[local] ${error.message}`);
  process.exitCode = 1;
});
child.once("exit", (code, signal) => {
  process.exitCode = typeof code === "number" ? code : signal ? 1 : 0;
});
