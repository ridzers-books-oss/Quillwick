(() => {
  const root = document.documentElement, KEY = "quillwick-theme", AKEY = "quillwick-accent";
  // accent presets: h = surface hue, ah = accent (title / border) hue, c = swatch colour
  const PRESETS = [
    { id: "jade",    name: "Jade",    h: 165, ah: 42,  c: "#3fae93" },
    { id: "amber",   name: "Amber",   h: 38,  ah: 45,  c: "#d6a13a" },
    { id: "crimson", name: "Crimson", h: 352, ah: 38,  c: "#e0605a" },
    { id: "violet",  name: "Violet",  h: 268, ah: 285, c: "#8a7be8" },
    { id: "azure",   name: "Azure",   h: 208, ah: 192, c: "#4aa3e0" },
    { id: "ember",   name: "Ember",   h: 22,  ah: 36,  c: "#e68a3c" },
    { id: "forest",  name: "Forest",  h: 138, ah: 78,  c: "#58c27d" },
    { id: "rose",    name: "Rose",    h: 326, ah: 346, c: "#d46aa8" }
  ];
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const mode = () => root.getAttribute("data-theme") || "dark";
  const preset = () => PRESETS.find(p => p.id === get(AKEY)) || PRESETS[0];

  function applyAccent(p) {
    root.style.setProperty("--h", p.h);
    root.style.setProperty("--ah", p.ah);
    root.setAttribute("data-accent", p.id);
    document.querySelectorAll(".theme .dot").forEach(d => d.classList.toggle("on", d.dataset.id === p.id));
    document.querySelectorAll(".swatch").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === p.id));
  }
  // the yin-yang turns clockwise each switch: Night shows the light side, Day the dark side
  let angle = (get(KEY) || "dark") === "light" ? 180 : 0, pending = null;
  function turnCore(animate) {
    const core = document.querySelector(".theme .core");
    if (!core) return;
    core.style.transition = animate ? "" : "none";
    core.style.transform = `rotate(${angle}deg)`;
  }
  function applyMode(t) {
    if (root.getAttribute("data-theme") && root.getAttribute("data-theme") !== t) { angle += 540; turnCore(true); }
    root.setAttribute("data-theme", t);
    const f = document.getElementById("favicon");
    if (f) f.href = "assets/brand/favicon-" + (t === "dark" ? "white" : "dark") + ".png";
    document.querySelectorAll(".mode button").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === t));
  }
  // apply before paint so there is no flash
  applyMode(get(KEY) || "dark");
  applyAccent(preset());

  const dots = PRESETS.map((p, i) => { const a = i * Math.PI / 4 - Math.PI / 2; return `<circle class="dot" data-id="${p.id}" cx="${(22 + 18.5 * Math.cos(a)).toFixed(2)}" cy="${(22 + 18.5 * Math.sin(a)).toFixed(2)}" r="2.2" fill="${p.c}"/>`; }).join("");
  const ICON = `<svg viewBox="0 0 44 44" aria-hidden="true"><g class="ring">${dots}</g>
    <g class="core">
    <circle class="yang" cx="22" cy="22" r="11.5"/>
    <path class="yin" d="M22 10.5A11.5 11.5 0 0 1 22 33.5A5.75 5.75 0 0 1 22 22A5.75 5.75 0 0 0 22 10.5Z"/>
    <circle class="ringdot" cx="22" cy="16.25" r="1.75"/><circle class="yang" cx="22" cy="27.75" r="1.9"/>
    <circle cx="22" cy="22" r="11.5" fill="none" stroke="currentColor" stroke-width="1.6"/>
  </g></svg>`;
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';

  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("themeBtn");
    btn.innerHTML = ICON;
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Theme: day or night and accent colour");
    btn.title = "Theme and colour";

    // theme panel (bottom sheet on phones, popover on desktop)
    const back = document.createElement("div"); back.className = "tback";
    const panel = document.createElement("div");
    panel.className = "tpanel"; panel.id = "tpanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Theme");
    panel.innerHTML = `<div class="tgrab" aria-hidden="true"></div>
      <div class="thead"><h3>Appearance</h3><button type="button" class="tclose" aria-label="Close">✕</button></div>
      <div class="mode" role="group" aria-label="Day or night">
        <button type="button" data-mode="light">${SUN}<span>Day</span></button>
        <button type="button" data-mode="dark">${MOON}<span>Night</span></button>
      </div>
      <h4>Accent colour</h4>
      <div class="swatches" role="group" aria-label="Accent colour">
        ${PRESETS.map(p => `<button type="button" class="swatch" data-id="${p.id}" style="--c:${p.c}" aria-label="${p.name}"><i></i><span>${p.name}</span></button>`).join("")}
      </div>`;
    document.body.append(back, panel);

    const set = open => {
      if (!open && pending) { const t = pending; pending = null; if (t !== mode()) { put(KEY, t); applyMode(t); } }
      panel.classList.toggle("open", open); back.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open);
      document.body.classList.toggle("sheet-open", open);
    };
    btn.addEventListener("click", e => { e.stopPropagation(); set(!panel.classList.contains("open")); });
    back.addEventListener("click", () => set(false));
    panel.querySelector(".tclose").addEventListener("click", () => set(false));
    panel.addEventListener("click", e => {
      const m = e.target.closest(".mode button"), sw = e.target.closest(".swatch");
      if (m) { // remember the choice; the swirl and the new colours happen when the menu closes
        pending = m.dataset.mode;
        panel.querySelectorAll(".mode button").forEach(b => b.setAttribute("aria-pressed", b === m));
      }
      if (sw) { put(AKEY, sw.dataset.id); applyAccent(PRESETS.find(p => p.id === sw.dataset.id)); }
    });
    document.addEventListener("click", e => { if (!panel.contains(e.target) && !btn.contains(e.target)) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { set(false); closeMenu(); } });
    applyMode(mode()); applyAccent(preset()); turnCore(false);

    // mobile menu
    const burger = document.getElementById("burger"), nav = document.getElementById("siteNav"), top = document.querySelector(".top");
    function closeMenu() { if (top) { top.classList.remove("menu-open"); if (burger) { burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); } } }
    if (!burger || !nav) return;
    burger.addEventListener("click", e => {
      e.stopPropagation(); set(false);
      const open = !top.classList.contains("menu-open");
      top.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("click", e => { if (!top.contains(e.target)) closeMenu(); });
    window.matchMedia("(min-width:701px)").addEventListener("change", closeMenu);
  });
})();
