import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline";

if (!process.stdin.isTTY) throw new Error("Run in an interactive terminal");
console.log("输入管理员密码（至少 8 位；输入不会回显），按 Enter 完成：");
readline.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);
let password = "";
process.stdin.on("keypress", (text, key) => {
  if (key?.ctrl && key.name === "c") { process.stdin.setRawMode(false); process.exit(130); }
  if (key?.name === "return") {
    process.stdin.setRawMode(false); process.stdin.pause();
    if (password.length < 8 || password.length > 128) { console.error("密码长度需要 8–128 个字符"); process.exitCode = 1; return; }
    const salt = randomBytes(16);
    console.log(`ADMIN_PASSWORD_SALT=${salt.toString("base64url")}\nADMIN_PASSWORD_HASH=${scryptSync(password, salt, 32).toString("base64url")}`);
    password = "";
  } else if (key?.name === "backspace") password = password.slice(0, -1);
  else if (text && !key?.ctrl && !key?.meta && password.length < 128) password += text;
});
