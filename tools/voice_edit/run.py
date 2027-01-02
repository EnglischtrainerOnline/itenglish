#!/usr/bin/env python3
"""Steps of the voice editor on GitHub (.github/workflows/voice-edit.yml): prepare, publish, failed.
The answer for the editor is stored as <rid>.json in the branch "voice-edits"; the page fetches it there."""
import base64, datetime, json, os, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
E = os.environ.get
RID, MODE, REPO = E("RID", ""), E("MODE", "edit"), E("GITHUB_REPOSITORY", "")
SUMMARY = ROOT/".voice-edit-summary.md"
LOCKED = (".github/", ".claude/", "tools/voice_edit/", "tools/blog/", "blog/studio/", "editor.js", "voice-edit.json", "discord-config.js")
BUILT = ("suche.json", "sitemap.xml", "voice-edit.json", "thema/", "blog/alle.json", "blog/feed.json", "blog/zahl.json")

def sh(*a, ok=False, inp=None):
    r = subprocess.run(a, cwd=ROOT, capture_output=True, text=True, input=inp)
    if r.returncode and not ok: raise RuntimeError(f"{' '.join(a[:3])}: {(r.stderr or r.stdout).strip()[-600:]}")
    return r
def git(*a, **k): return sh("git", *a, **k)
def api(path, body=None, method=None, ok=False):
    a = ["gh", "api", f"repos/{REPO}/{path}"]+(["-X", method] if method else [])+(["--input", "-"] if body is not None else [])
    r = sh(*a, ok=ok, inp=json.dumps(body) if body is not None else None)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else None

def answer(status, text, **more):
    d = dict(rid=RID, status=status, mode=MODE, text=text.strip()[:3000], page=E("PAGE", ""), time=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), **more)
    if not api("git/ref/heads/voice-edits", ok=True):
        t = api("git/trees", {"tree": [{"path": "README.md", "mode": "100644", "type": "blob", "content": "Answers of the voice editor. Written automatically.\n"}]})
        c = api("git/commits", {"message": "Answers of the voice editor", "tree": t["sha"], "parents": []})
        api("git/refs", {"ref": "refs/heads/voice-edits", "sha": c["sha"]})
    api(f"contents/{RID}.json", {"message": f"Answer {RID}", "branch": "voice-edits", "content": base64.b64encode(json.dumps(d, ensure_ascii=False).encode()).decode()}, "PUT")
    print(status, "-", text)
    if E("GITHUB_ENV"): open(E("GITHUB_ENV"), "a").write("ANSWERED=1\n")

def changed():
    out = git("status", "--porcelain", "-z", "-uall", "--no-renames").stdout.split("\0")
    return sorted(x[3:] for x in out if x)

def prepare():
    if not re.fullmatch(r"[a-z0-9-]{8,40}", RID): sys.exit("Invalid id")
    if MODE == "edit" and E("HAS_KEY") != "true":
        answer("setup", "Claude is not connected yet: the repository has no secret named CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY."); sys.exit(1)
    if MODE == "edit" and not E("REQUEST", "").strip():
        answer("failed", "The request was empty."); sys.exit(1)

def undo():
    t = E("TARGET", "")
    if not re.fullmatch(r"[0-9a-f]{40}", t): return "This change cannot be found."
    m = git("log", "-1", "--format=%B", t, ok=True)
    if m.returncode or "Voice-Edit: " not in m.stdout or git("merge-base", "--is-ancestor", t, "HEAD", ok=True).returncode: return "Only changes made with the voice editor can be undone here, and this one was not found."
    git("revert", "--no-commit", t, ok=True)
    clash = [f for f in git("diff", "--name-only", "--diff-filter=U").stdout.split("\n") if f]
    real = [f for f in clash if not f.startswith(BUILT)]
    if real:
        git("reset", "--hard", "HEAD"); return "The same place was changed again later, so this change cannot be undone automatically. Tell me in words what should come back."
    git("reset")
    for b in BUILT: git("checkout", "HEAD", "--", b, ok=True)

def publish():
    if MODE == "undo":
        err = undo()
        if err: answer("failed", err); return
        text = "The change is undone."
    else:
        text = SUMMARY.read_text(encoding="utf-8").strip() if SUMMARY.exists() else ""
        SUMMARY.unlink(missing_ok=True)
    files = changed()
    locked = [f for f in files if f.startswith(LOCKED)]
    if locked: answer("failed", "Not published: the change touched protected files ("+", ".join(locked[:5])+")."); return
    if text.startswith("QUESTION:"): answer("question", text[9:]); return
    if not files: answer("nochange", re.sub(r"^NO CHANGE:\s*", "", text) or "Nothing was changed."); return
    for t in ("build_topics.py", "build_search.py"): sh(sys.executable, f"tools/{t}")
    c = sh(sys.executable, "tools/check_site.py", ok=True)
    if c.returncode: answer("failed", "Not published, because the website check found a problem:\n"+c.stdout.strip()[-1500:]); return
    text = text or "The change is made."
    files = [f for f in changed() if not f.startswith("thema/")] or changed()[:20]
    (ROOT/"voice-edit.json").write_text(json.dumps({"rid": RID})+"\n")
    git("config", "user.name", "Voice editor"); git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
    git("add", "-A")
    title = " ".join(text.split()); title = title if len(title) <= 70 else title[:67]+"..."
    git("commit", "-m", title, "-m", f"{text}\n\nVoice-Edit: {RID}")
    for i in range(3):
        if git("push", "origin", "HEAD:main", ok=True).returncode == 0: break
        if git("pull", "--rebase", "origin", "main", ok=True).returncode: git("rebase", "--abort", ok=True); answer("failed", "Not published: somebody changed the same place at the same moment. Please send it again."); return
    else: raise RuntimeError("push failed")
    answer("done", text, commit=git("rev-parse", "HEAD").stdout.strip(), files=files[:60])
    # A push made by a workflow starts neither the website build nor the check
    api("pages/builds", method="POST", ok=True)
    sh("gh", "workflow", "run", "check-site.yml", "-R", REPO, "--ref", "main", ok=True)

def failed():
    if E("ANSWERED"): return
    answer("failed", "Something went wrong and nothing was published. The details are in the log on GitHub.")

{"prepare": prepare, "publish": publish, "failed": failed}[sys.argv[1]]()
