"use strict";
(() => {
  const button = document.getElementById("serviceCheckButton");
  const message = document.getElementById("serviceMessage");
  let checking = false;
  async function check() {
    if (checking) return;
    checking = true; button.disabled = true;
    try {
      const response = await fetch("/api/health", { cache: "no-store", signal: AbortSignal.timeout(8000) });
      const health = await response.json();
      if (!response.ok) throw new Error("unavailable");
      if (health.serviceEnabled) { message.textContent = "服务已恢复，正在重新载入…"; location.reload(); }
      else message.textContent = "服务仍处于关闭状态，将在一分钟后再次检查。";
    } catch { message.textContent = "暂时无法连接服务器，请稍后再试。"; }
    finally { checking = false; button.disabled = false; }
  }
  button.addEventListener("click", check);
  setInterval(() => { if (!document.hidden) check(); }, 60000);
})();
