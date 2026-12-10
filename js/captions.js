/* ===== AUTO CAPTIONS =====
   Listens to a chapter's audio and writes timed captions, entirely in the visitor's browser
   (Whisper speech-to-text through transformers.js, run in a background worker so the page stays smooth).
   Used only for chapters that have no text in text.txt. The first time, the browser downloads the
   model (~40 MB, then cached). Finished chapters are remembered in localStorage.

   To change the language, use "Xenova/whisper-tiny" (any language) or "Xenova/whisper-base";
   "-.en" models are English only and a little faster. */
window.AutoCaptions = (() => {
  "use strict";
  const MODEL = "Xenova/whisper-tiny.en";
  const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1";
  const RATE = 16000, WIN = 30; // Whisper reads 30-second windows of 16 kHz audio

  const workerCode = `
    import { pipeline } from "${LIB}";
    let asr = null;
    self.onmessage = async ({ data }) => {
      try {
        if (!asr) asr = await pipeline("automatic-speech-recognition", "${MODEL}");
        const out = await asr(data.audio, { return_timestamps: true, chunk_length_s: ${WIN} });
        self.postMessage({ id: data.id, chunks: out.chunks || [{ text: out.text, timestamp: [0, data.audio.length / ${RATE}] }] });
      } catch (e) { self.postMessage({ id: data.id, error: String(e && e.message || e) }); }
    };`;

  let worker = null, nextId = 1;
  const pending = new Map();
  function getWorker() {
    if (worker) return worker;
    worker = new Worker(URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" })), { type: "module" });
    worker.onmessage = ({ data }) => {
      const p = pending.get(data.id); if (!p) return;
      pending.delete(data.id);
      data.error ? p.rej(new Error(data.error)) : p.res(data.chunks);
    };
    worker.onerror = e => { pending.forEach(p => p.rej(new Error(e.message || "worker failed"))); pending.clear(); worker = null; };
    return worker;
  }
  const run = audio => new Promise((res, rej) => {
    const id = nextId++; pending.set(id, { res, rej });
    getWorker().postMessage({ id, audio }, [audio.buffer]);
  });

  async function decode(url) {
    const buf = await (await fetch(url)).arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx({ sampleRate: RATE });
    const ab = await ctx.decodeAudioData(buf);
    ctx.close && ctx.close();
    const mono = new Float32Array(ab.length);
    for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < d.length; i++) mono[i] += d[i] / ab.numberOfChannels; }
    return mono;
  }

  const key = url => "quillwick-asr:" + MODEL + ":" + url;
  const clean = t => t.replace(/\s+/g, " ").trim();
  const junk = t => !t || /^[\[\(].*[\]\)]$/.test(t) || /^[\W_]+$/.test(t); // [BLANK_AUDIO], (music), "..."

  /* transcribe(url, { getPos, onCues, onStatus, cancelled })
       getPos()     current playback time, so the part being listened to is done first
       onCues(list) called as windows finish: [{ t, e, text }] sorted by start time
       onStatus(s)  progress text ("" when done)
       cancelled()  true when the chapter changed */
  async function transcribe(url, o) {
    try { const c = JSON.parse(localStorage.getItem(key(url)) || "null"); if (c && c.length) { o.onCues(c); o.onStatus(""); return; } } catch (_) {}
    o.onStatus("Getting audio…");
    const audio = await decode(url);
    if (o.cancelled()) return;
    const n = Math.ceil(audio.length / (WIN * RATE)), done = new Array(n).fill(false);
    let cues = [];
    for (let count = 0; count < n; count++) {
      if (o.cancelled()) return;
      const want = Math.min(n - 1, Math.floor((o.getPos() || 0) / WIN));
      let k = done[want] ? done.findIndex((d, i) => !d && i > want) : want;
      if (k < 0) k = done.indexOf(false);
      done[k] = true;
      o.onStatus(count === 0 ? "Loading speech model (first time only)…" : `Writing captions… ${count}/${n}`);
      const slice = audio.slice(k * WIN * RATE, Math.min(audio.length, (k + 1) * WIN * RATE));
      const chunks = await run(slice);
      if (o.cancelled()) return;
      chunks.forEach(c => {
        const text = clean(c.text || ""); if (junk(text)) return;
        const s = (c.timestamp && c.timestamp[0]) || 0, e = c.timestamp && c.timestamp[1];
        cues.push({ t: k * WIN + s, e: e == null ? null : k * WIN + e, text });
      });
      cues.sort((a, b) => a.t - b.t);
      o.onCues(cues.slice());
    }
    o.onStatus("");
    try { localStorage.setItem(key(url), JSON.stringify(cues)); } catch (_) {}
  }
  return { transcribe };
})();
