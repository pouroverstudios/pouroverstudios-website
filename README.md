# Pour Over Studios website

A fast, static website: plain HTML, CSS and JavaScript, with no build step and no database.
Any file you change here goes live as soon as the folder is uploaded again (or pushed, if it's on GitHub).

## What's in the folder

| File / folder | What it is |
|---|---|
| `index.html` | The home page (banner, work, behind the scenes, services, process, about, contact, book a call) |
| `blog.html` | Journal page (placeholder for now) |
| `careers.html` | Careers page (placeholder for now) |
| `404.html` | Shown when someone opens a link that doesn't exist |
| `css/site.css` | Colours, fonts, header and footer shared by every page |
| `css/motion.css`, `js/motion.js` | Scroll animations and hover effects |
| `media/` | Banner video, logo animation, reels, films (`media/work/`) and behind-the-scenes photos (`media/bts/`) |
| `img/` | Tab icon and the image shown when the link is shared |
| `robots.txt`, `sitemap.xml` | Help Google find the site |

## Common edits

**Add or swap a reel or brand film**
1. Put the full video in `media/work/` (720p MP4, under about 30 MB) and a cover image (WebP, about 540 px wide for reels or 960 px for films) next to it.
   Also make a light preview with the same file name in `media/work/preview/`: reels at 432×768 (full length),
   films at 432px tall (first 30 s), about 0.8 Mbps. The tiles play the preview so they start instantly;
   the full-screen player uses the full video.
2. In `index.html`, find `const reels = [` or `const films = [` and add or edit a line:
   `{title:'Client name', kind:'What it is', src:'media/work/file.mp4', poster:'media/work/file.webp'},`
   Reels are vertical (9:16), films are wide (16:9). An empty slot is `src:''`.

**Add or swap a behind-the-scenes photo**
1. Put the photo in `media/bts/` (1800 px on the long side, WebP, used full screen) plus a small copy
   named `…-s.webp` (800 px, used in the slider). JPG works too if you change the names below to match.
2. In `index.html`, find `const shots = [` and add:
   `{img:'media/bts/file.webp', shape:'l', caption:'Your caption'},`
   Photos should be landscape; they're shown at 3:2.

**Change the banner video:** replace `media/banner.mp4` (full size) and `media/banner-720.mp4` (phones), keeping the same names. Both should be exactly as long in sound as in picture so the loop stays seamless.

**Change contact details:** search `index.html` for `99586 27712`, `919958627712` and `hello@pouroverstudios.com`.

**Change colours:** the five brand colours are at the top of `css/site.css` (`--milk`, `--paper`, `--espresso`, `--roast`, `--crema`).

**Add a new page:** copy `careers.html`, rename it, change the title and text, and add a link to it in the menu (`<nav class="nav">`) of every page.

## Domain

The site is set up for `https://pouroverstudios.com`. If the address changes, update it in the `<head>` of each page (`canonical`, `og:url`, `og:image`), in `robots.txt` and in `sitemap.xml`.
