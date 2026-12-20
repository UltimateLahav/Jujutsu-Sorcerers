// Procedural sound effects for Jujutsu Sorcerers (Web Audio, no audio files): footsteps, wind, jump, landing, teleport.
// makeSfx(ctx) works with a real AudioContext and with an OfflineAudioContext (the tests render it to WAV and measure it).
// Mix rule for jump / landing / teleport: the DEEP layers (bass) go out at full level, everything else (air, noise, shimmer)
// goes through a soft low-passed bus at half level, so they sound low and round but keep their weight.
function makeSfx(ac) {
  const LEVEL = { master: 0.72, wind: 0.14 };            // wind is meant to be very quiet: about -38 dBFS RMS
  const sr = ac.sampleRate, R = (a, b) => a + Math.random() * (b - a), T = at => (at === undefined ? ac.currentTime + 0.004 : at);

  // ---- output chain: buses -> master -> gentle compressor -> speakers, plus one small room reverb
  const master = ac.createGain(); master.gain.value = LEVEL.master;
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -9; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  const lim = ac.createWaveShaper(), curve = new Float32Array(2049);       // soft limiter: peaks can never clip, quiet sounds pass untouched
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh((i / 1024 - 1) * 1.3) / 1.3 * 1.3 * 0.8;
  lim.curve = curve; master.connect(comp); comp.connect(lim); lim.connect(ac.destination);
  const dry = ac.createGain(); dry.connect(master);
  const irLen = (0.75 * sr) | 0, ir = ac.createBuffer(2, irLen, sr);
  for (let c = 0; c < 2; c++) {                          // rooftop-ish room: noise that decays and gets darker with time
    const d = ir.getChannelData(c); let y = 0;
    for (let i = 0; i < irLen; i++) {
      const t = i / irLen; y += (Math.random() * 2 - 1 - y) * (0.55 - 0.45 * t);
      d[i] = y * Math.pow(1 - t, 3.2) * (i < 48 ? i / 48 : 1);
    }
  }
  const rev = ac.createConvolver(); rev.buffer = ir;
  const wet = ac.createGain(); wet.gain.value = 0.5; rev.connect(wet); wet.connect(master);
  const vol = { master: 1, steps: 1, wind: 1, jump: 1, tele: 1, atk: 1, ce: 1 }, C = {}, st = { on: true, windMul: 1 };   // 1 = the designed level, 2 = twice as loud
  function bus(gain, send, lp, cat) {                    // gain, reverb send amount, optional low-pass cutoff, volume category
    const g = ac.createGain(); g.gain.value = gain; let n = g;
    if (lp) { n = ac.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = lp; n.Q.value = 0.5; g.connect(n); }
    n.connect(cat.dry); const s = ac.createGain(); s.gain.value = send; n.connect(s); s.connect(cat.wet);
    return g;
  }
  for (const name of ['steps', 'jump', 'tele', 'atk', 'ce']) {   // footsteps | jump + landing | teleport | attacks | cursed energy
    const cat = { dry: ac.createGain(), wet: ac.createGain() }; cat.dry.connect(dry); cat.wet.connect(rev);
    C[name] = { cat, step: bus(2, 0.2, 0, cat), deep: bus(0.8, 0.16, 0, cat), soft: bus(0.5, 0.2, 1400, cat) };
  }
  const applyMaster = () => master.gain.setTargetAtTime(st.on ? LEVEL.master * vol.master : 0, ac.currentTime, 0.04);
  let slowF = null;                                      // slow motion: the whole mix goes through a low-pass filter; it is only put into the signal path the first time it is needed
  function slowLp(on, t) {
    if (!slowF) { slowF = ac.createBiquadFilter(); slowF.type = 'lowpass'; slowF.Q.value = 0.6; slowF.frequency.value = 22000; lim.disconnect(); lim.connect(slowF); slowF.connect(ac.destination); }
    slowF.frequency.cancelScheduledValues(t); slowF.frequency.setValueAtTime(Math.max(300, slowF.frequency.value), t); slowF.frequency.exponentialRampToValueAtTime(on ? 1100 : 22000, t + 0.15);
  }

  // ---- building blocks: filtered noise bursts and pitch-gliding tones with click-free envelopes
  const nlen = (2 * sr) | 0, nbuf = ac.createBuffer(1, nlen, sr), nd = nbuf.getChannelData(0);
  for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
  function env(g, t, atk, dur, peak) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function burst(out, t, o) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nbuf; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    env(g, t, o.atk || 0.001, o.dur, o.gain);
    s.connect(f); f.connect(g); g.connect(out); s.loop = o.dur > 1.8; s.start(t, R(0, o.dur > 1.8 ? 1.9 : 1.9 - o.dur)); s.stop(t + o.dur + 0.03);   // the noise clip is 2 s long: longer sounds loop it
  }
  function tone(out, t, o) {
    const s = ac.createOscillator(), g = ac.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur * (o.cur || 0.9));
    env(g, t, o.atk || 0.003, o.dur, o.gain);
    s.connect(g); g.connect(out); s.start(t); s.stop(t + o.dur + 0.03);
  }

  // ---- wind: two looping noise layers (a low breath and a thin whistle) with slow, uneven gusts
  const windGain = ac.createGain(); windGain.gain.value = 0; windGain.connect(dry);
  let windOnNow = false, windBuilt = false;
  function buildWind() {
    const sec = 12, xf = 0.6, L = (sec * sr) | 0, X = (xf * sr) | 0, a = new Float32Array(L + X), out = ac.createBuffer(1, L, sr), o = out.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < L + X; i++) {                    // pink noise (Paul Kellet's filter)
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      a[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    for (let i = 0; i < L; i++) o[i] = a[i];
    for (let i = 0; i < X; i++) { const k = i / X; o[i] = a[i] * Math.sqrt(k) + a[L + i] * Math.sqrt(1 - k); }   // equal-power seam: the loop point is inaudible
    const lo = ac.createBufferSource(), hi = ac.createBufferSource(); lo.buffer = hi.buffer = out; lo.loop = hi.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 560; lp.Q.value = 0.8;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 2.4;
    const gl = ac.createGain(), gh = ac.createGain(), hp = ac.createBiquadFilter(); gl.gain.value = 0.8; gh.gain.value = 0.35;
    hp.type = 'highpass'; hp.frequency.value = 170;
    lo.connect(lp); lp.connect(gl); gl.connect(hp); hi.connect(bp); bp.connect(gh); gh.connect(hp); hp.connect(windGain);
    const lfo = (f, depth, p) => { const s = ac.createOscillator(), g = ac.createGain(); s.frequency.value = f; g.gain.value = depth; s.connect(g); g.connect(p); s.start(); };
    lfo(0.071, 240, lp.frequency); lfo(0.133, 110, lp.frequency); lfo(0.047, 380, bp.frequency); lfo(0.083, 0.28, gl.gain); lfo(0.061, 0.2, gh.gain);
    lo.start(0); hi.start(0, 4.7); windBuilt = true;
  }

  function shout(t, o) {                                // v1.62 a shouted voice: two detuned saws glide from o.f0 up to o.pk and down to o.fe, a rasp and two vowel formants; o.cut ends it dead (no fade), o.crack makes the voice break upwards half way
    const B = C.atk.deep, end = t + o.dur, rise = Math.min(0.3, o.dur * 0.2); if (!st.curve) { st.curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) st.curve[i] = Math.tanh((i / 512 - 1) * 1.8); }
    const out = ac.createGain(), ws = ac.createWaveShaper(), am = ac.createGain(), mix = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), rough = ac.createOscillator(), rg = ac.createGain(), lp = ac.createBiquadFilter();
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(o.gain, t + 0.03);
    if (o.cut) { out.gain.setValueAtTime(o.gain, end - 0.012); out.gain.linearRampToValueAtTime(0.0001, end); } else { out.gain.setValueAtTime(o.gain * 0.92, t + o.dur * 0.7); out.gain.exponentialRampToValueAtTime(0.0001, end); }
    ws.curve = st.curve; am.gain.value = 0.72; rough.type = 'sawtooth'; rough.frequency.value = o.rough; rg.gain.value = 0.28; rough.connect(rg); rg.connect(am.gain); lfo.frequency.value = o.vib; lg.gain.value = o.pk * 0.03; lfo.connect(lg);
    for (const d of [1, 1.013]) { const s = ac.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(o.f0, t); s.frequency.exponentialRampToValueAtTime(o.pk * d, t + rise); if (o.crack) { s.frequency.setValueAtTime(o.pk * d, t + o.dur * 0.5); s.frequency.exponentialRampToValueAtTime(o.pk * 1.24 * d, t + o.dur * 0.56); } s.frequency.exponentialRampToValueAtTime(o.fe * d, end); lg.connect(s.frequency); s.connect(ws); s.start(t); s.stop(end + 0.05); }
    ws.connect(am); o.form.forEach(([f0, f1, q, g]) => { const bp = ac.createBiquadFilter(), gg = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + Math.min(0.7, o.dur * 0.4)); gg.gain.value = g; am.connect(bp); bp.connect(gg); gg.connect(mix); });
    lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 0.5; mix.connect(lp); lp.connect(out); out.connect(B); lfo.start(t); lfo.stop(end + 0.05); rough.start(t); rough.stop(end + 0.05);
    burst(B, t, { type: 'highpass', f: 2600, q: 0.7, dur: Math.min(o.dur, 0.5), gain: 0.18, atk: 0.01 });
  }

  return {
    ac, master,
    step(alt, back, at) {                                // calm, heavy footstep: heel lands with a dull "tok" and a deep thump, the forefoot rolls down a beat later ("da-dum")
      const t = T(at), B = C.steps, v = R(0.9, 1) * (back ? 0.8 : 1), f = R(0.94, 1.06) * (alt ? 1.05 : 0.95) * (back ? 0.94 : 1);
      burst(B.step, t, { dur: 0.085, f: 440 * f, q: 0.9, gain: 1.6 * v, atk: 0.002 });                 // heel body (low mids, no bright click)
      burst(B.step, t, { dur: 0.022, f: 1150 * f, q: 1.0, gain: 0.3 * v, atk: 0.001 });                // faint contact, much softer and lower than before
      tone(B.step, t, { type: 'triangle', f: 118 * f, f2: 52 * f, dur: 0.19, gain: 0.22 * v, atk: 0.004 });   // heavy thump
      tone(B.step, t, { f: 205 * f, f2: 100 * f, dur: 0.07, gain: 0.08 * v, atk: 0.003 });             // knock
      burst(B.step, t + 0.095, { dur: 0.07, f: 320 * f, q: 0.9, gain: 0.9 * v, atk: 0.005 });          // forefoot rolling down
      tone(B.step, t + 0.095, { f: 88 * f, f2: 54 * f, dur: 0.11, gain: 0.09 * v, atk: 0.006 });
    },
    jump(at) {                                           // push-off: deep thump + a soft rising and falling whoosh
      const t = T(at), B = C.jump;
      tone(B.deep, t, { type: 'triangle', f: 122, f2: 62, dur: 0.24, gain: 0.55, atk: 0.004 });
      tone(B.deep, t, { f: 230, f2: 130, dur: 0.09, gain: 0.12, atk: 0.003 });
      burst(B.soft, t, { type: 'lowpass', f: 300, f2: 1100, q: 0.6, dur: 0.22, gain: 0.2, atk: 0.03 });
      burst(B.soft, t + 0.12, { type: 'lowpass', f: 1100, f2: 350, q: 0.6, dur: 0.2, gain: 0.12, atk: 0.02 });
    },
    land(p, at) {                                        // p = 1 normal, 1.6 for the heavy landing after the teleport
      const t = T(at), B = C.jump; p = p || 1;
      tone(B.deep, t, { type: 'triangle', f: 138 - 8 * p, f2: 62, dur: 0.2 + 0.08 * p, gain: 0.42 + 0.1 * p, atk: 0.003 });
      tone(B.deep, t, { f: 250, f2: 125, dur: 0.1 + 0.02 * p, gain: 0.3 + 0.05 * p, atk: 0.002 });
      burst(B.soft, t, { type: 'lowpass', f: 900, f2: 300, q: 0.7, dur: 0.09 + 0.04 * p, gain: 3.2 + 0.8 * p, atk: 0.001 });
      if (p > 1) tone(B.deep, t + 0.02, { f: 72, f2: 40, dur: 0.4, gain: 0.2 * (p - 1), atk: 0.01 });
    },
    charge(at) {                                         // teleport 1: warm energy swells up
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 65, f2: 150, dur: 0.14, gain: 0.22, atk: 0.03, cur: 1 });
      tone(B.soft, t, { type: 'sawtooth', f: 130, f2: 300, dur: 0.14, gain: 0.25, atk: 0.04, cur: 1 });
    },
    vanish(at) {                                         // teleport 2: he folds into a point (pitch dive + air rushing in)
      const t = T(at), B = C.tele;
      tone(B.deep, t, { f: 240, f2: 52, dur: 0.16, gain: 0.5, atk: 0.002, cur: 0.85 });
      burst(B.soft, t, { f: 1400, f2: 300, q: 1.4, dur: 0.12, gain: 0.45, atk: 0.004 });
    },
    arrive(at) {                                         // teleport 3: deep boom where he reappears, with a faint shimmer
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 128, f2: 42, dur: 0.5, gain: 0.42, atk: 0.004 });
      tone(B.deep, t, { f: 256, f2: 84, dur: 0.2, gain: 0.2, atk: 0.003 });
      burst(B.soft, t, { type: 'lowpass', f: 1200, f2: 250, q: 0.7, dur: 0.14, gain: 0.55, atk: 0.002 });
      tone(B.soft, t + 0.03, { f: 523, dur: 0.55, gain: 0.08, atk: 0.02 }); tone(B.soft, t + 0.05, { f: 784, dur: 0.5, gain: 0.05, atk: 0.02 });
    },
    itsense() {                                          // v1.217 Goku feels a strange power far away: two glassy tones that swell and climb together, a breath of high air
      const t = T(), B = C.ce;
      tone(B.soft, t, { f: 740, f2: 1110, dur: 1.2, gain: 0.07, atk: 0.5 }); tone(B.soft, t + 0.1, { f: 1110, f2: 1665, dur: 1.0, gain: 0.04, atk: 0.4 });
      burst(B.soft, t, { type: 'highpass', f: 2200, f2: 7000, q: 0.7, dur: 1.1, gain: 0.05, atk: 0.5 });
    },
    itcharge() {                                         // v1.217 the two fingers on his forehead: a quiet hum that climbs for a second, with a glassy shimmer and tiny ticks on top
      const t = T(), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 110, f2: 220, dur: 1.1, gain: 0.18, atk: 0.35 });
      tone(B.soft, t, { f: 1318, f2: 2637, dur: 1.1, gain: 0.05, atk: 0.5 }); tone(B.soft, t + 0.15, { f: 1760, f2: 3520, dur: 0.9, gain: 0.03, atk: 0.4 });
      for (let i = 0; i < 6; i++) tone(B.soft, t + 0.3 + i * 0.13, { f: 3000 + i * 400, f2: 3300 + i * 400, dur: 0.09, gain: 0.018, atk: 0.004 });
    },
    itvanish(at) {                                       // v1.217 INSTANT TRANSMISSION, leaving: a rising zip that ends in a thin snap, then the low thump of the air closing and a high ping
      const t = T(at), B = C.tele;
      tone(B.soft, t, { f: 300, f2: 4200, dur: 0.16, gain: 0.3, atk: 0.003, cur: 0.8 }); burst(B.soft, t, { type: 'bandpass', f: 600, f2: 6000, q: 1.2, dur: 0.14, gain: 0.5, atk: 0.003 });
      tone(B.deep, t + 0.14, { f: 150, f2: 40, dur: 0.22, gain: 0.5, atk: 0.002 }); tone(B.soft, t + 0.14, { f: 3136, f2: 3000, dur: 0.5, gain: 0.05, atk: 0.002 }); burst(B.soft, t + 0.14, { type: 'highpass', f: 3500, f2: 8000, q: 0.8, dur: 0.06, gain: 0.5, atk: 0.001 });
    },
    itarrive(at) {                                       // v1.217 INSTANT TRANSMISSION, arriving: the zip backwards (it falls) and a soft thump where he lands
      const t = T(at), B = C.tele;
      tone(B.soft, t, { f: 4200, f2: 300, dur: 0.14, gain: 0.3, atk: 0.003, cur: 0.8 }); burst(B.soft, t, { type: 'bandpass', f: 6000, f2: 600, q: 1.2, dur: 0.12, gain: 0.45, atk: 0.003 });
      tone(B.deep, t + 0.1, { f: 130, f2: 45, dur: 0.3, gain: 0.55, atk: 0.002 }); burst(B.deep, t + 0.1, { type: 'lowpass', f: 900, f2: 120, q: 0.7, dur: 0.25, gain: 0.5, atk: 0.002 });
    },
    gkdud() {                                            // v1.217 Yuji's punch that does nothing: a dull little thump, like a fist on a wall of rock, and one tiny dry tick
      const t = T(), B = C.atk;
      tone(B.deep, t, { f: 90, f2: 55, dur: 0.14, gain: 0.35, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 500, f2: 250, q: 1.0, dur: 0.07, gain: 0.5, atk: 0.001 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 5000, q: 1, dur: 0.012, gain: 0.25, atk: 0.001 });
    },
    gkwind() {                                           // v1.217 Goku draws his fist back: the air gathers, a low rumble that swells and a rising rush (half a second)
      const t = T(), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 60, f2: 130, dur: 0.5, gain: 0.3, atk: 0.2 }); burst(B.soft, t, { type: 'bandpass', f: 300, f2: 2400, q: 0.9, dur: 0.5, gain: 0.55, atk: 0.3 });
    },
    gkpunch() {                                          // v1.217 Goku's blow lands: a hard crack, the boom of the hit and a long shock that falls away
      const t = T(), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 130, f2: 26, dur: 1.0, gain: 0.8, atk: 0.002 }); tone(B.deep, t, { f: 260, f2: 60, dur: 0.14, gain: 0.5, atk: 0.001 });
      burst(B.soft, t, { f: 600, f2: 90, q: 0.7, dur: 0.4, gain: 3.4, atk: 0.001 }); burst(B.soft, t, { type: 'highpass', f: 2500, f2: 7000, q: 1, dur: 0.1, gain: 1.4, atk: 0.001 });
      tone(B.soft, t + 0.01, { f: 2093, f2: 1900, dur: 0.9, gain: 0.05, atk: 0.003 });
    },
    fall(at) {                                           // teleport 4: soft falling whoosh
      const t = T(at), B = C.tele;
      burst(B.soft, t, { type: 'lowpass', f: 1000, f2: 160, q: 0.8, dur: 0.36, gain: 0.7, atk: 0.08 });
      tone(B.deep, t, { f: 120, f2: 58, dur: 0.34, gain: 0.12, atk: 0.06 });
    },
    swing(k, at) {                                       // air rushing past the fist / leg: soft rising whoosh (a little deeper for the kick)
      const t = T(at), B = C.atk, kick = [3, 15, 17, 18, 19, 21].includes(k);
      burst(B.soft, t, { f: kick ? 380 : 650, f2: kick ? 1100 : 1700, q: 0.8, dur: kick ? 0.22 : 0.16, gain: kick ? 0.9 : 0.8, atk: 0.04 });
      tone(B.deep, t, { type: 'triangle', f: kick ? 90 : 120, f2: kick ? 60 : 85, dur: 0.16, gain: 0.1, atk: 0.05 });
    },
    hit(k, at) {                                         // impact: deep thump + dull slap + a crackle of cursed energy (red = heavier and longer)
      const t = T(at), B = C.atk, red = [3, 15, 17, 18, 19, 21].includes(k);
      tone(B.deep, t, { type: 'triangle', f: red ? 128 : 150, f2: red ? 52 : 62, dur: red ? 0.4 : 0.26, gain: red ? 0.46 : 0.34, atk: 0.003 });
      tone(B.deep, t, { f: 240, f2: 110, dur: 0.09, gain: 0.3, atk: 0.002 });
      burst(B.soft, t, { f: red ? 500 : 900, f2: red ? 160 : 300, q: 0.9, dur: red ? 0.2 : 0.14, gain: red ? 2.8 : 2.2, atk: 0.001 });
      tone(B.soft, t, { type: 'sawtooth', f: red ? 330 : 560, f2: red ? 90 : 160, dur: red ? 0.3 : 0.18, gain: 0.12, atk: 0.004 });
    },
    lullaby(at) {                                        // v1.93 FREDDY'S DREAM: a music box in a minor key, twenty notes (two plain phrases that sink to the low note), a little out of tune
      const t0 = T(at), B = C.tele, N = [659, 784, 659, 523, 587, 494, 587, 0, 659, 784, 659, 523, 494, 440, 0, 0, 440, 523, 659, 880];
      N.forEach((f, i) => { if (!f) return; const t = t0 + i * 0.26, d = 1 + Math.sin(i * 7.3) * 0.004; tone(B.soft, t, { type: 'sine', f: f * d, dur: 0.7, gain: 0.34, atk: 0.003 }); tone(B.soft, t, { type: 'sine', f: f * 2.01 * d, dur: 0.22, gain: 0.13, atk: 0.002 }); tone(B.soft, t, { type: 'triangle', f: f * 3.02, dur: 0.1, gain: 0.05, atk: 0.001 }); });
    },
    nightmare(at) {                                      // v1.93 the fall into the dream: a deep swell that sinks, a shimmer that falls with it
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'sine', f: 70, f2: 36, dur: 1.5, gain: 0.5, atk: 0.4 }); burst(B.soft, t, { f: 500, f2: 3200, q: 0.5, dur: 1.2, gain: 1.4, atk: 0.5 }); tone(B.soft, t + 0.1, { type: 'sine', f: 880, f2: 220, dur: 1.1, gain: 0.12, atk: 0.2 });
    },
    clawscrape(at) {                                     // v1.93 claws dragged along a pipe: a thin screech
      const t = T(at), B = C.atk;      // (the open bus, not the soft one: the soft one is low-passed at 1400 Hz and would take the screech away)
      burst(B.deep, t, { type: 'highpass', f: 2400, f2: 5200, q: 2.5, dur: 0.28, gain: 0.45, atk: 0.004 }); tone(B.deep, t, { type: 'sawtooth', f: 2800, f2: 1500, dur: 0.24, gain: 0.025, atk: 0.003 });
    },
    wakeup(at) {                                         // v1.93 he wakes up: a rising rush of air and a thump
      const t = T(at), B = C.tele;
      burst(B.soft, t, { f: 300, f2: 5000, q: 0.6, dur: 0.5, gain: 2.0, atk: 0.2 }); tone(B.deep, t + 0.35, { type: 'triangle', f: 90, f2: 50, dur: 0.3, gain: 0.4, atk: 0.005 });
    },
    splash(at) {                                         // v1.90 boiling water hits something: a wet slap, a hiss of steam
      const t = T(at), B = C.atk;
      burst(B.soft, t, { f: 3200, f2: 900, q: 0.6, dur: 0.34, gain: 2.6, atk: 0.002 }); burst(B.soft, t + 0.04, { f: 6500, f2: 2600, q: 0.9, dur: 0.55, gain: 1.3, atk: 0.01 });
      tone(B.deep, t, { type: 'triangle', f: 150, f2: 60, dur: 0.18, gain: 0.3, atk: 0.003 });
    },
    ripple(at) {                                         // v1.90 the floor turns to water: a soft bubbling rise
      const t = T(at), B = C.atk;
      tone(B.soft, t, { type: 'sine', f: 260, f2: 640, dur: 0.16, gain: 0.22, atk: 0.01 }); tone(B.soft, t + 0.12, { type: 'sine', f: 340, f2: 820, dur: 0.14, gain: 0.18, atk: 0.01 });
      burst(B.soft, t, { f: 1800, f2: 900, q: 0.7, dur: 0.3, gain: 0.9, atk: 0.02 });
    },
    smack(k, at) {                                       // the body blow when a hit lands on something: deep thump + dull slap
      const t = T(at), B = C.atk, red = [3, 15, 17, 18, 19, 21].includes(k);
      tone(B.deep, t, { type: 'triangle', f: red ? 100 : 124, f2: 46, dur: red ? 0.34 : 0.22, gain: red ? 0.5 : 0.38, atk: 0.003 });
      burst(B.soft, t, { f: red ? 450 : 700, f2: 180, q: 0.8, dur: 0.12, gain: red ? 3.0 : 2.4, atk: 0.001 });
    },
    sukcut(k, at) {                                      // v1.111 an invisible slash lands (Sukuna's AIR CUT and CUT STORM): a thin, dry "tsk" of air (a very short band of noise sweeping up) with a faint high ring; k 0 - 3 = a little higher each time, so that a flurry of them does not sound the same
      const t = T(at), B = C.atk, up = 1 + 0.07 * ((k | 0) % 4);
      burst(B.soft, t, { type: 'bandpass', f: 2800 * up, f2: 7600 * up, q: 3.5, dur: 0.1, gain: 1.1, atk: 0.004 });
      tone(C.tele.soft, t + 0.012, { f: 3300 * up, f2: 3150 * up, dur: 0.13, gain: 0.035, atk: 0.002 });
    },
    sukfire(k, at) {                                     // v1.120 Sukuna's FLAME (the BLUE move OPEN): k 0 = the flames light on his hands (a soft whoomp that opens upward, a low rumble, a few crackles), 1 = the clap (a sharp clap and a whump of fire), 2 = the bow is drawn (a creak and a rising roar), 3 = the arrow is let go (a hard crack, a huge whoosh, a deep boom and a roar), 4 = the arrow lands (a sizzling burst and a boom), 5 = one tick of the burn (a tiny crackle)
      const t = T(at), B = C.atk, D = C.tele, crackle = (n, t0, span, gain) => { for (let i = 0; i < n; i++) burst(B.soft, t0 + R(0, span), { type: 'highpass', f: R(2800, 6000), q: 0.7, dur: R(0.008, 0.02), gain, atk: 0.001 }); };
      if (k === 0) { burst(B.soft, t, { f: 260, f2: 1700, q: 0.9, dur: 0.38, gain: 1.1, atk: 0.06 }); tone(B.deep, t, { type: 'triangle', f: 80, f2: 120, dur: 0.45, gain: 0.25, atk: 0.1 }); crackle(9, t + 0.05, 0.5, 0.5); }
      else if (k === 1) { burst(B.soft, t, { f: 1900, f2: 900, q: 0.8, dur: 0.06, gain: 2.6, atk: 0.001 }); burst(B.soft, t + 0.01, { f: 180, f2: 1500, q: 0.8, dur: 0.45, gain: 1.4, atk: 0.02 }); tone(B.deep, t, { type: 'triangle', f: 130, f2: 50, dur: 0.5, gain: 0.5, atk: 0.003 }); crackle(8, t + 0.05, 0.4, 0.55); }
      else if (k === 2) { tone(B.deep, t, { type: 'sawtooth', f: 90, f2: 240, dur: 0.7, gain: 0.1, atk: 0.2 }); burst(B.soft, t, { f: 500, f2: 2600, q: 1.6, dur: 0.7, gain: 0.7, atk: 0.3 }); tone(D.soft, t + 0.05, { type: 'square', f: 620, f2: 430, dur: 0.12, gain: 0.03, atk: 0.005 }); crackle(10, t, 0.7, 0.45); }
      else if (k === 3) { burst(B.soft, t, { f: 4200, f2: 800, q: 0.8, dur: 0.07, gain: 3.4, atk: 0.001 }); burst(B.soft, t, { f: 700, f2: 180, q: 0.7, dur: 0.95, gain: 1.9, atk: 0.01 }); tone(B.deep, t, { type: 'triangle', f: 170, f2: 38, dur: 0.75, gain: 0.6, atk: 0.003 }); burst(B.soft, t + 0.05, { type: 'lowpass', f: 1400, f2: 300, q: 0.7, dur: 0.9, gain: 0.8, atk: 0.1 }); crackle(14, t + 0.05, 0.8, 0.5); }
      else if (k === 4) { burst(B.soft, t, { f: 2600, f2: 400, q: 0.8, dur: 0.35, gain: 1.6, atk: 0.002 }); tone(B.deep, t, { type: 'triangle', f: 120, f2: 40, dur: 0.5, gain: 0.5, atk: 0.003 }); crackle(10, t + 0.03, 0.5, 0.6); }
      else { crackle(4, t, 0.15, 2); burst(B.soft, t, { f: 900, f2: 300, q: 0.8, dur: 0.12, gain: 0.5, atk: 0.005 }); }
    },
    sukfuga(k, at) {                                     // v1.127 Sukuna's FUGA inside the domain (the cutscene): k 0 = the charge (a low growl and a hiss of fire that swell for 7 s), 1 = the arrow is let go and flies (a rising whoosh over a low roar), 2 = it lands (a hard crack, a huge deep boom, a long roar of fire and a rain of crackles), 3 = the fire after it (a long dying roar and crackles)
      const t = T(at), B = C.atk, crackle = (n, t0, span, gain) => { for (let i = 0; i < n; i++) burst(B.soft, t0 + R(0, span), { type: 'highpass', f: R(2800, 6000), q: 0.7, dur: R(0.008, 0.02), gain, atk: 0.001 }); };
      if (k === 0) { tone(B.deep, t, { type: 'sawtooth', f: 48, f2: 150, dur: 7.2, gain: 0.09, atk: 6 }); burst(B.soft, t, { f: 300, f2: 2200, q: 1.1, dur: 7.2, gain: 0.5, atk: 6.2 }); crackle(40, t + 1, 6, 0.35); }
      else if (k === 1) { burst(B.soft, t, { type: 'bandpass', f: 400, f2: 3200, q: 1.2, dur: 0.9, gain: 1.5, atk: 0.5 }); tone(B.deep, t, { type: 'triangle', f: 70, f2: 140, dur: 0.9, gain: 0.35, atk: 0.4 }); crackle(14, t, 0.9, 0.5); }
      else if (k === 2) { burst(B.soft, t, { type: 'bandpass', f: 3600, f2: 600, q: 0.8, dur: 0.1, gain: 3.6, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 90, f2: 26, dur: 1.3, gain: 0.75, atk: 0.003 }); burst(B.soft, t + 0.02, { type: 'lowpass', f: 2200, f2: 160, q: 0.7, dur: 1.7, gain: 1.9, atk: 0.01 }); tone(B.deep, t + 0.05, { type: 'sine', f: 52, f2: 30, dur: 1.6, gain: 0.5, atk: 0.01 }); crackle(34, t + 0.05, 1.6, 0.6); }
      else { burst(B.soft, t, { type: 'lowpass', f: 1500, f2: 120, q: 0.7, dur: 3, gain: 0.8, atk: 0.2 }); crackle(46, t, 3.2, 0.4); }
    },
    sukimp(at) {                                         // v1.118 the impact frame of Sukuna's DASH SLASH: a hard crack (a flash of noise from high to low), a deep boom that falls away and a cold thin ring, then nothing while the cut opens
      const t = T(at), B = C.atk, D = C.tele;
      burst(B.soft, t, { type: 'bandpass', f: 3400, f2: 700, q: 0.8, dur: 0.08, gain: 3.2, atk: 0.001 });
      tone(B.deep, t, { type: 'triangle', f: 150, f2: 34, dur: 0.6, gain: 0.55, atk: 0.003 });
      burst(B.soft, t + 0.02, { f: 900, f2: 120, q: 0.8, dur: 0.2, gain: 1.6, atk: 0.002 });
      tone(D.soft, t + 0.05, { f: 2640, f2: 2600, dur: 0.5, gain: 0.04, atk: 0.004 });
    },
    sukdom(k, at) {                                      // v1.124 Sukuna's ULTIMATE, the Malevolent Shrine: k 0 = the sign begins (a low cursed drone that swells and a breath of air), 1 = the two fingertips touch (a cold bell and a thump), 2 = the picture of his face appears behind him (a crack, a deep boom and a dark crimson chord), 3 = the shrine opens and rises out of the ground (a long rumble, scraping stone and a rattle of bones), 4 = the flood of slashes (a burst of fast thin cuts), 5 = one of the 40 cuts (a short dry slash and a soft thud: it plays every half second, so it is quiet), 6 = the shrine sinks away (a long falling rumble and a fading drone)
      const t = T(at), B = C.atk, D = C.tele, rattle = (n, t0, span, gain) => { for (let i = 0; i < n; i++) burst(B.soft, t0 + R(0, span), { type: 'bandpass', f: R(1400, 3600), q: 4, dur: R(0.012, 0.03), gain, atk: 0.001 }); };
      if (k === 0) { tone(B.deep, t, { type: 'sawtooth', f: 52, f2: 74, dur: 1.5, gain: 0.16, atk: 0.7 }); tone(D.soft, t + 0.1, { type: 'sawtooth', f: 156, f2: 222, dur: 1.3, gain: 0.03, atk: 0.8 }); burst(B.soft, t, { type: 'bandpass', f: 400, f2: 1400, q: 2.2, dur: 1.2, gain: 0.5, atk: 0.7 }); }
      else if (k === 1) { tone(D.soft, t, { f: 1480, f2: 1470, dur: 0.7, gain: 0.07, atk: 0.002 }); tone(D.soft, t, { f: 2217, f2: 2205, dur: 0.55, gain: 0.04, atk: 0.002 }); tone(B.deep, t, { type: 'triangle', f: 110, f2: 46, dur: 0.35, gain: 0.4, atk: 0.003 }); burst(B.soft, t, { f: 3600, f2: 1200, q: 1, dur: 0.05, gain: 1.4, atk: 0.001 }); }
      else if (k === 2) { burst(B.soft, t, { f: 4200, f2: 600, q: 0.8, dur: 0.09, gain: 3.2, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 150, f2: 30, dur: 0.9, gain: 0.7, atk: 0.003 }); for (const [f, d] of [[110, 0], [138.6, 1.007], [165, 0.994], [220, 1.004]]) tone(D.soft, t + 0.02, { type: 'sawtooth', f: f * (d || 1), f2: f * (d || 1) * 0.97, dur: 1.4, gain: 0.04, atk: 0.12 }); burst(B.soft, t + 0.03, { type: 'lowpass', f: 1800, f2: 200, q: 0.7, dur: 0.8, gain: 1.1, atk: 0.01 }); }
      else if (k === 3) { burst(B.soft, t, { type: 'lowpass', f: 260, f2: 90, q: 0.9, dur: 2.0, gain: 2.4, atk: 0.15 }); tone(B.deep, t, { type: 'triangle', f: 64, f2: 28, dur: 1.9, gain: 0.7, atk: 0.04 }); tone(B.deep, t + 0.2, { type: 'sawtooth', f: 40, f2: 62, dur: 1.5, gain: 0.12, atk: 0.5 }); burst(B.soft, t + 0.1, { type: 'bandpass', f: 500, f2: 1900, q: 2.5, dur: 1.5, gain: 0.8, atk: 0.2 }); rattle(26, t + 0.15, 1.7, 0.7); burst(B.soft, t + 1.6, { f: 700, f2: 120, q: 0.8, dur: 0.3, gain: 1.5, atk: 0.002 }); tone(B.deep, t + 1.6, { type: 'triangle', f: 90, f2: 34, dur: 0.5, gain: 0.5, atk: 0.003 }); }
      else if (k === 4) { for (let i = 0; i < 16; i++) { const up = R(0.85, 1.5); burst(B.soft, t + i * 0.03 + R(0, 0.02), { type: 'bandpass', f: 2800 * up, f2: 7600 * up, q: 3.5, dur: R(0.06, 0.12), gain: R(1.1, 1.8), atk: 0.003 }); } tone(C.tele.soft, t, { f: 3400, f2: 3100, dur: 0.4, gain: 0.05, atk: 0.003 }); }
      else if (k === 5) { const up = R(0.88, 1.2); burst(B.soft, t, { type: 'bandpass', f: 3000 * up, f2: 8200 * up, q: 3.2, dur: 0.09, gain: 1.3, atk: 0.003 }); tone(B.deep, t + 0.01, { type: 'triangle', f: 96, f2: 52, dur: 0.14, gain: 0.2, atk: 0.002 }); }
      else { burst(B.soft, t, { type: 'lowpass', f: 420, f2: 70, q: 0.9, dur: 1.4, gain: 1.5, atk: 0.05 }); tone(B.deep, t, { type: 'triangle', f: 70, f2: 24, dur: 1.4, gain: 0.42, atk: 0.02 }); tone(B.deep, t, { type: 'sawtooth', f: 74, f2: 38, dur: 1.2, gain: 0.08, atk: 0.1 }); rattle(14, t, 1.0, 0.4); }
    },
    sukdis(at) {                                         // v1.112 DISMANTLE: the stop of time and the word: a heavy thump, a deep growl that slides down (a saw through a band that opens and closes, like a voice), a long low swell and a thin cold ring on top
      const t = T(at), B = C.atk, D = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 120, f2: 38, dur: 0.9, gain: 0.5, atk: 0.004 });
      burst(B.soft, t, { f: 400, f2: 80, q: 0.8, dur: 0.12, gain: 2.4, atk: 0.001 });
      tone(B.deep, t + 0.08, { type: 'sawtooth', f: 96, f2: 70, dur: 0.75, gain: 0.16, atk: 0.12 });
      burst(B.soft, t + 0.1, { type: 'bandpass', f: 300, f2: 900, q: 2.5, dur: 0.6, gain: 0.5, atk: 0.2 });
      tone(D.soft, t + 0.3, { f: 1760, f2: 1740, dur: 0.9, gain: 0.04, atk: 0.01 });
    },
    ko(at) {                                             // the dummy goes down: a heavy hit, a whoosh as he topples, then the thud on the floor
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 150, f2: 44, dur: 0.55, gain: 0.5, atk: 0.004 });
      burst(B.soft, t, { f: 1100, f2: 200, q: 0.8, dur: 0.45, gain: 1.2, atk: 0.03 });
      tone(B.deep, t + 0.4, { type: 'triangle', f: 112, f2: 40, dur: 0.45, gain: 0.45, atk: 0.003 });
      burst(B.soft, t + 0.4, { f: 600, f2: 160, q: 0.8, dur: 0.18, gain: 3.2, atk: 0.001 });
    },
    rip(at) {                                            // v1.128 GRAPHIC DAMAGE: a limb comes off: a snap, a wet tearing rasp, a heavy thump, a splash and the piece landing
      const t = T(at), B = C.atk;
      burst(B.soft, t, { type: 'bandpass', f: 2400, f2: 700, q: 2.2, dur: 0.07, gain: 2.0, atk: 0.001 });
      burst(B.soft, t + 0.02, { type: 'bandpass', f: 500, f2: 260, q: 1.4, dur: 0.35, gain: 1.1, atk: 0.04 });
      tone(B.deep, t, { type: 'triangle', f: 130, f2: 42, dur: 0.5, gain: 0.55, atk: 0.004 });
      burst(B.soft, t + 0.18, { type: 'lowpass', f: 900, f2: 200, q: 0.8, dur: 0.3, gain: 1.4, atk: 0.01 });
      tone(B.deep, t + 0.42, { type: 'triangle', f: 100, f2: 36, dur: 0.3, gain: 0.4, atk: 0.003 });
    },
    finisher(at) {                                       // all four hits landed in order: a low swell with a faint shimmer
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 80, f2: 200, dur: 0.36, gain: 0.3, atk: 0.05 });
      tone(B.soft, t + 0.05, { f: 392, dur: 0.5, gain: 0.07, atk: 0.03 }); tone(B.soft, t + 0.1, { f: 523, dur: 0.5, gain: 0.05, atk: 0.03 });
    },
    rct(k, at) {                                         // v1.129 RCT (white cursed energy heals the body): 0 = it starts (a soft rising shimmer over a low swell), 1 = everything is whole again (a bright three-note chime)
      const t = T(at), B = C.atk;
      if (!k) { tone(B.deep, t, { type: 'triangle', f: 130, f2: 260, dur: 0.6, gain: 0.1, atk: 0.12 }); for (let i = 0; i < 4; i++) tone(B.soft, t + i * 0.09, { f: 392 * Math.pow(1.26, i), dur: 0.7, gain: 0.05, atk: 0.06 }); }
      else for (let i = 0; i < 3; i++) tone(B.soft, t + i * 0.07, { f: 659 * Math.pow(1.5, i), dur: 0.55, gain: 0.06, atk: 0.01 });
    },
    hurt(k, at) {                                        // Gojo takes a hit: a dull thump and slap (a different, softer voice than the hit he deals)
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 112, f2: 50, dur: 0.3, gain: 0.45, atk: 0.003 });
      burst(B.soft, t, { f: 520, f2: 160, q: 0.8, dur: 0.14, gain: 2.6, atk: 0.001 });
    },
    pull(at) {                                           // Lapse Blue: a low hum swells as the orb gathers, air is sucked in, a deep thump as the enemy is dragged to him
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 70, f2: 170, dur: 0.34, gain: 0.3, atk: 0.12, cur: 1 });
      burst(B.soft, t, { f: 1500, f2: 260, q: 1.2, dur: 0.34, gain: 0.8, atk: 0.1 });
      tone(B.deep, t + 0.2, { type: 'triangle', f: 150, f2: 50, dur: 0.3, gain: 0.4, atk: 0.004 });
    },
    stun(at) {                                           // the enemy is caught: a short crackle of blue energy
      const t = T(at), B = C.tele;
      tone(B.soft, t, { type: 'sawtooth', f: 520, f2: 130, dur: 0.22, gain: 0.14, atk: 0.004 });
      burst(B.soft, t, { f: 1200, f2: 300, q: 1.0, dur: 0.16, gain: 0.9, atk: 0.002 });
    },
    block(at) {                                          // BLOCK: a hit bounces off the forcefield: a low thud, a bright ring and a crackle
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 190, f2: 90, dur: 0.12, gain: 0.35, atk: 0.003 });
      tone(B.soft, t, { f: 1500, f2: 900, dur: 0.2, gain: 0.25, atk: 0.002 });
      burst(B.soft, t, { type: 'highpass', f: 3200, q: 0.6, dur: 0.14, gain: 0.5, atk: 0.001 });
    },
    noce(at) {                                           // NO CURSED ENERGY: a dull, falling two-note buzz (the move is refused)
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'square', f: 230, f2: 160, dur: 0.09, gain: 0.14, atk: 0.003 });
      tone(B.deep, t + 0.11, { type: 'square', f: 175, f2: 105, dur: 0.12, gain: 0.14, atk: 0.003 });
    },
    dash(k, at) {                                        // DASH: a quick push-off thump, a rushing whoosh and a scuff as he skids (k: 0 forward, 1 back = a little lower and softer)
      const t = T(at), B = C.jump, b = k ? 0.85 : 1;
      tone(B.deep, t, { type: 'triangle', f: 150 * b, f2: 70 * b, dur: 0.14, gain: 0.45, atk: 0.004 });
      burst(B.soft, t, { type: 'bandpass', f: 500 * b, f2: 2600 * b, q: 0.7, dur: 0.26, gain: 0.55, atk: 0.03 });
      burst(B.soft, t + 0.2, { f: 900, f2: 300, q: 0.9, dur: 0.16, gain: 0.35, atk: 0.01 });
    },
    mbcharge(at) {                                       // MAX BLUE 1: a long rising swell with air rushing in as the orb forms
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 60, f2: 180, dur: 1.4, gain: 0.3, atk: 0.9, cur: 1 });
      tone(B.soft, t, { type: 'sawtooth', f: 120, f2: 360, dur: 1.4, gain: 0.2, atk: 1.0, cur: 1 });
      burst(B.soft, t, { f: 300, f2: 2000, q: 1.0, dur: 1.4, gain: 0.7, atk: 0.9 });
    },
    orbstart(at) {                                       // MAX BLUE 2: the orb is released: a deep boom
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 92, f2: 34, dur: 0.7, gain: 0.55, atk: 0.004 });
      burst(B.soft, t, { f: 1200, f2: 200, q: 0.8, dur: 0.4, gain: 1.4, atk: 0.003 });
    },
    orb(dur, at) {                                       // MAX BLUE 3: while the orb lives: a deep swelling hum, a buzzing mid layer phones can actually play, and air rushing in
      const t = T(at), B = C.tele; dur = dur || 3.4;
      const swell = (g, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.5); g.gain.setValueAtTime(peak, t + Math.max(0.6, dur - 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
      for (const [f, g] of [[55, 0.17], [82, 0.1], [110, 0.05]]) {
        const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'triangle';
        o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f, t + 0.6); swell(gn, g);
        o.connect(gn); gn.connect(B.deep); o.start(t); o.stop(t + dur + 0.05);
      }
      const lp = ac.createBiquadFilter(), lg = ac.createGain(), lfo = ac.createOscillator(), ld = ac.createGain();   // two slightly detuned saws beat against each other, the filter breathes
      lp.type = 'lowpass'; lp.frequency.value = 640; lp.Q.value = 1.1; swell(lg, 0.07); lfo.frequency.value = 0.9; ld.gain.value = 220; lfo.connect(ld); ld.connect(lp.frequency);
      for (const f of [110, 111.6, 165]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + dur + 0.05); }
      lp.connect(lg); lg.connect(B.soft); lfo.start(t); lfo.stop(t + dur + 0.05);
      burst(B.soft, t, { f: 450, f2: 1700, q: 0.7, dur, gain: 0.4, atk: 0.7 });   // the pull: a long, slowly rising rush of air
    },
    orbend(at) {                                         // MAX BLUE 4: the orb collapses in a heavy blast
      const t = T(at), B = C.tele;
      tone(B.deep, t, { type: 'triangle', f: 130, f2: 30, dur: 0.8, gain: 0.62, atk: 0.003 });
      burst(B.soft, t, { f: 1400, f2: 180, q: 0.8, dur: 0.6, gain: 1.6, atk: 0.003 });
    },
    ceon(at) {                                           // CURSED ENERGY on: a low swell and a rising hum with air rushing in, then it ignites with a crack and a few dry ticks (kept in the mid range so phone speakers play it, and well below the harsh treble)
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 55, f2: 165, dur: 0.5, gain: 0.26, atk: 0.12, cur: 1 });
      tone(B.deep, t, { type: 'triangle', f: 180, f2: 520, dur: 0.45, gain: 0.15, atk: 0.1, cur: 1 });
      burst(B.deep, t, { f: 600, f2: 2800, q: 1.2, dur: 0.42, gain: 0.4, atk: 0.1 });
      tone(B.deep, t + 0.36, { type: 'triangle', f: 130, f2: 58, dur: 0.3, gain: 0.3, atk: 0.003 });
      burst(B.deep, t + 0.36, { f: 1700, q: 0.9, dur: 0.1, gain: 0.5, atk: 0.001 });
      for (let k = 0; k < 4; k++) burst(B.deep, t + 0.4 + k * 0.06 + R(0, 0.03), { f: R(1500, 3600), q: 2.2, dur: R(0.015, 0.03), gain: R(0.22, 0.38), atk: 0.001 });
    },
    ceoff(at) {                                          // CURSED ENERGY off: the energy drains away (a falling hum and a short falling hiss)
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 420, f2: 110, dur: 0.3, gain: 0.1, atk: 0.005 });
      tone(B.deep, t, { type: 'triangle', f: 120, f2: 45, dur: 0.3, gain: 0.2, atk: 0.005 });
      burst(B.deep, t, { f: 2200, f2: 400, q: 1.0, dur: 0.28, gain: 0.28, atk: 0.004 });
    },
    cecrackle(at) {                                      // while it burns: two to four dry electric ticks, now and then with a thin buzz under them (quiet)
      const t = T(at), B = C.ce; let u = 0;
      for (let k = 0, n = 2 + ((Math.random() * 3) | 0); k < n; k++) { u += R(0.025, 0.09); burst(B.deep, t + u, { f: R(1500, 3500), q: 2.4, dur: R(0.012, 0.028), gain: R(0.13, 0.27), atk: 0.001 }); }
      if (Math.random() < 0.5) tone(B.deep, t, { type: 'triangle', f: R(150, 240), f2: R(80, 120), dur: 0.07, gain: 0.045, atk: 0.003 });
    },
    redcharge(at) {                                      // RED: a low hum that climbs for a second while the orb gathers, with a quickening pulse
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 70, f2: 210, dur: 1.0, gain: 0.3, atk: 0.5, cur: 1 });
      tone(B.deep, t, { type: 'sawtooth', f: 140, f2: 420, dur: 1.0, gain: 0.07, atk: 0.6, cur: 1 });
      burst(B.deep, t, { f: 500, f2: 2600, q: 1.1, dur: 1.0, gain: 0.3, atk: 0.6 });
      for (let k = 0; k < 6; k++) tone(B.deep, t + 0.2 + k * (0.16 - k * 0.015), { type: 'triangle', f: 110, f2: 70, dur: 0.1, gain: 0.12 + 0.03 * k, atk: 0.004 });
    },
    redfire(at) {                                        // RED released: a sharp whoosh and a bright ping
      const t = T(at), B = C.ce;
      burst(B.deep, t, { f: 500, f2: 3500, q: 0.9, dur: 0.25, gain: 0.5, atk: 0.01 });
      tone(B.deep, t, { type: 'triangle', f: 300, f2: 90, dur: 0.3, gain: 0.25, atk: 0.003 });
      tone(B.deep, t, { f: 1200, f2: 800, dur: 0.15, gain: 0.08, atk: 0.002 });
    },
    domainstart(at) {                                    // DOMAIN: the hand rises. A deep swell and two heartbeats
      const t = T(at), B = C.ce;
      tone(B.deep, t, { f: 38, f2: 62, dur: 0.95, gain: 0.3, atk: 0.35, cur: 1 });
      burst(B.soft, t, { type: 'highpass', f: 400, f2: 3200, q: 0.7, dur: 0.95, gain: 0.25, atk: 0.5 });
      for (const k of [0.15, 0.5]) tone(B.deep, t + k, { f: 78, f2: 38, dur: 0.2, gain: 0.45, atk: 0.004 });
    },
    domainface(at) {                                     // the cut-in: two slow heartbeats, a breathy whisper and a glassy shimmer that grows
      const t = T(at), B = C.ce;
      for (const k of [0, 0.5]) { tone(B.deep, t + k, { f: 70, f2: 34, dur: 0.24, gain: 0.55, atk: 0.004 }); tone(B.deep, t + k + 0.13, { f: 60, f2: 32, dur: 0.2, gain: 0.35, atk: 0.004 }); }
      burst(B.soft, t + 0.2, { f: 1500, f2: 2600, q: 0.5, dur: 2.6, gain: 0.5, atk: 1.2 });
      [880, 1320, 1760].forEach((f, i) => tone(B.soft, t + 0.3 + i * 0.25, { f, f2: f * 1.01, dur: 2.2, gain: 0.04, atk: 1.1, cur: 1 }));
    },
    domainzoom(at) {                                     // the push-in on the eyes: a riser that climbs for 1.7 s
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'sawtooth', f: 70, f2: 1500, dur: 1.7, gain: 0.06, atk: 1.2, cur: 1 });
      tone(B.deep, t, { f: 40, f2: 90, dur: 1.7, gain: 0.28, atk: 1.2, cur: 1 });
      burst(B.soft, t, { type: 'highpass', f: 500, f2: 6500, q: 0.7, dur: 1.7, gain: 0.4, atk: 1.3 });
      for (let k = 0; k < 6; k++) tone(B.deep, t + 0.25 + k * 0.25, { f: 90, f2: 40, dur: 0.15, gain: 0.35, atk: 0.004 });
    },
    domainburst(at) {                                    // the domain opens: a colossal boom, a bright shimmer and a long tail of sparkles
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 80, f2: 20, dur: 1.8, gain: 0.7, atk: 0.003 });
      tone(B.deep, t, { f: 180, f2: 45, dur: 0.6, gain: 0.35, atk: 0.002 });
      burst(B.deep, t, { f: 3000, f2: 120, q: 0.6, dur: 1.4, gain: 0.9, atk: 0.002 });
      burst(B.soft, t + 0.05, { type: 'highpass', f: 2500, f2: 900, q: 0.6, dur: 1.8, gain: 0.5, atk: 0.04 });
      for (let k = 0; k < 20; k++) tone(B.soft, t + 0.08 + k * 0.07, { f: R(1800, 5200), f2: R(1500, 4000), dur: R(0.15, 0.4), gain: R(0.02, 0.06), atk: 0.003 });
    },
    voidon() {                                           // the Infinite Void: a low drifting drone that fades in (voidoff() fades it out)
      if (st.voidN) return; const t = ac.currentTime, g = ac.createGain(), nodes = []; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 1.5); g.connect(C.ce.deep);
      [[55, 'sine', 0], [82.4, 'sine', 3], [110.3, 'triangle', -4], [164.8, 'sine', 5]].forEach(([f, ty, d], i) => { const o = ac.createOscillator(), og = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = d; og.gain.value = 0.5 / (1 + i * 0.6); lfo.frequency.value = 0.07 + i * 0.05; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(g); o.start(t); lfo.start(t); nodes.push(o, lfo); });
      const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = nbuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.6; ng.gain.value = 0.12; ns.connect(nf); nf.connect(ng); ng.connect(g); ns.start(t); nodes.push(ns);
      st.voidN = { g, nodes };
    },
    voidoff() { const v = st.voidN; if (!v) return; st.voidN = null; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t); v.g.gain.linearRampToValueAtTime(0.0001, t + 0.7); v.nodes.forEach(n => { try { n.stop(t + 0.8); } catch (e) { } }); },
    voidping(at) { const t = T(at), B = C.ce, f = R(1500, 4200); tone(B.soft, t, { f, f2: f * 0.98, dur: R(0.3, 0.6), gain: 0.05, atk: 0.003 }); },
    mhum() {                                             // v1.54 THE MASTER's room: a low cold drone (a few low notes that beat slowly, a thin hiss) that fades in over 2.5 s (mhumoff() fades it out)
      if (st.mhumN) return; const t = ac.currentTime, g = ac.createGain(), nodes = []; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11, t + 2.5); g.connect(C.ce.deep);
      [[41.2, 'sine', 0], [61.8, 'sine', 6], [82.4, 'triangle', -5], [123.5, 'sine', 4]].forEach(([f, ty, d], i) => { const o = ac.createOscillator(), og = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = d; og.gain.value = 0.5 / (1 + i * 0.6); lfo.frequency.value = 0.07 + i * 0.05; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(g); o.start(t); lfo.start(t); nodes.push(o, lfo); });
      const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = nbuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 5200; nf.Q.value = 3; ng.gain.value = 0.02; ns.connect(nf); nf.connect(ng); ng.connect(g); ns.start(t); nodes.push(ns);
      st.mhumN = { g, nodes };
    },
    mhumoff() { const v = st.mhumN; if (!v) return; st.mhumN = null; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t); v.g.gain.linearRampToValueAtTime(0.0001, t + 1.6); v.nodes.forEach(n => { try { n.stop(t + 1.7); } catch (e) { } }); },
    mflash(at) {                                         // the Cat dies on the Master's screen: a bright shimmer that swells, a deep thump
      const t = T(at), B = C.ce; burst(B.soft, t, { type: 'highpass', f: 1500, f2: 6000, q: 0.7, dur: 0.7, gain: 0.3, atk: 0.12 }); tone(B.soft, t, { f: 880, f2: 2600, dur: 0.6, gain: 0.05, atk: 0.1 }); tone(B.deep, t + 0.05, { f: 70, f2: 30, dur: 0.9, gain: 0.4, atk: 0.004 });
    },
    mstatic(at) {                                        // the screen dies: a burst of static, a falling electronic whine, a last low thud
      const t = T(at), B = C.atk; burst(B.soft, t, { type: 'highpass', f: 1800, f2: 5000, q: 0.7, dur: 0.9, gain: 0.4, atk: 0.004 }); tone(B.soft, t, { type: 'sawtooth', f: 2600, f2: 90, dur: 0.8, gain: 0.06, atk: 0.002 }); tone(B.deep, t + 0.6, { f: 60, f2: 40, dur: 0.5, gain: 0.25, atk: 0.003 });
    },
    mdoor(k, at) {                                       // a heavy door: a rusty hinge (a rising wobbling whine under a band of noise) and a stone rumble; k = how big (1 = the whole opening, 0.45 = a far creak)
      k = k || 1; const t = T(at), B = C.atk, d = 1.2 + 1.6 * k;
      tone(B.soft, t, { type: 'sawtooth', f: 180, f2: 420, dur: d, gain: 0.05 * k, atk: 0.3, cur: 1 }); tone(B.soft, t + 0.1, { type: 'square', f: 260, f2: 610, dur: d * 0.8, gain: 0.02 * k, atk: 0.4, cur: 1 });
      burst(B.soft, t, { type: 'bandpass', f: 700, f2: 1500, q: 4, dur: d, gain: 0.12 * k, atk: 0.3 }); burst(B.deep, t, { type: 'lowpass', f: 160, f2: 80, q: 0.7, dur: d, gain: 0.3 * k, atk: 0.2 });
    },
    mfoot(at) {                                          // one soft, slow footstep on stone
      const t = T(at); burst(C.steps.step, t, { type: 'lowpass', f: 240, f2: 90, q: 0.8, dur: 0.14, gain: 0.16, atk: 0.003 }); tone(C.steps.step, t, { f: 95, f2: 45, dur: 0.12, gain: 0.12, atk: 0.002 });
    },
    mthud(at) {                                          // the door shuts: a deep boom, a rush of low noise, the latch
      const t = T(at), B = C.atk; tone(B.deep, t, { f: 78, f2: 26, dur: 1.1, gain: 0.7, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 420, f2: 90, q: 0.7, dur: 0.6, gain: 0.5, atk: 0.002 }); burst(B.soft, t + 0.05, { type: 'bandpass', f: 2200, q: 3, dur: 0.1, gain: 0.25, atk: 0.001 }); burst(B.soft, t + 0.22, { type: 'bandpass', f: 1500, q: 4, dur: 0.07, gain: 0.15, atk: 0.001 });
    },
    mvoice(at) {                                         // one letter of Verity's low voice (a short growl with a hollow band over it)
      const t = T(at), B = C.atk; tone(B.soft, t, { type: 'sawtooth', f: R(95, 120), f2: R(78, 98), dur: 0.09, gain: 0.07, atk: 0.005 }); burst(B.soft, t, { type: 'bandpass', f: R(480, 720), q: 3, dur: 0.08, gain: 0.07, atk: 0.004 });
    },
    msting(at) {                                         // the last chord of the chapter: low notes that swell over three seconds, a thin shimmer on top
      const t = T(at), B = C.ce; [55, 82.4, 110].forEach((f, i) => tone(B.deep, t + i * 0.05, { type: 'triangle', f, f2: f * 1.006, dur: 3.2, gain: 0.09, atk: 1.3 })); burst(B.soft, t + 0.3, { type: 'highpass', f: 4000, f2: 7000, q: 0.7, dur: 2.2, gain: 0.05, atk: 1.2 });
    },
    tvoice(k) {                                          // v1.55 one letter of a speaker in the training (0 = Gojo: a smooth, lower blip; 1 = Yuji: a brighter, quicker one; 2 = the Master: a deep, gravelly growl; 3 = "???" on the telephone: lower still and slow, a hollow ring in it; 4 = Megumi: calm, a soft mid-low blip; 5 = Sukuna: deep and smooth, a low velvet blip)
      const t = T(), B = C.atk; if (k === 5) { tone(B.deep, t, { type: 'triangle', f: R(105, 130), f2: R(88, 108), dur: 0.11, gain: 0.16, atk: 0.006 }); tone(B.soft, t, { type: 'sawtooth', f: R(210, 255), f2: R(180, 220), dur: 0.09, gain: 0.025, atk: 0.005 }); burst(B.soft, t, { type: 'bandpass', f: R(320, 520), q: 3, dur: 0.08, gain: 0.1, atk: 0.004 }); return; } if (k === 4) { tone(B.soft, t, { type: 'triangle', f: R(150, 185), f2: R(138, 170), dur: 0.1, gain: 0.07, atk: 0.005 }); burst(B.soft, t, { type: 'bandpass', f: R(700, 1000), q: 3, dur: 0.06, gain: 0.04, atk: 0.003 }); return; } if (k === 3) { tone(B.deep, t, { type: 'sawtooth', f: R(44, 52), f2: R(36, 44), dur: 0.16, gain: 0.14, atk: 0.01 }); tone(B.deep, t, { f: R(88, 98), f2: R(70, 80), dur: 0.16, gain: 0.09, atk: 0.01 }); burst(B.soft, t, { type: 'bandpass', f: R(180, 280), q: 3, dur: 0.12, gain: 0.18, atk: 0.006 }); return; } if (k === 2) { tone(B.deep, t, { type: 'sawtooth', f: R(62, 78), f2: R(50, 62), dur: 0.12, gain: 0.11, atk: 0.006 }); burst(B.soft, t, { type: 'bandpass', f: R(260, 420), q: 2.5, dur: 0.1, gain: 0.2, atk: 0.004 }); return; } tone(B.soft, t, { type: 'triangle', f: k ? R(300, 360) : R(205, 250), f2: k ? R(280, 330) : R(190, 225), dur: 0.08, gain: 0.06, atk: 0.004 }); burst(B.soft, t, { type: 'bandpass', f: k ? R(1500, 2100) : R(900, 1300), q: 3, dur: 0.05, gain: 0.03, atk: 0.003 });
    },
    tink(k) {                                            // v1.55 INFINITY stops a blow: a glassy ring, a hiss and a soft low thump (k = 1: the big blow, a longer ring and a deeper thump)
      const t = T(), B = C.ce, big = k === 1; tone(B.soft, t, { f: 1760, f2: 1660, dur: big ? 0.95 : 0.55, gain: big ? 0.09 : 0.07, atk: 0.002 }); tone(B.soft, t, { f: 2637, f2: 2500, dur: 0.4, gain: 0.04, atk: 0.002 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 7000, q: 0.7, dur: 0.18, gain: 0.12, atk: 0.001 }); tone(B.deep, t, { f: 120, f2: 70, dur: 0.25, gain: big ? 0.25 : 0.14, atk: 0.002 });
    },
    tinkoff() {                                          // v1.55 Gojo switches Infinity off: three falling glass notes and a shimmer
      const t = T(), B = C.ce; [2093, 1568, 1175].forEach((f, i) => tone(B.soft, t + i * 0.08, { f, f2: f * 0.97, dur: 0.6, gain: 0.06, atk: 0.003 })); burst(B.soft, t, { type: 'highpass', f: 4000, f2: 8000, q: 0.7, dur: 0.5, gain: 0.07, atk: 0.01 });
    },
    tbirds() {                                           // v1.55 the morning birds: two to four quick rising chirps
      const t0 = T(), n = 2 + ((Math.random() * 3) | 0), f0 = R(2300, 3600); for (let i = 0; i < n; i++) tone(C.ce.soft, t0 + i * R(0.08, 0.16), { f: f0 * R(0.9, 1.1), f2: f0 * R(1.25, 1.5), dur: 0.07, gain: 0.025, atk: 0.005 });
    },
    tmusic(k) {                                          // v1.55 the happy morning: a bright tune (C pentatonic) with a soft pad and a bass over C - Am - F - G; 8 bars per call (the scene calls it again when they are over, the next block starts where the last ended); k = 1: the slower ending
      const BEAT = k ? 0.56 : 0.46, t0 = Math.max(ac.currentTime + 0.05, st.tmusNext || 0), CH = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]], ROOT = [130.8, 110, 87.3, 98.0];
      const MEL = k ? [[523, 0, 659, 0], [587, 0, 523, 0], [440, 523, 0, 0], [494, 587, 523, 0]] : [[659, 587, 523, 587], [659, 784, 659, 587], [523, 440, 523, 587], [659, 587, 784, 0], [784, 880, 784, 659], [587, 659, 784, 659], [523, 587, 659, 523], [587, 494, 523, 0]];
      if (!st.tmus) { st.tmus = ac.createGain(); st.tmus.gain.value = 0.9; st.tmus.connect(C.ce.soft); }
      const out = st.tmus, note = (f, t, d, ty, gain, dest) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.05); };
      for (let b = 0; b < 8; b++) {
        const t = t0 + b * 4 * BEAT, ch = CH[b % 4]; ch.forEach(f => note(f, t, 4 * BEAT, 'sine', 0.02, out)); note(ROOT[b % 4], t, 1.7 * BEAT, 'sine', 0.1, C.ce.deep); note(ROOT[b % 4], t + 2 * BEAT, 1.7 * BEAT, 'sine', 0.08, C.ce.deep);
        if (!k) for (let i = 0; i < 8; i++) note(ch[[0, 1, 2, 1, 0, 1, 2, 1][i]] * 2, t + i * BEAT / 2, 0.3, 'triangle', 0.03, out);
        MEL[b % MEL.length].forEach((f, i) => { if (f) note(f, t + i * BEAT, k ? 0.9 : 0.5, 'triangle', k ? 0.04 : 0.05, out); });
      }
      st.tmusNext = t0 + 8 * 4 * BEAT;
    },
    tmusicoff() {                                        // v1.55 fade the morning tune out (the notes already scheduled stay silent)
      const g = st.tmus; st.tmusNext = 0; if (!g) return; st.tmus = null; const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.linearRampToValueAtTime(0.0001, t + 0.7);
    },
    rsmur() {                                            // v1.56 the restaurant: a soft murmur of voices (filtered noise that swells slowly); rsmuroff() fades it out
      if (st.rsmurN) return; const t = ac.currentTime, g = ac.createGain(), ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), lf = ac.createOscillator(), lg = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 1.0); g.connect(C.ce.soft);
      ns.buffer = nbuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 520; nf.Q.value = 0.8; lf.frequency.value = 0.35; lg.gain.value = 0.015; lf.connect(lg); lg.connect(g.gain); ns.connect(nf); nf.connect(g); ns.start(t); lf.start(t); st.rsmurN = { g, nodes: [ns, lf] };
    },
    rsmuroff() { const v = st.rsmurN; if (!v) return; st.rsmurN = null; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t); v.g.gain.linearRampToValueAtTime(0.0001, t + 1.2); v.nodes.forEach(n => { try { n.stop(t + 1.3); } catch (e) { } }); },
    rsclink() {                                          // a bowl or a cup touched with chopsticks
      const t = T(), f = R(2600, 4200); tone(C.ce.soft, t, { f, f2: f * 0.98, dur: 0.22, gain: 0.03, atk: 0.001 }); tone(C.ce.soft, t + 0.05, { f: f * 1.5, f2: f * 1.48, dur: 0.15, gain: 0.015, atk: 0.001 });
    },
    rsportal() {                                         // the dark portal opens: a deep swell, two detuned eerie notes rising, a whoosh of noise (about 5 s, every tone has an end)
      const t = T(), B = C.ce; tone(B.deep, t, { type: 'sine', f: 40, f2: 62, dur: 5, gain: 0.5, atk: 2.2 }); tone(B.soft, t, { type: 'sawtooth', f: 196, f2: 233, dur: 5, gain: 0.03, atk: 2.5 }); tone(B.soft, t + 0.1, { type: 'sawtooth', f: 203, f2: 247, dur: 5, gain: 0.03, atk: 2.5 }); burst(B.soft, t, { type: 'bandpass', f: 300, f2: 2600, q: 2, dur: 3.6, gain: 0.1, atk: 1.8 });
    },
    rsbeat() { const t = T(), B = C.ce; tone(B.deep, t, { f: 58, f2: 38, dur: 0.22, gain: 0.5, atk: 0.003 }); tone(B.deep, t + 0.17, { f: 52, f2: 34, dur: 0.22, gain: 0.35, atk: 0.003 }); },      // a heartbeat
    rsstep() { const t = T(); tone(C.ce.deep, t, { f: 70, f2: 34, dur: 0.3, gain: 0.35, atk: 0.003 }); burst(C.steps.step, t, { type: 'lowpass', f: 320, f2: 120, q: 0.8, dur: 0.18, gain: 0.12, atk: 0.003 }); },      // one heavy step of the Master
    rscharge() {                                         // the purple punch charges: a rising whine, crackling, a sub that grows
      const t = T(), B = C.atk; tone(B.soft, t, { type: 'sawtooth', f: 180, f2: 1900, dur: 1.5, gain: 0.04, atk: 1.2 }); tone(C.ce.deep, t, { f: 45, f2: 110, dur: 1.6, gain: 0.4, atk: 1.3 }); for (let i = 0; i < 9; i++) burst(B.soft, t + 0.3 + i * 0.13, { type: 'highpass', f: 3000, f2: 7000, q: 0.7, dur: 0.05, gain: 0.08, atk: 0.001 });
    },
    rspunch(k) {                                         // a HUGE blow: a deep boom, a crack, a shockwave of noise (k = 1: the Master's blow, even deeper and longer)
      const t = T(), B = C.atk, big = k === 1; tone(C.ce.deep, t, { f: big ? 80 : 100, f2: 22, dur: big ? 2.0 : 1.4, gain: big ? 0.9 : 0.8, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 600, f2: 70, q: 0.7, dur: big ? 1.4 : 0.9, gain: 0.6, atk: 0.002 }); burst(B.soft, t, { type: 'highpass', f: 2000, f2: 6000, q: 0.7, dur: 0.3, gain: 0.35, atk: 0.001 }); burst(B.soft, t + 0.04, { type: 'bandpass', f: 400, f2: 3000, q: 1.5, dur: 0.8, gain: 0.25, atk: 0.02 });
    },
    rsgrab() { const t = T(); burst(C.atk.soft, t, { type: 'bandpass', f: 700, q: 3, dur: 0.12, gain: 0.35, atk: 0.001 }); tone(C.ce.deep, t, { f: 90, f2: 50, dur: 0.3, gain: 0.5, atk: 0.002 }); tone(C.atk.soft, t + 0.1, { type: 'sawtooth', f: 120, f2: 70, dur: 0.6, gain: 0.04, atk: 0.1 }); },      // the Master's hand closes round Gojo's fist
    rssmash() { const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 900, f2: 2600, q: 1.2, dur: 0.35, gain: 0.35, atk: 0.001 }); tone(C.ce.deep, t, { f: 110, f2: 45, dur: 0.35, gain: 0.5, atk: 0.002 }); burst(B.soft, t + 0.08, { type: 'highpass', f: 3500, f2: 8000, q: 0.7, dur: 0.25, gain: 0.2, atk: 0.001 }); },      // a table, bowls and wood smashed
    rswall() {                                           // Gojo hits the wall: a huge boom, rubble, a long rumble
      const t = T(), B = C.atk; tone(C.ce.deep, t, { f: 60, f2: 18, dur: 2.6, gain: 1.0, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 400, f2: 60, q: 0.7, dur: 2.0, gain: 0.7, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 1200, f2: 300, q: 0.9, dur: 1.2, gain: 0.35, atk: 0.003 }); for (let i = 0; i < 8; i++) burst(B.soft, t + 0.3 + i * 0.16, { type: 'bandpass', f: R(600, 2400), q: 2, dur: 0.1, gain: 0.12, atk: 0.001 });
    },
    yscream(k) {                                         // v1.62 YUJI: 0 = the long scream SENSEI NO! (his voice climbs, breaks and holds), 1 = SENSEI STO- (the same voice cut off dead), 2 = the roar of a man pushing against a pull with all he has
      const t = T(); if (k === 2) shout(t, { f0: 110, pk: 250, fe: 205, dur: 1.5, gain: 0.3, rough: 52, form: [[480, 650, 4, 1], [1050, 1250, 5, 0.6]], vib: 5 }); else shout(t, { f0: 210, pk: 580, fe: k ? 560 : 430, dur: k ? 0.62 : 1.95, gain: 0.46, cut: !!k, crack: !k, rough: 66, form: [[780, 1050, 5, 1], [1650, 2000, 6, 0.7]], vib: 6.8 });
    },
    gasp(k) {                                            // v1.62 a breath: 0 = a quick breath in, 1 = a pained grunt (a low voiced bark), 2 = a choked gasp (airless and cracking)
      const t = T(), B = C.atk; if (k === 1) { tone(B.deep, t, { type: 'sawtooth', f: 150, f2: 95, dur: 0.22, gain: 0.12, atk: 0.01 }); burst(B.soft, t, { type: 'bandpass', f: 700, q: 1.5, dur: 0.2, gain: 0.25, atk: 0.01 }); } else if (k === 2) { burst(B.soft, t, { type: 'bandpass', f: 500, f2: 1300, q: 2, dur: 0.5, gain: 0.5, atk: 0.04 }); tone(B.deep, t, { type: 'sawtooth', f: 90, f2: 160, dur: 0.4, gain: 0.07, atk: 0.05 }); } else burst(B.soft, t, { type: 'bandpass', f: 800, f2: 2100, q: 1.1, dur: 0.3, gain: 0.55, atk: 0.1 });
    },
    yrun(k) {                                            // v1.62 one stride of Yuji sprinting (0 = a firm footfall) or skidding against the pull of BLUE (1 = a scuff of the sole)
      const t = T(), B = C.steps, f = R(0.94, 1.08); if (k === 1) { burst(B.step, t, { type: 'bandpass', f: 1300 * f, f2: 600, q: 1.2, dur: 0.13, gain: 0.7, atk: 0.004 }); tone(B.step, t, { type: 'triangle', f: 98 * f, f2: 60, dur: 0.1, gain: 0.14, atk: 0.003 }); return; }
      tone(B.step, t, { type: 'triangle', f: 130 * f, f2: 58 * f, dur: 0.12, gain: 0.2, atk: 0.003 }); burst(B.step, t, { dur: 0.06, f: 480 * f, q: 0.9, gain: 1.1, atk: 0.002 });
    },
    bluepull() {                                         // v1.62 BLUE holds Yuji: a deep hum that pulses, a whine that climbs as the pull grows and a long rush of air; bluepulloff() lets it go (a loop: a tap that skips the scene can stop it)
      if (st.blueN) return; const t = ac.currentTime, B = C.tele, gd = ac.createGain(), gs = ac.createGain(), nodes = []; for (const g of [gd, gs]) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 0.5); } gd.connect(B.deep); gs.connect(B.soft);
      for (const [f, a] of [[55, 0.2], [82, 0.12], [110, 0.06]]) { const o = ac.createOscillator(), og = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; og.gain.value = a; lf.frequency.value = 5.5; lg.gain.value = a * 0.5; lf.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(gd); o.start(t); lf.start(t); nodes.push(o, lf); }
      const lp = ac.createBiquadFilter(), lfo = ac.createOscillator(), ld = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 1.1; lfo.frequency.value = 0.7; ld.gain.value = 240; lfo.connect(ld); ld.connect(lp.frequency); lfo.start(t); nodes.push(lfo); lp.connect(gs);
      for (const f of [110, 111.8, 165, 220]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.9, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + 4); og.gain.value = 0.035; o.connect(og); og.connect(lp); o.start(t); nodes.push(o); }
      const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = nbuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.setValueAtTime(450, t); nf.frequency.linearRampToValueAtTime(1800, t + 4); nf.Q.value = 0.7; ng.gain.value = 0.38; ns.connect(nf); nf.connect(ng); ng.connect(gs); ns.start(t); nodes.push(ns); st.blueN = { gd, gs, nodes };
    },
    bluepulloff() { const v = st.blueN; if (!v) return; st.blueN = null; const t = ac.currentTime; for (const g of [v.gd, v.gs]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.linearRampToValueAtTime(0.0001, t + 0.35); } v.nodes.forEach(n => { try { n.stop(t + 0.4); } catch (e) { } }); },
    blink() {                                            // v1.62 Gojo's BLUE carries him across the room: a pitch dive, a snap of air, and where he lands a deep thump with a glassy ring
      const t = T(), B = C.tele; tone(B.deep, t, { f: 260, f2: 48, dur: 0.16, gain: 0.5, atk: 0.002, cur: 0.85 }); burst(B.soft, t, { f: 1800, f2: 260, q: 1.2, dur: 0.14, gain: 0.5, atk: 0.003 });
      tone(B.deep, t + 0.14, { type: 'triangle', f: 150, f2: 40, dur: 0.5, gain: 0.45, atk: 0.003 }); burst(B.soft, t + 0.14, { type: 'lowpass', f: 1200, f2: 250, q: 0.7, dur: 0.14, gain: 0.55, atk: 0.002 }); tone(B.soft, t + 0.16, { f: 1568, f2: 1500, dur: 0.5, gain: 0.05, atk: 0.003 });
    },
    bluevac() {                                          // v1.62 BLUE swallows Yuji: air is sucked into a point (a rush that climbs), a sharp pop, then nothing
      const t = T(), B = C.tele; burst(B.soft, t, { type: 'bandpass', f: 250, f2: 4200, q: 1.3, dur: 0.34, gain: 1.4, atk: 0.2 }); tone(B.deep, t, { type: 'triangle', f: 70, f2: 220, dur: 0.34, gain: 0.35, atk: 0.2, cur: 1 });
      tone(B.deep, t + 0.34, { f: 200, f2: 38, dur: 0.3, gain: 0.5, atk: 0.002 }); burst(C.ce.deep, t + 0.34, { type: 'highpass', f: 2500, f2: 6000, q: 0.7, dur: 0.12, gain: 0.25, atk: 0.001 });
    },
    infcrack(k) {                                        // v1.62 INFINITY gives way: 0 = the barrier groans and cracks (a rising grind, glassy ticks that come faster), 1 = it SHATTERS (a flash of glass and a deep boom)
      const t = T(), B = C.ce; if (k === 1) { tone(B.deep, t, { f: 120, f2: 26, dur: 1.2, gain: 0.8, atk: 0.003 }); burst(B.deep, t, { type: 'highpass', f: 3500, f2: 7000, q: 0.7, dur: 0.9, gain: 0.3, atk: 0.002 }); for (let i = 0; i < 40; i++) burst(B.deep, t + 0.02 + i * 0.025 + R(0, 0.02), { f: R(3000, 8000), q: 4, dur: R(0.01, 0.03), gain: R(0.06, 0.2) * (1 - i / 50), atk: 0.001 }); [2093, 2637, 3136].forEach((f, i) => tone(B.deep, t + i * 0.03, { f, f2: f * 0.9, dur: 0.7, gain: 0.03, atk: 0.002 })); return; }
      tone(B.soft, t, { type: 'sawtooth', f: 90, f2: 240, dur: 1.5, gain: 0.04, atk: 1.2, cur: 1 }); tone(B.deep, t, { f: 44, f2: 70, dur: 1.5, gain: 0.35, atk: 1.2, cur: 1 }); for (let i = 0; i < 9; i++) burst(B.deep, t + 0.1 + i * (0.2 - i * 0.012) + R(0, 0.04), { f: R(2400, 6200), q: 5, dur: R(0.02, 0.05), gain: 0.07 + i * 0.012, atk: 0.001 });
    },
    portalclose() {                                      // v1.62 the portal collapses: a rush sucked into a point, a deep thump, then a trickle of sparks and silence
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'bandpass', f: 200, f2: 2400, q: 1.6, dur: 1.1, gain: 1.0, atk: 0.9 }); tone(B.deep, t, { f: 70, f2: 30, dur: 1.2, gain: 0.5, atk: 0.8 });
      tone(B.deep, t + 1.1, { f: 120, f2: 24, dur: 1.4, gain: 0.9, atk: 0.003 }); burst(B.deep, t + 1.1, { type: 'lowpass', f: 700, f2: 80, q: 0.7, dur: 1.0, gain: 0.5, atk: 0.003 }); for (let i = 0; i < 12; i++) burst(B.deep, t + 1.2 + i * 0.09 + R(0, 0.05), { f: R(2500, 6000), q: 4, dur: 0.02, gain: 0.08 * (1 - i / 14), atk: 0.001 });
    },
    c4crunch() {                                         // v1.97 a hand crushes an ankle: a low creak that tightens, a dry double crack of bone and a short wet thump
      const t = T(), B = C.atk; tone(B.deep, t, { type: 'sawtooth', f: 60, f2: 130, dur: 0.3, gain: 0.12, atk: 0.2, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 400, f2: 1400, q: 2.2, dur: 0.3, gain: 0.4, atk: 0.22 });
      for (const d of [0.3, 0.37]) { burst(B.soft, t + d, { type: 'highpass', f: 1800, f2: 4200, q: 1.1, dur: 0.05, gain: 0.9, atk: 0.001 }); tone(B.deep, t + d, { f: 220, f2: 90, dur: 0.07, gain: 0.5, atk: 0.001 }); }
      tone(B.deep, t + 0.4, { f: 90, f2: 40, dur: 0.22, gain: 0.7, atk: 0.003 });
    },
    c4pound(h) {                                         // v1.97 a heavy fist on a body lying in the ground: a low thud, a dry crack and a wet slap (h = 1: the last blows land harder)
      const t = T(), B = C.atk, H = h ? 1.25 : 1; tone(B.deep, t, { f: 160, f2: 42, dur: 0.17, gain: 0.7 * H, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 1100, f2: 320, q: 1.1, dur: 0.1, gain: 0.55, atk: 0.001 }); burst(B.soft, t + 0.012, { type: 'highpass', f: 2400, f2: 4200, q: 1, dur: 0.03, gain: 0.4, atk: 0.001 }); if (h) tone(B.deep, t + 0.03, { f: 90, f2: 30, dur: 0.3, gain: 0.5, atk: 0.003 });
    },
    c4cough() {                                          // v1.97 Yuji coughs blood: two wet, choked bursts with a rough low voice under them, then a gurgle
      const t = T(), B = C.atk; for (const d of [0, 0.14]) { burst(B.soft, t + d, { type: 'bandpass', f: 520, f2: 900, q: 2, dur: 0.1, gain: 0.5, atk: 0.01 }); tone(B.deep, t + d, { type: 'sawtooth', f: 160, f2: 95, dur: 0.11, gain: 0.12, atk: 0.01 }); } burst(B.soft, t + 0.26, { type: 'bandpass', f: 1800, f2: 650, q: 3, dur: 0.14, gain: 0.25, atk: 0.005 });
    },
    c4stab() {                                           // v1.97 a hand goes through a body: a wet tearing crunch (noise sweeping down), a bone crack and a low thud
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 2600, f2: 500, q: 1.4, dur: 0.22, gain: 0.6, atk: 0.003 }); burst(B.soft, t + 0.03, { type: 'highpass', f: 1800, f2: 4000, q: 1.1, dur: 0.05, gain: 0.8, atk: 0.001 }); tone(B.deep, t + 0.04, { f: 200, f2: 55, dur: 0.2, gain: 0.75, atk: 0.002 }); burst(B.soft, t + 0.12, { type: 'bandpass', f: 700, f2: 300, q: 2, dur: 0.25, gain: 0.35, atk: 0.02 });
    },
    c4pull() {                                           // v1.97 the arm is pulled out: a long wet slurp (a falling band of noise) and a heavy plop
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 1200, f2: 260, q: 2.5, dur: 0.35, gain: 0.5, atk: 0.02 }); tone(B.deep, t + 0.3, { f: 130, f2: 50, dur: 0.14, gain: 0.45, atk: 0.003 });
    },
    c4guts() {                                           // v1.97 organs fall on the ground: three heavy wet splats, one after the other
      const t = T(), B = C.atk; for (const [d, f] of [[0, 150], [0.09, 120], [0.19, 95]]) { tone(B.deep, t + d, { f, f2: f * 0.4, dur: 0.1, gain: 0.5, atk: 0.002 }); burst(B.soft, t + d, { type: 'bandpass', f: 800, f2: 350, q: 1.3, dur: 0.12, gain: 0.45, atk: 0.002 }); }
    },
    c4crater() {                                         // v1.97 the ground gives way: a huge crack, a rumble that rolls out and falling stones
      const t = T(), B = C.atk; tone(B.deep, t, { f: 70, f2: 22, dur: 1.1, gain: 0.95, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 900, f2: 90, q: 0.7, dur: 0.9, gain: 0.6, atk: 0.003 }); burst(B.soft, t, { type: 'highpass', f: 2000, f2: 5000, q: 1, dur: 0.12, gain: 0.9, atk: 0.001 }); for (let i = 0; i < 10; i++) burst(B.soft, t + 0.15 + i * 0.07 + R(0, 0.04), { f: R(1200, 4200), q: 3, dur: 0.03, gain: 0.12 * (1 - i / 12), atk: 0.001 });
    },
    c4click() {                                          // v1.97 the button on the Master's wrist: a hard mechanical click, then two thin electronic beeps (the second lower: something is going to close)
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'highpass', f: 2500, f2: 5200, q: 1, dur: 0.02, gain: 0.8, atk: 0.001 }); tone(B.deep, t, { f: 190, f2: 90, dur: 0.05, gain: 0.45, atk: 0.001 });
      tone(C.tele.soft, t + 0.05, { type: 'square', f: 1760, f2: 1760, dur: 0.1, gain: 0.05, atk: 0.002 }); tone(C.tele.soft, t + 0.2, { type: 'square', f: 880, f2: 880, dur: 0.25, gain: 0.05, atk: 0.002 });
    },
    c5flash() {                                          // v1.98 the room flashes white: a hard crack of light, a boom under it, a falling electric whine and a crackle
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'highpass', f: 1500, f2: 9000, q: 0.7, dur: 0.5, gain: 0.55, atk: 0.001 }); tone(B.deep, t, { f: 90, f2: 24, dur: 0.9, gain: 0.8, atk: 0.003 }); tone(B.soft, t, { type: 'sawtooth', f: 2400, f2: 180, dur: 0.5, gain: 0.07, atk: 0.002, cur: 1 });
      for (let i = 0; i < 14; i++) burst(B.soft, t + 0.02 + i * 0.03 + R(0, 0.02), { f: R(3000, 9000), q: 4, dur: 0.015, gain: 0.1 * (1 - i / 16), atk: 0.001 });
    },
    c5beat() {                                           // v1.98 a frightened heart: two low thumps
      const t = T(), B = C.atk; tone(B.deep, t, { f: 72, f2: 38, dur: 0.16, gain: 0.8, atk: 0.003 }); tone(B.deep, t + 0.2, { f: 64, f2: 34, dur: 0.18, gain: 0.6, atk: 0.003 });
    },
    c5ring() {                                           // v1.98 the call comes in: two cold pulses (a minor second, so that it grates) over a low hum, a glassy ring on top
      const t = T(); for (const d of [0, 0.3]) { tone(C.tele.soft, t + d, { type: 'square', f: 440, f2: 440, dur: 0.2, gain: 0.04, atk: 0.004 }); tone(C.tele.soft, t + d, { type: 'square', f: 466, f2: 466, dur: 0.2, gain: 0.04, atk: 0.004 }); tone(C.ce.deep, t + d, { f: 110, f2: 98, dur: 0.22, gain: 0.3, atk: 0.004 }); tone(C.ce.soft, t + d, { f: 1760, f2: 1740, dur: 0.3, gain: 0.03, atk: 0.003 }); }
    },
    c5conn() {                                           // v1.98 the Master answers: a click, a hiss of static and a low hum under the voice that follows
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'highpass', f: 2500, f2: 5200, q: 1, dur: 0.02, gain: 0.8, atk: 0.001 }); tone(B.deep, t, { f: 190, f2: 90, dur: 0.05, gain: 0.45, atk: 0.001 }); burst(B.soft, t + 0.04, { type: 'bandpass', f: 3200, f2: 1200, q: 1.2, dur: 0.4, gain: 0.16, atk: 0.01 }); tone(C.ce.deep, t + 0.05, { f: 55, f2: 55, dur: 0.6, gain: 0.2, atk: 0.1 });
    },
    c5shine() {                                          // v1.98 the middle socket shines purple: a glassy shimmer that swells (three high notes of a chord) over a deep rising hum, a bright ping when it is fully lit
      const t = T(), B = C.ce; [1318.5, 1975.5, 2637].forEach((f, i) => tone(B.soft, t + i * 0.06, { f, f2: f * 1.004, dur: 1.7, gain: 0.04, atk: 0.5 })); tone(B.deep, t, { f: 55, f2: 82, dur: 1.9, gain: 0.35, atk: 0.9, cur: 1 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.7, dur: 1.4, gain: 0.05, atk: 0.8 }); tone(B.soft, t + 1.5, { f: 3136, f2: 3100, dur: 1.0, gain: 0.05, atk: 0.002 });
    },
    c6scrape() {                                         // v1.102 the Master's claw comes into the picture: a thin metallic shing (noise sweeping up) and a faint ring
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 1800, f2: 6200, q: 4, dur: 0.32, gain: 1.0, atk: 0.12 }); tone(C.tele.soft, t + 0.06, { f: 2637, f2: 2600, dur: 0.4, gain: 0.05, atk: 0.003 });
    },
    c6hook() {                                           // v1.102 the blades close on the end of the blindfold: a tiny hard click and a short ring
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'highpass', f: 3000, f2: 6000, q: 1, dur: 0.02, gain: 0.7, atk: 0.001 }); tone(B.deep, t, { f: 170, f2: 90, dur: 0.05, gain: 0.35, atk: 0.001 }); tone(C.tele.soft, t + 0.01, { f: 1760, f2: 1740, dur: 0.18, gain: 0.04, atk: 0.002 });
    },
    c6stretch() {                                        // v1.102 the blindfold strains: a creak that tightens (a low saw rising) with the rasp of cloth on top
      const t = T(), B = C.atk; tone(B.deep, t, { type: 'sawtooth', f: 70, f2: 190, dur: 0.15, gain: 0.1, atk: 0.1, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 900, f2: 2400, q: 2, dur: 0.15, gain: 0.3, atk: 0.1 });
    },
    c6rip() {                                            // v1.102 the blindfold is torn off: a ragged tearing of cloth (short bursts of noise, falling), a crack where it lets go, a whip of air and a low thump
      const t = T(), B = C.atk; for (let i = 0; i < 5; i++) burst(B.soft, t + i * 0.035, { type: 'bandpass', f: R(3200, 4200) - i * 380, q: 1.6, dur: 0.06, gain: 0.5 - i * 0.05, atk: 0.002 });
      burst(B.soft, t + 0.17, { type: 'highpass', f: 2400, f2: 5200, q: 1, dur: 0.04, gain: 0.9, atk: 0.001 }); burst(B.soft, t + 0.18, { type: 'bandpass', f: 400, f2: 3000, q: 1.2, dur: 0.3, gain: 0.35, atk: 0.04 }); tone(B.deep, t + 0.17, { f: 120, f2: 45, dur: 0.22, gain: 0.5, atk: 0.002 });
    },
    c6clamp() {                                          // v1.102 the claw shuts on his eyes: a low wet crunch (noise falling, a bone-like crack) and a metallic scrape
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'lowpass', f: 1400, f2: 300, q: 1.2, dur: 0.25, gain: 0.6, atk: 0.003 }); burst(B.soft, t + 0.02, { type: 'highpass', f: 2000, f2: 4200, q: 1, dur: 0.04, gain: 0.7, atk: 0.001 }); tone(B.deep, t, { f: 150, f2: 50, dur: 0.22, gain: 0.7, atk: 0.002 }); burst(B.soft, t + 0.05, { type: 'bandpass', f: 2600, f2: 1500, q: 5, dur: 0.18, gain: 0.2, atk: 0.01 });
    },
    ffvoice(k) {                                         // v1.185 FREDDY'S voice in his FATALITY: 0 = a low hungry growl, 1 = the roar (he screams as he feeds), 2 = a short snarl, 3 = his cackle (five low pulses)
      const t = T();
      if (k === 1) shout(t, { f0: 85, pk: 230, fe: 120, dur: 1.7, gain: 0.5, crack: true, rough: 48, form: [[420, 620, 5, 1], [1100, 1500, 6, 0.8]], vib: 7.5 });
      else if (k === 2) shout(t, { f0: 70, pk: 170, fe: 95, dur: 0.5, gain: 0.45, rough: 55, form: [[380, 520, 5, 1], [900, 1200, 6, 0.7]], vib: 9 });
      else if (k === 3) { for (let i = 0; i < 5; i++) shout(t + i * 0.19, { f0: 90, pk: 150 - i * 6, fe: 85, dur: 0.15, gain: 0.34, rough: 60, form: [[500, 650, 5, 1], [1000, 1300, 6, 0.6]], vib: 12 }); }
      else shout(t, { f0: 60, pk: 110, fe: 70, dur: 1.0, gain: 0.42, rough: 40, form: [[300, 450, 5, 1], [800, 1000, 6, 0.6]], vib: 6 });
    },
    ffchew(k) {                                          // v1.185 he eats: 0 = a wet chew (three smacking clicks of the jaw and a low squelch), 1 = a gulp
      const t = T(), B = C.atk;
      if (k === 1) { tone(B.deep, t, { type: 'triangle', f: 150, f2: 60, dur: 0.22, gain: 0.4, atk: 0.01 }); burst(B.soft, t + 0.02, { type: 'bandpass', f: 500, f2: 220, q: 1.5, dur: 0.2, gain: 0.8, atk: 0.01 }); return; }
      for (let i = 0; i < 3; i++) { const d = i * 0.09; burst(B.soft, t + d, { type: 'bandpass', f: R(900, 1500), f2: R(300, 600), q: 2.4, dur: 0.05, gain: R(1.0, 1.6), atk: 0.002 }); tone(B.deep, t + d, { type: 'triangle', f: R(110, 160), f2: 60, dur: 0.07, gain: 0.22, atk: 0.003 }); }
      burst(B.soft, t + 0.1, { type: 'lowpass', f: 700, f2: 250, q: 0.8, dur: 0.22, gain: 0.7, atk: 0.02 });
    },
    c6scream(k) {                                        // v1.102 GOJO screams (a man's voice, lower than Yuji's, ripped raw): 0 = the long scream when the claw closes, 1 = the second one while his eyes are pulled, 2 = the scream that is cut off dead when the eye is torn out, 3 = the hoarse howl of the yank
      const t = T(); if (k === 1) shout(t, { f0: 120, pk: 300, fe: 210, dur: 1.7, gain: 0.42, crack: true, rough: 70, form: [[600, 820, 5, 1], [1300, 1600, 6, 0.7]], vib: 6.6 }); else if (k === 2) shout(t, { f0: 140, pk: 380, fe: 330, dur: 1.0, gain: 0.46, cut: true, rough: 64, form: [[720, 980, 5, 1], [1500, 1900, 6, 0.7]], vib: 6.8 }); else if (k === 3) shout(t, { f0: 110, pk: 280, fe: 190, dur: 1.3, gain: 0.42, crack: true, rough: 76, form: [[560, 760, 5, 1], [1200, 1500, 6, 0.6]], vib: 6 }); else shout(t, { f0: 130, pk: 340, fe: 250, dur: 2.2, gain: 0.46, crack: true, rough: 62, form: [[650, 900, 5, 1], [1400, 1750, 6, 0.7]], vib: 6.2 });
    },
    c6thud(h) {                                          // v1.102 a weak punch on the Master's head: a dull thump and a short slap (h = 1: the first, hardest; 0: hardly a touch)
      const t = T(), B = C.atk, H = 0.4 + 0.6 * (h == null ? 1 : h); tone(B.deep, t, { f: 140, f2: 55, dur: 0.14, gain: 0.6 * H, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 900, f2: 350, q: 1.1, dur: 0.09, gain: 0.45 * H, atk: 0.001 }); burst(B.soft, t + 0.01, { type: 'highpass', f: 2200, f2: 3800, q: 1, dur: 0.025, gain: 0.3 * H, atk: 0.001 });
    },
    c6wet(k) {                                           // v1.102 wet sounds of the eyes: 0 = a squirt of blood, 1 = an eyeball is pushed back into its socket (a squelch and a soft plop), 2 = the eyes drop out and hang (two heavy plops and a slurp), 3 = a vessel snaps (a crisp tick and a splat)
      const t = T(), B = C.atk; if (k === 1) { burst(B.soft, t, { type: 'lowpass', f: 900, f2: 220, q: 1.4, dur: 0.18, gain: 0.7, atk: 0.004 }); tone(B.deep, t + 0.06, { f: 130, f2: 55, dur: 0.14, gain: 0.5, atk: 0.003 }); burst(B.soft, t + 0.1, { type: 'bandpass', f: 1500, f2: 500, q: 3, dur: 0.12, gain: 0.25, atk: 0.005 }); }
      else if (k === 2) { for (const [d, f] of [[0, 150], [0.13, 120]]) { tone(B.deep, t + d, { f, f2: f * 0.4, dur: 0.12, gain: 0.6, atk: 0.002 }); burst(B.soft, t + d, { type: 'bandpass', f: 800, f2: 300, q: 1.3, dur: 0.14, gain: 0.5, atk: 0.002 }); } burst(B.soft, t + 0.26, { type: 'bandpass', f: 1800, f2: 400, q: 2.5, dur: 0.3, gain: 0.3, atk: 0.02 }); }
      else if (k === 3) { burst(B.soft, t, { type: 'highpass', f: 3500, f2: 6500, q: 1.2, dur: 0.03, gain: 0.8, atk: 0.001 }); burst(B.soft, t + 0.02, { type: 'bandpass', f: 1000, f2: 400, q: 1.4, dur: 0.12, gain: 0.45, atk: 0.003 }); tone(B.deep, t + 0.02, { f: 110, f2: 55, dur: 0.1, gain: 0.35, atk: 0.002 }); }
      else { burst(B.soft, t, { type: 'bandpass', f: 1600, f2: 500, q: 2, dur: 0.14, gain: 0.45, atk: 0.003 }); tone(B.deep, t, { f: 120, f2: 60, dur: 0.1, gain: 0.3, atk: 0.003 }); }
    },
    c6domain() {                                         // v1.102 Gojo tries to open his domain: three high notes swell like a gathering ring over a deep hum that rises, a hiss of energy; it ends in c6fizzle
      const t = T(), B = C.ce; [1568, 2093, 2637].forEach((f, i) => tone(B.soft, t + i * 0.18, { f, f2: f * 1.01, dur: 2.0 - i * 0.18, gain: 0.035, atk: 0.9 })); tone(B.deep, t, { f: 55, f2: 110, dur: 2.1, gain: 0.4, atk: 1.2, cur: 1 }); tone(B.soft, t, { type: 'sawtooth', f: 200, f2: 1500, dur: 2.1, gain: 0.03, atk: 1.7, cur: 1 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.7, dur: 2.1, gain: 0.05, atk: 1.6 });
    },
    c6fizzle() {                                         // v1.102 the domain fails: the ring of notes drops and dies (a falling electric whine), glassy crackle, a dull flat thud where the power should be
      const t = T(), B = C.ce; tone(B.soft, t, { type: 'sawtooth', f: 2000, f2: 80, dur: 0.55, gain: 0.07, atk: 0.002, cur: 1 }); for (let i = 0; i < 12; i++) burst(B.soft, t + i * 0.035 + R(0, 0.02), { f: R(2500, 8000), q: 4, dur: 0.015, gain: 0.12 * (1 - i / 14), atk: 0.001 }); tone(B.deep, t + 0.05, { f: 90, f2: 30, dur: 0.5, gain: 0.5, atk: 0.003 }); [1568, 1175, 880].forEach((f, i) => tone(B.soft, t + i * 0.07, { f, f2: f * 0.9, dur: 0.4, gain: 0.04, atk: 0.003 }));
    },
    c6pluck() {                                          // v1.102 the eye is pulled out: a long wet straining (a creak that tightens under a rasp of tearing noise); the snaps and the pop come on their own
      const t = T(), B = C.atk; tone(B.deep, t, { type: 'sawtooth', f: 60, f2: 150, dur: 0.9, gain: 0.1, atk: 0.5, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 600, f2: 2200, q: 2, dur: 0.9, gain: 0.35, atk: 0.5 });
    },
    c6crush() {                                          // v1.102 the claw shuts on the eye: a creak that tightens, then a wet crunch (a crack, a squelch falling away) and a low thud
      const t = T(), B = C.atk; tone(B.deep, t, { type: 'sawtooth', f: 60, f2: 160, dur: 0.3, gain: 0.12, atk: 0.2, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 500, f2: 1600, q: 2.2, dur: 0.3, gain: 0.35, atk: 0.2 });
      burst(B.soft, t + 0.3, { type: 'highpass', f: 2200, f2: 4800, q: 1, dur: 0.05, gain: 0.9, atk: 0.001 }); burst(B.soft, t + 0.31, { type: 'lowpass', f: 1500, f2: 200, q: 1.2, dur: 0.3, gain: 0.7, atk: 0.003 }); tone(B.deep, t + 0.3, { f: 110, f2: 38, dur: 0.3, gain: 0.7, atk: 0.003 });
    },
    dwind() {                                            // v1.104 a long breath of cold wind with a thin whistle and a deep hum under it (about 3 s)
      const t = T(), B = C.tele; burst(B.soft, t, { type: 'bandpass', f: 260, f2: 820, q: 0.9, dur: 2.8, gain: 0.55, atk: 1.2 }); tone(B.soft, t + 0.2, { type: 'triangle', f: 640, f2: 1040, dur: 2.4, gain: 0.03, atk: 1.3 }); tone(B.deep, t, { f: 49, f2: 44, dur: 2.6, gain: 0.3, atk: 1.1 });
    },
    dsmash() {                                           // v1.104 the smash cut to Megumi: a deep boom, a crack and a glassy ring
      const t = T(), B = C.ce; tone(B.deep, t, { f: 118, f2: 27, dur: 1.3, gain: 0.8, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 1900, f2: 110, q: 0.7, dur: 0.9, gain: 0.7, atk: 0.002 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.8, dur: 0.35, gain: 0.35, atk: 0.001 }); tone(B.soft, t + 0.03, { f: 1760, f2: 1330, dur: 1.2, gain: 0.06, atk: 0.004 });
    },
    dchant(k) {                                          // v1.104 the parts of the summoning, each bigger than the one before: 0 a low pulse with a rising ring, 1 a blade drawn (a metal scrape, a whoosh and a ring), 2 a bell over a swelling chord, 3 the wheel: a huge boom, a rattle of clicks and a long gold shimmer
      const t = T(), B = C.ce;
      if (k === 0) { tone(B.deep, t, { f: 70, f2: 56, dur: 1.4, gain: 0.5, atk: 0.04 }); tone(B.soft, t, { f: 880, f2: 1760, dur: 1.2, gain: 0.04, atk: 0.9, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 400, f2: 2400, q: 1.2, dur: 1.2, gain: 0.25, atk: 0.9 }); }
      else if (k === 1) { burst(B.soft, t, { type: 'highpass', f: 2500, f2: 7000, q: 0.8, dur: 0.5, gain: 0.5, atk: 0.04 }); burst(B.soft, t, { type: 'bandpass', f: 600, f2: 4200, q: 1.5, dur: 0.45, gain: 0.5, atk: 0.1 }); tone(B.soft, t + 0.35, { f: 2349, f2: 2330, dur: 1.4, gain: 0.07, atk: 0.003 }); tone(B.soft, t + 0.35, { f: 3136, f2: 3120, dur: 1.2, gain: 0.04, atk: 0.003 }); tone(B.deep, t + 0.3, { f: 98, f2: 60, dur: 0.6, gain: 0.35, atk: 0.003 }); }
      else if (k === 2) { tone(B.soft, t, { f: 1318, f2: 1310, dur: 2.2, gain: 0.07, atk: 0.003 }); [392, 587, 784].forEach((f, i) => tone(B.soft, t + 0.1 + i * 0.12, { type: 'triangle', f, f2: f * 1.004, dur: 2.0, gain: 0.06, atk: 0.7 })); tone(B.deep, t, { f: 65, f2: 98, dur: 2.0, gain: 0.45, atk: 0.9, cur: 1 }); }
      else { tone(B.deep, t, { f: 98, f2: 24, dur: 2.2, gain: 0.95, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 2200, f2: 90, q: 0.7, dur: 1.4, gain: 0.8, atk: 0.002 }); for (let i = 0; i < 16; i++) burst(B.soft, t + 0.3 + i * 0.075, { type: 'bandpass', f: 1800 + 350 * (i % 4), q: 9, dur: 0.035, gain: 0.14 * (1 - i / 22), atk: 0.001 }); [1568, 2349, 3136, 4699].forEach((f, i) => tone(B.soft, t + 0.1 + i * 0.09, { f, f2: f * 1.002, dur: 3.0, gain: 0.05, atk: 0.6 })); }
    },
    vrush() {                                            // v1.105 Verity charges: air rushing past that climbs for 1.9 s, and running steps that come faster and harder
      const t = T(), B = C.tele; burst(B.soft, t, { type: 'bandpass', f: 300, f2: 3200, q: 0.9, dur: 1.9, gain: 0.5, atk: 1.4 }); tone(B.deep, t, { type: 'triangle', f: 50, f2: 90, dur: 1.9, gain: 0.25, atk: 1.2, cur: 1 });
      for (let i = 0, s = 0; i < 10; i++) { s += 0.3 - 0.022 * i; tone(B.deep, t + s, { f: 120, f2: 48, dur: 0.1, gain: 0.3 + 0.03 * i, atk: 0.002 }); burst(B.soft, t + s, { type: 'lowpass', f: 700, f2: 200, q: 0.7, dur: 0.07, gain: 0.7, atk: 0.001 }); }
    },
    vleap() {                                            // v1.105 Verity leaps: a hard whoosh, a thin shriek that falls and a thump
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 500, f2: 4500, q: 1.1, dur: 0.35, gain: 0.8, atk: 0.04 }); tone(B.soft, t, { type: 'sawtooth', f: 900, f2: 300, dur: 0.4, gain: 0.05, atk: 0.02 }); tone(B.deep, t, { f: 90, f2: 40, dur: 0.3, gain: 0.4, atk: 0.003 });
    },
    vcloth() {                                           // v1.105 the cloth tears itself together: many quick snaps of fabric, more and more of them, over a creak that tightens (0.9 s)
      const t = T(), B = C.atk; tone(B.deep, t, { type: 'sawtooth', f: 55, f2: 130, dur: 0.9, gain: 0.12, atk: 0.5, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 400, f2: 1800, q: 1.2, dur: 0.9, gain: 0.3, atk: 0.6 });
      for (let i = 0; i < 16; i++) burst(B.soft, t + 0.9 * Math.pow(i / 15, 0.8), { type: 'highpass', f: R(1800, 3200), f2: R(4500, 7000), q: 0.8, dur: R(0.04, 0.08), gain: 0.45, atk: 0.001 });
    },
    vlock() {                                            // v1.105 the last strip snaps tight: a boom, a ring of wrapped metal and a long rustle
      const t = T(), B = C.ce; tone(B.deep, t, { f: 130, f2: 30, dur: 1.2, gain: 0.8, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 1500, f2: 120, q: 0.7, dur: 0.7, gain: 0.6, atk: 0.002 }); tone(B.soft, t + 0.02, { f: 1109, f2: 1100, dur: 1.4, gain: 0.06, atk: 0.004 }); burst(B.soft, t + 0.1, { type: 'bandpass', f: 3000, f2: 1200, q: 1, dur: 0.8, gain: 0.12, atk: 0.05 });
    },
    vawake() {                                           // v1.105 its eyes light: a deep drone that swells (two saws a little apart, so that it beats), a chord of bells that rise over it and a long breath (about 2.4 s)
      const t = T(), B = C.ce; tone(B.deep, t, { type: 'sawtooth', f: 55, f2: 58, dur: 2.4, gain: 0.2, atk: 1.4, cur: 1 }); tone(B.deep, t, { type: 'sawtooth', f: 55.7, f2: 58.6, dur: 2.4, gain: 0.2, atk: 1.4, cur: 1 });
      [392, 587, 784, 1175].forEach((f, i) => tone(B.soft, t + 0.3 + 0.18 * i, { type: 'triangle', f, f2: f * 1.003, dur: 2.0, gain: 0.05, atk: 0.6 })); burst(B.soft, t, { type: 'bandpass', f: 500, f2: 900, q: 0.8, dur: 2.2, gain: 0.3, atk: 1.2 });
    },
    vthud() {                                            // v1.105 an enormous blow far away: a deep thud that rolls on, a crack and a rattle of falling stones
      const t = T(), B = C.ce; tone(B.deep, t, { f: 95, f2: 24, dur: 1.6, gain: 0.95, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 2200, f2: 90, q: 0.7, dur: 1.0, gain: 0.8, atk: 0.002 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 8000, q: 0.8, dur: 0.15, gain: 0.5, atk: 0.001 });
      for (let i = 0; i < 8; i++) burst(B.soft, t + 0.15 + i * 0.09 + R(0, 0.05), { type: 'bandpass', f: R(900, 3000), q: 4, dur: 0.04, gain: 0.12 * (1 - i / 10), atk: 0.001 });
    },
    t6open() {                                           // v1.105 the claw lets the stone go: a dry click of the blades and a thin hum under the stone that rises (about 1.5 s)
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'highpass', f: 3500, f2: 7000, q: 1, dur: 0.05, gain: 0.5, atk: 0.001 }); tone(B.soft, t + 0.02, { f: 1568, f2: 1560, dur: 0.5, gain: 0.04, atk: 0.003 }); tone(B.deep, t, { f: 82, f2: 123, dur: 1.5, gain: 0.3, atk: 0.9, cur: 1 });
    },
    t6circle() {                                         // v1.105 a circle opens in the air: a glassy rising sweep with a shimmer of high notes over a low swell (about 1 s)
      const t = T(), B = C.tele; tone(B.soft, t, { type: 'triangle', f: 400, f2: 1800, dur: 0.9, gain: 0.07, atk: 0.5, cur: 1 }); [1568, 2093, 3136].forEach((f, i) => tone(B.soft, t + 0.1 + i * 0.1, { f, f2: f * 1.004, dur: 0.9, gain: 0.035, atk: 0.4 })); tone(B.deep, t, { f: 65, f2: 110, dur: 1.0, gain: 0.3, atk: 0.6, cur: 1 }); burst(B.soft, t, { type: 'highpass', f: 2500, f2: 8000, q: 0.8, dur: 0.9, gain: 0.08, atk: 0.6 });
    },
    t6zip() {                                            // v1.105 the stone is taken away: a pitch that shoots up out of hearing, a snap of air and a deep pop
      const t = T(), B = C.tele; tone(B.soft, t, { f: 500, f2: 7000, dur: 0.22, gain: 0.12, atk: 0.003, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 1000, f2: 6000, q: 1.2, dur: 0.2, gain: 0.7, atk: 0.003 }); tone(B.deep, t + 0.05, { f: 160, f2: 36, dur: 0.6, gain: 0.7, atk: 0.003 }); burst(B.soft, t + 0.05, { type: 'highpass', f: 2800, f2: 9000, q: 0.8, dur: 0.4, gain: 0.3, atk: 0.001 });
    },
    t6hum() {                                            // v1.105 space: a very low, quiet hum that swells slowly (about 3 s); nothing else
      const t = T(), B = C.ce; tone(B.deep, t, { f: 41, f2: 43, dur: 3.2, gain: 0.35, atk: 1.6, cur: 1 }); tone(B.deep, t, { type: 'triangle', f: 82.5, f2: 86, dur: 3.2, gain: 0.1, atk: 1.8, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 250, f2: 400, q: 0.6, dur: 3, gain: 0.15, atk: 1.6 });
    },
    t6arrive() {                                         // v1.105 the stone comes out of the circle: a clear glassy chord that rings (four high notes), a soft boom and a shimmer
      const t = T(), B = C.ce; [1568, 2349, 3136, 4699].forEach((f, i) => tone(B.soft, t + i * 0.05, { f, f2: f * 1.002, dur: 2.0, gain: 0.05, atk: 0.01 })); tone(B.deep, t, { f: 110, f2: 40, dur: 0.9, gain: 0.6, atk: 0.004 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.7, dur: 1.2, gain: 0.1, atk: 0.04 });
    },
    t6grasp() {                                          // v1.105 the fingers close on the stone: a tiny glass click, a bright ting and a low pulse
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'highpass', f: 4000, f2: 9000, q: 1, dur: 0.03, gain: 0.5, atk: 0.001 }); tone(B.soft, t + 0.01, { f: 3136, f2: 3100, dur: 0.7, gain: 0.07, atk: 0.002 }); tone(B.deep, t, { f: 98, f2: 55, dur: 0.4, gain: 0.45, atk: 0.003 });
    },
    t6slot() {                                           // v1.105 the stone goes into its socket: a metal click and clack, a deep thud, a bright ring, and a shimmer that swells as the light runs over the gold (about 1.6 s)
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'bandpass', f: 3500, q: 6, dur: 0.04, gain: 0.7, atk: 0.001 }); burst(B.soft, t + 0.06, { type: 'bandpass', f: 2200, q: 6, dur: 0.05, gain: 0.55, atk: 0.001 }); tone(B.deep, t + 0.06, { f: 120, f2: 38, dur: 0.7, gain: 0.8, atk: 0.003 }); tone(B.soft, t + 0.08, { f: 2093, f2: 2085, dur: 1.4, gain: 0.07, atk: 0.003 });
      [1568, 2637, 3951].forEach((f, i) => tone(B.soft, t + 0.2 + i * 0.1, { f, f2: f * 1.003, dur: 1.6, gain: 0.04, atk: 0.8 }));
    },
    t6power(k) {                                         // v1.105 k = 0 the stone flares: a long rising swell (two saws that climb, a rising hiss, crackles of lightning that come faster, about 1.5 s); k = 1 the surge: a boom with a bright ring and a long fall
      const t = T(), B = C.ce;
      if (!k) { tone(B.deep, t, { type: 'sawtooth', f: 55, f2: 220, dur: 1.5, gain: 0.3, atk: 1.2, cur: 1 }); tone(B.soft, t, { type: 'sawtooth', f: 110, f2: 880, dur: 1.5, gain: 0.04, atk: 1.2, cur: 1 }); burst(B.soft, t, { type: 'highpass', f: 1500, f2: 7000, q: 0.8, dur: 1.5, gain: 0.2, atk: 1.2 }); for (let i = 0; i < 14; i++) burst(B.soft, t + 0.3 + 1.1 * Math.pow(i / 13, 0.7), { type: 'bandpass', f: R(2500, 7000), q: 6, dur: R(0.02, 0.05), gain: 0.2, atk: 0.001 }); }
      else { tone(B.deep, t, { f: 140, f2: 28, dur: 1.8, gain: 0.95, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 3000, f2: 100, q: 0.7, dur: 1.2, gain: 0.8, atk: 0.002 }); [1568, 2349, 3136, 4699].forEach((f, i) => tone(B.soft, t + 0.03 + i * 0.05, { f, f2: f * 1.002, dur: 2.2, gain: 0.05, atk: 0.003 })); burst(B.soft, t, { type: 'highpass', f: 3500, f2: 10000, q: 0.7, dur: 1.0, gain: 0.3, atk: 0.002 }); }
    },
    t6lift() {                                           // v1.105 the arm is raised: a rumble from the ground that climbs (noise through a filter that opens, a deep tone under it), a rush of air and at the end a bright chord that stands (about 3 s)
      const t = T(), B = C.ce; burst(B.deep, t, { type: 'lowpass', f: 120, f2: 1800, q: 0.9, dur: 2.6, gain: 0.9, atk: 1.8 }); tone(B.deep, t, { type: 'triangle', f: 40, f2: 110, dur: 2.8, gain: 0.45, atk: 1.9, cur: 1 }); burst(B.soft, t + 0.2, { type: 'bandpass', f: 300, f2: 2600, q: 1, dur: 1.6, gain: 0.35, atk: 1.0 });
      [392, 587, 784, 1175, 1568].forEach((f, i) => tone(B.soft, t + 1.1 + i * 0.12, { type: 'triangle', f, f2: f * 1.003, dur: 2.2, gain: 0.05, atk: 1.0 }));
    },
    t6crack(k) {                                         // v1.105 the planet cracks: a sharp crack of rock and a short rattle that is different each time (k = 0 - 4), lower and heavier as k grows
      const t = T(), B = C.atk, d = (k || 0) / 4; burst(B.soft, t, { type: 'highpass', f: 2500 - 900 * d, f2: 7000 - 2500 * d, q: 0.9, dur: 0.12, gain: 0.7, atk: 0.001 }); tone(B.deep, t, { f: 150 - 60 * d, f2: 40, dur: 0.4 + 0.2 * d, gain: 0.4 + 0.3 * d, atk: 0.003 }); for (let i = 0; i < 5; i++) burst(B.soft, t + 0.05 + i * 0.05 + R(0, 0.03), { type: 'bandpass', f: R(700, 2600), q: 5, dur: 0.03, gain: 0.14, atk: 0.001 });
    },
    t6rumble() {                                         // v1.105 the planet shakes before it bursts: a deep rumble that grows and a rising whine (about 2 s)
      const t = T(), B = C.ce; burst(B.deep, t, { type: 'lowpass', f: 180, f2: 700, q: 0.8, dur: 2.2, gain: 1.0, atk: 1.7 }); tone(B.deep, t, { type: 'sawtooth', f: 32, f2: 60, dur: 2.2, gain: 0.3, atk: 1.7, cur: 1 }); tone(B.soft, t, { f: 300, f2: 2400, dur: 2.2, gain: 0.035, atk: 1.8, cur: 1 });
    },
    t6boom() {                                           // v1.105 the planet bursts, the biggest sound of the game: a boom that falls for 3 s, a wall of noise that closes in on a deep rumble, a crack, a ring and the rattle of the pieces
      const t = T(), B = C.ce; tone(B.deep, t, { f: 80, f2: 18, dur: 3.2, gain: 1.0, atk: 0.003 }); burst(B.deep, t, { type: 'lowpass', f: 4000, f2: 60, q: 0.7, dur: 3.0, gain: 1.0, atk: 0.003 }); burst(B.soft, t, { type: 'highpass', f: 2500, f2: 9000, q: 0.7, dur: 0.6, gain: 0.5, atk: 0.001 }); tone(B.soft, t + 0.03, { f: 1568, f2: 1500, dur: 2.5, gain: 0.07, atk: 0.003 }); tone(B.deep, t + 0.4, { f: 55, f2: 22, dur: 2.6, gain: 0.5, atk: 0.2 });
      for (let i = 0; i < 24; i++) burst(B.soft, t + 0.2 + i * 0.1 + R(0, 0.06), { type: 'bandpass', f: R(600, 3500), q: 4, dur: R(0.03, 0.07), gain: 0.16 * (1 - i / 28), atk: 0.001 });
    },
    c7drone() {                                          // v1.106 the title of chapter 3: a very low drone that swells for 3 s with a faint shimmer of gold high notes over it
      const t = T(), B = C.ce; tone(B.deep, t, { f: 48, f2: 46, dur: 3.4, gain: 0.4, atk: 1.6, cur: 1 }); tone(B.deep, t, { type: 'triangle', f: 72, f2: 70, dur: 3.4, gain: 0.12, atk: 1.8 }); [1568, 2349].forEach((f, i) => tone(B.soft, t + 0.6 + i * 0.3, { f, f2: f * 1.003, dur: 2.4, gain: 0.03, atk: 1.1 })); burst(B.soft, t, { type: 'bandpass', f: 300, f2: 520, q: 0.6, dur: 3, gain: 0.12, atk: 1.5 });
    },
    c7wheel(k) {                                         // v1.106 the wheel turns one notch (k = 0 the title's: a soft click and a ring; k = 1 it adapts: a heavy double clack, a deep thud, a bright chord that rings and a low boom)
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'bandpass', f: 3500, q: 6, dur: 0.04, gain: k ? 0.8 : 0.4, atk: 0.001 }); burst(B.soft, t + 0.07, { type: 'bandpass', f: 2200, q: 6, dur: 0.05, gain: k ? 0.65 : 0.3, atk: 0.001 }); tone(B.soft, t + 0.01, { f: 2093, f2: 2085, dur: k ? 1.6 : 0.8, gain: k ? 0.07 : 0.04, atk: 0.003 });
      if (k) { tone(B.deep, t + 0.07, { f: 120, f2: 34, dur: 0.9, gain: 0.85, atk: 0.003 }); [1568, 2349, 3136].forEach((f, i) => tone(B.soft, t + 0.15 + i * 0.08, { f, f2: f * 1.003, dur: 2.0, gain: 0.045, atk: 0.02 })); burst(B.soft, t + 0.07, { type: 'highpass', f: 3000, f2: 8000, q: 0.8, dur: 0.5, gain: 0.2, atk: 0.001 }); }
    },
    c7eyes() {                                           // v1.106 his eyes light up gold: a shimmer that rises, a low thump, and two thin high pings
      const t = T(), B = C.ce; tone(B.soft, t, { type: 'triangle', f: 500, f2: 2400, dur: 0.7, gain: 0.06, atk: 0.4, cur: 1 }); tone(B.deep, t + 0.4, { f: 90, f2: 40, dur: 0.6, gain: 0.55, atk: 0.003 }); [3136, 4699].forEach((f, i) => tone(B.soft, t + 0.45 + i * 0.09, { f, f2: f * 1.002, dur: 0.9, gain: 0.04, atk: 0.003 })); burst(B.soft, t + 0.4, { type: 'highpass', f: 3500, f2: 9000, q: 0.7, dur: 0.5, gain: 0.1, atk: 0.01 });
    },
    c7cloth(k) {                                         // v1.106 the cloth of a giant moves (k = 0 he sets off: a long soft rustle and a low shift of weight; k = 1 he settles after the blow: a quicker swish)
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: k ? 1400 : 700, f2: k ? 400 : 2200, q: 0.8, dur: k ? 0.35 : 0.6, gain: 0.22, atk: k ? 0.03 : 0.2 }); tone(B.deep, t + 0.05, { f: 70, f2: 50, dur: 0.4, gain: k ? 0.2 : 0.35, atk: 0.05 });
    },
    c7step(k) {                                          // v1.106 one step of the giant: a deep boom that falls, a low rumble of the floor and a short grit of stone (k = 1: the near foot, heavier)
      const t = T(), B = C.atk, H = k ? 1.12 : 1; tone(B.deep, t, { f: 92, f2: 24, dur: 0.55, gain: 0.8 * H, atk: 0.002 }); burst(B.deep, t, { type: 'lowpass', f: 420, f2: 80, q: 0.7, dur: 0.35, gain: 0.5 * H, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 1600, f2: 700, q: 1.2, dur: 0.07, gain: 0.25, atk: 0.001 }); for (let i = 0; i < 3; i++) burst(B.soft, t + 0.06 + i * 0.05 + R(0, 0.03), { f: R(1200, 3500), q: 4, dur: 0.025, gain: 0.07, atk: 0.001 });
    },
    c7stop() {                                           // v1.106 Verity's STOP takes hold: a glassy buzz that falls (1200 to 90 Hz), a low thud, a click, and a thin hum that stays while he is held
      const t = T(), B = C.tele; tone(B.soft, t, { type: 'sawtooth', f: 1200, f2: 90, dur: 0.5, gain: 0.06, atk: 0.003, cur: 1 }); tone(B.deep, t, { f: 60, f2: 38, dur: 0.9, gain: 0.5, atk: 0.003 }); burst(B.soft, t, { type: 'highpass', f: 3000, f2: 7000, q: 0.8, dur: 0.08, gain: 0.5, atk: 0.001 }); tone(B.soft, t + 0.25, { type: 'triangle', f: 440, f2: 436, dur: 1.6, gain: 0.04, atk: 0.3 });
    },
    c7shatter() {                                        // v1.106 the ring of the STOP breaks: a bright burst of glass, a rain of tiny chimes and a low pop
      const t = T(), B = C.tele; burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.8, dur: 0.5, gain: 0.5, atk: 0.001 }); tone(B.deep, t, { f: 130, f2: 40, dur: 0.5, gain: 0.5, atk: 0.003 }); for (let i = 0; i < 12; i++) burst(B.soft, t + 0.03 + i * 0.045 + R(0, 0.03), { f: R(2500, 8000), q: 6, dur: 0.03, gain: 0.14 * (1 - i / 14), atk: 0.001 });
    },
    c7rise() {                                           // v1.106 he raises his arm: cloth that rushes up (noise sweeping from 200 to 1800 Hz), a deep tone that climbs under it, and a creak (about 1.3 s)
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 200, f2: 1800, q: 0.9, dur: 1.2, gain: 0.3, atk: 0.8 }); tone(B.deep, t, { type: 'sawtooth', f: 36, f2: 90, dur: 1.3, gain: 0.3, atk: 1.0, cur: 1 }); burst(B.deep, t + 0.2, { type: 'lowpass', f: 150, f2: 600, q: 0.8, dur: 1.0, gain: 0.4, atk: 0.7 });
    },
    c7whoosh() {                                         // v1.106 the swing: a very fast loud rush of air (400 to 3500 Hz in 0.2 s) over a low swoop
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 400, f2: 3500, q: 0.7, dur: 0.22, gain: 0.9, atk: 0.02 }); tone(B.deep, t, { f: 200, f2: 60, dur: 0.25, gain: 0.4, atk: 0.01 });
    },
    c7smash() {                                          // v1.106 the fist lands: a boom that falls for over a second, a wall of noise, a dry bone crack twice, a ring of the floor and a wet slap
      const t = T(), B = C.atk; tone(B.deep, t, { f: 120, f2: 24, dur: 1.2, gain: 1.0, atk: 0.002 }); burst(B.deep, t, { type: 'lowpass', f: 2500, f2: 80, q: 0.7, dur: 0.8, gain: 0.9, atk: 0.002 }); burst(B.soft, t, { type: 'highpass', f: 2000, f2: 6000, q: 1, dur: 0.1, gain: 1.0, atk: 0.001 });
      for (const d of [0.02, 0.07]) burst(B.soft, t + d, { type: 'highpass', f: 2500, f2: 6000, q: 1.1, dur: 0.03, gain: 0.9, atk: 0.001 }); tone(B.soft, t + 0.01, { f: 2093, f2: 2000, dur: 0.8, gain: 0.05, atk: 0.003 }); burst(B.soft, t + 0.03, { type: 'bandpass', f: 700, f2: 250, q: 1.2, dur: 0.2, gain: 0.5, atk: 0.002 });
    },
    c7tear() {                                           // v1.106 he is torn in two: a long wet rip (noise sweeping from 3000 to 400 Hz), a rattle of wet bursts and a heavy thump
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 3000, f2: 400, q: 1.2, dur: 0.5, gain: 0.6, atk: 0.01 }); for (let i = 0; i < 6; i++) burst(B.soft, t + 0.05 + i * 0.06 + R(0, 0.03), { type: 'bandpass', f: R(600, 1800), q: 2, dur: 0.06, gain: 0.3, atk: 0.003 }); tone(B.deep, t + 0.05, { f: 150, f2: 50, dur: 0.3, gain: 0.6, atk: 0.003 });
    },
    c7thud(k) {                                          // v1.106 half a body hits the floor (k = 0 the lower half: a heavy soft thud; k = 1 the upper half: heavier, with a wet slap)
      const t = T(), B = C.atk; tone(B.deep, t, { f: k ? 140 : 110, f2: k ? 30 : 38, dur: k ? 0.5 : 0.35, gain: k ? 0.8 : 0.6, atk: 0.002 }); burst(B.soft, t, { type: 'bandpass', f: 800, f2: 300, q: 1.2, dur: 0.15, gain: k ? 0.5 : 0.4, atk: 0.002 });
    },
    c7slide() {                                          // v1.106 the upper half skids along the floor: a wet scrape that falls in pitch for almost a second
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 500, f2: 150, q: 1.5, dur: 0.9, gain: 0.35, atk: 0.02 }); burst(B.deep, t, { type: 'lowpass', f: 300, f2: 80, q: 0.8, dur: 0.8, gain: 0.3, atk: 0.03 });
    },
    c8crack() {                                          // v1.134 he rolls his neck: two dry bone clicks (a short noise burst at 2.5 kHz and a tiny low knock), a little apart
      const t = T(), B = C.atk; for (const d of [0, 0.07]) { burst(B.soft, t + d, { type: 'bandpass', f: R(1800, 3000), q: 5, dur: 0.025, gain: 0.5, atk: 0.001 }); tone(B.deep, t + d, { f: 150, f2: 90, dur: 0.05, gain: 0.25, atk: 0.001 }); }
    },
    c7beat(k) {                                          // v1.133 a heart beats in the dead alley (k = 0 faint, k = 1 strong): two deep thumps, "lub-dub", the second a little lower
      const t = T(), B = C.atk, g = k ? 1 : 0.5; [[0, 64], [0.17, 52]].forEach(([d, f]) => { tone(B.deep, t + d, { f, f2: f * 0.5, dur: 0.3, gain: 0.75 * g, atk: 0.004 }); burst(B.deep, t + d, { type: 'lowpass', f: 280, f2: 90, q: 0.8, dur: 0.2, gain: 0.35 * g, atk: 0.003 }); });
    },
    c15step(k) {                                         // v1.145 a quick running step on a roof (k = 0 / 1: the foot): a short dull tap and a low thump, much lighter than the walking step
      const t = T(), B = C.steps, f = R(0.94, 1.06) * (k ? 1.05 : 0.95), v = R(0.85, 1);
      burst(B.step, t, { dur: 0.045, f: 520 * f, q: 0.9, gain: 0.8 * v, atk: 0.002 }); tone(B.step, t, { type: 'triangle', f: 105 * f, f2: 58 * f, dur: 0.1, gain: 0.13 * v, atk: 0.003 });
    },
    c15scream() {                                        // v1.147 a scream muffled by a hand over the mouth (about 3.6 s): a voice that climbs and shakes (a sawtooth round 200 - 310 Hz, restarted every 0.1 s with a little wobble), a low-passed rush of breath under it and a choke at the end
      const t = T(), B = C.atk, n = 34;
      for (let i = 0; i < n; i++) { const u = i / n, f = 200 + 110 * Math.sin(u * 1.4) + R(-14, 14); tone(B.deep, t + i * 0.1, { type: 'sawtooth', f, f2: f * R(0.92, 1.06), dur: 0.16, gain: 0.055 * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.15))), atk: 0.015 }); }
      burst(B.soft, t, { type: 'lowpass', f: 900, f2: 400, q: 0.8, dur: 3.5, gain: 0.22, atk: 0.2 }); burst(B.soft, t + 3.3, { type: 'bandpass', f: 500, f2: 250, q: 1.6, dur: 0.3, gain: 0.3, atk: 0.01 });
    },
    c7slurp() {                                          // v1.133 an organ slips back into the belly: a short wet suck (noise sweeping up from 250 to 900 Hz) and a soft slap
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 250, f2: 900, q: 1.6, dur: 0.16, gain: 0.4, atk: 0.01 }); tone(B.deep, t + 0.12, { f: 130, f2: 60, dur: 0.13, gain: 0.4, atk: 0.003 }); burst(B.soft, t + 0.12, { type: 'bandpass', f: 700, f2: 300, q: 1.2, dur: 0.08, gain: 0.3, atk: 0.002 });
    },
    c7mend() {                                           // v1.133 the wound closes by itself: a long wet hiss (noise falling from 2500 to 700 Hz for 2 s) with a crackle of small wet clicks, a low swell and a few soft rising notes
      const t = T(), B = C.atk; burst(B.soft, t, { type: 'bandpass', f: 2500, f2: 700, q: 1.1, dur: 2.2, gain: 0.14, atk: 0.4 }); for (let i = 0; i < 14; i++) burst(B.soft, t + 0.1 + i * 0.14 + R(0, 0.08), { type: 'bandpass', f: R(500, 1600), q: 3, dur: R(0.03, 0.07), gain: 0.14, atk: 0.002 });
      tone(B.deep, t, { type: 'triangle', f: 70, f2: 110, dur: 2.2, gain: 0.2, atk: 0.9 }); for (let i = 0; i < 4; i++) tone(B.soft, t + 0.5 + i * 0.35, { f: 523 * Math.pow(1.26, i), dur: 0.9, gain: 0.035, atk: 0.1 });
    },
    c7suk() {                                            // v1.133 the body is Sukuna's: a low dissonant swell (110, 116.5 and 165 Hz saws that fade in over a quarter second and ring for two) under a bright burst of noise and two thin high rings
      const t = T(), B = C.ce; [110, 116.5, 164.8].forEach((f, i) => tone(B.deep, t + i * 0.04, { type: 'sawtooth', f, f2: f * 0.98, dur: 2.2, gain: 0.07, atk: 0.25 })); burst(B.soft, t, { type: 'highpass', f: 2500, f2: 9000, q: 0.8, dur: 0.6, gain: 0.2, atk: 0.01 }); [1760, 2637].forEach((f, i) => tone(B.soft, t + 0.1 + i * 0.12, { f, f2: f * 0.995, dur: 1.2, gain: 0.04, atk: 0.003 }));
    },
    c6stone() {                                          // v1.102 the blue stone lights up in the claw: a glassy shimmer that swells (three high notes of a bright chord) over a deep hum, then a clear high ping when it is fully lit
      const t = T(), B = C.ce; [1568, 2349, 3136].forEach((f, i) => tone(B.soft, t + i * 0.07, { f, f2: f * 1.003, dur: 2.2, gain: 0.04, atk: 0.8 })); tone(B.deep, t, { f: 82, f2: 110, dur: 2.4, gain: 0.35, atk: 1.2, cur: 1 }); burst(B.soft, t, { type: 'highpass', f: 3500, f2: 9500, q: 0.7, dur: 1.8, gain: 0.05, atk: 1.0 }); tone(B.soft, t + 1.8, { f: 3951, f2: 3900, dur: 1.2, gain: 0.05, atk: 0.002 });
    },
    c3warn(k) {                                          // v1.96 Verity's STOP is coming: a thin rising shimmer and a dry thump where he will stand (so you hear it even when you look at your own feet); v1.103 k = 1 the RED arm (a harsh falling buzz and a hard second note: nothing blocks it), k = 2 the LOW sweep (a deep wobbling drop under the shimmer), k = 3 the RED LOW sweep (both at once)
      const t = T(), B = C.tele; tone(B.soft, t, { type: 'triangle', f: 520, f2: 1300, dur: 0.24, gain: 0.12, atk: 0.01, cur: 1 }); burst(B.soft, t, { type: 'bandpass', f: 900, f2: 3800, q: 1.4, dur: 0.22, gain: 0.35, atk: 0.14 }); tone(B.deep, t + 0.2, { f: 190, f2: 60, dur: 0.14, gain: 0.3, atk: 0.002 });
      if (k === 1) { tone(B.deep, t, { type: 'sawtooth', f: 360, f2: 110, dur: 0.3, gain: 0.14, atk: 0.005 }); tone(B.soft, t + 0.14, { type: 'square', f: 880, f2: 640, dur: 0.12, gain: 0.07, atk: 0.003 }); }
      else if (k === 2) { tone(B.deep, t, { f: 120, f2: 62, dur: 0.4, gain: 0.34, atk: 0.01 }); tone(B.deep, t + 0.05, { type: 'triangle', f: 240, f2: 120, dur: 0.3, gain: 0.12, atk: 0.01 }); }
      else if (k === 3) { tone(B.deep, t, { type: 'sawtooth', f: 360, f2: 110, dur: 0.3, gain: 0.14, atk: 0.005 }); tone(B.deep, t, { f: 120, f2: 62, dur: 0.45, gain: 0.34, atk: 0.01 }); tone(B.soft, t + 0.14, { type: 'square', f: 880, f2: 640, dur: 0.14, gain: 0.07, atk: 0.003 }); tone(B.soft, t + 0.26, { type: 'square', f: 1040, f2: 780, dur: 0.12, gain: 0.06, atk: 0.003 }); }
    },
    c3enter() {                                          // v1.96 Yuji goes into the portal: the air is sucked in (a rush that climbs), a glassy ring, then a deep boom that dies away
      const t = T(), B = C.ce; burst(B.soft, t, { type: 'bandpass', f: 180, f2: 3800, q: 1.4, dur: 0.6, gain: 1.1, atk: 0.45 }); tone(B.deep, t, { type: 'triangle', f: 60, f2: 240, dur: 0.6, gain: 0.35, atk: 0.45, cur: 1 }); tone(B.soft, t + 0.1, { f: 880, f2: 1760, dur: 0.5, gain: 0.05, atk: 0.35 });
      tone(B.deep, t + 0.6, { f: 140, f2: 26, dur: 1.5, gain: 0.9, atk: 0.003 }); burst(B.deep, t + 0.6, { type: 'lowpass', f: 900, f2: 90, q: 0.7, dur: 1.1, gain: 0.5, atk: 0.003 }); for (let i = 0; i < 8; i++) burst(B.deep, t + 0.7 + i * 0.07 + R(0, 0.04), { f: R(2500, 6000), q: 4, dur: 0.02, gain: 0.07 * (1 - i / 10), atk: 0.001 });
    },
    rumble(d) {                                          // v1.62 the whole room shakes: a low rumble that swells for d seconds and dies away
      const t = T(), B = C.ce; d = d || 2; burst(B.deep, t, { type: 'lowpass', f: 320, f2: 70, q: 0.7, dur: d, gain: 0.8, atk: d * 0.6 }); tone(B.deep, t, { f: 42, f2: 30, dur: d, gain: 0.35, atk: d * 0.6 });
    },
    homeon() {                                           // v1.50 Yuji's Hometown: a warm drifting pad (A major, a slow shimmer) with a breath of wind in the grass (homeoff() fades it out)
      if (st.homeN) return; const t = ac.currentTime, g = ac.createGain(), nodes = []; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 1.2); g.connect(C.ce.deep);
      [[110, 'sine', 0], [164.8, 'triangle', 4], [220, 'sine', -3], [277.2, 'triangle', 5], [329.6, 'sine', -2]].forEach(([f, ty, d], i) => { const o = ac.createOscillator(), og = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = d; og.gain.value = 0.45 / (1 + i * 0.5); lfo.frequency.value = 0.09 + i * 0.04; lg.gain.value = 0.2; lfo.connect(lg); lg.connect(og.gain); o.connect(og); og.connect(g); o.start(t); lfo.start(t); nodes.push(o, lfo); });
      const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = nbuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1400; nf.Q.value = 0.5; ng.gain.value = 0.07; ns.connect(nf); nf.connect(ng); ng.connect(g); ns.start(t); nodes.push(ns);
      st.homeN = { g, nodes };
    },
    homeoff() { const v = st.homeN; if (!v) return; st.homeN = null; const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t); v.g.gain.linearRampToValueAtTime(0.0001, t + 0.7); v.nodes.forEach(n => { try { n.stop(t + 0.8); } catch (e) { } }); },
    hdslice(k, at) {                                     // a white scissor mark slices the enemy: a bright metallic "shing" (a filtered noise sweep, a thin ringing tone, a dry crack); k = 1 for the huge X: a deep thump and a longer ring on top
      const t = T(at), B = C.atk; k = k || 0;
      burst(B.soft, t, { type: 'highpass', f: 2200, f2: 7500, q: 0.8, dur: 0.12 + 0.1 * k, gain: 0.55, atk: 0.002 });
      burst(B.soft, t + 0.03, { type: 'bandpass', f: 5200, f2: 3000, q: 4, dur: 0.18 + 0.2 * k, gain: 0.25, atk: 0.002 });
      tone(B.soft, t, { f: R(3300, 3800), f2: 2600, dur: 0.22 + 0.4 * k, gain: 0.07, atk: 0.002 }); tone(B.soft, t + 0.01, { f: 5100, f2: 4300, dur: 0.15 + 0.3 * k, gain: 0.04, atk: 0.002 });
      burst(B.deep, t, { f: 900, f2: 200, q: 0.7, dur: 0.07, gain: 0.5, atk: 0.001 });
      if (k) { tone(B.deep, t, { type: 'triangle', f: 90, f2: 30, dur: 0.6, gain: 0.5, atk: 0.003 }); burst(B.soft, t + 0.17, { type: 'highpass', f: 2200, f2: 7500, q: 0.8, dur: 0.22, gain: 0.6, atk: 0.002 }); }
    },
    hdhorse(at) {                                        // a horse whinnies in the field: a wobbling saw tone that rises and falls, a few quick overtones and some breath
      const t = T(at), B = C.ce, f = R(520, 640);
      tone(B.soft, t, { type: 'sawtooth', f, f2: f * 2.1, dur: 0.38, gain: 0.1, atk: 0.04, cur: 1 });
      tone(B.soft, t + 0.36, { type: 'sawtooth', f: f * 2.1, f2: f * 0.8, dur: 0.55, gain: 0.1, atk: 0.01, cur: 1 });
      for (let k = 0; k < 5; k++) tone(B.soft, t + 0.3 + k * 0.1, { type: 'sawtooth', f: f * 1.7 + (k % 2 ? 90 : -90), f2: f * 1.5, dur: 0.1, gain: 0.04, atk: 0.005 });
      burst(B.soft, t, { type: 'bandpass', f: 1800, f2: 1200, q: 1.5, dur: 0.9, gain: 0.16, atk: 0.1 });
    },
    hdgoose(at) {                                        // a goose honks: two short nasal notes, the second higher
      const t = T(at), B = C.ce, f = R(380, 470);
      for (const [k, m] of [[0, 1], [0.22, 1.25]]) { tone(B.soft, t + k, { type: 'sawtooth', f: f * m, f2: f * m * 0.9, dur: 0.16, gain: 0.1, atk: 0.01 }); tone(B.soft, t + k, { type: 'square', f: f * m * 1.5, f2: f * m * 1.35, dur: 0.14, gain: 0.03, atk: 0.01 }); burst(B.soft, t + k, { type: 'bandpass', f: 900, q: 2, dur: 0.15, gain: 0.08, atk: 0.01 }); }
    },
    domainend(at) {                                      // the domain collapses: a reverse rush, a thump and a shatter
      const t = T(at), B = C.ce;
      burst(B.soft, t, { type: 'highpass', f: 7000, f2: 300, q: 0.7, dur: 0.8, gain: 0.7, atk: 0.5 });
      tone(B.deep, t + 0.7, { type: 'triangle', f: 90, f2: 28, dur: 0.7, gain: 0.5, atk: 0.003 });
      for (let k = 0; k < 10; k++) burst(B.soft, t + 0.7 + k * 0.03, { f: R(2500, 7000), q: 2.4, dur: R(0.02, 0.05), gain: R(0.2, 0.5), atk: 0.001 });
    },
    purple(at) {                                         // red meets blue: a violet hum that rises and shakes during the 1.4 s fuse, with a crackle
      const t = T(at), B = C.ce;
      for (let k = 0; k < 4; k++) { tone(B.deep, t + 0.35 * k, { type: 'sawtooth', f: 80 + 55 * k, f2: 100 + 70 * k, dur: 0.5, gain: 0.045 + 0.027 * k, atk: 0.04 }); tone(B.deep, t + 0.35 * k, { type: 'triangle', f: 160 + 110 * k, f2: 190 + 130 * k, dur: 0.5, gain: 0.063 + 0.036 * k, atk: 0.04 }); }
      burst(B.soft, t, { type: 'highpass', f: 900, f2: 4200, q: 0.8, dur: 1.4, gain: 0.25, atk: 0.25 });
      for (let k = 0; k < 14; k++) burst(B.deep, t + 0.1 + k * 0.095, { f: R(2000, 5200), q: 2.4, dur: R(0.015, 0.04), gain: R(0.1, 0.3), atk: 0.001 });
    },
    door(at) {                                           // the BIG door slides open: a long low wooden scrape, a deep rumble under it, creaks, and a soft thud when the leaves stop
      const t = T(at), B = C.jump;
      burst(B.soft, t, { type: 'bandpass', f: 170, f2: 330, q: 0.9, dur: 2.7, gain: 1.1, atk: 0.3 });
      burst(B.soft, t + 0.1, { type: 'lowpass', f: 720, f2: 230, q: 0.6, dur: 2.5, gain: 0.5, atk: 0.4 });
      tone(B.deep, t, { type: 'triangle', f: 58, f2: 46, dur: 2.8, gain: 0.35, atk: 0.3 });
      for (let k = 0; k < 7; k++) burst(B.soft, t + 0.3 + k * 0.33 + R(0, 0.1), { f: R(900, 2200), q: 3, dur: R(0.02, 0.05), gain: R(0.1, 0.22), atk: 0.001 });
      tone(B.deep, t + 2.7, { type: 'triangle', f: 98, f2: 40, dur: 0.35, gain: 0.45, atk: 0.003 }); burst(B.soft, t + 2.7, { type: 'lowpass', f: 700, f2: 200, q: 0.7, dur: 0.12, gain: 1.4, atk: 0.001 });
    },
    boing(at) {                                          // the Cat's rubber arm or leg stretching: a quick springy wobble that sweeps up, then down
      const t = T(at), B = C.atk;
      tone(B.soft, t, { type: 'sine', f: 180, f2: 620, dur: 0.16, gain: 0.3, atk: 0.004 });
      tone(B.soft, t + 0.15, { type: 'sine', f: 620, f2: 140, dur: 0.28, gain: 0.26, atk: 0.004 });
      tone(B.soft, t + 0.05, { type: 'triangle', f: 360, f2: 1240, dur: 0.12, gain: 0.1, atk: 0.003 });
    },
    laugh(at) {                                          // the Cat's laugh: "heh heh heh heh", four hoarse pulses
      const t = T(at), B = C.atk;
      for (let k = 0; k < 4; k++) { const q = t + k * 0.19; tone(B.soft, q, { type: 'sawtooth', f: 150 - k * 6, f2: 105, dur: 0.12, gain: 0.2, atk: 0.01 }); burst(B.soft, q, { f: 1500, f2: 800, q: 2.0, dur: 0.1, gain: 0.5, atk: 0.005 }); }
    },
    chomp(at) {                                          // the HUGE Cat's jaws slam shut on the ground: a huge low boom, a crunch of stone and bone, then rubble raining down
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 120, f2: 28, dur: 0.9, gain: 0.7, atk: 0.003 });
      burst(B.deep, t, { type: 'lowpass', f: 900, f2: 120, q: 0.8, dur: 1.4, gain: 1.0, atk: 0.004 });
      for (let k = 0; k < 14; k++) burst(B.deep, t + 0.02 + k * 0.035 + R(0, 0.03), { f: R(300, 2600), q: 2, dur: R(0.03, 0.08), gain: R(0.25, 0.5), atk: 0.001 });
      for (let k = 0; k < 22; k++) burst(B.deep, t + 0.45 + k * 0.09 + R(0, 0.05), { f: R(500, 3000), q: 1.4, dur: R(0.03, 0.08), gain: R(0.1, 0.3), atk: 0.001 });
    },
    slice(at) {                                          // a blade of Blue: a thin zing that drops, a crackle and a low thud
      const t = T(at), B = C.ce;
      tone(B.soft, t, { type: 'sawtooth', f: 3400, f2: 700, dur: 0.18, gain: 0.16, atk: 0.002 });
      burst(B.soft, t, { f: 6200, f2: 2400, q: 3, dur: 0.12, gain: 0.55, atk: 0.001 });
      tone(B.deep, t + 0.02, { type: 'triangle', f: 220, f2: 90, dur: 0.18, gain: 0.3, atk: 0.003 });
    },
    twang(at) {                                          // the rubber neck stretches and quivers: a rising stretch, then a wobble that dies away
      const t = T(at), B = C.atk;
      tone(B.soft, t, { type: 'sine', f: 180, f2: 900, dur: 0.35, gain: 0.3, atk: 0.01 });
      for (let k = 0; k < 8; k++) tone(B.soft, t + 0.35 + k * 0.09, { type: 'sine', f: 520 - k * 22, f2: 470 - k * 22, dur: 0.1, gain: 0.2 * (1 - k / 9), atk: 0.004 });
    },
    whip(at) {                                           // the head snaps back: a rising whoosh that ends in a crack
      const t = T(at), B = C.atk;
      burst(B.soft, t, { f: 300, f2: 3800, q: 1.2, dur: 0.4, gain: 0.8, atk: 0.2 });
      tone(B.soft, t + 0.34, { type: 'square', f: 900, f2: 120, dur: 0.1, gain: 0.25, atk: 0.001 });
    },
    shatter(at) {                                        // the Cat comes apart into thousands of pieces: a low boom, a bright rushing hiss and a long trickle of tiny clicks
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 160, f2: 30, dur: 0.8, gain: 0.6, atk: 0.003 });
      burst(B.soft, t, { f: 5200, f2: 900, q: 0.7, dur: 1.0, gain: 0.8, atk: 0.003 });
      for (let k = 0; k < 60; k++) burst(B.soft, t + 0.05 + k * 0.03 + R(0, 0.02), { f: R(2500, 7000), q: 3, dur: R(0.01, 0.03), gain: R(0.15, 0.4) * (1 - k / 70), atk: 0.001 });
    },
    cloth(at) {                                          // the blindfold is pulled down or put back on: a soft rustle of cloth and a tiny snap
      const t = T(at), B = C.atk;
      burst(B.soft, t, { f: 1800, f2: 600, q: 0.8, dur: 0.28, gain: 0.5, atk: 0.04 });
      burst(B.soft, t + 0.22, { f: 3000, f2: 1500, q: 2, dur: 0.03, gain: 0.3, atk: 0.001 });
    },
    sixeyes(at) {                                        // his eyes light up: a clear rising shimmer
      const t = T(at), B = C.ce;
      tone(B.soft, t, { type: 'sine', f: 520, f2: 1560, dur: 0.5, gain: 0.22, atk: 0.05 });
      tone(B.soft, t + 0.05, { type: 'triangle', f: 1040, f2: 2080, dur: 0.45, gain: 0.1, atk: 0.05 });
      for (let k = 0; k < 8; k++) tone(B.soft, t + 0.1 + k * 0.05, { type: 'sine', f: R(2200, 4200), f2: R(1800, 3000), dur: 0.08, gain: 0.07, atk: 0.003 });
    },
    divgather(at) {                                      // DIVERGENT FIST 1: cursed energy gathers in the fist: a rising, shimmering hum with a fine crackle on top
      const t = T(at), B = C.ce;
      tone(B.soft, t, { type: 'sine', f: 220, f2: 880, dur: 0.3, cur: 1, gain: 0.2, atk: 0.04 });
      tone(B.soft, t + 0.04, { type: 'triangle', f: 440, f2: 1760, dur: 0.26, cur: 1, gain: 0.08, atk: 0.05 });
      burst(B.soft, t, { type: 'highpass', f: 1500, f2: 4500, q: 0.8, dur: 0.28, gain: 0.5, atk: 0.1 });
    },
    divboom(at) {                                        // DIVERGENT FIST 2: the delayed impact in the stomach: a deep boom, a thud of air, two ringing echoes and a crystal shimmer
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 110, f2: 34, dur: 0.7, gain: 0.6, atk: 0.003 });
      burst(B.soft, t, { f: 500, f2: 90, q: 0.7, dur: 0.3, gain: 3.4, atk: 0.001 });
      tone(B.soft, t + 0.02, { type: 'sine', f: 1320, f2: 660, dur: 0.6, cur: 1, gain: 0.16, atk: 0.005 });
      tone(B.soft, t + 0.09, { type: 'sine', f: 1980, f2: 990, dur: 0.5, cur: 1, gain: 0.1, atk: 0.005 });
      burst(B.soft, t + 0.03, { type: 'highpass', f: 2000, f2: 6000, q: 0.7, dur: 0.4, gain: 0.7, atk: 0.02 });
    },
    concgather(at) {                                     // CONCENTRATED FIST 1: he coils and the cursed energy packs into his fist: a low hum that tightens and climbs for half a second, a thin shimmer over it and a few dry crackles at the end
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 70, f2: 260, dur: 0.5, cur: 1, gain: 0.3, atk: 0.2 });
      tone(B.soft, t + 0.05, { type: 'sine', f: 180, f2: 720, dur: 0.4, cur: 1, gain: 0.14, atk: 0.1 });
      burst(B.deep, t, { type: 'highpass', f: 1200, f2: 3800, q: 1.0, dur: 0.45, gain: 0.4, atk: 0.15 });
      for (let k = 0; k < 5; k++) burst(B.deep, t + 0.2 + k * 0.05 + R(0, 0.02), { f: R(1800, 3600), q: 2.2, dur: R(0.012, 0.025), gain: R(0.2, 0.35), atk: 0.001 });
    },
    concboom(at) {                                       // CONCENTRATED FIST lands: a huge, deep boom with a hard crack on top, a rush of air and a ringing echo (heavier than the second impact of DIVERGENT FIST)
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 96, f2: 28, dur: 0.9, gain: 0.7, atk: 0.003 });
      tone(B.deep, t, { f: 220, f2: 70, dur: 0.12, gain: 0.4, atk: 0.002 });
      burst(B.soft, t, { f: 420, f2: 70, q: 0.7, dur: 0.38, gain: 3.8, atk: 0.001 });
      burst(B.soft, t + 0.02, { type: 'highpass', f: 1800, f2: 5200, q: 0.8, dur: 0.3, gain: 0.8, atk: 0.01 });
      tone(B.soft, t + 0.06, { type: 'sine', f: 1100, f2: 520, dur: 0.6, cur: 1, gain: 0.14, atk: 0.005 });
    },
    ryult(k, at) {                                       // v1.172 Ryu's ULTIMATE, JUST THIS ONCE: k 0 = the charge (a deep drone that climbs for four seconds with a thin shimmer and dry crackles over it), 1 / 6 / 7 = the three spoken words JUST / THIS / ONCE (a low, calm voice; the last one falls), 2 = the cut to black (a hard thump, then a thin cold ring in the silence), 3 = the beam fires (a huge boom, a roar of air, a bright sizzle and its own long hum), 4 = the beam dies away, 5 = one burst of the beam on the enemy (a short sizzle and a thud)
      const t = T(at), B = C.atk, D = C.ce;
      if (k === 0) {
        tone(B.deep, t, { type: 'sawtooth', f: 48, f2: 150, dur: 4.2, cur: 1, gain: 0.18, atk: 1.8 });
        tone(B.deep, t + 0.2, { type: 'triangle', f: 96, f2: 300, dur: 4.0, cur: 1, gain: 0.16, atk: 1.8 });
        tone(D.soft, t + 0.6, { type: 'sine', f: 500, f2: 2400, dur: 3.6, cur: 1, gain: 0.06, atk: 2.2 });
        burst(B.soft, t, { type: 'highpass', f: 1400, f2: 6000, q: 0.8, dur: 4.0, gain: 0.3, atk: 2.6 });
        for (let i = 0; i < 26; i++) burst(B.soft, t + 1 + i * 0.12 + R(0, 0.06), { f: R(2000, 5200), q: 2.4, dur: R(0.012, 0.03), gain: R(0.2, 0.4), atk: 0.001 });
      } else if (k === 1) shout(t, { f0: 100, pk: 150, fe: 128, dur: 0.3, gain: 0.34, cut: true, rough: 58, form: [[560, 720, 5, 1], [1250, 1500, 6, 0.7]], vib: 5 });
      else if (k === 6) shout(t, { f0: 108, pk: 165, fe: 140, dur: 0.3, gain: 0.34, cut: true, rough: 58, form: [[360, 420, 5, 1], [2000, 2250, 6, 0.7]], vib: 5 });
      else if (k === 7) shout(t, { f0: 104, pk: 152, fe: 84, dur: 0.78, gain: 0.36, rough: 52, form: [[620, 470, 5, 1], [1000, 880, 6, 0.6]], vib: 4.5 });
      else if (k === 2) {
        burst(B.soft, t, { f: 5200, f2: 300, q: 0.8, dur: 0.1, gain: 3, atk: 0.001 });
        tone(B.deep, t, { type: 'triangle', f: 130, f2: 34, dur: 0.9, gain: 0.6, atk: 0.003 });
        tone(D.soft, t + 0.05, { f: 2100, f2: 2060, dur: 1.2, gain: 0.05, atk: 0.01 });
      } else if (k === 3) {
        tone(B.deep, t, { type: 'triangle', f: 110, f2: 26, dur: 1.5, gain: 0.8, atk: 0.003 });
        burst(B.soft, t, { f: 700, f2: 90, q: 0.6, dur: 0.5, gain: 4.2, atk: 0.001 });
        burst(B.soft, t, { type: 'lowpass', f: 900, f2: 200, q: 0.8, dur: 1.6, gain: 2.6, atk: 0.02 });
        burst(B.soft, t + 0.02, { type: 'highpass', f: 2600, f2: 7200, q: 0.8, dur: 1.4, gain: 0.9, atk: 0.01 });
        tone(D.soft, t + 0.03, { type: 'sawtooth', f: 220, f2: 150, dur: 1.5, gain: 0.1, atk: 0.05 });
        tone(D.soft, t + 0.03, { type: 'sine', f: 880, f2: 600, dur: 1.4, gain: 0.05, atk: 0.05 });
      } else if (k === 4) {
        burst(B.soft, t, { type: 'lowpass', f: 500, f2: 60, q: 0.8, dur: 0.9, gain: 1.6, atk: 0.03 });
        tone(B.deep, t, { type: 'triangle', f: 64, f2: 22, dur: 0.9, gain: 0.3, atk: 0.02 });
      } else {
        burst(B.soft, t, { type: 'bandpass', f: 3400, f2: 9000, q: 3, dur: 0.08, gain: 1.2, atk: 0.003 });
        tone(B.deep, t, { type: 'triangle', f: 120, f2: 60, dur: 0.12, gain: 0.22, atk: 0.002 });
      }
    },
    irult(k, at) {                                       // v1.203 Iron Man's ULTIMATE, the UNIBEAM: k 0 = the charge from his chest (a whine that climbs for two seconds under a heartbeat that quickens, with dry crackles over it), 1 = the brace (the suit locks: a metal clank and a low thump), 2 = the beam fires (a huge boom, a roar of air, a bright sizzle and its own hum), 3 = one burst of the beam on the enemy (a short sizzle and a thud), 4 = the beam dies away
      const t = T(at), B = C.atk, D = C.ce;
      if (k === 0) {
        tone(B.deep, t, { type: 'sawtooth', f: 55, f2: 210, dur: 2.6, cur: 1, gain: 0.14, atk: 1.3 });
        tone(B.deep, t + 0.15, { type: 'triangle', f: 110, f2: 430, dur: 2.4, cur: 1, gain: 0.14, atk: 1.3 });
        tone(D.soft, t + 0.4, { type: 'sine', f: 600, f2: 3200, dur: 2.1, cur: 1, gain: 0.05, atk: 1.5 });
        burst(B.soft, t, { type: 'highpass', f: 1200, f2: 6500, q: 0.8, dur: 2.5, gain: 0.25, atk: 1.7 });
        for (let i = 0; i < 12; i++) tone(B.deep, t + 0.3 + i * (0.2 - i * 0.008), { type: 'triangle', f: 120 + 6 * i, f2: 70, dur: 0.09, gain: 0.08 + 0.012 * i, atk: 0.004 });
        for (let i = 0; i < 18; i++) burst(B.soft, t + 0.7 + i * 0.09 + R(0, 0.05), { f: R(2000, 5200), q: 2.4, dur: R(0.012, 0.03), gain: R(0.15, 0.3), atk: 0.001 });
      } else if (k === 1) {
        burst(B.soft, t, { f: 3200, f2: 500, q: 1.5, dur: 0.09, gain: 1.6, atk: 0.001 });
        tone(B.deep, t, { type: 'triangle', f: 300, f2: 120, dur: 0.25, gain: 0.3, atk: 0.002 });
        tone(D.soft, t, { f: 820, f2: 790, dur: 0.35, gain: 0.06, atk: 0.002 });
        tone(B.deep, t + 0.06, { type: 'triangle', f: 90, f2: 32, dur: 0.5, gain: 0.5, atk: 0.003 });
      } else if (k === 2) {
        tone(B.deep, t, { type: 'triangle', f: 120, f2: 28, dur: 1.6, gain: 0.8, atk: 0.003 });
        burst(B.soft, t, { f: 800, f2: 100, q: 0.6, dur: 0.5, gain: 4, atk: 0.001 });
        burst(B.soft, t, { type: 'lowpass', f: 1000, f2: 220, q: 0.8, dur: 1.8, gain: 2.4, atk: 0.02 });
        burst(B.soft, t + 0.02, { type: 'highpass', f: 2800, f2: 7600, q: 0.8, dur: 1.5, gain: 0.9, atk: 0.01 });
        tone(D.soft, t + 0.03, { type: 'sawtooth', f: 180, f2: 130, dur: 1.9, gain: 0.1, atk: 0.05 });
        tone(D.soft, t + 0.03, { type: 'sine', f: 960, f2: 640, dur: 1.6, gain: 0.05, atk: 0.05 });
      } else if (k === 3) {
        burst(B.soft, t, { type: 'bandpass', f: 3000, f2: 8000, q: 3, dur: 0.08, gain: 1.0, atk: 0.003 });
        tone(B.deep, t, { type: 'triangle', f: 110, f2: 55, dur: 0.12, gain: 0.2, atk: 0.002 });
      } else {
        burst(B.soft, t, { type: 'lowpass', f: 600, f2: 70, q: 0.8, dur: 0.8, gain: 1.4, atk: 0.03 });
        tone(B.deep, t, { type: 'triangle', f: 70, f2: 24, dur: 0.8, gain: 0.3, atk: 0.02 });
      }
    },
    twbreak(k, at) {                                     // v1.173 the SKYSCRAPER: k 0 = wood breaks (a crack and splinters), 1 = glass shatters (a bright burst and tinkling), 2 = metal (a clang and a crash), 3 = stone / a wall (a low boom and gravel), 4 = a floor breaks (a huge crack, a long rumble and falling rubble), 5 = an explosion, 6 = a ding (the elevator, a soda picked up), 7 = a light hit on furniture or a landing (a short crack and a thud)
      const t = T(at), B = C.atk, D = C.tele, rattle = (n, t0, span, gain) => { for (let i = 0; i < n; i++) burst(B.soft, t0 + R(0, span), { type: 'bandpass', f: R(900, 3200), q: 3, dur: R(0.012, 0.03), gain, atk: 0.001 }); };
      if (k === 0) { burst(B.soft, t, { f: 900, f2: 200, q: 1.2, dur: 0.18, gain: 2.2, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 140, f2: 60, dur: 0.2, gain: 0.35, atk: 0.002 }); rattle(6, t + 0.03, 0.2, 0.5); }
      else if (k === 1) { burst(B.soft, t, { type: 'highpass', f: 3000, f2: 9000, q: 0.8, dur: 0.35, gain: 1.6, atk: 0.001 }); for (let i = 0; i < 14; i++) tone(D.soft, t + R(0, 0.35), { f: R(2500, 6500), f2: R(1800, 4000), dur: 0.05, gain: 0.05, atk: 0.001 }); }
      else if (k === 2) { tone(B.deep, t, { type: 'triangle', f: 300, f2: 120, dur: 0.4, gain: 0.3, atk: 0.002 }); tone(D.soft, t, { f: 820, f2: 790, dur: 0.5, gain: 0.07, atk: 0.002 }); burst(B.soft, t, { f: 2200, f2: 500, q: 1.5, dur: 0.15, gain: 1.4, atk: 0.001 }); rattle(8, t + 0.05, 0.3, 0.4); }
      else if (k === 3) { tone(B.deep, t, { type: 'triangle', f: 90, f2: 36, dur: 0.6, gain: 0.6, atk: 0.003 }); burst(B.soft, t, { type: 'lowpass', f: 600, f2: 120, q: 0.8, dur: 0.5, gain: 2.4, atk: 0.002 }); rattle(14, t + 0.05, 0.5, 0.5); }
      else if (k === 4) { burst(B.soft, t, { f: 3000, f2: 200, q: 0.8, dur: 0.12, gain: 3.2, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 120, f2: 24, dur: 1.2, gain: 0.8, atk: 0.003 }); burst(B.soft, t + 0.05, { type: 'lowpass', f: 500, f2: 60, q: 0.8, dur: 1.4, gain: 2.6, atk: 0.03 }); rattle(24, t + 0.1, 1.0, 0.5); }
      else if (k === 5) { tone(B.deep, t, { type: 'triangle', f: 140, f2: 26, dur: 1.0, gain: 0.9, atk: 0.003 }); burst(B.soft, t, { f: 900, f2: 90, q: 0.6, dur: 0.5, gain: 4, atk: 0.001 }); burst(B.soft, t + 0.02, { type: 'highpass', f: 2200, f2: 6000, q: 0.8, dur: 0.4, gain: 0.9, atk: 0.01 }); rattle(10, t + 0.15, 0.6, 0.4); }
      else if (k === 6) { tone(D.soft, t, { f: 1320, f2: 1318, dur: 0.5, gain: 0.1, atk: 0.002 }); tone(D.soft, t + 0.18, { f: 990, f2: 988, dur: 0.6, gain: 0.08, atk: 0.002 }); }
      else { burst(B.soft, t, { f: 1200, f2: 300, q: 1.4, dur: 0.08, gain: 1.4, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 110, f2: 60, dur: 0.14, gain: 0.25, atk: 0.002 }); }
    },
    twlift(k, at) {                                      // v1.175 the ELEVATOR: k 0 = the doors close (a hiss and a clunk), 1 = the doors open (a clunk and a hiss), 2 = the cab starts (a motor whine that rises and a whoosh), 3 = the cab stops (the whine falls, a latch), 4 = a second of low rumble while it rides, 5 = ears pop (a thin rising whistle and a pop), 6 = refused (OUT OF ORDER: two low buzzes), 7 = a bang on the doors, 8 = the doors give way (a tearing crash), 9 = a button (a small beep), 10 = EMERGENCY STOP (a brake screech, a clunk and two alarm bells)
      const t = T(at), B = C.atk, D = C.tele, rattle = (n, t0, span, gain) => { for (let i = 0; i < n; i++) burst(B.soft, t0 + R(0, span), { type: 'bandpass', f: R(900, 3200), q: 3, dur: R(0.012, 0.03), gain, atk: 0.001 }); };
      if (k === 0) { burst(B.soft, t, { type: 'bandpass', f: 900, f2: 1900, q: 1.1, dur: 0.42, gain: 0.8, atk: 0.02 }); tone(B.deep, t + 0.4, { type: 'triangle', f: 150, f2: 70, dur: 0.14, gain: 0.3, atk: 0.002 }); burst(B.soft, t + 0.41, { f: 1800, f2: 700, q: 1.5, dur: 0.05, gain: 0.9, atk: 0.001 }); }
      else if (k === 1) { tone(B.deep, t, { type: 'triangle', f: 130, f2: 80, dur: 0.12, gain: 0.25, atk: 0.002 }); burst(B.soft, t + 0.05, { type: 'bandpass', f: 1900, f2: 900, q: 1.1, dur: 0.42, gain: 0.8, atk: 0.02 }); }
      else if (k === 2) { tone(D.soft, t, { type: 'sawtooth', f: 70, f2: 190, dur: 0.95, gain: 0.07, atk: 0.1 }); tone(B.deep, t, { type: 'triangle', f: 50, f2: 90, dur: 0.9, gain: 0.35, atk: 0.1 }); burst(B.soft, t, { type: 'lowpass', f: 400, f2: 1400, q: 0.8, dur: 0.95, gain: 1.1, atk: 0.25 }); }
      else if (k === 3) { tone(D.soft, t, { type: 'sawtooth', f: 190, f2: 60, dur: 0.6, gain: 0.06, atk: 0.01 }); tone(B.deep, t + 0.5, { type: 'triangle', f: 110, f2: 55, dur: 0.15, gain: 0.35, atk: 0.002 }); burst(B.soft, t, { type: 'lowpass', f: 1200, f2: 300, q: 0.8, dur: 0.6, gain: 0.8, atk: 0.01 }); }
      else if (k === 4) { burst(B.soft, t, { type: 'lowpass', f: 260, f2: 200, q: 0.7, dur: 1.0, gain: 0.9, atk: 0.2 }); tone(B.deep, t, { type: 'triangle', f: 46, f2: 52, dur: 1.0, gain: 0.22, atk: 0.2 }); }
      else if (k === 5) { tone(D.soft, t, { f: 2100, f2: 2900, dur: 0.7, gain: 0.03, atk: 0.1 }); burst(B.soft, t + 0.72, { type: 'highpass', f: 2500, f2: 5000, q: 0.8, dur: 0.05, gain: 0.7, atk: 0.001 }); tone(B.deep, t + 0.72, { type: 'sine', f: 120, f2: 80, dur: 0.1, gain: 0.2, atk: 0.002 }); }
      else if (k === 6) { tone(B.deep, t, { type: 'square', f: 170, f2: 160, dur: 0.1, gain: 0.07, atk: 0.003 }); tone(B.deep, t + 0.14, { type: 'square', f: 150, f2: 140, dur: 0.14, gain: 0.07, atk: 0.003 }); }
      else if (k === 7) { tone(B.deep, t, { type: 'triangle', f: 240, f2: 90, dur: 0.28, gain: 0.45, atk: 0.002 }); burst(B.soft, t, { f: 1300, f2: 420, q: 1.3, dur: 0.12, gain: 1.6, atk: 0.001 }); tone(D.soft, t, { f: 640, f2: 610, dur: 0.35, gain: 0.05, atk: 0.002 }); }
      else if (k === 8) { burst(B.soft, t, { f: 2600, f2: 220, q: 0.8, dur: 0.5, gain: 3.2, atk: 0.001 }); tone(B.deep, t, { type: 'triangle', f: 110, f2: 30, dur: 0.9, gain: 0.8, atk: 0.003 }); rattle(18, t + 0.05, 0.6, 0.6); tone(D.soft, t, { f: 520, f2: 480, dur: 0.6, gain: 0.08, atk: 0.002 }); }
      else if (k === 9) { tone(D.soft, t, { f: 1760, f2: 1760, dur: 0.06, gain: 0.06, atk: 0.002 }); }
      else { burst(B.soft, t, { type: 'bandpass', f: 3200, f2: 800, q: 4, dur: 0.55, gain: 1.4, atk: 0.01 }); tone(B.deep, t + 0.5, { type: 'triangle', f: 120, f2: 50, dur: 0.2, gain: 0.5, atk: 0.002 }); for (let i = 0; i < 2; i++) { tone(D.soft, t + 0.55 + i * 0.28, { f: 1760, f2: 1740, dur: 0.24, gain: 0.07, atk: 0.002 }); tone(D.soft, t + 0.55 + i * 0.28, { f: 2349, f2: 2330, dur: 0.22, gain: 0.04, atk: 0.002 }); } }
    },
    citydoor(k, at) {                                    // v1.199 the FRONT DOORS of the building: k 0 = the glass doors slide apart (a soft rising whoosh and a two-note chime), 1 = you are out in the street (a wash of traffic: a low rumble, a car going past, a far horn), 2 = you are in the lobby (the street goes quiet behind you: a soft hush and a low hum of the hall)
      const t = T(at), B = C.atk, D = C.tele;
      if (k === 0) { burst(B.soft, t, { type: 'bandpass', f: 600, f2: 2400, q: 0.9, dur: 0.38, gain: 0.55, atk: 0.04 }); tone(D.soft, t + 0.12, { type: 'sine', f: 1568, f2: 1560, dur: 0.22, gain: 0.07, atk: 0.004 }); tone(D.soft, t + 0.3, { type: 'sine', f: 1175, f2: 1170, dur: 0.38, gain: 0.07, atk: 0.004 }); }
      else if (k === 1) { burst(B.soft, t, { type: 'lowpass', f: 380, f2: 300, q: 0.7, dur: 1.5, gain: 0.8, atk: 0.35 }); burst(B.soft, t + 0.15, { type: 'bandpass', f: 500, f2: 1700, q: 2.2, dur: 0.9, gain: 0.4, atk: 0.3 }); tone(D.soft, t + 0.5, { type: 'square', f: 392, f2: 392, dur: 0.18, gain: 0.025, atk: 0.01 }); tone(D.soft, t + 0.72, { type: 'square', f: 330, f2: 330, dur: 0.3, gain: 0.025, atk: 0.01 }); }
      else { burst(B.soft, t, { type: 'highpass', f: 1800, f2: 600, q: 0.7, dur: 0.3, gain: 0.35, atk: 0.02 }); tone(B.deep, t + 0.05, { type: 'sine', f: 90, f2: 70, dur: 0.5, gain: 0.12, atk: 0.1 }); }
    },
    quake(at) {                                          // the roof is hit: a huge low boom, a long shaking rumble and stones and splinters falling
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 80, f2: 22, dur: 1.6, gain: 0.6, atk: 0.004 });
      burst(B.deep, t, { type: 'lowpass', f: 600, f2: 90, q: 0.7, dur: 3.4, gain: 0.9, atk: 0.02 });
      tone(B.deep, t + 0.3, { f: 46, f2: 30, dur: 3.2, gain: 0.3, atk: 0.4 });
      for (let k = 0; k < 28; k++) burst(B.deep, t + 0.15 + k * 0.11 + R(0, 0.06), { f: R(500, 3200), q: 1.6, dur: R(0.03, 0.09), gain: R(0.12, 0.35), atk: 0.001 });
    },
    purpleboom(at) {                                     // the purple orb explodes: a huge low boom, a long rumble and a cracking burst
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 95, f2: 24, dur: 1.2, gain: 0.5, atk: 0.003 });
      tone(B.deep, t, { f: 210, f2: 50, dur: 0.4, gain: 0.25, atk: 0.002 });
      burst(B.deep, t, { f: 2400, f2: 150, q: 0.7, dur: 0.9, gain: 0.8, atk: 0.002 });
      for (let k = 0; k < 9; k++) burst(B.deep, t + 0.04 + k * 0.05, { f: R(1400, 4200), q: 2.2, dur: R(0.02, 0.05), gain: R(0.18, 0.36), atk: 0.001 });
    },
    scream(v, kind) {                                    // a person screams. v = voice (0 businessman, 1 office woman, 2 old man, 3 jogger, 4 tourist); kind 0 = long scream when somebody dies, 1 = short yell while running, 2 = the victim's last cut-off yell
      const V = [[140, 480, 5.5, 0.02, 760, 1250], [250, 900, 6, 0.02, 900, 1750], [125, 370, 7.5, 0.07, 650, 1100], [165, 620, 5.5, 0.02, 800, 1350], [285, 1050, 6.5, 0.025, 950, 1850]][v % 5], t = T(), B = C.atk.deep;
      const dur = kind === 0 ? R(0.95, 1.2) : kind === 1 ? R(0.4, 0.6) : 0.17, pk = V[1] * (kind === 1 ? 0.8 : kind === 2 ? 0.85 : 1) * R(0.94, 1.06), end = t + dur;
      if (!st.curve) { st.curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) st.curve[i] = Math.tanh((i / 512 - 1) * 1.8); }
      const out = ac.createGain(), ws = ac.createWaveShaper(), am = ac.createGain(), mix = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), rough = ac.createOscillator(), rg = ac.createGain();
      const P = (kind === 2 ? 0.5 : 0.42) * [1, 0.7, 0.9, 1, 0.7][v % 5]; out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(P, t + 0.02); out.gain.setValueAtTime(P * 0.9, t + dur * 0.65); out.gain.exponentialRampToValueAtTime(0.0001, end);      // a scream holds its level, then drops at the end
      ws.curve = st.curve; am.gain.value = 0.72; rough.type = 'sawtooth'; rough.frequency.value = R(62, 80); rg.gain.value = 0.28; rough.connect(rg); rg.connect(am.gain);      // the rasp of a scream: the voice is chopped ~70 times a second
      lfo.frequency.value = V[2]; lg.gain.value = pk * V[3]; lfo.connect(lg);                                                                                                                       // vibrato (the old man's voice shakes more)
      for (const dt of [1, 1.015]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(V[0] * 1.15, t); o.frequency.exponentialRampToValueAtTime(pk * dt, t + 0.09); o.frequency.exponentialRampToValueAtTime(pk * dt * 0.82, end); lg.connect(o.frequency); o.connect(ws); o.start(t); o.stop(end + 0.05); }
      ws.connect(am); [[V[4], 5, 1], [V[5], 6, 0.7]].forEach(([fr, q, g], i) => { const bp = ac.createBiquadFilter(), gg = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(fr, t); if (i) bp.frequency.exponentialRampToValueAtTime(fr * 1.15, t + 0.12); gg.gain.value = g; am.connect(bp); bp.connect(gg); gg.connect(mix); });   // two vowel formants: the "aah"
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5; mix.connect(lp); lp.connect(out); out.connect(B); lfo.start(t); lfo.stop(end + 0.05); rough.start(t); rough.stop(end + 0.05);
      burst(B, t, { type: 'highpass', f: 2600, q: 0.7, dur: Math.min(dur, 0.5), gain: 0.18, atk: 0.01 });                                                                                          // a little breath
    },
    splat(at) {                                          // a body bursts: a wet thud, a low squelch, then drops pattering down
      const t = T(at), B = C.atk;
      tone(B.deep, t, { type: 'triangle', f: 92, f2: 34, dur: 0.34, gain: 0.46, atk: 0.003 });
      burst(B.soft, t, { f: 420, f2: 130, q: 0.7, dur: 0.22, gain: 3.0, atk: 0.001 });
      burst(B.soft, t + 0.04, { f: 280, f2: 80, q: 3.4, dur: 0.2, gain: 1.5, atk: 0.004 });
      for (let k = 0; k < 7; k++) burst(B.soft, t + 0.1 + k * 0.045 + R(0, 0.02), { f: R(500, 1400), q: 2.6, dur: R(0.02, 0.05), gain: R(0.6, 1.3), atk: 0.001 });
    },
    redboom(at) {                                        // RED explodes: a deep boom and a burst of crackle
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 120, f2: 32, dur: 0.7, gain: 0.5, atk: 0.003 });
      tone(B.deep, t, { f: 240, f2: 70, dur: 0.25, gain: 0.25, atk: 0.002 });
      burst(B.deep, t, { f: 1800, f2: 200, q: 0.8, dur: 0.5, gain: 0.7, atk: 0.002 });
      for (let k = 0; k < 6; k++) burst(B.deep, t + 0.05 + k * 0.05, { f: R(1500, 3600), q: 2.2, dur: R(0.015, 0.03), gain: R(0.2, 0.4), atk: 0.001 });
    },
    fatalstart(at) {                                     // FATALITY begins: two heavy heartbeats and a rising rush of air
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 78, f2: 40, dur: 0.55, gain: 0.5, atk: 0.004 });
      tone(B.deep, t + 0.42, { type: 'triangle', f: 86, f2: 38, dur: 0.6, gain: 0.55, atk: 0.004 });
      burst(B.soft, t, { type: 'highpass', f: 600, f2: 4200, q: 0.7, dur: 0.9, gain: 0.3, atk: 0.35 });
    },
    scare(at) {                                          // the JUMPSCARE: a crushing boom and a rush of noise, then a long shaking shriek (rasping saws gliding up and down) that tears off at the end
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 96, f2: 28, dur: 0.8, gain: 0.8, atk: 0.003 });
      burst(B.soft, t, { f: 1400, f2: 260, q: 0.6, dur: 0.55, gain: 3.2, atk: 0.001 });
      for (let i = 0; i < 13; i++) { const f0 = 700 + i * 45 + (i % 2 ? 260 : -120); tone(B.soft, t + 0.12 + i * 0.13, { type: 'sawtooth', f: f0, f2: f0 * (i % 2 ? 0.8 : 1.25), dur: 0.2, gain: 0.15, atk: 0.012 }); tone(B.soft, t + 0.12 + i * 0.13, { type: 'square', f: f0 * 1.51, f2: f0 * 1.9, dur: 0.18, gain: 0.05, atk: 0.01 }); }
      burst(B.soft, t + 0.1, { type: 'bandpass', f: 2200, f2: 3600, q: 1.4, dur: 1.8, gain: 1.1, atk: 0.06 });
      burst(B.soft, t + 1.6, { type: 'highpass', f: 800, f2: 5000, q: 0.7, dur: 0.5, gain: 0.8, atk: 0.01 });
    },
    slowin(at) {                                         // slow motion starts: the sound sinks (a pitch dive) and the highs are cut
      const t = T(at), B = C.ce;
      tone(B.soft, t, { type: 'sawtooth', f: 900, f2: 70, dur: 0.35, cur: 1, gain: 0.22, atk: 0.01 });
      burst(B.soft, t, { type: 'lowpass', f: 3000, f2: 200, q: 0.7, dur: 0.3, gain: 1.1, atk: 0.005 });
      slowLp(true, t);
    },
    slowout(at) {                                        // slow motion ends: a quick pitch climb and the highs come back
      const t = T(at), B = C.ce;
      tone(B.soft, t, { type: 'sawtooth', f: 90, f2: 900, dur: 0.25, cur: 1, gain: 0.18, atk: 0.01 });
      burst(B.soft, t, { type: 'highpass', f: 400, f2: 3000, q: 0.7, dur: 0.25, gain: 0.6, atk: 0.1 });
      slowLp(false, t);
    },
    fatalscream(at) {                                    // FATALITY: the enemy's long, cracking scream as the purple orb goes off: a low voice that climbs, with a heavy rasp and a vowel that opens from "oo" to "aah"
      const t = T(at), B = C.atk.deep, dur = 1.9, end = t + dur;
      if (!st.curve) { st.curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) st.curve[i] = Math.tanh((i / 512 - 1) * 1.8); }
      const out = ac.createGain(), ws = ac.createWaveShaper(), am = ac.createGain(), mix = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), rough = ac.createOscillator(), rg = ac.createGain();
      out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.5, t + 0.06); out.gain.setValueAtTime(0.46, t + dur * 0.72); out.gain.exponentialRampToValueAtTime(0.0001, end);
      ws.curve = st.curve; am.gain.value = 0.72; rough.type = 'sawtooth'; rough.frequency.value = 71; rg.gain.value = 0.3; rough.connect(rg); rg.connect(am.gain);      // the rasp: the voice is chopped ~70 times a second
      lfo.frequency.value = 6.5; lg.gain.value = 24; lfo.connect(lg);
      for (const d of [1, 1.012]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(420 * d, t + 0.3); o.frequency.exponentialRampToValueAtTime(590 * d, t + 1.15); o.frequency.exponentialRampToValueAtTime(400 * d, end); lg.connect(o.frequency); o.connect(ws); o.start(t); o.stop(end + 0.05); }
      ws.connect(am); [[360, 800, 5, 1], [820, 1350, 6, 0.7]].forEach(([f0, f1, q, g]) => { const bp = ac.createBiquadFilter(), gg = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + 0.7); gg.gain.value = g; am.connect(bp); bp.connect(gg); gg.connect(mix); });
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 0.5; mix.connect(lp); lp.connect(out); out.connect(B); lfo.start(t); lfo.stop(end + 0.05); rough.start(t); rough.stop(end + 0.05);
      burst(B, t, { type: 'highpass', f: 2600, q: 0.7, dur: 0.6, gain: 0.2, atk: 0.02 });
    },
    fatalbang(at) {                                      // the screen turns white: a colossal boom, a crack, a long rumble and a ringing in the ears
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 62, f2: 18, dur: 2.2, gain: 0.7, atk: 0.003 });
      tone(B.deep, t, { f: 180, f2: 40, dur: 0.6, gain: 0.35, atk: 0.002 });
      burst(B.deep, t, { f: 3200, f2: 120, q: 0.6, dur: 1.2, gain: 1.0, atk: 0.001 });
      burst(B.deep, t, { type: 'lowpass', f: 400, f2: 40, q: 0.7, dur: 1.6, gain: 0.9, atk: 0.004 });
      for (let k = 0; k < 12; k++) burst(B.deep, t + 0.03 + k * 0.045, { f: R(1200, 5200), q: 2.2, dur: R(0.02, 0.06), gain: R(0.2, 0.4), atk: 0.001 });
      tone(B.soft, t + 0.08, { f: 3150, f2: 3100, dur: 2.6, gain: 0.05, atk: 0.2 });
    },
    fataltitle(at) {                                     // the word FATALITY hits the screen: a deep gong
      const t = T(at), B = C.ce;
      [[55, 0.5], [110, 0.3], [164, 0.22], [233, 0.16], [331, 0.1]].forEach(([f, g], i) => tone(B.deep, t, { f, f2: f * 0.985, dur: 2.2 - i * 0.25, gain: g, atk: 0.004 }));
      burst(B.soft, t, { f: 1800, f2: 400, q: 1.2, dur: 0.3, gain: 0.4, atk: 0.001 });
    },
    yfbf(n, at) {                                        // YUJI'S FATALITY: blow n (1 to 8) of the BLACK FLASHES: a hard crack, a deep thump that gets deeper, a zap of lightning and a bell that climbs a step with every blow (the eighth has its own, yfbig)
      const t = T(at), B = C.atk; n = Math.max(1, Math.min(8, n || 1)); const pit = Math.pow(1.0595, n * 2);
      burst(B.soft, t, { type: 'highpass', f: 1800, f2: 5600, q: 0.8, dur: 0.14, gain: 0.9 + 0.05 * n, atk: 0.001 });
      tone(B.deep, t, { type: 'triangle', f: 132 - 4 * n, f2: 30, dur: 0.5 + 0.04 * n, gain: 0.5 + 0.045 * n, atk: 0.003 });
      tone(B.deep, t, { f: 240, f2: 70, dur: 0.1, gain: 0.34, atk: 0.002 });
      tone(B.soft, t, { type: 'sawtooth', f: 2600 + 140 * n, f2: 260, dur: 0.17, cur: 1, gain: 0.12, atk: 0.002 });
      burst(B.soft, t + 0.01, { f: 900, f2: 90, q: 0.7, dur: 0.26, gain: 2.2 + 0.2 * n, atk: 0.001 });
      tone(B.soft, t + 0.03, { f: 520 * pit, f2: 500 * pit, dur: 0.8, cur: 1, gain: 0.07, atk: 0.004 });
      tone(B.soft, t + 0.03, { f: 1040 * pit, f2: 1000 * pit, dur: 0.6, cur: 1, gain: 0.03, atk: 0.004 });
      if (n >= 4) burst(B.deep, t, { type: 'lowpass', f: 700, f2: 60, q: 0.7, dur: 0.4 + 0.1 * n, gain: 0.6, atk: 0.004 });
    },
    yfbig(at) {                                          // YUJI'S FATALITY, the ELITE FINISHER: a colossal boom that falls through the floor, a crack that tears the air, a long rumble, a ringing and debris coming down
      const t = T(at), B = C.ce;
      tone(B.deep, t, { type: 'triangle', f: 90, f2: 14, dur: 3.2, gain: 0.85, atk: 0.003 });
      tone(B.deep, t, { f: 240, f2: 34, dur: 0.7, gain: 0.5, atk: 0.002 });
      tone(B.deep, t + 0.02, { type: 'sine', f: 52, f2: 20, dur: 2.6, gain: 0.6, atk: 0.01 });
      burst(B.deep, t, { f: 4200, f2: 90, q: 0.6, dur: 1.5, gain: 1.4, atk: 0.001 });
      burst(B.deep, t, { type: 'lowpass', f: 500, f2: 36, q: 0.7, dur: 2.8, gain: 1.1, atk: 0.004 });
      burst(B.soft, t, { type: 'highpass', f: 2400, f2: 7000, q: 0.8, dur: 0.5, gain: 1.0, atk: 0.001 });
      for (let k = 0; k < 18; k++) burst(B.deep, t + 0.03 + k * 0.05, { f: R(1200, 6200), q: 2.2, dur: R(0.02, 0.07), gain: R(0.25, 0.5), atk: 0.001 });
      for (let k = 0; k < 16; k++) burst(B.deep, t + 0.5 + k * R(0.07, 0.16), { f: R(300, 2400), q: 1.8, dur: R(0.03, 0.09), gain: R(0.1, 0.3), atk: 0.001 });
      tone(B.soft, t + 0.1, { f: 3150, f2: 3080, dur: 3.4, gain: 0.05, atk: 0.2 });
      tone(B.soft, t + 0.1, { f: 1580, f2: 1560, dur: 3.0, gain: 0.04, atk: 0.2 });
    },
    yfrise(dur, at) {                                    // the charge of the last blow: a long rush of air and a saw that climbs for dur seconds, with a quickening pulse underneath
      const t = T(at), B = C.ce; dur = dur || 3;
      burst(B.soft, t, { type: 'bandpass', f: 300, f2: 5200, q: 1.1, dur, gain: 0.7, atk: dur * 0.5 });
      tone(B.soft, t, { type: 'sawtooth', f: 90, f2: 880, dur, cur: 1, gain: 0.07, atk: dur * 0.4 });
      tone(B.deep, t, { type: 'sine', f: 45, f2: 90, dur, cur: 1, gain: 0.3, atk: dur * 0.3 });
      for (let k = 0, x = 0, gap = 0.5; x < dur - 0.3; k++) { tone(B.deep, t + x, { type: 'triangle', f: 80, f2: 38, dur: 0.22, gain: 0.2 + 0.25 * x / dur, atk: 0.004 }); gap = Math.max(0.12, gap * 0.84); x += gap; }
    },
    yfscore(stop, at) {                                        // YUJI'S FATALITY: the music under the 30 seconds, made on the spot: a deep drone that climbs, a pad that opens up, and a heartbeat that gets faster and faster until it stops just before the last blow
      stop = stop || 22.6; const t = T(at), B = C.ce, bed = ac.createGain(); bed.gain.setValueAtTime(0.0001, t); bed.gain.linearRampToValueAtTime(1, t + 1.2); bed.connect(B.deep);
      if (st.bed) { try { st.bed.gain.setTargetAtTime(0, t, 0.05); } catch (e) { /* gone already */ } } st.bed = bed;
      const osc = (type, f0, f1, g, dur) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); a.gain.value = g; o.connect(a); a.connect(bed); o.start(t); o.stop(t + dur + 0.1); return a; };
      const d1 = osc('sine', 41, 62, 0.26, 28), lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.19; lg.gain.value = 0.1; lfo.connect(lg); lg.connect(d1.gain); lfo.start(t); lfo.stop(t + 28.1);
      osc('triangle', 82, 124, 0.07, 28);
      const pad = ac.createBiquadFilter(); pad.type = 'lowpass'; pad.Q.value = 0.8; pad.frequency.setValueAtTime(260, t); pad.frequency.exponentialRampToValueAtTime(2400, t + stop); pad.connect(bed);
      for (const d of [1, 1.0075, 0.9925]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110 * d, t); o.frequency.exponentialRampToValueAtTime(164 * d, t + stop); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.035, t + stop * 0.6); a.gain.linearRampToValueAtTime(0.06, t + stop); a.gain.linearRampToValueAtTime(0.0001, t + stop + 0.6); o.connect(a); a.connect(pad); o.start(t); o.stop(t + stop + 0.8); }
      for (let k = 0, x = 0.5, gap = 1.1; x < stop; k++) { tone(bed, t + x, { type: 'triangle', f: 74, f2: 38, dur: 0.3, gain: 0.3, atk: 0.004 }); tone(bed, t + x + 0.2, { type: 'triangle', f: 66, f2: 36, dur: 0.26, gain: 0.18, atk: 0.004 }); gap = Math.max(0.5, gap * 0.955); x += gap; }
    },
    yfstop(at) {                                         // the score stops (the cutscene was skipped or is over)
      const t = T(at); if (st.bed) { st.bed.gain.cancelScheduledValues(t); st.bed.gain.setTargetAtTime(0, t, 0.08); st.bed = null; }
    },
    honk(k, at) {                                        // v1.157 a car horn (New York): two square tones a third apart (a different pair for every car, k = 0 - 5), a little out of tune with each other, a hard start and a quick end; about 0.3 s
      const t = T(at), B = C.atk.soft, P = [[392, 494], [349, 440], [440, 554], [311, 392], [466, 587], [370, 466]][((k | 0) % 6 + 6) % 6], d = R(0.25, 0.42), j = R(0.992, 1.008);
      tone(B, t, { type: 'square', f: P[0] * j, dur: d, gain: 0.07, atk: 0.006 }); tone(B, t, { type: 'square', f: P[1] / j, dur: d, gain: 0.06, atk: 0.006 }); tone(B, t, { type: 'sawtooth', f: P[0] * 0.5, dur: d, gain: 0.05, atk: 0.01 });
      burst(B, t, { type: 'bandpass', f: 2400, q: 0.8, dur: 0.05, gain: 0.05, atk: 0.001 });
    },
    thrust(d, at) {                                      // v1.157 a repulsor / jet (Iron Man): a rush of air that rises in pitch for d seconds (his descent: it falls away again at the end), a whining tone under it and a low roar
      const t = T(at), B = C.tele.soft, D = d || 1.2;
      burst(B, t, { type: 'bandpass', f: 600, f2: 3200, q: 0.9, dur: D, gain: 0.4, atk: D * 0.5 }); burst(B, t + D * 0.5, { type: 'bandpass', f: 3200, f2: 900, q: 0.9, dur: D * 0.5, gain: 0.25, atk: 0.02 });
      tone(B, t, { type: 'sawtooth', f: 260, f2: 1500, dur: D, gain: 0.07, atk: D * 0.4 }); tone(C.tele.deep, t, { type: 'triangle', f: 70, f2: 140, dur: D, gain: 0.3, atk: D * 0.5, cur: 1 });
    },
    shing(at) {                                          // v1.157 a blade slides out of an armoured forearm: a short scrape of metal that rises, then a bright ring that dies away
      const t = T(at), B = C.atk.soft;
      burst(B, t, { type: 'highpass', f: 2800, f2: 7000, q: 0.8, dur: 0.22, gain: 0.3, atk: 0.01 }); tone(B, t + 0.1, { f: 3150, f2: 3000, dur: 0.7, gain: 0.07, atk: 0.002 }); tone(B, t + 0.1, { f: 4720, f2: 4600, dur: 0.5, gain: 0.04, atk: 0.002 });
      tone(C.atk.deep, t, { type: 'triangle', f: 220, f2: 140, dur: 0.1, gain: 0.12, atk: 0.003 });
    },
    k5beep(at) {                                         // v1.178 a touch panel: two short high beeps
      const t = T(at), B = C.atk.soft; tone(B, t, { type: 'square', f: 1760, dur: 0.07, gain: 0.04, atk: 0.003 }); tone(B, t + 0.1, { type: 'square', f: 2349, dur: 0.09, gain: 0.04, atk: 0.003 });
    },
    k5door(at) {                                         // v1.178 a glass door slides up: a pneumatic hiss, a soft whine and a muffled clunk at the end
      const t = T(at), B = C.atk.soft; burst(B, t, { type: 'highpass', f: 2200, f2: 5200, q: 0.7, dur: 0.5, gain: 0.16, atk: 0.04 }); tone(B, t, { type: 'sawtooth', f: 180, f2: 320, dur: 0.8, gain: 0.025, atk: 0.1 }); tone(C.atk.deep, t + 0.85, { type: 'triangle', f: 110, f2: 55, dur: 0.18, gain: 0.2, atk: 0.004 });
    },
    k5suit(at) {                                         // v1.178 an armour closes round a man: servo whines that climb, six metal clacks, a last ring
      const t = T(at), B = C.atk.soft; tone(B, t, { type: 'sawtooth', f: 240, f2: 1500, dur: 0.9, gain: 0.05, atk: 0.2 });
      for (let i = 0; i < 6; i++) { burst(B, t + 0.08 + i * 0.13, { type: 'bandpass', f: 2600 + i * 400, q: 2, dur: 0.05, gain: 0.2, atk: 0.001 }); tone(C.atk.deep, t + 0.08 + i * 0.13, { type: 'triangle', f: 200, f2: 120, dur: 0.06, gain: 0.08, atk: 0.002 }); }
      tone(B, t + 0.95, { f: 3100, f2: 3000, dur: 0.5, gain: 0.05, atk: 0.003 });
    },
    fsmove(at) {                                         // v1.180 the cursor of the fighter screen moves: a short, soft blip
      const t = T(at), B = C.atk.soft; tone(B, t, { type: 'square', f: 1040, f2: 1240, dur: 0.045, gain: 0.025, atk: 0.002 });
    },
    dtype(at, who) {                                     // v1.317 the DUEL TALK: one soft blip for every typed letter; Gojo (who 0) has the higher voice, Sukuna (who 1) the lower, and every letter is a little different
      const t = T(at), B = C.atk.soft, f = (who ? 190 : 380) * (1 + 0.1 * Math.floor(R(0, 5))); tone(B, t, { type: 'square', f, f2: f * 0.96, dur: 0.04, gain: 0.03, atk: 0.002 });
    },
    fsok(at) {                                           // v1.180 a fighter is chosen: a bright two-note rise over a short low thump
      const t = T(at), B = C.atk.soft; tone(B, t, { type: 'square', f: 660, dur: 0.07, gain: 0.04, atk: 0.003 }); tone(B, t + 0.07, { type: 'square', f: 990, dur: 0.12, gain: 0.04, atk: 0.003 }); tone(C.atk.deep, t, { type: 'triangle', f: 150, f2: 70, dur: 0.12, gain: 0.12, atk: 0.003 });
    },
    fsno(at) {                                           // v1.180 a greyed face: a low, short buzz
      const t = T(at), B = C.atk.soft; tone(B, t, { type: 'sawtooth', f: 150, f2: 110, dur: 0.14, gain: 0.05, atk: 0.004 });
    },
    fsvs(at) {                                           // v1.180 the VS splash: a rising whoosh, a heavy boom and a metal ring as the two names meet
      const t = T(at), B = C.atk.soft; burst(B, t, { type: 'highpass', f: 800, f2: 6000, q: 0.7, dur: 0.4, gain: 0.14, atk: 0.12 }); tone(C.atk.deep, t + 0.38, { type: 'triangle', f: 120, f2: 38, dur: 0.5, gain: 0.34, atk: 0.004 }); tone(B, t + 0.38, { f: 1320, f2: 1280, dur: 0.6, gain: 0.05, atk: 0.002 });
    },
    setVol(name, v) {                                    // per-sound volume, 0 = silent, 1 = designed level, 2 = twice as loud
      vol[name] = v;
      if (name === 'master') applyMaster();
      else if (name === 'wind') { if (windOnNow) windGain.gain.setTargetAtTime(LEVEL.wind * v * st.windMul, ac.currentTime, 0.1); }
      else if (C[name]) { C[name].cat.dry.gain.setTargetAtTime(v, ac.currentTime, 0.03); C[name].cat.wet.gain.setTargetAtTime(v, ac.currentTime, 0.03); }
    },
    windOn(at) { if (!windBuilt) buildWind(); windOnNow = true; windGain.gain.setTargetAtTime(LEVEL.wind * vol.wind * st.windMul, T(at), 0.7); },
    windOff(at) { windOnNow = false; windGain.gain.setTargetAtTime(0, T(at), 0.15); },
    windPush(k) { k *= rofWindK(); if (k !== st.windMul) { st.windMul = k; if (windBuilt && windOnNow) windGain.gain.setTargetAtTime(LEVEL.wind * vol.wind * k, ac.currentTime, 0.4); } },   // a bit more wind when he walks into it
    setOn(on) { st.on = on; applyMaster(); },
    music(el) {                                          // v1.135 a song (an <audio> element) goes through the same master, compressor and slow-motion filter as the sounds; returns the gain node of the song (its fades are made on it)
      if (!el.__g) { const s = ac.createMediaElementSource(el), g = ac.createGain(); g.gain.value = 0; s.connect(g); g.connect(master); el.__g = g; }
      return el.__g;
    },
  };
}
