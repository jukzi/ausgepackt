// Ablauf, Regeln, Zeichnung. Zeichenfläche: 2340 Einheiten hoch, x = 0 in der Mitte.
const $ = i => document.getElementById(i), html = document.documentElement, cv = $('c'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PI2 = Math.PI * 2;
const eur = n => Math.round(n).toLocaleString('de') + ' €', clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
const byId = Object.fromEntries([...DING, ...FUND].map(d => [d.id, d])), HEART = k => `<svg viewBox="0 0 24 24" class="${k}"><path d="M12 21C5 15.500 2 12 2 8.200A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.200C22 12 19 15.500 12 21z"/></svg>`;

// ---------- Spielstand ----------
let G = { geld: 0, best: 0, laeufe: 0, dinge: {}, neu: {}, up: {}, quests: [], stufe: {}, tag: { d: '', best: 0, serie: 0 }, seen: {}, fund: {}, fneu: {} };
try { const s = JSON.parse(localStorage.getItem('ap-stand')); if (s && typeof s === 'object') G = { ...G, ...s }; } catch {}
const save = () => { try { localStorage.setItem('ap-stand', JSON.stringify(G)); } catch {} };
const up = id => G.up[id] || 0, price = u => Math.round(u.p * u.k ** up(u.id) / 50) * 50, sterne = n => n >= 8 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function fillQuests() { while (G.quests.length < 3) { const have = G.quests.map(q => q.k), free = QUEST.filter(q => !have.includes(q[0]) && q[0] !== G.lastQ), q = free[Math.random() * free.length | 0], s = Math.min(q[2].length - 1, G.stufe[q[0]] || 0); G.quests.push({ k: q[0], n: q[2][s], s, i: 0 }); } }
const qText = q => QUEST.find(x => x[0] === q.k)[1](q.n), qPay = q => [250, 700, 2000][q.s];
function count(k, n = 1, abs) { for (const q of G.quests) if (q.k === k && q.i < q.n) { q.i = abs ? Math.max(q.i, n) : q.i + n; if (q.i >= q.n) { q.i = q.n; msg('Auftrag erfüllt!'); Ton.fx('kasse', { v: .5 }); } } }

// ---------- Fundstücke ----------
// G.fund zählt je Stück die freigelegten Fakten, G.fneu merkt sich ungelesene Stücke
const FAKTEN = FUND.reduce((a, d) => a + d.fakten.length, 0), frei = d => Math.min(d.fakten.length, G.fund[d.id] || 0), alleFrei = () => FUND.reduce((a, d) => a + frei(d), 0);
const farbe = d => d.fund ? 4 : d.r;
// Das nächste Stück steht früh fest, damit sein Bild rechtzeitig geladen ist. Unbekanntes und Unvollständiges kommt zuerst
function waehleFund() { const offen = FUND.filter(d => frei(d) < d.fakten.length && !R.fund.some(f => f.d === d)), neu = offen.filter(d => !frei(d)), L = neu.length && (Math.random() < .6 || neu.length === offen.length) ? neu : offen.length ? offen : FUND; R.naechster = L[Math.random() * L.length | 0]; img('i_' + R.naechster.id); }
function sichern(d) { const a = frei(d), b = Math.min(d.fakten.length, a + (a ? 1 : 3)); if (b > a) { G.fund[d.id] = b; G.fneu[d.id] = 1; R.fund.push({ d, i: a }); msg(a ? 'Neuer Fakt freigelegt' : 'Neu in der Wunderkammer'); } count('fund'); save(); }
// Weiche Trennstellen für lange Namen in schmalen Kacheln
const trenn = n => n.replace(/(Himmels|Mecha|Astro|Schach|Reichs|Magde|Leeuwen|König|Portland|Mont|Rechen)(?=[a-zà-ü]{4})/, '$1\u00AD').replace(/(nis|Anti|Halb|Mikro)(?=mus|ky|ku|sk)/g, '$1\u00AD');
const faktHtml = f => `<img src="img/i_${f.d.id}.webp" alt=""><span><b>${f.d.n}</b>${f.d.fakten[f.i]}</span>`;

// ---------- Bilder ----------
const IMG = {}; let total = 0, ready = 0;
function img(n, ext = 'webp') { if (IMG[n]) return IMG[n]; const i = new Image(); i.src = `img/${n}.${ext}`; return IMG[n] = i; }
async function loadAll(list) { total = list.length; let k = 0; const w = async () => { while (k < list.length) { const i = img(list[k++]); try { await i.decode(); } catch { await new Promise(r => { if (i.complete) r(); else i.onload = i.onerror = r; }); } ready++; $('load').querySelector('u').style.transform = `scaleX(${ready / total})`; } }; await Promise.all([w(), w(), w(), w(), w(), w()]); }
const ok = i => i && i.complete && i.naturalWidth;
const glow = (rgb, s = 256) => { const k = document.createElement('canvas'); k.width = k.height = s; const x = k.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.3, `rgba(${rgb},.42)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, s, s); return k; };
const GLOW = RRGB.map(r => glow(r)), FLAME = glow('255,150,60'), DARK = glow('14,5,3'), RED = glow('255,40,30');
const RAYS = RRGB.map(rgb => { const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d'); x.translate(256, 256); for (let i = 0; i < 17; i++) { const g = x.createRadialGradient(0, 0, 20, 0, 0, 256); g.addColorStop(0, `rgba(${rgb},.75)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); const a = i * PI2 / 17 + Math.sin(i * 7) * .1, w = .05 + (i * 37 % 10) * .012; x.arc(0, 0, 256, a, a + w); x.fill(); } return k; });

// ---------- Kiste ----------
// Jeder Lauf packt aus einer eigenen Kiste mit 60 Dingen aus, gut die Hälfte davon noch nicht gefunden. So müssen nie alle Bilder auf einmal geladen werden.
// Die nächste Kiste steht immer schon fest und lädt im Hintergrund. Der Tageslauf hat für alle dieselbe.
const FACH = [[d => d.gut && d.r === 0, 14], [d => d.gut && d.r === 1, 11], [d => d.gut && d.r === 2, 7], [d => d.gut && d.r === 3, 4], [d => !d.gut && !d.f, 18], [d => d.f, 6]];
const tagSaat = () => [...day()].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7), da = d => ok(IMG['i_' + d.id]);
function packKiste(rnd, frei) {
  const K = [], misch = L => L.map(d => [rnd(), d]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const [f, n] of FACH) { let L = misch(DING.filter(d => f(d) && !K.includes(d))); if (!frei) { const neu = L.filter(d => !G.dinge[d.id]), alt = L.filter(d => G.dinge[d.id]), a = Math.min(alt.length, Math.max(n - neu.length, Math.round(n * .45))); L = [...neu.slice(0, n - a), ...alt.slice(0, a)]; } K.push(...L.slice(0, n)); }
  for (const d of K.filter(d => d.f)) { const e = byId[d.id.slice(0, -1)]; if (e && !K.includes(e)) K.push(e); } // zu jeder Fälschung auch das Original
  return K;
}
const bilder = d => d.ohneR ? ['i_' + d.id] : ['i_' + d.id, 'r_' + d.id];
let KISTE = [], KISTE2 = packKiste(Math.random), holt = [], holer = 0;
// Holt Bilder der Reihe nach im Hintergrund, höchstens vier zugleich, damit Ton und Oberfläche nicht warten
function hole(L, vorn) { L = L.flatMap(bilder).filter(n => !IMG[n]); holt = vorn ? [...L, ...holt] : [...holt, ...L]; while (holer < 4 && holt.length) { holer++; (async () => { while (holt.length) { const n = holt.shift(); if (IMG[n]) continue; const i = img(n); await new Promise(r => { if (i.complete) r(); else { i.addEventListener('load', r); i.addEventListener('error', r); } }); } holer--; })(); } }
function neueKiste() { KISTE2 = packKiste(Math.random); hole(KISTE2); }

