"""stills.py <port> <route> <world> <beat,beat,...>
Photographs a world at its named beats, without the page, into
public/3d/worlds/<world>/still-<beat>.webp and still-<beat>-tall.webp.
Needs a dev server (the page's `__world`), playwright and pillow."""
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
port, route, world, beats = sys.argv[1:5]
out = os.path.join(os.path.dirname(__file__), "..", "..", "public", "3d", "worlds", world)
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    for tail, w, h, dpr in (("", 1600, 1000, 1), ("-tall", 430, 932, 1.5)):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, is_mobile=w < 800, has_touch=w < 800); g = c.new_page()
        g.goto(f"http://localhost:{port}{route}", wait_until="load"); g.wait_for_selector("[data-world][data-live]", timeout=60000)
        g.add_style_tag(content="[data-world]>*:not(:first-child),header,footer,nextjs-portal,body>*:not(:has([data-world])){visibility:hidden!important}")
        for i, k in enumerate(beats.split(",")):
            if i: g.evaluate("()=>{document.querySelectorAll('[data-place]').forEach(e=>{e.setAttribute('data-was',e.dataset.place);e.removeAttribute('data-place')});dispatchEvent(new Event('resize'));const r=document.querySelector('[data-world]');r.style.paddingBottom=(Math.random()*4+1)+'px'}")
            g.wait_for_timeout(300)
            g.evaluate("k=>{const r=document.querySelector(`[data-beat='${k}']`).getBoundingClientRect();scrollTo(0,r.top+scrollY+r.height/2-innerHeight/2)}", k); g.wait_for_timeout(2600)
            f = os.path.join(out, f"still-{k}{tail}.webp"); Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(f, quality=74, method=6); print(k + tail, os.path.getsize(f) // 1024, "KB")
        c.close()
    b.close()
