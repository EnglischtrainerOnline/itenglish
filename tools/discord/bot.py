#!/usr/bin/env python3
"""Discord helper for the IT English Gateway. Runs in GitHub Actions, needs no server and no extra packages.

  setup  creates missing categories and channels, posts the welcome text once, switches the online widget on,
         creates a permanent invite and writes discord-config.js (that switches Discord on in the Gateway).
         It never deletes, renames or changes channels that already exist.
  daily  posts the challenge of the day to #daily-challenge: one IT term, one quiz question, one speaking question.

Environment: DISCORD_BOT_TOKEN (secret), optional DISCORD_GUILD_ID (only if the bot is on more than one server).
DISCORD_API can point to a test server. Channel names and keys must match CH in discord.js."""
import datetime, json, os, random, re, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = os.environ.get("DISCORD_API", "https://discord.com/api/v10")
SITE = "https://englischtraineronline.github.io/itenglish/"
TEXT, VOICE, CATEGORY = 0, 2, 4
SEND = 1 << 11

PLAN = [
    ("Start here", [
        ("welcome", "welcome-and-rules", TEXT, "How this server works. Please read this first.", True),
        ("announcements", "announcements", TEXT, "News about the Gateway and upcoming events.", True),
        ("intro", "introduce-yourself", TEXT, "Say hello in two or three English sentences. A nickname is fine.", False)]),
    ("Learning", [
        ("help", "ask-for-help", TEXT, "Every question is welcome, in English or German.", False),
        ("lernfeld", "lernfeld-talk", TEXT, "Discuss topics from the Themenpool. Start a thread for each topic.", False),
        ("grammar", "grammar-and-vocab", TEXT, "Check sentences and share new IT words.", False),
        ("writing", "writing-feedback", TEXT, "Post emails and short texts and ask for feedback. Remove private data first.", False),
        ("exam", "exam-prep", TEXT, "Solve difficult practice questions together.", False),
        ("news", "research-and-tech-news", TEXT, "Articles, videos, and research results worth talking about.", False),
        ("lesson", "lesson-talk", TEXT, "Questions about lessons, notes, and group tasks.", False)]),
    ("Community", [
        ("coffee", "coffee-corner", TEXT, "Small talk about anything except work.", False),
        ("career", "career-talk", TEXT, "Internships, applications, and everyday working life.", False),
        ("ideas", "gateway-ideas", TEXT, "Wishes, ideas, and error reports for the Gateway.", False)]),
    ("Games", [
        ("lobby", "game-lobby", TEXT, "Find other players and compare scores.", False),
        ("daily", "daily-challenge", TEXT, "One IT term, one quiz question, and one speaking question.", False)]),
    ("Voice channels", [
        ("table", "Speaking Table", VOICE, "", False), ("study", "Quiet Study Room", VOICE, "", False),
        ("stage", "Presentation Room", VOICE, "", False), ("groupa", "Group Room A", VOICE, "", False),
        ("groupb", "Group Room B", VOICE, "", False), ("game1", "Game Room 1", VOICE, "", False),
        ("game2", "Game Room 2", VOICE, "", False)]),
]

WELCOME = f"""# Welcome to the IT English server!
This is the meeting place for the IT English Learning Gateway: {SITE}

**Getting started**
1. Say hello in {{intro}}.
2. Ask your first question in {{help}}.
3. Join the voice channel **Speaking Table** when you would like to practice speaking.

**House rules**
- English is encouraged and German is allowed. Mistakes are part of learning.
- Be kind. Correct other people only if they want it.
- Never post passwords, addresses, phone numbers, or data about customers and employers.
- Do not record conversations unless everyone has agreed.
- Do not click on unexpected links or scan unknown QR codes, even if someone promises a gift.

**Kurz auf Deutsch:** Die Teilnahme ist freiwillig. Fragen auf Deutsch sind immer willkommen. Ideen zum Lernen und Spielen stehen hier: {SITE}gateway/#discord"""

