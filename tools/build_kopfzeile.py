#!/usr/bin/env python3
"""Baut kopfzeile.js aus der Startseite (index.html).
Seit dem kompakten Kopf (Wunsch von Kip, 31.12.2026, Schritt 2 der Neugestaltung) hat jede Seite nur noch EINE Kopfzeile: das Menü.
kopfzeile.js setzt auf jeder Seite außer der Startseite zwei runde Knöpfe neben den Namen im Menü:
  Lupe      zeigt die Adress- und Suchleiste (adressleiste.js) unter dem Menü und blendet sie wieder aus
  Gateways  der Gateway-Wechsler (Liste GATEWAYS, Block GATEWAY-SWITCHER in index.html)
Die frühere Zeile darunter (Website, Lebenslauf, LinkedIn, „Farben“) gibt es nicht mehr: Die Links stehen im Fuß der Startseite und des Haupt-Gateways, die Farben am Reiter unten.
Die Startseite hat dieselben Knöpfe fest im Text (Block KOMPAKT); das Skript tut dort nichts.
Nach jeder Änderung am Block GATEWAY-SWITCHER in index.html (Liste GATEWAYS, Aussehen):  python3 tools/build_kopfzeile.py
  --check  prüft nur, ob kopfzeile.js aktuell ist (läuft in check_site.py)."""
