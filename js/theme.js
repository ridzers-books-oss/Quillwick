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
  // one line icon per accent, matching its name (stroke = the accent colour)
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICONS = {
    jade:    I('<path d="M6.5 4h11l3.5 5-9 11L3 9z"/><path d="M3 9h18M9.5 4L8 9l4 11 4-11-1.5-5"/>'),
    amber:   I('<path d="M12 3c3.2 4 6 7 6 10.5a6 6 0 0 1-12 0C6 10 8.8 7 12 3z"/><path d="M9.2 14a3 3 0 0 0 2.3 2.7"/>'),
    crimson: I('<path d="M20 4L10.4 16.4 7.6 13.6z"/><path d="M5.8 11.8l6.4 6.4M9 15l-4 4"/><circle cx="4.2" cy="19.8" r=".9"/>'),
    violet:  I('<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>'),
    azure:   I('<path d="M2.5 7.5q2.4-3 4.75 0t4.75 0 4.75 0 4.75 0M2.5 13q2.4-3 4.75 0t4.75 0 4.75 0 4.75 0M2.5 18.5q2.4-3 4.75 0t4.75 0 4.75 0 4.75 0"/>'),
    ember:   I('<path d="M12 2.8c.6 3-1 4.4-2.6 6.2C7.7 11 6.5 12.7 6.5 15a5.5 5.5 0 0 0 11 0c0-2.2-1-3.7-2-4.8-.2 1.3-.9 2.1-1.8 2.4.6-3.4-.2-7.4-1.7-9.8z"/><path d="M12 19.2a2.4 2.4 0 0 1-2.2-2.5c0-1.2.9-2 2.2-3.2 1.3 1.2 2.2 2 2.2 3.2a2.4 2.4 0 0 1-2.2 2.5z"/>'),
    forest:  I('<path d="M12 3L7.5 9.5h2.2L6 14.5h3L5.5 19.5h13L15 14.5h3l-3.7-5h2.2z"/><path d="M12 19.5V22"/>'),
    rose:    I('<path d="M12 4.5a3.2 3.2 0 0 1 3.2 3.2c1.6.2 3 1.6 3 3.6 0 3.2-2.8 6.2-6.2 6.2s-6.2-3-6.2-6.2c0-2 1.4-3.4 3-3.6A3.2 3.2 0 0 1 12 4.5z"/><path d="M12 9.5c1.8 0 3 1 3 2.6 0 1.5-1.2 2.6-3 2.6s-2.6-.9-2.6-2c0-1 .8-1.7 1.8-1.7s1.5.6 1.5 1.2"/><path d="M12 17.5V22M12 20c1.5-1.8 3-2 4.5-1.8"/>')
  };
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const mode = () => root.getAttribute("data-theme") || "dark";
  const preset = () => PRESETS.find(p => p.id === get(AKEY)) || PRESETS[0];

  function applyAccent(p) {
    root.style.setProperty("--h", p.h);
    root.style.setProperty("--ah", p.ah);
    root.setAttribute("data-accent", p.id);
    document.querySelectorAll(".theme .dot").forEach(d => d.classList.toggle("on", d.dataset.id === p.id));
    document.querySelectorAll(".look").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === p.id));
    document.querySelectorAll(".wopt").forEach(o => o.classList.toggle("cur", o.dataset.id === p.id));
  }
  // the yin-yang turns clockwise each switch: Night shows the light side, Day the dark side
  let angle = (get(KEY) || "dark") === "light" ? 180 : 0;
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
  const setMode = t => { if (t !== mode()) { put(KEY, t); applyMode(t); } };
  const toggleMode = () => setMode(mode() === "dark" ? "light" : "dark");
  const pickAccent = id => { const p = PRESETS.find(x => x.id === id); if (p) { put(AKEY, p.id); applyAccent(p); } };
  // apply before paint so there is no flash
  applyMode(get(KEY) || "dark");
  applyAccent(preset());

  // header button: yin-yang in the middle, eight colour orbs around it (bigger than before, with a roomy hit area)
  const orbs = PRESETS.map((p, i) => {
    const a = i * Math.PI / 4 - Math.PI / 2, x = (22 + 19 * Math.cos(a)).toFixed(2), y = (22 + 19 * Math.sin(a)).toFixed(2);
    return `<g class="orb" data-id="${p.id}"><circle class="dot" data-id="${p.id}" cx="${x}" cy="${y}" r="3.4" fill="${p.c}"/><circle class="hit" cx="${x}" cy="${y}" r="5.6"/></g>`;
  }).join("");
  const ICON = `<svg viewBox="0 0 44 44" aria-hidden="true"><g class="ring">${orbs}</g>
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
    btn.setAttribute("aria-label", "Switch day or night. Click a coloured orb to change colour.");
    btn.removeAttribute("title"); // no hover text box
    btn.addEventListener("contextmenu", e => e.preventDefault());

    /* ---------- the colour wheel (touch: press and hold the yin-yang, drag toward an orb, let go) ---------- */
    const wheel = document.createElement("div");
    wheel.className = "wheel"; wheel.setAttribute("aria-hidden", "true");
    wheel.innerHTML = `<div class="wveil"></div><div class="wdisc">${PRESETS.map((p, i) => {
      const a = i * Math.PI / 4 - Math.PI / 2;
      return `<div class="wopt" data-i="${i}" data-id="${p.id}" style="--c:${p.c};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}">${ICONS[p.id]}</div>`;
    }).join("")}<div class="whub"><i class="wstick"></i><b class="wname"></b><small class="whint">Drag to a colour, then let go</small></div></div>`;
    document.body.append(wheel);
    const wopts = [...wheel.querySelectorAll(".wopt")], wname = wheel.querySelector(".wname"), wstick = wheel.querySelector(".wstick"), whint = wheel.querySelector(".whint");
    applyAccent(preset());

    let lastType = "mouse", press = null;
    const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} };
    function showSel(i) {
      if (press) press.sel = i;
      wopts.forEach((o, k) => o.classList.toggle("sel", k === i));
      wname.textContent = i >= 0 ? PRESETS[i].name : "";
      whint.textContent = i >= 0 ? "Let go to pick" : "Drag to a colour, then let go";
      wheel.style.setProperty("--sc", i >= 0 ? PRESETS[i].c : "var(--accent)");
    }
    function openWheel() {
      if (!press || press.wheel) return;
      press.wheel = true; clearTimeout(press.timer);
      const R = Math.max(70, Math.min(120, Math.min(innerWidth, innerHeight) / 2 - 48));
      wheel.style.setProperty("--R", R + "px");
      wstick.style.transform = "";
      showSel(-1);
      wheel.classList.add("open"); document.body.classList.add("sheet-open");
      buzz();
    }
    function closeWheel() { wheel.classList.remove("open"); document.body.classList.remove("sheet-open"); }
    function aim(e) { // like the weapon wheel: the direction you drag from where you pressed picks the orb
      const dx = e.clientX - press.x, dy = e.clientY - press.y, d = Math.hypot(dx, dy);
      const k = Math.min(1, 34 / (d || 1));
      wstick.style.transform = `translate(${dx * k}px,${dy * k}px)`;
      let i = -1;
      if (d > 24) i = (Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 4)) + 8) % 8;
      if (i !== press.sel) { showSel(i); if (i >= 0) buzz(); }
    }
    btn.addEventListener("pointerdown", e => {
      lastType = e.pointerType || "mouse";
      if (lastType === "mouse" || (e.button && e.button > 0)) return;
      press = { x: e.clientX, y: e.clientY, wheel: false, sel: -1 };
      press.timer = setTimeout(openWheel, 230);
    });
    btn.addEventListener("pointermove", e => {
      if (!press) return;
      if (!press.wheel && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) openWheel();
      if (press.wheel) aim(e);
    });
    btn.addEventListener("pointerup", () => {
      if (!press) return;
      const p = press; press = null; clearTimeout(p.timer);
      if (p.wheel) { if (p.sel >= 0) pickAccent(PRESETS[p.sel].id); closeWheel(); }
      else toggleMode(); // a quick tap on the yin-yang flips day and night
    });
    const cancel = () => { if (!press) return; clearTimeout(press.timer); press = null; closeWheel(); };
    btn.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);

    // mouse and keyboard: click an orb to change colour, click the yin-yang to flip day and night
    btn.addEventListener("click", e => {
      if (e.detail === 0) return toggleMode();          // Enter / Space
      if (lastType !== "mouse") return;                  // touch is handled above
      const orb = e.target.closest && e.target.closest(".orb");
      if (orb) return pickAccent(orb.dataset.id);
      const r = btn.getBoundingClientRect();
      if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.34) toggleMode();
    });
    btn.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const i = PRESETS.findIndex(p => p.id === preset().id);
      pickAccent(PRESETS[(i + (e.key === "ArrowRight" ? 1 : PRESETS.length - 1)) % PRESETS.length].id);
    });

    /* ---------- Appearance (lives on the Craft page) ---------- */
    const look = document.getElementById("appearance");
    if (look) {
      look.innerHTML = `<div class="mode" role="group" aria-label="Day or night">
          <button type="button" data-mode="light">${SUN}<span>Day</span></button>
          <button type="button" data-mode="dark">${MOON}<span>Night</span></button>
        </div>
        <h3 class="look-h">Colour</h3>
        <div class="looks" role="group" aria-label="Colour">
          ${PRESETS.map(p => `<button type="button" class="look" data-id="${p.id}" style="--c:${p.c}" aria-pressed="false"><i class="ico">${ICONS[p.id]}</i><span>${p.name}</span></button>`).join("")}
        </div>`;
      look.addEventListener("click", e => {
        const m = e.target.closest(".mode button"), c = e.target.closest(".look");
        if (m) setMode(m.dataset.mode);
        if (c) pickAccent(c.dataset.id);
      });
    }
    applyMode(mode()); applyAccent(preset()); turnCore(false);
  });
})();

/* PWA: register the service worker (needed by PWABuilder) */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* logo can't be dragged (Firefox ignores the CSS rule for links) */
document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(".brand, .logo")) e.preventDefault(); });
