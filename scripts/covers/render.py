"""Render the project covers to public/projects/covers/<id>.webp (1600x1000) and
covers/lg/<id>.webp (3200x2000, for the project page).

    python scripts/covers/render.py [id ...]

Needs: playwright (installed Microsoft Edge) and Pillow. Fonts load from Google Fonts.
"""
import functools, http.server, io, pathlib, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
OUT = HERE.parents[1] / "public" / "projects" / "covers"
(OUT / "lg").mkdir(parents=True, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(HERE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"])
    page = b.new_page(viewport={"width": 1200, "height": 750}, device_scale_factor=8 / 3)
    page.on("pageerror", lambda e: print("ERROR", e))
    page.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
    page.wait_for_function("() => Boolean(window.show)")
    for name in sys.argv[1:] or page.evaluate("window.ids"):
        page.evaluate("(n) => window.show(n)", name)
        im = Image.open(io.BytesIO(page.screenshot(timeout=120_000))).convert("RGB")
        im.save(OUT / "lg" / f"{name}.webp", quality=82, method=6)
        im.resize((1600, 1000), Image.LANCZOS).save(OUT / f"{name}.webp", quality=84, method=6)
        print(name, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
    b.close()
