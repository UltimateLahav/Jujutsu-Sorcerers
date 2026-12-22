// ================================================================ v1.321 SUKUNA'S OTHER MOVES AS THE ENEMY (this file is spliced into the page right after Ryu's other moves; cuenSpecialTry, cuenSpecialAct, cuenActLook and cuenWorld of the shared enemy brain call it)
// The user: "Add everything that the enemies are missing that the user can do". The enemy Sukuna had his M1 (R.JAB, L.JAB, FACE KICK), the flying slashes from afar, the AIR CUT, the flame ARROW and the MALEVOLENT SHRINE. Here is the rest of what you can do when you play him, with his own pictures (CU_GAME[3].atk: the move's row of 15, g.al: how high he is in each) and his own timings (SU_BLUE, SU_LEG, SU_DIS, SU_DASH, SU_CL, SU_FL), as the ENEMY's moves; the numbers are in health, not in percent of a full bar:
//   CUT STORM (grade 3 and up: eight invisible slashes cut you wherever you stand in front of him, 2 each and a flinch, and you bleed), LEG CUT (low: 8, you are dropped to your knees for 0.8 s and bleed), DISMANTLE (grade 4 and up: he dashes back in the air and points, three cuts nothing can block: 5, 5, 8, and a long bleed; the game's clock is not stopped), DASH SLASH (grade 3 and up: he is behind you in 0.2 s, stands there a moment and the cut lands on your back for 20, nothing blocks it, and you bleed) and FUGA (grade 5, once in each round, after 20 s: the cast of the flame arrow, a big arrow of fire flies along the floor: 60 and an 8 s burn, nothing blocks it, a jump over it saves you).
//   CLEAVE MODE (grade 3 and up, 9 - 12 s at a time, now and then): his M1 is the two HOOKS and the ELBOW (the pictures of his cleave mode), and he has the LIFT CLEAVE (a hand closes on your head and he cuts through it: 15), the DIVE CLEAVE (he plunges at you from above: 15 and you are knocked down) and the DASH CLEAVE (a fast step at you, then the cut: 15, a hop and a long knock-back).
// Every blow reaches you through gbenHit (gojoHit: your guard, crouch, jump, dash and the grade's damage work on it, except what is marked as unblockable).
let suenOk = false;
function suenReg() {      // the numbers of the blows (cuenNum: damage, knock-back on you, { nb: nothing blocks it, heavy: the big fall }); a number in KICKS.cu3 hits a crouching you
  if (suenOk) return true; if (!CU_GAME[3] || !CU_GAME[3].atk) return false; suenOk = true;
  const X = (key, dm, kn, ex, low) => { CUEN_X[key] = cuenK++; cuenNum(CUEN_X[key], dm, kn, ex); if (low) KICKS.cu3.push(CUEN_X[key]); };
  X('sucut', 2, 6, { nb: true }); X('sulegc', 8, 20, { nb: true }, true); X('sudisa', 5, 6, { nb: true }, true); X('sudisb', 8, 40, { nb: true, heavy: true }, true); X('sudashc', 20, 100, { nb: true, heavy: true }, true);
  X('sulift', 15, 20, { nb: true }, true); X('sudivec', 15, 20, { nb: true, heavy: true }, true); X('sucdashc', 15, 140, { nb: true, heavy: true }); X('sufuga', 60, 120, { nb: true, heavy: true });
  return true;
}
function suenTry(now, gap, ag, G, g) {      // which of his other moves starts now (true when one did)
  const d = dummy, S = d.sp = d.sp || {}, gi = vs.gi, ok = (k, c0) => now >= (S[k] === undefined ? d.born + (c0 || 0) : S[k]);
  if (d.suClAt === undefined) { d.suCl = false; d.suClAt = d.born + 8000 + Math.random() * 4000; d.suClUntil = 0; d.suFuga = false; }
  if (d.suCl && now >= d.suClUntil) { d.suCl = false; d.suClAt = now + 6000 + Math.random() * 4000; snd('ceoff'); }
  else if (!d.suCl && gi >= 3 && now >= d.suClAt && Math.random() < 0.6) { d.suCl = true; d.suClUntil = now + 9000 + Math.random() * 3000; snd('ceon'); flash(now, 120, 0.2); puff(d.x, 4); say('CLEAVE!', d.x, '#ffe9a0', 8, now); }
  if (now >= (d.suLowAt === undefined ? d.born + 6000 : d.suLowAt)) { d.suLowAt = now + 8000 + Math.random() * 4000; if (Math.random() < 0.5) d.suLowUntil = now + 2500; }
  CUEN[3].chain = d.suCl ? [14, 15, 16] : stance !== 'stand' || now < (d.suLowUntil || 0) ? [4, 5] : [0, 1, 2];      // (in the cleave mode his M1 is the two hooks and the elbow; v1.326 when you are crouched, and now and then anyway, it is his CROUCH PUNCHES)
  const c = [];      // (the moves that can start now: [wait key, wait ms, type, blow])
  if (d.suCl) {
    if (ag <= 46 && ok('lift', 1500)) c.push(['lift', 5000, 'sulift', 19]);
    if (ag >= 60 && ag <= 150 && ok('dive', 2000)) c.push(['dive', 6000, 'sudive', 20]);
    if (ag >= 50 && ag <= 120 && ok('cdash', 2000)) c.push(['cdash', 5000, 'sucdash', 21]);
  } else {
    if (gi >= 4 && !d.suFuga && now - d.born > 20000 && ag <= 330 && Math.random() < 0.25 && !dom && !fd && !ult) { d.suFuga = true; cuenStart(22, now, 'sufuga'); return true; }
    if (gi >= 3 && ag <= 300 && ok('storm', 3000)) c.push(['storm', 9000, 'sustorm', 10]);
    if (gi >= 1 && ag <= 330 && ok('leg', 2500)) c.push(['leg', 6000, 'suleg', 11]);
    if (gi >= 4 && ag <= 300 && ok('dis', 5000)) c.push(['dis', 14000, 'sudis', 12]);
    if (gi >= 3 && ag >= 40 && ag <= 100 && ok('dash', 3000)) c.push(['dash', 8000, 'sudash', 13]);
  }
  if (!c.length || Math.random() > 0.35) return false;
  const [k, cd, type, blow] = c[(Math.random() * c.length) | 0]; S[k] = now + cd; cuenStart(blow, now, type); return true;
}
const suenBleed = (now, ms) => { if (typeof dotStart === 'function' && dotStart('p', 'bleed', { until: now + ms, next: now + 100 }, now)) say('BLEEDING', wx, '#ff3a4a', 8, now + 90); };
const suenCutFx = (now, n, big) => { spark(wx, gy - 20 - Math.random() * 30, big ? 12 : 4, ['#ffffff', '#ff2a3a', '#ffb0b8'], !!big, 1); snd('sukcut', n % 3); if (big) { shakeAmp = 4; shakeUntil = now + 220; hitStop(80); snd('smack', 3); } };
function suenAct(now, dt, gap, ag, toward, G, g, a, t) {      // what he does, every frame of the move
  const d = dummy, ty = a.type; if (a.init === undefined) { a.init = 1; a.x0 = d.x; a.side = d.x - wx >= 0 ? 1 : -1; a.spd = G.spd; }
  if (vs.ph !== 'fight') { cuenEnd(now); return; }
  const side = a.side, front = gap * side > -4, ease3 = u => 1 - Math.pow(1 - u, 3);
  if (ty === 'sustorm') {
    const ms = 1000 / (24 * a.spd); a.n = a.n | 0;
    while (a.n < 8 && t >= (6 + a.n) * ms) { const i = a.n++; if (front && ag <= 330 && gbenHit('sucut', now, { stun: 0.25 })) { suenCutFx(now, i, false); if (i === 0 || i === 7) suenBleed(now, 1200); } }
    if (t >= 15 * ms + 120) cuenEnd(now);
  } else if (ty === 'suleg') {
    const ms = 1000 / (45 * a.spd);
    if (!a.hit && t >= 6 * ms) { a.hit = 1; if (front && ag <= 330 && gbenHit('sulegc', now, { stun: 0.8 })) { suenCutFx(now, 1, false); suenBleed(now, 1000); say('LEGS CUT', wx, '#ff3a4a', 8, now + 90); } }
    if (t >= 15 * ms + 100) cuenEnd(now);
  } else if (ty === 'sudis') {
    const T0 = 250 + 150 + 120;      // (the dash back, the point, the hold: then the three cuts, 110 ms apart)
    if (t < 250) d.x = a.x0 + side * 40 * ease3(t / 250);
    a.n = a.n | 0; while (a.n < 3 && t >= T0 + a.n * 110) { const i = a.n++; if (ag <= 330 && gbenHit(i === 2 ? 'sudisb' : 'sudisa', now, { stun: 0.2 })) { suenCutFx(now, i, i === 2); if (i === 0) suenBleed(now, 2000); } }
    if (t >= T0 + 2 * 110 + 140 + 200) cuenEnd(now);
  } else if (ty === 'sudash') {
    const D1 = 210, CUT = 520;
    if (t < D1) d.x = a.x0 + (wx - side * 26 - a.x0) * ease3(t / D1);
    else d.x = wx - side * 26;
    if (!a.hit && t >= CUT) { a.hit = 1; if (gbenHit('sudashc', now, { stun: 0.6 })) { suenCutFx(now, 2, true); suenBleed(now, 1500); } }
    if (t >= 900) cuenEnd(now);
  } else if (ty === 'sulift') {
    const T = SU_CL.lift.T, f = suPicAt(T, t);
    if (t < T[5]) d.x = a.x0 - side * Math.max(0, Math.min(SU_CL.lift.step, ag - SU_CL.lift.stop)) * (1 - Math.pow(1 - Math.min(1, t / T[5]), 2));
    if (!a.cut && f >= 9) { a.cut = 1; if (ag <= SU_CL.lift.reach + 14 && front && gbenHit('sulift', now, { stun: 0.7 })) suenCutFx(now, 0, true); else snd('swing', 3); }
    if (t >= SU_CL.lift.end) cuenEnd(now);
  } else if (ty === 'sudive') {
    const D = SU_CL.dive;
    if (a.ph === undefined) { a.ph = 'dive'; a.dx = Math.max(0, ag - D.stop); snd('dash', 1); }
    if (a.ph === 'dive') { const k = Math.min(1, t / D.ms); d.x = a.x0 - side * a.dx * k; if (k >= 1) { a.ph = 'grab'; a.t1 = now; puff(d.x, 6); snd('land', 1.4); shakeAmp = 2; shakeUntil = now + 90; } }
    else { const t1 = now - a.t1, i = suPicAt(D.T, t1); if (!a.cut && i >= 4) { a.cut = 1; if (ag <= D.stop + 40 && front && gbenHit('sudivec', now, { stun: 0.7 })) { suenCutFx(now, 2, true); puff(wx, 8); snd('land', 1.8); } } if (t1 >= D.end) cuenEnd(now); }
  } else if (ty === 'sucdash') {
    const D = SU_CL.dash;
    if (a.ph === undefined) { a.ph = 'dash'; a.dx = Math.max(0, ag - D.stop); snd('dash', 1); }
    if (a.ph === 'dash') { const k = Math.min(1, t / D.ms); d.x = a.x0 - side * a.dx * ease3(k); if (k >= 1) { a.ph = 'cut'; a.t1 = now; snd('swing', 3); if (ag <= D.stop + 30 && front && gbenHit('sucdashc', now, { launch: D.launch, stun: 0.6 })) suenCutFx(now, 2, true); } }
    else if (now - a.t1 >= D.end) cuenEnd(now);
  } else if (ty === 'sufuga') {
    if (a.k0 === undefined) { a.k0 = 1; say('FUGA!', d.x, '#ffb040', 10, now); snd('slowin'); }
    const FIRE = SU_FL.T[13];
    if (t < FIRE) { shakeUntil = Math.max(shakeUntil, now + 70); shakeAmp = Math.max(shakeAmp, 1 + 2 * t / FIRE); if (Math.random() < 0.3) puff(d.x + Math.random() * 16 - 8, 1); }
    if (!a.fired && t >= FIRE) { a.fired = 1; flash(now, 160, 0.3); snd('swing', 3); snd('concboom'); (d.cf = d.cf || []).push({ x: d.x, dir: -side, born: now, hit: false }); }
    if (t >= SU_FL.end + 200) cuenEnd(now);
  } else cuenEnd(now);
}
function suenLook(a, t, g, now) {      // the picture (and the height) of the move by the time: his own pictures
  const ty = a.type, A = k => g.atk[k], al = k => g.al && g.al[k], fr = (k, f) => ({ src: A(k)[Math.max(0, Math.min(14, f))], lift: (al(k) || [])[Math.max(0, Math.min(14, f))] || 0 }), sp = (a.spd || GRADES[vs.gi].spd);
  if (ty === 'sustorm') return fr(10, Math.floor(t * 24 * sp / 1000));
  if (ty === 'suleg') return fr(11, Math.floor(t * 45 * sp / 1000));
  if (ty === 'sudis') return fr(12, Math.floor(t / 880 * 15));
  if (ty === 'sudash') return fr(13, Math.floor(t / 900 * 15));
  if (ty === 'sulift') return { src: A(19)[suPicAt(SU_CL.lift.T, t)] };
  if (ty === 'sudive') { const D = SU_CL.dive; if (a.ph !== 'grab') return { src: A(20)[Math.min(8, Math.floor(Math.min(1, t / D.ms) * 9))] }; return { src: A(17)[Math.min(14, 3 + suPicAt(D.T, now - a.t1))] }; }
  if (ty === 'sucdash') { const D = SU_CL.dash; if (a.ph !== 'cut') return { src: A(3)[t < D.ms / 2 ? 8 : 9] }; return { src: A(3)[Math.min(12, 10 + Math.floor((now - a.t1) / 120))] }; }
  if (ty === 'sufuga') return { src: A(22)[suPicAt(SU_FL.T, t)] };
  return { src: g.frames[0] };
}
function suenWorld(now, dt, d, g, cx) {      // after he is drawn: the arrow of FUGA, a big one of fire flying along the floor; the red of the cast
  const a = d.fa; if (a && a.type === 'sufuga' && vs.ph === 'fight') { const t = now - a.at, k = Math.min(1, t / 1500); ctx.fillStyle = 'rgba(40,0,6,' + (0.3 * k).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); }
  if (!d.cf) return; const on = vs.ph === 'fight' && d.ko < 0;
  for (const f of d.cf) {
    if (!on) { f.done = 1; continue; } f.x += f.dir * 520 * dt; const sx = cx + Math.round(f.x - wx), y = gy - 36;
    ctx.fillStyle = 'rgba(255,150,34,0.35)'; ctx.fillRect(sx - f.dir * 70 - 12, y - 10, 70, 20); ctx.fillStyle = '#ff9622'; ctx.fillRect(sx - 14, y - 8, 28, 16); ctx.fillStyle = '#fff0c0'; ctx.fillRect(sx - 8, y - 4, 16, 8);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#ff7408' : '#ffd27a'; ctx.fillRect(sx - f.dir * (18 + i * 11), y - 6 + (((now / 60 + i) | 0) % 5) * 2, 9, 3); }
    if (!f.hit && f.dir * (wx - f.x) < 12) { f.hit = true; f.done = 1; if ((gojoLift || 0) <= 16) { if (gbenHit('sufuga', now, { stun: 1 })) { spark(wx, gy - 34, 26, SU_FL.cols, true, -f.dir); flash(now, 120, 0.3); if (dotStart('p', 'fburn', { until: now + SU_FL.burn.ms, next: now + SU_FL.burn.gap }, now)) say('BURNING', wx, '#ff9a3a', 8, now + 120); } } }
    else if (Math.abs(f.x - wx) > 460) f.done = 1;
  }
  d.cf = d.cf.filter(f => !f.done);
}
