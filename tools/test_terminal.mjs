/* Prüft das Terminal (gateway/terminal.js, terminal.json) ohne Browser: node tools/test_terminal.mjs
   1. Jede Aufgabe ist mit ihrer Lösung lösbar, der Reihe nach und einzeln (frischer Rechner).
   2. Eine leere Eingabe oder ein falscher Befehl löst keine Aufgabe.
   3. Jeder Befehl der Vergleichstabelle läuft auf einem frischen Rechner ohne Fehler. */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url), E = require("../gateway/terminal.js"), D = JSON.parse(readFileSync(new URL("../gateway/terminal.json", import.meta.url), "utf8"));
let bad = 0; const fail = m => { bad++; console.log("FAIL", m); };
const errs = r => r.out.filter(o => o[0] === 3).map(o => o[1]);
for (const id of ["linux", "ps", "mac"]) {
  const T = D.tasks[id]; let s = E.fresh(id, D.fs[id]);
  for (const t of T) {                                   // der Reihe nach
    E.prep(s, t); E.run(s, ""); if (E.passed(s, t, "")) fail(`${t.id}: solved by an empty line`);
    E.run(s, id === "ps" ? "Get-Date" : "date"); if (E.passed(s, t, id === "ps" ? "Get-Date" : "date")) fail(`${t.id}: solved by a wrong command`);
    const r = E.run(s, t.a); if (errs(r).length) fail(`${t.id}: ${t.a} -> ${errs(r)[0]}`); if (!E.passed(s, t, t.a)) fail(`${t.id}: solution not accepted in sequence: ${t.a}`);
  }
  for (const t of T) {                                   // einzeln
    s = E.fresh(id, D.fs[id]); E.prep(s, t); E.run(s, t.a); if (!E.passed(s, t, t.a)) fail(`${t.id}: solution not accepted alone: ${t.a}`);
    if (!t.t || !t.h || !t.e || !t.a || !t.n || D.groups[t.g] == null) fail(`${t.id}: field missing`);
  }
  const col = { linux: 2, ps: 3, mac: 4 }[id];
  for (const row of D.ref) { if (!row[col]) continue; s = E.fresh(id, D.fs[id]); if (/>>|Add-Content/.test(row[col])) E.run(s, D.ref.find(x => /write text/.test(x[0]))[col]); const r = E.run(s, row[col]); if (errs(r).length) fail(`${id} reference: ${row[col]} -> ${errs(r)[0]}`); }
  if (new Set(T.map(t => t.id)).size !== T.length) fail(`${id}: task ids not unique`);
}
console.log(bad ? `${bad} problem(s)` : "Terminal: all tasks and reference commands work."); process.exit(bad ? 1 : 0);