import re, sys, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# Aussehen der zwei Knöpfe. Gleiche Maße wie auf der Startseite (dort: <style data-kompakt>, .gnav .kU …). Farben fest, Akzent = Farbe des Gateways.
KCSS = (
"nav .kU{--ka:var(--th-a,var(--accent,#00B2CA));--line:#243443;--surface:#111923;--text:#E8F0F5;--muted:#93A8B8;--cyan:var(--ka);--accent:var(--ka);--display:Outfit,'Segoe UI',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace;"
"display:inline-flex;align-items:center;gap:6px;flex:none;margin:0;padding:0;font:500 14px/1.3 var(--display);letter-spacing:0;text-transform:none;text-align:left;color:var(--text);color-scheme:dark}"
"nav .kU *{box-sizing:border-box}nav .kU svg{fill:none}"
"nav .kU .kUb,nav .kU .gwsw summary{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--muted);box-shadow:none;font:inherit;cursor:pointer;transition:color .2s,border-color .2s}"
"nav .kU .kUb svg,nav .kU .gwsw summary svg{width:18px;height:18px;margin:0}"
"nav .kU .kUb:hover,nav .kU .kUb[aria-expanded=true],nav .kU .gwsw summary:hover,nav .kU .gwsw details[open] summary{color:var(--ka);border-color:var(--ka);background:var(--surface)}"
"nav .kU .kUb:focus-visible{outline:2px solid var(--text);outline-offset:2px}"
"nav .kU .gwsw{margin:0;z-index:61}nav .kU .gwsw summary>span,nav .kU .gwsw .gwsw-chev{display:none}"
"nav .kU .gwsw .gwsw-menu{left:0;right:auto;max-height:calc(100vh - 110px);overflow:hidden auto}nav .kU .gwsw .gwsw-menu .gwsw-item{white-space:normal}"
"html.gwKk:not(.gwKs) .gwaB{display:none!important}"
# Handy: Name zweizeilig, die Knöpfe daneben, das Menü nutzt die ganze Breite unter den Reitern
"@media(max-width:720px){nav .kU{gap:4px}nav .kU .kUb,nav .kU .gwsw summary{width:34px;height:34px}"
"html.gwKk :is(nav.gnav,nav.site) .brand{padding-right:0!important;white-space:normal!important;line-height:1.15!important}html.gwKk :is(nav.gnav,nav.site) .brand span{display:block}}"
"body.playing nav .kU{display:none}@media print{nav .kU{display:none!important}}"
)
def build():
    t = (ROOT/"index.html").read_text(encoding="utf-8")
    def one(pat, flags=re.S):
        m = re.findall(pat, t, flags)
        assert len(m) == 1, f"index.html: expected exactly one match for {pat!r}, found {len(m)}"
        return m[0]
    sw = one(r'<!-- GATEWAY-SWITCHER:BEGIN.*?-->(.*?)<!-- GATEWAY-SWITCHER:END -->')
    css = "".join(re.findall(r'<style[^>]*>(.*?)</style>', sw, re.S))
    js = re.findall(r'<script>(.*?)</script>', sw, re.S)
    html = re.sub(r'<style[^>]*>.*?</style>|<script>.*?</script>', '', sw, flags=re.S).strip()
    assert len(js) == 1 and html, "index.html: GATEWAY-SWITCHER block has changed its shape"
    lupe = ('<button type="button" class="kUb" aria-expanded="false" aria-label="Suche öffnen" title="Suche öffnen (im Gateway: Strg+K)">'
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.600-3.600"/></svg></button>')
    J = lambda s: json.dumps(s, ensure_ascii=False).replace("</", "<\\/")
    return f'''/* Kompakter Kopf auf jeder Seite (Wunsch von Kip, 31.12.2026): neben dem Namen im Menü stehen zwei runde Knöpfe, die Lupe (zeigt die Adress- und Suchleiste) und „Gateways“.
   NICHT VON HAND ÄNDERN: Diese Datei entsteht mit  python3 tools/build_kopfzeile.py  (Gateway-Liste aus index.html, Block GATEWAY-SWITCHER).
   Die Startseite hat die Knöpfe fest im Text; alle anderen Seiten bekommen sie hier. Geladen von suche.js. Doku: Projektnotizen kopfzeile-notes.md und startseite-kompakt-notes.md */
(function(){{
"use strict";
var D=document, H=D.documentElement;
if(window.GWKopf) return; window.GWKopf=1;
try{{ if(window.top!==window.self) return; }}catch(e){{ return; }}
if(/[?&]embed=/.test(location.search)) return;
var HTML={J(lupe + html)};
var CSS={J(KCSS + css.strip())};
var box;
function build(nav){{
  if(D.getElementById("kU")||H.classList.contains("gwK")) return; /* Startseite: Knöpfe stehen schon da */
  var brand=nav.querySelector(".brand"); if(!brand) return;
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=CSS; D.head.appendChild(st);
  H.classList.add("gwKk");
  box=D.createElement("span"); box.className="kU"; box.id="kU"; box.lang="de"; box.innerHTML=HTML;
  brand.parentNode.insertBefore(box,brand.nextSibling);
  var sw=box.querySelector(".gwsw"); if(sw) sw.classList.remove("gwsw--right");
  /* Lupe: Adress- und Suchleiste (adressleiste.js) zeigen und wieder ausblenden; ohne die Leiste öffnet die Suche im Gateway */
  var b=box.querySelector(".kUb");
  function bar(on){{
    var a=D.querySelector(".gwaB");
    if(!a){{ if(on&&window.GWSuche) window.GWSuche.open(); return; }}
    H.classList.toggle("gwKs",on); b.setAttribute("aria-expanded",on?"true":"false"); b.setAttribute("aria-label",on?"Suche schließen":"Suche öffnen");
    if(on){{ window.scrollTo(0,0); var i=a.querySelector("input"); if(i) setTimeout(function(){{ try{{ i.focus(); }}catch(e){{}} }},40); }}
  }}
  b.addEventListener("click",function(e){{ e.preventDefault(); e.stopPropagation(); bar(!H.classList.contains("gwKs")); }});
  /* Esc im leeren Feld blendet die Leiste wieder aus */
  D.addEventListener("keydown",function(e){{ var x=e.target; if(e.key==="Escape"&&H.classList.contains("gwKs")&&x&&x.closest&&x.closest(".gwaB")&&!(x.value||"").trim()){{ bar(false); b.focus(); }} }},true);
  /* „Gateways“ (aus index.html, GATEWAY-SWITCHER) */
  try{{
{js[0].strip()}
  var su=box.querySelector(".gwsw summary"); if(su) su.title="Gateway wechseln";
  }}catch(e){{}}
}}
function init(){{ if(box) return; var nav=D.querySelector("nav.site,nav.gnav"); if(nav) build(nav); }}
if(window.GWNav) window.GWNav(init); else if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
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
