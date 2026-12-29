// Omas Verfolgungsjagd: Wer ein Päckchen von Oma wegwirft, flüchtet durch den Hausflur.
// Einheiten sind Meter, die Kamera steht wie beim Rendern (blender/jagd.py): 2,9 m hoch, Brennweite 1080, Horizont bei 820
const FLUR = 20, JB = Object.fromEntries([['pakete', [1.2, 1, -.1]], ['katze', [1, .8, -.12]], ['turm', [1.2, 2.4, -.15]], ['uhr', [1.2, 2.6, -.15]], ['baum', [1.3, 2.4, -.1]], ['rolle', [3.9, .8, -.12]], ['leine', [4.1, 1.5, .9]]]);
const JNAMEN = ['j_kind', 'j_omav', 'j_omah', 'j_omagross', ...Object.keys(JB).map(n => 'j_' + n)], JFLUR = ['j_flur', 'j_breit'].map(n => Array.from({ length: FLUR }, (_, i) => n + i)); // hochkant und Querformat
const jBreit = () => innerWidth / innerHeight >= .8, flurBild = s => Math.min(FLUR - 1, (s % 4) / (jBreit() ? .2 : .20952) | 0); // Abstand der Bilder in Metern, nach 4 m wiederholt sich der Flur
function jListe() { return [...JNAMEN.map(n => img(n)), ...JFLUR[+jBreit()].map(n => img(n, 'jpg'))]; }
const ZIEL = 170, VORN = 3, NIEDRIG = ['pakete', 'katze'], HOCH = ['turm', 'uhr', 'baum'];
const jagdBereit = () => jListe().every(ok), wahl = a => a[Math.random() * a.length | 0];

