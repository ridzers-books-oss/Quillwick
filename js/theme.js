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
    btn.setAttribute("aria-label", "Switch day or night. Click an orb to change the accent colour.");
    btn.title = "Yin-yang: day / night. Orbs: accent colour (on phones hold and drag to an orb)";

    // small button beside the orb that opens the Appearance menu
    const mbtn = document.createElement("button");
    mbtn.type = "button"; mbtn.className = "theme-menu"; mbtn.id = "themeMenuBtn";
    mbtn.setAttribute("aria-haspopup", "dialog"); mbtn.setAttribute("aria-expanded", "false");
    mbtn.setAttribute("aria-label", "Appearance menu"); mbtn.title = "Appearance menu";
    mbtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
    btn.after(mbtn);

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
      mbtn.setAttribute("aria-expanded", open);
      document.body.classList.toggle("sheet-open", open);
    };
    mbtn.addEventListener("click", e => { e.stopPropagation(); set(!panel.classList.contains("open")); });

    // ---- the orb itself: yin-yang = day/night, outer orbs = accent colour ----
    const toggleMode = () => { const t = mode() === "dark" ? "light" : "dark"; pending = null; put(KEY, t); applyMode(t); };
    const chooseAccent = p => { put(AKEY, p.id); applyAccent(p); };
    const tip = document.createElement("div"); tip.className = "ttip"; document.body.append(tip);
    const showTip = text => {
      if (!text) { tip.classList.remove("show"); return; }
      const r = btn.getBoundingClientRect();
      tip.textContent = text; tip.style.left = (r.left + r.width / 2) + "px"; tip.style.top = (r.bottom + 6) + "px";
      tip.classList.add("show");
    };
    const dotEls = () => btn.querySelectorAll(".dot");
    const mark = p => dotEls().forEach(d => d.classList.toggle("pick", !!p && d.dataset.id === p.id));
    // what is under the pointer? (the ring is 44 units wide, orbs sit on a circle of radius 18.5)
    function hit(e, reach, allowCore) {
      const r = btn.getBoundingClientRect(), u = r.width / 44;
      const x = (e.clientX - r.left) / u - 22, y = (e.clientY - r.top) / u - 22;
      if (allowCore && Math.hypot(x, y) <= 12.5) return { core: true };
      let best = null, bd = 1e9;
      PRESETS.forEach((p, i) => {
        const a = i * Math.PI / 4 - Math.PI / 2, dd = Math.hypot(x - 18.5 * Math.cos(a), y - 18.5 * Math.sin(a));
        if (dd < bd) { bd = dd; best = p; }
      });
      return bd <= reach ? { dot: best } : {};
    }
    const coreTip = () => "Switch to " + (mode() === "dark" ? "Day" : "Night");
    let down = null;
    const startDrag = () => { if (!down) return; down.drag = true; btn.classList.add("picking"); if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} };
    const endPress = () => { if (down) clearTimeout(down.timer); down = null; btn.classList.remove("picking"); mark(null); showTip(""); };
    btn.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse", drag: false, timer: null };
      if (down.touch) {
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        down.timer = setTimeout(startDrag, 280); // hold = open the orbs, then slide to one
      }
    });
    btn.addEventListener("pointermove", e => {
      if (down && down.touch) {
        if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { clearTimeout(down.timer); startDrag(); }
        if (down.drag) { const h = hit(e, 13, false); mark(h.dot); showTip(h.dot ? h.dot.name : ""); }
      } else if (e.pointerType === "mouse") {
        const h = hit(e, 8, true);
        mark(h.dot); btn.style.cursor = h.dot || h.core ? "pointer" : "default";
        showTip(h.dot ? h.dot.name : h.core ? coreTip() : "");
      }
    });
    btn.addEventListener("pointerup", e => {
      if (!down) return;
      const d = down; endPress();
      if (d.touch) {
        if (d.drag) { const h = hit(e, 13, false); if (h.dot) chooseAccent(h.dot); }
        else toggleMode(); // a quick tap anywhere on the orb = day / night
      } else {
        const h = hit(e, 8, true);
        if (h.core) toggleMode(); else if (h.dot) chooseAccent(h.dot);
      }
    });
    btn.addEventListener("pointercancel", endPress);
    btn.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { mark(null); showTip(""); btn.style.cursor = ""; } });
    btn.addEventListener("contextmenu", e => e.preventDefault());
    // keyboard: Enter / Space = day/night, left / right arrows = next / previous accent
    btn.addEventListener("click", e => { if (e.detail === 0) toggleMode(); e.stopPropagation(); });
    btn.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const i = PRESETS.indexOf(preset()), n = PRESETS.length;
      chooseAccent(PRESETS[(i + (e.key === "ArrowRight" ? 1 : n - 1)) % n]);
    });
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
    document.addEventListener("click", e => { if (!panel.contains(e.target) && !mbtn.contains(e.target)) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    applyMode(mode()); applyAccent(preset()); turnCore(false);

  });
})();

/* PWA: register the service worker (needed by PWABuilder) */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* logo can't be dragged (Firefox ignores the CSS rule for links) */
document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(".brand, .logo")) e.preventDefault(); });
