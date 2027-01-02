#!/usr/bin/env python3
"""Baut suche.json für die Gateway-Suche (suche.js) aus den vorhandenen Daten.
Aufruf: python3 tools/build_search.py   |   --check meldet nur, ob die Datei veraltet ist (tools/check_site.py)
Neue Gateway-Seite: eine Zeile in PAGES (Titel | Adresse | Beschreibung | weitere Suchwörter).
Suchmenü (Auswahl unter dem leeren Suchfeld): Begriffe A–Z in tools/search_topics.txt, eigene Listen (Prüfung, Grammatik …) in tools/search_menu.txt,
alle anderen Bereiche (Seiten, Lernfelder, Grammatik-Units, Spiele, Prompts …) entstehen aus den Daten selbst: MENU weiter unten. --topics zeigt Themen, die kein A–Z-Begriff abdeckt.
Fachbegriffe und Themen-Stichwörter lädt suche.js direkt aus gateway/lexicon.json und gateway/kw.json."""
import html, json, re, sys, glob, pathlib, runpy, io, contextlib, unicodedata
ROOT = pathlib.Path(__file__).resolve().parent.parent
read = lambda p: (ROOT/p).read_text(encoding="utf-8"); load = lambda p: json.loads(read(p))
PAGES = """Startseite||Einstieg in das Gateway|home cover
Themenpool|gateway/#pool|Alle Lernfeld-Themen mit Material|lernfelder topics lernfeld topic pool
Kursinfos|gateway/#course|Infos zum laufenden Kurs|course
Willkommen|gateway/#willkommen|Ablauf, Pausenzeiten, Kontakt und Feedback|pausen pausenzeiten kontakt feedback trainer brb
Neuigkeiten|gateway/#neues|Neue Werkzeuge, Spiele und Inhalte auf einen Blick|neu neues neuheiten was ist neu what's new whats new news updates changelog
Gruppenaufgaben|gateway/#aufgaben|Aufgaben für Gruppen, zum Abhaken|group tasks aufgaben
Selbstlernen|gateway/#selbstlernen|Aufgaben für 15 bis 30 Minuten allein|self study selbststudium selbstlernaufgaben
Notizen|gateway/#notes|Unterrichtsnotizen und Kollokationen|lesson notes unterrichtsnotizen karteikarten quizlet
Zusammenfassungen|gateway/#zusammenfassungen|Zusammenfassungen des Unterrichts|lesson summaries
Folien|gateway/#folien|Präsentationen zu jedem Lernfeld|slides powerpoint presentation pdf präsentationen
Durchsagen|gateway/#durchsagen|Poster für den Unterricht, z. B. Break Time|poster announcements break lunch pause
Lernhilfen|gateway/#lerntools|Über 600 Links zu Tools und Lernseiten|tools apps links lerntools
Erstellen|gateway/#erstellen|Arbeitsblatt, Test, Quiz, Lernplan, Mindmap, Spickzettel oder Prompt erstellen|generator generatoren erstellen create make
Lernweg|gateway/#lernweg|Einstieg: Niveau testen, Ziele prüfen, Lernpfad, Mikrolernen|lernweg einstieg start learning journey
Lerntipps|gateway/#lerntipps|Tipps und Strategien zum Englischlernen|tips learning strategies
Einstufungstest|gateway/#einstufung|100 Fragen, A1 bis C2|level test placement niveau cefr assessment
Mikrolernen|gateway/#heute|Lernplan für 15 Minuten: wiederholen, ein Thema, sprechen|microlearning micro learning mikro lernen today daily plan heute fällig wiederholen wiederholung lernplan 15 minuten tagesplan review spaced repetition
Lernziele|lernziele/|Karten zum Selbstcheck: Was kannst du schon, was noch nicht?|learning objectives goals can do self check selbsteinschätzung selbsttest karten lücken lernfeld grammatik
Lernpfad|gateway/#lernpfad|Checkliste von A1 bis C2|learning path checklist
Prüfungstrainer|gateway/#pruefung|Prüfung simulieren und je Lernfeld trainieren|exam ihk prüfung ap1 ap2 abschlussprüfung wiso wirtschaft sozialkunde arbeitsrecht kündigung betriebsrat tarifvertrag sozialversicherung wiederholen wiederholung heute fällig
Englischtexte|gateway/#pruefung?tab=englischtexte|Kurze Fachtexte mit deutschen Fragen wie in der IHK-Prüfung|englischtext exam reading text leseverstehen reading comprehension ihk prüfung ap1 ap2 docking station passkey lizenz dhcp backup zertifikat api index akku garantie support-ende freigabelink barrierefrei ssh usv container idempotenz utc zeitzone
Fallprüfung|gateway/#pruefung?tab=fall|Ganze Fälle mit offenen Aufgaben für AP1 und AP2|exam case ihk prüfung ap1 ap2 bibliothek fitnessstudio cloud monitoring hofladen abhol-app netzplan fallprüfungen zahnarztpraxis reisebüro möbelhersteller fisi raid subnetz firewall fahrradverleih fiae sql pseudocode architekturbüro jugendherberge sportverein brauerei schulen active directory cluster dmz paketstation kino ticketsystem firmenumzug kündigungsfrist mutterschutz tagungshotel gartencenter offene aufgaben wiso itsm büromanagement kaufleute kundenbeziehungsprozesse unterstützungsprozesse
Mündliche Prüfung|gateway/#pruefung?tab=muendlich|Projektpräsentation und Fachgespräch üben|oral exam speaking ihk prüfung ap2 fachgespräch projektpräsentation projektarbeit vortrag präsentation üben gliederung
Tests|gateway/#tests|Tests und Quiz zu deinen Themen, online oder zum Drucken|test quiz generator fragen multiple choice test-generator zufallstest zufall random
Arbeitsblätter|gateway/#arbeitsblatt|Arbeitsblätter zu Wortschatz und Grammatik|worksheet übungsblatt word pdf arbeitsblatt-generator
Mindmaps|gateway/#mindmap|Interaktive Mindmap zu deinem Thema|mind map markmap mindmap-generator
Lernpläne|roadmap-generator/|Interaktive Lern-Roadmap zu jedem IT-Thema|learning path lernpfad roadmap-generator
Spickzettel|spickzettel-generator/|Lernzettel zu jedem IT-Thema|cheat sheet cram sheet zusammenfassung spickzettel-generator
Spickzettel-Bibliothek|spickzettel-generator/#bib|Alle fertigen Spickzettel auf einem Rad zum Drehen, nach Lernfeld und Thema|spickzettel bibliothek library fertige cheat sheets cram sheets rad drehen sammlung
Präsentieren|gateway/#praesentieren|Mini-Präsentation vorbereiten, mit Redemitteln|presentation vortrag redemittel präsentation
Gespräche|gateway/#gespraeche|Zufallsfragen, Pro & Contra, Rollenspiele und Fachbegriffe zum Sprechen, mit Glücksrad und Uhr|conversation questions gesprächsfragen zufallsfrage random question speaking sprechen diskussion discussion debate pro contra opinion meinung rollenspiel role play would you rather taboo tabu glücksrad wheel namen auslosen gruppen groups timer kurzvortrag lernfeld smalltalk small talk icebreaker
Dialogtrainer|gateway/#dialoge|Gespräche aus dem IT-Alltag und zu allen Lernfeld- und IT-Recherche-Themen|fachgespräch lernfeld recherche dialog dialogue conversation gespräch telefonat telephone call helpdesk service desk support meeting kunde client customer incident report rollenspiel role play sprechen speaking höflich polite
E-Mail-Trainer|gateway/#email|Musterbriefe, Redemittel und Schreibübungen|email e-mail mail write writing schreiben brief letter
Alle Übungen|uebungen/|Übersicht über 16 Übungen mit Beispielen|exercises übungen übersicht overview practice üben
Hörtrainer|gateway/#hoertrainer|Support-Gespräche, Sprachnachrichten und Stand-ups mit Fragen|listening comprehension hören hörverstehen voicemail anrufbeantworter mailbox call telefon stand-up daily notizen
Praxislabor|gateway/#praxislabor|Übungs-Kommandozeile und Ticket-Desk|simulator lab cmd terminal kommandozeile command line ping ipconfig linux windows bash netsh tracert nslookup ticket helpdesk service desk troubleshooting fehlersuche
Terminal|gateway/#terminal|Linux, PowerShell und macOS: Grundbefehle in drei Übungs-Kommandozeilen|terminal emulator simulator shell bash zsh powershell cmdlet kommandozeile command line cli konsole console linux windows macos mac befehle commands grundbefehle ls cd pwd mkdir cp mv rm grep chmod sudo get-childitem set-location get-content
Prompts|gateway/#prompt-generator|Aus deiner Idee wird ein klarer Prompt|prompt-generator prompt ki ai chatgpt gemini claude duck.ai prompt helper
Recherche|gateway/#recherche|IT-Themen recherchieren, mit Quiz|research deep research
IT-Nachrichten|tech-news/|IT-Nachrichten auf Englisch lesen|news reading lesen zeitung gazette tech news
Live-Untertitel|live-captioner/|Englisch sprechen und live mitlesen|speaking sprechen aussprache untertitel mikrofon captions live-captioner
Originaltexte|gateway/#originale|Echte englische IT-Texte: Sicherheitsmeldungen, Befehle, Fehlermeldungen, Statuscodes, WCAG, OWASP, Lizenzen, mit Punkte-Quiz|original text cve kev cisa vulnerability schwachstelle security alert man page tldr befehl command error message fehlermeldung http status code 404 500 rfc 2119 must should may pep python release notes changelog versionshinweise postmortem incident report störungsbericht wcag barrierefreiheit accessibility owasp top 10 nist glossary lizenz license mit gpl apache datasheet datenblatt
Lesetrainer|gateway/#lesetrainer|Texte lesen, Wörter anklicken und sofort übersetzen, Wortliste speichern|lesen reading reader readlang übersetzen übersetzung translate translation wörterbuch dictionary vokabeln vocabulary wortliste google drive lesetraining leseverstehen
Schreibtrainer|gateway/#schreibtrainer|Tickets, E-Mails, Anleitungen und Fehlerberichte schreiben und verbessern|writing write schreiben text prüfen korrigieren grammatikprüfung rechtschreibprüfung grammar check spell checker languagetool deepl write ticket bug report fehlerbericht documentation dokumentation anleitung kunden-e-mail schreibübung
Vorleser|gateway/#vorleser|Erklärungen zu allen Lernfeld-Themen anhören, dazu eigene Texte, Dateien und Links|lernfeld erklärungen vorlesen vorleser hören hörtraining hörverstehen listening read aloud deutsch german text to speech tts audio aussprache text-vorleser
Clipkurse|clipkurse/|IT-Themen in kurzen Clips mit englischer Stimme, Untertiteln und Fragen|videokurs video kurs course clips lektionen short lessons roadmap teilnahmebestätigung zertifikat certificate
Kurse|kurse/|Fertige Kurse zum Durcharbeiten|courses lektionen
Grammatik|gateway/#grammar|Alle Grammatikthemen mit Übungen und Videos|grammar
Zeitentafel|gateway/#zeitentafel|Alle Zeitformen, Modalverben und If-Sätze auf einen Blick, Aktiv und Passiv|tenses zeiten übersicht tense chart overview modal verbs modalverben conditionals if-sätze passive passiv
Zeitformen|gateway/#tensetrainer|Spiel zu allen Zeitformen und zum Passiv|tenses zeiten zeitformen passive passiv tense trainer
Häufige Fehler|gateway/#fehler|Typische Fehler deutscher Sprecher, mit Quiz|common mistakes errors false friends falsche freunde
Partikelverben|gateway/#phrasal|Phrasal Verbs mit Karteikarten und Spiel|phrasal verbs
Redemittel|gateway/#phrasen|Phrasen zu jedem Lernfeld und Thema, für Telefon, Meetings und Support|phrases phrasen redewendungen redemittel wendungen kollokationen collocations sätze lernfeld telefon meeting phrase bank
Verbindungswörter|gateway/#linking|Linking Words mit Lückentext|linking words connectors konnektoren
Satzbau|gateway/#satzbau|Spiel mit Wörtern zum Ziehen|word order satzbau sentence building wortstellung sentence circuit
Wortlisten|gateway/#wortlisten|Die 100 bis 1.000 häufigsten Wörter für IT, Business, Alltag und jedes Lernfeld, dazu Abkürzungen, falsche Freunde und unregelmäßige Verben|wörter je lernfeld lernfeld wortliste word list wordlist wortliste most common words häufigste wörter nomen verben adjektive adverbien nouns verbs adjectives adverbs grundwortschatz kernwortschatz abkürzungen abbreviations acronyms false friends falsche freunde irregular verbs unregelmäßige verben business general top 100 250 500 1000
Vokabeltrainer|gateway/#lexicon|Fachbegriffe mit Quiz und Lückentext|vocabulary vokabeln wortschatz lexikon lexicon glossary fachbegriffe
Nachsprechen|gateway/#vocabviz|Fachbegriffe hören und nachsprechen|pronunciation aussprache hören listening vocab visualizer
Wortwolken|gateway/#techclouds|Zufallsbegriffe aus allen Lernfeldern|word cloud wortwolke tech term clouds
Tipptrainer|gateway/#tipptrainer|Fachbegriffe tippen, mit Erklärungen|typing tippen rechtschreibung spelling tastatur
Prompts|gateway/#prompts|Fertige KI-Prompts für jedes Thema|ki ai chatgpt claude gemini duck.ai
Vom Trainer|gateway/#trainerprompts|Prompts des Trainers|ki ai trainer-prompts
Minikurse|gateway/#tutorials|KI-Prompts zu IT-Themen|ki ai tutorials w3schools tutorial-prompts mini-course
Kali Linux|gateway/#kali|Sicherheitswerkzeuge auf Englisch verstehen und erklären, mit Quiz|kali linux tools werkzeuge security penetration test pentest ethical hacking sicherheitstest schwachstelle vulnerability nmap wireshark forensics forensik osint blue team red team bericht report
Linux|gateway/#linux|Familien, Distributionen und eine große Befehlsbibliothek, mit Quiz|linux distribution distro distributionen ubuntu debian fedora red hat rhel rocky alma suse opensuse arch alpine gentoo mint befehle commands command line kommandozeile shell bash terminal apt dnf zypper pacman apk emerge systemctl paketverwaltung package manager
RFC-Index|gateway/#rfc|Internetstandards verstehen und nachschlagen, mit Quiz|rfc request for comments ietf internet standard protokoll protocol specification must should may
Videospiele|gateway/#gaming|KI-Prompts zu Spielen|games ki ai gaming-prompts
Computergeschichte|gateway/#computergeschichte|KI-Prompts zu Pionieren, Rechnern und Hacker-Kultur|computer history geschichte computergeschichte-prompts
Quizshows|gateway/#quizzone|Alle Quizspiele|quiz game show quiz zone
Spielhalle|tech-arcade/|Lernspiele mit IT-Vokabeln|games spiele game zone tech arcade
Rangliste|tech-arcade/#rangliste|Die Besten der Woche in der Ehrenhalle|ranking leaderboard ehrenhalle punkte highscore wochensieger
IT-Karten|tech-term-cards/|Kartenspiel mit IT-Vokabeln für 2 bis 8 Personen|spiel game cards karten uno memory multiplayer online tech term cards
Stapelspeicher|tech-arcade/#stapel|Fallende Blöcke stapeln und IT-Begriffe lösen|spiel game tetris blocks blöcke abkürzungen acronyms
Jackpot-Automat|automat/|Multiple-Choice-Fragen beantworten, drehen und Bonuspunkte sammeln|spiel game slot machine spielautomat jackpot walzen quiz punkte bonus
IT-Labyrinth|tech-term-maze/|Labyrinth-Spiel mit IT-Vokabeln|pac-man spiel game labyrinth tech term maze
IT-Basketball|tech-term-hoops/|Basketball mit IT-Vokabeln|spiel game basketball tech term hoops
Unterhaltung|gateway/#unterhaltung|Übersicht: Kino, Musikecke, Quizshows, Spielhalle, Spiele und Treffpunkte|edutainment popcorn spaß fun freizeit pause übersicht overview entertainment spiele games filme musik
Musikecke|gateway/#chillzone|Musik zum Lernen und Entspannen|music musik lofi pause youtube bildschirmschoner chill zone
Kino|gateway/#edutainment|Tech-Dokus, Netflix-Tipps und YouTube-Kanäle|film movie documentary doku edutainment cinema youtube channels kanäle animation animated videos erklärvideos
Virtlantis|gateway/#virtual-world|Gemeinschaft zum Sprachenlernen in einer virtuellen Welt|virtual world
Reiseziele|gateway/#reiseziele|Reisebüro: Orte in der virtuellen Welt, nach Katalogen sortiert|virtlantis virtual world destinations travel reisebüro reisen teleport ziele orte places
Discord|gateway/#discord|Chat, Sprachkanäle und Gesprächsstarter|chat voice community
Gruppennachricht|gateway/#nachricht|Der Gruppe über Discord, MS Teams, Virtlantis oder WhatsApp schreiben|ms teams microsoft teams whatsapp group message nachricht senden discord virtlantis gruppe chat announcement
Impressum|gateway/#impressum|Angaben zum Betreiber|
Blog|blog/|Kurze Texte zum Lesen: Lernfelder, Sprache, Anleitungen, Neues|blog beiträge artikel posts lesen reading news neuigkeiten texte
Blog-Bibliothek|blog/bibliothek/|Alle Blogbeiträge als kleine Symbole auf einen Blick, der neueste im Rampenlicht|blog bibliothek library alle beiträge übersicht symbole icons archiv neueste
Beitrag erstellen|blog/neu/|Blogbeitrag zu einem Thema sofort selbst erstellen, mit Bild und Quiz|blog generator beitrag erstellen eigener post selbst schreiben artikel
Meilensteine|meilensteine/|Abgeschlossene und offene Quiz und Tests auf einen Blick|meilensteine milestones erfolge abgeschlossen offen fortschritt stand geschafft erledigt quiz tests übersicht
Quizze|quiz/|Multiple-Choice-Quiz zu jedem Thema sofort selbst erstellen und Punkte sammeln|quiz generator quizgenerator multiple choice fragen punkte lernfeld recherche grammatik erstellen selbst test quiz
Datenschutz|gateway/#datenschutz|Datenschutzerklärung|privacy dsgvo"""
main = read("gateway/index.html")
def const(n): return json.JSONDecoder().raw_decode(re.search(r"^const %s = (.*)$" % n, main, re.M).group(1))[0]
M = const("META")["titles"]; I = []
# Eintrag: [Gruppe, Titel, Zusatz, Adresse, weitere Suchwörter, Suchfeld der Zielseite, Text für das Suchfeld, Code des Punkte-Quiz (quiz/#…)]
def add(g, t, sub, url, kw="", box="", fill="", quiz=""):
    x = [g, t, sub, url, kw, box, fill, quiz]
    while x and x[-1] == "": x.pop()
    I.append(x)
