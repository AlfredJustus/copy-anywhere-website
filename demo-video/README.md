# Demo videos

1920 × 1080, 60 fps, no sound.

On the site, from `compare.html`. Both versions of the result are labelled on screen, and each video ends on the finished result:

- `split`: the Chrome extension. One copy, pasted into two pages at once. An alternative to `switch`.
- `switch`: the Chrome extension. ChatGPT and Notion side by side, run twice with a switch between. Used on `/extension`.
- `pdf-split`: the website, starting from a PDF. Used on the homepage.
- `snip`: the Snip extension. A slide selected with the shortcut and pasted into Notion. Used on `/snip`.

Earlier cuts with captions, from `film.html`: `site`, `pdf` and `ext`.

    node render.mjs split           # writes out/copy-anywhere-split.mp4
    node render.mjs split 3,7.5,12  # stills only

Open either page with `?v=split&play` to watch it in a browser. Timing is in `CUT`; the screens are in `shared.js`.
Needs ffmpeg and a Playwright Chromium.

To put a render on the site, from `web/` (the extension ones are `switch` and `demo-extension`, `snip` and `demo-snip`):

    ffmpeg -y -i ../demo-video/out/copy-anywhere-pdf-split.mp4 -c:v libx264 -preset slow -crf 23 -movflags +faststart -an public/demo-pdf.mp4
    ffmpeg -y -sseof -0.1 -i public/demo-pdf.mp4 -frames:v 1 -update 1 -q:v 3 public/demo-pdf.jpg

The ChatGPT and Notion screens are rebuilt in HTML from a real run on 2026-12-29: same answer, same pasted result.
The copy-anywhere.com screens are screenshots of the live site, so replace `assets/` when its design changes.
The PDF text in the "before" is what macOS copies out of `web/public/examples/binary-search.pdf`. Reading the PDF took 2.9 seconds; the film shows 2.
The `snip` result is what the live reading service returned for `web/public/slide.png` on 2026-12-30, in 2.7 seconds; the film shows 1. Its overlay copies `capture.css` in the extension.
