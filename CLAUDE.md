# UltraKeysSite

Static website for UltraKeys (DaanishSuhood/UltraKeys), served from `public/`. Plain HTML, CSS and JavaScript.

## Decisions to keep

- The site is about UltraKeys only. Its sibling tools get one small strip near the end: MergeTool, SheetSplit, CSVSweep,
  each linked to its section on desksmith.netlify.app (DeskSmithSite). No link to the full list of repos: the user had it removed.
  SnagDL is left out on purpose (a downloader next to an app that watches typing costs trust).
- The text names no competing tool and doesn't say "free" or "open source".
- Every claim must match the app: check its README and code first. The privacy section above all. It lists what is
  kept as well as what isn't, so update it when the app starts keeping something new.
- `tools/demo/expand.js` ports the app's rules (hotstring endings, typo cases, `CalcEval`) for the demo's typing, so port any
  change. `typos.js` beside it is made by `python -I tools/make_typos.py <UltraKeys folder>`.
- The user had a "try it" text box and a drawn keyboard removed from the first screen. Don't bring them back.
- The moving picture on the first screen is the demo. `node tools/demo/make_demo.mjs`
  makes it from `tools/demo/scene.html`: the message window is drawn, its typing follows `expand.js`, and the list, clipboard
  history and form are pictures of the app (`tools/demo/img/`, from the same captures as below). It isn't a screen recording, so
  don't call it one. It is animated WebP, which plays like a GIF but is sharper and smaller. Keep the Pause button and the stills
  for reduced motion.
- Never write a version number in the page. `download.js` finds the release; assets are matched by `data-asset`.
- The security policy in `netlify.toml` allows no inline scripts or `style` attributes, and connects only to
  `api.github.com`.
- White background for every visitor, at the user's request: no dark theme and no coloured bands. Blue, from the app's
  icon, only marks what to click and what was just typed.

## Screenshots

`public/img/` shows the real app with made-up data (`tools/screenshots/shots.ahk`). To remake them, copy UltraKeys' `lib`,
`UltraKeys.ahk`, `UltraKeys.ico` and `shots.ahk` to a scratch folder `<tmp>\app`, make `<tmp>\out`, and run
`python -I patch.py <tmp>\app`. Run `<tmp>\app\UltraKeys.ahk` with AutoHotkey, then `python -I to_webp.py <tmp>\out public\img`.
The macro editor is sometimes captured half-drawn; `to_webp.py` stops if so, and running it again fixes it.
The patched copy registers no hotkeys, reads no clipboard, never takes the focus and uses none of the user's own setup. Keep
it that way: the user has UltraKeys running.

## Link preview

`public/og.png` (1200 × 630) is `tools/og.html` drawn by headless Edge. To remake it, run in PowerShell from the repo:
`& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --user-data-dir="$env:TEMP\og" --allow-file-access-from-files --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=1 --screenshot="$PWD\public\og.png" "file:///$PWD/tools/og.html"`.

## Hosting

Live at https://ultrakeys.netlify.app; Netlify deploys every push to `main`. Netlify adds a comment and its badge script
(`/.netlify/scripts/hud`) to the page by itself, so the live HTML differs from the repo by those lines.

## Checking

Run `node tools/demo/test-expand.mjs` and `node tools/check.mjs <folder>` after a change, and look at the screenshots.