// ---------- Lauf ----------
let R = null, mode = 'home', T = 0, tw = [], parts = [], scraps = [], shake = 0, flash = 0, flashC = 0, drag = null, cur = null, thrown = [], hitStop = 0, J = null; // J: laufende Verfolgungsjagd, siehe jagd.js
const ITEMY = 880, FOOT = 1712;
const E = { out: t => 1 - (1 - t) ** 3, in: t => t * t, back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, lin: t => t };
const tween = (d, f, e = 'out', done) => { const o = { t: 0, d, f, e: E[e], done }; tw.push(o); return o; };
const mulberry = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function start(daily) {
  const seed = daily ? tagSaat() : Math.random() * 1e9 | 0; KISTE = daily ? packKiste(mulberry(seed ^ 77), 1) : KISTE2; hole(KISTE, 1);
  R = { daily, rnd: mulberry(seed), P: { zeit: 1 + up('zeit') * .05, leben: 3 + up('leben'), glueck: 1 + up('glueck') * .2, riss: 0, schrott: 1, lade: 0, schutz: 0, oma: 0, blick: 0, wert: 1 + up('wert') * .1, serie: 0 }, geld: 0, shown: 0, n: 0, serie: 0, maxSerie: 0, lade: 0, rausch: 0, neu: [], last: [], perks: {}, junk: 0, over: 0, rec: G.best, fund: [], ohne: 0, gezeigt: 0 }; waehleFund();
  if (daily) { const g = G.tag; if (g.d !== day()) { g.serie = g.d === day(-1) ? g.serie + 1 : 1; g.d = day(); g.best = 0; const b = 200 * Math.min(7, g.serie); G.geld += b; R.bonus = b; } R.rec = g.best; }
  tw = []; parts = []; scraps = []; thrown = []; cur = null; mode = 'play'; screen(''); Ton.scene(false); hud(); save();
  if (up('start')) perks('Dein Frühstart'); else next();
  if (R.bonus) msg(`Tagesbonus: ${eur(R.bonus)}`);
}
// Im normalen Lauf nur, was schon geladen ist; reicht das nicht, helfen Bilder aus früheren Kisten aus. Der Tageslauf wartet lieber kurz, damit er für alle gleich bleibt
function vorrat(f) { const K = KISTE.filter(f); if (R.daily) return K; let L = K.filter(da); if (L.length < 3) L = DING.filter(d => f(d) && da(d)); return L.length ? L : K; }
function pickItem() {
  const r = R.rnd, n = R.n; let pool, gut = r() < .52;
  if (R.junk > 2) gut = true; if (R.junk < -3) gut = false;
  if (gut) { const g = R.P.glueck, w = [52, 30, 13 * g, 3.5 * g]; if (n < 6) w[3] = 0; let x = r() * w.reduce((a, b) => a + b), k = 0; while (k < 3 && (x -= w[k]) > 0) k++; pool = vorrat(d => d.gut && d.r === k); }
  else { const f = n < 7 ? 0 : Math.min(.42, .12 + n * .009); const falsch = r() < f; pool = vorrat(d => !d.gut && d.f === falsch); }
  // Möglichst nichts doppelt: die letzten 25 aussparen, sonst wenigstens die letzten 5
  let p = pool.filter(d => !R.last.includes(d.id)); if (!p.length) p = pool.filter(d => !R.last.slice(0, 5).includes(d.id)); if (!p.length) p = pool; const d = p[r() * p.length | 0]; R.last = [d.id, ...R.last].slice(0, 25); R.junk = gut ? Math.min(0, R.junk) - 1 : Math.max(0, R.junk) + 1; return d;
}
function make() {
  const r = R.rnd, n = ++R.n; let k = r() * 6 | 0, art = '', d = pickItem(), x = r();
  if (n === 5 && !G.seen.oma) x = .01; if (n === 8 && !G.seen.tick) x = .2;
  if (n > 3) { if (x < .12) { art = 'oma'; k = 8; } else if (x > .19 && x < .28) { art = 'tick'; k = 7; } else if (x > .96 && n > 8) { art = 'gold'; k = 6; const w = vorrat(q => q.gut && q.r >= 2); d = w[r() * w.length | 0]; } }
  // Fundstück: im Schnitt etwa jedes neunte Päckchen, das allererste sicher als sechstes. Der Zufallswert wird immer gezogen, damit der Tageslauf für alle gleich bleibt
  const y = r(); R.ohne++; if ((!art || art === 'oma') && n > 3 && ok(img('i_' + R.naechster.id)) && (R.ohne > 11 || R.ohne > 3 && y < .17 || n >= 6 && !Object.keys(G.fund).length && !R.ohneErst)) { d = R.naechster; R.ohne = 0; R.ohneErst = 1; waehleFund(); }
  const need = art === 'tick' ? 9 : Math.max(1, (k === 6 ? 4 : 2 + (r() < .45)) - R.P.riss), t = Math.max(1, 6 * .971 ** n) * R.P.zeit;
  for (const q of k === 7 ? [0] : [0, 1, 2, 3]) img(`g${k}_${q}`); [img('i_' + d.id), ...d.fund || d.ohneR ? [] : [img('r_' + d.id)]].forEach(i => i.decode && i.decode().catch(() => {}));
  return { k, art, d, need, left: need, st: 0, ph: 'drop', y: -1500, sx: 1, sy: 1, rot: 0, x: 0, max: art === 'tick' ? 3.2 : t, t: art === 'tick' ? 3.2 : t, age: 0, show: 0, spin: 0, ix: 0, iy: ITEMY, is: 1, ga: 1, heat: 0 };
}
function next() {
  if (mode !== 'play') return; const g = cur = make(), i = img('i_' + g.d.id);
  if (ok(i)) return fallen(g);
  // Bild fehlt noch: das Päckchen kommt, sobald es da ist, spätestens nach drei Sekunden mit einem anderen Ding
  let los = 0; const ab = () => { if (los++) return; if (!ok(i)) { const L = DING.filter(d => d.gut === g.d.gut && da(d)); if (L.length) g.d = L[Math.random() * L.length | 0]; } if (cur === g) fallen(g); };
  i.addEventListener('load', ab); i.addEventListener('error', ab); setTimeout(ab, 3000); if (i.complete) ab();
}
function fallen(g) {
  tween(.24, t => g.y = -1500 * (1 - t), 'in', () => { if (g.ph !== 'drop') return; g.ph = 'wrapped'; shake = Math.max(shake, .35); Ton.fx('land', { v: .8 }); tween(.28, t => { const s = Math.sin(t * PI2) * .07 * (1 - t); g.sx = 1 + s; g.sy = 1 - s; }, 'lin'); if (g.q) rip(0, -1); });
  if (g.art === 'tick') { g.snd = Ton.fx('uhr', { v: .9, len: 3.4 }); msg('Es tickt! Ungeöffnet weg damit', 1); if (!G.seen.tick) { G.seen.tick = 1; g.max = g.t = 7; } }
  else if (g.art === 'oma') { msg(''); if (!G.seen.oma) { G.seen.oma = 1; g.max = g.t = 9; } } else if (g.art === 'gold') msg('Goldpapier!'); else msg('');
  hint();
}
function rip(dx, dy) {
  const g = cur; if (mode !== 'play' || !g) return; if (g.ph === 'drop') { if (g.art !== 'tick') g.q = 1; return; } if (g.ph !== 'wrapped') return;
  if (g.art === 'tick') return boom();
  g.left = R.rausch > 0 ? 0 : g.left - 1; const done = g.left <= 0; g.st = done ? 3 : Math.max(g.st + 1, 3 - g.left); g.st = Math.min(g.st, done ? 3 : 2);
  Ton.fx('rip' + (1 + (Math.random() * 3 | 0)), { v: .9, rate: .9 + Math.random() * .25 }); buzz(14); shake = Math.max(shake, .3); if (!calm) hitStop = .025;
  const n = calm ? 2 : done ? 7 : 4; for (let i = 0; i < n; i++) scraps.push({ k: g.k, q: Math.random() * 4 | 0, x: (Math.random() - .5) * 480, y: 1330 + (Math.random() - .5) * 340, vx: dx * 900 + (Math.random() - .5) * 1500, vy: -700 - Math.random() * 1100 + dy * 500, a: Math.random() * 6, w: (Math.random() - .5) * 12, f: Math.random() * 6, fw: 5 + Math.random() * 9, s: 170 + Math.random() * 190, t: 1.500 });
  dust(8, 0, 1300); tween(.15, t => { const s = Math.sin(t * Math.PI) * .055; g.sx = 1 + s; g.sy = 1 - s; g.rot = Math.sin(t * Math.PI) * dx * .05; }, 'lin');
  if (done) open(g);
}
function open(g) {
  g.ph = 'opening'; const r = g.d.r, slow = r >= 2 && R.rausch <= 0; g.t = Math.max(g.t, g.max * .45); if (slow) { Ton.fx('spannung', { v: .55, rate: 1.9 }); hint(); }
  tween(slow ? .5 : .1, t => { g.heat = t; if (slow) shake = Math.max(shake, t * .3); }, 'lin', () => {
    if (mode !== 'play' || cur !== g) return; Ton.fx('box', { v: .7, rate: 1.35 }); Ton.fx('glanz' + r, { v: .75 }); flash = [.25, .4, .7, 1][r]; flashC = farbe(g.d); if (r > 1) { shake = .8; buzz([20, 20, 40]); }
    dust([10, 18, 36, 70][r], 0, 1250, farbe(g.d)); g.is = .3; g.iy = 1330; tween(.16, t => { g.ga = 1 - t; g.sy = 1 - t * .25; g.sx = 1 + t * .08; }, 'lin');
    g.ph = 'show'; g.pop = 0; tween(.36, t => { g.pop = t; g.is = .3 + .7 * t; g.iy = 1330 + (ITEMY - 1330) * t; }, 'back', () => { g.pop = 1; }); const e = $('card'); e.style.setProperty('--r', RCOL[farbe(g.d)]); e.children[0].textContent = g.d.fund ? 'Fundstück' : g.art === 'oma' ? 'Von Oma, also behalten' : R.P.blick && g.d.f ? 'Fälschung!' : RAR[r]; e.children[1].textContent = g.d.n; e.children[2].textContent = g.d.t; e.classList.add('on'); hint();
  });
}
const mult = () => Math.min(6, 1 + (R.serie / 5 | 0)) * (R.rausch > 0 ? 2 : 1);
function sort(dir) {
  const g = cur; if (mode !== 'play' || !g) return; if (g.ph === 'wrapped' && g.art === 'tick') { if (dir > 0) return msg('Nach links!', 1); defuse(g); return; }
  if (g.ph !== 'show') { if (g.ph === 'wrapped') $('hint').textContent = 'Erst aufreißen'; return; }
  const keep = dir > 0, d = g.d, good = g.art === 'oma' ? keep : keep === !!d.gut; $('card').classList.remove('on'); hot(0); drag = null; g.ph = 'gone'; Ton.fx('wusch', { v: .6, rate: keep ? 1.1 : .9 });
  const x0 = g.ix, y0 = g.iy; thrown.push(g); tween(.24, t => { g.ix = x0 + dir * weit() * t; g.iy = y0 + 160 * t * t - Math.sin(t * 3) * 60; g.ir = dir * t * .9; }, 'in', () => thrown.splice(thrown.indexOf(g), 1)); cur = null;
  if (g.art === 'oma' && !good && R.P.leben > 0 && jagdBereit()) return jagdStart();
  if (good) right(g, keep); else wrong(keep ? `${d.n}? Behalten?` : `${d.n} war toll!`);
  after();
}
function defuse(g) { g.ph = 'gone'; g.snd && g.snd.stop(); hot(0); drag = null; Ton.fx('wusch', { v: .8 }); thrown.push(g); tween(.26, t => { g.x = -weit() * t; g.rot = -t * .5; }, 'in', () => thrown.splice(thrown.indexOf(g), 1)); cur = null; msg(''); right(g, false); count('tick'); after(); }
function boom() { const g = cur; if (!g) return; g.ph = 'gone'; g.snd && g.snd.stop(); cur = null; flash = 1.300; flashC = 3; shake = 1.600; Ton.fx('boom', { v: 1 }); dust(60, 0, 1350, 3); for (let i = 0; i < 14; i++) scraps.push({ k: 7, q: i % 4, x: 0, y: 1350, vx: (Math.random() - .5) * 3400, vy: -600 - Math.random() * 2200, a: i, w: (Math.random() - .5) * 20, f: i, fw: 12, s: 240, t: 1.6 }); wrong('Bumm!'); after(); }
function right(g, keep) {
  const d = g.d, tick = g.art === 'tick', fast = !tick && g.show < .85 && g.show > 0; R.serie++; R.maxSerie = Math.max(R.maxSerie, R.serie); count('serie', R.serie, 1); count('pack', R.n, 1);
  let v = keep ? WERT[d.gut ? d.r : 0] : tick ? 30 : 6 * R.P.schrott; if (keep && d.gut) v *= 1 + .2 * sterne(G.dinge[d.id] || 0); if (g.art === 'oma') { v += 20 + R.P.oma; count('oma'); }
  v = Math.round(v * R.P.wert * mult()); R.geld += v; count('geld', R.geld, 1);
  if (d.fund) sichern(d); else if (!tick) { const was = G.dinge[d.id] || 0; if (keep || !d.gut) { G.dinge[d.id] = was + 1; if (!was) { R.neu.push(d.id); G.neu[d.id] = 1; } else if (sterne(was + 1) > sterne(was)) msg(`${d.n}: neuer Stern!`); } }
  if (keep && d.gut) { if (d.r >= 1) count('selten'); if (d.r >= 2) count('episch'); } if (fast) { count('blitz'); }
  Ton.fx('ding', { v: .42, semi: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24][Math.min(10, R.serie - 1)] - 5 }); Ton.fx(keep && d.r > 1 ? 'muenzen' : 'muenze', { v: keep ? .5 : .28 }); buzz(18);
  float(`+${eur(v)}`, d.r > 1 && keep ? 'gold xl' : keep ? 'gold' : '', keep ? 70 : 30, 47); coins(keep ? [6, 9, 16, 34][d.gut ? d.r : 0] : 3, keep ? 360 : -360);
  if (R.serie % 10 === 0) float(`${R.serie}er-Serie!`, '', 50, 30); else if (fast && R.rausch <= 0) float('Blitz!', '', keep ? 74 : 26, 54);
  if (R.rausch <= 0) { R.lade += (fast ? 1.6 : 1) * (1 + R.P.lade); if (R.lade >= 14) { R.lade = 0; R.rausch = R.rMax = 7 + up('rausch'); html.classList.add('rausch'); float('Rausch!', 'gold xl', 50, 38); msg('Alles doppelt, ein Riss genügt'); Ton.fx('glanz3', { v: .8 }); Ton.fx('jubel', { v: .7 }); flash = 1; flashC = 3; buzz([30, 30, 60]); count('rausch'); } }
  if (R.rec > 0 && R.geld > R.rec && !R.over) { R.over = 1; float('Neuer Rekord!', 'gold xl', 50, 24); Ton.fx('jubel', { v: .8 }); dust(60, 0, 800, 3); }
  level(); hud();
}
function wrong(t) {
  Ton.fx('fehler', { v: .9 }); buzz([60, 40, 60]); shake = Math.max(shake, 1.100); R.hurt = 1; float(t, 'bad', 50, 36);
  if (R.P.schutz) { R.P.schutz--; msg('Der Kassenbon rettet dich'); } else { R.P.leben--; R.serie = R.P.serie ? R.serie >> 1 : 0; R.lade = R.P.serie ? R.lade / 2 : 0; }
  level(); hud();
}
function after() {
  msgT > 0 || msg('');
  if (R.P.leben <= 0) { mode = 'over'; Ton.level(0); setTimeout(finish, 900); return; }
  if (R.n % 10 === 0) { mode = 'wait'; tween(.55, () => {}, 'lin', () => perks(`${R.n} Päckchen geschafft`)); } else tween(R.rausch > 0 ? .02 : .07, () => {}, 'lin', next);
}
const level = () => Ton.level(R.rausch > 0 ? 1 : R.serie < 3 ? 0 : Math.min(.85, .35 + R.serie * .035));
function perks(info) {
  mode = 'perks'; drag = null; const p = PERK.filter(k => (R.perks[k.id] || 0) < (k.max || 99)).sort(() => R.rnd() - .5).slice(0, 3); $('pInfo').textContent = info; const f = R.fund[R.fund.length - 1]; $('pF').hidden = R.fund.length <= R.gezeigt; if (f && !$('pF').hidden) $('pF').innerHTML = faktHtml(f); R.gezeigt = R.fund.length; $('pList').replaceChildren(...p.map(k => { const b = document.createElement('button'); b.innerHTML = `<b>${k.n}</b><span>${k.t}</span>`; b.onclick = () => { if (mode !== 'perks') return; Ton.fx('kasse', { v: .45 }); k.f(R.P); R.perks[k.id] = (R.perks[k.id] || 0) + 1; mode = 'play'; screen(''); hud(); next(); }; return b; })); screen('perks', true); if ($('perks').scrollHeight > $('perks').clientHeight) $('pF').hidden = true; Ton.fx('blatt', { v: .6 });
}
function finish(quit) {
  if (!R || mode === 'end' || mode === 'home') return; mode = 'end'; J = null; html.classList.remove('rausch', 'low', 'jagd'); const rec = R.geld > R.rec && R.geld > 0; G.geld += R.geld; G.laeufe++; neueKiste(); G.best = Math.max(G.best, R.geld); if (R.daily) G.tag.best = Math.max(G.tag.best, R.geld);
  const L = ligaLauf(R.geld, rec); $('eR').innerHTML = `${L.marke ? L.marke === 1 ? 'Du führst! ' : `Top ${L.marke}! ` : ''}Platz ${zahl(L.rang)}<span class="${L.diff < 0 ? 'ab' : 'auf'}">${L.diff > 5000 ? '' : pfeil(L.diff)}</span><small>+${L.plus} Punkte in der Rangliste</small>`; $('eR').classList.toggle('lit', !!L.marke); if (L.marke) Ton.fx('jubel', { v: .7, at: .9 });
  const near = !rec && R.rec && R.geld > R.rec * .6; $('eT').textContent = rec ? 'Neuer Rekord!' : near ? `Nur ${eur(R.rec - R.geld)} bis zum Rekord` : R.daily ? 'Tageslauf vorbei' : 'Ausgepackt'; $('eB').textContent = `${R.n} Päckchen, beste Serie ${R.maxSerie}`;
  const f = R.fund[0]; $('eF').hidden = !f; if (f) { $('eF').innerHTML = faktHtml(f); $('eF').dataset.f = f.d.id; }
  $('eNew').innerHTML = f ? '' : R.neu.slice(0, 3).map(id => `<figure><img src="img/i_${id}.webp" alt="">${byId[id].n}</figure>`).join(''); if (R.neu.length) $('eB').textContent += `. ${R.neu.length} neu in der Sammlung`;
  const done = G.quests.filter(q => q.i >= q.n); let pay = 0; for (const q of done) { pay += qPay(q); G.stufe[q.k] = (G.stufe[q.k] || 0) + 1; G.lastQ = q.k; } G.geld += pay; G.quests = G.quests.filter(q => q.i < q.n); const open = [...G.quests].sort((a, b) => b.i / b.n - a.i / a.n)[0];
  $('eQ').innerHTML = done.map(q => `<div class="q"><b>+${eur(qPay(q))}</b><span>${qText(q)}</span></div>`).join('') || (open ? quest(open) : ''); for (const q of G.quests) if (QUEST.find(x => x[0] === q.k)[3]) q.i = 0; fillQuests(); save();
  const can = UPG.filter(u => up(u.id) < u.max && price(u) <= G.geld); $('eShop').textContent = can.length ? `${eur(G.geld)} in der Kasse: Verbesserung kaufen` : `${eur(G.geld)} in der Kasse`; $('eShop').classList.toggle('lit', !!can.length);
  const t0 = performance.now(), v = R.geld; (function up2() { const t = clamp((performance.now() - t0) / 800); $('eS').textContent = eur(v * E.out(t)); passt($('eS')); if (t < 1 && mode === 'end') requestAnimationFrame(up2); })(); if (v) Ton.fx('muenzen', { v: .6 }); if (rec) Ton.fx('jubel', { v: .7, at: .7 }); screen('end', quit !== true); Ton.scene(true);
}

