"use strict";
(() => {
  const viewIds = { opening: "openingView", warehouse: "historyModal", saves: "savesModal", odds: "oddsModal" };
  const dialogs = new Map();
  let current = "";
  function showView(name) {
    if (name === "leaderboard") {
      showView(current || "opening");
      document.getElementById("navLeaderboardButton")?.click();
      return;
    }
    if (!viewIds[name]) name = "opening";
    if (current === name) return;
    current = name;
    document.querySelectorAll(".page-view").forEach((view) => { view.hidden = view.dataset.view !== name; });
    document.querySelectorAll("[data-view-target]").forEach((button) => {
      const active = button.dataset.viewTarget === name; button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current");
    });
    history.replaceState(null, "", `#${name}`);
    document.dispatchEvent(new CustomEvent("lottery:view", { detail: name }));
    window.LotteryIcons.refresh();
  }
  function openDialog(id) {
    const name = Object.keys(viewIds).find((key) => viewIds[key] === id);
    if (name) { showView(name); return; }
    const modal = document.getElementById(id);
    if (!modal || !modal.hidden) return;
    dialogs.set(id, document.activeElement);
    modal.hidden = false;
    document.querySelector(".page-shell").inert = true;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => (modal.querySelector("input:not([type=checkbox]),button") || modal).focus());
  }
  function closeDialog(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    if (modal.classList.contains("page-view")) { showView("opening"); return; }
    modal.hidden = true;
    const previous = dialogs.get(id); dialogs.delete(id);
    document.querySelector(".page-shell").inert = dialogs.size > 0;
    if (!dialogs.size) document.body.style.overflow = "";
    if (previous?.isConnected) previous.focus();
  }
  function init() {
    document.querySelectorAll("[data-view-target]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.viewTarget)));
    document.getElementById("chooseBoxButton").addEventListener("click", () => document.getElementById("caseToggleButton").click());
    document.getElementById("closeCasePicker").addEventListener("click", () => document.getElementById("mobileCaseScrim").click());
    document.getElementById("boxSearch").addEventListener("input", (event) => {
      const term = event.target.value.trim().toLowerCase();
      document.querySelectorAll(".box-tab").forEach((button) => { button.hidden = !button.dataset.search.includes(term); });
    });
    window.addEventListener("hashchange", () => showView(location.hash.slice(1)));
    window.matchMedia("(min-width: 1100px)").addEventListener("change", (event) => {
      if (!event.matches) return;
      document.body.classList.remove("case-panel-open");
      document.querySelector(".case-panel").removeAttribute("role");
      document.querySelector(".case-panel").removeAttribute("aria-modal");
      document.getElementById("caseToggleButton").setAttribute("aria-expanded", "false");
      document.getElementById("chooseBoxButton").setAttribute("aria-expanded", "false");
      if (!dialogs.size) document.body.style.overflow = "";
    });
    showView(location.hash.slice(1));
  }
  document.addEventListener("keydown", (event) => {
    const modal = [...document.querySelectorAll(".modal:not([hidden])")].at(-1)
      || (document.body.classList.contains("case-panel-open") && window.matchMedia("(max-width: 1099px)").matches ? document.querySelector(".case-panel") : null);
    if (event.key === "Escape" && modal?.classList.contains("case-panel")) { event.preventDefault(); document.getElementById("closeCasePicker").click(); return; }
    if (event.key === "Escape" && modal) { event.preventDefault(); closeDialog(modal.id); return; }
    if (event.key !== "Tab" || !modal) return;
    const focusable = [...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]')].filter((element) => element.getClientRects().length);
    const first = focusable[0], last = focusable.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.LotteryUI = { init, showView, openDialog, closeDialog };
})();
