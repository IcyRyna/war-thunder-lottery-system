"use strict";
(() => {
  const paths = {
    "package-open": '<path d="m3 7 9 5 9-5-9-5Z M3 7v10l9 5 9-5V7 M12 12v10 M7 4l10 5"/>',
    warehouse: '<path d="M3 21V9l9-6 9 6v12 M7 21V11h10v10 M7 15h10 M7 18h10"/>',
    save: '<path d="M4 3h13l3 3v15H4Z M8 3v6h8V3 M8 21v-8h8v8"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0Z M8 5H4v3a4 4 0 0 0 4 4 M16 5h4v3a4 4 0 0 1-4 4 M12 13v7 M7 21h10"/>',
    "chart-no-axes-combined": '<path d="M3 20h18 M6 16V9 M12 16V4 M18 16v-5"/>',
    "circle-user-round": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="3"/><path d="M6 18c1-5 11-5 12 0"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3c0-5 12-5 12 0v3 M16 5a3 3 0 0 1 0 6 M18 14c3 0 3 3 3 6"/>',
    coins: '<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v8c0 4 12 4 12 0V6 M3 10c0 4 12 4 12 0 M16 11c7 0 7 6 0 6 M21 14v5c0 3-8 3-10 1"/>',
    "volume-2": '<path d="M4 9h4l5-4v14l-5-4H4Z M16 8c3 2 3 6 0 8 M19 5c5 4 5 10 0 14"/>',
    "volume-x": '<path d="M3 9h4l5-4v14l-5-4H3Z M16 9l5 6 M21 9l-5 6"/>',
    "rotate-ccw": '<path d="M4 9a8 8 0 1 1 1 9 M4 3v6h6"/>',
    "sliders-horizontal": '<path d="M3 6h6m4 0h8 M3 12h12m4 0h2 M3 18h2m4 0h12 M9 3v6 M15 9v6 M5 15v6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>', "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="m6 6 12 12 M18 6 6 18"/>', check: '<path d="m5 12 4 4L19 6"/>', plus: '<path d="M12 4v16 M4 12h16"/>',
    "arrow-up-right": '<path d="M6 18 18 6 M6 6h12v12"/>',
    pencil: '<path d="m4 16-1 5 5-1L20 8l-4-4Z M13 7l4 4"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5"/>',
    upload: '<path d="M12 15V3m-5 5 5-5 5 5 M4 16v5h16v-5"/>',
    "trash-2": '<path d="M3 6h18 M8 6V3h8v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7"/>',
    "triangle-alert": '<path d="m12 3 10 18H2Z M12 9v5 M12 17v.5"/>',
    "circle-help": '<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 7-4 6 0-.5 2-3 2-3 5 M12 17v.5"/>',
    "circle-alert": '<circle cx="12" cy="12" r="9"/><path d="M12 6v7 M12 17v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v7 M12 7v.5"/>',
    "circle-check": '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
    "layers-3": '<path d="m2 7 10 5 10-5-10-5Z M2 12l10 5 10-5 M2 17l10 5 10-5"/>',
    "list-tree": '<path d="M5 3v15h5 M5 8h5 M13 8h8 M13 18h8"/>',
    "notebook-tabs": '<path d="M5 3h14v18H5Z M2 7h5 M2 12h5 M2 17h5 M10 7h5 M10 12h5"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5 M4 12c0 4 16 4 16 0"/>',
    "shield-check": '<path d="m12 2 8 4v7c0 5-8 9-8 9s-8-4-8-9V6Z m-4 10 3 3 5-6"/>',
    "package-check": '<path d="m3 6 8 4 8-4-8-4Z M3 6v12l8 4 4-2 M11 10v12 M15 15l3 3 4-5"/>',
    percent: '<path d="M5 19 19 5"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/>',
    menu: '<path d="M4 6h16 M4 12h16 M4 18h16"/>',
    infinity: '<path d="M12 12C6 1-4 12 4 17c4 3 8-5 8-5s4-8 8-5c8 5-2 16-8 5Z"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  };
  window.LotteryIcons = {
    refresh(root = document) {
      root.querySelectorAll("i[data-icon]").forEach((element) => {
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("viewBox", "0 0 24 24"); icon.setAttribute("fill", "none"); icon.setAttribute("stroke", "currentColor");
        icon.setAttribute("stroke-width", "2.1"); icon.setAttribute("stroke-linecap", "round"); icon.setAttribute("stroke-linejoin", "round");
        icon.setAttribute("aria-hidden", "true"); icon.setAttribute("class", `ui-icon ${element.className}`);
        icon.innerHTML = paths[element.dataset.icon] || paths["package-open"];
        element.replaceWith(icon);
      });
    }
  };
})();
