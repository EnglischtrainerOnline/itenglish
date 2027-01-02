# Rules for spoken changes (voice editor)

The owner, Kip, is an English trainer. He dictates a change while looking at a page. Speech recognition makes mistakes: read the request for its meaning ("learn field" = Lernfeld, "team pool" = Themenpool). Do exactly what he asks, as small as possible. Nothing else changes.

## When the request is unclear
If two readings would lead to clearly different results, or the request would delete a whole page or a large amount of content without saying so plainly, change NOTHING and ask one short question. Otherwise choose the sensible reading and say which one you took.

## At the end, always
Write `.voice-edit-summary.md` in the root of the repository: 1 to 3 plain English sentences for Kip about what is different on the page now. No file names, no code, no headings. Start with `QUESTION:` if you changed nothing because you need an answer, or `NO CHANGE:` if nothing had to change or it cannot be done here (say why).

## Where things are
- `index.html` = Startseite. `gateway/index.html` = main Gateway: one file with all pages as `<section id="page-NAME">`, opened as `gateway/#NAME`. `kurse/`, `tech-news/`, `tech-arcade/`, `roadmap-generator/`, `spickzettel-generator/`, `live-captioner/`, `tech-term-hoops/`, `tech-term-maze/` = own pages.
- Much content is in data files (`gateway/*.json`, `kurse/*.json`) and scripts (`gateway/*.js`). Search for the visible wording with Grep across the repository first. Files are large: read only the lines around a match.
- `gateway/lazy.js` decides which page loads which script. A new tool script goes into `ORDER` and `PAGES` there, never as a `<script>` line in `gateway/index.html`.
- `thema/` is generated. Never edit it by hand: change the source (`gateway/topics.json`, question files, `lexicon.json`) and run `python3 tools/build_topics.py`, then `python3 tools/build_search.py`. A page there also needs this when its source changes.
- The blog (`blog/`, `blog/<name>/`) is generated too. One entry = one file `blog/posts/<name>.json` (format: `tools/blog/RULES.md`). Change the entry there, check it with `python3 tools/blog_pages.py check`, then run `python3 tools/build_topics.py`. New entries are normally written in the Blog-Studio (`blog/studio/`), not here. The look of the blog is in `blog/blog.css`, the page layout in `tools/blog_pages.py`.
- Clipkurse (`clipkurse/`, `clipkurse/<name>/`) are generated too. One course = one file `clipkurse/kurse/<name>.json` (fields: top of `clipkurse/format.js`, content rules: `clipkurse/studio/regeln.txt`). Change it there, check it with `node clipkurse/format.js clipkurse/kurse/<name>.json`, then run `python3 tools/build_topics.py`. Never change the `id` of a lesson. New courses are made in the Course Studio (`clipkurse/studio/`). Page layout: `tools/clip_pages.py`.
- After changing any visible content run `python3 tools/build_search.py`.
- `gateway-color.js`, `gwlook.js`, `lesson-themes.js`, `lesson-timer.js` and the fonts exist once, in the root, for all parts. Never copy them into a part.
- The lists and scripts of some pages are not in `gateway/index.html` but in `gateway/p-NAME.js`: `p-aufgaben`, `p-selbstlernen`, `p-edutainment` (Kino), `p-grammar`, `p-lerntools` (also Lerntipps), `p-prompts`, `p-tests`, `p-fehler`. Do not move them back, and put large new lists into such a file.

## House rules
- Students read German: page texts are German, simple and friendly ("du"). Learning content is American English, level A2 to B1 unless the page says otherwise. Check spelling and grammar in both languages.
- Vocabulary: `english collocation = German translation`, English lowercase, German capitalization.
- The top menu is identical in all parts and in `thema/`. A menu change must be made in every part. Entries in each drop-down section stay alphabetical.
- Every link to the Startseite uses https://englischtraineronline.github.io/itenglish/.
- Links inside the Gateway open in the same tab, links to other websites in a new one.
- Keep the fonts, colors and look of the page. Pages must also work at 390 px width.
- On the page that changed, set "Zuletzt aktualisiert" to today's date (both `datetime` and the German text).
- Never invent links. If a link is needed and he gave none, find it with WebSearch and mention it in the summary.
- The website and this repository are public. Never put private data, student names, passwords or keys on it.
- If the request needs a commit or other command that you cannot run, say so in the summary.

## Do not touch
`.github/`, `tools/voice_edit/`, `tools/blog/`, `blog/studio/`, `tools/clip/`, `clipkurse/studio/`, `editor.js`, `voice-edit.json`, `discord-config.js`, Impressum and Datenschutz texts (unless he names them).

## Before you finish
Run `python3 tools/check_site.py`. It must end with "Everything is fine." If it does not, repair your change. A change that fails this check is not published.
