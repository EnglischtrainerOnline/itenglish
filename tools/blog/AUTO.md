# Automatic blog entries (three per day)

Three scheduled tasks in Kip's Claude account start a fresh Claude session every day at 10:15, 12:30 and 14:15 (Austrian time). Each session writes and publishes ONE blog entry for the IT English Learning Gateway. Nobody is watching: do not ask questions, decide and go on. If something cannot be solved, publish nothing and say why in your last message.

## Steps
1. Work in a fresh clone of `EnglischtrainerOnline/itenglish` (branch `main`, push access).
2. `python3 tools/blog/auto.py pick <slot>` with the slot named in your task (`1015`, `1230` or `1415`). It prints the brief as JSON.
   - `{"done": true}`: this slot already has its entry today, or (with `why`) every topic already has its entry. Stop, and say so. Never write an entry without a brief.
3. Read `tools/blog/RULES.md` and follow it. The brief has the same meaning as a brief from the Blog-Studio: `category`, `lf`, `topic`, `level`, `lang`, `length`, `extras`, `notes`. Differences for automatic entries:
   - `notes` names the Gateway's own material for this topic. Read it first; it is vetted. Use web research where RULES.md asks for it (always for `recherche`).
   - `recent_titles` are the newest entries. Choose a different angle and a different kind of opening than they have: a support call, a short dialogue, a mistake and its fix, a comparison, a mini case from a company, a question a customer asks. Do not start every entry the same way.
   - **Every entry exists only once.** The brief's topic has no entry yet. `existing_entries` are the titles already in this Rubrik and Lernfeld: your entry must not repeat any of them, neither the title nor the content. If one of them already covers what you planned, take a clearly different part of the brief's topic. `publish` refuses an entry whose topic (`ref`), title or text already exists; then change the entry, never the `ref`, and never pick another topic by hand.
   - Add `"icons"`: 3 to 6 names from `icons_available` that fit the topic, the most typical one first. They appear in the picture shown for the entry in the wheel on the blog overview (the first one large in the middle). The entry page itself has no picture; never add an image to `html`.
   - Always write `html_de`, `key` and, for `talk`, `talk_de` as RULES.md describes: every entry is dual-language learning material with exercises.
   - Do not write `.blog-summary.md`.
4. Write exactly one new file `blog/posts/<name>.json` and check it: `python3 tools/blog_pages.py check blog/posts/<name>.json`.
5. Read your entry once more as a student at the given level would: every technical statement correct, every German word correct, quiz answers unambiguous, no sentence that only announces the next one. Repair what you find.
6. `python3 tools/blog/auto.py publish <name> <auto> <ref>` with `auto` and `ref` exactly as in the brief. It sets date and status, builds the pages, checks the whole website and pushes to `main`. If it reports a problem in your entry, repair the entry and run it again. Never edit other files, never push by hand, never skip the check.
7. Last message: title, address of the entry, and anything Kip should look at (for example a fact you could not verify and therefore left out).

## Good to know
- The four families (Lernfeld, Recherche, Grammatik, Gateway) take turns, so every day has three different ones. `auto.py` never gives a topic that already has an entry (field `ref`, also in drafts and in entries written by hand). When a family has no free topic left, the next family is used; when none has, there is no entry.
- To pause the automatic entries, Kip pauses or deletes the three scheduled tasks in Claude. To change the times, he changes them there.
- To change what is written (families, levels, length), edit `pick()` in `tools/blog/auto.py`.
