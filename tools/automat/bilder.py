"""Jackpot-Automat (automat/): macht aus den 3D-Bildern (symbole.py, gehaeuse.py) die Dateien der Website.
Aufruf: python3 tools/automat/bilder.py <Ordner mit den PNGs>   -> automat/bilder/*.webp und automat/lage.js (braucht Pillow)"""
import sys, json, pathlib
from PIL import Image, ImageEnhance
IN = pathlib.Path(sys.argv[1]); ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = ROOT/"automat/bilder"; OUT.mkdir(parents=True, exist_ok=True)
L = {}
def sat(im, k): return ImageEnhance.Color(im.convert("RGB")).enhance(k)
for v in "qh":
    Z = json.loads((IN/f"g-{v}.json").read_text()); im = Image.open(IN/f"g-{v}.png"); Z["ar"] = list(im.size); W, H = im.size
    sat(im, 1.45).save(OUT/f"g-{v}.webp", quality=84, method=6); sat(Image.open(IN/f"g-{v}-gold.png"), 1.45).save(OUT/f"g-{v}-gold.webp", quality=80, method=6)
    x, y, w, h = Z["knopf"]; c = [round(W*(x-w*.45)/100), round(H*(y-h*.45)/100), round(W*(x+w*1.45)/100), round(H*(y+h*1.45)/100)]
    sat(Image.open(IN/f"g-{v}-an.png"), 1.5).crop(c).save(OUT/f"g-{v}-an.webp", quality=86, method=6)
    Z["an"] = [round(c[0]/W*100,3), round(c[1]/H*100,3), round((c[2]-c[0])/W*100,3), round((c[3]-c[1])/H*100,3)]; Z.pop("geraet"); L[v] = Z
for f in IN.glob("s-*.png"):
    im = Image.open(f).convert("RGBA"); b = im.getbbox(); s = max(b[2]-b[0], b[3]-b[1])+6; q = Image.new("RGBA", (s,s)); q.paste(im.crop(b), ((s-b[2]+b[0])//2, (s-b[3]+b[1])//2))
    a = q.getchannel("A"); q = Image.merge("RGBA", (*ImageEnhance.Color(q.convert("RGB")).enhance(1.15).split(), a)); q.resize((256,256), Image.LANCZOS).save(OUT/(f.stem+".webp"), quality=88, method=6)
(ROOT/"automat/lage.js").write_text("/* Gebaut von tools/automat/bilder.py, nicht von Hand ändern: Lage der Bildschirme, Walzen und des Knopfs in Prozent des Bildes [links, oben, Breite, Höhe]; q = quer, h = hoch */\nwindow.GWAutomatLage="+json.dumps(L, separators=(",",":"))+";\n", encoding="utf-8")
print(sum(f.stat().st_size for f in OUT.glob("*"))//1024, "KB")
