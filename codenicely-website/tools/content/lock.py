"""The words of the site are fixed; the worlds are built round them.
  lock.py save  <base-url> <route,route|all>   write what a page says into content-lock.json
  lock.py check <base-url> <route,route|all>   say what is missing, added or out of place
Reads the server's HTML with scripts off, so motion can't interfere. Words, links, picture descriptions
and heading order count; line breaks, wrappers and spacing don't."""
import json, os, re, sys
from playwright.sync_api import sync_playwright
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "content-lock.json")
mode, base, which = sys.argv[1:4]
JS = """()=>{const BL=new Set('ADDRESS ARTICLE ASIDE BLOCKQUOTE BUTTON DD DETAILS DIV DL DT FIGCAPTION FIGURE FOOTER FORM H1 H2 H3 H4 H5 H6 HEADER LABEL LI MAIN NAV OL OPTION P SECTION SUMMARY TABLE TD TH TR UL'.split(' '));
 const m=document.querySelector('main'),out=[],heads=[];let cur='',hid=false;const flush=()=>{const t=cur.replace(/\\s+/g,' ').trim();if(t)out.push([t,hid]);cur=''};
 const walk=(n,h)=>{for(const c of n.childNodes){if(c.nodeType===3){if(h!==hid){flush();hid=h}cur+=c.data}else if(c.nodeType===1){if(/^(SCRIPT|STYLE|SVG|svg|TEMPLATE|NOSCRIPT)$/.test(c.tagName))continue;const hh=h||c.getAttribute('aria-hidden')==='true',b=BL.has(c.tagName)||c.tagName==='BR';if(b)flush();if(/^H[1-6]$/.test(c.tagName)&&!hh)heads.push(c.textContent.replace(/\\s+/g,' ').trim());walk(c,hh);if(b)flush()}}};walk(m,false);flush();
 return {text:out,heads,links:[...m.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),alts:[...m.querySelectorAll('img[alt]')].map(i=>i.alt).filter(Boolean),title:document.title,desc:(document.querySelector('meta[name=description]')||{}).content||''}}"""
lock = json.load(open(FILE, encoding="utf8")) if os.path.exists(FILE) else {}
routes = (sorted(lock) if mode == "check" else open(os.path.join(os.path.dirname(FILE), "routes.txt")).read().split()) if which == "all" else which.split(",")
tight = lambda s: re.sub(r"\s+", "", s).lower()
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge"); g = b.new_context(java_script_enabled=True).new_page()
    g.route("**/*", lambda r: r.continue_() if r.request.resource_type == "document" else r.abort())
    for r in routes:
        g.goto(base + r, wait_until="domcontentloaded"); now = g.evaluate(JS)
        if len(now["text"]) < 8: sys.exit(f"{r} came back empty: is it still compiling?")
        if mode == "save": lock[r] = now; print("saved", r, len(now["text"]), "blocks"); json.dump(lock, open(FILE, "w", encoding="utf8"), ensure_ascii=False, indent=1); continue
        was = lock[r]; A = "".join(tight(t) for t, _ in was["text"]); B = "".join(tight(t) for t, _ in now["text"]); say = []
        say += ["missing: " + t[:110] for t, h in was["text"] if not h and tight(t) not in B] + ["ADDED%s: " % (" (decorative)" if h else "") + t[:110] for t, h in now["text"] if tight(t) not in A]
        say += ["lost link " + l for l in sorted(set(was["links"]) - set(now["links"]))] + ["lost picture text: " + a[:80] for a in sorted(set(was["alts"]) - set(now["alts"]))]
        ha, hb = [tight(x) for x in was["heads"]], [tight(x) for x in now["heads"]]
        if [x for x in ha if x in hb] != [x for x in hb if x in ha]: say.append("headings in another order")
        if was["title"] != now["title"] or was["desc"] != now["desc"]: say.append("page title or description changed")
        bad += bool(say); print(("CHANGED " if say else "same    ") + r, *["\n    " + s for s in say], sep="")
    b.close()
if mode == "check": print(f"{len(routes) - bad} of {len(routes)} pages say exactly what they said"); sys.exit(bad > 0)
