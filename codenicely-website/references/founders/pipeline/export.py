import base64
from playwright.sync_api import sync_playwright
OUT="C:/Users/saket/Desktop/CodeNicely/codenicely-website/public/3d/models/"
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="msedge",args=["--use-angle=d3d11","--enable-gpu","--ignore-gpu-blocklist"]); pg=b.new_page(viewport={"width":1500,"height":700})
    pg.on("pageerror", lambda e: print("pageerror:", e))
    pg.goto("http://127.0.0.1:8766/mp/fig.html"); pg.wait_for_function("window.done===true",timeout=90000)
    for i,who in enumerate(("meghal","ujjwal")):
        data=base64.b64decode(pg.evaluate(f"window.exportGLB({i})"))
        open(OUT+f"founder-{who}.glb","wb").write(data); print(who,len(data))
    b.close()
