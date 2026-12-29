// Musik in zwei Spuren: a läuft immer, b kommt mit der Serie dazu. Geräusche als kurze Samples.
const Ton = (() => {
  let ctx, out, lp, ga, gb, musik = true, laut = true, started = false, want = 0, menu = true; const buf = {}, raw = {};
  // Musik und Geräusche sind getrennt schaltbar. ap-ton ist der alte gemeinsame Schalter
  try { const L = localStorage, alt = L.getItem('ap-ton'); musik = (L.getItem('ap-musik') ?? alt) !== '0'; laut = (L.getItem('ap-fx') ?? alt) !== '0'; } catch {}
  const NAMES = ['rip1', 'rip2', 'rip3', 'box', 'land', 'wusch', 'muenze', 'muenzen', 'ding', 'fehler', 'glanz0', 'glanz1', 'glanz2', 'glanz3', 'spannung', 'boom', 'uhr', 'klick', 'kasse', 'blatt', 'jubel'];
  const get = f => fetch(f).then(r => r.ok ? r.arrayBuffer() : Promise.reject(f));
  function preload() { for (const n of NAMES) raw[n] = get(`ton/${n}.mp3`).catch(() => null); raw.a = get('musik-a.mp3').catch(() => null); raw.b = get('musik-b.mp3').catch(() => null); }
  async function dec(n) { const d = await raw[n]; if (d) buf[n] = await new Promise((ok, no) => { const p = ctx.decodeAudioData(d, ok, no); if (p && p.catch) p.catch(no); }).catch(() => null); }
  function init() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A();
      const c = ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 4; out = ctx.createGain(); out.gain.value = .9; out.connect(c).connect(ctx.destination);
      lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out); ga = ctx.createGain(); gb = ctx.createGain(); ga.gain.value = 0; gb.gain.value = 0; ga.connect(lp); gb.connect(lp);
      for (const n of NAMES) dec(n); Promise.all([dec('a'), dec('b')]).then(music);
    }
    if ((musik || laut) && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function music() {
    if (started || !buf.a || !buf.b) return; started = true; const t = ctx.currentTime + .1, len = 32 * 4 * 60 / 118;
    for (const [b, g] of [[buf.a, ga], [buf.b, gb]]) { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + len; s.connect(g); s.start(t, .25); }
    mix();
  }
  function mix() { if (!ctx) return; const t = ctx.currentTime; ga.gain.setTargetAtTime(!musik ? 0 : menu ? .62 : .72, t, musik ? .4 : .08); gb.gain.setTargetAtTime(menu || !musik ? 0 : want * .72, t, !musik ? .08 : want ? .5 : .15); lp.frequency.setTargetAtTime(menu ? 1300 : 19000, t, .35); }
  return {
    preload, init, an: k => k === 'musik' ? musik : laut,
    fx(n, o = {}) { if (!laut || !ctx || ctx.state !== 'running' || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = 2 ** ((o.semi || 0) / 12) * (o.rate || 1); g.gain.value = o.v ?? .7; s.connect(g).connect(out); s.start(ctx.currentTime + (o.at || 0)); if (o.len) s.stop(ctx.currentTime + o.len); return s; },
    level(x) { x = Math.round(x * 20) / 20; if (x !== want) { want = x; mix(); } }, scene(m) { menu = m; if (m) want = 0; mix(); },
    schalte(k) { const m = k === 'musik', an = m ? musik = !musik : laut = !laut; try { localStorage.setItem('ap-' + k, an ? '1' : '0'); } catch {} init(); mix(); if (ctx && !musik && !laut) ctx.suspend(); return an; }, sleep() { ctx && ctx.suspend(); }
  };
})();
