import sys, json, glob, os, shutil
from playwright.sync_api import sync_playwright
S="C:/Users/saket/AppData/Local/Temp/claude/s/155751043452/scratchpad/p7"
R="C:/Users/saket/Desktop/CodeNicely/codenicely-website/references/founders"
os.makedirs(S+"/mp/refs",exist_ok=True)
files=[]
for who in ("meghal","ujjwal"):
    for f in sorted(glob.glob(f"{R}/{who}/*.jpg")):
        n=f"{who}__{os.path.basename(f)}"; shutil.copy(f,f"{S}/mp/refs/{n}"); files.append(n)
out={}
with sync_playwright() as p:
    b=p.chromium.launch(channel="msedge"); pg=b.new_page()
    pg.on("console", lambda m: print("console:", m.text) if m.type=="error" else None)
    pg.goto("http://127.0.0.1:8766/mp/lm.html"); pg.wait_for_function("window.ready===true",timeout=60000)
    for n in files:
        r=pg.evaluate("u=>window.run(u)", f"refs/{n}")
        out[n]=r; print(n, r["n"], r["w"], r["h"])
    b.close()
json.dump(out,open(S+"/mp/landmarks.json","w"))
