// Rangliste mit simulierten Mitspielern (im Spiel „KI-Mitspieler“ genannt). Nichts davon verlässt das Gerät.
// Punkte gibt es je Lauf, die Mitspieler sammeln nach der Uhr weiter. Ziel bei täglichem Spielen: Platz 10 nach Tagen, Platz 1 nach Wochen, dazwischen Rückschläge
const KI = 8411, TAG = 864e5, RIVALEN = 12;
// Stützstellen je Platz: Punkte zum Start und Punkte pro Tag
const KURVE = [[1, 1500, 430], [10, 1100, 300], [60, 840, 220], [900, 420, 80], [5000, 90, 8], [KI, 5, 0]];
const zufall = n => { let t = Math.imul(n + 1, 0x6D2B79F5); t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let kurve = null;
function kiKurve() {
  if (kurve) return kurve; kurve = [];
  for (let k = 1, j = 0; k <= KI; k++) { while (k > KURVE[j + 1][0]) j++; const [a, a1, a2] = KURVE[j], [b, b1, b2] = KURVE[j + 1], f = Math.log(k / a) / Math.log(b / a); kurve.push([a1 + (b1 - a1) * f, a2 + (b2 - a2) * f, zufall(k) * 6.28, 3 + zufall(k + 9000)]); }
  return kurve;
}
const liga = () => G.liga || (G.liga = { p: 0, uhr: 0, zeit: Date.now(), extra: Array(RIVALEN).fill(0), tag: '', heute: 0, tage: 0, schnitt: 0, rang: 0, best: 0 });
// Punktestand eines Mitspielers. Die Welle lässt ihn mal schneller, mal langsamer sammeln, aber nie Punkte verlieren
function kiPunkte(i) { const L = G.liga, [a, g, ph, w] = kiKurve()[i]; return Math.floor(a + g * L.uhr + g * .2 * (Math.sin(L.uhr * w + ph) - Math.sin(ph)) + (L.extra[i] || 0)); }
function rang() { const p = G.liga.p; let r = 1; for (let i = 0; i < KI; i++) if (kiPunkte(i) >= p) r++; return r; }
// Lässt die Mitspieler bis jetzt weiterspielen. Ihr Tempo richtet sich nach dem des Spielers, lange Pausen zählen gedämpft
function ligaZeit() {
  const L = liga(), jetzt = Date.now(), d = Math.max(0, (jetzt - L.zeit) / TAG); L.zeit = jetzt; if (!L.p) return;
  const eff = d <= 1 ? d : 1 + 1.5 * (1 - Math.exp(1 - d)), tempo = clamp((L.tage ? L.p / L.tage : 450) / 520, .6, 1.3); L.uhr += eff * tempo;
  // Wer vorn liegt, wird gejagt: Die stärksten Mitspieler holen über Nacht auf und ziehen auch mal vorbei
  if (d > .15) for (let i = 0; i < RIVALEN; i++) { const vor = L.p - kiPunkte(i); if (vor > 0 && vor < 900) L.extra[i] += vor * (1 - Math.exp(-eff * (.5 + 1.8 * Math.random()))) + (Math.random() < .35 ? 90 * Math.random() * Math.min(1, eff * 2) : 0); }
  if (d > .15 && L.best === 1 && Math.random() < .4) { const i = Math.random() * 6 | 0, vor = L.p - kiPunkte(i); if (vor > -50) L.extra[i] += Math.max(0, vor) + 200 + 350 * Math.random(); } // starke Nacht eines Rivalen
}
// Punkte für einen Lauf: gemessen am eigenen Schnitt, die ersten drei Läufe des Tages zählen voll
function ligaLauf(geld, rekord) {
  ligaZeit(); const L = liga(), alt = L.p ? L.rang || rang() : KI + 1; if (L.tag !== day()) { L.tag = day(); L.heute = 0; L.tage++; }
  const q = L.schnitt > 0 ? clamp(.35 + .65 * geld / L.schnitt, .4, 1.5) : 1, voll = [1, 1, 1, .6, .4, .3, .15][L.heute] || .06; L.heute++; L.schnitt = L.schnitt ? L.schnitt * .8 + geld * .2 : geld;
  const plus = Math.max(1, Math.round(100 * q * voll + (rekord ? 15 : 0))); L.p += plus; L.rang = rang(); delete L.von; L.diff = alt - L.rang;
  const marke = [1, 3, 10, 100, 1000].find(m => L.rang <= m && (!L.best || L.best > m)); L.best = Math.min(L.best || KI + 1, L.rang); return { plus, rang: L.rang, diff: L.diff, marke };
}
// Beim Heimkommen: Wer hat mich inzwischen überholt?
function ligaBesuch() { const L = liga(); ligaZeit(); if (!L.p) return; const r = rang(), alt = L.rang || r; if (r > alt) { L.diff = (L.von ? L.diff : 0) - (r - alt); L.von = ligaListe().find(x => x.r === r - 1).n; } L.rang = r; }
const NA = ['Glitzer', 'Zimt', 'Lametta', 'Schnee', 'Frost', 'Punsch', 'Krippen', 'Keks', 'Kerzen', 'Tannen', 'Winter', 'Sternen', 'Plätzchen', 'Rentier', 'Nuss', 'Schlitten', 'Zucker', 'Eis', 'Advents', 'Marzipan'], NB = ['fuchs', 'wichtel', 'elfe', 'bär', 'profi', 'queen', 'king', 'jäger', 'eule', 'held', 'maus', 'pirat', 'ninja', 'boss', 'tiger', 'igel', 'hexe', 'panda', 'rakete', 'blitz'], NV = ['Lena', 'Mika', 'Jonas', 'Emil', 'Frieda', 'Oskar', 'Nele', 'Ben', 'Ida', 'Finn', 'Greta', 'Paul', 'Romy', 'Theo', 'Yara', 'Matteo', 'Ella', 'Levi', 'Aylin', 'Noah', 'Hilde', 'Kurt', 'Uschi', 'Günter', 'Renate', 'Ali', 'Zoe', 'Bruno', 'Carla', 'Till'];
function kiName(i) { const z = k => zufall(i * 5 + k + 20000), w = (a, k) => a[z(k) * a.length | 0], n = z(3) * 98 + 1 | 0; return [() => w(NA, 0) + w(NB, 1), () => w(NV, 0) + '_' + n, () => w(NA, 0) + w(NB, 1) + n, () => w(NV, 0) + 'Der' + w(NB, 1)[0].toUpperCase() + w(NB, 1).slice(1), () => w(NA, 0) + w(NV, 1)][z(4) * 5 | 0]().replace(/Der(?=Eule|Maus|Elfe|Queen|Hexe|Rakete)/, 'Die'); }
function ligaListe() { const a = [{ n: 'Du', p: G.liga.p, du: 1 }]; for (let i = 0; i < KI; i++) a.push({ i, p: kiPunkte(i) }); a.sort((x, y) => y.p - x.p || !!x.du - !!y.du); a.forEach((x, k) => { x.r = k + 1; }); const r = a.findIndex(x => x.du); return a.filter((x, k) => k < (r < 14 ? 16 : 3) || Math.abs(k - r) < 6).map(x => ({ ...x, n: x.n || kiName(x.i) })); }
const zahl = n => n.toLocaleString('de'), pfeil = d => d > 0 ? ` ▲ ${zahl(d)}` : d < 0 ? ` ▼ ${zahl(-d)}` : '';
function ligaHtml() {
  const L = liga(); if (!L.p) return `<div class="wie">Spiel deinen ersten Lauf, dann steigst du gegen ${zahl(KI)} KI-Mitspieler ein.</div>`;
  let vor = 0; return `<p>Du gegen ${zahl(KI)} KI-Mitspieler</p><ol id="liga">${ligaListe().map(x => { const s = x.r > vor + 1 ? '<li class="luecke">⋯</li>' : ''; vor = x.r; return `${s}<li class="${x.du ? 'du' : ''}"><i>${zahl(x.r)}</i><b>${x.n}</b><span>${zahl(x.p)}</span></li>`; }).join('')}</ol><p class="fine">Jeder Lauf bringt Punkte, die ersten drei am Tag am meisten. Deine KI-Mitspieler sammeln auch weiter, während du weg bist.</p>`;
}
