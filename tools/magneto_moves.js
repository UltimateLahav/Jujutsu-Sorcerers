// ================================================================ v1.323 MAGNETO'S MOVES: his DASH, his M1, his special and his counter (this file is spliced into the page right after Magneto's own module)
// The user: "add to magneto his dash which is him picking up metal from the floor and lifting himself up and then he slides forward, add his M1 which will be him pulling off a piece of the ground which is metal and attack the enemy with that the first M1 just throws it at the enemy, the second one brings it back behind the enemy and then the third slams it down on the enemy, add to him a special which when activated will make magneto throw metal at the enemy so what he does is he peels off a roof of a truck in the background and throws it at the enemy, also ... add to magneto if he walks backwards while the enemy is attacking him with any move then he will grab a piece of metal quickly and block it throwing it back at the enemy".
// His pictures are the ones he already has (CU_GAME[9]: the raised hand of BLOCK, the crouch, the arms-out flight of his jump); everything that moves and is metal is drawn here, in pixels (mgPoly), so that the metal is what you watch.
//   DASH (the DASH button, holding back slides back): he reaches down, a plate tears out of the floor under his feet, lifts him and carries him (130 px, never into the enemy), then drops and breaks. A blow that comes while he is rising is a miss.
//   M1, the ATTACK button (THROW, PULL, SLAM; each press is one, a press during a move is kept; the piece stays in the air for 1.6 s between two): THROW tears a slab out of the floor and throws it (8, it stops behind the enemy and hangs there), PULL drags it back through the enemy from behind (10, it pulls him towards you, nothing blocks it) and holds it over your hand, SLAM flings it over the enemy and drives it down (14, he is put on the floor; nothing blocks it) and it shatters.
//   TRUCK ROOF (the BLUE button, every 7 s): a truck stands in the street behind you, its roof rips off with sparks, floats over him and is thrown: 28, a huge knock-back, nothing blocks it.
//   COUNTER (automatic): walk BACK while a blow is coming and he wrenches a plate out of the floor, takes the blow on it and throws it back (10). Once a second.
let mgSeenHurt = -1, mgS = null, mgM = null, mgBits = [], mgTruck = null, mgQ = 0, mgPlate = null, mgSh = null, mgWait = { dash: 0, roof: 0, counter: 0 };
const MG_C = { edge: '#14171f', dark: '#3a4150', mid: '#6d778a', lite: '#aab4c6', hi: '#eef3fb', rust: '#7a4a34' };
const mgBusy = () => !!mgS && mgS.vs === vs;
const mgFoe = () => { const d = dummy; return d && vs && vs.ph === 'fight' && d.ko < 0 && !d.cap ? d : null; };
const mgAhead = () => { const d = mgFoe(); return d && d.x - wx > -4 ? d : null; };
const mgHand = () => ({ x: wx + 24, y: gy - 46 - (gojoLift || 0) });
const mgEase = u => 1 - (1 - u) * (1 - u), mgIn = u => u * u, mgBack2 = u => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }, mgU = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function mgReset() { mgS = null; mgM = null; mgBits.length = 0; mgTruck = null; mgPlate = null; mgSh = null; mgQ = 0; mgWait = { dash: 0, roof: 0, counter: 0 }; }
function mgCancel(now) {      // a blow landed on him: he loses hold of the metal (what flies flies on, what hangs in the air falls)
  if (mgM && mgM.state !== 'fly') mgDrop(now); if (mgM && mgM.state === 'fly') mgM.loose = true;
  if (mgPlate) { mgShatter(mgPlate.x, mgPlate.y, 7); mgPlate = null; } if (mgSh && mgSh.state !== 'fly') { mgShatter(mgSh.x, mgSh.y, 7); mgSh = null; }
  if (mgTruck && mgTruck.roof && !mgTruck.roof.thrown) { mgTruck.roof.fall = true; mgTruck.roof.vx = 0; mgTruck.roof.vy = 0; }
  mgS = null; mgQ = 0;
}
// ---------------- the buttons
function mgTick(g, now, ctl, atk, dsh, lpr) {      // customScene: what was pressed this frame (ctl = he may act; a move going on makes it false, but ATTACK is kept)
  if (atk) { if (mgBusy()) mgQ = now + 500; else if (ctl) mgM1(now); else mgQ = now + 300; }
  if (mgQ > now && !mgBusy() && ctl && !(mgM && mgM.state === 'fly')) { mgQ = 0; mgM1(now); }
  if (dsh && ctl && !mgBusy() && stance === 'stand' && cuJumpAt < 0 && blkAt < 0) mgDash(now);
  if (lpr && ctl && !mgBusy() && stance === 'stand' && cuJumpAt < 0 && blkAt < 0) mgRoofTry(now);
}
function mgM1(now) {      // the next of the three blows of his M1
  if (stance !== 'stand' || cuJumpAt >= 0 || blkAt >= 0) return; if (mgM && mgM.state === 'fly') { mgQ = now + 500; return; }
  const step = mgM ? (mgM.state === 'hover' ? 1 : mgM.state === 'held' ? 2 : 0) : 0;
  if (step === 0) { mgM = { state: 'tear', t0: now, x: wx + 30, y: gy + 2, rot: 0, hit: false, until: 0, r: 9 }; gritAt(wx + 30, 8, 90, 0); puff(wx + 30, 5); snd('twbreak', 1); shakeUntil = now + 120; shakeAmp = 2; }
  else if (step === 1) { mgM.state = 'fly'; mgM.kind = 'pull'; mgM.t0 = now; mgM.x0 = mgM.x; mgM.y0 = mgM.y; mgM.hit = false; snd('swing', 2); }
  else { mgM.state = 'fly'; mgM.kind = 'slam'; mgM.t0 = now; mgM.x0 = mgM.x; mgM.y0 = mgM.y; mgM.hit = false; const d = mgAhead(); mgM.tx = d ? d.x : wx + 50; snd('swing', 3); }
  mgS = { kind: 'm1', step, t0: now, vs, lift: 0 };
}
function mgDash(now) {
  if (now < mgWait.dash) return; const back = (keyL || padL) && !(keyR || padR), d = mgFoe();
  const room = back ? 110 : d && d.x > wx ? Math.max(0, Math.min(130, d.x - wx - 24)) : 130;
  mgS = { kind: 'dash', t0: now, vs, lift: 0, x0: wx, len: back ? -room : room }; mgWait.dash = now + 1000; dgK = back ? 1 : 0; mgPlate = { x: wx, y: gy + 3, w: 0 }; snd('twbreak', 1); gritAt(wx, 9, 80, 0);
}
function mgRoofTry(now) {
  if (now < mgWait.roof) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mgWait.roof = now + 7000; mgS = { kind: 'roof', t0: now, vs, lift: 0 }; mgTruck = { t0: now, x: wx + 34, roof: { thrown: false, x: wx + 34, y: gy - 52, rot: 0 } }; snd('dash', 1);
}
function mgWalkBack(now) {      // gojoHit and the enemy's beam ask: is he walking backwards with his hands free? (then he counters)
  return mgMe() && !mgBusy() && now >= mgWait.counter && stance === 'stand' && cuJumpAt < 0 && blkAt < 0 && hurtAt < 0 && (keyL || padL) && !(keyR || padR) && !!dummy && dummy.x > wx - 4 && vs.ph === 'fight';
}
function mgCounter(now) {      // the plate comes out of the floor between him and the blow, takes it, and is thrown back
  mgWait.counter = now + 1100; mgS = { kind: 'counter', t0: now, vs, lift: 0 }; mgSh = { state: 'up', t0: now, x: wx + 24, y: gy, h: 4, hit: false };
  shakeUntil = now + 120; shakeAmp = 2; snd('block'); snd('twbreak', 1); gritAt(wx + 24, 8, 90, 0); puff(wx + 24, 5); spark(wx + 27, gy - 32, 14, ['#ffffff', '#9fd8ff', '#c6cfdd'], true, 1); say('METAL!', wx + 20, '#9fd8ff', 8, now); mgFx = { at: now };
}
function mgGuardHit(now) {      // does the metal take this blow? (the counter for the half second it lasts, and the walk back that starts one)
  if (mgBusy() && mgS.kind === 'counter' && now - mgS.t0 < 520) { spark(wx + 27, gy - 32, 6, ['#ffffff', '#9fd8ff'], false, 1); snd('block'); return true; }
  if (mgWalkBack(now)) { mgCounter(now); return true; }
  return false;
}
const mgDodge = now => mgBusy() && mgS.kind === 'dash' && now - mgS.t0 < 420;      // (rising on his plate: the blow goes under him)
// ---------------- hits and pieces
function mgHit(dmg, now, o, x) {      // a piece of metal at world x hits the enemy when it is next to him
  const d = mgFoe(); if (!d || Math.abs(d.x - x) > 20) return false;
  const hit = cuHit(dmg, now, o, x, 24, -24); if (hit) { spark(d.x, gy - 34, 14, ['#ffffff', '#c6cfdd', '#9fd8ff'], true, 1); snd('smack', 3); hitStop(50); shakeUntil = now + 160; shakeAmp = 3; }
  return true;
}
function mgShatter(x, y, n) { for (let i = 0; i < n; i++) mgBits.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 140, vy: -30 - Math.random() * 110, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18, born: performance.now(), r: 2 + Math.random() * 3 }); if (mgBits.length > 60) mgBits.splice(0, mgBits.length - 60); }
function mgDrop(now) { if (!mgM) return; mgShatter(mgM.x, mgM.y, 6); mgM = null; }
function mgStep(g, now, dt) {      // customScene (the `sp` of the picture): the metal moves, and his picture while a move goes on (null = his own)
  dt = Math.min(0.05, dt || 0.016);
  if (mgBits.length) { const pn = performance.now(); for (const b of mgBits) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; if (b.y > gy + 1) { b.y = gy + 1; b.vy *= -0.3; b.vx *= 0.6; b.vr *= 0.5; } } mgBits = mgBits.filter(b => pn - b.born < 900); }
  if (hurtAt >= 0 && hurtAt !== mgSeenHurt) { mgSeenHurt = hurtAt; mgCancel(now); }      // (a blow landed: he has no hurt pictures, so hurtAt tells it)
  mgPieceStep(now, dt); mgShieldStep(now, dt); mgTruckStep(now, dt);
  const S = mgS; if (!S) return null; if (S.vs !== vs || vs.ph !== 'fight') { mgCancel(now); return null; }
  const t = now - S.t0, F = (a, i) => a[Math.max(0, Math.min(a.length - 1, Math.floor(i)))];
  if (S.kind === 'm1') {
    if (S.step === 0) { if (t >= 470) { mgS = null; return null; } return F(g.bl, t / 17); }      // (the hand rises and opens)
    if (S.step === 1) { if (t >= 420) { mgS = null; return null; } return F(g.bl, 14 - t / 26); }      // (the hand draws back)
    if (t >= 640) { mgS = null; return null; }
    if (t < 250) { S.lift = Math.round(6 * mgEase(mgU(t, 0, 250))); return F(g.jump, 3 + t / 45); }      // (both arms up, he floats a little while the piece climbs)
    if (t < 420) { S.lift = 6; return F(g.jump, 9); }
    S.lift = Math.round(6 * (1 - mgU(t, 420, 520))); return F(g.cr, 3 + 4 * (1 - mgU(t, 500, 640)));      // (the hands come down with it)
  }
  if (S.kind === 'dash') {
    if (t >= 860) { mgS = null; mgPlate = null; return null; }
    const P = mgPlate;
    if (t < 190) { if (P) { P.w = 34 * mgEase(mgU(t, 30, 190)); P.y = gy + 3 - 2 * mgU(t, 60, 190); P.x = wx; } S.lift = 0; return F(g.cr, t / 14); }      // (he reaches down and the plate breaks out of the floor)
    if (t < 330) { const u = mgEase(mgU(t, 190, 330)); S.lift = Math.round(12 * u); if (P) { P.w = 34; P.y = gy + 1 - S.lift; P.x = wx; } return F(g.jump, 2 + 3 * u); }
    if (t < 660) { const u = mgEase(mgU(t, 330, 660)), nx = S.x0 + S.len * u; wx = nx; S.lift = 12 + Math.round(Math.sin(t / 45) * 1.2); if (P) { P.x = wx; P.y = gy + 1 - S.lift; } if (Math.random() < 0.6) spark(wx - (S.len >= 0 ? 16 : -16), gy - S.lift + 4, 2, ['#9fd8ff', '#ffffff', '#c6cfdd'], false, S.len >= 0 ? -1 : 1); if (!S.wh) { S.wh = 1; snd('dash', S.len >= 0 ? 0 : 1); puff(S.x0, 6); } return F(g.jump, 6 + (t / 70) % 3); }
    const u = mgU(t, 660, 860); S.lift = Math.round(12 * (1 - mgIn(u))); if (P) { P.x = wx; P.y = gy + 1 - S.lift + Math.round(6 * u); if (u > 0.75) { mgShatter(P.x, gy - 2, 8); mgPlate = null; snd('land', 1); puff(wx, 4); } } return F(g.jump, 12 + 3 * u);
  }
  if (S.kind === 'roof') {
    if (t >= 1500) { mgS = null; return null; }
    if (t < 240) return F(g.bl, t / 16);
    if (t < 640) return F(g.bl, 12 + (Math.floor(t / 60) % 2));      // (the hand strains: the roof is being torn)
    if (t < 1180) { S.lift = Math.round(8 * mgEase(mgU(t, 640, 900))); return F(g.jump, 7 + (t / 90) % 3); }      // (both arms out, he floats while it rises over him)
    S.lift = Math.round(8 * (1 - mgU(t, 1180, 1400))); return t < 1300 ? F(g.jump, 4 + 4 * mgU(t, 1180, 1300)) : F(g.bl, 14 - (t - 1300) / 20);      // (the push that throws it)
  }
  if (S.kind === 'counter') { if (t >= 520) { mgS = null; return null; } return t < 330 ? F(g.bl, t / 10) : F(g.bl, 14 - (t - 330) / 30); }
  mgS = null; return null;
}
function mgPieceStep(now, dt) {      // the slab of the M1
  const P = mgM; if (!P) return; const e = now - P.t0, d = mgAhead();
  if (P.state === 'tear') {      // out of the floor and up, turning
    const u = mgU(e, 0, 210); P.x = wx + 30; P.y = gy + 2 - 44 * mgBack2(u); P.rot = u * 2.4; if (e >= 210) { P.state = 'fly'; P.kind = 'throw'; P.t0 = now; P.x0 = P.x; P.y0 = P.y; const f = mgAhead(); P.tx = f ? f.x + 42 : wx + 170; snd('swing', 2); }
  } else if (P.state === 'fly' && P.kind === 'throw') {
    const L = Math.max(1, P.tx - P.x0), u = Math.min(1, e / Math.max(120, L / 0.56)); P.x = P.x0 + L * u; P.y = P.y0 + (gy - 40 - P.y0) * u - Math.sin(u * Math.PI) * 10; P.rot += dt * 16;
    if (!P.hit && d && P.x >= d.x - 14 && mgHit(8, now, { knock: 26 }, P.x)) P.hit = true;
    if (u >= 1) { if (P.loose) { mgDrop(now); return; } P.state = 'hover'; P.t0 = now; P.x0 = P.x; P.y0 = P.y; P.until = now + 1600; }
  } else if (P.state === 'hover') {      // it hangs behind the enemy, waiting
    P.x = P.x0; P.y = P.y0 + Math.sin(e / 130) * 2.5; P.rot += dt * 2.2; if (now > P.until) mgDrop(now);
  } else if (P.state === 'fly' && P.kind === 'pull') {
    const u = mgEase(mgU(e, 40, 360)), hx = wx + 20, hy = gy - 72; P.x = P.x0 + (hx - P.x0) * u; P.y = P.y0 + (gy - 36 - P.y0) * Math.sin(u * Math.PI * 0.8) + (hy - P.y0) * mgIn(u); P.rot -= dt * 18;
    if (!P.hit && d && e > 60 && P.x <= d.x + 14 && mgHit(10, now, { knock: -28, gb: true }, P.x)) P.hit = true;
    if (e >= 380) { P.state = 'held'; P.t0 = now; P.x0 = P.x; P.y0 = P.y; P.until = now + 1600; }
  } else if (P.state === 'held') {
    P.x = wx + 20; P.y = gy - 72 + Math.sin(e / 120) * 2; P.rot += dt * 3; if (now > P.until) mgDrop(now);
  } else if (P.state === 'fly' && P.kind === 'slam') {      // up over him, hang a moment, then straight down
    const f = mgAhead(); if (e < 340 && f) P.tx = f.x;
    if (e < 300) { const u = mgEase(mgU(e, 0, 300)); P.x = P.x0 + (P.tx - P.x0) * u; P.y = P.y0 + (gy - 92 - P.y0) * u; P.rot += dt * 9; P.r = 9 + 5 * u; }
    else if (e < 380) { P.x = P.tx; P.y = gy - 92 + Math.sin(e / 20); P.rot += dt * 24; P.r = 14; }
    else { const u = mgIn(mgU(e, 380, 470)); P.x = P.tx; P.y = gy - 92 + 86 * u; P.rot += dt * 6; if (u >= 1) { const t2 = mgFoe(); if (t2 && Math.abs(t2.x - P.x) <= 24) { if (mgHit(14, now, { gb: true, knock: 14, stun: 0.6 }, P.x)) { t2.air = null; t2.airH = 0; t2.rx = 4; t2.rxAt = now; t2.down = now + RX_DUR[4]; t2.stunUntil = Math.max(t2.stunUntil || 0, now + RX_DUR[4] + 200); } } mgShatter(P.x, gy - 4, 14); gritAt(P.x, 12, 130, 0); shockAt(P.x, 120, 60, 0.7); puff(P.x, 9); snd('land', 2); shakeUntil = now + 260; shakeAmp = 5; mgM = null; } }
  }
}
function mgShieldStep(now, dt) {      // the plate of the counter
  const P = mgSh; if (!P) return; const e = now - P.t0;
  if (P.state === 'up') { P.x = wx + 24; P.h = 4 + 40 * mgEase(mgU(e, 0, 110)); if (e >= 250) { P.state = 'fly'; P.t0 = now; P.x0 = P.x; snd('swing', 3); } }
  else { P.x += 560 * dt; P.rot = (P.rot || 0) + dt * 14; if (!P.hit) { const d = mgFoe(); if (d && P.x >= d.x - 14 && mgHit(10, now, { gb: true, knock: 70, stun: 0.25 }, P.x)) { P.hit = true; mgShatter(P.x, gy - 30, 12); mgSh = null; return; } } if (e > 700) { mgShatter(P.x, gy - 24, 6); mgSh = null; } }
}
function mgTruckStep(now, dt) {      // the truck in the street behind and its roof
  const T = mgTruck; if (!T) return; const t = now - T.t0, R = T.roof;
  if (R && !R.thrown && !R.fall) {
    if (t < 240) { R.x = T.x; R.y = gy - 52; }
    else if (t < 640) { R.x = T.x + (Math.floor(t / 30) % 2 ? 1 : -1) * (t > 420 ? 2 : 1); R.y = gy - 52 - 3 * mgU(t, 420, 640); R.rot = 0.05 * Math.sin(t / 25) * mgU(t, 300, 640); if (Math.random() < 0.35) spark(T.x - 24 + Math.random() * 48, gy - 49, 3, ['#ffffff', '#ffd34d', '#ff9a3a'], false, Math.random() < 0.5 ? 1 : -1); if (!T.tore && t >= 430) { T.tore = 1; snd('twbreak', 3); shakeUntil = now + 220; shakeAmp = 3; } }
    else if (t < 1180) { const u = mgEase(mgU(t, 640, 920)), hx = wx + 8, hy = gy - 80; R.x = T.x + (hx - T.x) * u; R.y = gy - 55 + (hy - (gy - 55)) * u + (t > 920 ? Math.sin(t / 90) * 1.5 : 0); R.rot = -0.18 * u + (t > 920 ? Math.sin(t / 130) * 0.05 : 0); }
    else { R.thrown = true; R.t0 = now; R.x0 = R.x; R.y0 = R.y; const f = mgAhead(); R.tx = f ? f.x : wx + 210; snd('swing', 3); snd('dash', 1); }
  } else if (R && R.thrown) {
    const e = now - R.t0;
    if (!R.done) { const L = R.tx - R.x0, dur = Math.max(130, Math.abs(L) / 0.62), u = Math.min(1.25, e / dur), f = mgFoe(); if (f && Math.abs(f.x - R.tx) < 60 && e < dur * 0.7) R.tx = f.x; R.x = R.x0 + L * u; R.y = R.y0 + (gy - 34 - R.y0) * Math.min(1, u) - Math.sin(Math.min(1, u) * Math.PI) * 6; R.rot += dt * 15;
      if (f && R.x >= f.x - 18 && mgHit(28, now, { gb: true, knock: 120, launch: 30, stun: 0.7 }, R.x)) { R.done = true; R.fall = true; R.thrown = false; R.vx = 40; R.vy = -120; mgShatter(R.x, R.y, 14); snd('concboom'); flash(now, 90, 0.25); shakeUntil = now + 340; shakeAmp = 6; hitStop(90); }
      else if (u >= 1.25) { R.done = true; R.fall = true; R.thrown = false; R.vx = L > 0 ? 160 : -160; R.vy = 0; } }
  }
  if (R && R.fall) { R.vy += 420 * dt; R.x += (R.vx || 0) * dt; R.y += R.vy * dt; R.rot += dt * 6; if (R.y >= gy - 3) { R.y = gy - 3; R.vy *= -0.25; R.vx *= 0.5; if (Math.abs(R.vy) < 25) { mgShatter(R.x, R.y, 10); puff(R.x, 6); snd('land', 1); T.roof = null; } } }
  if (t > 2900) mgTruck = null;
}
// ---------------- the drawing
function mgPoly(pts, col, X, Y, rot) {      // a polygon in whole pixels: pts = [[x, y], ...] around (X, Y), turned by rot
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0), P = pts.map(([x, y]) => [X + x * c - y * s, Y + x * s + y * c]); let lo = 1e9, hi = -1e9; for (const p of P) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  ctx.fillStyle = col; for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) { const xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) xs.push(a[0] + (y + 0.5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) { const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]); if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1); } }
}
const mgScale = (pts, k) => pts.map(([x, y]) => [x * k, y * k]);
function mgMetal(pts, X, Y, rot, k) {      // a slab of steel: a dark edge, the body, the light on one half, a bright line and two rivets
  const P = mgScale(pts, k || 1); mgPoly(mgScale(P, 1.22), MG_C.edge, X, Y, rot); mgPoly(P, MG_C.mid, X, Y, rot);
  mgPoly([P[0], P[1], [P[1][0] * 0.2, P[1][1] * 0.2], [P[0][0] * 0.2, P[0][1] * 0.2]], MG_C.lite, X, Y, rot); mgPoly([P[P.length - 1], P[P.length - 2], [P[P.length - 2][0] * 0.3, P[P.length - 2][1] * 0.3], [P[P.length - 1][0] * 0.3, P[P.length - 1][1] * 0.3]], MG_C.dark, X, Y, rot);
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0); for (const [rx, ry, col] of [[-0.45, -0.1, MG_C.hi], [0.4, 0.15, MG_C.edge], [0.05, -0.45, MG_C.hi], [0.1, 0.3, MG_C.rust]]) { const px = rx * P[1][0] * 1.3, py = ry * Math.abs(P[2][1]) * 1.4; ctx.fillStyle = col; ctx.fillRect(Math.round(X + px * c - py * s), Math.round(Y + px * s + py * c), 1, 1); }
}
const MG_SLAB = [[-9, -4], [2, -6], [9, -2], [7, 4], [-2, 6], [-10, 2]];
function mgArcLine(x0, y0, x1, y1, now, a) {      // a crackling line of the magnetic field between his hand and a piece
  const n = 7; ctx.globalAlpha = a; for (let k = 0; k < 2; k++) { let px = x0, py = y0; ctx.fillStyle = k ? '#ffffff' : '#6fb8ff'; for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : (Math.sin(now / 23 + i * 7.3 + k * 2.1) + Math.sin(now / 41 + i * 3.1)) * (k ? 1.6 : 3.2), qx = x0 + (x1 - x0) * u, qy = y0 + (y1 - y0) * u + j, steps = Math.max(1, Math.round(Math.hypot(qx - px, qy - py))); for (let q = 0; q <= steps; q++) ctx.fillRect(Math.round(px + (qx - px) * q / steps), Math.round(py + (qy - py) * q / steps), 1, 1); px = qx; py = qy; } } ctx.globalAlpha = 1;
}
function mgGlow(X, Y, r, a) { ctx.globalAlpha = a; ctx.fillStyle = '#4a8cff'; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillRect(Math.round(X) - w, Math.round(Y) + y, 2 * w + 1, 1); } ctx.globalAlpha = 1; }
function mgTruckDraw(now, cx) {      // the truck: a box on wheels with a cab, parked in the street behind the fighters
  const T = mgTruck; if (!T) return; const t = now - T.t0, X = Math.round(cx + T.x - wx), B = gy - 7, al = Math.min(1, t / 220) * (t > 2500 ? Math.max(0, 1 - (t - 2500) / 400) : 1);
  const R = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(X + x, B + y, w, h); };
  ctx.globalAlpha = al;
  R('rgba(0,0,0,0.35)', -42, 1, 86, 3);
  R('#14171f', -38, -44, 56, 36); R('#43596a', -36, -42, 52, 32); R('#5c7688', -36, -42, 52, 3); R('#34485a', -36, -14, 52, 4); for (let i = -28; i < 16; i += 9) { R('#34485a', i, -39, 2, 25); R('#6b8798', i + 2, -39, 1, 25); }      // (the cargo box and its ribs)
  R('#14171f', 17, -32, 26, 24); R('#8a4a36', 19, -30, 22, 20); R('#a9634a', 19, -30, 22, 3); R('#14171f', 27, -28, 13, 10); R('#8fb6d8', 28, -27, 11, 8); R('#d8ecff', 29, -26, 3, 2); R('#14171f', 41, -18, 4, 9); R('#ffe9a0', 42, -16, 2, 4); R('#14171f', -40, -10, 85, 4); R('#6d778a', -38, -9, 81, 1);      // (the cab, its window, the headlight, the frame)
  for (const wx0 of [-28, -10, 30]) { for (const [r, c] of [[7, '#0c0e13'], [5, '#262b36'], [2, '#8791a2']]) for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); R(c, wx0 - w, -5 + y, 2 * w + 1, 1); } }
  if (T.roof && !T.roof.thrown && !T.roof.fall && now - T.t0 < 640) { /* (the roof still sits on it: drawn by mgRoofDraw) */ }
  else { R('#14171f', -38, -46, 56, 3); for (let i = -36; i < 16; i += 6) R('#c6cfdd', i, -46 + ((i / 6) & 1), 2, 2); }      // (torn off: the ragged bright edge of the box)
  ctx.globalAlpha = 1;
}
function mgRoofDraw(now, cx) {      // the roof panel: on the truck, then in the air
  const T = mgTruck; if (!T || !T.roof) return; const R = T.roof, t = now - T.t0, X = Math.round(cx + R.x - wx), Y = Math.round(R.y), al = Math.min(1, t / 220);
  if (t > 640 && !R.fall) mgGlow(X, Y, 16, 0.12 + 0.05 * Math.sin(now / 70));
  ctx.globalAlpha = al;
  mgPoly([[-31, -4], [31, -4], [34, 4], [-34, 4]], MG_C.edge, X, Y, R.rot); mgPoly([[-29, -2], [29, -2], [31, 2], [-31, 2]], '#5c7688', X, Y, R.rot); mgPoly([[-29, -2], [29, -2], [29, -1], [-29, -1]], MG_C.hi, X, Y, R.rot);
  for (let i = -24; i <= 24; i += 8) mgPoly([[i, -2], [i + 2, -2], [i + 2, 2], [i, 2]], '#34485a', X, Y, R.rot);
  if (t > 420) for (const s of [-1, 1]) mgPoly([[s * 31, -4], [s * 37, -7 * (s < 0 ? 1 : 0.6)], [s * 34, 1]], MG_C.lite, X, Y, R.rot);      // (its torn corners)
  ctx.globalAlpha = 1;
}
function mgBackDraw(now, cx) {      // customScene, before the enemy is drawn: the truck (and the plate under his feet)
  if (!mgMe()) return; ctx.imageSmoothingEnabled = false; mgTruckDraw(now, cx);
}
function mgFrontDraw(now, cx) {      // customScene, after him: the plate under his feet, the slab, the shield, the roof, the field and the bits
  if (!mgMe()) return; ctx.imageSmoothingEnabled = false; const h = mgHand(), HX = Math.round(cx + h.x - wx), HY = Math.round(h.y);
  if (mgPlate && mgPlate.w > 2) { const P = mgPlate, X = Math.round(cx + P.x - wx), Y = Math.round(P.y), w = P.w / 2; mgGlow(X, Y + 3, Math.round(w * 0.6), 0.2); mgPoly([[-w - 1, -2], [w + 1, -2], [w - 3, 5], [-w + 4, 5]], MG_C.edge, X, Y, 0); mgPoly([[-w, -1], [w, -1], [w - 4, 3], [-w + 5, 3]], MG_C.mid, X, Y, 0); ctx.fillStyle = MG_C.hi; ctx.fillRect(X - Math.round(w), Y - 1, Math.round(w * 2), 1); ctx.fillStyle = MG_C.rust; ctx.fillRect(X - 6, Y + 1, 3, 1); ctx.fillStyle = MG_C.edge; ctx.fillRect(X + 4, Y + 1, 2, 1); }
  if (mgM) { const P = mgM, X = Math.round(cx + P.x - wx), Y = Math.round(P.y); mgGlow(X, Y, Math.round((P.r || 9) + 4), 0.18 + 0.07 * Math.sin(now / 60)); if (P.state !== 'fly' || P.kind !== 'throw') mgArcLine(HX, HY, X, Y, now, P.state === 'hover' ? 0.45 : 0.85); mgMetal(MG_SLAB, X, Y, P.rot, (P.r || 9) / 9);
    if (P.state === 'fly') { ctx.globalAlpha = 0.45; ctx.fillStyle = '#c6cfdd'; const dir = P.kind === 'pull' ? 1 : -1; if (P.kind !== 'slam') for (let i = 0; i < 4; i++) ctx.fillRect(X + dir * (13 + i * 5), Y - 4 + i * 3, 6, 1); else if (now - P.t0 > 380) for (let i = -2; i < 3; i++) ctx.fillRect(X + i * 5, Y - 26 - (i & 1) * 4, 1, 12); ctx.globalAlpha = 1; } }
  if (mgSh) { const P = mgSh, X = Math.round(cx + P.x - wx); if (P.state === 'up') { const h2 = Math.round(P.h); mgGlow(X, gy - h2 / 2, Math.round(h2 / 3), 0.18); mgPoly([[-5, 0], [-6, -h2], [-1, -h2 - 4], [6, -h2 + 2], [5, 0]], MG_C.edge, X, gy + 2, 0); mgPoly([[-3, -1], [-4, -h2 + 2], [-1, -h2 - 1], [4, -h2 + 3], [3, -1]], MG_C.mid, X, gy + 2, 0); ctx.fillStyle = MG_C.hi; ctx.fillRect(X - 3, gy - h2 + 4, 1, Math.max(0, h2 - 6)); for (let i = 8; i < h2; i += 11) { ctx.fillStyle = MG_C.edge; ctx.fillRect(X + 1, gy - i, 2, 1); ctx.fillStyle = MG_C.rust; ctx.fillRect(X - 1, gy - i + 4, 2, 1); } mgArcLine(HX, HY, X, gy - h2 * 0.6, now, 0.8); } else { mgGlow(X, gy - 30, 12, 0.18); mgMetal([[-5, -18], [6, -15], [5, 18], [-6, 14]], X, gy - 30, P.rot || 0, 1); } }
  mgRoofDraw(now, cx); if (mgTruck && mgTruck.roof && !mgTruck.roof.thrown && !mgTruck.roof.fall && now - mgTruck.t0 > 120) { const R = mgTruck.roof; mgArcLine(HX, HY, Math.round(cx + R.x - wx), Math.round(R.y), now, 0.7); }
  for (const b of mgBits) mgPoly([[-b.r, -b.r * 0.6], [b.r, -b.r * 0.2], [b.r * 0.3, b.r * 0.8], [-b.r * 0.7, b.r * 0.4]], b.r > 3.5 ? MG_C.lite : MG_C.mid, Math.round(cx + b.x - wx), Math.round(b.y), b.rot);
}
function mgLabel() { return mgM && mgM.state === 'held' ? 'SLAM' : mgM && (mgM.state === 'hover' || (mgM.state === 'fly' && mgM.kind === 'throw')) ? 'PULL' : 'THROW'; }
function mgUIUpdate() { const el = $('lapl'), want = 'TRUCK<br>ROOF'; if (el && el.innerHTML !== want) { el.innerHTML = want; $('lap').setAttribute('aria-label', 'Truck roof: tear the roof off a truck and throw it'); } $('lap').classList.remove('red', 'fl', 'lk'); }
