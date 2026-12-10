Copy these into your site, keeping the same folder structure (merge/overwrite):

  js/books.js, js/player.js, css/style.css      (small code changes, see below)
  assets/books/demo/                            (new cover, art, scenes, book.txt, scenes.txt, drawings.txt)

Do NOT overwrite your demo audio.txt / text.txt / music.txt / process.txt: this update doesn't include them.
If you open the site by double-clicking index.html, re-run build-library.html afterwards.

Code changes
- books.js: several "ch1:" lines in scenes.txt now mean several pictures for that chapter.
  Add "| 0:45" after a picture to set when it appears; with no times the audio is split equally.
  Also names like Lian’er keep their capital letters.
- player.js: the pictures change in step with the audio (play, pause, seek, skip).
- style.css: a short fade between pictures.