function jagdStart() {
  jListe().forEach(i => i.decode && i.decode().catch(() => {}));
  const neu = !G.seen.jagd; mode = 'jagd'; cur = null; drag = null; hot(0); $('card').classList.remove('on'); $('hint').textContent = '';
  J = { ph: 'schreck', t: 0, s: 0, v: 0, spur: 0, x: 0, z: 0, vz: 0, duck: 0, stolper: 0, schutz: 0, treffer: 0, ruhe: 0, abstand: 1.15, dinge: [], muenzen: 0, neu, schritt: 0, gezeigt: {} };
  strecke(); html.classList.add('jagd'); html.classList.remove('low'); $('time').firstChild.style.transform = 'scaleX(0)'; Ton.level(1); Ton.fx('spannung', { v: .8, rate: 1.6 }); shake = 1; buzz([40, 40, 80]); float('Oma hat es gesehen!', 'bad', 50, 24);
}
// Baut die ganze Strecke vorab. In jeder Reihe bleibt mindestens ein Weg frei
function strecke() {
  let s = 24, n = 0, frei = 0;
  while (s < ZIEL - 12) {
    const art = J.neu && n < 3 ? ['spur', 'rolle', 'leine'][n] : wahl(['spur', 'spur', 'spur', 'rolle', 'leine']), alt = frei;
    if (art === 'spur') {
      frei = J.neu && !n ? 1 : wahl([-1, 0, 1]);
      for (const l of [-1, 0, 1]) if (l !== frei && (Math.random() < .8 || l === alt)) J.dinge.push({ k: wahl(Math.random() < .6 ? HOCH : NIEDRIG), l, s });
    } else J.dinge.push({ k: art, l: 0, s, breit: 1 });
    // Münzen führen auf den freien Weg, vor der Teppichrolle im Bogen darüber
    for (let i = 0; i < 5; i++) J.dinge.push({ k: 'muenze', l: frei, s: s - 2.4 + i * 1.2, z: art === 'rolle' ? 1.15 - .22 * (i - 2) ** 2 : art === 'leine' ? .35 : .55 });
    s += 11.5 + Math.random() * 2.5 - n * .12; n++;
  }
  J.dinge.sort((a, b) => a.s - b.s);
}
function jagdZug(r) {
  if (mode !== 'jagd' || J.ph !== 'lauf') return;
  if (r === 'links' || r === 'rechts') { const l = clamp(J.spur + (r === 'links' ? -1 : 1), -1, 1); if (l !== J.spur) { J.spur = l; Ton.fx('wusch', { v: .3, rate: 1.4 }); } }
  else if (r === 'hoch') { if (J.z <= .02) { J.vz = 5.6; J.z = .03; J.duck = 0; Ton.fx('wusch', { v: .5, rate: 1.1 }); } }
  else { if (J.z > .02) J.vz = -9; J.duck = .7; Ton.fx('wusch', { v: .4, rate: .8 }); }
}
function jagdStep(dt) {
  J.t += dt;
  if (J.ph === 'schreck') { if (J.t > 1.7) { J.ph = 'lauf'; J.t = 0; J.v = J.neu ? 6.5 : 8; flash = .5; flashC = 0; float('Lauf!', 'gold xl', 50, 30); } return; }
  if (J.ph === 'gefasst') { if (J.t > 1.5) jagdEnde(false); return; }
  const tempo = (J.neu ? 7 : 8.5) + J.s / ZIEL * 4; J.v += (tempo * (J.stolper > 0 ? .55 : 1) - J.v) * clamp(dt * 4); const vorher = J.s; J.s += J.v * dt;
  J.x += (J.spur - J.x) * clamp(dt * 13); J.duck = Math.max(0, J.duck - dt); J.stolper = Math.max(0, J.stolper - dt); J.schutz = Math.max(0, J.schutz - dt);
  if (J.z > 0 || J.vz > 0) { J.vz -= 17 * dt; J.z += J.vz * dt; if (J.z <= 0) { J.z = J.vz = 0; Ton.fx('land', { v: .3, rate: 1.5 }); } }
  else if (J.s - J.schritt > 1.2) { J.schritt = J.s; Ton.fx('land', { v: .1, rate: 2.2 }); }
  if (J.treffer && (J.ruhe -= dt) <= 0) { J.treffer = 0; msg('Abgehängt!'); }
  J.abstand += ((J.treffer ? 1.2 : 3.4) - J.abstand) * clamp(dt * (J.treffer ? 5 : .9));
  for (const o of J.dinge) {
    if (o.weg || o.s - vorher < -.4) continue; const d = o.s - J.s; if (d > 16) break;
    if (J.neu && d < 9 && o.k !== 'muenze') { const a = o.k === 'rolle' ? 'hoch' : o.k === 'leine' ? 'runter' : o.l === J.spur ? 'seite' : ''; if (a && !J.gezeigt[a]) { J.gezeigt[a] = 1; J.hinweis = o; $('hint').textContent = (maus ? { hoch: 'Pfeil nach oben: springen', runter: 'Pfeil nach unten: ducken', seite: 'Pfeil zur Seite: ausweichen' } : { hoch: 'Nach oben wischen: springen', runter: 'Nach unten wischen: ducken', seite: 'Zur Seite wischen: ausweichen' })[a]; } }
    if (d > .3) continue; if (J.hinweis === o) { J.hinweis = null; $('hint').textContent = ''; }
    if (o.k === 'muenze') { if (Math.abs(o.l - J.x) < .5 && Math.abs(o.z - J.z - .55) < .75) { o.weg = 1; J.muenzen++; Ton.fx('muenze', { v: .3, semi: J.muenzen % 8 }); } continue; }
    if (J.schutz > 0 || !o.breit && Math.abs(o.l - J.x) > .6) continue;
    if (o.k === 'leine' ? J.duck <= 0 : HOCH.includes(o.k) || J.z < .32) { o.weg = o.k === 'leine' ? 0 : 1; stolpern(); if (J.ph !== 'lauf') return; }
  }
  const f = clamp(J.s / ZIEL); $('time').firstChild.style.transform = `scaleX(${f})`;
  if (J.s >= ZIEL) jagdEnde(true);
}
function stolpern() {
  J.treffer++; J.stolper = .55; J.schutz = 1.1; J.ruhe = 5; shake = 1; buzz([50, 30, 50]); Ton.fx('fehler', { v: .7 }); Ton.fx('box', { v: .6 }); R.red = .6;
  if (J.treffer > 1) { J.ph = 'gefasst'; J.t = 0; $('hint').textContent = ''; float('Erwischt!', 'bad', 50, 24); Ton.fx('boom', { v: .5 }); } else msg('Oma holt auf!', 1);
}
function jagdEnde(frei) {
  const n = J.muenzen; J = null; G.seen.jagd = 1; html.classList.remove('jagd'); $('hint').textContent = ''; mode = 'play';
  if (frei) {
    const v = Math.round((60 + n * 4) * R.P.wert); R.geld += v; count('flucht'); count('geld', R.geld, 1); flash = 1; flashC = 3; Ton.fx('jubel', { v: .8 }); Ton.fx('muenzen', { v: .5 }); float('Entkommen!', 'gold', 50, 30); float(`+${eur(v)}`, 'gold', 50, 42); coins(16, 0); hud(); level(); save();
  } else wrong('Oma hat dich!');
  after();
}