for l in PAGES.splitlines(): t, u, d, k = l.split("|"); add("s", t, d, u, k)
for s, t, h, d in re.findall(r'^\s*\{(?:s:"\w+",)?q:"([\w-]+)",t:"([^"]+)",h:"(#qs-\w+|#jeopardy)"(?:,go:"\w+")?,d:"([^"]+)"', read("gateway/gameshelf.js"), re.M): add("g", t.replace("\\u00AD",""), d, "gateway/"+h, "quiz")
for f in sorted(glob.glob(str(ROOT/"tech-arcade/g-*.js"))):
    for i, n, _, d in re.findall(r"""\{id:'([\w-]+)',[^{}\n]{0,60}?\bn:['"]([^'"\n]{2,40})['"],cat:'[^\n]{0,1500}?\bd:(['"])([^\n]{5,160}?)\3""", open(f, encoding="utf-8").read()): add("g", n, d, "tech-arcade/#"+i, "spiel game")
sys.argv, keep = [sys.argv[0], "--check"], sys.argv
with contextlib.redirect_stdout(io.StringIO()):
    try: runpy.run_path(str(ROOT/"tools/build_topics.py"), run_name="suche")
    except SystemExit: pass
sys.argv = keep
URL = {}
for f in (ROOT/"thema").glob("*/*/index.html"):
    s = f.read_text(encoding="utf-8"); m = re.search(r'<p class="kick">(\S+) · (\w+) (\d+)</p>', s); URL[(m[1], {"Kernthema":"core","Zusatzthema":"extra","Computergeschichte":"history"}[m[2]], int(m[3]))] = str(f.parent.relative_to(ROOT))+"/"
