/* ===== SITE SETTINGS ===== */
window.SITE = { discord: "https://discord.gg/EMRrPvdFbs", booksDir: "assets/books/" };

/* ===== LIBRARY LOADER =====
   Every book is a folder in assets/books/ (e.g. assets/books/demo/). The site reads these
   plain-text files from it and builds the book from whichever ones exist:

     book.txt      title, author, cover, artwork, "ch1: Chapter title", ...
     audio.txt     ch1: link.mp3          (one per chapter)
     scenes.txt    ch1: link.mp4 / .gif / .webp / .svg   (.mp4/.webm play as video, kept in step
                   with the audio; put "video:" before a link with no file extension)
     text.txt      ch1: a paragraph       (captions; repeat the key for more)
     music.txt     Song name: link.mp3
     voices.txt    name: link.wav | role | sample line | face image
     process.txt   hand_drawing: ..., ai: ..., gif: ..., video: ...
     drawings.txt  name: my-drawing.webp | ai-version.webp

   Lines are "key: value". Blank lines and lines starting with # are ignored.
   A value starting with https:// is used as-is; anything else is a file inside the
   book's folder. Only the cover has to live with the site; everything else can be a link.
   Opening index.html straight from your computer? Run build-library.html after editing
   any .txt file (it refreshes assets/books/library.js). The hosted site doesn't need it.
   books.txt lists the folders in shelf order. Servers that show folder listings (most
   local dev servers) also find new folders without it. */
