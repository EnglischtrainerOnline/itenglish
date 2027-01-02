#!/usr/bin/env python3
"""Steps of the Course Studio on GitHub (.github/workflows/clipkurs.yml): prepare, finish, failed.
A long course arrives in parts (clipkurs-teil.yml, step "part"), because a request to GitHub holds only 65,535 characters; PARTS = how many.
Modes: write, revise (Claude works in .clip/, the course goes back to the Studio, nothing is published), publish, unpublish, delete (no Claude needed).
The answer for the Studio is stored as <rid>.json in the branch "voice-edits". Helpers (GitHub, answers) come from tools/blog/run.py."""
import base64, gzip, io, json, os, pathlib, re, shutil, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path[:0] = [str(ROOT/"tools/blog"), str(ROOT/"tools")]; sys.dont_write_bytecode = True
import run as G, clip_pages
MODE, SLUG, RID, REPO = G.MODE, G.SLUG, G.RID, G.REPO
TMP, DATA = ROOT/".clip", os.environ.get("DATA", "")
FILE, NOTE = TMP/"course.json", TMP/"summary.md"
MAX, MAXPARTS = 4_000_000, 12
PARTS, CLAUDE = os.environ.get("PARTS", ""), os.environ.get("CLAUDE", "")
SENT = pathlib.Path(os.environ.get("RUNNER_TEMP") or tempfile.gettempdir())/"clip-sent.json"      # the course as it arrived
def page(slug): return ROOT/f"clipkurse/kurse/{slug}.json"
def stop(text, status="failed"): G.answer(status, text); sys.exit(1)
def part():
    """Keep one part of a long course until the real request arrives"""
    if not re.fullmatch(r"[a-z0-9-]{8,40}", RID) or not re.fullmatch(r"[A-Za-z0-9+/=]{1,65000}", DATA): sys.exit("Invalid part")
    G.branch(); G.api(f"contents/{RID}.txt", {"message": f"Part {RID}", "branch": "voice-edits", "content": base64.b64encode(DATA.encode()).decode()}, "PUT")
def parts():
    """Put the parts together and delete them"""
    if not PARTS: return ""
    if not re.fullmatch(r"\d{1,2}", PARTS) or not 1 <= int(PARTS) <= MAXPARTS: raise ValueError("wrong number of parts")
    out = ""
    for n in range(1, int(PARTS)+1):
        p = f"contents/{RID}-p{n}.txt"; f = G.api(p+"?ref=voice-edits", ok=True)
        if not f: raise ValueError(f"part {n} is missing")
        out += base64.b64decode(f["content"]).decode(); G.api(p, {"message": f"Part {RID} read", "branch": "voice-edits", "sha": f["sha"]}, "DELETE", ok=True)
    return out
def unpack():
    """The course from the request: gzip + base64, never more than MAX bytes"""
    with gzip.GzipFile(fileobj=io.BytesIO(base64.b64decode(parts()+DATA, validate=True))) as z: raw = z.read(MAX+1)
    if len(raw) > MAX: raise ValueError("too big")
    c = json.loads(raw.decode("utf-8"))
    if not isinstance(c, dict): raise ValueError("no course")
    return c
def save(f, c): f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(c, ensure_ascii=False, indent=1)+"\n", encoding="utf-8")

def prepare():
    if not re.fullmatch(r"[a-z0-9-]{8,40}", RID): sys.exit("Invalid id")
    if MODE in ("write", "revise") and os.environ.get("HAS_KEY") != "true": stop("Claude is not connected yet: the repository has no secret named CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY. You can still use any AI chat: copy the prompts in steps 2 and 3.", "setup")
    if MODE in ("publish", "unpublish", "delete") and (not clip_pages.SLUG.fullmatch(SLUG) or len(SLUG) > 70 or SLUG in clip_pages.RESERVED): stop("The name of the course is not valid.")
    if MODE in ("unpublish", "delete"):
        if not page(SLUG).exists(): stop("This course was not found. Reload the page.")
        return
    try: c = unpack(); save(FILE, c); save(SENT, c)
    except Exception as x: stop(f"The course could not be read ({x}). Please send it again.")

