"""Contact sheet of covers: python sheet.py OUT.png id id ..."""
import pathlib, sys
from PIL import Image
D = pathlib.Path(__file__).parents[2] / "public" / "projects" / "covers"
out, *ids = sys.argv[1:]
s = Image.new("RGB", (1610, 510 * ((len(ids) + 1) // 2)), "white")
for k, i in enumerate(ids):
    s.paste(Image.open(D / f"{i}.webp").resize((800, 500), Image.LANCZOS), ((k % 2) * 810, (k // 2) * 510))
s.save(out)