(() => {
  "use strict";
  const FILES = ["book", "audio", "scenes", "text", "music", "voices", "process", "drawings"];
  const VIDEO = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;
  // a scenes.txt link can be forced to play as video with "video:" (for links without a file extension)
  const FORCE_VIDEO = /^video\s*:\s*/i;
  // archive.org "details/<item>/download/<item>/<file>" pages are not files; use the real download link
  const fixLink = u => u.replace(/^(https?:\/\/archive\.org)\/details\/[^/]+\/download\//i, "$1/download/");

  // "key: value" lines; a bare "https://..." line (no key) is numbered in order
  function parse(txt) {
    const out = [];
    let n = 0;
    (txt || "").split(/\r?\n/).forEach(raw => {
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;
      const m = line.match(/^([^:\/]+?)\s*:(?!\/\/)\s*(.*)$/);
      n++;
      const [key, value] = m ? [m[1].trim(), m[2]] : [String(n), line];
      out.push({ key, parts: value.split("|").map(s => s.trim()) });
    });
    return out;
  }
  const chNum = k => { const m = String(k).match(/^(?:ch(?:apter)?[\s_-]*)?(\d+)$/i); return m ? +m[1] : 0; };
  const pretty = k => k.replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const keyOf = k => k.toLowerCase().replace(/[\s_]+/g, "-");

  // Opened as a file (file://)? Browsers block reading .txt files then, so the same text
  // comes from assets/books/library.js instead (made by build-library.html).
  let bundle = null;
  const loadBundle = dir => new Promise(res => {
    const tag = document.createElement("script");
    tag.src = dir + "library.js";
    tag.onload = () => res(window.QUILLWICK_LIBRARY || null);
    tag.onerror = () => res(null);
    document.head.append(tag);
  });

  async function getText(url) {
    if (bundle) {
      const root = new URL(window.SITE.booksDir, location.href).href;
      return url.startsWith(root) ? bundle[decodeURIComponent(url.slice(root.length))] || "" : "";
    }
    try {
      const r = await fetch(url, { cache: "no-cache" });
      if (!r.ok || /html/.test(r.headers.get("content-type") || "") && /\.txt$/.test(url)) return "";
      return await r.text();
    } catch (_) { return ""; }
  }

  // folder names: books.txt first, then anything a directory listing reveals
  async function findFolders(dir) {
    const names = parse(await getText(dir + "books.txt")).map(e => e.parts[0] || e.key);
    if (bundle) Object.keys(bundle).forEach(k => { const f = k.split("/")[0]; if (k.includes("/") && !names.includes(f)) names.push(f); });
    const listing = bundle ? "" : await getText(dir);
    for (const m of listing.matchAll(/href="([^"?#]+)\/"/g)) {
      const name = decodeURIComponent(m[1].split("/").filter(Boolean).pop() || "");
      if (name && !name.startsWith(".") && !names.includes(name) && !/^(assets|books)$/.test(name)) names.push(name);
    }
    return names;
  }

  async function loadBook(dir, id) {
    const base = new URL(dir + encodeURIComponent(id) + "/", location.href);
    const abs = v => (v ? new URL(v, base).href : "");
    const txt = await Promise.all(FILES.map(f => getText(new URL(f + ".txt", base).href)));
    if (!txt.some(Boolean)) return null; // empty or missing folder
    const d = Object.fromEntries(FILES.map((f, i) => [f, parse(txt[i])]));

    const meta = {}, titles = {};
    d.book.forEach(e => { const n = chNum(e.key); if (n) titles[n] = e.parts.join(" | "); else meta[keyOf(e.key)] = e.parts[0]; });
    const byCh = list => { const m = {}; list.forEach(e => { const n = chNum(e.key); if (n) m[n] = e.parts[0]; }); return m; };
    const audio = byCh(d.audio), scenes = byCh(d.scenes);
    const texts = {};
    d.text.forEach(e => { const n = chNum(e.key); if (n) (texts[n] = texts[n] || []).push(e.parts.join(" | ")); });

    const count = Math.max(0, ...[audio, scenes, titles, texts].flatMap(o => Object.keys(o).map(Number)));
    const chapters = [];
    for (let n = 1; n <= count; n++) {
      const forced = FORCE_VIDEO.test(scenes[n] || "");
      const scene = fixLink(abs((scenes[n] || "").replace(FORCE_VIDEO, "")));
      const isVideo = forced || VIDEO.test(scene);
      chapters.push({
        title: titles[n] || `Chapter ${n}`,
        audio: abs(audio[n]),
        scene: isVideo ? "" : scene,
        video: isVideo ? scene : "",
        text: texts[n] || []
      });
    }

    const drawings = d.drawings.map(e => ({ key: keyOf(e.key), name: pretty(e.key), original: abs(e.parts[0]), ai: abs(e.parts[1] || e.parts[0]) }));
    const faceFor = k => (drawings.find(x => x.key === k) || {}).ai || "";
    const voices = d.voices.map(e => {
      const k = keyOf(e.key), [src, role, line, face] = e.parts;
      return { key: k, name: pretty(e.key), audio: abs(src), role: role || "", line: line || "", face: face ? abs(face) : faceFor(k) };
    });
    const step = {};
    d.process.forEach(e => (step[keyOf(e.key).replace(/^hand-drawing$/, "drawing")] = abs(e.parts[0])));

    return {
      id, folder: base.href,
      title: meta.title || pretty(id),
      author: meta.author || "",
      cover: abs(meta.cover || "cover.jpg"),
      artwork: abs(meta.artwork || meta.cover || "cover.jpg"),
      sceneStyle: { background: meta["scene-background"] || "", fit: meta["scene-fit"] || "" },
      music: d.music.map(e => ({ name: e.key, src: abs(e.parts[0]) })),
      chapters,
      process: {
        voicesNote: meta["voices-note"] || "",
        narrator: voices.find(v => v.key === "narrator") || null,
        characters: voices.filter(v => v.key !== "narrator"),
        drawings,
        workflow: step
      }
    };
  }

  let cache = null;
  window.loadLibrary = () => cache || (cache = (async () => {
    const dir = window.SITE.booksDir;
    if (location.protocol === "file:") bundle = await loadBundle(dir);
    const ids = await findFolders(dir);
    const books = await Promise.all(ids.map(id => loadBook(dir, id).catch(err => { console.warn("Book failed:", id, err); return null; })));
    return books.filter(b => b && b.chapters.length);
  })());
})();