sys.path.insert(0, str(ROOT/"tools")); sys.dont_write_bytecode = True; import blog_pages
for b, d in blog_pages.posts():
    if d.get("status") == "published": add("s", d["title"], "Blog · "+blog_pages.CATS[d["category"]]+(" · "+d["lf"] if d.get("lf") else ""), f"blog/{b}/", "blog beitrag "+" ".join(d.get("tags") or []))
import clip_pages
for b, d in clip_pages.courses():
    if d.get("status") == "published":
        add("s", d["title"], "Clipkurs"+(" · "+d["lf"] if d.get("lf") else ""), f"clipkurse/{b}/", "clipkurs kurs course "+d["title_de"])
        for k in d["chapters"]:
            for l in k["lessons"]: add("s", l["t"], "Clip · "+d["title"], f"clipkurse/{b}/#{l['id']}", "clip lektion "+l["de"])
for f in sorted((ROOT/"thema").glob("*/index.html")):
    m = re.search(r"<title>([^:<|]+): ([^|<]+?) \|", f.read_text(encoding="utf-8")); add("s", html.unescape(m[1]+": "+m[2]), "Alle Themen dieses Bereichs", f"thema/{f.parent.name}/", "lernfeld themen")
for t in load("gateway/topics.json"): add("t", t["t"], f"{t['lf']} · {M[t['lf']]}", URL[(t["lf"], t["s"], t["n"])], f"{t['lf']}|{t['s']}|{t['n']}", quiz=f"t-{t['lf'].lower()}-{t['s'][0]}{t['n']}")
U = json.JSONDecoder().raw_decode(re.search(r"^\s*var U=(\[.*)$", read("gateway/p-grammar.js"), re.M).group(1))[0]
for u in U: add("r", u[1], f"Grammatik, Unit {u[0]}", "gateway/#grammar", "grammar grammatik", "gq", u[1])
for p in load("gateway/phrasal.json"): add("p", p[0], p[1], "gateway/#phrasal", "phrasal verb", "pvQ", p[0])
for s in load("gateway/phrases.json"):
    for g in s["g"]:
        for p in g["p"]: add("p", p[0], p[1], "gateway/#phrasen", s["t"]+" "+s["e"], "pbQ", p[0])
