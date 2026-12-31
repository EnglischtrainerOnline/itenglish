/* Prüft das Terminal (gateway/terminal.js, terminal.json) ohne Browser: node tools/test_terminal.mjs
   1. Jede Aufgabe ist mit ihrer Lösung lösbar, der Reihe nach und einzeln (frischer Rechner).
   2. Eine leere Eingabe oder ein falscher Befehl löst keine Aufgabe.
   3. Jeder Befehl der Vergleichstabelle läuft auf einem frischen Rechner ohne Fehler.
   4. Programme zum Nachinstallieren (cmatrix, cowsay ...): vor der Installation unbekannt, danach laufen sie, nach dem Entfernen wieder unbekannt. */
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
for (const id of ["linux", "mac"]) {                     // Programme zum Nachinstallieren
  const inst = id === "linux" ? "sudo apt install " : "brew install ", rem = id === "linux" ? "sudo apt remove " : "brew uninstall ", s = E.fresh(id, D.fs[id]);
  for (const n of Object.keys(E.PROG)) {
    const pk = id === "mac" && E.PROG[n].b || E.PROG[n].p[0], line = /^(cowsay|cowthink|figlet)$/.test(n) ? n + " Hello" : n === "lolcat" ? "echo Hello | lolcat" : n;
    if (!errs(E.run(s, line)).length) fail(`${id}: ${n} runs before it is installed`);
    if (errs(E.run(s, inst + pk)).length) fail(`${id}: cannot install ${pk}`);
    const r = E.run(s, line); if (errs(r).length || !(r.app || r.out.some(o => o[0] === 0 || o[0] === 5 || o[0] === 6))) fail(`${id}: ${n} does not run after the installation`);
    if (errs(E.run(s, `man ${n}`)).length) fail(`${id}: no manual page for ${n}`);
    E.run(s, rem + pk); if (!errs(E.run(s, line)).length) fail(`${id}: ${n} still runs after it was removed`);
  }
}
console.log(bad ? `${bad} problem(s)` : "Terminal: all tasks, reference commands and extra programs work."); process.exit(bad ? 1 : 0);
