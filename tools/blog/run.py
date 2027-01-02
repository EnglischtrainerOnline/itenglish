#!/usr/bin/env python3
"""Steps of the Blog-Studio on GitHub (.github/workflows/blog.yml): prepare, publish, failed.
Modes: write and revise (Claude writes blog/posts/<name>.json first), publish, unpublish, delete (no Claude needed).
Only files in blog/posts/ may change. The answer for the Studio is stored as <rid>.json in the branch "voice-edits", like the voice editor's."""
import base64, datetime, json, os, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT/"tools")); sys.dont_write_bytecode = True
import blog_pages
E = os.environ.get
RID, MODE, REPO, SLUG = E("RID", ""), E("MODE", ""), E("GITHUB_REPOSITORY", ""), E("SLUG", "")
SUMMARY = ROOT/".blog-summary.md"
POSTS = "blog/posts/"
TODAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).date().isoformat()   # the trainer's day (Austria, winter time)

def sh(*a, ok=False, inp=None):
    r = subprocess.run(a, cwd=ROOT, capture_output=True, text=True, input=inp)
    if r.returncode and not ok: raise RuntimeError(f"{' '.join(a[:3])}: {(r.stderr or r.stdout).strip()[-600:]}")
    return r
def git(*a, **k): return sh("git", *a, **k)
def api(path, body=None, method=None, ok=False):
    a = ["gh", "api", f"repos/{REPO}/{path}"]+(["-X", method] if method else [])+(["--input", "-"] if body is not None else [])
    r = sh(*a, ok=ok, inp=json.dumps(body) if body is not None else None)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else None

def branch():
    """The branch for answers, created on first use"""
    if not api("git/ref/heads/voice-edits", ok=True):
        t = api("git/trees", {"tree": [{"path": "README.md", "mode": "100644", "type": "blob", "content": "Answers of the voice editor and the Blog-Studio. Written automatically.\n"}]})
        c = api("git/commits", {"message": "Answers of the voice editor", "tree": t["sha"], "parents": []})
        api("git/refs", {"ref": "refs/heads/voice-edits", "sha": c["sha"]})

def answer(status, text, **more):
    d = dict(rid=RID, status=status, mode=MODE, text=text.strip()[:3000], time=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), **more)
    branch()
    api(f"contents/{RID}.json", {"message": f"Answer {RID}", "branch": "voice-edits", "content": base64.b64encode(json.dumps(d, ensure_ascii=False).encode()).decode()}, "PUT")
    print(status, "-", text)
    if E("GITHUB_ENV"): open(E("GITHUB_ENV"), "a").write("ANSWERED=1\n")

def changed():
    out = git("status", "--porcelain", "-z", "-uall", "--no-renames").stdout.split("\0")
    return sorted((x[:2], x[3:]) for x in out if x)
def post(slug): return ROOT/POSTS/f"{slug}.json"
def read(slug): return json.loads(post(slug).read_text(encoding="utf-8"))
def write(slug, d): post(slug).write_text(json.dumps(d, ensure_ascii=False, indent=1)+"\n", encoding="utf-8")
def brief():
    try: b = json.loads(E("BRIEF", "") or "{}")
    except ValueError: b = {}
    return b if isinstance(b, dict) else {}

def prepare():
    if not re.fullmatch(r"[a-z0-9-]{8,40}", RID): sys.exit("Invalid id")
    if MODE in ("write", "revise") and E("HAS_KEY") != "true":
        answer("setup", "Claude is not connected yet: the repository has no secret named CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY."); sys.exit(1)
    if MODE == "write":
        if not str(brief().get("topic", "")).strip(): answer("failed", "The topic was empty."); sys.exit(1)
    elif not blog_pages.SLUG.fullmatch(SLUG) or not post(SLUG).exists():
        answer("failed", "This entry was not found. Reload the list."); sys.exit(1)
    elif MODE == "revise" and not str(brief().get("request", "")).strip():
        answer("failed", "The request was empty."); sys.exit(1)