def finish():
    text = NOTE.read_text(encoding="utf-8").strip() if NOTE.exists() else ""
    if MODE in ("write", "revise"):
        early = bool(CLAUDE) and CLAUDE != "success"      # Claude stopped before the end
        G.sh("node", "clipkurse/format.js", str(FILE), ok=True)      # puts finished chapters (.clip/ch-NN.json) into the course
        if text.startswith("QUESTION:"): G.answer("question", text[9:]); return
        try: c = json.loads(FILE.read_text(encoding="utf-8"))
        except ValueError as x: G.answer("failed", f"Claude's course is not valid JSON ({x}). Nothing was changed."); return
        if not isinstance(c, dict) or not isinstance(c.get("chapters"), list): G.answer("failed", "Claude's course has the wrong format. Nothing was changed."); return
        if early:
            if MODE == "revise" or c == json.loads(SENT.read_text(encoding="utf-8")): G.answer("failed", "Claude stopped before the work was finished, for example because of the limit of your subscription. Nothing was changed. Please try again later."); return
            a = [l for k in c["chapters"] if isinstance(k, dict) for l in k.get("lessons") or [] if isinstance(l, dict)]; w = sum(bool(l.get("scenes")) for l in a)
            G.answer("done", f"Claude stopped early: {w} of {len(a)} lessons are written."+(" To go on, open step 3 and tap \"Let Claude write the missing lessons in the background\"." if w < len(a) else " Check the preview and step 4."), course=c); return
        n = len(clip_pages.report([FILE])[str(FILE)]["err"])      # unfinished parts are fine: the Studio lists them
        G.answer("done", (text or "The course is written.")+(f" {n} point(s) still need your attention, see step 4." if n else " Check the preview, then publish it."), course=c); return
    f = page(SLUG); old = json.loads(f.read_text(encoding="utf-8")) if f.exists() else None
    if MODE == "publish":
        c = json.loads(FILE.read_text(encoding="utf-8")); c["status"] = "published"; c.pop("updated", None)
        if old and old.get("date"):
            c["date"] = old["date"]
            if old["date"] != G.TODAY: c["updated"] = G.TODAY
        else: c["date"] = G.TODAY
        save(FILE, c); err = clip_pages.problems(SLUG, c, clip_pages.report([FILE])[str(FILE)])
        if err: G.answer("failed", "Not published, because the course has problems:\n"+"\n".join(err[:10])); return
        save(f, c); say, title = "The course is published.", c["title"]
    elif MODE == "unpublish":
        if old["status"] != "published": G.answer("nochange", "This course is already offline."); return
        old["status"] = "draft"; save(f, old); say, title = "The course is offline. You can edit and publish it again.", old["title"]
    elif MODE == "delete": f.unlink(); say, title = "The course is deleted.", old["title"]
    else: G.answer("failed", "Unknown request."); return
    shutil.rmtree(TMP, ignore_errors=True)
    (ROOT/"clipkurse/stand.json").write_text(json.dumps({"rid": RID})+"\n")
    for t in ("build_topics.py", "build_search.py"):
        b = G.sh(sys.executable, f"tools/{t}", ok=True)
        if b.returncode: G.answer("failed", "Not saved, because the pages could not be built:\n"+(b.stderr or b.stdout).strip()[-1500:]); return
    c = G.sh(sys.executable, "tools/check_site.py", ok=True)
    if c.returncode: G.answer("failed", "Not saved, because the website check found a problem:\n"+c.stdout.strip()[-1500:]); return
    G.git("config", "user.name", "Course Studio"); G.git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"); G.git("add", "-A")
    if G.git("diff", "--cached", "--quiet", "--", "clipkurse/kurse", ok=True).returncode == 0: G.answer("nochange", "The course on the website is already exactly like this."); return
    G.git("commit", "-m", f"Clipkurs: {title[:50]} ({MODE})", "-m", f"Clip-Edit: {RID}")
    for i in range(3):
        if G.git("push", "origin", "HEAD:main", ok=True).returncode == 0: break
        if G.git("pull", "--rebase", "origin", "main", ok=True).returncode: G.git("rebase", "--abort", ok=True); G.answer("failed", "Not saved: the website was changed at the same moment. Please send it again."); return
    else: raise RuntimeError("push failed")
    G.answer("done", say, slug=SLUG, site=True)
    # A push made by a workflow starts neither the website build nor the check
    G.api("pages/builds", method="POST", ok=True); G.sh("gh", "workflow", "run", "check-site.yml", "-R", REPO, "--ref", "main", ok=True)

if __name__ == "__main__": {"part": part, "prepare": prepare, "finish": finish, "failed": G.failed}[sys.argv[1]]()
