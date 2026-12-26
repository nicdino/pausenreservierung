// Push-Nachrichten für den Dienstplan im CaSa Hub.
// Läuft alle 15 Minuten als GitHub Action (kostenlos, kein Firebase-Blaze-Tarif nötig, wie in der KTG-App).
// Braucht das GitHub-Secret FIREBASE_SERVICE_ACCOUNT (JSON des Dienstkontos aus der Firebase-Konsole).
// Geräte melden sich in der App an (Dienstplan, „Benachrichtigungen einschalten“), ihre Tokens liegen in push/<uid>.
// Was schon verschickt wurde, steht in push/_state, damit jede Nachricht nur einmal kommt.
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

const SA = (process.env.FIREBASE_SERVICE_ACCOUNT || '').replace(/^\uFEFF/, '').trim();
if (!SA) { console.log('Kein FIREBASE_SERVICE_ACCOUNT, nichts zu tun.'); process.exit(0); }
initializeApp({ credential: cert(JSON.parse(SA)) });
const db = getFirestore();
const fcm = getMessaging();
const DRY = process.argv.includes('--dry');
const LINK = 'https://nicdino.github.io/pausenreservierung/';
const ICON = LINK + 'icons/icon-192.png';

// Berliner Ortszeit
const P = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${P.year}-${P.month}-${P.day}`;
const hour = +P.hour % 24;
const wday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(P.weekday); // 0 = Sonntag
const add = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mon = iso => { const d = new Date(`${iso}T12:00:00Z`); return add(iso, -((d.getUTCDay() + 6) % 7)); };
const dm = iso => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const wd = iso => WD[new Date(`${iso}T12:00:00Z`).getUTCDay()];
const wkName = k => `Woche ${dm(k)} bis ${dm(add(k, 6))}`;
// Frist zum Abstimmen: Freitag vor der Woche, 12 Uhr (wie DP_FR_H in der App)
const fristOver = k => today > add(k, -3) || (today === add(k, -3) && hour >= 12);

// Daten liegen als JSON-Text im Feld j, große Dokumente in Teilen (__p0, __p1 …)
async function readDoc(path) {
  const s = await db.doc(path).get(); if (!s.exists) return null;
  const v = s.data() || {};
  if (v.parts) { let j = ''; for (let i = 0; i < v.parts; i++) j += ((await db.doc(`${path}__p${i}`).get()).data() || {}).j || ''; try { return JSON.parse(j); } catch { return null; } }
  if (typeof v.j === 'string') { try { return JSON.parse(v.j); } catch { return null; } }
  return v;
}

const main = (await readDoc('plan/main')) || {};
const av = {};
for (const d of (await db.collection('plan').get()).docs) if (d.id.startsWith('av_')) av[d.id.slice(3)] = (await readDoc(`plan/${d.id}`)) || {};
const team = Object.fromEntries((await db.collection('team').get()).docs.map(d => [d.id, d.data() || {}]));
const tokens = {};
for (const d of (await db.collection('push').get()).docs) if (d.id !== '_state') { const t = (d.data() || {}).tokens; if (Array.isArray(t) && t.length) tokens[d.id] = t; }
const stRef = db.doc('push/_state');
const st = (await stRef.get()).data() || {};
const first = !st.init;
st.ev = Array.isArray(st.ev) ? st.ev : []; st.pub = st.pub || {}; st.fr = st.fr || {}; st.adm = st.adm || {};

const events = (Array.isArray(main.list) ? main.list : []).filter(e => e && e.id && e.date && (e.to || e.date) >= today);
const news = (Array.isArray(main.news) ? main.news : []).filter(x => x && x.t && x.x);
const wk = main.wk || {};
const allUids = Object.keys(tokens);
const admins = allUids.filter(u => ['admin', 'dev'].includes((team[u] || {}).role));
const first1 = s => String(s || '').split(' ')[0];

async function send(uids, title, body, tag) {
  const list = [...new Set(uids)].flatMap(u => (tokens[u] || []).map(t => [u, t]));
  console.log(`→ ${title} | ${body} | ${list.length} Geräte`);
  if (DRY || !list.length) return;
  for (let i = 0; i < list.length; i += 500) {
    const part = list.slice(i, i + 500);
    const res = await fcm.sendEachForMulticast({ tokens: part.map(x => x[1]), notification: { title, body },
      webpush: { fcmOptions: { link: LINK }, notification: { icon: ICON, badge: ICON, tag: tag || undefined } } });
    // abgemeldete Geräte aufräumen
    await Promise.all(res.responses.map((r, j) => !r.success && /registration-token-not-registered|invalid-argument|invalid-registration-token/.test(r.error?.code || '')
      ? db.doc(`push/${part[j][0]}`).update({ tokens: FieldValue.arrayRemove(part[j][1]) }).catch(() => {}) : null));
  }
}

if (first) {
  // Beim allerersten Lauf nur merken, was schon da ist, damit keine alten Sachen verschickt werden
  st.ev = events.map(e => e.id); st.n = Math.max(0, ...news.map(x => x.t));
  Object.keys(wk).forEach(k => { if (wk[k] && wk[k].pub) st.pub[k] = wk[k].pub; });
  st.init = Date.now();
  console.log('Erster Lauf, Stand gemerkt.');
} else {
  // 1. Neue Termine im Dienstplan
  const nw = events.filter(e => !st.ev.includes(e.id));
  if (nw.length) {
    await send(allUids, nw.length === 1 ? 'Neuer Termin im Dienstplan' : `${nw.length} neue Termine im Dienstplan`,
      nw.slice(0, 3).map(e => `${e.name || 'Termin'} am ${wd(e.date)} ${dm(e.date)}`).join(', ') + (nw.length > 3 ? ' und mehr' : '') + '. Trag ein, wann du kannst.', 'ev');
    st.ev = [...new Set([...st.ev, ...nw.map(e => e.id)])];
  }
  st.ev = st.ev.slice(-400);

  // 2. Neue Infos von Robin und Co.
  const nn = news.filter(x => x.t > (st.n || 0)).sort((a, b) => a.t - b.t);
  for (const x of nn) await send(allUids.filter(u => u !== x.uid), `Info${x.by ? ' von ' + first1(x.by) : ''}`, x.x.length > 180 ? x.x.slice(0, 180) + ' …' : x.x, 'news');
  if (nn.length) st.n = Math.max(...nn.map(x => x.t));

  // 3. Dienstplan fertig: jeder Eingeteilte bekommt seine Schichten
  for (const k of Object.keys(wk)) {
    const pub = wk[k] && wk[k].pub; if (!pub || st.pub[k] === pub) continue;
    const inWk = events.filter(e => mon(e.date) === k);
    for (const u of allUids) {
      const mine = inWk.filter(e => Array.isArray(e.as) && e.as.includes(u));
      if (mine.length) await send([u], 'Du bist eingeteilt', mine.map(e => `${wd(e.date)} ${dm(e.date)}${e.beg ? ' ab ' + e.beg : ''}, ${e.name || 'Termin'}`).join('. '), 'sh' + k);
    }
    st.pub[k] = pub;
  }

  // 4. Erinnerung zum Abstimmen: Donnerstag ab 18 Uhr bis Freitag 12 Uhr, nur wer noch nicht alles beantwortet hat
  const weeks = [...new Set(events.map(e => mon(e.date)))].filter(k => !(wk[k] && wk[k].pub) && !fristOver(k));
  for (const k of weeks) {
    const fr = add(k, -3), th = add(k, -4);
    if (!((today === th && hour >= 18) || (today === fr && hour < 12))) continue;
    const inWk = events.filter(e => mon(e.date) === k);
    st.fr[k] = st.fr[k] || [];
    for (const u of allUids) {
      if (st.fr[k].includes(u)) continue;
      const ans = (av[u] || {}).ev || {};
      const open = inWk.filter(e => !ans[e.id]).length;
      if (open) await send([u], 'Noch bis Freitag 12 Uhr abstimmen', `${open === 1 ? 'Ein Termin ist' : open + ' Termine sind'} in der ${wkName(k)} noch offen. Tipp an, wann du kannst.`, 'fr' + k);
      st.fr[k].push(u);
    }
  }

  // 5. Für Admins: Abstimmung vorbei, jetzt einteilen
  for (const k of [...new Set(events.map(e => mon(e.date)))]) {
    if ((wk[k] && wk[k].pub) || !fristOver(k) || st.adm['pub_' + k]) continue;
    await send(admins, 'Abstimmung vorbei', `Jetzt die ${wkName(k)} einteilen und auf „Dienstplan fertig“ tippen.`, 'adm' + k);
    st.adm['pub_' + k] = Date.now();
  }

  // 6. Für Admins: Freitag ab 10 Uhr, Termine für die übernächste Woche bis Montag eintragen
  if (wday === 5 && hour >= 10) {
    const k = add(mon(today), 14);
    if (!st.adm['ev_' + k]) {
      const n = events.filter(e => mon(e.date) === k).length;
      await send(admins, 'Termine eintragen', `Bis Montag alle Termine für die ${wkName(k)} eintragen. ${n === 1 ? 'Ein Termin steht' : n ? n + ' Termine stehen' : 'Noch kein Termin steht'} schon drin.`, 'adm' + k);
      st.adm['ev_' + k] = Date.now();
    }
  }
}

// Alte Merker wegräumen
const old = add(today, -21);
for (const o of [st.pub, st.fr]) for (const k of Object.keys(o)) if (k < old) delete o[k];
for (const k of Object.keys(st.adm)) if (k.slice(-10) < old) delete st.adm[k];
if (!DRY) await stRef.set(st);
console.log('fertig', today, `${hour} Uhr`, `${allUids.length} Personen mit Push`);
