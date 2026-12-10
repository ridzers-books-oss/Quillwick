# Quillwick

## Adding a book

Each book is a folder in `assets/books/`. Add its folder name to `assets/books/books.txt`
(servers that show folder listings, like `python3 -m http.server`, also find new folders on their own).

```
assets/books/my-book/
  cover.jpg      <- the only file that has to be uploaded with the site
  book.txt       title, author, chapter titles
  audio.txt      ch1: https://.../ch1.mp3
  scenes.txt     ch1: https://.../ch1.mp4   (.mp4/.webm play as video and follow the audio's play/pause/skip; start a link with `video:` if it has no file extension; add `| 1:50-3:20` after a link to loop just that part of a longer video; .gif/.webp/.jpg/.svg show as pictures)
  text.txt       ch1: A paragraph for captions   (optional, repeat the key per paragraph)
  music.txt      Song name: https://.../song.mp3
  voices.txt     xue-yao: https://.../xue-yao.wav | role | sample line | face image
  process.txt    hand_drawing: ..., ai: ..., gif: ..., video: ...
  drawings.txt   lin-feng: my-drawing.webp | ai-version.webp
```

Every file is optional except `cover.jpg` and something that defines chapters (usually `audio.txt`).
The site builds whatever it has: a book without `process.txt` hides "From pencil to picture",
one with only `hand_drawing:` shows just that step, and so on.

Format: one `key: value` per line; lines starting with `#` are comments. A value starting with
`https://` is used as-is; anything else is a file inside the book's folder (only `demo` does this).

`book.txt` extras: `artwork:` (lock-screen art), `scene-background: #f4ecd8` and `scene-fit: contain`
(for line art on transparent backgrounds), `voices-note:` (text above the voices).

## Where to host large files

Audio, video and images only need a direct link that plays in the browser.

- **Cloudflare R2**: 10 GB free, no download fees, fast seeking. Make the bucket public and add a CORS rule. Best all-round choice.
- **Internet Archive (archive.org)**: free and unlimited for content you have the rights to share publicly. Links look like `https://archive.org/download/<item>/<file>`.
- **Hugging Face (dataset repo)**: free, large files, CORS on. Use `https://huggingface.co/datasets/<you>/<repo>/resolve/main/<file>`.
- **GitHub + jsDelivr**: files under ~20 MB (images, short clips). `https://cdn.jsdelivr.net/gh/<you>/<repo>@main/<file>`.
- **Backblaze B2**: 10 GB free; pair with Cloudflare for free downloads.

Avoid Google Drive and Dropbox share links: they often block streaming, seeking and CORS.

## Opening the site from your computer

Double-clicking `index.html` works, but browsers won't let a page opened that way read the
`.txt` files. So it reads `assets/books/library.js` instead, which holds a copy of them.
After you add a book or change any `.txt` file, open `build-library.html`, pick your
`assets/books` folder, and save the downloaded `library.js` into `assets/books/`.
The hosted site reads the `.txt` files directly and never needs this step.

## The example book

`assets/books/example` is *Alice's Adventures in Wonderland* by Lewis Carroll: audio from the
public-domain LibriVox recording read by Peter Yearsley (Internet Archive), and John Tenniel's
illustrations from Standard Ebooks' CC0 edition (served from GitHub through jsDelivr).
