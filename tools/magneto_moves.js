// ================================================================ v1.323 MAGNETO'S MOVES: his DASH, his M1, his special and his counter (this file is spliced into the page right after Magneto's own module)
// The user: "add to magneto his dash which is him picking up metal from the floor and lifting himself up and then he slides forward, add his M1 which will be him pulling off a piece of the ground which is metal and attack the enemy with that the first M1 just throws it at the enemy, the second one brings it back behind the enemy and then the third slams it down on the enemy, add to him a special which when activated will make magneto throw metal at the enemy so what he does is he peels off a roof of a truck in the background and throws it at the enemy, also ... add to magneto if he walks backwards while the enemy is attacking him with any move then he will grab a piece of metal quickly and block it throwing it back at the enemy".
// His pictures are the ones he already has (CU_GAME[9]: the raised hand of BLOCK, the crouch, the arms-out flight of his jump); everything that moves and is metal is drawn here, in pixels (mgPoly), so that the metal is what you watch.
//   DASH (the DASH button, holding back slides back): he reaches down, a plate tears out of the floor under his feet, lifts him and carries him (130 px, never into the enemy), then drops and breaks. A blow that comes while he is rising is a miss.
//   M1, the ATTACK button (THROW, PULL, SLAM; each press is one, a press during a move is kept; the piece stays in the air for 1.6 s between two): THROW tears a slab out of the floor and throws it (8, it stops behind the enemy and hangs there), PULL drags it back through the enemy from behind (10, it pulls him towards you, nothing blocks it) and holds it over your hand, SLAM flings it over the enemy and drives it down (14, he is put on the floor; nothing blocks it) and it shatters.
//   TRUCK ROOF (the BLUE button, every 7 s): a truck stands in the street behind you, its roof rips off with sparks, floats over him and is thrown: 28, a huge knock-back, nothing blocks it.
//   COUNTER (automatic): walk BACK while a blow is coming and he wrenches a plate out of the floor, takes the blow on it and throws it back (10). Once a second.
let mgRod = null, mgDrops = [], mgStormP = null, mgSeenHurt = -1, mgS = null, mgM = null, mgBits = [], mgTruck = null, mgQ = 0, mgPlate = null, mgSh = null, mgWait = { dash: 0, roof: 0, counter: 0 };
const MG_C = { edge: '#14171f', dark: '#3a4150', mid: '#6d778a', lite: '#aab4c6', hi: '#eef3fb', rust: '#7a4a34' };
const mgBusy = () => !!mgS && mgS.vs === vs;
const mgFoe = () => { const d = dummy; return d && vs && vs.ph === 'fight' && d.ko < 0 && !d.cap ? d : null; };
const mgAhead = () => { const d = mgFoe(); return d && d.x - wx > -4 ? d : null; };
const mgHand = () => ({ x: wx + 24, y: gy - 46 - (gojoLift || 0) });
const mgEase = u => 1 - (1 - u) * (1 - u), mgIn = u => u * u, mgBack2 = u => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }, mgU = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function mgReset() { mgUnstrap(); if (mgS && (mgS.kind === 'grab' || mgS.kind === 'ult' || mgS.kind === 'fat')) mgRelease();  mgS = null; mgM = null; mgBits.length = 0; mgTruck = null; mgPlate = null; mgSh = null; mgQ = 0; mgStormP = null; mgRod = null; mgDrops.length = 0; mgWait = { dash: 0, roof: 0, counter: 0, storm: 0, pull: 0, grab: 0, strap: 0 }; }
function mgCancel(now) {      // a blow landed on him: he loses hold of the metal (what flies flies on, what hangs in the air falls)
  if (mgFatOn()) return;      // (nothing stops a finisher)
  if (mgTie && !mgTie.on) mgUnstrap();      // (hit before the straps closed: they never do; closed, they are in the floor and hold)
  if (mgS && (mgS.kind === 'grab' || mgS.kind === 'ult')) { mgRelease(); mgRod = null; }
  if (mgM && mgM.state !== 'fly') mgDrop(now); if (mgM && mgM.state === 'fly') mgM.loose = true;
  if (mgStormP) { for (const q of mgStormP) if (q.state !== 'done') { q.state = 'fall'; q.vx = (Math.random() - 0.5) * 40; q.vy = 0; } }
  if (mgS && mgS.kind === 'pull' && mgS.caught && !mgS.thrown) { const d = dummy; if (d && d.air && d.air.hover) { d.air = null; d.airH = 0; d.heHeld = 0; } }
  if (mgPlate) { mgShatter(mgPlate.x, mgPlate.y, 7); mgPlate = null; } if (mgSh && mgSh.state !== 'fly') { mgShatter(mgSh.x, mgSh.y, 7); mgSh = null; }
  if (mgTruck && mgTruck.roof && !mgTruck.roof.thrown) { mgTruck.roof.fall = true; mgTruck.roof.vx = 0; mgTruck.roof.vy = 0; }
  mgS = null; mgQ = 0;
}
// ---------------- the buttons
function mgTick(g, now, ctl, atk, dsh, lpr) {      // customScene: what was pressed this frame (ctl = he may act; a move going on makes it false, but ATTACK is kept)
  if (atk) { if (mgBusy()) mgQ = now + 500; else if (ctl) mgM1(now); else mgQ = now + 300; }
  if (mgQ > now && !mgBusy() && ctl && stance === 'stand' && !(mgM && mgM.state === 'fly')) { mgQ = 0; mgM1(now); }
  if (dsh && ctl && !mgBusy() && stance === 'stand' && cuJumpAt < 0 && blkAt < 0) mgDash(now);
  if (lpr && ctl && !mgBusy() && blkAt < 0) { const can = id => owns(id) || (lockPop(now), false); if (cuJumpAt >= 0) { if (can('mg_pull')) mgPullTry(now); } else if (stance === 'crouch') { if (can('mg_storm')) mgStormTry(now); } else if (stance === 'stand') { if (mgFwd()) { if (can('mg_grab')) mgGrabTry(now); } else if (can('mg_roof')) mgRoofTry(now); } }      // (v1.325 BLUE: in the air the METAL PULL, crouched the METAL STORM, standing the TRUCK ROOF; v1.326 walking forward the METAL GRAB)
  if (domReq && ctl && !mgBusy() && blkAt < 0 && stance === 'stand' && cuJumpAt < 0) mgUltTry(now);
}
function mgM1(now) {      // the next of the three blows of his M1
  if ((stance === 'crouch' || stance === 'down') && cuJumpAt < 0 && blkAt < 0) { if (owns('mg_strap')) mgStrapTry(now); else lockPop(now); return; }      // (v1.328 crouched, ATTACK is the METAL STRAP)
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
function mgCounter(now) {      // (v1.329 bought in the shop: see mgGuardHit)
  if (!owns('mg_counter')) return;      // the plate comes out of the floor between him and the blow, takes it, and is thrown back
  mgWait.counter = now + 1100; mgS = { kind: 'counter', t0: now, vs, lift: 0 }; mgSh = { state: 'up', t0: now, x: wx + 24, y: gy, h: 4, hit: false };
  shakeUntil = now + 120; shakeAmp = 2; snd('block'); snd('twbreak', 1); gritAt(wx + 24, 8, 90, 0); puff(wx + 24, 5); spark(wx + 27, gy - 32, 14, ['#ffffff', '#9fd8ff', '#c6cfdd'], true, 1); say('METAL!', wx + 20, '#9fd8ff', 8, now); mgFx = { at: now };
}
function mgGuardHit(now) {      // does the metal take this blow? (the counter for the half second it lasts, and the walk back that starts one)
  if (mgBusy() && mgS.kind === 'counter' && now - mgS.t0 < 520) { spark(wx + 27, gy - 32, 6, ['#ffffff', '#9fd8ff'], false, 1); snd('block'); return true; }
  if (owns('mg_counter') && mgWalkBack(now)) { mgCounter(now); return true; }
  return false;
}
const mgDodge = now => mgBusy() && mgS.kind === 'dash' && now - mgS.t0 < 420;      // (rising on his plate: the blow goes under him)
function mgStormTry(now) {      // v1.325 crouch + BLUE: he lifts the ground, pulls every bit of metal out of it and throws them all at the enemy
  if (now < mgWait.storm) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mgWait.storm = now + 8000; mgS = { kind: 'storm', t0: now, vs, lift: 0, next: 0 }; stance = 'stand'; stickCr = false;
  const N = 12, P = []; for (let i = 0; i < N; i++) { const big = i === N - 1, x = wx - 52 + i * 11 + (Math.random() - 0.5) * 8; P.push({ state: 'ground', i, big, x0: x, x, y: gy + 4, rot: Math.random() * 6, kind: big ? 3 : i % 3, at: 90 + i * 38, hx: wx - 30 + (i % 6) * 12 + (Math.random() - 0.5) * 6, hy: gy - 92 - (i >= 6 ? 12 : 0) + (Math.random() - 0.5) * 6 }); } mgStormP = P;
  snd('twbreak', 3); shakeUntil = now + 380; shakeAmp = 3; gritAt(wx, 14, 130, 0); shockAt(wx, 90, 40, 0.6); say('METAL STORM!', wx + 6, '#9fd8ff', 8, now);
}
function mgPullTry(now) {      // v1.325 jump + BLUE: he takes hold of the metal on the enemy's clothes (zips, buttons, buckles), drags him in and throws him back
  if (now < mgWait.pull) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mgUnstrap(); mgWait.pull = now + 5000; mgS = { kind: 'pull', t0: now, vs, lift: 0, caught: false, thrown: false }; snd('dash', 1);
}
function mgStormStep(now, dt) {      // the metal of the storm: out of the floor, up over him, then one after the other at the enemy
  const P = mgStormP; if (!P) return; let live = false;
  for (const q of P) {
    if (q.state === 'done') continue; live = true; const t = now - (mgStormP.t0 || (mgStormP.t0 = now));
    if (q.state === 'ground') { if (t >= q.at) { q.state = 'rise'; q.t1 = now; puff(q.x0, 3); gritAt(q.x0, 6, 90, 0); } }
    else if (q.state === 'rise') { const u = mgEase(Math.min(1, (now - q.t1) / 420)); q.x = q.x0 + (q.hx - q.x0) * u; q.y = gy + 4 + (q.hy - gy - 4) * u; q.rot += dt * 5; if (now - q.t1 >= 420) q.state = 'hover'; }
    else if (q.state === 'hover') { q.x = q.hx + Math.cos(now / 190 + q.i) * 3; q.y = q.hy + Math.sin(now / 150 + q.i * 1.7) * 3; q.rot += dt * 3; if (t >= 900 + q.i * 70) { q.state = 'fly'; q.t1 = now; const d = mgAhead(); q.tx = d ? d.x + (Math.random() - 0.5) * 12 : wx + 190; q.ty = gy - 26 - Math.random() * 26; const L = Math.hypot(q.tx - q.x, q.ty - q.y) || 1; q.vx = (q.tx - q.x) / L * 620; q.vy = (q.ty - q.y) / L * 620; snd('swing', q.i % 3); } }
    else if (q.state === 'fly') { q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 18; const d = mgFoe();
      if (d && Math.abs(q.x - d.x) <= 14) { if (q.big) { if (mgHit(10, now, { gb: true, knock: 90, launch: 20, stun: 0.5 }, q.x)) { flash(now, 90, 0.2); shakeUntil = now + 260; shakeAmp = 5; hitStop(70); } } else mgHit(3, now, { knock: 8 }, q.x); mgShatter(q.x, q.y, q.big ? 10 : 3); q.state = 'done'; }
      else if (q.y >= gy - 3 || Math.abs(q.x - wx) > 320) { mgShatter(q.x, gy - 4, 4); q.state = 'done'; } }
    else if (q.state === 'fall') { q.vy = (q.vy || 0) + 420 * dt; q.x += (q.vx || 0) * dt; q.y += q.vy * dt; q.rot += dt * 8; if (q.y >= gy - 3) { mgShatter(q.x, gy - 4, 2); q.state = 'done'; } }
  }
  if (!live) mgStormP = null;
}
function mgStormDraw(now, cx, P = mgStormP, h = mgHand(), mid = cx) {      // the earth that lifts and the pieces: pipes, plates, bolts and a girder, lit blue while he holds them
  if (!P) return; const t = now - (P.t0 || now);
  if (t < 700) { const u = mgEase(Math.min(1, t / 400)), dn = t > 420 ? Math.min(1, (t - 420) / 280) : 0; ctx.globalAlpha = 1 - dn; for (let i = 0; i < 9; i++) { const x = Math.round(mid - 52 + i * 13), y = gy + 3 - Math.round(u * (7 + (i * 5) % 9)) + Math.round(dn * 9); mgPoly([[-6, 0], [-4, -4 - (i % 3)], [5, -3], [7, 0]], '#4a3b30', x, y, (i % 2 ? 0.12 : -0.1) * u); mgPoly([[-4, -2], [-2, -3], [3, -2], [4, -1]], '#7a6450', x, y, 0); } ctx.globalAlpha = 1; }
  const HX = Math.round(cx + h.x - wx), HY = Math.round(h.y);
  for (const q of P) {
    if (q.state === 'done' || q.state === 'ground') continue; const X = Math.round(cx + q.x - wx), Y = Math.round(q.y);
    if (q.state !== 'fall') mgGlow(X, Y, q.big ? 10 : 6, 0.2);
    if (q.state === 'hover' && q.i % 3 === 0) mgArcLine(HX, HY, X, Y, now, 0.45);
    if (q.kind === 0) mgMetal([[-8, -2], [8, -2], [8, 2], [-8, 2]], X, Y, q.rot, 1);
    else if (q.kind === 1) mgMetal([[-5, -4], [5, -4], [5, 4], [-5, 4]], X, Y, q.rot, 1);
    else if (q.kind === 2) mgMetal([[-4, 0], [-2, -4], [2, -4], [4, 0], [2, 4], [-2, 4]], X, Y, q.rot, 0.9);
    else mgMetal([[-14, -5], [14, -5], [14, -2], [4, -2], [4, 2], [14, 2], [14, 5], [-14, 5], [-14, 2], [-4, 2], [-4, -2], [-14, -2]], X, Y, q.rot, 1);
  }
}
function mgPullStep(now, dt, t) {      // the enemy in the grip of the metal on his clothes
  const S = mgS, d = dummy;
  if (cuJumpAt >= 0) cuJumpAt += dt * 1000;      // (he hangs in the air while he holds him)
  if (!S.tried && t >= 130) { S.tried = true; const f = mgFoe(); if (f && f.x - wx > -4 && f.x - wx <= 250 && !(f.vform && f.vform !== 'verity') && now >= (f.down || 0) && now >= (f.dodgeUntil || 0)) { S.caught = true; S.from = f.x; f.fa = null; f.vact = null; f.cact = null; f.held = null; f.sx = null; f.mv = null; f.ai = 'rest'; f.aiAt = now; f.restFor = 1200; f.stunUntil = now + 1200; f.heHeld = now + 900; snd('smack', 1); say('PULLED!', f.x, '#9fd8ff', 8, now); } else say('MISS', wx + 30, '#9a9aa8', 8, now); }
  if (S.caught && !S.thrown && d) {
    const u = mgEase(Math.max(0, Math.min(1, (t - 150) / 300))), hL = Math.max(0, (gojoLift || 0) - 6), shake = t > 470 ? (Math.floor(t / 35) % 2 ? 2 : -2) : 0;
    d.x = S.from + (wx + 26 - S.from) * u + shake; d.vx = 0; const hh = hL * u + Math.sin(u * Math.PI) * 6; if (!d.air || !d.air.hover) d.air = { at: now, h0: hh, v0: 0, g: 0, kind: 'up', T: 1e9, hover: true }; d.air.h0 = hh; d.airH = hh; d.stunUntil = now + 300;
    if (t >= 650) { S.thrown = true; d.air = null; d.airH = 0; d.heHeld = 0; const hit = cuHit(18, now, { gb: true, knock: 0, sy: 34 }, wx, 80, -80);
      if (hit || d.ko < 0) { d.vx = 1500; d.air = airMake(now, hh, Math.sqrt(2 * AIR_G * 34), AIR_G, 'up'); d.rx = AIR_RX; d.rxAt = now; d.stunUntil = now + 900; }
      shakeUntil = now + 250; shakeAmp = 4; hitStop(70); snd('concboom'); snd('swing', 3); puff(d.x, 8); spark(d.x, gy - 30, 16, ['#ffffff', '#9fd8ff', '#c6cfdd'], true, 1); say('THROWN!', d.x, '#9fd8ff', 9, now); }
  }
}
function mgPullDraw(now, cx) {      // the field from his hand to the metal on the enemy: a crackling line and bright points tugging on his clothes
  const S = mgS; if (!S || S.kind !== 'pull') return; const t = now - S.t0, d = dummy; if (!d || !S.caught || S.thrown || t < 130) return;
  const h = mgHand(), HX = Math.round(cx + h.x - wx), HY = Math.round(h.y), EX = Math.round(cx + d.x - wx), EY = gy - 34 - Math.round(d.airH || 0);
  mgArcLine(HX, HY, EX - 4, EY, now, 0.9);
  for (let i = 0; i < 5; i++) { const px = EX - 6 + (i * 5) % 13, py = EY - 16 + i * 8, pull = 3 + (Math.floor(now / 60 + i) % 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, 2, 2); ctx.fillStyle = '#6fb8ff'; ctx.fillRect(px - pull, py, pull, 1); }
}
// ---------------- hits and pieces
function mgHit(dmg, now, o, x) {      // a piece of metal at world x hits the enemy when it is next to him
  const d = mgFoe(); if (!d || Math.abs(d.x - x) > 20) return false;
  const hit = cuHit(dmg, now, o, x, 24, -24); if (hit) { spark(d.x, gy - 34, 14, ['#ffffff', '#c6cfdd', '#9fd8ff'], true, 1); snd('smack', 3); hitStop(50); shakeUntil = now + 160; shakeAmp = 3; }
  return true;
}
function mgShatter(x, y, n) { for (let i = 0; i < n; i++) mgBits.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 140, vy: -30 - Math.random() * 110, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18, born: performance.now(), r: 2 + Math.random() * 3 }); if (mgBits.length > 60) mgBits.splice(0, mgBits.length - 60); }
function mgBitsStep(dt) { if (!mgBits.length) return; const pn = performance.now(); for (const b of mgBits) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; if (b.y > gy + 1) { b.y = gy + 1; b.vy *= -0.3; b.vx *= 0.6; b.vr *= 0.5; } } mgBits = mgBits.filter(b => pn - b.born < 900); }
function mgBitsDraw(cx) { for (const b of mgBits) mgPoly([[-b.r, -b.r * 0.6], [b.r, -b.r * 0.2], [b.r * 0.3, b.r * 0.8], [-b.r * 0.7, b.r * 0.4]], b.r > 3.5 ? MG_C.lite : MG_C.mid, Math.round(cx + b.x - wx), Math.round(b.y), b.rot); }
function mgDrop(now) { if (!mgM) return; mgShatter(mgM.x, mgM.y, 6); mgM = null; }
function mgStep(g, now, dt) {      // customScene (the `sp` of the picture): the metal moves, and his picture while a move goes on (null = his own)
  dt = Math.min(0.05, dt || 0.016);
  mgBitsStep(dt);
  if (hurtAt >= 0 && hurtAt !== mgSeenHurt) { mgSeenHurt = hurtAt; mgCancel(now); }      // (a blow landed: he has no hurt pictures, so hurtAt tells it)
  mgPieceStep(now, dt); mgShieldStep(now, dt); mgTruckStep(now, dt); mgStormStep(now, dt); mgTieStep(now);
  const S = mgS; if (!S) return null; if (S.kind === 'fat') { if (S.vs !== vs || vs.ph !== 'fight' || !dummy || dummy.ko >= 0) { mgRelease(); mgS = null; return null; } return mgFatStep(g, now, S); }
  if (S.vs !== vs || vs.ph !== 'fight') { mgCancel(now); return null; }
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
  if (S.kind === 'storm') {
    if (t >= 1900) { mgS = null; return null; }
    if (t < 300) return F(g.ci, (t / 60) % g.ci.length);      // (crouched, his hands on the ground)
    if (t < 560) return F(g.cr, g.cr.length - 1 - (t - 300) / 17);      // (he rises and the ground rises with him)
    if (t < 900) { S.lift = Math.round(5 * mgEase(mgU(t, 560, 800))); return F(g.jump, 6 + (t / 80) % 3); }
    S.lift = Math.round(5 * (1 - mgU(t, 1600, 1900))); return t < 1700 ? F(g.bl, 14 - (Math.floor(t / 70) % 2) * 3) : F(g.bl, 14 - (t - 1700) / 15);      // (a push for every piece)
  }
  if (S.kind === 'pull') {
    if (t >= 900) { mgS = null; return null; }
    mgPullStep(now, dt, t); return t < 150 ? F(g.jump, 4 + t / 40) : t < 650 ? F(g.bl, 14 - (t > 470 ? Math.floor(t / 60) % 2 : 0) * 2) : F(g.bl, 14 - (t - 650) / 18);
  }
  if (S.kind === 'strap') { if (t >= TIE_ON + 40) { mgS = null; return null; } return F(g.ci, t / 60); }
  if (S.kind === 'grab') return mgGrabStep(g, now, t);
  if (S.kind === 'ult') return mgUltStep(g, now, dt, t);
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
function mgShieldDraw(now, cx, SH, h = mgHand()) {      // the counter's plate: up out of the floor, then thrown
  { const HX = Math.round(cx + h.x - wx), HY = Math.round(h.y), P = SH, X = Math.round(cx + P.x - wx); if (P.state === 'up') { const h2 = Math.round(P.h); mgGlow(X, gy - h2 / 2, Math.round(h2 / 3), 0.18); mgPoly([[-5, 0], [-6, -h2], [-1, -h2 - 4], [6, -h2 + 2], [5, 0]], MG_C.edge, X, gy + 2, 0); mgPoly([[-3, -1], [-4, -h2 + 2], [-1, -h2 - 1], [4, -h2 + 3], [3, -1]], MG_C.mid, X, gy + 2, 0); ctx.fillStyle = MG_C.hi; ctx.fillRect(X - 3, gy - h2 + 4, 1, Math.max(0, h2 - 6)); for (let i = 8; i < h2; i += 11) { ctx.fillStyle = MG_C.edge; ctx.fillRect(X + 1, gy - i, 2, 1); ctx.fillStyle = MG_C.rust; ctx.fillRect(X - 1, gy - i + 4, 2, 1); } mgArcLine(HX, HY, X, gy - h2 * 0.6, now, 0.8); } else { mgGlow(X, gy - 30, 12, 0.18); mgMetal([[-5, -18], [6, -15], [5, 18], [-6, 14]], X, gy - 30, P.rot || 0, 1); } }
}
function mgLean(now, cx, u) {      // your Magneto has no hurt pictures: he leans back when hit, lies flat when knocked down or pinned, and topples when beaten
  let a = 0; if (vs.ph === 'ko' && vs.who === 'enemy') a = -1.45 * Math.min(1, (now - vs.koAt) / 520) ** 2; else if (hurtK === 4 && hurtAt >= 0 && now - hurtAt < 700 && (now < pStun || u >= 0)) a = -1.45; else if (u >= 0) a = -0.3 * Math.sin(Math.PI * u);
  if (a) { ctx.translate(cx, gy - 3); ctx.rotate(a); ctx.translate(-cx, 3 - gy); }
}
function mgBackDraw(now, cx) {      // customScene, before the enemy is drawn: the truck (and the plate under his feet)
  if (!mgMe()) return; ctx.imageSmoothingEnabled = false; mgTruckDraw(now, cx);
}
function mgFrontDraw(now, cx) {      // customScene, after him: the plate under his feet, the slab, the shield, the roof, the field and the bits
  if (!mgMe()) return; ctx.imageSmoothingEnabled = false; const h = mgHand(), HX = Math.round(cx + h.x - wx), HY = Math.round(h.y);
  if (mgPlate && mgPlate.w > 2) { const P = mgPlate, X = Math.round(cx + P.x - wx), Y = Math.round(P.y), w = P.w / 2; mgGlow(X, Y + 3, Math.round(w * 0.6), 0.2); mgPoly([[-w - 1, -2], [w + 1, -2], [w - 3, 5], [-w + 4, 5]], MG_C.edge, X, Y, 0); mgPoly([[-w, -1], [w, -1], [w - 4, 3], [-w + 5, 3]], MG_C.mid, X, Y, 0); ctx.fillStyle = MG_C.hi; ctx.fillRect(X - Math.round(w), Y - 1, Math.round(w * 2), 1); ctx.fillStyle = MG_C.rust; ctx.fillRect(X - 6, Y + 1, 3, 1); ctx.fillStyle = MG_C.edge; ctx.fillRect(X + 4, Y + 1, 2, 1); }
  if (mgM) { const P = mgM, X = Math.round(cx + P.x - wx), Y = Math.round(P.y); mgGlow(X, Y, Math.round((P.r || 9) + 4), 0.18 + 0.07 * Math.sin(now / 60)); if (P.state !== 'fly' || P.kind !== 'throw') mgArcLine(HX, HY, X, Y, now, P.state === 'hover' ? 0.45 : 0.85); mgMetal(MG_SLAB, X, Y, P.rot, (P.r || 9) / 9);
    if (P.state === 'fly') { ctx.globalAlpha = 0.45; ctx.fillStyle = '#c6cfdd'; const dir = P.kind === 'pull' ? 1 : -1; if (P.kind !== 'slam') for (let i = 0; i < 4; i++) ctx.fillRect(X + dir * (13 + i * 5), Y - 4 + i * 3, 6, 1); else if (now - P.t0 > 380) for (let i = -2; i < 3; i++) ctx.fillRect(X + i * 5, Y - 26 - (i & 1) * 4, 1, 12); ctx.globalAlpha = 1; } }
  if (mgSh) mgShieldDraw(now, cx, mgSh);
  mgStormDraw(now, cx); mgPullDraw(now, cx); mgGripDraw(now, cx); mgRodDraw(now, cx); mgTieDraw(now, cx);
  if (mgFatOn()) mgFatFront(now, cx);
  mgRoofDraw(now, cx); if (mgTruck && mgTruck.roof && !mgTruck.roof.thrown && !mgTruck.roof.fall && now - mgTruck.t0 > 120) { const R = mgTruck.roof; mgArcLine(HX, HY, Math.round(cx + R.x - wx), Math.round(R.y), now, 0.7); }
  mgBitsDraw(cx);
}
function mgLabel() { return stance === 'crouch' || stance === 'down' ? 'STRAP' : mgM && mgM.state === 'held' ? 'SLAM' : mgM && (mgM.state === 'hover' || (mgM.state === 'fly' && mgM.kind === 'throw')) ? 'PULL' : 'THROW'; }
function mgUIUpdate() {      // the BLUE button says what it does from here; the DOMAIN button is his ULTIMATE
  const air = cuJumpAt >= 0, low = stance === 'crouch' || stance === 'down', fwd = !air && !low && mgFwd(), el = $('lapl'), want = air ? 'METAL<br>PULL' : low ? 'METAL<br>STORM' : fwd ? 'METAL<br>GRAB' : 'TRUCK<br>ROOF';
  if (el && el.innerHTML !== want) { el.innerHTML = want; $('lap').setAttribute('aria-label', air ? 'Metal pull: grab the enemy by the metal on their clothes and throw them back' : low ? 'Metal storm: lift the ground and throw all its metal' : fwd ? 'Metal grab: wrap the enemy in metal, drag them in and throw them back' : 'Truck roof: tear the roof off a truck and throw it'); } $('lap').classList.remove('red', 'fl', 'lk');
  const b = $('dom'), l = $('doml'), p = b.querySelector('path'), now = pnow(), on = mgUltOn(), cd = on ? 0 : Math.max(0, (domReadyAt - now) / DOM_CD), aria = 'Ultimate: Magneto seizes the enemy with metal, throws them about, rips a water pipe out of the ground, sharpens it and hurls it at them';
  if (l.innerHTML !== 'ULTI<br>MATE') l.innerHTML = 'ULTI<br>MATE'; if (p.getAttribute('d') !== MG_ULD) p.setAttribute('d', MG_ULD); if (b.getAttribute('aria-label') !== aria) b.setAttribute('aria-label', aria);
  if (!b.classList.contains('su')) b.classList.add('su'); b.style.setProperty('--cd', Math.round(cd * 100) + '%'); b.classList.toggle('on', on); b.classList.toggle('cd', !on && cd > 0);
}
// ---------------- v1.326 METAL GRAB (BLUE while walking forward) and the ULTIMATE (the DOMAIN button)
// The user: "when he walks forward and uses special then he'll grab the enemy using his metal manipulation and then pull him forward and throw him back, add to him a ultimate that ... will make him grab the enemy using metal manipulation as he toys with the enemy around throwing him back front side up down ... throws the enemy up in the air as he pulls a rod out of the ground which was a water pipe and he sharpens the rod cutting pieces off of it as he throws it up but the enemy manages to dodge just barely".
const MG_ULD = 'M1 0h2v2H1zM5 0h2v2H5zM1 3h2v2H1zM5 3h2v2H5zM1 5h6v2H1zM2 7h4v1H2z';      // (the icon: a horseshoe magnet)
const mgFwd = () => (keyR || padR) && !(keyL || padL);
function mgUltOn() { return !!mgS && mgS.kind === 'ult' && mgS.vs === vs; }
const mgCanSeize = (f, now) => !!f && f.x - wx > -4 && f.x - wx <= 250 && !(f.vform && f.vform !== 'verity') && now >= (f.down || 0) && now >= (f.dodgeUntil || 0) && !(f.cact && f.cact.flat);
function mgSeize(f, now) { mgUnstrap(); f.fa = null; f.vact = null; f.cact = null; f.held = null; f.cheld = null; f.sx = null; f.mv = null; f.pull = null; f.ai = 'rest'; f.aiAt = now; f.restFor = 900; f.gceUntil = 0; f.ce = false; f.ceA = 0; }      // (their flames go out: they would not turn with them)
function mgPin(d, now, x, h, spin, zm) {      // the enemy is where the metal has him (world x, height), turned and near or far
  d.x = x; d.vx = 0; d.stunUntil = now + 400; d.heHeld = now + 400; d.ai = 'rest'; d.aiAt = now; d.spin = spin; d.zm = zm;
  if (h > 0.5) { if (!d.air || !d.air.hover) d.air = { at: now, h0: h, v0: 0, g: 0, kind: 'up', T: 1e9, hover: true }; d.air.h0 = h; d.airH = h; } else { d.air = null; d.airH = 0; }
}
function mgRelease() { const d = dummy; if (!d) return; d.flFrozen = false; d.tip = 0; d.spin = 0; d.zm = 0; d.heHeld = 0; if (d.air && d.air.hover) { d.air = null; d.airH = 0; } }
function mgGrabTry(now) {
  if (now < mgWait.grab) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mgWait.grab = now + 5000; mgS = { kind: 'grab', t0: now, vs, lift: 0, caught: false, thrown: false }; snd('dash', 1); gritAt(wx + 20, 8, 70, 0);
}
function mgGrabStep(g, now, t) {      // strips of metal out of the floor wrap him, drag him in across the ground, and fling him back
  const S = mgS, d = dummy, F = (a, i) => a[Math.max(0, Math.min(a.length - 1, Math.floor(i)))];
  if (!S.tried && t >= 180) { S.tried = true; const f = mgFoe(); if (mgCanSeize(f, now)) { S.caught = true; S.from = f.x; mgSeize(f, now); snd('block'); puff(f.x, 5); say('GRABBED!', f.x, '#9fd8ff', 8, now); } else say('MISS', wx + 30, '#9a9aa8', 8, now); }
  if (S.caught && !S.thrown && d && d.ko < 0) {
    const u = mgEase(mgU(t, 220, 560)), h = 18 * mgEase(mgU(t, 540, 720));
    mgPin(d, now, S.from + (wx + 28 - S.from) * u + (t > 640 ? (Math.floor(t / 35) % 2 ? 2 : -2) : 0), h, 0, 0);
    if (t > 240 && t < 560 && Math.random() < 0.6) { gritAt(d.x, 2, 40, 0); spark(d.x, gy - 2, 2, ['#ffffff', '#9fd8ff'], false, 1); }      // (their heels drag on the ground)
    if (t >= 780) { S.thrown = true; mgRelease(); cuHit(18, now, { gb: true, knock: 0, sy: 34 }, wx, 90, -80); if (d.ko < 0) { d.vx = 1500; d.air = airMake(now, h, Math.sqrt(2 * AIR_G * 34), AIR_G, 'up'); d.rx = AIR_RX; d.rxAt = now; d.stunUntil = now + 900; }
      shakeUntil = now + 250; shakeAmp = 4; hitStop(70); snd('concboom'); snd('swing', 3); puff(d.x, 8); say('THROWN!', d.x, '#9fd8ff', 9, now); }
  }
  if (t >= 1150) { mgS = null; return null; }
  return t < 200 ? F(g.bl, t / 14) : t < 600 ? F(g.bl, 14 - (Math.floor(t / 60) % 2)) : t < 780 ? F(g.bl, 8) : t < 950 ? F(g.jump, 7 + (t - 780) / 60) : F(g.bl, 14 - (t - 950) / 15);
}
function mgUltTry(now) {
  if (now < domReadyAt) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  const f = mgFoe(); if (!mgCanSeize(f, now)) { say(f && f.x - wx > 250 ? 'TOO FAR' : 'CANT', wx, '#9a9aa8', 8, now); return; }
  domReadyAt = now + DOM_CD; mgS = { kind: 'ult', t0: now, vs, lift: 0, from: f.x, ev: 0, cuts: 0 }; mgRod = null; mgDrops.length = 0; mgM = null; mgSh = null; mgQ = 0; mgSeize(f, now); mgPin(f, now, f.x, 0, 0, 0);
  snd('domainstart'); say('MAGNETIC MASTERY', wx, '#ff5a6a', 8, now);
}
// the toy: [ms, x from him, height, turn (radians), size (1 = as he stands: bigger is nearer to you), damage on arrival, word]
const MG_TOY = [[1000, null, 36, 0, 1, 0, ''], [1350, 130, 22, -1.57, 1, 10, 'BACK!'], [1760, 26, 36, 0, 1, 10, 'FRONT!'], [2180, 10, 4, 0.8, 1.8, 12, 'CLOSER!'], [2620, 96, 48, 3.14, 0.55, 8, 'AWAY!'], [3040, 44, 56, 6.28, 1, 0, 'UP!'], [3360, 60, 0, 7.85, 1, 25, 'DOWN!'], [3800, 44, 8, 6.28, 1, 0, ''], [4350, 100, 42, 6.6, 1, 0, '']];      // (the heights keep them on the screen)
function mgUltStep(g, now, dt, t) {
  const S = mgS, d = dummy, F = (a, i) => a[Math.max(0, Math.min(a.length - 1, Math.floor(i)))];
  if (!d || d.ko >= 0) { mgRelease(); mgRod = null; mgS = null; return null; }
  // ---- 1. seized and toyed with
  if (t < 600) mgPin(d, now, S.from + (t > 300 ? (Math.floor(t / 30) % 2 ? 1 : -1) : 0), 0, 0, 0);
  else if (t < 4350) {
    let i = 0; while (i < MG_TOY.length - 1 && t >= MG_TOY[i][0]) i++;
    const A = i ? MG_TOY[i - 1] : [600, null, 0, 0, 1], B = MG_TOY[i], u = Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0]))), k = B[5] >= 20 ? u * u : u * u * (3 - 2 * u), ax = A[1] === null ? S.from - wx : A[1], bx = B[1] === null ? S.from - wx : B[1];
    mgPin(d, now, wx + ax + (bx - ax) * k, A[2] + (B[2] - A[2]) * k, A[3] + (B[3] - A[3]) * k, A[4] + (B[4] - A[4]) * k);
    while (S.ev < MG_TOY.length && t >= MG_TOY[S.ev][0]) {      // (arrived: the thud, the damage, the word)
      const E = MG_TOY[S.ev++]; if (E[6]) say(E[6], d.x, '#9fd8ff', 8, now + 40); snd('swing', S.ev % 3);
      if (E[5]) { d.dodgeUntil = 0; d.down = 0; if (S.onHit) S.onHit(E[5], now); else cuHit(E[5], now, { gb: true, knock: 0, sy: 30 + E[2] }, d.x, 40, -40); shakeUntil = now + 180; shakeAmp = E[5] >= 20 ? 6 : 3; hitStop(E[5] >= 20 ? 110 : 45); }
      if (E[4] > 1.5) { flash(now, 110, 0.45); snd('land', 2); }      // (they hit the screen)
      if (E[5] >= 20) { puff(d.x, 10); gritAt(d.x, 14, 140, 0); shockAt(d.x, 130, 60, 0.7); snd('concboom'); }
      if (d.ko >= 0) { mgRelease(); mgS = null; return null; }
    }
  }
  // ---- 2. the water pipe: out of the ground, up beside him, four cuts, thrown
  const hover = [wx + 100, 42];
  if (t >= 4350 && t < 6500) mgPin(d, now, hover[0], hover[1] + Math.sin(t / 160) * 3, 6.6 + Math.sin(t / 420) * 0.5, 1);
  if (t >= 4400 && !S.made) { S.made = true; mgRod = { x: wx + 34, y: gy + 26, a: -1.57, tip: 0, state: 'rise', hole: wx + 34, born: now }; snd('twbreak', 3); shakeUntil = now + 300; shakeAmp = 4; gritAt(wx + 34, 12, 130, 0); puff(wx + 34, 7); say('WATER PIPE', wx + 34, '#9fd8ff', 8, now + 200); }
  const R = mgRod;
  if (R && R.state === 'rise') { const u = mgEase(mgU(t, 4400, 5000)), v = mgEase(mgU(t, 4700, 5050)); R.x = R.hole - 4 * u; R.y = gy + 26 - 96 * u; R.a = -1.57 * (1 - v); if (t >= 5050) R.state = 'sharp'; }
  if (R && R.state === 'sharp') {
    R.x = wx + 30; R.y = gy - 70 + Math.sin(t / 90);
    if (S.cuts < 4 && t >= 5120 + S.cuts * 190) { S.cuts++; R.tip = S.cuts / 4; R.cut = now; snd('hdslice', S.cuts === 4 ? 1 : 0); const ex = R.x + 26, up = S.cuts % 2 ? -1 : 1; mgBits.push({ x: ex, y: R.y + up * 3, vx: 30 + Math.random() * 60, vy: up * 60 - 40, rot: Math.random() * 6, vr: up * 14, born: performance.now(), r: 5 }); spark(ex, R.y, 10, ['#ffffff', '#ffd34d', '#9fd8ff'], false, 1); shakeUntil = now + 80; shakeAmp = 2; }
    if (t >= 5950) { R.state = 'aim'; snd('charge'); }
  }
  if (R && R.state === 'aim') { const want = Math.atan2(gy - 30 - hover[1] - R.y, hover[0] - R.x), u = mgEase(mgU(t, 5950, 6200)); R.a = want * u; R.x = wx + 30 - 12 * u; if (t >= 6250) { R.state = 'fly'; R.a = want; R.vx = Math.cos(want) * 520; R.vy = Math.sin(want) * 520; snd('swing', 3); snd('dash', 1); shakeUntil = now + 140; shakeAmp = 3; } }
  if (R && R.state === 'fly') {
    R.x += R.vx * dt; R.y += R.vy * dt;
    if (!S.near && R.x >= hover[0] - 62) { S.near = now; slowMo(900, 0.3); }      // (it slows as the point reaches them)
    if (R.x > wx + 340 || R.y < -40) mgRod = null;
  }
  // ---- 3. they twist out of the way, only just, and drop
  if (S.near) {
    const e = now - S.near, u = mgEase(Math.min(1, e / 140)), back = Math.max(0, Math.min(1, (t - 6700) / 250));
    if (t < 6950) mgPin(d, now, hover[0] + 15 * u * (1 - back), hover[1] - 13 * u, 6.6 - 1.25 * u * (1 - back), 1);
    if (!S.graze && R && R.x >= hover[0] - 4) { S.graze = true; say('DODGED!', d.x - 20, '#ffe9a0', 12, now); spark(R.x + 10, R.y - 6, 8, ['#ffffff', '#ffe9a0'], false, 1); flash(now, 60, 0.2); }
  }
  if (t >= 6950) { const u = mgU(t, 6950, 7400), h = (hover[1] - 13) * (1 - u * u); mgPin(d, now, d.x, h, 6.28 + 0.32 * (1 - u), 1); if (u >= 1) { mgRelease(); puff(d.x, 8); snd('land', 1.4); gritAt(d.x, 8, 60, 0); d.stunUntil = now + 600; d.dodgeUntil = 0; mgRod = null; mgS = null; return null; } }
  // ---- his own pictures
  if (t < 600) return F(g.bl, t / 30);
  if (t < 3800) { S.lift = Math.round(8 * mgEase(mgU(t, 600, 900))); return t > 2620 && t < 3360 ? F(g.jump, 7 + (t / 90) % 3) : F(g.bl, 13 + Math.sin(t / 70)); }
  if (t < 4350) { S.lift = 8; return F(g.jump, 7 + (t / 90) % 3); }
  if (t < 5050) { S.lift = Math.round(8 * (1 - mgU(t, 4350, 4450))); return t < 4650 ? F(g.cr, (t - 4350) / 20) : F(g.bl, (t - 4650) / 30); }
  if (t < 6200) { S.lift = 0; return F(g.bl, 14 - (Math.floor((t - 5120) / 95) % 2) * 3); }
  if (t < 6550) return F(g.jump, 4 + (t - 6200) / 50);
  return F(g.bl, 14 - (t - 6550) / 50);
}
function mgGripDraw(now, cx, S = mgS, d = dummy, h = mgHand()) {      // the metal wrapped round the enemy, turning and growing with them, and the field from his hand to it
  if (!S || !d || (S.kind !== 'grab' && S.kind !== 'ult') || (S.kind === 'grab' && (!S.caught || S.thrown))) return;
  const t = now - S.t0, w = S.kind === 'grab' ? mgEase(mgU(t, 180, 320)) : mgEase(mgU(t, 120, 600)), loose = S.kind === 'ult' && t > 4350;
  if (w <= 0) return; const EX = Math.round(cx + d.x - wx), lift = d.airH || 0, zm = d.zm || 1, mid = gy - 28 - lift, HX = Math.round(cx + h.x - wx), HY = Math.round(h.y);
  if (!loose) mgArcLine(HX, HY, EX - 4, Math.round(gy + 2 + (mid - gy - 2) * zm), now, 0.9);
  ctx.save(); ctx.translate(EX, gy + 2); ctx.scale(zm, zm); ctx.translate(0, -(gy + 2)); if (d.spin) { ctx.translate(0, mid); ctx.rotate(d.spin); ctx.translate(0, -mid); }
  [-16, 0, 15].forEach((dy, i) => { const u = mgEase(Math.max(0, Math.min(1, w * 1.6 - i * 0.3))); if (u <= 0) return; const y = Math.round(gy + 2 + (mid + dy - gy - 2) * u), r = i === 1 ? 11 : 9, n = Math.round(34 * u);      // (each strip rises from the floor and closes round them)
    for (let q = 0; q < n; q++) { const th = q / 34 * 6.2832, x = Math.round(Math.cos(th) * r), yy = y + Math.round(Math.sin(th) * 3); ctx.fillStyle = MG_C.edge; ctx.fillRect(x - 1, yy - 1, 3, 3); ctx.fillStyle = Math.sin(th) > 0.3 ? MG_C.lite : MG_C.mid; ctx.fillRect(x, yy, 2, 1); }
    ctx.fillStyle = MG_C.hi; ctx.fillRect(Math.round(Math.cos(now / 120 + i) * r), y + 2, 2, 1); });
  ctx.restore();
}
function mgRodDraw(now, cx) {      // the water pipe: the burst main in the ground spraying, and the pipe itself, sharper with every cut
  const R = mgRod, S = mgS;
  if (R && now - R.born < 2600 && mgDrops.length < 70) for (let i = 0; i < 3; i++) mgDrops.push({ x: R.hole + (Math.random() - 0.5) * 8, y: gy + 1, vx: (Math.random() - 0.5) * 46, vy: -70 - Math.random() * 110, born: now });
  if (R) { const X = Math.round(cx + R.hole - wx); ctx.fillStyle = '#05070c'; ctx.fillRect(X - 8, gy + 1, 16, 3); ctx.fillStyle = 'rgba(80,160,230,0.45)'; const w = 6 + Math.min(20, (now - R.born) / 90); ctx.fillRect(Math.round(X - w), gy + 4, Math.round(w * 2), 2); }
  mgDrops = mgDrops.filter(q => { const s = (now - q.born) / 1000, x = q.x + q.vx * s, y = q.y + q.vy * s + 210 * s * s; if (y > gy + 3 && s > 0.1) return false; ctx.fillStyle = s < 0.25 ? '#e8f8ff' : '#6fc0ff'; ctx.fillRect(Math.round(cx + x - wx), Math.round(y), 1, s < 0.4 ? 3 : 2); return s < 1.6; });
  if (!R) return; const X = Math.round(cx + R.x - wx), Y = Math.round(R.y), tip = R.tip, e = 26;
  if (R.state !== 'fly') { mgGlow(X, Y, 12, 0.16); mgArcLine(Math.round(cx + mgHand().x - wx), Math.round(mgHand().y), X, Y, now, 0.7); }
  else { ctx.fillStyle = 'rgba(200,230,255,0.45)'; for (let i = 1; i < 6; i++) ctx.fillRect(Math.round(X - Math.cos(R.a) * (26 + i * 9)) - 3, Math.round(Y - Math.sin(R.a) * (26 + i * 9)), 6, 1); }
  const body = [[-26, -3], [e - 14 * tip, -3], [e + 6 * tip, -3 + 3 * tip], [e - 14 * tip + 14 * tip, 3 - 3 * tip], [e - 14 * tip, 3], [-26, 3]];      // (the far end is cut down to a point)
  mgPoly(mgScale(body, 1.15), MG_C.edge, X, Y, R.a); mgPoly(body, '#587080', X, Y, R.a); mgPoly([[-25, -2], [e - 14 * tip, -2], [e - 14 * tip, -1], [-25, -1]], MG_C.hi, X, Y, R.a); mgPoly([[-25, 1], [e - 14 * tip, 1], [e - 14 * tip, 3], [-25, 3]], MG_C.dark, X, Y, R.a);
  for (const x of [-22, -2]) mgPoly([[x, -5], [x + 4, -5], [x + 4, 5], [x, 5]], MG_C.mid, X, Y, R.a);      // (the pipe's collars)
  mgPoly([[-27, -3], [-25, -3], [-25, 3], [-27, 3]], '#0c0e13', X, Y, R.a);      // (the open end)
  if (R.cut && now - R.cut < 90) { ctx.fillStyle = '#ffffff'; for (let i = -9; i <= 9; i++) ctx.fillRect(Math.round(cx + R.x + e - 8 - wx + i), Y - i, 2, 1); }
}
// ---------------- v1.327 MAGNETO's FATALITY (the FATAL button, key H: the others' rules, the enemy at 20 % health or less and close, half of the energy)
// The user: "he pull the enemy up into the air and then as he looks at the user then magneto pulls all the iron in the enemy's blood make it into 3 balls and while the enemy is still in the air he mixes the 3 balls into one big ball and then throws it at the enemy opening his stomach wide open killing the enemy"
// (asked: "looks at the user" = a close-up of his face as it is (no new picture of him). Gore as set: FULL = the stomach wide open with what is inside, CLEAN = a bloody wound, OFF = sparks only.)
//  0.25 s he pulls the enemy up | 1.15 CLOSE-UP on his face, his eye flashes | 2.5 the iron streams out of the enemy into 3 balls | 4.2 they circle into one big ball | 5.9 THROW | 6.15 it goes through the stomach (slow motion) | 7.4 the enemy falls | 8.4 FATALITY | 9.7 K.O.
const MF_END = 9700, MF_TITLE = 8400, MF_HIT = 6150, MF_BALLS = [[-24, -4], [22, -14], [25, 14]];      // (all kept low enough to stay on the screen: it is only 130 px high)
const MF_Z = [[0, 1], [900, 1.2], [1150, 1.2], [1550, 4.6], [2250, 4.6], [2650, 1.2], [4200, 1.25], [5900, 1.2], [6150, 1.2], [6600, 1.2], [7400, 1.2], [8400, 1.5], [9700, 1.35]];      // (the camera: [script ms, factor])
const mfTip = te => 1.45 * flSm(te, 7800, 8350) ** 2;
const mfRate = te => te > MF_HIT && te < MF_HIT + 350 ? 0.3 : 1;      // (slow motion as it goes through)
function mgFatOn() { return !!mgS && mgS.kind === 'fat' && mgS.vs === vs; }
function mgFatState(now) {      // the FATALITY button: 0 = ready; 1 = the enemy is above 20 % health; 2 = too far away; 3 = not possible right now
  const d = dummy; if (!vs || vs.ph !== 'fight' || mgBusy() || dom || !d || d.ko >= 0 || d.cap || d.mode !== 'fighter' || (d.vform && d.vform !== 'verity') || now - spawnAt < 900) return 3;
  if (!(d.hp <= d.max * FAT_LOW)) return 1;
  if (Math.abs(d.x - wx) > FAT_RANGE) return 2;
  return hurtAt >= 0 || cuJumpAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' || now < pStun ? 3 : 0;
}
function mgFatBegin(now) {      // (fatState said 0 and the energy was paid): everything else stops, the cutscene starts
  const d = dummy; cineClear(); closeSettings(); mgReset(); mgSeize(d, now); cuAtkQ = cuLpQ = 0; cuAtkAt = cuJumpAt = -1; cuDash = null; stickCr = stickDown = false; slowAt = -1e9; slowFin = false; stopMs = 0; snd('fatalstart');
  mgS = { kind: 'fat', t0: now, last: now, te: 0, vs, lift: 0, hit: {}, ex0: d.x, iron: [], n: 0, drops: [], splats: [] };
}
const mfH = () => mgFatOn() && mgS.h || 0;      // (how high he holds them)
const mfStomach = d => [d.x, gy - mfH() - 26];      // (world place of the enemy's stomach)
function mfBall(i, te, d) {      // where ball i is (world): beside the enemy, then circling in to the meeting point in front of him
  const c = [d.x, gy - 30 - mfH()], M = [wx + 36, gy - 56], p = flSm(te, 4200, 5000), a = i * 2.094 + te / 110, r = 13 * (1 - p) * mgU(te, 4200, 4400);
  return [(c[0] + MF_BALLS[i][0]) * (1 - p) + M[0] * p + Math.cos(a) * r, (c[1] + MF_BALLS[i][1]) * (1 - p) + M[1] * p + Math.sin(a) * r + Math.sin(te / 170 + i * 2) * 1.5 * (1 - p)];
}
function mfBig(te, d) {      // where the big ball is: it waits, is drawn back, flies into the stomach and goes on behind
  const M = [wx + 36, gy - 56], T = mfStomach(d), back = flSm(te, 5550, 5880);
  const A = [M[0] - 12 * back, M[1] - 3 * back];
  if (te < 5900) return [A[0], A[1] + Math.sin(te / 140) * 1.5];
  if (te < MF_HIT) { const u = mgIn(mgU(te, 5900, MF_HIT)); return [A[0] + (T[0] - A[0]) * u, A[1] + (T[1] - A[1]) * u]; }
  return [T[0] + (te - MF_HIT) * 0.42, T[1] + (te - MF_HIT) * 0.02];
}
function mgFatStep(g, now, S) {      // the cutscene: moves the enemy and the metal, returns his picture
  const d = dummy, dms = Math.min(50, Math.max(0, now - S.last)); S.last = now; S.te += dms * mfRate(S.te); const te = S.te, dts = dms * mfRate(te) / 1000, F = (a, i) => a[Math.max(0, Math.min(a.length - 1, Math.floor(i)))];
  popups.length = 0; if (d.hp < flFloor(d)) d.hp = flFloor(d);
  const up = flSm(te, 250, 1150), k = mgU(te, 7400, 7800), h = 13 * up * (1 - k * k), jit = te > 2500 && te < 4100 ? (Math.floor(te / 40) % 2 ? 1 : -1) : 0;
  mgPin(d, now, S.ex0 + (wx + 70 - S.ex0) * up + jit + 7 * flSm(te, MF_HIT, MF_HIT + 160), 0, 0, 0); S.h = h; d.rxAt = -9999; d.flFrozen = true; d.tip = mfTip(te);      // (drawDummy lifts them by S.h, still standing; once they are down they tip over onto their back)
  const once = (id, at) => !S.hit[id] && te >= at && (S.hit[id] = 1);
  if (once('lift', 250)) { snd('charge'); puff(d.x, 6); gritAt(d.x, 8, 60, 0); }
  if (once('eye', 1700)) { snd('ceon'); S.eyeAt = now; }
  if (once('iron', 2500)) { snd('cecrackle'); snd('hurt', 3); }
  if (once('iron2', 3200)) snd('hurt', 1);
  if (te >= 2500 && te < 3950 && now - (S.sp || 0) > 30) { S.sp = now; for (let i = 0; i < 2; i++) S.iron.push({ t0: te, b: S.n++ % 3, x: d.x + Math.random() * 14 - 7, y: gy - h - 6 - Math.random() * 46, bend: Math.random() * 2 - 1 }); if (Math.random() < 0.25) gfBlood(S, now, d.x + Math.random() * 8 - 4, gy - h - 12 - Math.random() * 36, 2, 1, false); }
  S.iron = S.iron.filter(q => te - q.t0 < 420);
  if (once('mix', 4200)) { snd('charge'); snd('cecrackle'); }
  if (once('big', 5000)) { const p = mfBig(te, d); snd('concboom'); snd('twbreak', 2); spark(p[0], p[1], 26, ['#ffffff', '#c6cfdd', '#ff5a5a'], true, 1); spark(p[0], p[1], 18, ['#ffffff', '#c6cfdd'], true, -1); shakeAmp = 3; shakeUntil = now + 220; flash(now, 90, 0.25); }
  if (once('throw', 5900)) { snd('swing', 3); snd('dash', 1); }
  if (once('through', MF_HIT)) { const p = mfStomach(d); S.open = true; S.hitNow = now; S.pool = now; snd('concboom'); snd('smack', 3); snd('splat'); hitStop(130); shakeAmp = 8; shakeUntil = now + 500; flash(now, 140, 0.5); gfBlood(S, now, p[0] + 5, p[1], 34, 1, true); gfBlood(S, now, p[0] - 5, p[1] + 2, 16, -1, true); }
  if (S.open && te < 7400 && now - (S.bl || 0) > 110) { S.bl = now; const p = mfStomach(d); gfBlood(S, now, p[0] + Math.random() * 6 - 3, p[1] + 6, 2, Math.random() < 0.5 ? 1 : -1, false); }
  if (once('land', 7800)) { snd('land', 1.6); puff(d.x, 9); shakeAmp = 4; shakeUntil = now + 260; gfBlood(S, now, d.x, gy - 4, 10, 1, true); }
  if (once('title', MF_TITLE)) { S.titleNow = now; snd('finisher'); }
  for (const p of S.drops) { p.vy += 380 * dts; p.x += p.vx * dts; p.y += p.vy * dts; if (p.y >= gy + 1) { p.dead = true; if (S.splats.length < 90) S.splats.push({ x: p.x, w: p.w + 1 }); } } S.drops = S.drops.filter(p => !p.dead);
  if (te >= MF_END) { const left = Math.max(0, d.hp); mgRelease(); hits.n++; hits.dmg = Math.round(hits.dmg + left); d.hp = 0; blackUntil = now + 300; d.air = null; d.airH = 0; koDummy(now); d.koAt = now - 20000; mgS = null; return null; }
  if (te < 250) return F(g.frames, te / 83);
  if (te < 1150) return F(g.bl, (te - 250) / 55);
  if (te < 2500) return F(g.bl, 14);
  if (te < 4200) return F(g.bl, 13 + Math.sin(te / 70));
  if (te < 5550) return F(g.bl, 12 + Math.sin(te / 90) * 2);
  if (te < 5900) return F(g.bl, 14 - (te - 5550) / 45);
  if (te < 7000) return F(g.bl, 7 + (te - 5900) / 30);
  return F(g.frames, (te / 83) % g.frames.length);
}
function mgZoom(now) { const c = mgFatOn() && mgCam(); if (c) { ctx.translate(c.px, c.py); ctx.scale(c.Z, c.Z); ctx.translate(-c.fx, -c.fy); } }
function mgCam() {      // the camera of the FATALITY (his face at 2 s, the two of them, then the enemy), or null: the plain view
  const S = mgS, te = S.te, d = dummy; let a = MF_Z[0], Z = MF_Z[MF_Z.length - 1][1]; for (const b of MF_Z) { if (te < b[0]) { Z = a[1] + (b[1] - a[1]) * flSm(te, a[0], b[0]); break; } a = b; } if (Z <= 1.001 || !d) return null;
  const cx = Math.round(VW / 2), face = flSm(te, 1150, 1550) * (1 - flSm(te, 2250, 2650)), late = flSm(te, 6900, 7900) * 0.7, mid = cx + (d.x - wx) / 2, pairX = mid + (cx + d.x - wx - mid) * late, pairY = gy - 36 + 8 * late;
  const fx = pairX + (cx + 8 - pairX) * face, fy = pairY + (gy - 49 - pairY) * face, p = Math.min(1, (Z - 1) / 1.2);
  let px = fx + (VW / 2 - fx) * p, py = fy + (VH / 2 - 4 - fy) * p; px = Math.max(VW - Z * (VW - fx), Math.min(Z * fx, px)); py = Math.max(VH - Z * (VH - fy), Math.min(Z * fy, py));
  return { px, py, fx, fy, Z };
}
function mfBallDraw(X, Y, r, now) {      // a ball of iron pixels: dark rim, a red-brown body, a moving highlight
  if (r < 1) return; const iron = gfBloodOn() ? ['#5a2a30', '#8c4a50', '#c89094'] : ['#3a4150', '#6d778a', '#c6cfdd'];
  for (let y = -r - 1; y <= r + 1; y++) { const w = Math.floor(Math.sqrt(Math.max(0, (r + 1) * (r + 1) - y * y))); ctx.fillStyle = '#120a0e'; ctx.fillRect(X - w, Y + y, 2 * w + 1, 1); }
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillStyle = y > r / 3 ? iron[0] : iron[1]; ctx.fillRect(X - w, Y + y, 2 * w + 1, 1); }
  const a = now / 160; ctx.fillStyle = iron[2]; ctx.fillRect(X - Math.round(r / 2), Y - Math.round(r / 2), Math.max(1, r >> 1), Math.max(1, r >> 2)); ctx.fillStyle = '#ffffff'; ctx.fillRect(X + Math.round(Math.cos(a) * r * 0.6), Y + Math.round(Math.sin(a) * r * 0.35), 1, 1);
}
function mfWound(X, Y, te) {      // the stomach wide open: a ragged red rim, the dark inside, and (FULL gore) what hangs out of it
  if (!gfBloodOn()) return; const full = gfGore() === 0, open = Math.min(1, (te - MF_HIT) / 140), R = Math.max(2, Math.round((full ? 9 : 6) * open)), W = Math.max(2, Math.round((full ? 8 : 5) * open));
  for (let y = -R; y <= R; y++) { const w = Math.floor(W * Math.sqrt(Math.max(0, 1 - y * y / (R * R + 1)))) + (y & 1); ctx.fillStyle = '#c21020'; ctx.fillRect(X - w, Y + y, 2 * w + 1, 1); if (w > 2 && Math.abs(y) < R - 1) { ctx.fillStyle = full ? '#1c0206' : '#7a0a10'; ctx.fillRect(X - w + 2, Y + y, 2 * w - 3, 1); } }
  ctx.fillStyle = '#7a0a10'; ctx.fillRect(X - 3, Y + R, 1, Math.round(Math.min(14, (te - MF_HIT) / 60))); ctx.fillRect(X + 2, Y + R - 1, 1, Math.round(Math.min(9, (te - MF_HIT) / 90)));
  if (!full) return; const hang = Math.min(1, (te - MF_HIT) / 600);
  for (let s = 0; s < 3; s++) { const n = Math.round((8 + s * 4) * hang); for (let i = 0; i < n; i++) { const x = X - 4 + s * 3 + Math.round(Math.sin(i * 0.8 + s * 2) * 2), y = Y + 2 + i; ctx.fillStyle = '#7a2f3a'; ctx.fillRect(x - 1, y, 4, 1); ctx.fillStyle = i % 3 ? '#e8a0b0' : '#c4707f'; ctx.fillRect(x, y, 2, 1); } }
}
function mgFatFront(now, cx) {      // in the world (zoomed with the camera), in front of the sprites: the blood, the wound, the iron, the balls and the flash of his eye
  const S = mgS, te = S.te, d = dummy; if (!d) return; const a0 = ctx.globalAlpha, X = x => Math.round(cx + x - wx), blood = gfBloodOn(), h = mgHand();
  if (blood) { ctx.fillStyle = '#7a0a10'; for (const p of S.splats) ctx.fillRect(X(p.x), gy + 1 + (p.w & 1), p.w, 1); if (S.pool) { const pr = Math.round(Math.min(18, (now - S.pool) / 110)); ctx.fillStyle = '#5c070c'; ctx.fillRect(X(d.x) - pr - 2, gy + 2, 2 * pr + 4, 2); ctx.fillStyle = '#8c0e16'; ctx.fillRect(X(d.x) - pr, gy + 2, 2 * pr, 1); } }
  if (te >= 250 && te < 5000) { const c = [d.x, gy - 30 - mfH()]; if (te < 2500) { mgGlow(X(c[0]), Math.round(c[1]), 16, 0.16 + 0.06 * Math.sin(now / 80)); mgArcLine(X(h.x), Math.round(h.y), X(c[0]) - 5, Math.round(c[1]), now, 0.7); } }
  if (S.open) { const p = mfStomach(d); ctx.save(); ctx.translate(X(p[0]), gy - 3); ctx.rotate(mfTip(te)); mfWound(0, Math.round(p[1]) - gy + 3, te); ctx.restore(); }
  for (const q of S.iron) { const u = (te - q.t0) / 420, B = mfBall(q.b, te, d); for (let j = 0; j < 4; j++) { const v = Math.max(0, u - j * 0.05), x = q.x + (B[0] - q.x) * v + Math.sin(v * 3.1416) * 14 * q.bend, y = q.y + (B[1] - q.y) * v - Math.sin(v * 3.1416) * 10; ctx.globalAlpha = 1 - j * 0.22; ctx.fillStyle = blood ? (j ? '#7a0a10' : '#ff3a3a') : (j ? '#4a8cff' : '#d6ecff'); ctx.fillRect(X(x), Math.round(y), j ? 1 : 2, j ? 1 : 2); } ctx.globalAlpha = 1; }
  if (te >= 2650 && te < 5000) for (let i = 0; i < 3; i++) { const B = mfBall(i, te, d), x = X(B[0]), y = Math.round(B[1]); mgGlow(x, y, 8, 0.14); if (i === 0 || te < 4200) mgArcLine(X(h.x), Math.round(h.y), x, y, now + i * 131, 0.45); mfBallDraw(x, y, Math.round(1 + 4 * mgU(te, 2650, 3950)), now + i * 300); }
  if (te >= 5000) { const B = mfBig(te, d), x = X(B[0]), y = Math.round(B[1]); if (te < 5900) { mgGlow(x, y, 17, 0.18); mgArcLine(X(h.x), Math.round(h.y), x, y, now, 0.8); } else { ctx.globalAlpha = 0.4; ctx.fillStyle = blood && te > MF_HIT ? '#c21020' : '#c6cfdd'; for (let i = 1; i < 6; i++) ctx.fillRect(x - 10 - i * 7, y - 4 + (i % 3) * 4, 6, 1); ctx.globalAlpha = 1; } if (x < cx + VW) mfBallDraw(x, y, te < 5120 ? Math.round(6 + 5 * mgU(te, 5000, 5120)) : 11, now); }
  if (S.eyeAt && now - S.eyeAt < 520) { const u = (now - S.eyeAt) / 520, L = Math.round(5 * Math.sin(u * 3.1416)), ex = cx + 9, ey = gy - 52; mgGlow(ex, ey, 3, 0.35 * (1 - u)); ctx.fillStyle = '#bfe4ff'; ctx.fillRect(ex - L, ey, 2 * L + 1, 1); ctx.fillRect(ex, ey - (L >> 1), 1, (L >> 1) * 2 + 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(ex, ey, 1, 1); }
  if (blood) { ctx.fillStyle = '#7a0a10'; for (const p of S.drops) ctx.fillRect(X(p.x), Math.round(p.y), p.w, 1); ctx.fillStyle = '#c21020'; for (const p of S.drops) if (p.w === 1) ctx.fillRect(X(p.x), Math.round(p.y) - 1, 1, 1); }
  ctx.globalAlpha = a0;
}
function mgPost(now, cx) {      // the end of the frame (screen pixels): the vignette, the flash, the cinema bars, the word FATALITY, the fade
  if (!mgFatOn()) return; const S = mgS, te = S.te, r = now - S.t0, a0 = ctx.globalAlpha; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const red = gfBloodOn() && te >= 2500 && te < 5000 ? Math.pow(Math.max(0, Math.sin(now / 130)), 4) * 0.3 : 0, gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.65); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (0.6 * Math.min(1, r / 300)).toFixed(2) + ')'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (red) { const g2 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g2.addColorStop(0, 'rgba(120,0,10,0)'); g2.addColorStop(1, 'rgba(120,0,10,' + red.toFixed(2) + ')'); ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH); }
  if (S.hitNow && now - S.hitNow < 420) { ctx.globalAlpha = Math.pow(1 - (now - S.hitNow) / 420, 2) * 0.85; ctx.fillStyle = gfBloodOn() ? '#ffd0d0' : '#ffffff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  const bh = Math.round(VH * 0.14 * flSm(r, 0, 450)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh);
  if (S.titleNow) { const k = (now - S.titleNow) / 1000; ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * Math.min(1, k / 0.3)).toFixed(2) + ')'; ctx.fillRect(0, bh, VW, VH - 2 * bh); fatTitle(k, 1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  if (te > MF_END - 320) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (te - (MF_END - 320)) / 300).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore(); ctx.globalAlpha = a0;
}
// ---------------- v1.328 THE METAL STRAP (crouched + ATTACK): bands of steel burst out of the floor, drag the enemy down onto their back and hold them there for 2 s; they strain, burst free and get up
// The user: "when I crouch and use M1 with magneto then I will strap the enemy with metal to the ground ... for 2 seconds until the enemy does an animation and breaks out" (asked: they break out by themselves after the 2 s; a small hit when it closes)
let mgTie = null;
const TIE_ON = 400, TIE_OUT = TIE_ON + 2000, TIE_END = TIE_OUT + 320, TIE_STRAIN = TIE_OUT - 650, TIE_AT = [8, 24, 40];      // (ms: closed, burst, back on their feet, they start to fight it; where the bands lie along the body, px from their feet)
function mgStrapTry(now) {
  if (now < mgWait.strap) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  const f = mgFoe(); if (!mgCanSeize(f, now)) { say(f && f.x - wx > 250 ? 'TOO FAR' : 'MISS', wx, '#9a9aa8', 8, now); return; }
  const h0 = f.airH || 0; mgSeize(f, now); if (mgM && mgM.state !== 'fly') mgDrop(now);
  mgWait.strap = now + 7000; mgQ = 0; stance = 'crouch'; mgS = { kind: 'strap', t0: now, vs, lift: 0 };
  mgTie = { t0: now, vs, d: f, x: f.x, dir: f.x >= wx ? 1 : -1, h0, hop: 0, on: false, out: false }; snd('twbreak', 1); gritAt(f.x, 10, 70, 0);
}
function mgUnstrap() {      // let go (they are free, another move takes them, or the scene is over)
  if (!mgTie) return; const d = mgTie.d; mgTie = null; if (d && d === dummy) { d.tip = 0; d.heHeld = 0; if (d.air && d.air.hover) { d.air = null; d.airH = 0; } }
}
function mgTieStep(now) {      // every frame while the straps are out
  const T = mgTie; if (!T) return; const d = dummy, t = now - T.t0;
  if (d !== T.d || T.vs !== vs || (d.ko < 0 && vs.ph !== 'fight') || (d.vform && d.vform !== 'verity')) { mgUnstrap(); return; }
  if (d.ko >= 0) { if (T.on) d.koAt = now - 520; mgUnstrap(); return; }      // (knocked out while down: they stay lying)
  if (t < TIE_OUT) {
    const u = mgU(t, 180, TIE_ON), strain = t > TIE_STRAIN ? Math.sin((t - TIE_STRAIN) / 38) : 0;
    mgPin(d, now, T.x + (strain > 0.6 ? T.dir : 0), T.h0 * (1 - u), 0, 0);
    d.tip = T.dir * (1.45 * mgEase(u) - Math.abs(strain) * 0.16);      // (on their back, heaving against the metal at the end)
    d.rxAt = -9999; d.down = 0; d.dodgeUntil = 0; d.sx = null; d.fa = null; d.vact = null; d.cact = null; d.mv = null;      // (strapped: they cannot dodge or start anything, and your blows land)
    if (!T.on && t >= TIE_ON) { T.on = true; snd('concboom'); snd('smack', 2); shakeUntil = now + 220; shakeAmp = 4; gritAt(T.x + T.dir * 24, 12, 90, 0); for (const o of TIE_AT) spark(T.x + T.dir * o, gy + 2, 6, ['#ffffff', '#c6cfdd', '#9fd8ff'], true, T.dir); say('STRAPPED!', T.x + T.dir * 20, '#9fd8ff', 8, now); cuHit(8, now, { gb: true, knock: 0 }, T.x, 30, -30); }
    if (strain && now - (T.sp || 0) > 120) { T.sp = now; spark(T.x + T.dir * TIE_AT[(Math.random() * 3) | 0], gy - 12, 3, ['#ffffff', '#ffe9a0'], false, T.dir); }
    return;
  }
  if (!T.out) {      // THE BREAK OUT
    T.out = true; for (const o of TIE_AT) mgShatter(T.x + T.dir * o, gy - 8, 5);
    snd('twbreak', 3); snd('concboom'); shakeUntil = now + 300; shakeAmp = 5; flash(now, 90, 0.2); shockAt(T.x + T.dir * 20, 120, 60, 0.6); puff(T.x + T.dir * 24, 8);
    spark(T.x + T.dir * 24, gy - 14, 20, ['#ffffff', '#ffe9a0', '#c6cfdd'], true, 1); spark(T.x + T.dir * 24, gy - 14, 20, ['#ffffff', '#ffe9a0', '#c6cfdd'], true, -1); say('BROKE FREE!', T.x + T.dir * 10, '#ffe9a0', 8, now);
  }
  const back = mgU(t, TIE_OUT, TIE_END); d.x = T.x; d.vx = 0; d.stunUntil = now + 200; d.heHeld = now + 200; d.ai = 'rest'; d.aiAt = now; d.rxAt = -9999;
  d.tip = T.dir * 1.45 * (1 - mgEase(back)); T.hop = Math.round(14 * Math.sin(Math.PI * back));      // (they spring up off the floor and land on their feet)
  if (back >= 1) { puff(T.x, 6); snd('land', 1); mgUnstrap(); }
}
function mgTieDraw(now, cx, T = mgTie, hand = [cx + 14, gy - 20]) {      // the three bands over the body, bolted to the floor, and the field from his hand while he casts
  if (!T || T.vs !== vs || T.out) return; const t = now - T.t0, X = x => Math.round(cx + x - wx);
  const rise = mgEase(mgU(t, 60, 220)), close = mgU(t, 220, TIE_ON), strain = t > TIE_STRAIN ? Math.sin(t / 38) : 0, jig = strain > 0.6 ? 1 : strain < -0.6 ? -1 : 0;
  if (t < TIE_ON) mgArcLine(hand[0], hand[1], X(T.x + T.dir * 24), gy + 2, now, 0.8);
  (T.at || TIE_AT).forEach((o, i) => {
    const H = Math.round((26 - 12 * close) * rise) + (i === 1 ? 1 : 0) + Math.abs(jig), x = X(T.x + T.dir * o) + jig * (i & 1 ? -1 : 1), y = gy + 4 - H; if (H < 3) return;      // (up out of the floor, then down over them)
    ctx.fillStyle = MG_C.edge; ctx.fillRect(x - 2, y - 1, 4, 1); ctx.fillRect(x - 3, y, 6, H); ctx.fillStyle = MG_C.mid; ctx.fillRect(x - 2, y, 4, H); ctx.fillStyle = MG_C.lite; ctx.fillRect(x - 2, y, 1, H); ctx.fillStyle = MG_C.hi; ctx.fillRect(x - 2, y, 4, 1);
    for (let k = 3; k < H - 2; k += 6) { ctx.fillStyle = MG_C.edge; ctx.fillRect(x - 1, y + k, 2, 2); ctx.fillStyle = MG_C.hi; ctx.fillRect(x - 1, y + k, 1, 1); }
    ctx.fillStyle = MG_C.edge; ctx.fillRect(x - 5, gy + 3, 10, 3); ctx.fillStyle = MG_C.dark; ctx.fillRect(x - 4, gy + 4, 8, 1); ctx.fillStyle = MG_C.hi; ctx.fillRect(x - 4, gy + 4, 1, 1); ctx.fillRect(x + 3, gy + 4, 1, 1);
    if (t > TIE_OUT - 300) { ctx.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) ctx.fillRect(x - 3 + k, y + (H >> 1) + (k & 1) * 2 - 1, 1, 1); }      // (it cracks just before it gives)
  });
}
