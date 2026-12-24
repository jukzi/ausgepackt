// Musik in zwei Spuren: a läuft immer, b kommt mit der Serie dazu. Geräusche als kurze Samples.
const Ton = (() => {
  let ctx, out, lp, ga, gb, on = true, started = false, want = 0, menu = true; const buf = {}, raw = {};
  try { on = localStorage.getItem('ap-ton') !== '0'; } catch {}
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
    if (on && ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  function music() {
    if (started || !buf.a || !buf.b) return; started = true; const t = ctx.currentTime + .1, len = 32 * 4 * 60 / 118;
    for (const [b, g] of [[buf.a, ga], [buf.b, gb]]) { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + len; s.connect(g); s.start(t, .25); }
    mix();
  }
  function mix() { if (!ctx) return; const t = ctx.currentTime; ga.gain.setTargetAtTime(menu ? .62 : .72, t, .4); gb.gain.setTargetAtTime(menu ? 0 : want * .72, t, want ? .5 : .15); lp.frequency.setTargetAtTime(menu ? 1300 : 19000, t, .35); }
  return {
    preload, init, get on() { return on; },
    fx(n, o = {}) { if (!on || !ctx || ctx.state !== 'running' || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = 2 ** ((o.semi || 0) / 12) * (o.rate || 1); g.gain.value = o.v ?? .7; s.connect(g).connect(out); s.start(ctx.currentTime + (o.at || 0)); if (o.len) s.stop(ctx.currentTime + o.len); return s; },
    level(x) { x = Math.round(x * 20) / 20; if (x !== want) { want = x; mix(); } }, scene(m) { menu = m; if (m) want = 0; mix(); },
    toggle() { on = !on; try { localStorage.setItem('ap-ton', on ? '1' : '0'); } catch {} init(); if (ctx && !on) ctx.suspend(); return on; }, sleep() { ctx && ctx.suspend(); }
  };
})();