SPEAK = [
    "What makes a good password easy to remember?", "Which everyday device would be difficult to live without, and why?",
    "Should companies allow private phones at work?", "What are the advantages and disadvantages of working from home?",
    "How could someone explain the cloud to a grandparent?", "When is it better to call the help desk instead of writing an email?",
    "Which computer skill should everyone learn at school?", "Is it a good idea to let AI write emails at work?",
    "What makes a website frustrating to use?", "How can a small company save energy with its IT equipment?",
    "What makes a good team in an IT project?", "Should people replace a phone every two years?",
    "What is the best way to learn new technical words?", "What should happen first when a computer has a virus?",
    "How might offices look in twenty years?", "Which is better for a beginner: a video or a written guide?",
    "What makes a customer trust a support technician?", "Why do many people ignore software updates?",
    "What information should never be shared online?", "How can a team make online meetings shorter and better?"]


def call(method, path, body=None):
    data = None if body is None else json.dumps(body).encode()
    for _ in range(6):
        req = urllib.request.Request(API + path, data, method=method, headers={
            "Authorization": "Bot " + os.environ["DISCORD_BOT_TOKEN"].strip(), "Content-Type": "application/json",
            "User-Agent": f"DiscordBot ({SITE}, 1.0)"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read()
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as e:
            raw = e.read().decode(errors="replace")
            if e.code == 429:
                try:
                    wait = float(json.loads(raw).get("retry_after", 2))
                except ValueError:
                    wait = 5
                time.sleep(min(wait + 0.3, 60))
                continue
            hint = {401: "The bot token is wrong or was reset.", 403: "The bot is missing a permission on the server."}.get(e.code, "")
            sys.exit(f"Discord answered {e.code} to {method} {path}. {hint}\n{raw[:300]}")
    sys.exit("Discord is limiting requests. Please run the workflow again later.")


def guild_id():
    want = os.environ.get("DISCORD_GUILD_ID", "").strip()
    if want:
        return want
    guilds = call("GET", "/users/@me/guilds")
    if len(guilds) != 1:
        sys.exit("The bot is on no server yet. Invite it first." if not guilds else
                 "The bot is on several servers. Add the variable DISCORD_GUILD_ID.")
    return guilds[0]["id"]


def setup():
    gid, me = guild_id(), call("GET", "/users/@me")["id"]
    have = call("GET", f"/guilds/{gid}/channels")
    ids = {}

    def find(name, kinds, parent=None):
        return next((c for c in have if c["type"] in kinds and c["name"].lower() == name.lower()), None)

    for cat, channels in PLAN:
        missing = [c for c in channels if not find(c[1], (VOICE,) if c[2] == VOICE else (TEXT, 5))]
        parent = find(cat, (CATEGORY,))
        if missing and not parent:
            parent = call("POST", f"/guilds/{gid}/channels", {"name": cat, "type": CATEGORY})
            have.append(parent)
        for key, name, kind, topic, readonly in channels:
            c = find(name, (VOICE,) if kind == VOICE else (TEXT, 5))
            if not c:
                body = {"name": name, "type": kind, "parent_id": parent["id"]}
                if topic:
                    body["topic"] = topic
                if readonly:  # members read, the bot may write; the server owner always can
                    body["permission_overwrites"] = [
                        {"id": gid, "type": 0, "allow": "0", "deny": str(SEND)},
                        {"id": me, "type": 1, "allow": str(SEND), "deny": "0"}]
                c = call("POST", f"/guilds/{gid}/channels", body)
                have.append(c)
                print("created", name)
                if key == "welcome":
                    ids["_new"] = c["id"]
            ids[key] = c["id"]
    if "_new" in ids:
        text = WELCOME.replace("{intro}", f"<#{ids['intro']}>").replace("{help}", f"<#{ids['help']}>")
        call("POST", f"/channels/{ids['welcome']}/messages", {"content": text, "allowed_mentions": {"parse": []}, "flags": 4})
    call("PATCH", f"/guilds/{gid}/widget", {"enabled": True, "channel_id": ids["intro"]})
    old = read_config().get("invite", "")
    if not re.fullmatch(r"https://discord\.(gg|com/invite)/[\w-]+", old):
        old = "https://discord.gg/" + call("POST", f"/channels/{ids['intro']}/invites", {"max_age": 0, "max_uses": 0, "unique": False})["code"]
    name = read_config().get("name") or call("GET", f"/guilds/{gid}")["name"]
    write_config({"invite": old, "name": name, "home": read_config().get("home", ""), "homeName": read_config().get("homeName", ""), "temp": read_config().get("temp", ""), "until": read_config().get("until", ""), "widget": True, "guild": gid, "daily": True, "ch": {k: v for k, v in ids.items() if k not in ("_new", "welcome")}})
    print("discord-config.js written")


CONFIG = os.path.join(ROOT, "discord-config.js")


def read_config():
    s = open(CONFIG, encoding="utf8").read()
    return json.loads(s[s.index("window.GWDC=") + 12:].strip().rstrip(";"))


def write_config(c):
    s = open(CONFIG, encoding="utf8").read()
    open(CONFIG, "w", encoding="utf8").write(s[:s.index("window.GWDC=")] + "window.GWDC=" + json.dumps(c, indent=2) + ";\n")


def load(name):
    return json.load(open(os.path.join(ROOT, "gateway", name), encoding="utf8"))


def challenge(day):
    """The same day always gives the same challenge."""
    r = random.Random(day.isoformat())
    lf = r.choice(load("lexicon.json")["lfs"])
    cat = r.choice(lf["cats"])
    en, de = r.choice(cat["t"])[:2]
    sets = sorted(f for f in os.listdir(os.path.join(ROOT, "gateway")) if re.fullmatch(r"q-LF\d+[ab]?\.json", f))
    q = load(r.choice(sets))
    topic = r.choice([t for t in q["topics"] if t.get("q")])
    item = r.choice(topic["q"])
    opts = list(range(len(item["o"])))
    r.shuffle(opts)
    letters = "ABCDEF"
    right = letters[opts.index(item["a"])]
    lines = "\n".join(f"**{letters[i]}** {item['o'][o]}" for i, o in enumerate(opts))
    return {"title": f"Daily challenge: {day.strftime('%A, %B')} {day.day}", "color": 0x00B2CA, "url": SITE + "gateway/#discord", "fields": [
        {"name": "Term of the day", "value": f"**{en}** = ||{de}||\n{lf['id']}, {cat['c']}\nWrite one English sentence with this term."},
        {"name": f"Quiz ({q['lf']}: {topic['t']})"[:256], "value": f"{item['q']}\n{lines}\n\nAnswer: ||**{right}**. {item.get('e', '')}||"[:1024]},
        {"name": "Speaking question", "value": f"{r.choice(SPEAK)}\nAnswer here or talk about it in the Speaking Table voice channel."}],
        "footer": {"text": "Click the black bars to see the answers."}}


def daily():
    ch = read_config().get("ch", {}).get("daily")
    if not ch:
        print("No daily-challenge channel yet. Run the setup workflow first.")
        return
    call("POST", f"/channels/{ch}/messages", {"embeds": [challenge(datetime.date.today())], "allowed_mentions": {"parse": []}})
    print("posted")


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    if what == "preview":
        print(json.dumps(challenge(datetime.date.today()), indent=1, ensure_ascii=False))
    elif what not in ("setup", "daily"):
        sys.exit(__doc__)
    elif not os.environ.get("DISCORD_BOT_TOKEN", "").strip():
        print("The secret DISCORD_BOT_TOKEN is not set. Nothing to do.")
        sys.exit(1 if what == "setup" else 0)
    else:
        {"setup": setup, "daily": daily}[what]()