// ---------- Zeichnen ----------
const jx = (x, d) => 1080 * x / d, jy = (z, d) => 820 + 1080 * (2.9 - z) / d;
function jbild(i, f, n, x, z, d, w, h, u, a = 1) { if (!ok(i) || a <= 0) return; const b = i.naturalWidth / n; c.globalAlpha = Math.min(1, a); c.drawImage(i, f * b, 0, b, i.naturalHeight, jx(x - w / 2, d), jy(z + u + h, d), 1080 * w / d, 1080 * h / d); }
const schatten = (x, d, w) => spr(DARK, jx(x, d), jy(0, d), 1080 * w * 1.7 / d, 1080 * w * .5 / d, .75);
function jding(o) {
  const d = o.s - J.s + VORN; if (o.weg || d < .8 || d > 34) return; const a = clamp((34 - d) / 6) * clamp((d - .8) / .7);
  if (o.k === 'muenze') { const r = 1080 * .3 / d; c.save(); c.globalAlpha = a; c.translate(jx(o.l, d), jy(o.z, d)); c.scale(Math.cos(T * 5 + o.s) || .01, 1); if (ok(IMG.muenze)) c.drawImage(IMG.muenze, -r, -r, r * 2, r * 2); c.restore(); return; }
  const b = JB[o.k]; if (o.k !== 'leine') schatten(o.l, d, o.breit ? 3.3 : .9); jbild(img('j_' + o.k), 0, 1, o.l, 0, d, ...b, a);
}
function jagdDraw() {
  const s = J.s, b = jBreit(), k = b ? 1.56 : Math.max(1, W / S / 1400); c.save(); c.scale(k, k); c.translate(0, b ? -480 : 1500 / k - 1500); // im Querformat rückt die Kamera näher heran
  c.globalAlpha = 1; c.fillStyle = '#120a06'; c.fillRect(-4000, -900, 8000, 4500);
  const fl = img(JFLUR[+b][flurBild(s)], 'jpg'); if (ok(fl)) b ? c.drawImage(fl, -1500, 480, 3000, 1500) : c.drawImage(fl, -700, 0, 1400, 2340);
  const rest = ZIEL - s; if (rest < 30) spr(GLOW[3], 0, 820, 700 + (30 - rest) * 130, 700 + (30 - rest) * 130, clamp((30 - rest) / 24)); // die offene Haustür
  for (let i = J.dinge.length; i--;) if (J.dinge[i].s >= s) jding(J.dinge[i]);
  schatten(J.x, VORN, .6 - J.z * .2); const lauf = J.ph === 'gefasst' ? 10 : J.stolper > 0 ? 10 : J.z > .02 ? 8 : J.duck > 0 ? 9 : (s / 2.5 * 8 | 0) % 8; if (!(J.schutz > 0 && J.stolper <= 0 && T * 12 % 2 < 1)) jbild(img('j_kind'), lauf, 11, J.x, J.z, VORN, 1.7, 2.4, -.45);
  for (let i = J.dinge.length; i--;) if (J.dinge[i].s < s && J.dinge[i].s > s - 3) jding(J.dinge[i]);
  const od = VORN - J.abstand, of = ((s / 2.2 + .3) * 8 | 0) % 8; if (od > .7) jbild(img('j_omah'), of, 8, J.x * .75 + .3, 0, od, 1.7, 2.4, -.45, clamp((od - .7) / .4));
  c.restore(); spiegel(of); if (J.ph === 'gefasst') omaGross(J.t * 3);
}
// Rückspiegel: zeigt Omas Gesicht und wie nah sie ist
function spiegel(f) {
  const x = Math.min(W / S / 2 - 185, 1300), y = 470, r = 140, i = img('j_omav'), h = 235 + 330 * clamp((3.4 - J.abstand) / 2.2), b = i.naturalWidth / 8, w = h * 1.7 / 2.4; c.save(); c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r, 0, PI2); c.save(); c.shadowColor = '#000'; c.shadowBlur = 24; c.fillStyle = '#1d2a20'; c.fill(); c.restore(); c.clip();
  const br = jBreit(), fl = img(JFLUR[+br][FLUR - 1 - flurBild(J.s)], 'jpg'); if (ok(fl)) br ? c.drawImage(fl, x - 557, y - 152, 1114, 557) : c.drawImage(fl, x - 260, y - 330, 520, 870); if (ok(i)) c.drawImage(i, f * b, 0, b, i.naturalHeight, x - w / 2, y + 110 - h * .8 + (h - 235) * .45, w, h); c.restore();
  c.lineWidth = 14; c.strokeStyle = J.treffer && T * 6 % 2 < 1 ? '#ff4a4a' : '#d9a441'; c.beginPath(); c.arc(x, y, r, 0, PI2); c.stroke();
}
function omaGross(t) { const i = img('j_omagross'); if (!ok(i)) return; const k = clamp(t), h = 2150, w = h * i.naturalWidth / i.naturalHeight, r = Math.sin(T * 22) * .02 * (calm ? 0 : 1); spr(DARK, 0, 1300, Math.max(3200, W / S * 1.7), 3400, k * .9); c.save(); c.globalAlpha = 1; c.translate(120, 2900 - 2250 * E.back(k) + h / 2); c.rotate(r); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); }

// ---------- Steuerung ----------
let jz = null;
cv.addEventListener('pointerdown', e => { if (mode === 'jagd') { try { cv.setPointerCapture(e.pointerId); } catch {} jz = { id: e.pointerId, x: e.clientX, y: e.clientY }; } });
cv.addEventListener('pointermove', e => { if (!jz || jz.id !== e.pointerId) return; const x = e.clientX - jz.x, y = e.clientY - jz.y; if (Math.hypot(x, y) < 26) return; if (!jz.zug) jagdZug(Math.abs(x) > Math.abs(y) ? x < 0 ? 'links' : 'rechts' : y < 0 ? 'hoch' : 'runter'); jz.zug = 1; });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => jz = null);
addEventListener('keydown', e => { const r = { ArrowLeft: 'links', ArrowRight: 'rechts', ArrowUp: 'hoch', ' ': 'hoch', ArrowDown: 'runter' }[e.key]; if (r && mode === 'jagd') { e.preventDefault(); if (!e.repeat) jagdZug(r); } });
