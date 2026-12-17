# UltraKeysSite

The website for [UltraKeys](https://github.com/DaanishSuhood/UltraKeys), a Windows automation app, at <https://ultrakeys.netlify.app>: one static page. No
build step, no frameworks, no analytics.

*Last updated: 17 December 2026*

## What's on it

| Section | Notes |
|---|---|
| First screen | What it is, the download button, and a looping demo of an email being written |
| Features | Typing, forms, macros, shortcuts and gestures, clipboard history, statistics, with pictures of the real app |
| Privacy | What UltraKeys keeps and what it doesn't |
| Download | Buttons that find the latest GitHub release in the browser. Without scripts they open the release page |
| More Windows tools | MergeTool, SheetSplit and CSVSweep |

A new release needs no edit here. Change the text when a feature changes, and keep it in step with the app's README.

## Running and checking

| Command | Result |
|---|---|
| `python -m http.server 8765 --directory public` | The site at <http://localhost:8765> |
| `node tools/demo/test-expand.mjs` | Checks that the demo's typing follows the app's rules |
| `node tools/check.mjs [folder]` | Opens the site in headless Edge, checks the demo, several widths and both themes, and saves screenshots to the folder |

`node tools/demo/make_demo.mjs` remakes the demo after a change to `tools/demo/scene.html` (needs Python with Pillow).

## Hosting

Netlify publishes `public/` with the headers in `netlify.toml` on every push to `main`. There are no build settings.

## Licence

MIT; see [LICENSE](LICENSE). The Inter typeface is under the SIL Open Font License; see [OFL.txt](public/font/OFL.txt).
