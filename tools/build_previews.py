#!/usr/bin/env python3
"""Vorschaubilder (1200 x 630) für Discord, WhatsApp, LinkedIn usw.: vorschau/<name>.jpg
Aufruf: python3 tools/build_previews.py   (braucht: pip install playwright pillow, playwright install chromium)
Bild rechts = gateway/og-image.jpg. Neuer Gateway-Teil: eine Zeile in PARTS."""
import re, json, pathlib, io, html
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
main = (ROOT/"gateway/index.html").read_text(encoding="utf-8")
def const(n): return json.JSONDecoder().raw_decode(re.search(r"^const %s = (.*)$" % n, main, re.M).group(1))[0]
M, DE, LFS = const("META")["titles"], const("DE"), const("LFS")
PARTS = {
 "start":("IT English","Learning Gateway","IT-Englisch für Fachinformatiker/innen"),
 "gateway":("IT English","Learning Gateway","Themenpool, Grammatik, Lernhilfen und Prüfungstraining"),
 "kurse":("IT English","Kurse","Fertige Kurse mit Übungen zum Durcharbeiten"),
 "live-captioner":("IT English","Live-Untertitel","Englisch sprechen und live mitlesen"),
 "roadmap-generator":("IT English","Lernpläne","Interaktive Lernpfade zu jedem IT-Thema"),
 "spickzettel-generator":("IT English","Spickzettel","Lernzettel zu jedem IT-Thema"),
 "tech-arcade":("IT English","Spielhalle","IT-Vokabeln spielend lernen"),
 "tech-news":("IT English","IT-Nachrichten","Read real tech news in English"),
 "tech-term-hoops":("IT English","IT-Basketball","Basketball mit IT-Vokabeln"),
 "tech-term-cards":("IT English","IT-Karten","Kartenspiel für 2 bis 8 Personen"),
 "lernziele":("IT English","Lernziele","Selbstcheck mit 3.700 Karten"),
 "tech-term-maze":("IT English","IT-Labyrinth","Labyrinth mit IT-Vokabeln"),
}
for lf in LFS: PARTS[lf.lower()] = (lf, M[lf], DE.get(lf) or "IT English Learning Gateway")
out = ROOT/"vorschau"; out.mkdir(exist_ok=True)
CSS = """@font-face{font-family:O;font-weight:500;src:url(fonts/outfit-latin-500-normal.woff2)}@font-face{font-family:O;font-weight:700;src:url(fonts/outfit-latin-700-normal.woff2)}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#0A0F14 url(gateway/og-image.jpg);font-family:O;color:#E8F0F5}
div{position:absolute;left:0;top:0;width:612px;height:630px;box-sizing:border-box;padding:0 20px 0 60px;background:#0A0F14;display:flex;flex-direction:column;justify-content:center}
b{font-weight:700;font-size:62px;line-height:1.1}h1{margin:6px 0 22px;font-weight:700;color:#00B2CA;line-height:1.1;text-wrap:balance}p{margin:0;font-weight:500;font-size:28px;line-height:1.3;color:#AFC0CC;text-wrap:balance}"""
tmp = ROOT/"_vorschau.html"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--allow-file-access-from-files"]); pg = b.new_page(viewport={"width":1200,"height":630})
        for n, (a, t, s) in PARTS.items():
            tmp.write_text(f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><div><b>{html.escape(a)}</b><h1>{html.escape(t)}</h1><p>{html.escape(s)}</p></div>', encoding="utf-8")
            pg.goto(tmp.as_uri()); pg.evaluate("document.fonts.ready")
            pg.evaluate("()=>{const h=document.querySelector('h1');let z=66;h.style.fontSize=z+'px';while(z>34&&(h.scrollWidth>h.clientWidth||h.getBoundingClientRect().height>z*1.1*3+2)){z-=2;h.style.fontSize=z+'px'}}")
            Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(out/f"{n}.jpg", quality=78, optimize=True, progressive=True)
        b.close()
finally: tmp.unlink(missing_ok=True)
print(len(PARTS), "Bilder")