for c in load("gateway/linking.json"):
    for i in c["i"]: add("p", i[0], i[1], "gateway/#linking", "linking word verbindungswort", "lwQ", i[0])
for s in load("gateway/fehler.json")["sections"]:
    for i in s["items"]: add("f", i["head"], re.sub(r"<[^>]+>","",i.get("why",""))[:110], "gateway/#fehler", "fehler mistake "+s["title"], "fhQ", i["head"])
for m in load("gateway/email-models.json"): add("e", m["t"], m["td"] + " · " + m["c"] + " · " + m["l"], "gateway/#email", "email e-mail brief letter " + m["s"], "emQ", m["t"])
for f, b, h, n in (("tutorial-prompts","tuQ","tutorials","Minikurs"),("computer-history-prompts","chQ","computergeschichte","Computergeschichte"),("gaming-prompts","gmQ","gaming","Videospiele")):
    for p in load(f"gateway/{f}.json"): add("k", p["t"], f"{n} · {p['c']}", "gateway/#"+h, "prompt", b, p["t"])
for i, t in enumerate(load("gateway/rfc-themen.json")["t"]): add("k", t["t"], "RFC-Index · "+t["c"], f"gateway/#rfc?t={i}", "rfc "+" ".join(str(k[0]) for k in t["k"]))
for i, t in enumerate(load("gateway/kali-themen.json")["t"]): add("k", t["t"], "Kali Linux · "+t["c"], f"gateway/#kali?t={i}", "kali linux "+" ".join(w[0] for w in t["w"]))
_lx = load("gateway/linux-daten.json")
for i, t in enumerate(_lx["t"]): add("k", t["t"], "Linux · "+t["c"], f"gateway/#linux?t={i}", "linux distro befehle commands")
for d in _lx["d"]: add("k", d["n"], "Linux-Distribution · "+d["z"], "gateway/#linux?distros="+d["n"].replace(" ", "%20"), "linux distro distribution "+d["b"]) if d["n"] != "Kali Linux" else None
for r in load("gateway/research-topics.json"): add("k", r[0], "Recherche-Thema", "gateway/#recherche", "research", "rtQ", r[0])
for c in load("gateway/lerntools.json")["tools"]:
    for l in c["links"]: add("w", l[0], c["name"], l[1], l[2] if len(l) > 2 else "")
