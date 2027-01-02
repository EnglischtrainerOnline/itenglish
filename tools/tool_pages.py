"""Eigene Seiten für die wichtigsten Übungen (uebungen/<name>/), damit man sie über Google findet.
Wird von tools/build_topics.py aufgerufen. Jede Seite zeigt echte Beispiele aus den Daten des Werkzeugs, nicht nur einen Link.
Neue Seite: Eintrag in TOOLS und eine Funktion, die den Inhalt baut."""
import html, json, re
e = lambda s: html.escape(str(s), quote=True)
strip = lambda s: re.sub(r"<[^>]+>", "", str(s))
nl = lambda s: e(s).replace("\n", "<br>")
def sec(h, b, hint=""): return f'<section><h2 class="sec">{e(h)}</h2>'+(f'<p class="hint">{e(hint)}</p>' if hint else "")+b+'</section>\n'
def voc(l): return '<dl class="voc">'+"".join(f'<div><dt lang="en">{e(a)}</dt><dd>{e(d)}</dd></div>' for a, d in l)+'</dl>'
def ul(l, lang=""): return f'<ul{" lang=en" if lang else ""}>'+"".join(f"<li>{e(x)}</li>" for x in l)+'</ul>'
def steps(l): return sec("So funktioniert es", '<ol>'+"".join(f"<li>{e(x)}</li>" for x in l)+'</ol>')
def quiz(qs, hint=""):
    """qs = [(Frage, [Antworten], Nummer der richtigen, Erklärung)]"""
    b = '<ol class="qs">'
    for q, o, a, x in qs:
        b += f'<li><p class="q" lang="en">{nl(q)}</p><ul class="op" lang="en">'+"".join(f'<li><b>{"ABCDEF"[i]}</b> {e(v)}</li>' for i, v in enumerate(o))+f'</ul><details><summary>Lösung zeigen</summary><p lang="en"><b>{"ABCDEF"[a]}</b> {e(o[a])}'+(f'<br><span>{e(x)}</span>' if x else "")+'</p></details></li>'
    return b+'</ol>'
def table(head, rows, en=()):
    return '<div class="tw"><table><thead><tr>'+"".join(f'<th scope="col">{e(h)}</th>' for h in head)+'</tr></thead><tbody>'+"".join("<tr>"+"".join(f'<td{" lang=en" if i in en else ""}>{nl(c)}</td>' for i, c in enumerate(r))+"</tr>" for r in rows)+'</tbody></table></div>'
def rot(l, r):
    """[richtig, falsch, falsch, falsch] -> richtige Antwort an Stelle r"""
    o = l[1:]; o.insert(r, l[0]); return o, r

