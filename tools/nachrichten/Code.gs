/**
 * Gruppennachrichten des IT English Learning Gateway: der kleine Server dazu.
 * Nimmt eine Nachricht des Trainers an, schickt sie über einen Webhook an Discord und hält sie für das Objekt in der virtuellen Welt bereit.
 * Anleitung: README.md in diesem Ordner. Geheimes steht nur in den Skripteigenschaften, nie in der Website.
 *   DISCORD_WEBHOOK  Adresse des Webhooks (trägt der Trainer selbst ein)
 *   TRAINER_CODE     Code für die Seite „Gruppennachricht“ (legt einrichten() an)
 *   SL_SCHLUESSEL    Schlüssel für das Objekt in der virtuellen Welt (legt einrichten() an)
 */
var KEEP = 8, MAX_BYTES = 900, MAX_AGE = 6 * 3600 * 1000, SEP = '\n#~#\n', PER_HOUR = 40;

function doPost(e) {
  return json_(guard(function () {
    var q; try { q = JSON.parse(e.postData.contents); } catch (x) { return { err: 'format' }; }
    if (!q || !same_(q.c, prop_('TRAINER_CODE'))) return { err: 'code' };
    if (q.a === 'test') return state_();
    if (q.a !== 'send') return { err: 'format' };
    return send_(q.t, q.dc === 1, q.sl === 1, String(q.id || ''));
  }));
}
/* Für das Objekt in der virtuellen Welt. LSL folgt der Weiterleitung von Google nur bei GET, deshalb läuft hier alles über die Adresse.
   ?k=Schlüssel&after=Nummer&c=Empfänger → "GW1|neueste Nummer" und danach die neuen Nachrichten; after=-1 → nur die Nummer.
   ?k=Schlüssel&say=Text → Nachricht aus der virtuellen Welt an beide. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!same_(p.k, prop_('SL_SCHLUESSEL'))) return text_('ERR|key');
  var a = guard(function () {
    if (p.say) { var r = send_(p.say, true, true, ''); return { t: r.err ? 'ERR|' + r.err : 'OK|' + (r.dc || '') }; }
    CacheService.getScriptCache().put('sl', String(Math.max(0, parseInt(p.c, 10) || 0)), 180);
    var seq = +prop_('seq') || 0, after = parseInt(p.after, 10), out = [];
    /* after > seq: Der Server wurde neu eingerichtet, das Objekt fängt bei der aktuellen Nummer an. */
    if (after >= 0 && after < seq) for (var n = Math.max(after + 1, seq - KEEP + 1); n <= seq; n++) {
      var m = JSON.parse(prop_('m' + n % KEEP) || 'null');
      if (m && m.n === n && Date.now() - m.d < MAX_AGE) out.push(m.t);
    }
    return { t: ['GW1|' + seq].concat(out).join(SEP) };
  });
  return text_(a.err ? 'ERR|' + a.err : a.t);
}
function guard(f) { try { return f(); } catch (x) { console.error(x && x.stack || x); return { err: 'server' }; } }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function text_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
/* leerer Code = noch nicht eingerichtet = niemand darf */
function same_(a, b) { a = String(a || ''); return b.length >= 16 && a.length === b.length && a === b; }
function bytes_(t) { return Utilities.newBlob(t).getBytes().length; }
function hook_() { var h = prop_('DISCORD_WEBHOOK').trim(); return /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(h) ? h : ''; }
function state_() { var s = CacheService.getScriptCache().get('sl'); return { ok: 1, dc: hook_() ? 1 : 0, sl: s === null ? -1 : +s }; }

function send_(t, dc, sl, id) {
  t = String(t || '').replace(/\r\n?/g, '\n').split('#~#').join('').trim();
  if (!t) return { err: 'empty' };
  if (bytes_(t) > MAX_BYTES) return { err: 'long' };
  if (!dc && !sl) return { err: 'format' };
  var C = CacheService.getScriptCache(), lock = LockService.getScriptLock(), o = { ok: 1 };
  if (!lock.tryLock(20000)) return { err: 'busy' };
  try {
    /* gleiche Kennung = zweimal geklickt oder nach einem Abbruch wiederholt: nicht doppelt senden */
    if (/^[a-z0-9]{8,20}$/.test(id)) { if (C.get('i' + id)) return { ok: 1, again: 1 }; C.put('i' + id, '1', 3600); }
    var h = +C.get('hour') || 0; if (h >= PER_HOUR) return { err: 'many' }; C.put('hour', String(h + 1), 3600);
    if (sl) {
      var P = PropertiesService.getScriptProperties(), n = (+prop_('seq') || 0) + 1;
      P.setProperty('m' + n % KEEP, JSON.stringify({ n: n, d: Date.now(), t: t })); P.setProperty('seq', String(n)); o.sl = 1;
    }
  } finally { lock.releaseLock(); }
  if (dc) {
    var u = hook_(); if (!u) { o.dc = 'none'; return o; }
    var r; try {
      r = UrlFetchApp.fetch(u + '?wait=true', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ content: t, username: 'IT English Gateway', allowed_mentions: { parse: [] } }) }).getResponseCode();
    } catch (x) { r = 0; }
    /* 403/429: Discord hat die gemeinsame Adresse von Google abgelehnt, die Nachricht ist sicher NICHT angekommen.
       Dann darf der Browser des Trainers sie selbst schicken (die Adresse bekommt nur, wer den Trainer-Code kennt). */
    o.dc = r >= 200 && r < 300 ? 'ok' : (r === 403 || r === 429) ? 'self' : r === 404 || r === 401 ? 'gone' : 'fail';
    if (o.dc === 'self' && id) o.hook = u;
  }
  return o;
}
/* Einmal von Hand starten (Knopf „Ausführen“). Zeigt die beiden Codes im Protokoll. Nochmal starten ändert nichts. */
function einrichten() {
  var P = PropertiesService.getScriptProperties();
  ['TRAINER_CODE', 'SL_SCHLUESSEL'].forEach(function (k) { if (!P.getProperty(k)) P.setProperty(k, (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 32)); console.log(k + ': ' + P.getProperty(k)); });
  if (!P.getProperty('DISCORD_WEBHOOK')) P.setProperty('DISCORD_WEBHOOK', 'hier einfügen');
  console.log('Discord-Webhook: ' + (hook_() ? 'eingetragen' : 'fehlt noch (Projekteinstellungen > Skripteigenschaften)'));
  UrlFetchApp.getRequest('https://discord.com/'); /* fragt schon jetzt nach der Berechtigung */
}
/* Alte Codes ungültig machen, zum Beispiel wenn einer in falsche Hände kam */
function neueCodes() { var P = PropertiesService.getScriptProperties(); P.deleteProperty('TRAINER_CODE'); P.deleteProperty('SL_SCHLUESSEL'); einrichten(); }