K = json.loads(re.sub(r",\s*\]$", "]", re.search(r"var KAN=(\[.*?\n  \]);", read("gateway/p-edutainment.js"), re.S).group(1)))
for k in K: add("w", k[2], "YouTube-Kanal · "+k[3], f"https://www.youtube.com/@{k[1]}/videos", "youtube kanal channel animation video")
bad = [x for x in I if len(x[1]) > 220 or "\n" in x[1]]
assert not bad, bad[:2]
# Suchmenü. Jeder Begriff muss etwas finden: am Wortanfang in einem Titel, einer Beschreibung, den Suchwörtern oder einem Fachbegriff (so sucht auch suche.js).
def norm(s): return re.sub(r"[^a-z0-9+#]+", " ", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not "\u0300" <= c <= "\u036f").replace("ß", "ss")).strip()
def hits(w, t): return all(" "+x in t for x in norm(w).split())
def words(f):
    for l in read(f).splitlines():
        if l.startswith("##"): yield [x.strip() for x in l[2:].split("|")]
        elif not l.startswith("#"):
            for w in l.split(","):
                if w.strip(): yield w.strip()
AZ = [w for w in words("tools/search_topics.txt") if isinstance(w, str)]
TN = [(x, " "+norm(x[1])+" ") for x in I if x[0] == "t"]
ALL = [" "+norm(" ".join(str(v) for v in x[:3])+" "+(x[4] if len(x) > 4 and x[0] != "t" else ""))+" " for x in I]
ALL += [" "+norm(t[0]+" "+t[1]+" "+c["c"])+" " for l in load("gateway/lexicon.json")["lfs"] for c in l["cats"] for t in c["t"]]
def found(w): return any(hits(w, t) for t in ALL)
dup = sorted({w for w in AZ if AZ.count(w) > 1}); none = [w for w in AZ if not found(w)]
assert not dup and not none, f"search_topics.txt: doppelt {dup}, ohne Treffer im Gateway {none}"
AZ.sort(key=lambda w: (norm(w), w))
# Bereiche des Suchmenüs in der Reihenfolge der Anzeige: [Kennung, kurzer Name für die Sprungleiste, Überschrift, feste Begriffe, Gruppe, Adresse].
# Feste Begriffe stehen zuerst; mit Gruppe und Adresse hängt suche.js alle Titel dieser Einträge alphabetisch an. "az" = Begriffe A–Z.
OWN, cur = {}, None
for w in words("tools/search_menu.txt"):
    if isinstance(w, list): cur = OWN.setdefault(w[0], [])
    else: cur.append(w)
