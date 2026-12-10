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
    jade:    I('<path d="M12 2.5v3"/><path class="f" fill-rule="evenodd" d="M12 5.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11zM12 9a2 2 0 1 0 0 4a2 2 0 1 0 0-4z"/><circle class="s" cx="12" cy="7.2" r=".6"/><circle class="s" cx="15.8" cy="11" r=".6"/><circle class="s" cx="8.2" cy="11" r=".6"/><circle class="s" cx="12" cy="14.8" r=".6"/><path d="M12 16.5v1.7"/><path class="f" d="M10.4 18.2h3.2l-.5 3.3h-2.2z"/>'),
    amber:   I('<path class="f" d="M12 2.8c3.4 4.2 6.2 7.4 6.2 11a6.2 6.2 0 0 1-12.4 0c0-3.6 2.8-6.8 6.2-11z"/><path d="M9 13.4a3.3 3.3 0 0 0 1.6 3.3"/><path d="M13 11.4c1.6.3 2.3 1.6 1.9 3-1.5-.1-2.3-1.3-1.9-3zM13.7 12.6l1 1.7"/>'),
    crimson: I('<path class="f" d="M12 2l1.6 2.4V14h-3.2V4.4z"/><path d="M12 4.8V13"/><path class="f" d="M7 14.2c1.7-.9 3.3-.9 5 .3 1.7-1.2 3.3-1.2 5-.3l-1 1.3H8z"/><path d="M12 15.5v3.5"/><circle cx="12" cy="20.2" r="1.1"/><path d="M12.9 20.8c1.3.5 1.9 1.4 2.1 2.6"/>'),
    violet:  I('<path class="f" d="M7 11.5a3.5 3.5 0 0 1-.4-7 4.6 4.6 0 0 1 8.7-.9A3.7 3.7 0 1 1 17 11.5z"/><path class="f" d="M12.6 11.5l-3.2 5h2.8l-1.4 5.5 5-7h-2.9l1.6-3.5z"/>'),
    azure:   I('<path d="M2.5 18.5c2.4-.2 3.6-2 4.2-4.6C7.8 8.7 11.4 5 15.6 5c3.3 0 5.4 2.2 5.4 4.8 0 2.2-1.6 3.6-3.4 3.6-1.6 0-2.7-1.1-2.7-2.5 0-1.1.7-1.9 1.7-2.1"/><path d="M8.6 15.6c.8-3.4 3.2-6.3 6.6-6.8"/><path d="M2.5 21c1.5 0 2.3-1.2 4.4-1.2s2.9 1.2 4.4 1.2 2.3-1.2 4.4-1.2 2.9 1.2 4.4 1.2"/><circle class="s" cx="20" cy="15.8" r=".7"/><circle class="s" cx="21.5" cy="13.4" r=".5"/>'),
    ember:   I('<path class="f" d="M12 2.5c.8 3.2-1.4 4.8-3 6.8-1.5 1.8-2.6 3.5-2.6 5.8a5.6 5.6 0 0 0 11.2 0c0-2.4-1.1-4-2.2-5.2-.2 1.4-1 2.3-2 2.6.7-3.6-.1-7.6-1.4-10z"/><path d="M12 20.4a2.6 2.6 0 0 1-2.6-2.6c0-1.4 1-2.4 2.6-3.9 1.6 1.5 2.6 2.5 2.6 3.9a2.6 2.6 0 0 1-2.6 2.6z"/><circle class="s" cx="18" cy="5" r=".8"/><circle class="s" cx="6" cy="6.6" r=".6"/>'),
    forest:  I('<path class="f" d="M8.2 21.5V3h2.6v18.5z"/><path d="M8.2 8h2.6M8.2 13.5h2.6"/><path class="f" d="M14.4 21.5v-14h2.4v14z"/><path d="M14.4 12h2.4M14.4 17h2.4"/><path class="f" d="M10.8 8c2-2.6 4.6-3.6 8-3.4-1.8 2.4-4.4 3.5-8 3.4zM8.2 13.5C6.6 11.6 4.6 11 2.5 11.3c1.4 2 3.4 2.6 5.7 2.2zM16.8 12c1.4-1.3 3-1.6 4.7-1.2-1.2 1.5-2.8 1.9-4.7 1.2z"/>'),
    rose:    I('<path class="f" d="M12 3.8c2.4 0 4 1.4 4.6 3.2 1.4.4 2.4 1.8 2.4 3.6 0 3.3-3 6.1-7 6.1s-7-2.8-7-6.1c0-1.8 1-3.2 2.4-3.6C8 5.2 9.6 3.8 12 3.8z"/><path d="M12 7.5c-1.8 0-3 1.2-3 2.8 0 1.5 1.3 2.6 3 2.6s3-1.1 3-2.4c0-1.1-.9-1.9-2-1.9s-1.6.8-1.6 1.5"/><path d="M12 16.7V22"/><path class="f" d="M12 19.5c1.2-1.6 2.9-2.2 4.8-1.8-1.1 1.6-2.8 2.1-4.8 1.8z"/>')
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
  const YY = `<circle class="yang" cx="22" cy="22" r="11.5"/>
    <path class="yin" d="M22 10.5A11.5 11.5 0 0 1 22 33.5A5.75 5.75 0 0 1 22 22A5.75 5.75 0 0 0 22 10.5Z"/>
    <circle class="ringdot" cx="22" cy="16.25" r="1.75"/><circle class="yang" cx="22" cy="27.75" r="1.9"/>`;
  const ICON = `<svg viewBox="0 0 44 44" aria-hidden="true"><g class="ring">${orbs}</g>
    <g class="core">${YY}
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

    /* ---------- the colour wheel: hold the yin-yang (touch or mouse) and it grows 3x in the same spot,
       spinning, with the colour orbs around it. Drag toward / onto an orb and let go to pick. ---------- */
    const wheel = document.createElement("div");
    wheel.className = "wheel"; wheel.setAttribute("aria-hidden", "true");
    wheel.innerHTML = `<div class="wveil"></div><div class="wdisc"><svg class="wyy" viewBox="0 0 44 44"><g class="wspin">${YY}</g></svg>${PRESETS.map((p, i) => {
      const a = i * Math.PI / 4 - Math.PI / 2;
      return `<div class="wopt" data-i="${i}" data-id="${p.id}" style="--c:${p.c};--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}">${ICONS[p.id]}</div>`;
    }).join("")}<b class="wname"></b></div>`;
    document.body.append(wheel);
    const wopts = [...wheel.querySelectorAll(".wopt")], wname = wheel.querySelector(".wname");
    applyAccent(preset());

    let lastType = "mouse", press = null, skipClick = false, geo = null;
    const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    function showSel(i) {
      if (press) press.sel = i;
      wopts.forEach((o, k) => o.classList.toggle("sel", k === i));
      wname.textContent = i >= 0 ? PRESETS[i].name : "Pick a colour";
      wheel.style.setProperty("--sc", i >= 0 ? PRESETS[i].c : "var(--accent)");
    }
    function openWheel() {
      if (!press || press.wheel) return;
      press.wheel = true; clearTimeout(press.timer);
      const r = btn.getBoundingClientRect(), w = r.width;
      const R = w * 1.3, o = Math.max(44, w * .74), D = w * 1.57;   // 3x the switch: orbs ring and yin-yang
      const m = R + o * .64 + 10, bx = r.left + w / 2, by = r.top + r.height / 2;
      const cx = clamp(bx, m, innerWidth - m), cy = clamp(by, m, innerHeight - m - 40); // stay on screen
      geo = { cx, cy, R, o };
      const st = wheel.style;
      st.setProperty("--cx", cx + "px"); st.setProperty("--cy", cy + "px");
      st.setProperty("--fx", (bx - cx) + "px"); st.setProperty("--fy", (by - cy) + "px");
      st.setProperty("--R", R + "px"); st.setProperty("--o", o + "px"); st.setProperty("--D", D + "px");
      showSel(-1);
      wheel.classList.add("open"); document.body.classList.add("sheet-open");
      buzz();
    }
    function closeWheel() { wheel.classList.remove("open"); document.body.classList.remove("sheet-open"); }
    function aim(e) {
      let i = -1;
      // finger / cursor right on an orb picks it ...
      PRESETS.forEach((_, k) => {
        const x = geo.cx + Math.cos(k * Math.PI / 4 - Math.PI / 2) * geo.R, y = geo.cy + Math.sin(k * Math.PI / 4 - Math.PI / 2) * geo.R;
        if (Math.hypot(e.clientX - x, e.clientY - y) < geo.o * .7) i = k;
      });
      // ... otherwise the direction you drag from where you pressed picks it (weapon-wheel style)
      if (i < 0) {
        const dx = e.clientX - press.x, dy = e.clientY - press.y;
        if (Math.hypot(dx, dy) > 24) i = (Math.round((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI / 4)) + 8) % 8;
      }
      if (i !== press.sel) { showSel(i); if (i >= 0) buzz(); }
    }
    btn.addEventListener("pointerdown", e => {
      lastType = e.pointerType || "mouse";
      if (e.button && e.button > 0) return;
      press = { x: e.clientX, y: e.clientY, wheel: false, sel: -1, type: lastType };
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      press.timer = setTimeout(openWheel, 260);
    });
    btn.addEventListener("pointermove", e => {
      if (!press) return;
      if (!press.wheel && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 14) openWheel();
      if (press.wheel) aim(e);
    });
    btn.addEventListener("pointerup", () => {
      if (!press) return;
      const p = press; press = null; clearTimeout(p.timer);
      if (p.wheel) { if (p.sel >= 0) pickAccent(PRESETS[p.sel].id); closeWheel(); skipClick = true; setTimeout(() => { skipClick = false; }, 400); }
      else if (p.type !== "mouse") toggleMode(); // a quick tap on the yin-yang flips day and night
    });
    const cancel = () => { if (!press) return; clearTimeout(press.timer); press = null; closeWheel(); };
    btn.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);

    // mouse and keyboard: click an orb to change colour, click the yin-yang to flip day and night
    btn.addEventListener("click", e => {
      if (skipClick) { skipClick = false; return; }     // the wheel just picked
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
