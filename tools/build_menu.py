#!/usr/bin/env python3
"""Schreibt das obere Menü aus EINER Quelle in alle Seiten, die es fest im Text haben.
Neu gruppiert am 1.1.2027 (Wunsch von Kip, Schritt 4 der Neugestaltung):
  Startseite · Erstellen · Kursinfos · Lernweg · Sprache · Themenpool · Üben · Popcorn (alphabetisch, Startseite zuerst).
Menü ändern: die Liste MENU unten anpassen, dann
  python3 tools/build_menu.py      schreibt das Menü in die Seiten in FILES
  python3 tools/build_topics.py    baut thema/menu.js aus kurse/index.html (Themenseiten, Quiz, Blog, Übungen, Meilensteine)
  --check  prüft nur, ob alle Seiten aktuell sind.
Regeln: Einträge innerhalb eines Abschnitts alphabetisch. Die Namen der Abschnitte, die seitlich aufklappen, stehen in gateway-color.js (NAMES).
Ein Eintrag ist (Name, Ziel): Ziel "#x" = Seite im Haupt-Gateway (gateway/#x), sonst ein Ordner wie "quiz/".
Dritter Wert (optional) = Name der Route im Haupt-Gateway, wenn er vom Ziel abweicht."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
HOME = "https://englischtraineronline.github.io/itenglish/"
# (Name, id des Untermenüs, Ziel des Namens, Abschnitte)
MENU = [
 ("Erstellen", "subMake", "#erstellen", [[
   ("Arbeitsblätter", "#arbeitsblatt"), ("Clipkurse", "clipkurse/"), ("Lernpläne", "roadmap-generator/"), ("Mindmaps", "#mindmap"), ("Prompts", "#prompt-generator"),
   ("Quizze", "quiz/"), ("Spickzettel", "spickzettel-generator/"), ("Tests", "#tests")]]),
 ("Kursinfos", "subKurs", "#course", [
   [("Willkommen", "#willkommen"), ("Blog", "blog/")],
   [("Gruppenaufgaben", "#aufgaben"), ("Selbstlernen", "#selbstlernen")],
   [("Durchsagen", "#durchsagen"), ("Folien", "#folien", "praesentationen"), ("Gruppennachricht", "#nachricht"), ("Notizen", "#notes"), ("Zusammenfassungen", "#zusammenfassungen")]]),
 ("Lernweg", "subWeg", "#lernweg", [[
   ("Einstufungstest", "#einstufung"), ("Lernpfad", "#lernpfad"), ("Lerntipps", "#lerntipps"), ("Lernziele", "lernziele/"), ("Mikrolernen", "#heute")]]),
 ("Sprache", "subSprache", "#sprache", [
   [("Grammatik", "#grammar"), ("Häufige Fehler", "#fehler"), ("Partikelverben", "#phrasal"), ("Redemittel", "#phrasen"), ("Satzbau", "#satzbau"),
    ("Verbindungswörter", "#linking"), ("Zeitentafel", "#zeitentafel"), ("Zeitformen", "#tensetrainer")],
   [("Tipptrainer", "#tipptrainer"), ("Vokabeltrainer", "#lexicon"), ("Wortlisten", "#wortlisten"), ("Wortwolken", "#techclouds")]]),
 ("Themenpool", "subKI", "#pool", [
   [("Prompts", "#prompts")],
   [("Computergeschichte", "#computergeschichte"), ("Kali Linux", "#kali"), ("Minikurse", "#tutorials"), ("RFC-Index", "#rfc"), ("Videospiele", "#gaming")],
   [("Vom Trainer", "#trainerprompts")]]),
 ("Üben", "subTools", "#lerntools", [
   [("Dialogtrainer", "#dialoge"), ("Hörtrainer", "#hoertrainer"), ("Live-Untertitel", "live-captioner/"), ("Nachsprechen", "#vocabviz"), ("Vorleser", "#vorleser")],
   [("E-Mail-Trainer", "#email"), ("IT-Nachrichten", "tech-news/"), ("Lesetrainer", "#lesetrainer"), ("Originaltexte", "#originale"), ("Schreibtrainer", "#schreibtrainer")],
   [("Präsentieren", "#praesentieren"), ("Praxislabor", "#praxislabor"), ("Prüfungstrainer", "#pruefung"), ("Recherche", "#recherche"), ("Terminal", "#terminal")]]),
]
EDU = [("Kino", "#edutainment"), ("Meilensteine", "meilensteine/"), ("Musikecke", "#chillzone"), ("Quizshows", "#quizzone"), ("Spielhalle", "tech-arcade/"), ("Virtlantis", "#virtual-world"), ("Reiseziele", "#reiseziele")]
# Unterseiten stehen eingerückt direkt unter ihrer Hauptseite (nicht alphabetisch): Reiseziele gehört zu Virtlantis
UNTER = {"#reiseziele"}
def ein(e): return ' data-unter="1" style="padding-left:30px!important"' if e[1] in UNTER else ""
IDS = ["subKurs", "subTools", "subEdu", "subSprache", "subKI", "subMake", "subWeg"]
FILES = ["index.html", "kurse/index.html", "lernziele/index.html", "live-captioner/index.html", "roadmap-generator/index.html", "spickzettel-generator/index.html",
         "tech-arcade/index.html", "tech-news/index.html", "tech-term-cards/index.html", "tech-term-hoops/index.html", "tech-term-maze/index.html"]
CARET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
TIP = ' title="Für Teilnehmende des laufenden Kurses"'

def route(e): return e[2] if len(e) > 2 else e[1][1:]

def gnav(t, f):
    """Seiten mit nav.gnav (alle außer dem Haupt-Gateway)."""
    i = t.index('<nav class="gnav"'); j = t.index("</nav>", i); nav = t[i:j]
    pre = re.search(r'href="((?:\.\./)*)gateway/#course"', nav).group(1)
    cur = re.search(r'<a class="sl"[^>]*href="([^"]*)"[^>]*aria-current="page"', nav)
    cur = cur.group(1)[len(pre):] if cur else None
    first = re.search(r'<li><a class="nl"[^>]*>Startseite</a></li>', nav).group(0)
    tab = re.search(r'<button type="button" class="gameTab".*?</button>', nav, re.S).group(0)
    href = lambda z: pre + ("gateway/" + z if z[0] == "#" else z)
    here = lambda z: cur is not None and href(z) == pre + cur
    def sub(sid, name, secs, grouped=True):
        o = f'<div class="submenu" id="{sid}"{" data-grouped=\"1\"" if grouped else ""} role="menu" aria-label="{name}" hidden>\n'
        for n, sec in enumerate(secs):
            if n: o += '    <div class="sdiv" role="separator" style="height:1px;margin:6px 10px;background:var(--lt-line)"></div>\n'
            for e in sec: o += f'    <a class="sl" role="menuitem" href="{href(e[1])}" target="_top"{" aria-current=\"page\"" if here(e[1]) else ""}{ein(e)}>{e[0]}</a>\n'
        return o + "  </div>\n"
    ul = "<ul>\n    " + first + "\n"
    for name, sid, top, secs in MENU:
        on = any(here(e[1]) for s in secs for e in s)
        ul += (f'    <li{" class=\"kurs\"" if sid == "subKurs" else ""}><div class="nlwrap{" on" if on else ""}"><a class="nl" href="{href(top)}" target="_top"{TIP if sid == "subKurs" else ""}>{name}</a>'
               f'<button type="button" class="nl-caret" aria-expanded="false" aria-haspopup="true" aria-controls="{sid}" aria-label="Untermenü von {name} öffnen">{CARET}</button></div></li>\n')
    ul += "  </ul>\n  " + tab + "\n" + sub("subEdu", "Unterhaltung", [EDU], False) + "".join(sub(sid, name, secs) for name, sid, _, secs in MENU)
    a = nav.index("<ul>"); b = nav.rindex("</div>")
    t = t[:i] + nav[:a] + ul + nav[b:] + t[j:]
    old = re.findall(r'\["subKurs","subTools","subEdu","subSprache","subKI"(?:,"subMake","subWeg")?\]', t)
    assert len(old) == 1, f"{f}: Liste der Untermenüs im Skript nicht gefunden"
    return t.replace(old[0], "[" + ",".join(f'"{x}"' for x in IDS) + "]")

def site(t, f):
    """Haupt-Gateway (nav.site): Verweise als #seite, aktive Seite über data-r / data-routes."""
    i = t.index('<nav class="site"'); j = t.index("</nav>", i); nav = t[i:j]
    first = re.search(r'<li><a class="nl"[^>]*>Startseite</a></li>', nav).group(0)
    tab = re.search(r'<button type="button" class="gameTab".*?</button>', nav, re.S).group(0)
    def a(e):
        if e[1][0] == "#": return f'<a class="sl" data-r="{route(e)}" href="{e[1]}"{ein(e)}>{e[0]}</a>'
        return f'<a class="sl" href="../{e[1]}" target="_top">{e[0]}</a>'
    def sub(sid, name, secs, grouped=True):
        o = f'  <div class="submenu" id="{sid}"{" data-grouped=\"1\"" if grouped else ""} aria-label="{name}" hidden>\n'
        for n, sec in enumerate(secs):
            if n: o += '    <div class="sdiv" role="separator" style="height:1px;margin:6px 10px;background:var(--line)"></div>\n'
            for e in sec: o += "    " + a(e) + "\n"
        return o + "  </div>\n"
    ul = "<ul>\n    " + first + "\n"
    for name, sid, top, secs in MENU:
        r = [top[1:]] + [("prompts" if route(e) == "trainerprompts" else route(e)) for s in secs for e in s if e[1][0] == "#"]
        kurs = sid == "subKurs"  # Kursinfos: die Liste der Routen steht im Skript der Seite (auch pausen, kontakt)
        ul += (f'    <li{" class=\"nlgrp\"" if kurs else ""}><div class="nlwrap"{"" if kurs else " data-routes=\"" + ",".join(dict.fromkeys(r)) + "\""}><a class="nl" data-r="{top[1:]}" href="{top}"{TIP if kurs else ""}>{name}</a>'
               f'<button type="button" class="nl-caret" aria-expanded="false" aria-controls="{sid}" aria-label="Untermenü von {name} öffnen">{CARET}</button></div></li>\n')
    ul += "  </ul>\n" + "".join(sub(sid, name, secs) for name, sid, _, secs in MENU) + sub("subEdu", "Unterhaltung", [EDU], False) + tab + "\n"
    x = nav.index("<ul>"); y = nav.rindex("</div>")
    t = t[:i] + nav[:x] + ul + nav[y:] + t[j:]
    old = re.findall(r'\[\["subKurs"\],\["subTools"\],\["subSprache"\],\["subEdu"\],\["subKI"\](?:,\["subMake"\],\["subWeg"\])?\]', t)
    assert len(old) == 1, f"{f}: Liste der Untermenüs im Skript nicht gefunden"
    return t.replace(old[0], '[["subKurs"],["subTools"],["subSprache"],["subEdu"],["subKI"],["subMake"],["subWeg"]]')

def main():
    check = "--check" in sys.argv; bad = []
    for f, fn in [(x, gnav) for x in FILES] + [("gateway/index.html", site)]:
        p = ROOT / f; t = p.read_text(encoding="utf-8"); n = fn(t, f)
        if n != t:
            bad.append(f)
            if not check: p.write_text(n, encoding="utf-8")
    if check and bad: print("Menü nicht aktuell:", ", ".join(bad), "→ python3 tools/build_menu.py"); sys.exit(1)
    print("Menü:", len(FILES) + 1, "Seiten,", len(bad), "geschrieben" if not check else "veraltet")

if __name__ == "__main__": main()
