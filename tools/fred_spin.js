// ================================================================ v1.323 FREDDY'S AIR SPIN GRAB (this file is spliced into the page right before Magneto's moves)
// The user: "add to freddy Kruger that when he uses his special which jumping he will spin with his arms stretching and if he is in range of the enemy then he will grab the enemy and throw him far away".
// BLUE in the air (a skill of the shop, f_spin, 20 energy, 2.5 s wait): he hangs where he is, both arms shoot out (the pictures of his stretched punch, one arm each way) and he whirls round. If the enemy is within FSP.reach he is caught: he is swung once round him and thrown far away (16 damage, a launch and a long slide; nothing blocks it). If nobody is near, he just spins and falls on. A blow on him ends it.
// The enemy Freddy does the same to you (freStart 'spin'). His pictures are the ones he already has (fredF, fredFarPic): the turn is the picture squeezed and mirrored about his hips.
const FSP = { reach: 82, out: 130, grab: 230, end: 560, hold: 660, cd: 2500, cost: 20, dmg: 16, turn: 190 };      // (px and game ms)
let fsp = null, fspCd = 0;
CE_COST.fSpin = FSP.cost;
const fspOn = () => !!fsp && fsp.vs === vs;
function fspReset() { fsp = null; fspCd = 0; }
function fspPic(ext, phase) {      // him with both arms out (ext 0 - 6, the stretched punch's pictures), seen turning about himself (phase in radians): a new 192 x 64 canvas, his hips at column 96
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 64; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const L = fredFarPic(90, ext), R = fredFarPic(91, ext); if (L === EMPTY || R === EMPTY) return EMPTY;
  let k = Math.cos(phase); if (Math.abs(k) < 0.22) k = k < 0 ? -0.22 : 0.22;      // (edge on he is thin, never gone)
  g.translate(96, 0); g.scale(k, 1);
  g.save(); g.scale(-1, 1); g.drawImage(L, 46, 0, 82, 64, 15, 0, 82, 64); g.restore();      // (the other arm: only what is past his body in the picture of the left punch, mirrored: one body, two arms)
  g.drawImage(R, -31, 0);
  return cv;
}
function fspStreaks(now, X, Y, a) {      // the air ripped round him: a few short arcs that run round
  ctx.globalAlpha = a; for (let i = 0; i < 3; i++) { const r = 24 + i * 14, o = now / 60 + i * 2.1; ctx.fillStyle = i === 1 ? '#ff9a9a' : '#ffffff'; for (let q = 0; q < 22; q++) { const th = o + q * 0.075; ctx.fillRect(Math.round(X + Math.cos(th) * r), Math.round(Y + Math.sin(th) * r * 0.32), 1, 1); } } ctx.globalAlpha = 1;
}
function fspTry(now) {      // BLUE pressed in the air
  if (fsp || now < fspCd) { if (now < fspCd) say('WAIT', wx, '#9a9aa8', 8, now); return; } if (!ceSpend(CE_COST.fSpin, now)) return;
  fsp = { t0: now, vs, hit: false, done: false, caught: false, thrown: false }; snd('swing', 3); say('SPIN!', wx + 10, '#ff9a9a', 8, now);
}
function fspEnd(now) { if (!fsp) return; const d = dummy; if (fsp.caught && !fsp.thrown && d && d.air && d.air.hover) { d.air = null; d.airH = 0; d.heHeld = 0; } fsp = null; fspCd = now + FSP.cd; }
function fspStep(now, dt, hurt) {      // freddyScene, every frame it runs: the enemy in his grip and the clock; returns the picture to show (null: none)
  const S = fsp; if (!S) return null;
  if (S.vs !== vs || hurt || (vs.ph !== 'fight' && !S.thrown)) { fspEnd(now); return null; }
  const t = now - S.t0, d = dummy, end = S.caught ? FSP.hold : FSP.end;
  if (t >= end) { fspEnd(now); return null; }
  if (jumpAt >= 0) jumpAt += dt * 1000;      // (he hangs where he is while he spins)
  if (!S.done && t >= FSP.grab) {      // the grab: the arms are all the way out
    S.done = true; if (d && d.ko < 0 && !d.cap && vs.ph === 'fight' && !(d.vform && d.vform !== 'verity') && now >= (d.down || 0) && now >= (d.dodgeUntil || 0) && Math.abs(d.x - wx) <= FSP.reach) {
      S.caught = true; S.side = d.x >= wx ? 1 : -1; S.r = Math.max(18, Math.min(46, Math.abs(d.x - wx))); d.fa = null; d.vact = null; d.cact = null; d.held = null; d.ai = 'rest'; d.aiAt = now; d.restFor = 900; d.stunUntil = now + 900; d.heHeld = now + 900; snd('smack', 2); spark(d.x, gy - 30, 10, ['#ffffff', '#ff9a9a'], false, S.side); say('GRABBED!', d.x, '#ff6a6a', 8, now); }
  }
  if (S.caught && !S.thrown) {      // swung once round him, then thrown the way he stood
    const u = Math.max(0, Math.min(1, (t - FSP.grab) / (FSP.hold - 80 - FSP.grab))), th = u * Math.PI * 2, h = (gojoLift || 0) * u * 0.7 + Math.sin(u * Math.PI) * 10;
    d.x = wx + S.side * S.r * Math.cos(th); d.vx = 0; if (!d.air || !d.air.hover) d.air = { at: now, h0: h, v0: 0, g: 0, kind: 'up', T: 1e9, hover: true }; d.air.h0 = h; d.airH = h; d.stunUntil = now + 400;
    if (u >= 1) {
      S.thrown = true; d.x = wx + S.side * S.r; d.air = null; d.airH = 0; d.heHeld = 0;
      const hit = cuHit(FSP.dmg * 100 / (cuS.dm || 100), now, { knock: 0, gb: true, sy: 34 }, wx, 70, -70);
      if (hit || d.ko < 0) { d.vx = S.side * 1500; d.air = airMake(now, h, Math.sqrt(2 * AIR_G * 40), AIR_G, 'up'); d.rx = AIR_RX; d.rxAt = now; d.stunUntil = now + 900; }
      shakeUntil = now + 260; shakeAmp = 4; hitStop(70); snd('concboom'); snd('swing', 3); puff(d.x, 8); spark(d.x, gy - 30, 18, ['#ffffff', '#ff9a9a', '#ffd34d'], true, S.side); say('THROW!', wx + S.side * 20, '#ff6a6a', 9, now);
    }
  }
  const ext = Math.min(6, 3 + Math.floor(t / (FSP.out / 3))), back = !S.caught && t > FSP.end - 110;
  return fspPic(back ? Math.max(3, 6 - Math.floor((t - (FSP.end - 110)) / 30)) : ext, t / FSP.turn * Math.PI * 2);
}
// the enemy Freddy's: he springs up, whirls with his arms out and, if you are within reach, catches you and throws you far away. You can get out of it by jumping high or dashing just as he grabs.
const FRE_SPIN = { up: 260, grab: 430, throwAt: 760, end: 1020, h: 20, reach: 82 };
function freSpinAct(now, dt, gap, ag, toward, G, a, t) {      // freAct: every frame of the enemy's spin
  const d = dummy;
  if (a.side === undefined) a.side = d.x >= wx ? 1 : -1;
  if (t < FRE_SPIN.up) { if (ag > 40) d.x += toward * 90 * dt; return; }      // (he closes in as he springs)
  if (!a.tried && t >= FRE_SPIN.grab) {
    a.tried = true; const out = (typeof dgAt !== 'undefined' && dgAt >= 0) || (gojoLift || 0) > 18;
    if (!out && Math.abs(d.x - wx) <= FRE_SPIN.reach && vs.ph === 'fight') { a.caught = true; a.r = Math.max(20, Math.min(42, Math.abs(d.x - wx))); pStun = Math.max(pStun, now + FRE_SPIN.throwAt - FRE_SPIN.grab + 80); snd('smack', 2); spark(wx, gy - 30, 10, ['#ffffff', '#ff9a9a'], false, -a.side); say('GRABBED!', wx, '#ff6a6a', 8, now); }
  }
  if (a.caught && !a.thrown) {      // he whirls round you with you in his hands, then lets go
    const u = Math.min(1, (t - FRE_SPIN.grab) / (FRE_SPIN.throwAt - FRE_SPIN.grab)); d.x = wx + a.side * a.r * Math.cos(u * Math.PI * 2);
    if (u >= 1) {
      a.thrown = true; d.x = wx + a.side * a.r; const h = hurtAt; gojoHit(FRE_K.spin, now);
      if (hurtAt !== h) { wxv = -a.side * 430; if (!gAir) { gAir = airMake(now, 0, Math.sqrt(2 * AIR_G * 34), AIR_G, 'up'); hurtK = AIR_RX; } shakeUntil = now + 260; shakeAmp = 4; hitStop(70); snd('concboom'); puff(wx, 8); spark(wx, gy - 30, 16, ['#ffffff', '#ff9a9a', '#ffd34d'], true, -a.side); say('THROWN!', wx, '#ff4a5a', 9, now); }
    }
  }
  if (t >= FRE_SPIN.end) freActEnd(now, false);
}
function freSpinLook(a, t) {      // the enemy's picture: the spring, the spin, the drop
  const h = FRE_SPIN.h;
  if (t < FRE_SPIN.up) return { src: fredJ(Math.min(12, Math.floor(t / 20))), lift: Math.round(h * Math.sin(Math.PI / 2 * t / FRE_SPIN.up)) };
  if (t < FRE_SPIN.throwAt + 60) return { src: fspPic(Math.min(6, 3 + Math.floor((t - FRE_SPIN.up) / 40)), (t - FRE_SPIN.up) / FSP.turn * Math.PI * 2), info: { ...FRED_INFO, w: 192, cx: 96 }, lift: h };
  const u = Math.min(1, (t - FRE_SPIN.throwAt - 60) / (FRE_SPIN.end - FRE_SPIN.throwAt - 60)); return { src: fredJ(Math.min(39, 24 + Math.floor(u * 15))), lift: Math.round(h * (1 - u * u)) };
}
