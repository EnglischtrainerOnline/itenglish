#!/usr/bin/env python3
"""Baut kopfzeile.js aus der Startseite (index.html).
Die Zeile unter der Adress- und Suchleiste („Farben“ und „Gateways“ rechts) steht NUR in index.html.
Website, Lebenslauf und LinkedIn werden NICHT mitkopiert: Sie stehen nur einmal, auf der Startseite (Wunsch von Kip, 31.12.2026, abends).
Dieses Werkzeug kopiert sie in kopfzeile.js; suche.js lädt die Datei auf jeder anderen Seite. So sieht der Kopf überall gleich aus (Wunsch von Kip, 31.12.2026).
Nach jeder Änderung an der Zeile in index.html (Links, COLOR-SWITCHER, GATEWAY-SWITCHER, .bar-Regeln):  python3 tools/build_kopfzeile.py
  --check  prüft nur, ob kopfzeile.js aktuell ist (läuft in check_site.py)."""
import re, sys, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
def build():
    t = (ROOT/"index.html").read_text(encoding="utf-8")
    def one(pat, flags=re.S):
        m = re.findall(pat, t, flags)
        assert len(m) == 1, f"index.html: expected exactly one match for {pat!r}, found {len(m)}"
        return m[0]
    col = one(r'<!-- COLOR-SWITCHER:BEGIN.*?-->(.*?)<!-- COLOR-SWITCHER:END -->')
    sw = one(r'<!-- GATEWAY-SWITCHER:BEGIN.*?-->(.*?)<!-- GATEWAY-SWITCHER:END -->')
    def split(block, n):
        css = "".join(re.findall(r'<style[^>]*>(.*?)</style>', block, re.S))
        js = re.findall(r'<script>(.*?)</script>', block, re.S)
        html = re.sub(r'<style[^>]*>.*?</style>|<script>.*?</script>', '', block, flags=re.S).strip()
        assert len(js) == 1 and html, f"index.html: {n} block has changed its shape"
        return css, html, js[0].strip()
    ccss, chtml, cjs = split(col, "COLOR-SWITCHER")
    scss, shtml, sjs = split(sw, "GATEWAY-SWITCHER")
    # Regeln der Zeile: .bar … -> .gwkR … (in den anderen Teilen heißt manches schon .bar)
    rules = re.findall(r'^\.bar\b[^{\n]*\{[^}]*\}', t, re.M)
    assert len(rules) > 10, "index.html: .bar rules not found"
    # ohne die Regeln für Website, Lebenslauf, LinkedIn (.eto): Die stehen nur auf der Startseite
    bar = "\n".join(re.sub(r'\.bar\b', '.gwkR', re.sub(r'\s+', ' ', r)) for r in rules if not re.search(r'\.eto\b|a\.site\b|a\.li\b|\.ico\b', r))
    css = bar + "\n" + ccss.strip() + "\n" + scss.strip()
    html = '<div class="gwkI"><div class="gwkR"><div class="gwtools">' + chtml + shtml + '</div></div></div>'
    J = lambda s: json.dumps(s, ensure_ascii=False).replace("</", "<\\/")
    return f'''/* Kopfzeile unter der Adress- und Suchleiste, auf jeder Seite: „Farben“ und „Gateways“ rechts (Wunsch von Kip, 31.12.2026). Website, Lebenslauf, LinkedIn stehen nur auf der Startseite.
   NICHT VON HAND ÄNDERN: Diese Datei entsteht aus der Startseite (index.html) mit  python3 tools/build_kopfzeile.py
   Die Startseite hat die Zeile fest im Text; alle anderen Seiten bekommen sie hier. Geladen von suche.js. Doku: Projektnotiz kopfzeile-notes.md */
(function(){{
"use strict";
var D=document;
if(window.GWKopf) return; window.GWKopf=1;
try{{ if(window.top!==window.self) return; }}catch(e){{ return; }}
if(/[?&]embed=/.test(location.search)) return;
var HTML={J(html)};
var CSS={J(css)};
var row;
function build(nav){{
  if(D.querySelector(".bar .gwtools")||D.getElementById("gwcol")) return; /* Startseite: Zeile steht schon da */
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=CSS+
  /* Die Zeile bringt ihre Farben und Schriften selbst mit (die Teile nennen ihre Farben verschieden); Akzent = Farbe des Gateways */
  ".gwkB{{--bg:#070d14;--surface:#0e1722;--line:#1f3040;--text:#e8f1f5;--muted:#92a8b8;--cyan:var(--th-a,#00B2CA);--accent:var(--cyan);--display:Outfit,'Segoe UI',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace;position:relative;z-index:8;margin:0;padding:24px 0 0;color:var(--text);color-scheme:dark;line-height:1.55;text-align:left;-webkit-font-smoothing:antialiased}}"+
  ".gwkB.gwkO{{z-index:19}}.gwkB[hidden]{{display:none!important}}.gwkB *{{box-sizing:border-box}}.gwkB svg{{fill:none}}.gwkB a,.gwkB b,.gwkB span,.gwkB p{{margin:0}}"+
  ".gwkI{{max-width:1180px;margin:0 auto;padding:0 24px}}"+
  /* Regeln der Seite für .ico, Links und Fettschrift fernhalten: Die Zeile soll überall genau wie auf der Startseite aussehen */
  ".gwkR .ico,.gwkR a.li,.gwkR a.site,.gwkR .eto b{{width:auto;height:auto;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font:inherit;font-weight:500;line-height:inherit;text-shadow:none;transform:none}}.gwkR .ico::before,.gwkR .ico::after,.gwkR a.site::before,.gwkR a.site::after,.gwkR a.li::before{{content:none}}.gwkR .eto{{margin:0;box-shadow:none}}"+
  ".gwkB .gwsw summary,.gwkB .gwcol summary{{margin:0;font:inherit;color:var(--text)}}.gwkB .gwcol button,.gwkB .gwcol select{{margin:0;width:auto;letter-spacing:0;text-transform:none;box-shadow:none}}.gwkB .gwcol select{{width:100%}}"+
  "body.playing .gwkB{{display:none}}@media(max-width:720px){{.gwkB{{padding-top:14px}}.gwkI{{padding:0 12px!important}}}}@media print{{.gwkB{{display:none!important}}}}";
  D.head.appendChild(st);
  row=D.createElement("div"); row.className="gwkB"; row.lang="de"; row.innerHTML=HTML;
  var bar=D.querySelector(".gwaB"); nav.parentNode.insertBefore(row,(bar&&bar.parentNode===nav.parentNode?bar:nav).nextSibling);
  /* gleiche Breite und Ränder wie das Menü */
  try{{ var w=nav.querySelector(".in,.wrap"), cs=w&&getComputedStyle(w), I=row.firstChild; if(cs){{ if(cs.maxWidth!=="none") I.style.maxWidth=cs.maxWidth; I.style.paddingLeft=cs.paddingLeft; I.style.paddingRight=cs.paddingLeft; }} }}catch(e){{}}
  /* offenes Menü („Farben“, „Gateways“) liegt über dem Inhalt der Seite, aber unter den Menüs der oberen Leiste (dort z-index 20) */
  row.addEventListener("toggle",function(){{ row.classList.toggle("gwkO",!!row.querySelector("details[open]")); }},true);
  function fs(){{ row.hidden=!!D.fullscreenElement; }} D.addEventListener("fullscreenchange",fs); fs();
  /* „Farben“ (aus index.html, COLOR-SWITCHER) */
  try{{
{cjs}
  }}catch(e){{ var c=D.getElementById("gwcol"); if(c) c.hidden=true; }}
  /* „Gateways“ (aus index.html, GATEWAY-SWITCHER) */
  try{{
{sjs}
  }}catch(e){{}}
}}
function init(){{ if(row) return; var nav=D.querySelector("nav.site,nav.gnav"); if(nav) build(nav); }}
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
}})();
'''
if __name__ == "__main__":
    out = build(); f = ROOT/"kopfzeile.js"
    if "--check" in sys.argv:
        if not f.exists() or f.read_text(encoding="utf-8") != out:
            print("kopfzeile.js is out of date: run python3 tools/build_kopfzeile.py"); sys.exit(1)
        print("kopfzeile.js is up to date")
    else:
        f.write_text(out, encoding="utf-8"); print("kopfzeile.js written,", len(out.encode()), "bytes")
