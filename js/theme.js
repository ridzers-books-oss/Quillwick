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
  // cartoon cut-gem icon per accent: dark rim facets lit from the top-left, a bright table and glints
  function gem(pts, h, sat) {
    const P = pts.map(([x, y]) => [12 + x, 12 + y]), n = P.length;
    const T = P.map(([x, y]) => [12 + (x - 12) * .6, 12 + (y - 12) * .6 - .3]);
    const f = a => a.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
    const hs = `${h} ${sat}%`;
    let facets = "";
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, mx = (P[i][0] + P[j][0]) / 2 - 12, my = (P[i][1] + P[j][1]) / 2 - 12, d = Math.hypot(mx, my) || 1;
      const lit = (-.6 * mx - .8 * my) / d;                       // light from the top-left
      facets += `<polygon points="${f([P[i], P[j], T[j], T[i]])}" fill="hsl(${hs} ${(41 + 19 * lit).toFixed(0)}%)" stroke="hsl(${hs} 16%)" stroke-width=".45"/>`;
    }
    return `<svg class="gem" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <polygon points="${f(P)}" fill="hsl(${hs} 30%)"/>${facets}
      <polygon points="${f(T)}" fill="hsl(${hs} 54%)" stroke="hsl(${hs} 16%)" stroke-width=".45"/>
      <circle cx="13.6" cy="13.2" r="3.4" fill="#fff" opacity=".13"/>
      <path d="M9 13.4l4.2-4.2M10.4 15.2l4.6-4.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".45" fill="none"/>
      <polygon points="${f(P)}" fill="none" stroke="hsl(${hs} 14%)" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M8 16.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="#fff" opacity=".9" stroke="none"/></svg>`;
  }
  const poly = (n, rx, ry, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return [rx * Math.cos(a), ry * Math.sin(a)]; });
  const ICONS = {
    jade:    gem([[-4.6,-10],[4.6,-10],[8.6,-6],[8.6,6],[4.6,10],[-4.6,10],[-8.6,6],[-8.6,-6]], 160, 62),   // emerald cut
    amber:   gem(poly(5, 10.6, 10.6).map(([x, y]) => [x, y + .9]), 36, 92),                                   // pentagon
    crimson: gem(poly(6, 10.4, 10.4, 0), 352, 72),                                                              // hexagon ruby
    violet:  gem(poly(6, 8.2, 10.6), 270, 58),                                                                  // tall amethyst
    azure:   gem(poly(10, 10.4, 10.4, -72), 210, 72),                                                           // round sapphire
    ember:   gem([[0,-10],[3,-7.4],[10,5.4],[9.4,8.4],[-9.4,8.4],[-10,5.4],[-3,-7.4]], 22, 88),               // trillion
    forest:  gem([[-6.4,-9.4],[6.4,-9.4],[9.4,-6.4],[9.4,6.4],[6.4,9.4],[-6.4,9.4],[-9.4,6.4],[-9.4,-6.4]], 135, 55), // cushion
    rose:    gem([[0,-5.6],[4.4,-9.8],[8.6,-8],[10,-3.6],[7,2.8],[0,10],[-7,2.8],[-10,-3.6],[-8.6,-8],[-4.4,-9.8]], 330, 62) // heart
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

    let lastType = "mouse", press = null, geo = null;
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
      const orb = e.target.closest && e.target.closest(".orb"); // read before capture changes the target
      press = { x: e.clientX, y: e.clientY, wheel: false, sel: -1, type: lastType, orb: orb && orb.dataset.id };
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
      if (p.wheel) { if (p.sel >= 0) pickAccent(PRESETS[p.sel].id); closeWheel(); }
      else if (p.orb) pickAccent(p.orb);          // tap / click an orb: change colour
      else {                                       // tap / click the yin-yang: flip day and night
        const r = btn.getBoundingClientRect();
        if (Math.hypot(p.x - (r.left + r.width / 2), p.y - (r.top + r.height / 2)) < r.width * 0.34) toggleMode();
      }
    });
    const cancel = () => { if (!press) return; clearTimeout(press.timer); press = null; closeWheel(); };
    btn.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);

    // keyboard: Enter / Space flips day and night (mouse and touch are handled on pointerup above)
    btn.addEventListener("click", e => { if (e.detail === 0) toggleMode(); });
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