LFN = [x[1].replace(": ", " ", 1) for x in I if x[0] == "s" and x[3].startswith("thema/")]; LFN.sort(key=lambda t: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", ("0" if t.startswith("LF") and t[2] != "-" else "1")+t.split()[0])])
MENU = [["seiten", "Seiten", "Seiten & Werkzeuge", sorted({l.split("|")[0] for l in PAGES.splitlines()}, key=norm)],
 ["lf", "Lernfelder", "Lernfelder & Module", LFN],
 ["exam", "Prüfung", "Prüfung, Ausbildung & Beruf", OWN.pop("exam")],
 ["az"],
 ["gram", "Grammatik", "Grammatik: das Wichtigste", OWN.pop("gram")],
 ["units", "Grammatik-Units", "Grammatik: alle Units", [], "r", "gateway/#grammar"],
 ["lernen", "Lernen", "Englisch lernen & üben", OWN.pop("lernen")],
 ["rede", "Redemittel", "Redemittel nach Situation", [s["t"] for s in load("gateway/phrases.json")]],
 ["link", "Verbindungswörter", "Verbindungswörter", [], "p", "gateway/#linking"],
 ["pv", "Partikelverben", "Partikelverben (Phrasal Verbs)", [], "p", "gateway/#phrasal"],
 ["fehler", "Fehler", "Häufige Fehler", [s["title"] for s in load("gateway/fehler.json")["sections"]]],
 ["mail", "E-Mails", "E-Mails & Geschäftsbriefe", sorted({m["c"] for m in load("gateway/email-models.json")}, key=norm), "e", "gateway/#email"],
 ["spiele", "Spiele", "Spiele & Quizshows", [], "g", ""],
 ["kurs", "Minikurse", "Minikurse (KI-Prompts zu IT-Themen)", [], "k", "gateway/#tutorials"],
 ["recherche", "Recherche", "Recherche-Themen", [], "k", "gateway/#recherche"],
 ["historie", "Geschichte", "Computergeschichte", [], "k", "gateway/#computergeschichte"],
 ["games", "Videospiele", "Videospiele", [], "k", "gateway/#gaming"],
 ["links", "Links", "Lernhilfen: Links nach Bereich", sorted((c["name"] for c in load("gateway/lerntools.json")["tools"]), key=norm)]]
assert not OWN, f"search_menu.txt: unbekannter Bereich {list(OWN)}"
for m in MENU:
    if len(m) > 3:
        dup = sorted({w for w in m[3] if m[3].count(w) > 1}); none = [w for w in m[3] if not found(w)]
        assert not dup and not none, f"Suchmenü {m[0]}: doppelt {dup}, ohne Treffer im Gateway {none}"
if "--topics" in sys.argv:
    for x, t in TN:
        if not any(hits(w, t) for w in AZ): print(x[4], x[1])
    print(len(AZ), "Begriffe A–Z,", sum(len(m[3]) for m in MENU if len(m) > 3), "feste Begriffe in", len(MENU)-1, "Bereichen"); sys.exit()
new = '{"a":'+json.dumps(AZ, ensure_ascii=False, separators=(",", ":"))+',\n"m":'+json.dumps(MENU, ensure_ascii=False, separators=(",", ":"))+',\n"i":[\n'+",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in I)+"\n]}\n"
f = ROOT/"suche.json"; old = f.read_text(encoding="utf-8") if f.exists() else ""
import collections; print(len(I), "Einträge", dict(collections.Counter(x[0] for x in I)), "veraltet" if old != new else "aktuell")
if "--check" in sys.argv:
    if old != new: print("Bitte 'python3 tools/build_search.py' ausführen"); sys.exit(1)
elif old != new: f.write_text(new, encoding="utf-8")