// ---------- Anzeige ----------
let msgT = 0; function msg(t, long) { const m = $('msg'); if (t) m.textContent = t; m.classList.toggle('on', !!t); msgT = t ? long ? 2.500 : 1.600 : 0; }
function float(t, k, x, y) { const b = document.createElement('b'); b.textContent = t; b.className = k; b.style.left = x + '%'; b.style.top = y + '%'; $('fx').append(b); setTimeout(() => b.remove(), 1300); }
function hud() {
  $('hearts').innerHTML = Array.from({ length: Math.max(R.P.leben, 0) }, () => HEART('')).join('') + (R.P.leben < 3 ? Array.from({ length: 3 - Math.max(0, R.P.leben) }, () => HEART('x')).join('') : '') + (R.P.schutz ? HEART('s') : '');
  $('rec').textContent = !R.rec ? '' : R.geld > R.rec ? 'Rekordlauf' : `Rekord ${eur(R.rec)}`; passt($('rec')); $('rush').querySelector('b').textContent = '×' + mult(); const s = $('score'); s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit');
}
function hint() { const g = cur, h = $('hint'); let t = ''; if (g && G.laeufe < 1 && R.n < 4) t = g.ph === 'show' ? 'Toll? Nach rechts. Schrott? Nach links.' : g.ph === 'opening' ? '' : 'Tippe oder wische zum Aufreißen'; h.textContent = t; }
function hot(x) { $('yes').classList.toggle('hot', x > .5); $('no').classList.toggle('hot', x < -.5); }
let sheetFrom = 'home';
// Verkleinert einzeilige Schrift, bis sie in ihre Box passt. Schrittweise, weil die iOS-App bei großer Systemschrift jede gesetzte Größe noch einmal vergrößert
function passt(e) { e.style.fontSize = ''; let f = parseFloat(getComputedStyle(e).fontSize); for (let i = 0; i < 12 && e.clientWidth && e.scrollWidth > e.clientWidth; i++) e.style.fontSize = (f *= Math.min(.95, e.clientWidth / e.scrollWidth)) + 'px'; }
const passtAlle = () => document.querySelectorAll('#score,#rec,#eS,#bank,#bins button,nav b,.big b').forEach(passt);
// Schutz vor Fehltippern: neue Buttons reagieren erst nach einer Pause und erst, wenn das schnelle Tippen aufgehört hat
let zu = null, zuBis = 0, zuTipp = false;
function sperre(e, ms) { if (zu) zu.classList.remove('zu'); zu = e; zuBis = performance.now() + ms; e.classList.toggle('zu', ms > 500); offen(); }
function offen() { if (!zu) return; const w = zuBis - performance.now(); if (w > 0) return setTimeout(offen, w + 5); zu.classList.remove('zu'); zu = null; }
addEventListener('pointerdown', () => { offen(); zuTipp = !!zu; if (zu) zuBis = Math.max(zuBis, performance.now() + 450); }, true);
addEventListener('click', e => { if (e.isTrusted && (zu || zuTipp) && e.target.closest('section')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
function screen(id, ruhig) { const neu = id && $(id).hidden; for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id; $('hud').hidden = !['play', 'perks', 'pause', 'wait', 'over', 'jagd'].includes(mode) || id === 'end'; if (id) { $('msg').classList.remove('on'); $('card').classList.remove('on'); } if (neu) sperre($(id), ruhig ? 1000 : 300); passtAlle(); }
function home() {
  ligaBesuch(); { const L = G.liga; $('hRang').innerHTML = !L.p ? 'Rangliste: noch ohne Platz' : `Rangliste: Platz ${zahl(L.rang)}<span class="ab">${L.von ? pfeil(L.diff) : ''}</span>${L.von ? `<small>${L.von} hat dich überholt</small>` : ''}`; save(); }
  mode = 'home'; R = null; cur = null; thrown = []; drag = null; html.classList.remove('rausch', 'low'); fillQuests(); Ton.scene(true); screen('home'); $('bank').textContent = eur(G.geld); passt($('bank')); $('best').textContent = G.best ? `Rekord ${eur(G.best)}` : 'Wie viel Bescherung schaffst du?';
  const t = G.tag, da = t.d === day(), n = da ? t.serie : t.d === day(-1) ? t.serie + 1 : 1; $('daily').textContent = da ? `Tageslauf, heute ${eur(t.best)}. Tag ${t.serie} in Folge` : `Tageslauf, Tag ${n}: ${eur(200 * Math.min(7, n))} Bonus`; $('daily').classList.toggle('lit', !da && G.laeufe > 0);
  const can = UPG.filter(u => up(u.id) < u.max && price(u) <= G.geld).length, nw = Object.keys(G.neu).length; $('nA').textContent = nw ? `${nw} neu` : `${Object.keys(G.dinge).length} von ${DING.length}`; const fn = Object.keys(G.fneu).length; $('nF').textContent = fn ? `${fn} neu` : `${alleFrei()} von ${FAKTEN} Fakten`; $('nS').textContent = can ? `${can} möglich` : 'Verbessern'; $('nQ').textContent = `${G.quests.length} offen`; for (const [k, v] of [['kammer', fn], ['album', nw], ['shop', can]]) document.querySelector(`nav [data-go=${k}]`).classList.toggle('lit', !!v);
}
const quest = q => `<div class="q"><b>${qText(q)}</b><span>${q.i.toLocaleString('de')} von ${q.n.toLocaleString('de')}, bringt ${eur(qPay(q))}</span><div class="bar"><i style="width:${q.i / q.n * 100}%"></i></div></div>`;
let zurueck = '';
function sheet(k, from, id) {
  if (from) { sheetFrom = from; zurueck = ''; } screen('sheet'); $('sheet').scrollTop = 0; const B = $('shB'); Ton.fx('blatt', { v: .5 });
  if (k === 'voll') { $('shT').textContent = 'Vollbild'; B.innerHTML = '<p>So spielst du auf dem iPhone ohne Browserleiste:</p><div class="wie">1. Tippe im Browser auf „Teilen“.</div><div class="wie">2. Wähle „Zum Home-Bildschirm“.</div><div class="wie">3. Starte „Ausgepackt“ über das neue Symbol.</div><p>Der Spielstand beginnt dort neu.</p>'; }
  if (k === 'kammer') {
    const n = alleFrei(); zurueck = ''; $('shT').textContent = 'Wunderkammer';
    B.innerHTML = `<div><p>${n} von ${FAKTEN} Fakten freigelegt</p><div class="bar"><i style="width:${n / FAKTEN * 100}%"></i></div></div>${n ? '' : '<div class="wie">Zwischen den Geschenken stecken echte Stücke der Weltgeschichte. Behalte sie, dann kannst du hier in Ruhe über sie lesen.</div>'}<div id="grid">${[...FUND].sort((a, b) => !!frei(b) - !!frei(a)).map(d => { const m = frei(d); return `<button ${m ? `data-f="${d.id}"` : 'disabled'} class="${m ? '' : 'no'}" style="--r:${m ? RCOL[4] : 'none'}"><img loading="lazy" src="img/i_${d.id}.webp" alt=""><span class="stars">${G.fneu[d.id] ? 'neu' : m ? `${m}/${d.fakten.length}` : ''}</span>${m ? trenn(d.n) : '???'}</button>`; }).join('')}</div>`;
  }
  if (k === 'fund') {
    const d = byId[id], m = frei(d), L = FUND.filter(frei), w = L[(L.indexOf(d) + 1) % L.length], rest = d.fakten.length - m; delete G.fneu[id]; save(); $('shT').textContent = trenn(d.n);
    B.innerHTML = `<div id="det"><img src="img/i_${d.id}.webp" alt=""><span>${d.t}</span></div><ul id="fak">${d.fakten.slice(0, m).map(x => `<li>${x}</li>`).join('')}</ul><p>${rest ? `Noch ${rest === 1 ? 'ein Fakt' : rest + ' Fakten'} verborgen. Finde das Stück wieder.` : 'Alle Fakten freigelegt'}</p>${w !== d ? `<button class="wide" data-f="${w.id}">Weiter: ${w.n}</button>` : ''}<p class="fine"><a href="${d.q}" target="_blank" rel="noopener">Quelle: Wikipedia</a></p>`;
  }
  if (k === 'rang') { $('shT').textContent = 'Rangliste'; B.innerHTML = ligaHtml(); const d = B.querySelector('.du'); if (d) requestAnimationFrame(() => $('sheet').scrollTo(0, d.offsetTop - $('sheet').clientHeight / 2)); }
  if (k === 'quests') { $('shT').textContent = 'Aufträge'; B.innerHTML = G.quests.map(quest).join(''); }
  if (k === 'shop') { $('shT').textContent = eur(G.geld); B.innerHTML = UPG.map(u => { const l = up(u.id), m = l >= u.max; return `<div class="up"><div><b>${u.n}</b><span>${u.t}</span><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div></div><button class="buy" data-u="${u.id}" ${m || price(u) > G.geld ? 'disabled' : ''}>${m ? 'Voll' : eur(price(u))}</button></div>`; }).join(''); }
  if (k === 'album') { $('shT').textContent = `Sammlung ${Object.keys(G.dinge).length}/${DING.length}`; const hab = d => G.neu[d.id] ? 2 : G.dinge[d.id] ? 1 : 0, L = [...DING].sort((a, b) => hab(b) - hab(a) || b.gut - a.gut || b.r - a.r); B.innerHTML = `<div id="det" hidden></div><div id="grid">${L.map(d => { const n = G.dinge[d.id] || 0; return `<button data-d="${d.id}" class="${n ? '' : 'no'}" style="--r:${n ? RCOL[d.r] : 'none'}"><img loading="lazy" src="img/i_${d.id}.webp" alt=""><span class="stars">${'★'.repeat(sterne(n))}</span>${n ? d.n : '???'}</button>`; }).join('')}</div><p class="fine">2, 4 und 8 Stück geben je einen Stern. Jeder Stern bringt bei tollen Geschenken 20 % mehr Geld.</p><p class="fine">Materialien und Möbel: Poly Haven (CC0). Geräusche: SFX Kit von Wyzowl (CC0). Instrumente: tonejs-instruments (CC BY 3.0). Schriften: Figtree und Unbounded (OFL). Lied: God Rest Ye Merry, Gentlemen, traditionell.</p>`; G.neu = {}; save(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Ton.init();
  if (b.dataset.go) return sheet(b.dataset.go, mode === 'end' ? 'end' : 'home');
  if (b.dataset.f) { if (b.id === 'eF') return sheet('fund', 'end', b.dataset.f); if ($('grid')) zurueck = 'kammer'; return sheet('fund', '', b.dataset.f); }
  if (b.dataset.u) { const u = UPG.find(x => x.id === b.dataset.u), p = price(u); if (p > G.geld || up(u.id) >= u.max) return; G.geld -= p; G.up[u.id] = up(u.id) + 1; save(); Ton.fx('kasse', { v: .7 }); buzz(25); const y = $('sheet').scrollTop; sheet('shop'); $('sheet').scrollTop = y; }
  if (b.dataset.d) { const d = byId[b.dataset.d], n = G.dinge[d.id] || 0, D = $('det'); Ton.fx('klick'); if (!n) return; D.hidden = false; D.innerHTML = `<img src="img/i_${d.id}.webp" alt=""><b>${d.n}</b><span>${d.t}</span><br>${d.gut ? RAR[d.r] : d.f ? 'Fälschung' : 'Unnütz'}, ${n}-mal gefunden`; $('sheet').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
});
const tap = (i, f) => $(i).addEventListener('click', f);
// Anleitung: vor dem allerersten Lauf von selbst, später über das Fragezeichen
let nachAnl = null;
function anleitung(dann) { nachAnl = dann; $('aGo').firstChild.textContent = dann ? 'Los geht’s' : 'Alles klar'; screen('anl'); $('anl').scrollTop = 0; }
const los = daily => G.laeufe || G.seen.anl ? start(daily) : anleitung(() => start(daily));
tap('hilfe', () => anleitung()); tap('aGo', () => { G.seen.anl = 1; save(); nachAnl ? nachAnl() : home(); });
tap('play', () => los()); tap('daily', () => los(true)); tap('again', () => start()); tap('toHome', home); tap('shX', () => { if (zurueck) sheet(zurueck); else if (sheetFrom === 'end') { const can = UPG.some(u => up(u.id) < u.max && price(u) <= G.geld); $('eShop').textContent = `${eur(G.geld)} in der Kasse`; $('eShop').classList.toggle('lit', can); screen('end'); } else home(); });
let vorPause = 'play';
function pause() { if (mode !== 'play' && mode !== 'jagd') return; vorPause = mode; mode = 'pause'; drag = null; screen('pause'); Ton.sleep(); } tap('pauseB', pause); tap('res', () => { mode = vorPause; screen(''); if (cur && cur.ph === 'show') $('card').classList.add('on'); }); tap('quit', () => { mode = 'over'; finish(true); });
tap('yes', () => sort(1)); tap('no', () => sort(-1)); const TONB = document.querySelectorAll('[data-ton]'), tonZeigen = () => TONB.forEach(b => { const an = Ton.an(b.dataset.ton), s = b.querySelector('span'); b.setAttribute('aria-pressed', an); if (s) s.textContent = `${b.dataset.ton === 'musik' ? 'Musik' : 'Geräusche'} ${an ? 'an' : 'aus'}`; });
TONB.forEach(b => b.addEventListener('click', () => { const an = Ton.schalte(b.dataset.ton); tonZeigen(); if (an && b.dataset.ton === 'fx') Ton.fx('ding', { v: .4 }); })); tonZeigen();
// Vollbild: echter Vollbildmodus, wo der Browser ihn kann; auf dem iPhone geht es nur über den Home-Bildschirm
const alsApp = navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches, kannVoll = document.fullscreenEnabled || document.webkitFullscreenEnabled, iPhone = /iPhone|iPod/.test(navigator.userAgent);
$('voll').hidden = alsApp || !(kannVoll || iPhone && self === top);
tap('voll', () => {
  const d = document;
  if (kannVoll) { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const p = (html.requestFullscreen || html.webkitRequestFullscreen).call(html, { navigationUI: 'hide' }); p && p.catch(() => {}); } return; }
  sheet('voll', 'home');
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Ton.sleep(); } }); addEventListener('pointerup', () => mode !== 'pause' && Ton.init());

// ---------- Eingabe ----------
cv.addEventListener('pointerdown', e => { if (mode !== 'play' || drag) return; try { cv.setPointerCapture(e.pointerId); } catch {} const g = cur; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, v: 0, d: 0, g, item: !g || g.ph === 'show' || g.ph === 'opening', tick: g && g.art === 'tick' }; if (!drag.item && !drag.tick) rip(0, -.3); });
cv.addEventListener('pointermove', e => { const D = drag; if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.lx, dy = e.clientY - D.ly, dt = Math.max(1, e.timeStamp - D.t); D.lx = e.clientX; D.ly = e.clientY; D.t = e.timeStamp; D.v = D.v * .5 + dx / dt * .5; D.dx = (e.clientX - D.x) / S; if (D.item || D.tick) hot(D.dx / 170); else { const l = Math.hypot(dx, dy) || 1; D.d += l; if (D.d > 60) { D.d = 0; rip(dx / l, dy / l); } } });
const lift = e => { const D = drag; if (!D || D.id !== e.pointerId) return; drag = null; hot(0); if (e.type !== 'pointerup' || !cur || (D.g && cur !== D.g)) return; const x = D.dx || 0, go = Math.abs(x) > 170 || Math.abs(D.v) > .4 && Math.abs(x) > 40; if (D.tick) { if (go) sort(Math.sign(x)); else rip(0, 0); } else if (D.item && cur.ph === 'show' && go) sort(Math.sign(Math.abs(D.v) > .4 ? D.v : x)); };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
addEventListener('keydown', e => { if (e.repeat) return; if (e.key === 'Escape') return mode === 'pause' ? $('res').click() : pause(); if (mode !== 'play') return; if (e.key === 'ArrowLeft') sort(-1); else if (e.key === 'ArrowRight') sort(1); else if (e.key === ' ' || e.key === 'ArrowUp') { if (e.target.tagName === 'BUTTON') e.target.blur(); e.preventDefault(); rip(0, -1); } Ton.init(); });
document.addEventListener('touchmove', e => { if (mode === 'play' || mode === 'jagd') e.preventDefault(); }, { passive: false });

// ---------- Zeichnen ----------
let W, H, S, D2, quer = false;
const maus = matchMedia('(hover: hover) and (pointer: fine)').matches, weit = () => Math.max(1300, W / S / 2 + 450); // so weit fliegt etwas, bis es aus dem Bild ist
// breit: breiter als das Hochkant-Bild, quer: eigenes Layout für Desktop und Tablet. --z vergrößert die Bedienung auf großen Bildschirmen
function size() {
  const a = innerWidth / innerHeight; quer = a >= 1.1; html.classList.toggle('breit', a >= .6); html.classList.toggle('quer', quer); html.style.setProperty('--z', quer ? clamp(innerHeight / 780, .85, 2.2).toFixed(3) : 1);
  W = cv.clientWidth; H = cv.clientHeight; D2 = Math.min(devicePixelRatio || 1, 2); cv.width = W * D2; cv.height = H * D2; S = H / 2340; passtAlle();
}
function dust(n, x, y, r = 0) { if (calm) n = n / 4 | 0; while (n--) { const a = Math.random() * PI2, v = 200 + Math.random() * 1300; parts.push({ x: x + (Math.random() - .5) * 200, y: y + (Math.random() - .5) * 160, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 400, t: .5 + Math.random() * .7, T: 1.200, s: 14 + Math.random() * 34, r, g: 900 }); } }
function coins(n, x) { while (n--) parts.push({ coin: 1, x: x + (Math.random() - .5) * 260, y: ITEMY + (Math.random() - .5) * 260, vx: (Math.random() - .5) * 900, vy: -300 - Math.random() * 700, t: .75 + Math.random() * .25, a: Math.random() * 6, s: 26 + Math.random() * 14 }); }
const MOTES = Array.from({ length: 26 }, () => ({ x: Math.random() * 1200 - 600, y: Math.random() * 2000, s: 5 + Math.random() * 9, p: Math.random() * 6 }));
function spr(i, x, y, w, h, a = 1) { if (a <= .004) return; c.globalAlpha = Math.min(1, a); c.drawImage(i, x - w / 2, y - h / 2, w, h); }
function parcel(g, st) {
  const i = img(`g${g.k}_${st}`); if (!ok(i)) return; const w = 880, h = 1010, top = GTOP; c.save(); c.globalAlpha = g.ga; c.translate(g.x, FOOT + g.y); c.rotate(g.rot); c.scale(g.sx, g.sy); c.drawImage(i, -w / 2, top - FOOT, w, h); c.restore();
}
// Oma steht dabei, solange ihr Geschenk im Bild ist: erst hinter dem Päckchen, nach dem Öffnen daneben
const O = { k: 0, x: 0, y: 0, da: false, ruf: '' };
function omaDabei(g) {
  const da = !!g && g.art === 'oma' && mode !== 'home' && !J, V = W / S / 2, weg = V > 1100, offen = da && g.ph === 'show', e = Math.min(1, dtBild * 9);
  if (da !== O.da) { O.da = da; html.classList.toggle('oma', da); }
  O.k += ((da ? 1 : 0) - O.k) * (J ? 1 : e); const i = img('oma_lieb'), zx = weg ? -Math.min(V - 420, 900) : offen ? 330 - V : 0, zy = weg ? 1720 : offen ? 1560 : 1700; if (da && O.k < .05) { O.x = zx; O.y = zy; }
  if (da) { O.x += (zx - O.x) * e; O.y += (zy - O.y) * e; }
  const h = 1200, w = h * .8, b = $('blase'), ruf = da && O.k > .5 && (weg || !offen) ? 'Von mir! Immer behalten!' : '';
  if (ruf !== O.ruf) { O.ruf = ruf; if (ruf) b.textContent = ruf; b.classList.toggle('on', !!ruf); }
  if (ruf) { b.style.left = 50 + O.x * S / W * 100 + '%'; b.style.top = (O.y - h * .93) / 23.4 + '%'; }
  if (O.k < .01 || !ok(i)) return; const f = [0, 1, 2, 3, 4, 3, 2, 1][(T * 9 | 0) % 8], q = i.naturalWidth / 5, y = O.y + (1 - O.k) * 260 - Math.abs(Math.sin(T * 5)) * 14 * (calm ? 0 : 1);
  c.save(); c.globalAlpha = clamp(O.k * 1.3); c.drawImage(i, (calm ? 2 : f) * q, 0, q, i.naturalHeight, O.x - w / 2, y - h, w, h); c.restore();
}
const GTOP = .42598 * 2340;
function item(g) {
  const hero = img('i_' + g.d.id), strip = !g.d.fund && !g.d.ohneR && img('r_' + g.d.id), f = Math.min(9, g.pop * 11 | 0), z = 800 * g.is, bob = Math.sin(T * 2.4) * 10 * g.pop; c.save(); c.globalAlpha = 1; c.translate(g.ix, g.iy + bob); c.rotate(g.ir ?? g.ix * .00045 + Math.sin(T * 1.700) * .012);
  if (g.pop < 1 && f < 9 && ok(strip)) c.drawImage(strip, f * strip.naturalWidth / 10, 0, strip.naturalWidth / 10, strip.naturalHeight, -z / 2, -z / 2, z, z); else if (ok(hero)) c.drawImage(hero, -z / 2, -z / 2, z, z); c.restore();
}
// Was über allem liegt: Funken, Münzen, Blitz, roter Rand
function vorne() {
  for (const p of parts) if (p.coin) { c.save(); c.globalAlpha = 1; c.translate(p.x, p.y); c.rotate(.3); c.scale(Math.cos(p.a) || .01, 1); if (ok(IMG.muenze)) c.drawImage(IMG.muenze, -p.s * 1.500, -p.s * 1.500, p.s * 3, p.s * 3); c.restore(); } else spr(GLOW[p.r], p.x, p.y, p.s, p.s, p.t / p.T * 1.500);
  if (flash > .01) spr(GLOW[flashC], 0, 1100, Math.max(3200, W / S * 1.7), 3600, flash);
  if (R && R.red > .01) { c.globalAlpha = R.red * .45; c.fillStyle = '#d1141e'; c.fillRect(-W / S, 0, 2 * W / S, 2340); }
}
function draw() {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); const q = calm ? 0 : shake * shake * 26, k = S * D2; c.setTransform(k, 0, 0, k, cv.width / 2 + (Math.random() - .5) * q * k * 2, (Math.random() - .5) * q * k * 2);
  if (J && J.ph !== 'schreck') { jagdDraw(); return vorne(); }
  // Zimmerleben: Lichterkette, Kerzen, Staub
  const ra = R && R.rausch > 0 ? 1 : 0, beat = ra ? .5 + .5 * Math.cos(T * PI2 * 118 / 60) : 0;
  LICHT.forEach(([x, y, s], i) => spr(GLOW[ra ? (i + (T * 3.9 | 0)) % 4 : 0], x, y, s * 4.5, s * 4.5, Math.max(0, Math.sin(T * (1 + i % 5 * .3) + i * 2.1)) * .5 + beat * .5));
  KERZE.forEach(([x, y], i) => { const f = .3 + .09 * Math.sin(T * 9 + i * 3) + .07 * Math.sin(T * 23 + i); spr(FLAME, x, y, 520, 520, f); });
  if (W / S > 2000) { for (const [x, y] of KERZE_BREIT) spr(FLAME, x, y, 520, 520, .3 + .09 * Math.sin(T * 9 + x) + .07 * Math.sin(T * 23 + y)); spr(FLAME, 1250, 1210, 1100, 900, .22 + .06 * Math.sin(T * 7) + .05 * Math.sin(T * 17)); } // Kerzen und Kamin im breiten Bild
  for (const m of MOTES) spr(GLOW[0], m.x + Math.sin(T * .3 + m.p) * 60, 2000 - (T * 22 + m.y) % 2000, m.s, m.s, .25 + .2 * Math.sin(T + m.p));
  if (ra) spr(GLOW[3], 0, 1000, 2600, 2900, .1 + beat * .1);
  const g = cur || (mode === 'home' ? demo : null), sh = g && (g.ph === 'show' || g.ph === 'opening');
  if (R) { const a = sh && g.ph === 'show' ? g.pop : 0; R.dim = (R.dim || 0) + (a - (R.dim || 0)) * .3; if (R.dim > .01) { spr(DARK, 0, ITEMY, 2300, 2300, R.dim * .72); } }
  omaDabei(g); if (g && g.ga > 0) parcel(g, g.st);
  if (g && g.heat > 0 && g.ga > 0) { spr(GLOW[farbe(g.d)], 0, 1330, 900 + g.heat * 700, 900 + g.heat * 500, g.heat * .85 * g.ga); }
  for (const p of scraps) { const i = img('s' + p.k); if (!ok(i)) continue; const h = i.naturalWidth / 2; c.save(); c.globalAlpha = Math.min(1, p.t * 3); c.translate(p.x, p.y); c.rotate(p.a); c.scale(Math.cos(p.f), 1); c.drawImage(i, (p.q % 2) * h, (p.q >> 1) * h, h, h, -p.s / 2, -p.s / 2, p.s, p.s); c.restore(); }
  if (g && g.ph === 'show') { const r = g.d.r, q = farbe(g.d), z = [900, 1150, 1500, 1900][r]; c.save(); c.translate(0, ITEMY); c.rotate(T * .25); spr(RAYS[q], 0, 0, z, z, g.pop * [.25, .4, .6, .85][r]); c.restore(); spr(GLOW[q], 0, ITEMY, z * .9, z * .9, g.pop * [.2, .32, .45, .55][r]); item(g); const x = g.ix / 230; if (Math.abs(x) > .25) { c.save(); c.globalAlpha = clamp(Math.abs(x) - .2); c.translate(g.ix, ITEMY - 470); c.rotate(g.ix * .0004); c.font = '900 84px Unbounded,sans-serif'; c.textAlign = 'center'; c.shadowColor = '#000'; c.shadowBlur = 20; c.fillStyle = x > 0 ? '#fff8ee' : '#ff6a62'; c.fillText(x > 0 ? 'Behalten' : 'Umtausch', 0, 0); c.restore(); } }
  for (const t of thrown) t.art === 'tick' ? parcel(t, 0) : item(t);
  if (g && g.art === 'tick' && g.ph === 'wrapped') spr(RED, 0, 1300, 1500, 1500, .18 + .22 * Math.max(0, Math.sin(T * 12)));
  if (J) omaGross(J.t * 2.2);
  vorne();
}
const demo = { k: 0, art: '', d: DING[0], st: 0, ph: 'demo', x: 0, y: 0, sx: 1, sy: 1, rot: 0, ga: 1, heat: 0 };
function step(dt) {
  T += dt; if (hitStop > 0) { hitStop -= dt; dt *= .15; } const run = mode !== 'pause'; if (!run) return;
  const a = tw; tw = []; for (const q of a) { q.t += dt; q.f(q.e(Math.min(1, q.t / q.d))); if (q.t < q.d) tw.push(q); else q.done && q.done(); }
  shake = Math.max(0, shake - dt * 3.4); flash = Math.max(0, flash - dt * 3.2); if (msgT > 0 && (msgT -= dt) <= 0) msg('');
  for (const p of parts) { p.t -= dt; if (p.coin) { p.a += dt * 14; if (p.t < .45) { const k = clamp(dt * 11); p.x += (0 - p.x) * k; p.y += (95 - p.y) * k; } else { p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } } else { p.vx *= 1 - dt * 2.500; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } } parts = parts.filter(p => p.t > 0);
  for (const p of scraps) { p.t -= dt; p.vy += 3600 * dt; p.vx *= 1 - dt * 1.600; if (p.vy > 900) p.vy = 900; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; p.f += p.fw * dt; } scraps = scraps.filter(p => p.t > 0);
  if (mode === 'home') { const q = T % 3.4; demo.rot = q < .5 ? Math.sin(q * 38) * .012 * (1 - q * 2) : 0; }
  if (!R) return; if (R.hurt) { R.red = 1; R.hurt = 0; } R.red = Math.max(0, (R.red || 0) - dt * 2.600); R.shown += (R.geld - R.shown) * clamp(dt * 12); if (R.geld - R.shown < 1) R.shown = R.geld; const st = eur(R.shown); if (st !== R.txt) { const l = (R.txt || '').length; $('score').textContent = R.txt = st; if (st.length !== l) passt($('score')); }
  if (mode === 'jagd') return jagdStep(dt); if (mode !== 'play') return; const g = cur, free = R.rausch > 0;
  if (free && g && g.ph !== 'drop') { R.rausch -= dt; if (R.rausch <= 0) { html.classList.remove('rausch'); level(); hud(); } } $('arc').style.strokeDasharray = `${free ? R.rausch / R.rMax * 100 : R.lade / 14 * 100} 100`;
  if (g) {
    if (g.ph === 'show') { if (g.pop > .8) g.show += dt; const x = drag && drag.item ? drag.dx || 0 : 0; g.ix += (x - g.ix) * clamp(dt * 26); }
    if (g.art === 'tick' && g.ph === 'wrapped') { g.x += ((drag && drag.dx || 0) - g.x) * clamp(dt * 26); g.rot = g.x * .0003 + Math.sin(T * 50) * .008; }
    const still = G.laeufe < 1 && R.n < 3; if ((g.ph === 'show' || g.ph === 'wrapped') && !still && !(free && g.art !== 'tick')) { g.t -= dt; if (g.t <= 0) { if (g.art === 'tick') boom(); else { $('card').classList.remove('on'); g.ph = 'gone'; cur = null; drag = null; hot(0); wrong('Zu langsam!'); after(); } } }
    const f = free && g.art !== 'tick' ? R.rausch / R.rMax : clamp(g.t / g.max); $('time').firstChild.style.transform = `scaleX(${f})`; html.classList.toggle('low', f < .3 && !free);
  }
}
let lt = 0, dtBild = 0;
function loop(t) { if (window.__stop) return; requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (t - lt) / 1000)); lt = t; dtBild = dt; if (document.hidden) return; step(dt); draw(); }
addEventListener('resize', size); size(); document.fonts && document.fonts.ready.then(size); document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', size);
if (!G.quests.length) fillQuests();
(async () => {
  Ton.preload(); const L = ['muenze', 'oma_lieb']; for (let k = 0; k < 9; k++) { L.push('s' + k); for (const s of k === 7 ? [0] : [0, 1, 2, 3]) L.push(`g${k}_${s}`); } 
  // Vor dem Start nur ein Griff in die Kiste, der Rest kommt im Hintergrund
  const erst = FACH.flatMap(([f, n]) => KISTE2.filter(f).slice(0, Math.ceil(n / 2))); for (const d of erst) L.push('i_' + d.id);
  home(); requestAnimationFrame(loop); await loadAll(L); $('load').hidden = true; $('menu').hidden = false; passtAlle(); hole(KISTE2); if (G.tag.d !== day()) hole(packKiste(mulberry(tagSaat() ^ 77), 1)); window.jListe && jListe();
})();
