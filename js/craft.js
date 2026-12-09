(async () => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BOOKS = await window.loadLibrary();
  const VIDEO = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;
  const el = (tag, attrs = {}, html = "") => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; };
  /* ---------- How it's made ---------- */
  const csel = $("#craftSel");
  BOOKS.forEach((b, i) => csel.append(el("option", { value: i }, b.title)));
  csel.addEventListener("change", () => { clip.pause(); renderCraft(BOOKS[csel.value]); });

  function renderCraft(b) {
    const p = b.process || {}, w = p.workflow || {};
    // only the steps this book has files for (process.txt), in pipeline order
    const steps = [
      ["Hand drawing", w.drawing], ["AI matches the art style", w.ai],
      ["Animated GIF", w.gif], ["Combined into video", w.video]
    ].filter(s => s[1]);
    const bg = (b.sceneStyle || {}).background, fit = (b.sceneStyle || {}).fit;
    const style = `${bg ? `background:${bg};` : ""}${fit ? `object-fit:${fit};` : ""}`;
    const flow = $("#flow"); flow.innerHTML = "";
    steps.forEach((s, i) => {
      if (i) flow.append(el("li", { class: "arrow", "aria-hidden": "true" }, "➜"));
      const isVid = VIDEO.test(s[1]);
      const media = isVid ? `<video src="${s[1]}" muted loop playsinline autoplay aria-label="${s[0]}"></video>` : `<img src="${s[1]}" alt="${s[0]}" style="${style}">`;
      flow.append(el("li", { class: i === steps.length - 1 && s[0].startsWith("Combined") && !isVid ? "vid" : "" }, `<figure><div class="frame">${media}</div><figcaption>${s[0]}</figcaption></figure>`));
    });
    $("#flowSec").hidden = !steps.length;
    const draws = $("#draws"); draws.innerHTML = "";
    (p.drawings || []).forEach(d => {
      const btn = el("button", { class: "draw", "aria-label": `${d.name}: switch between original and AI version` },
        `<img src="${d.original}" alt="${d.name}"><span class="nm">${d.name}</span><span class="tag">My drawing</span>`);
      let ai = false;
      btn.addEventListener("click", () => {
        ai = !ai;
        $("img", btn).src = ai ? d.ai : d.original;
        $(".tag", btn).textContent = ai ? "AI version" : "My drawing";
        btn.classList.toggle("ai", ai);
      });
      draws.append(btn);
    });
    $("#drawSec").hidden = !(p.drawings || []).length;
    const n = p.narrator;
    $("#narrator").innerHTML = n ? `<div class="info"><b>${n.name}</b><em>${n.role || ""}</em></div>${playBtn(n.name, n.audio)}` : "";
    const vs = $("#voices"); vs.innerHTML = "";
    $("#voicesNote").textContent = p.voicesNote || "";
    $("#voicesNote").hidden = !p.voicesNote;
    $("#voiceSec").hidden = !n && !(p.characters || []).length;
    (p.characters || []).forEach(c => vs.append(el("li", {},
      `${c.face ? `<img src="${c.face}" alt="${c.name}">` : ""}<div class="info"><b>${c.name}</b><small>${c.role || ""}</small><em>“${c.line || ""}”</em></div>${playBtn(c.name, c.audio)}`)));
  }

  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zm8 0h4v15h-4z"/></svg>';
  const playBtn = (name, src) => `<button class="vplay" data-src="${src}" data-name="${name}" aria-label="Play ${name}">${ICON_PLAY}</button>`;
  const clip = new Audio();
  let active = null;
  function paint(b, playing) {
    if (!b) return;
    b.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    b.setAttribute("aria-label", (playing ? "Pause " : "Play ") + b.dataset.name);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".vplay");
    if (!b) return;
    if (active === b && !clip.paused) return clip.pause();
    paint(active, false);
    active = b; clip.src = b.dataset.src; clip.play().catch(() => paint(b, false));
  });
  clip.addEventListener("play", () => paint(active, true));
  clip.addEventListener("pause", () => paint(active, false));
  clip.addEventListener("ended", () => paint(active, false));
  if (BOOKS[0]) renderCraft(BOOKS[0]);
})();
