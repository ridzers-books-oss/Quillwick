(async () => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BOOKS = await window.loadLibrary();
  const voice = $("#voice"), bgm = $("#bgm"), vid = $("#sceneVid");
  const st = { book: null, idx: 0, musicOn: true };

  const fmt = s => (isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00");
  const el = (tag, attrs = {}, html = "") => {
    const e = document.createElement(tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.innerHTML = html;
    return e;
  };

  /* ---------- Remember where each listener was ---------- */
  const KEY = "quillwick-progress";
  const mem = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { last: null, books: {} }; } catch (_) { return { last: null, books: {} }; } };
  function remember(at) {
    if (!st.book || (st.loading && at == null)) return;   // don't save while a chapter is still loading
    const m = mem(), t = at != null ? at : voice.ended ? 0 : voice.currentTime || 0;
    m.last = st.book.id; m.books[st.book.id] = { i: st.idx, t: Math.floor(t * 10) / 10 };
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (_) {}
  }
  const saved = b => { const s = mem().books[b.id]; return s && b.chapters[s.i] ? s : null; };
  window.addEventListener("pagehide", () => remember());
  document.addEventListener("visibilitychange", () => { if (document.hidden) remember(); });

  /* ---------- Shelf ---------- */
  const shelf = $("#books");
  BOOKS.forEach(b => {
    const btn = el("button", { class: "book", "aria-label": "Open " + b.title },
      `<img src="${b.cover}" alt="Cover of ${b.title}"><span>${b.title}</span><small>${b.author || ""}</small>`);
    btn.addEventListener("click", () => openBook(b));
    shelf.append(btn);
  });
  shelf.append(el("div", { class: "book empty" }, "New book"));

  // chapter picks: a few chapters across the library, each opens the book at that chapter
  const picks = $("#picks"), medals = ["gold", "silver", "bronze"];
  BOOKS.flatMap(b => b.chapters.map((c, i) => ({ b, c, i }))).slice(0, 5).forEach((p, n) => {
    const li = el("li", {}, `<button type="button"><i class="medal ${medals[n] || "plain"}">${n + 1}</i><span>${p.c.title}<small>${p.b.title}</small></span></button>`);
    li.firstChild.addEventListener("click", () => { openBook(p.b); loadChapter(p.i, true); });
    picks.append(li);
  });
  const beginBtn = $("#beginBtn");
  const lastBook = BOOKS.find(b => b.id === mem().last);
  if (lastBook) beginBtn.textContent = "Continue Listening";
  if (BOOKS.length) beginBtn.addEventListener("click", () => openBook(lastBook || BOOKS[0])); else beginBtn.hidden = true;

  /* ---------- Player ---------- */
  function openBook(b) {
    st.book = b;
    $("#shelf").hidden = true;
    $("#hero").hidden = true;
    $("#player").hidden = false;
    $("#nowBook").textContent = b.title;
    const list = $("#chapters");
    list.innerHTML = "";
    b.chapters.forEach((c, i) => {
      const li = el("li", {}, `<button><b>${i + 1}</b><span>${c.title}</span></button>`);
      li.firstChild.addEventListener("click", () => loadChapter(i, true));
      list.append(li);
    });
    const sel = $("#musicSel");
    sel.innerHTML = "";
    (b.music || []).forEach((m, i) => sel.append(el("option", { value: i }, m.name)));
    $(".music").style.display = (b.music || []).length ? "" : "none";
    setMusic(0);
    const stage = $("#stage"), ss = b.sceneStyle || {};
    stage.style.background = ss.background || "";
    stage.style.setProperty("--scene-fit", ss.fit || "cover");
    const s = saved(b);
    loadChapter(s ? s.i : 0, true, s ? s.t : 0);
    window.scrollTo({ top: 0 });
  }

  function closeBook() {
    voice.pause(); bgm.pause(); st.asr = null; remember();
    $("#player").hidden = true;
    $("#shelf").hidden = false;
    $("#hero").hidden = false;
  }
  $("#backBtn").addEventListener("click", closeBook);

  function loadChapter(i, play, at = 0) {
    const b = st.book, c = b.chapters[i];
    st.idx = i; st.seekTo = at; st.loading = !!c.audio;
    remember(at);
    if (c.audio) voice.src = c.audio; else voice.removeAttribute("src");
    const img = $("#sceneImg");
    vid.pause();
    if (c.video) { vid.setAttribute("preload", "auto"); vid.src = c.video; vid.hidden = false; img.hidden = true; }
    else { vid.removeAttribute("src"); vid.load(); vid.hidden = true; img.hidden = !c.scene; img.src = c.scene || st.book.artwork; img.alt = c.title; }
    $("#stageTitle").textContent = `${i + 1}. ${c.title}`;
    $("#nowTitle").textContent = c.title;
    buildCues();
    $$("#chapters li").forEach((li, n) => li.classList.toggle("on", n === i));
    $("#seek").value = 0; $("#tCur").textContent = "0:00"; $("#tDur").textContent = "0:00";
    updateMeta();
    if (play) voice.play().catch(() => syncUi());
  }

  /* ---------- Scene video follows the audio (the audio is the clock) ---------- */
  const vidOn = () => !vid.hidden && !!vid.getAttribute("src");
  // a clip shorter than the chapter loops, so its position is the audio time modulo its length
  const vidTarget = () => { const d = vid.duration; return isFinite(d) && d > 0 ? voice.currentTime % d : voice.currentTime; };
  function vidSeek(force) {
    if (!vidOn() || vid.readyState < 1) return;
    const t = vidTarget(), d = vid.duration;
    let gap = Math.abs(vid.currentTime - t);
    if (isFinite(d) && d > 0) gap = Math.min(gap, d - gap);
    if (force || gap > 0.4) { try { vid.currentTime = t; } catch (_) {} }
  }
  function vidSync() {
    if (!vidOn()) return;
    vid.muted = true;
    vid.playbackRate = voice.playbackRate || 1;
    vidSeek(false);
    const go = !voice.paused && !voice.ended && !voice.seeking && voice.readyState >= 3;
    go ? vid.play().catch(() => {}) : vid.pause();
  }
  vid.addEventListener("loadedmetadata", () => { vidSeek(true); vidSync(); });
  vid.addEventListener("error", () => {
    if (!vid.getAttribute("src")) return;       // link is dead or not a video: show the artwork instead
    const img = $("#sceneImg");
    vid.hidden = true; img.hidden = false; img.src = st.book.artwork;
  });
  ["seeking", "seeked", "waiting", "playing", "ratechange"].forEach(ev =>
    voice.addEventListener(ev, () => { if (ev === "seeking") vidSeek(true); vidSync(); }));

  function togglePlay() { voice.paused ? voice.play().catch(() => {}) : voice.pause(); }
  function prev() { if (voice.currentTime > 3 || st.idx === 0) voice.currentTime = 0; else loadChapter(st.idx - 1, true); }
  function next() { if (st.idx < st.book.chapters.length - 1) loadChapter(st.idx + 1, true); }
  function skip(s) { voice.currentTime = Math.max(0, Math.min(voice.duration || 0, voice.currentTime + s)); }

  function syncUi() {
    const playing = !voice.paused && !voice.ended;
    $$("[data-act=toggle]").forEach(b => (b.textContent = playing ? "❚❚" : "▶"));
    $("#stage").classList.toggle("playing", playing);
    vidSync();
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }

  /* ---------- Fullscreen (real fullscreen, CSS fallback for iPhone) ---------- */
  function toggleFs() {
    const s = $("#stage"), cur = document.fullscreenElement || document.webkitFullscreenElement;
    if (cur) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (s.classList.contains("pseudo-fs")) return s.classList.remove("pseudo-fs");
    const req = s.requestFullscreen || s.webkitRequestFullscreen;
    if (req) req.call(s).catch(() => s.classList.add("pseudo-fs"));
    else s.classList.add("pseudo-fs");
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    ({ toggle: togglePlay, prev, next, fs: toggleFs, cc: () => setCC(!ccOn), back10: () => skip(-10), fwd10: () => skip(10) })[b.dataset.act]();
  });

  /* ---------- Closed captions ---------- */
  let cues = [], ccOn = true, ccIdx = -1, ccNote = "";
  try { ccOn = localStorage.getItem("quillwick-cc") !== "off"; } catch (_) {}
  function setCC(on) {
    ccOn = on; ccIdx = -1;
    $$("[data-act=cc]").forEach(b => b.setAttribute("aria-pressed", on));
    try { localStorage.setItem("quillwick-cc", on ? "on" : "off"); } catch (_) {}
    updateCaption();
  }
  function buildCues() {
    const c = st.book.chapters[st.idx];
    ccIdx = -1; $("#caption").textContent = "";
    ccNote = ""; st.asr = {};
    if (c.captions && c.captions.length) cues = c.captions.map(x => ({ t: x.t, text: x.text }));
    else if (!(c.text || []).length) { cues = []; autoCaptions(c, st.asr); }  // no caption text: listen to the audio
    else {
      const parts = [];
      (c.text || []).forEach(para => (para.match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || [para]).forEach(s => s.trim() && parts.push(s.trim())));
      cues = parts.map(text => ({ t: null, text, w: text.length + 12 }));
    }
    timeCues();
  }
  // no text.txt for this chapter: write the captions by listening to the audio
  function autoCaptions(c, token) {
    if (!c.audio || !window.AutoCaptions) return;
    const live = () => st.asr === token;
    const note = s => { if (!live()) return; ccNote = s; ccIdx = -2; updateCaption(); };
    window.AutoCaptions.transcribe(c.audio, {
      getPos: () => voice.currentTime,
      cancelled: () => !live(),
      onStatus: note,
      onCues: list => { if (live()) { cues = list; ccIdx = -2; updateCaption(); } }
    }).catch(err => { console.warn("Auto captions failed:", err); note(""); });
  }
  // without hand-made timings, spread the sentences over the audio by length
  function timeCues() {
    if (cues.length && cues[0].t === null && voice.duration) {
      const total = cues.reduce((a, c) => a + c.w, 0); let acc = 0;
      cues.forEach(c => { c.t = (acc / total) * voice.duration; acc += c.w; });
    }
    updateCaption();
  }
  function updateCaption() {
    const box = $("#caption");
    if (!ccOn) { box.textContent = ""; ccIdx = -1; return; }
    if (!cues.length || cues[0].t === null) { box.textContent = ccNote; return; }
    let i = -1;
    for (let k = 0; k < cues.length; k++) { if (cues[k].t <= voice.currentTime) i = k; else break; }
    // a spoken line goes away shortly after it ends instead of hanging through silence
    if (i >= 0 && cues[i].e != null && voice.currentTime > cues[i].e + 1.2) i = -1;
    if (i === ccIdx) return;
    ccIdx = i; box.textContent = i >= 0 ? cues[i].text : ccNote;
  }
  setCC(ccOn);

  /* ---------- Voice events ---------- */
  voice.addEventListener("play", () => { syncUi(); if (st.musicOn) bgm.play().catch(() => {}); });
  voice.addEventListener("pause", () => { syncUi(); if (!voice.ended) { bgm.pause(); remember(); } });
  voice.addEventListener("loadedmetadata", () => {
    $("#tDur").textContent = fmt(voice.duration);
    if (st.seekTo > 0 && voice.duration) voice.currentTime = st.seekTo < voice.duration - 3 ? st.seekTo : 0;
    st.seekTo = 0; st.loading = false;
    timeCues();
  });
  let lastPos = 0;
  voice.addEventListener("timeupdate", () => {
    if (voice.duration) $("#seek").value = (voice.currentTime / voice.duration) * 1000;
    $("#tCur").textContent = fmt(voice.currentTime);
    updateCaption();
    vidSeek(false);
    if (Date.now() - lastPos > 1000) { lastPos = Date.now(); updatePos(); remember(); }
  });
  $("#seek").addEventListener("input", e => { if (voice.duration) voice.currentTime = (e.target.value / 1000) * voice.duration; });
  voice.addEventListener("ended", () => {
    if ($("#autoplay").checked && st.idx < st.book.chapters.length - 1) loadChapter(st.idx + 1, true);
    else { bgm.pause(); syncUi(); }
  });

  /* ---------- Background music ---------- */
  function setMusic(i) {
    const m = (st.book.music || [])[i];
    if (!m) { bgm.removeAttribute("src"); return; }
    bgm.src = m.src;
    if (st.musicOn && !voice.paused) bgm.play().catch(() => {});
  }
  $("#musicSel").addEventListener("change", e => setMusic(+e.target.value));
  $("#musicVol").addEventListener("input", e => (bgm.volume = e.target.value / 100));
  bgm.volume = 0.35;
  $("#musicBtn").addEventListener("click", e => {
    st.musicOn = !st.musicOn;
    e.currentTarget.setAttribute("aria-pressed", st.musicOn);
    e.currentTarget.textContent = st.musicOn ? "♪ Music on" : "♪ Music off";
    if (!st.musicOn) bgm.pause(); else if (!voice.paused) bgm.play().catch(() => {});
  });

  /* ---------- Lock screen / background controls ---------- */
  function updateMeta() {
    if (!("mediaSession" in navigator) || !st.book) return;
    const b = st.book, c = b.chapters[st.idx], art = b.artwork || b.cover;
    const abs = u => new URL(u, location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: c.title, artist: b.author || "Quillwick", album: b.title,
      artwork: [{ src: abs(art), sizes: "512x512", type: /\.png$/i.test(art) ? "image/png" : /\.jpe?g$/i.test(art) ? "image/jpeg" : /\.webp$/i.test(art) ? "image/webp" : "image/svg+xml" }]
    });
  }
  function updatePos() {
    if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState || !voice.duration) return;
    try { navigator.mediaSession.setPositionState({ duration: voice.duration, position: voice.currentTime, playbackRate: voice.playbackRate }); } catch (_) {}
  }
  if ("mediaSession" in navigator) {
    const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (_) {} };
    h("play", () => voice.play()); h("pause", () => voice.pause());
    h("previoustrack", () => st.idx > 0 && loadChapter(st.idx - 1, true));
    h("nexttrack", next);
    h("seekbackward", () => skip(-10)); h("seekforward", () => skip(10));
    h("seekto", d => { voice.currentTime = d.seekTime; });
  }

})();
