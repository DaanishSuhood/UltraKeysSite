# python -I tools/make_typos.py <UltraKeys folder>: copies the app's starter typo list into tools/demo/typos.js.
import pathlib, sys
src = (pathlib.Path(sys.argv[1]) / "lib/AutoCorrect.ahk").read_text(encoding="utf-8-sig")
block = src.split("(Join|", 1)[1].split(')"', 1)[0]
pairs = [p for line in block.splitlines() for p in line.strip().split("|") if p]
out = pathlib.Path(__file__).parent.parent / "tools/demo/typos.js"
out.write_text("// UltraKeys' own starter list of typos (CommonTypos in lib/AutoCorrect.ahk). Made by tools/make_typos.py.\n"
               'globalThis.UltraTypos = new Map("' + "|".join(pairs) + '"\n  .split("|").map((pair) => pair.split("=")));\n', encoding="utf-8", newline="\n")
print(len(pairs), "typos")