def build(load, read):
    H, X, C = load("gateway/hoeren.json")["list"], load("gateway/praxis.json"), load("gateway/faelle/index.json")["list"]
    n = lambda x: f"{x:,}".replace(",", ".")
    T = []
    # Punkte (31.12.2026): diese sieben Werkzeuge hatten keine; jetzt sammelt man auch dort Punkte für Rangliste und Meilensteine. Text je Seite, erscheint als eigener Abschnitt.
    PTS = {"grammatik": "Zu jeder Unit gibt es das „Punkte-Quiz“: Du wählst die richtige Form oder den richtigen Satz. Jede richtige Antwort bringt 10 Punkte, ab drei richtigen in Folge gibt es einen Serienbonus.",
        "redemittel": "Zu jedem Thema gibt es ein Quiz: Du siehst den deutschen Satz und wählst die passende englische Phrase. Jede richtige Antwort bringt 10 Punkte.",
        "e-mail-trainer": "Im Reiter „Üben“ sammelst du Punkte: 10 für jede richtige Lücke und Wendung, 30 für eine E-Mail, die du beim ersten Versuch in die richtige Reihenfolge bringst.",
        "zeitentafel": "Im Quiz „Zeitform erkennen“ siehst du einen Satz aus der Tafel und wählst die richtige Zeitform. Jede richtige Antwort bringt 10 Punkte.",
        "fallpruefung": "Rechen- und Auswahlaufgaben prüft das Werkzeug selbst: Für jedes richtige Feld bekommst du beim Abgeben 10 Punkte. Textaufgaben bewertest du selbst, sie geben keine Punkte.",
        "muendliche-pruefung": "Im Redemittel-Quiz wählst du zu einem deutschen Satz die englische Wendung für Fachgespräch und Präsentation. Jede richtige Antwort bringt 10 Punkte. Deine gesprochenen Antworten bewertest du selbst, sie geben keine Punkte.",
        "prompt-generator": "Im Quiz unter dem Generator siehst du eine Zeile aus einem englischen Prompt und entscheidest, welcher Baustein das ist: Rolle, Aufgabe, Zielgruppe, Format und mehr. Jede richtige Antwort bringt 10 Punkte."}
    def add(slug, name, route, title, desc, sub, body, see):
        if slug in PTS: body += sec("Punkte sammeln", f"<p>{e(PTS[slug])} Jede Aufgabe zählt nur einmal. Die Punkte gelten für die Rangliste und für deine Meilensteine.</p>")
        T.append(dict(slug=slug, name=name, route=route, title=title, desc=desc, sub=sub, body=body, see=see))

    # ---------- Hörtrainer ----------
    v = next(x for x in H if x["id"] == "v1")
    k = {t: sum(x["k"] == t for x in H) for t in ("call", "voicemail", "standup")}; assert sum(k.values()) == len(H), k
    add("hoertrainer", "Hörtrainer", "hoertrainer", "Hörverstehen IT-Englisch üben: Support-Anrufe und Voicemails",
        f"Englisches Hörverstehen für IT-Berufe: {len(H)} kurze Support-Gespräche, Sprachnachrichten und Stand-ups mit Fragen, Notizzettel und Text zum Mitlesen.",
        "Kurze Gespräche und Nachrichten aus dem IT-Alltag verstehen, von A1 bis C2",
        sec("Was du hier übst", f"<p>Am Telefon gibt es keine Untertitel. Im Hörtrainer übst du mit {len(H)} kurzen Aufnahmen: {k['call']} Support-Gespräche, {k['voicemail']} Sprachnachrichten und {k['standup']} Stand-ups. Du hörst zu, notierst die wichtigen Angaben und beantwortest Fragen dazu.</p>")
        + steps(["Wähle eine Aufnahme nach Art oder Niveau.", "Hör zu und fülle den Notizzettel aus, zum Beispiel Name, Uhrzeit oder Telefonnummer.", "Beantworte die Fragen und lies danach den ganzen Text mit."])
        + sec("Beispiel: eine Sprachnachricht (A2)", '<details><summary>Text lesen</summary><p lang="en">'+" ".join(e(l[1]) for l in v["l"])+'</p></details>'+quiz([(q[0], *rot(q[1:], i % 4), "") for i, q in enumerate(v["q"])]), v["d"]+" Im Hörtrainer hörst du die Nachricht zuerst und liest sie erst am Ende.")
        + sec("Nützliche Ausdrücke aus den Aufnahmen", voc(list(dict.fromkeys(tuple(p) for x in H for p in x["x"]))[:16]))
        + sec("Alle Aufnahmen", table(["Titel", "Niveau", "Lernfeld", "Darum geht es"], [(x["t"], x["lv"], x["lf"], x["d"]) for x in H], (0,))),
        ["dialogtrainer", "redemittel", "praxislabor"])

    # ---------- Praxislabor ----------
    cmds = [("ipconfig /all", "zeigt alle Netzwerkeinstellungen eines Windows-Computers"), ("ping", "prüft, ob ein anderes Gerät antwortet"), ("nslookup", "fragt einen DNS-Server nach der IP-Adresse zu einem Namen"), ("systemctl", "zeigt, startet und stoppt Dienste unter Linux"), ("grep", "sucht Text in Dateien, zum Beispiel Fehler in einer Logdatei"), ("df", "zeigt den freien Speicherplatz unter Linux"), ("ls", "listet Dateien und Rechte auf"), ("chmod", "ändert die Zugriffsrechte einer Datei")]
    allr = json.dumps(X["term"])
    assert all(c.split()[0] in allr for c, _ in cmds), [c for c, _ in cmds if c.split()[0] not in allr]
    t = X["desk"][0]
    add("praxislabor", "Praxislabor", "praxislabor", "IT-Fehlersuche üben: Kommandozeile und Helpdesk-Tickets auf Englisch",
        f"IT-Troubleshooting im Browser: {len(X['term'])} Aufgaben mit Übungs-Kommandozeile für Windows und Linux, {len(X['desk'])} Helpdesk-Tickets und Erklärungen auf Englisch.",
        "Fehler finden, Tickets bearbeiten und die Lösung auf Englisch erklären",
        sec("Was du hier übst", "<p>Im Praxislabor handelst du zuerst und erklärst danach. Du findest Fehler mit echten Befehlen in einer nachgebauten Kommandozeile oder arbeitest am Ticket-Desk. Kaputt machen kannst du nichts.</p>")
        + sec("Aufgaben mit der Kommandozeile", table(["Aufgabe", "System", "Niveau", "Situation"], [(x["t"], "Windows" if x["os"] == "win" else "Linux", x["lv"], x["d"]) for x in X["term"]], (0,)))
        + sec("Wichtige Befehle kurz erklärt", voc(cmds))
        + sec("Beispiel: ein Ticket (A2)", f'<p lang="en"><b>{e(t["f"])}:</b> {e(t["m"])}</p>'+quiz([("Which question helps you to solve the problem?", [t["a"][1][0], t["a"][0], t["a"][2][0]], 1, ""), (t["c"][0], [t["c"][1], t["c"][2][0], t["c"][3][0]], 0, "")])+f'<p>Und so könnte deine Antwort klingen:</p><details><summary>Musterantwort lesen</summary><p lang="en">{nl(t["s"][2])}</p></details>'),
        ["hoertrainer", "dialogtrainer", "e-mail-trainer"])

    # ---------- Prüfungstrainer ----------
    P = load("gateway/exam-pool.json")["sets"]; nq = sum(len(t["q"]) for f in LFQ(load, read) for t in f["topics"])
    s0 = next(s for s in P if s["id"] == "AP1-SIM"); pick = [q for q in s0["q"] if len(q["o"]) == 4 and q.get("e")][::7][:6]
    add("pruefungstrainer", "Prüfungstrainer", "pruefung", "IHK-Prüfung Fachinformatiker üben: Fragen zu AP1, AP2 und WiSo",
        f"Prüfungstraining für Fachinformatiker/innen: über {n(nq//1000*1000)} eigene Übungsfragen im IHK-Stil auf Englisch, Prüfungssimulation mit Zeitlimit und Note.",
        "Prüfung simulieren, Lernfelder trainieren und Fehler wiederholen",
        sec("Was du hier übst", f"<p>Der Prüfungstrainer verbindet Fachwissen und IT-Englisch. Du übst mit über {n(nq//1000*1000)} Multiple-Choice-Fragen, sortiert nach Lernfeldern. Die Fragen sind selbst erstellt und keine offiziellen IHK-Prüfungsfragen.</p>")
        + steps(["Prüfung simulieren: mit Zeitlimit und Note am Ende.", "Lernfelder trainieren: Du siehst nach jeder Frage sofort die Lösung.", "Fehler wiederholen: Schwierige Fragen kommen nach 3, 7 und 21 Tagen zurück, bis sie sitzen."])
        + sec("Sechs Beispielfragen", quiz([(q["q"], q["o"], q["a"], q.get("e", "")) for q in pick]), "Wähle eine Antwort und sammle Punkte.")
        + sec("Mehr als Multiple Choice", "<p>Zum Prüfungstrainer gehören auch ganze Fälle mit offenen Aufgaben und ein Training für die mündliche Prüfung.</p>"),
        ["fallpruefung", "muendliche-pruefung", "praxislabor"])

    # ---------- Englischtexte ----------
    ET = load("gateway/englischtexte.json")["list"]; t = ET[2]
    add("englischtexte", "Englischtexte", "pruefung?tab=englischtexte", "Englischer Text in der IHK-Prüfung: Übungen für Fachinformatiker",
        f"{len(ET)} kurze englische Fachtexte mit deutschen Fragen, Punkten, Musterlösung und Wortschatz. Zum Üben für AP1 und AP2 der IT-Berufe.",
        "Englische Fachtexte lesen und auf Deutsch beantworten, wie in der Prüfung",
        sec("Was du hier übst", "<p>In vielen schriftlichen Prüfungen der IT-Berufe steht ein kurzer englischer Text, zum Beispiel aus einer Anleitung. Die Fragen sind auf Deutsch, und du antwortest auf Deutsch. Die Texte hier sind selbst geschrieben und keine offiziellen IHK-Aufgaben.</p>")
        + steps(["Text lesen und die Fragen in eigenen Worten beantworten.", "Antworten mit der Musterlösung vergleichen und Punkte vergeben. Die passenden Textstellen sind markiert.", "Wortschatz ansehen. Schwierige Texte kommen am nächsten Tag noch einmal dran."])
        + sec("Beispiel: "+t["title"]+" ("+t["exam"]+")", f'<p>{e(t["scene"])}</p>'+"".join(f'<p lang="en">{e(p)}</p>' for p in t["text"])+'<ol class="qs">'+"".join(f'<li><p class="q">{e(q["q"])} ({q["p"]} Punkte)</p><details><summary>Lösung zeigen</summary><p>{nl(q["sol"][1])}</p></details></li>' for q in t["q"])+'</ol>')
        + sec("Wortschatz aus diesem Text", voc(t["terms"]))
        + sec("Alle Texte", table(["Text", "Prüfung", "Thema", "Punkte"], [(x["title"], x["exam"], x["topic"], x["p"]) for x in ET], (0,))),
        ["pruefungstrainer", "fallpruefung", "it-vokabeln"])

    # ---------- Fallprüfung ----------
    w = load("gateway/faelle/"+next((c.get("file") or c["id"]) for c in C if c["id"] == "wiso-start")+".json"); it = next(i for t in w["tasks"] for i in t["items"] if i["type"] == "text")
    add("fallpruefung", "Fallprüfung", "pruefung?tab=fall", "IHK-Übungsaufgaben mit Lösungen: ganze Fälle für AP1, AP2 und WiSo",
        f"{len(C)} Übungsfälle für AP1, AP2 und WiSo mit offenen Aufgaben, Musterlösung und Punkteplan. Auf Englisch, deutsche Fassung zum Einblenden.",
        "Offene Aufgaben wie in der Prüfung, mit Musterlösung und Punkten",
        sec("Was du hier übst", "<p>In der Abschlussprüfung schreibst du eigene Antworten. Genau das übst du hier: Jeder Fall erzählt eine Situation aus einem Betrieb und stellt vier große Aufgaben. Danach vergleichst du deine Antworten mit der Musterlösung und gibst dir Punkte. Die Fälle sind selbst erstellt und keine offiziellen IHK-Aufgaben.</p>")
        + sec("Alle Fälle", table(["Fall", "Auf Deutsch", "Prüfung"], [(c["name"][0], c["name"][1], c["profile"]) for c in C], (0,)))
        + sec("Das kommt in den Fällen vor", '<ul class="lfl2">'+"".join(f"<li><b>{e(c['name'][1])}</b>: {e(' · '.join(t[1] for t in c['tasks']))}</li>" for c in C)+'</ul>')
        + sec("Eine Beispielaufgabe (WiSo)", f'<p lang="en">{e(it["q"][0])}</p><p>{e(it["q"][1])}</p><p>Dafür gibt es Punkte:</p>'+ul([f'{r["t"][1]} ({r["p"]} Punkte)' for r in it["rub"]])+f'<details><summary>Musterlösung zeigen</summary><p lang="en">{nl(it["sol"][0])}</p><p>{nl(it["sol"][1])}</p></details>')
        + steps(["Ganzen Fall ohne Zeitlimit bearbeiten oder eine Aufgabe einzeln mit Tipps üben.", "Antworten mit Musterlösung und Punkteplan vergleichen.", "Note und Punkte pro Aufgabe ansehen."]),
        ["pruefungstrainer", "muendliche-pruefung", "e-mail-trainer"])

    # ---------- Mündliche Prüfung ----------
    F = [load(f"gateway/fachgespraech/{x}.json") for x in ("fisi-hotel", "fiae-urlaub", "eigenes")]
    own = F[2]["q"]
    add("muendliche-pruefung", "Mündliche Prüfung", "pruefung?tab=muendlich", "Fachgespräch und Projektpräsentation üben: Fragen und Antworten",
        "Mündliche Prüfung für Fachinformatiker/innen üben: typische Fragen im Fachgespräch mit Stichpunkten und Musterantworten auf Englisch und Deutsch.",
        "Typische Fragen im Fachgespräch, mit Stichpunkten und Musterantworten",
        sec("Was du hier übst", "<p>Du bereitest deine Projektpräsentation vor und beantwortest danach Fragen wie im Fachgespräch. Du sprichst laut, kannst dich aufnehmen und prüfst selbst, welche Punkte du genannt hast. Aufnahmen werden nicht gespeichert.</p>")
        + sec("Fragen zu deinem eigenen Projekt", "".join(f'<details class="fq"><summary><span lang="en">{e(q["q"][0])}</span></summary><p>{e(q["q"][1])}</p><p><b>Stichpunkte:</b> {e(", ".join(x[1] for x in q["k"]))}</p><p lang="en">{nl(q["a"][0])}</p></details>' for q in own), "Diese Fragen passen zu fast jedem Projekt. Öffne eine Frage, um Stichpunkte und eine Vorlage für die Antwort zu sehen.")
        + sec("Beispielprojekte zum Üben", "".join(f'<p><b lang="en">{e(f["name"][0])}</b> ({e(f["profile"])}): {e(f["name"][1])}</p>'+ul([q["q"][1] for q in f["q"][:6]]) for f in F[:2]), "Noch kein eigenes Projekt? Übe mit einem fertigen Beispiel. Hier sind je sechs der Fragen dazu."),
        ["pruefungstrainer", "fallpruefung", "redemittel"])

    # ---------- Dialogtrainer ----------
    D = load("gateway/dialoge.json")["list"]
    add("dialogtrainer", "Dialogtrainer", "dialoge", "Englische Dialoge für IT-Support und Helpdesk zum Üben",
        f"Gespräche auf Englisch üben: {len(D)} interaktive Geschichten aus dem IT-Alltag und Fachgespräche zu allen Lernfeldern. Du entscheidest, was du sagst.",
        "Telefonate, Support-Fälle und Meetings Schritt für Schritt üben",
        sec("Was du hier übst", "<p>In jedem Dialog hast du eine Rolle und ein Ziel. Du wählst, was du sagst, und dein Gegenüber reagiert darauf. Höfliche Fragen und klare Erklärungen bringen dich weiter, unhöfliche Antworten machen es schwerer.</p>")
        + "".join(sec(f'{d["title"]} ({d["level"]})', f'<p><b>{e(d["de"])}.</b> {e(d["role"])} {e(d["goal"])}</p>'+voc(d["p"])) for d in D)
        + sec("Dialoge zu deinem Lernfeld", "<p>Neben den Geschichten gibt es Fachgespräche zu jedem Thema aus dem Themenpool und zu den Themen der IT-Recherche.</p>"),
        ["hoertrainer", "redemittel", "praxislabor"])

    # ---------- Einstufungstest ----------
    L = load("gateway/placement.json"); LV = "A1 A2 B1 B2 C1 C2".split()
    ex = [q for l in LV for q in [x for x in L if x["l"] == l][3:5]]
    add("einstufungstest", "Einstufungstest", "einstufung", "Englisch-Einstufungstest für IT-Berufe: kostenlos, A1 bis C2",
        f"Kostenloser Englisch-Einstufungstest mit IT-Wortschatz: {len(L)} Fragen von A1 bis C2, ohne Anmeldung, mit Ergebnis und Tipps, was du als Nächstes üben kannst.",
        f"{len(L)} Fragen mit IT-Wortschatz, Ergebnis ohne Anmeldung",
        sec("Was der Test zeigt", "<p>Die Fragen werden Schritt für Schritt schwerer. Am Ende siehst du dein ungefähres Niveau, welche Grammatik noch fehlt und welche Übungen jetzt zu dir passen. Das Ergebnis ist eine Orientierung und kein offizielles Zertifikat.</p>")
        + sec("Die Niveaus kurz erklärt", table(["Niveau", "Das kannst du ungefähr"], [("A1", "einfache Wörter und kurze Sätze zu deinem Arbeitsplatz verstehen"), ("A2", "einfache Fragen im Support stellen und beantworten"), ("B1", "ein Problem beschreiben und eine Lösung erklären"), ("B2", "technische Themen im Detail besprechen und deine Meinung begründen"), ("C1", "flüssig und genau über schwierige Fachthemen sprechen"), ("C2", "fast alles mühelos verstehen und sehr genau ausdrücken")]))
        + sec("Zwölf Beispielfragen", quiz([(q["q"], q["o"], q["a"], f'{q["l"]} · {q["e"]}') for q in ex]), "Zwei Fragen pro Niveau, von A1 bis C2."),
        ["grammatik", "vokabeltrainer", "haeufige-fehler"])

    # ---------- Vokabeltrainer ----------
    X2 = load("gateway/lexicon.json")["lfs"]; nt = sum(len(c["t"]) for l in X2 for c in l["cats"])
    def some(l, m=8):
        P = [p for c in l["cats"] for p in c["t"] if " " in p[0] and len(p[0]) < 34 and len(p[1]) < 44 and p[0].lower() != p[1].lower()]; return [tuple(p[:2]) for p in P[::max(1, len(P)//m)][:m]]
    add("it-vokabeln", "Vokabeltrainer", "lexicon", "IT-Vokabeln Englisch–Deutsch: Fachbegriffe nach Lernfeldern",
        f"Über {n(nt//1000*1000)} IT-Fachbegriffe Englisch–Deutsch, sortiert nach Lernfeldern: Vokabelquiz, Lückentexte und Begriffsliste für Fachinformatiker/innen.",
        "Fachbegriffe lernen, abfragen und im Satz üben",
        sec("Was du hier übst", f"<p>Der Vokabeltrainer enthält über {n(nt//1000*1000)} Einträge zu allen Lernfeldern. Du kannst sie im Quiz abfragen, in Lückentexten üben oder nachschlagen und anhören. Was du gelernt hast, kommt nach 3, 7 und 21 Tagen zur Wiederholung zurück.</p>")
        + "".join(sec(f'{l["id"]}: {l["name"]}', voc(some(l))) for l in X2),
        ["partikelverben", "einstufungstest", "hoertrainer"])

    # ---------- Grammatik ----------
    U = json.JSONDecoder().raw_decode(re.search(r"^\s*var U=(\[.*)$", read("gateway/p-grammar.js"), re.M).group(1))[0]
    add("grammatik", "Grammatik", "grammar", "Englische Grammatik für IT-Berufe: Übungen und Themenliste",
        f"Englische Grammatik mit IT-Beispielen: {len(U)} Units von Am/Is/Are bis zu Passiv und If-Sätzen, mit Übungen, Quiz und Erklärungen auf Deutsch.",
        f"{len(U)} Units mit Sätzen aus dem IT-Alltag",
        sec("Was du hier übst", f"<p>Jede der {len(U)} Units behandelt ein Grammatikthema. Zu den meisten gibt es ein Übungsdokument und ein Quiz, zu allen eine Erklärung und eine Videosuche. Du hakst ab, was du geschafft hast, und wiederholst es später.</p>")
        + sec("Fünf Regeln, die im IT-Alltag oft vorkommen", table(["Thema", "Beispiel", "Regel"], [
            ("Present Simple oder Continuous", "I check the logs every morning.\nI am checking the logs right now.", "Simple für Routinen, Continuous für das, was gerade passiert."),
            ("Simple Past oder Present Perfect", "We installed the patch yesterday.\nWe have installed the patch.", "Mit einem fertigen Zeitpunkt (yesterday) steht das Simple Past. Zählt nur das Ergebnis, steht das Present Perfect."),
            ("Passiv", "The server was restarted.", "Das Passiv passt, wenn wichtig ist, was passiert ist, und nicht, wer es getan hat."),
            ("If-Sätze", "If you restart the router, the connection will work again.", "Im if-Teil steht kein will."),
            ("Unzählbare Nomen", "The information is correct.", "Information, software und hardware haben keinen Plural.")], (0, 1)))
        + sec("Alle Units", '<details><summary>Liste mit allen Themen öffnen</summary><ol class="tl" lang="en">'+"".join(f'<li value="{u[0]}">{e(u[1])}</li>' for u in U)+'</ol></details>'),
        ["zeitentafel", "haeufige-fehler", "verbindungswoerter"])

    # ---------- Zeitentafel ----------
    Z = [("Simple Present", "I update the server.", "The server is updated.", "Routinen und Fakten"), ("Present Continuous", "I am updating the server.", "The server is being updated.", "passiert gerade"), ("Present Perfect", "I have updated the server.", "The server has been updated.", "Ergebnis zählt jetzt"), ("Present Perfect Continuous", "I have been updating the server.", "selten benutzt", "dauert schon eine Weile"),
         ("Simple Past", "I updated the server.", "The server was updated.", "fertig, zu einem Zeitpunkt in der Vergangenheit"), ("Past Continuous", "I was updating the server.", "The server was being updated.", "war gerade im Gange"), ("Past Perfect", "I had updated the server.", "The server had been updated.", "war vor etwas anderem schon fertig"), ("Past Perfect Continuous", "I had been updating the server.", "selten benutzt", "dauerte bis zu einem Zeitpunkt in der Vergangenheit"),
         ("Will Future", "I will update the server.", "The server will be updated.", "spontane Entscheidung, Versprechen, Vorhersage"), ("Going to", "I am going to update the server.", "The server is going to be updated.", "Plan oder Absicht"), ("Future Continuous", "I will be updating the server.", "selten benutzt", "läuft zu einem Zeitpunkt in der Zukunft"), ("Future Perfect", "I will have updated the server.", "The server will have been updated.", "wird bis dahin fertig sein"), ("Future Perfect Continuous", "I will have been updating the server.", "selten benutzt", "wird bis dahin schon eine Weile dauern")]
    add("zeitentafel", "Zeitentafel", "zeitentafel", "Englische Zeitformen: Übersicht und Tabelle mit IT-Beispielen",
        "Alle englischen Zeitformen in einer Tabelle, Aktiv und Passiv, mit einem IT-Beispielsatz und kurzer Erklärung. Dazu Modalverben und If-Sätze.",
        "Alle Zeitformen auf einen Blick, im Aktiv und im Passiv",
        sec("Alle Zeitformen in einer Tabelle", table(["Zeitform", "Aktiv", "Passiv", "Wann?"], [(a, b, c, d) for a, b, c, d in Z], (0, 1)), "Verb und Nomen bleiben gleich. So siehst du nur, was sich ändert.")
        + sec("If-Sätze", table(["Typ", "Beispiel", "Bedeutung"], [("0", "If I update the server, users save time.", "ist immer so"), ("1", "If I update the server, users will save time.", "ist möglich"), ("2", "If I updated the server, users would save time.", "nur gedacht oder eher unwahrscheinlich"), ("3", "If I had updated the server, users would have saved time.", "nicht mehr zu ändern")], (1,)))
        + sec("Modalverben", voc([("I can update the server.", "Ich kann den Server aktualisieren."), ("I must update the server.", "Ich muss den Server aktualisieren."), ("I should update the server.", "Ich sollte den Server aktualisieren."), ("I might update the server.", "Vielleicht aktualisiere ich den Server."), ("I must not update the server.", "Ich darf den Server nicht aktualisieren."), ("I don't have to update the server.", "Ich muss den Server nicht aktualisieren.")]), "Vorsicht: must not heißt „nicht dürfen“, nicht „nicht müssen“.")
        + sec("Mehr in der interaktiven Zeitentafel", "<p>Dort wählst du ein eigenes IT-Thema oder dein Lernfeld, und alle Sätze passen sich an. Mit „Verben verdecken“ testest du dein Gedächtnis.</p>"),
        ["grammatik", "haeufige-fehler", "einstufungstest"])

    # ---------- Häufige Fehler ----------
    S = load("gateway/fehler.json")["sections"]; ni = sum(len(s["items"]) for s in S); pickf = []
    for sid, m in (("False Friends", 8), ("Unzählbare", 4), ("Präpositionen", 5), ("Englische Zeitformen", 4), ("Problematische IT", 5)):
        s = next(x for x in S if x["title"].startswith(sid)); pickf.append((s["title"], [i for i in s["items"] if i["k"] == "e" and i["w"] and i["r"] and i.get("why")][:m]))
    add("haeufige-fehler", "Häufige Fehler", "fehler", "Häufige Englisch-Fehler deutscher Sprecher: False Friends und mehr",
        f"Typische Englisch-Fehler im IT-Beruf mit richtiger Variante und kurzer Erklärung: False Friends, Präpositionen, Zeitformen und Kollokationen.",
        "Falsch, richtig und warum: mit Beispielen aus dem IT-Beruf",
        sec("Was du hier findest", f"<p>Die Sammlung hat {ni} Einträge in {len(S)} Bereichen, von False Friends bis zum Ton in E-Mails. Im Satz-Check und im Quiz prüfst du, ob du die Fehler erkennst. Hier ist eine Auswahl.</p>")
        + "".join(sec(t, table(["Nicht so", "Besser so", "Warum?"], [(strip(i["w"][0]), strip(i["r"][0]), strip(i["why"])) for i in l], (0, 1))) for t, l in pickf)
        + sec("Alle Bereiche", ul([f'{s["title"]} ({len(s["items"])})' for s in S])),
        ["grammatik", "e-mail-trainer", "zeitentafel"])

    # ---------- Redemittel ----------
    R = load("gateway/phrases.json"); np = sum(len(g["p"]) for s in R for g in s["g"])
    add("redemittel", "Redemittel", "phrasen", "Englische Redemittel für Beruf und IT: Telefon, Meeting, Support",
        f"{np} fertige englische Sätze mit deutscher Übersetzung: Telefonieren, E-Mails, Meetings, IT-Support, Präsentationen und Vorstellungsgespräch.",
        "Fertige Sätze für typische Situationen im Beruf",
        sec("Was du hier findest", f"<p>Insgesamt sind es {np} Sätze für {len(R)} Situationen. Im Gateway kannst du jeden Satz anhören, kopieren und die Übersetzung verdecken. Hier steht zu jeder Situation eine Auswahl.</p>")
        + sec("Phrasen zu jedem Lernfeld und Thema", "<ul>"+"".join(f'<li><a href="gateway/#phrasen?{x[0]}">{e(x[0]+": "+x[1])}</a></li>' for x in load("gateway/phrasen/index.json")["a"] if x[2] == "l")+"</ul>", "Zu jedem Lernfeld und Modul gibt es Sätze zum Sprechen und Wendungen nach Thema, zum Stöbern und als Quiz mit Punkten. Dazu kommen Recherche-Themen und Minikurse.")
        + "".join(sec(s["t"], voc([p for g in s["g"] for p in g["p"][:2]]), s["d"]) for s in R),
        ["dialogtrainer", "e-mail-trainer", "hoertrainer"])

    # ---------- Partikelverben ----------
    V = load("gateway/phrasal.json"); cats = list(dict.fromkeys(p[3] for p in V))
    add("phrasal-verbs", "Partikelverben", "phrasal", "Phrasal Verbs für IT-Berufe: Liste mit Übersetzung und Beispielen",
        f"{len(V)} englische Phrasal Verbs aus dem IT-Alltag mit deutscher Übersetzung und Beispielsatz, zum Beispiel log in, set up, back up und shut down.",
        "Mit deutscher Bedeutung und Beispielsatz aus dem IT-Alltag",
        sec("Was du hier übst", f"<p>Verben wie „log in“ oder „set up“ kommen in fast jedem IT-Gespräch vor. Die ganze Sammlung hat {len(V)} Einträge. Du übst sie mit Karteikarten, Lückentexten und einem Quiz.</p>")
        + "".join(sec(c, table(["Phrasal Verb", "Deutsch", "Beispiel"], [(p[0], p[1], p[2]) for p in V if p[3] == c][:7], (0, 2))) for c in cats[:8]),
        ["it-vokabeln", "verbindungswoerter", "redemittel"])

    # ---------- Verbindungswörter ----------
    W = load("gateway/linking.json")
    add("verbindungswoerter", "Verbindungswörter", "linking", "Linking Words Englisch: Liste mit Übersetzung und IT-Beispielen",
        f"{sum(len(c['i']) for c in W)} englische Verbindungswörter mit Übersetzung, Niveau und Beispielsatz: because, although, however, therefore und mehr.",
        "Gründe, Gegensätze und Reihenfolge klar ausdrücken",
        sec("Was du hier übst", "<p>Mit Verbindungswörtern klingen deine Sätze flüssiger, und andere verstehen schneller, was wichtig ist. Du übst sie mit Karteikarten, Lückentexten und einem Quiz mit Sätzen aus deinem Lernfeld.</p>")
        + "".join(sec(c["c"], table(["Englisch", "Deutsch", "Beispiel", "Niveau"], [(i[0], i[1], i[2], i[3]) for i in c["i"]], (0, 2))) for c in W),
        ["grammatik", "e-mail-trainer", "phrasal-verbs"])

    # ---------- E-Mail-Trainer ----------
    M = load("gateway/email-models.json"); m = M[0]; ec = list(dict.fromkeys(x["c"] for x in M))
    add("e-mail-trainer", "E-Mail-Trainer", "email", "Englische E-Mails im Beruf: Muster mit deutscher Übersetzung",
        f"{len(M)} englische Muster-E-Mails mit deutscher Übersetzung: IT-Support, Angebote, Bestellungen, Reklamationen, Termine und Bewerbung. Dazu Übungen.",
        "Muster lesen, Redemittel übernehmen und selbst schreiben",
        sec("Was du hier übst", f"<p>Im E-Mail-Trainer findest du {len(M)} Muster mit Übersetzung, Redemittel zum Kopieren, Schreibübungen und eine Checkliste.</p>")
        + sec("So ist eine gute E-Mail aufgebaut", table(["Teil", "Beispiel"], [("Betreff", "VPN connection fails after update"), ("Anrede", "Dear Ms. Keller, / Hello team,"), ("Grund", "I am writing to report a problem with ..."), ("Details", "Since yesterday's update, the connection fails."), ("Bitte", "Could you please look into this today?"), ("Schluss", "Thank you for your help."), ("Gruß", "Kind regards,")], (1,)))
        + sec(f'Beispiel: {m["td"]} ({m["l"]})', f'<p lang="en"><b>Subject:</b> {e(m["s"])}</p><p lang="en">{nl(m["en"])}</p><details><summary>Deutsche Übersetzung zeigen</summary><p>{nl(m["de"])}</p></details>'+voc(m["v"]))
        + "".join(sec(c, ul([f'{x["t"]}: {x["td"]} ({x["l"]})' for x in M if x["c"] == c])) for c in ec),
        ["redemittel", "haeufige-fehler", "verbindungswoerter"])

    # ---------- Prompt-Generator ----------
    pr = "Du bist eine geduldige Lehrkraft für IT und Englisch.\n\nAufgabe: Erstelle Folgendes: Quiz mit 10 Fragen. Thema: Unterschied zwischen Switch und Router\n\nZielgruppe: für mich, ich mache eine IT-Ausbildung oder Umschulung\n\nSprache: Ergebnis auf Englisch. Niveau: A2–B1, mit kurzen Sätzen und korrekten Fachbegriffen.\n\nFormat: Vier Antworten (A–D) pro Frage, nur eine ist richtig. Der Lösungsschlüssel mit kurzen Erklärungen steht am Ende.\n\nGenauigkeit: Wenn du bei einer Tatsache unsicher bist, sag es. Erfinde keine Quellen oder Zahlen."
    add("prompt-generator", "Prompt-Generator", "prompt-generator", "Prompt-Generator auf Deutsch: kostenlos und ohne Anmeldung",
        "Aus deiner Idee wird ein klarer Prompt für ChatGPT, Claude, Copilot, Gemini oder Duck.ai. Kostenlos, ohne Anmeldung, direkt im Browser.",
        "Aus einer Idee wird ein klarer Prompt für jedes KI-Tool",
        sec("Was das Tool macht", "<p>Du schreibst deine Idee so auf, wie du sie einer Freundin erzählen würdest. Dann wählst du, was herauskommen soll: Lernmaterial, Präsentation, Text, Gespräch, Bild oder Code. Der Prompt entsteht direkt in deinem Browser, ohne KI und ohne Anmeldung.</p>")
        + sec("Diese Teile machen einen guten Prompt aus", table(["Teil", "Wozu?"], [("Rolle", "Die KI weiß, aus welcher Sicht sie antworten soll."), ("Aufgabe und Thema", "Du bekommst genau das, was du brauchst."), ("Zielgruppe", "Erklärungen passen zum Vorwissen."), ("Sprache und Niveau", "Der Text ist nicht zu schwer und nicht zu leicht."), ("Format", "Länge und Aufbau stehen fest."), ("Genauigkeit", "Die KI soll sagen, wenn sie unsicher ist.")]))
        + sec("Ein fertiges Beispiel", f'<pre class="pr">{e(pr)}</pre>', "Diesen Prompt kannst du kopieren und das Thema austauschen."),
        ["pruefungstrainer", "it-vokabeln", "e-mail-trainer"])
    # Kurznamen in "see" prüfen
    al = {"vokabeltrainer": "it-vokabeln", "partikelverben": "phrasal-verbs"}
    known = {t["slug"] for t in T}
    for t in T:
        t["see"] = [al.get(s, s) for s in t["see"]]; assert all(s in known for s in t["see"]), t
        assert len(t["title"]) <= 70 and len(t["desc"]) <= 165, (t["slug"], len(t["title"]), len(t["desc"]))
    return T

def LFQ(load, read):
    import pathlib
    for f in sorted((pathlib.Path(__file__).resolve().parent.parent/"gateway").glob("q-*.json")): yield json.loads(f.read_text(encoding="utf-8"))
