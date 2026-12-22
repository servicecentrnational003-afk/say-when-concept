/* Synthesised room sounds. Nothing plays until the visitor asks for it. */
const Snd = (() => {
  let ac, out, lp, comp, cur = null, noise, soft = false; const KINDS = {};
  const init = () => {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = ac.createGain(); out.gain.value = 0; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 16000; comp = ac.createDynamicsCompressor(); out.connect(lp).connect(comp).connect(ac.destination);
  };
  const N = (g, type, f, q, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = v; s.connect(b).connect(a).connect(g); s.start(0, Math.random() * 2); return [s, a, b]; };
  const O = (g, type, f, v) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.value = v; o.connect(a).connect(g); o.start(); return [o, a]; };
  const wob = (param, f, d) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; a.gain.value = d; o.connect(a).connect(param); o.start(); return o; };
  KINDS.room = g => [N(g, 'lowpass', 320, .5, .11)[0], N(g, 'bandpass', 900, .4, .012)[0]];
  KINDS.drill = g => { const a = O(g, 'sawtooth', 3150, .018), b = O(g, 'sine', 6300, .05), c = O(g, 'triangle', 6385, .03), n = N(g, 'highpass', 4200, .6, .05); return [a[0], b[0], c[0], n[0], wob(a[0].frequency, .7, 130), wob(b[0].frequency, .7, 260), wob(c[0].frequency, .9, 210), wob(n[1].gain, 5, .015), N(g, 'bandpass', 1500, .5, .05)[0]]; };
  KINDS.suction = g => { const n = N(g, 'bandpass', 1050, .8, .32), m = N(g, 'highpass', 3000, .4, .05); return [n[0], m[0], wob(n[1].gain, 9, .09), wob(n[2].frequency, 2.3, 380), O(g, 'triangle', 96, .06)[0]]; };
  KINDS.scaler = g => { const a = O(g, 'sine', 7400, .035), b = O(g, 'sine', 9100, .02), n = N(g, 'highpass', 5200, .5, .13); return [a[0], b[0], n[0], wob(a[0].frequency, 3, 300), wob(n[1].gain, 7, .03)]; };
  KINDS.light = g => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = 1980; a.gain.value = 0; o.connect(a).connect(g); const t = ac.currentTime; for (let i = 0; i < 120; i++) { a.gain.setValueAtTime(.09, t + .15 + i * 2.5); a.gain.setValueAtTime(0, t + .27 + i * 2.5); } o.start(); return [o, N(g, 'lowpass', 260, .5, .07)[0]]; };
  KINDS.mirror = g => { const s = [], t = ac.currentTime; for (let i = 0; i < 40; i++) [2960, 5230, 8100].forEach((f, k) => { const o = ac.createOscillator(), a = ac.createGain(), w = t + .1 + i * 2.8; o.frequency.value = f; a.gain.setValueAtTime(0, w); a.gain.linearRampToValueAtTime(.06 / (k + 1), w + .003); a.gain.exponentialRampToValueAtTime(.0001, w + .5 / (k + 1)); o.connect(a).connect(g); o.start(w); o.stop(w + .6); s.push(o); }); return s; };
  const halt = (t = .15) => { if (!cur) return; const c = cur; cur = null; c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, t / 3); setTimeout(() => { c.n.forEach(x => { try { x.stop(); } catch (e) {} }); c.g.disconnect(); }, t * 1000 + 250); };
  return {
    play(k) { init(); ac.resume(); if (cur && cur.k === k) return; halt(.5); if (!KINDS[k]) return; const g = ac.createGain(); g.gain.value = 0; g.connect(out); cur = { k, g, n: KINDS[k](g) }; g.gain.setTargetAtTime(1, ac.currentTime, .18); out.gain.setTargetAtTime(soft ? .3 : .75, ac.currentTime, .05); },
    stop: halt, get now() { return cur && cur.k; },
    phones(on) { soft = on; init(); lp.frequency.setTargetAtTime(on ? 520 : 16000, ac.currentTime, .12); out.gain.setTargetAtTime(on ? .3 : .75, ac.currentTime, .12); }
  };
})();
