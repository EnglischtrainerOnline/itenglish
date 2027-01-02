#!/usr/bin/env python3
"""Seite RFC-Index (gateway/#rfc): baut gateway/rfc-index.json aus dem offiziellen Verzeichnis des RFC Editor (2.1.2027, Wunsch von Kip).
  python3 tools/build_rfc.py            lädt https://www.rfc-editor.org/rfc-index.xml und schreibt die Datei
  python3 tools/build_rfc.py DATEI.xml  nimmt eine schon geladene Datei
Läuft jede Woche von selbst: .github/workflows/rfc.yml.
Format: {v:1, d:"JJJJ-MM-TT" (Stand), e:[[Nummer, Titel, JJJJMM, Status, [ersetzt durch], [ergänzt durch], [ersetzt], "STD 97"], …]}, nach Nummer sortiert.
  Die letzten vier Felder fehlen, wenn sie leer sind. Status: I Internet Standard, D Draft Standard, P Proposed Standard, B Best Current Practice,
  N Informational, E Experimental, H Historic, U Unknown.
Abbruch ohne zu schreiben, wenn das Verzeichnis unvollständig aussieht (weniger als 9.800 Einträge oder weniger als bisher)."""
import json, re, sys, pathlib, datetime, urllib.request
import xml.etree.ElementTree as ET
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "gateway/rfc-index.json"
URL = "https://www.rfc-editor.org/rfc-index.xml"
ST = {"INTERNET STANDARD": "I", "DRAFT STANDARD": "D", "PROPOSED STANDARD": "P", "BEST CURRENT PRACTICE": "B", "INFORMATIONAL": "N", "EXPERIMENTAL": "E", "HISTORIC": "H", "UNKNOWN": "U"}
MO = {m: i + 1 for i, m in enumerate("January February March April May June July August September October November December".split())}
if len(sys.argv) > 1: raw = pathlib.Path(sys.argv[1]).read_bytes()
else: raw = urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "itenglish-gateway (github.com/englischtraineronline/itenglish)"}), timeout=180).read()
root = ET.fromstring(raw)
for x in root.iter(): x.tag = x.tag.split("}")[-1]
E = []
for e in root.findall("rfc-entry"):
    num = lambda s: int(re.sub(r"\D", "", s))
    ids = lambda n: sorted(num(d.text) for d in e.findall(n + "/doc-id") if d.text.startswith("RFC"))
    row = [num(e.findtext("doc-id")), " ".join(e.findtext("title").split()), int(e.findtext("date/year")) * 100 + MO[e.findtext("date/month")], ST[e.findtext("current-status")],
           ids("obsoleted-by"), ids("updated-by"), ids("obsoletes"), ", ".join(re.sub(r"(STD|BCP|FYI)0*", r"\1 ", d.text) for d in e.findall("is-also/doc-id"))]
    while not row[-1]: row.pop()
    E.append(row)
E.sort()
old = json.loads(OUT.read_text(encoding="utf-8"))["e"] if OUT.exists() else []
if len(E) < 9800 or len(E) < len(old): sys.exit(f"Verzeichnis unvollständig: {len(E)} Einträge, bisher {len(old)}")
if E == old: print("RFC-Index: keine Änderung,", len(E), "Einträge"); sys.exit(0)
OUT.write_text(f'{{"v":1,"d":"{datetime.date.today().isoformat()}","e":[\n' + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in E) + "\n]}", encoding="utf-8")
print("RFC-Index:", len(E), "Einträge, neu seit dem letzten Mal:", len(E) - len(old))
