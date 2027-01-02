#!/usr/bin/env python3
"""Steps of the Course Studio on GitHub (.github/workflows/clipkurs.yml): prepare, finish, failed.
Modes: write, revise (Claude works in .clip/, the course goes back to the Studio, nothing is published), publish, unpublish, delete (no Claude needed).
The answer for the Studio is stored as <rid>.json in the branch "voice-edits". Helpers (GitHub, answers) come from tools/blog/run.py."""
import base64, gzip, io, json, os, pathlib, re, shutil, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path[:0] = [str(ROOT/"tools/blog"), str(ROOT/"tools")]; sys.dont_write_bytecode = True
import run as G, clip_pages
MODE, SLUG, RID, REPO = G.MODE, G.SLUG, G.RID, G.REPO
TMP, DATA = ROOT/".clip", os.environ.get("DATA", "")
FILE, NOTE = TMP/"course.json", TMP/"summary.md"
MAX = 2_000_000
def page(slug): return ROOT/f"clipkurse/kurse/{slug}.json"
def stop(text, status="failed"): G.answer(status, text); sys.exit(1)
def unpack():
    """The course from the request: gzip + base64, never more than MAX bytes"""
    with gzip.GzipFile(fileobj=io.BytesIO(base64.b64decode(DATA, validate=True))) as z: raw = z.read(MAX+1)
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
    try: save(FILE, unpack())
    except Exception as x: stop(f"The course could not be read ({x}). Please send it again.")

def finish():
    text = NOTE.read_text(encoding="utf-8").strip() if NOTE.exists() else ""
    if MODE in ("write", "revise"):
        if text.startswith("QUESTION:"): G.answer("question", text[9:]); return
        try: c = json.loads(FILE.read_text(encoding="utf-8"))
        except ValueError as x: G.answer("failed", f"Claude's course is not valid JSON ({x}). Nothing was changed."); return
        if not isinstance(c, dict) or not isinstance(c.get("chapters"), list): G.answer("failed", "Claude's course has the wrong format. Nothing was changed."); return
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

if __name__ == "__main__": {"prepare": prepare, "finish": finish, "failed": G.failed}[sys.argv[1]]()