def publish():
    text = SUMMARY.read_text(encoding="utf-8").strip() if SUMMARY.exists() else ""
    SUMMARY.unlink(missing_ok=True)
    slug, d, site = SLUG, None, True
    if MODE in ("write", "revise"):
        files = changed()
        if text.startswith("QUESTION:") and not files: answer("question", text[9:]); return
        wrong = [f for _, f in files if not re.fullmatch(re.escape(POSTS)+r"[a-z0-9-]+\.json", f)]
        if wrong: answer("failed", "Not saved: files outside the blog entries were changed ("+", ".join(wrong[:5])+")."); return
        if MODE == "write":
            new = [f for st, f in files if st == "??"]
            if len(files) != 1 or len(new) != 1: answer("failed", "Not saved: "+("Claude wrote no entry. " if not files else "more than one entry was touched. ")+(text or "Please send it again.")); return
            slug = pathlib.Path(new[0]).stem
        elif [f for _, f in files] != [f"{POSTS}{slug}.json"]:
            answer("nochange" if not files else "failed", (re.sub(r"^NO CHANGE:\s*", "", text) or "Nothing was changed.") if not files else "Not saved: another entry was touched."); return
        try: d = read(slug)
        except ValueError as x: answer("failed", f"Not saved: the entry is not valid JSON ({x})."); return
        if not isinstance(d, dict): answer("failed", "Not saved: the entry has the wrong format."); return
        if MODE == "write": d["date"], d["status"] = TODAY, "published" if brief().get("publish") is True else "draft"; d.pop("updated", None)
        else:
            old = json.loads(git("show", f"HEAD:{POSTS}{slug}.json").stdout)
            d["date"], d["status"] = old["date"], old["status"]
            if old["status"] == "published" and TODAY != old["date"]: d["updated"] = TODAY
        site = d["status"] == "published"
    else:
        d = read(slug)
        if MODE == "publish":
            if d["status"] == "published": answer("nochange", "This entry is already published."); return
            d["status"], d["date"] = "published", TODAY; d.pop("updated", None)
        elif MODE == "unpublish":
            if d["status"] == "draft": answer("nochange", "This entry is already a draft."); return
            d["status"] = "draft"
        elif MODE == "delete": site = d["status"] == "published"; post(slug).unlink(); title = d["title"]; d = None
        else: answer("failed", "Unknown request."); return
    if d is not None:
        err = blog_pages.check(slug, d)+blog_pages.clash(slug, d)      # clash: every entry may exist only once (same topic "ref", title or text as another entry, drafts included)
        if err: git("checkout", "--", POSTS, ok=True); answer("failed", "Not saved, because the entry has problems:\n"+"\n".join(err[:10])+"\nSend it again, or revise it."); return
        write(slug, d); title = d["title"]
    (ROOT/"blog/stand.json").write_text(json.dumps({"rid": RID})+"\n")
    for t in ("build_topics.py", "build_search.py"):
        b = sh(sys.executable, f"tools/{t}", ok=True)
        if b.returncode: answer("failed", "Not saved, because the pages could not be built:\n"+(b.stderr or b.stdout).strip()[-1500:]); return
    c = sh(sys.executable, "tools/check_site.py", ok=True)
    if c.returncode: answer("failed", "Not saved, because the website check found a problem:\n"+c.stdout.strip()[-1500:]); return
    what = {"write": "published" if site else "draft", "revise": "revised", "publish": "published", "unpublish": "back to draft", "delete": "deleted"}[MODE]
    git("config", "user.name", "Blog-Studio"); git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com")
    git("add", "-A")
    msg = f"Blog: {title} ({what})"; msg = msg if len(msg) <= 72 else f"Blog: {title[:72-len(what)-12]}... ({what})"
    git("commit", "-m", msg, "-m", f"{text}\n\nBlog-Edit: {RID}".strip())
    for i in range(3):
        if git("push", "origin", "HEAD:main", ok=True).returncode == 0: break
        if git("pull", "--rebase", "origin", "main", ok=True).returncode: git("rebase", "--abort", ok=True); answer("failed", "Not saved: the website was changed at the same moment. Please send it again."); return
    else: raise RuntimeError("push failed")
    say = {"write": "The entry is written and published." if site else "The draft is ready. Read it below, then publish it or ask for changes.", "revise": "The entry is revised.", "publish": "The entry is published.", "unpublish": "The entry is offline again and kept as a draft.", "delete": "The entry is deleted."}[MODE]
    answer("done", say+(" "+text if text and MODE in ("write", "revise") else ""), slug=slug, post=d, site=site, commit=git("rev-parse", "HEAD").stdout.strip())
    # A push made by a workflow starts neither the website build nor the check
    api("pages/builds", method="POST", ok=True)
    sh("gh", "workflow", "run", "check-site.yml", "-R", REPO, "--ref", "main", ok=True)

def failed():
    if E("ANSWERED"): return
    answer("failed", "Something went wrong and nothing was saved. The details are in the log on GitHub.")

if __name__ == "__main__": {"prepare": prepare, "publish": publish, "failed": failed}[sys.argv[1]]()
