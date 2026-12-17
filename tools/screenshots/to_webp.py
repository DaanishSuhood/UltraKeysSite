# python -I to_webp.py <out folder> <public/img>: raw captures to .webp, without the window's shadow and black outline.
import pathlib, sys
from PIL import Image
out, img = map(pathlib.Path, sys.argv[1:3])
names = {"statistics": "statistics", "macro": "macro", "clipboard": "clipboard", "fillin": "form", "complete": "complete"}
for line in (out / "sizes.txt").read_text().splitlines():
    name, *n = line.split()
    w, h, x, y, fw, fh = map(int, n)
    if name in names:
        im = Image.frombytes("RGB", (w, h), (out / (name + ".raw")).read_bytes(), "raw", "BGRX")
        im = im.crop((x + 1, y + 1, x + fw - 1, y + fh - 1))
        # A window caught before it finished drawing has a large area of one flat colour at the bottom.
        low = im.crop((8, im.height * 3 // 5, im.width - 8, im.height - 8))
        if len(low.getcolors(1 << 24)) < 20:
            sys.exit(names[name] + " came out blank; take the pictures again")
        im.save(img / (names[name] + ".webp"), quality=92, method=6)
        print(names[name], im.size)
