import sys
from playwright.sync_api import sync_playwright
out, qs = sys.argv[1], sys.argv[2]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="msedge",args=["--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"]); pg=b.new_page(viewport={"width":1500,"height":700})
    pg.on("pageerror", lambda e: print("pageerror:", e))
    pg.on("console", lambda m: print("console:", m.text) if m.type in ("error","warning") else None)
    pg.goto("http://127.0.0.1:8766/mp/fig.html?"+qs); pg.wait_for_function("window.done===true",timeout=120000)
    pg.locator("canvas").screenshot(path=out); b.close()
