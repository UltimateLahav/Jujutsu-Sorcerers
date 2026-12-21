// ================================================================ v1.319 GAMBIT AS THE ENEMY (this file is spliced into the page right after Flash's enemy code; the enemy brain of tools/cuen.js calls it: cuenReg -> gbenReg, cuenSpecialTry -> gbenTry, cuenStart -> gbenStart, cuenActLook -> gbenLook, cuenSpecialAct -> gbenAct, cuenWorld -> gbenWorld, cuenLook keeps the picture for the rod)
// The user: "make Gambit be able to be an enemy" and, asked, "Everything": every move you can play him with, in Training and in Battle. He is the fighter slot cu7 of the custom engine. His M1 (RIGHT HOOK, LEFT JAB, BACKFIST) is DATA (CU_GAME[7].atk / .ev / .set) and the brain plays it like Sukuna's, Ryu's and Iron Man's; his dodges and his guard are the shared ones too (his own dodge and block pictures). Everything else is a script of its own here, with the pictures you see when you play him (the enemy faces left: drawDummy turns the pictures over, and the drawing here is turned over the same way):
//   LEAP (the leap dash: he jumps at you), RIP BLAST (a jab to the face, a scrap torn off his coat, pressed on your face: it explodes), KICK + UPPERCUT (a kick to the face, then an uppercut that throws you up), CHARGE (he runs in, a punch, a kick, his hand charged with purple energy and a hard punch that throws you back and up).
//   MODES, as when you play him (they change now and then, 9 - 12 s each, grade 2 and up): CARDS (he throws poker cards at you, one at a time or three in a fan, charged ones at the higher grades: a card flies straight at 200 px/s for 4 s, it hurts for 6 (10 charged), a guard stops it, a crouch passes under it, a jump over it) and ROD (the rod with its purple aura: his idle, walk and guard hold it, ATTACK is the SLAM (10) and the LUNGE (12), the DASH smashes the rod into the floor, leaps and slams it down: 8 and a 1 s stun that nothing blocks).
//   The ULTIMATE (his normal mode, grade 3 and up, once in each round, not before 12 s): the rod comes out, a purple sun gathers on it, he slams it down and a purple wave runs along the floor at 520 px/s for 290 px: 40 damage times the grade, nothing blocks it, a jump passes over it. His FATALITY is not an enemy move (like the other fighters' of this engine).
// The numbers of each blow are the engine's (cuenNum: damage, knock-back, { nb: nothing blocks it, heavy: the big fall }); a number in KICKS.cu7 hits a crouching you (low blows). Every blow reaches you through gojoHit, so your guard, crouch, jump, dash, the grade's damage and the energy rules work on them as on every enemy.
let gbenOk = false;
function gbenReg() {      // the numbers of his blows (the tables gojoHit reads), made the first time he is the enemy
  if (gbenOk) return true; const g = CU_GAME[7]; if (!g || !g.ev || !g.ev.length || !g.rm1a || !g.rm1b || !g.rdash || !g.rult || !g.kickP || !g.upP || !g.ripP || !g.rd) return false;
  KICKS.cu7 = [];
  g.ev.forEach((ev, k) => ev.forEach(e => { if (e.k !== 'i' || e.d === undefined) return; const o = cuenMods(e); e.gk = cuenK++; cuenNum(e.gk, e.d, o.knock ? o.knock * 6 : Math.min(120, 9 + e.d * 2), { nb: !!o.gb, heavy: !!o.launch }); }));
  CUEN[7] = { chain: [0, 1, 2], far: [], farCd: 0 };
  const X = (key, dm, kn, ex, low) => { CUEN_X[key] = cuenK++; cuenNum(CUEN_X[key], dm, kn, ex); if (low) KICKS.cu7.push(CUEN_X[key]); };
  X('gbjab', 8, 20, {}); X('gbboom', 14, 60, { heavy: true }); X('gbkick', 8, 20, {}, true); X('gbupper', 12, 70, { heavy: true }); X('gbcp', 7, 20, {}); X('gbck', 7, 20, {}, true); X('gbch', 20, 110, { heavy: true });
  X('gbcard', 6, 14, {}); X('gbcardc', 10, 20, {}); X('gbslam', 10, 40, {}, true); X('gbstab', 12, 70, {}); X('gbrdash', 8, 40, { nb: true }, true); X('gbwave', 40, 120, { nb: true, heavy: true }, true);
  gbenOk = true; return true;
}
const GBEN_GAP = { gbrip: 26, gbkick: 31, gbcharge: 27 }, GBEN_X = { gbrip: 'gbjab', gbkick: 'gbkick' };
function gbenInit(a) {      // the first time a move of his is asked for (its picture or its action): where he started, on which side of you, how long the way in takes
  if (a.init) return; a.init = true; const d = dummy, gap0 = Math.abs(d.x - wx); a.x0 = d.x; a.ag0 = gap0; a.side = d.x - wx >= 0 ? 1 : -1; const GAP = GBEN_GAP[a.type];
  if (GAP !== undefined) { const c = a.type === 'gbcharge'; a.A = Math.max(c ? 140 : 80, Math.min(c ? 420 : 300, (gap0 - GAP) / 0.52)); a.tx = a.x0 - a.side * Math.max(0, gap0 - GAP); }
  if (a.type === 'gbcharge') { snd('dash', 0); puff(d.x, 4); } else if (a.type === 'gbrip' || a.type === 'gbkick' || a.type === 'gbleap') { snd('dash', 0); puff(d.x, 3); } else if (a.type === 'gbult') { snd('cecrackle'); gbFx.push({ t0: pnow(), ms: 520, x: d.x, y: gy - 30, big: true }); }
}
let gbenLastA = null;
function gbenHit(key, now, o) {      // one blow on you through the engine's own rules: true when it hurt you; o: { launch, stun (s) }
  o = o || {}; const a = dummy && dummy.fa; if (a && a === gbenLastA) { hurtAt = -1; hurtEnd = -1e9; }      // (v1.324 the next blow of the SAME move lands too: without this a reel from the first one made every follow-up miss)
  const h = hurtAt; gojoHit(CUEN_X[key], now); if (hurtAt === h) return false; gbenLastA = a;
  if (o.launch && !gAir) { gAir = airMake(now, 0, Math.sqrt(2 * AIR_G * o.launch), AIR_G, 'up'); hurtK = AIR_RX; }
  if (o.stun) pStun = Math.max(pStun, now + o.stun * 1000);
  return true;
}
function gbenStart(a, now, g) {      // cuenStart: a move of his begins (the rod blows replace his M1 chain while he holds the rod)
  gbenInit(a);
}
function gbenTry(now, ag, G) {      // his moves (cuenSpecialTry asks every 0.35 - 0.8 s, when he is free): the mode he is in, then one of the moves of that mode that fits how far you are and is not waiting
  const d = dummy, S = d.sp = d.sp || {}, gi = vs.gi, r = Math.random(), ok = (k, c0) => now >= (S[k] === undefined ? d.born + (c0 || 0) : S[k]);
  if (d.gbMode === undefined) { d.gbMode = 'norm'; d.gbModeAt = d.born + 6000 + Math.random() * 4000; d.gbUntil = 0; }
  if (d.gbMode !== 'norm' && now >= d.gbUntil) { d.gbMode = 'norm'; d.gbModeAt = now + 5000 + Math.random() * 4000; gbFx.push({ t0: now, ms: 420, x: d.x, y: gy - 30, big: false, small: true }); snd('dash', 1); }
  else if (d.gbMode === 'norm' && gi >= 2 && now >= d.gbModeAt && r < 0.6) { d.gbMode = Math.random() < 0.5 ? 'rod' : 'cards'; d.gbUntil = now + 9000 + Math.random() * 3000; gbFx.push({ t0: now, ms: 520, x: d.x, y: gy - 30, big: true }); snd('cecrackle'); puff(d.x, 4); }
  const mode = d.gbMode, c = [];      // (the moves that can start now: [wait key, wait ms, type, extra])
  if (mode === 'rod') {
    if (ag >= 90 && ag <= 210 && ok('rdash')) c.push(['rdash', 4500, 'gbroddash']);
    if (ag <= 54 && ok('rm1')) { d.gbM1 = 1 - (d.gbM1 | 0); c.push(['rm1', 600, d.gbM1 ? 'gbslam' : 'gbstab']); }
  } else if (mode === 'cards') {
    if (ag >= 24 && ag <= 340 && ok('card')) c.push(['card', 2200, 'gbcard', { fan: gi >= 2 && Math.random() < 0.35, chg: gi >= 3 }]);
  } else {
    if (gi >= 2 && !d.gbUlt && now - d.born > 12000 && ag <= 330 && !dom && !fd && !ult && r < 0.4) { S.ult = now + 1e9; cuenStart(0, now, 'gbult'); return true; }
    if (ag >= 100 && ag <= 280 && ok('leap')) c.push(['leap', 3500, 'gbleap']);
    if (ag <= 130 && ok('rip', 1500)) c.push(['rip', 3000, 'gbrip']);
    if (gi >= 1 && ag <= 110 && ok('kick', 2500)) c.push(['kick', 3500, 'gbkick']);
    if (gi >= 1 && ag <= 170 && ok('charge', 4000)) c.push(['charge', 6000, 'gbcharge']);
  }
  if (!c.length || Math.random() > (mode === 'norm' ? 0.55 : 0.7)) return false;
  const [k, cd, type, extra] = c[Math.floor(Math.random() * c.length)]; S[k] = now + cd; cuenStart(0, now, type, extra); return true;
}
const gbenEase = u => 1 - (1 - u) * (1 - u);
function gbenAct(now, dt, gap, ag, toward, G, g, a, t) {      // what he does, every frame of the move (the enemy is on your right: his x is bigger than yours)
  const d = dummy; gbenInit(a); if (vs.ph !== 'fight') { cuenEnd(now); return; }
  const side = a.side, hurtYou = (e) => ag <= e && gap * side > -4;      // (he only hits you when you are still in front of him)
  if (a.type === 'gbleap') {
    const u = Math.min(1, t / 420); d.x = a.x0 - side * Math.max(0, Math.min(110, a.ag0 - 34)) * gbenEase(u); if (u >= 1) cuenEnd(now);
  } else if (a.type === 'gbrip') {
    const A = a.A, R0 = A + 130, P0 = R0 + 425; a.R0 = R0; a.P0 = P0; const u = Math.min(1, t / A); d.x = a.x0 + (a.tx - a.x0) * gbenEase(u);
    if (!a.h1 && t >= A) { a.h1 = 1; if (ag <= 48) gbenHit('gbjab', now, { stun: 0.4 }); }
    if (a.h1 && !a.tear && t >= R0 + 170) { a.tear = 1; gbFx.push({ t0: now, ms: 300, x: d.x - side * 9, y: gy - 26, big: false, tear: true }); snd('swing', 2); }
    if (!a.h2 && t >= P0 + 100) { a.h2 = 1; gbBoom(now, wx + side * 2, gy - 47, false); if (ag <= 56) gbenHit('gbboom', now, { stun: 0.5 }); }
    if (t >= P0 + 420) cuenEnd(now);
  } else if (a.type === 'gbkick') {
    const A = a.A, U0 = A + 260; const u = Math.min(1, t / A); d.x = a.x0 + (a.tx - a.x0) * gbenEase(u);
    if (!a.h1 && t >= A) { a.h1 = 1; if (ag <= 52) gbenHit('gbkick', now, { stun: 0.4 }); }
    if (!a.h2 && t >= U0 + 165) { a.h2 = 1; if (ag <= 52 && gbenHit('gbupper', now, { launch: 34 })) { shakeAmp = 4; shakeUntil = now + 200; hitStop(60); } }
    if (t >= U0 + 330) cuenEnd(now);
  } else if (a.type === 'gbcharge') {
    const C = a.A, P0 = C, K0 = C + 200, W0 = K0 + 260, H0 = W0 + 480; a.W0 = W0; a.H0 = H0; const u = Math.min(1, t / C); d.x = a.x0 + (a.tx - a.x0) * Math.pow(u, 1.4);
    if (t >= P0 + 70 && !a.h1) { a.h1 = 1; if (ag <= 48) gbenHit('gbcp', now, { stun: 0.4 }); }
    if (t >= K0 + 70 && !a.h2) { a.h2 = 1; if (ag <= 52) gbenHit('gbck', now, { stun: 0.4 }); }
    if (t >= W0 && !a.h3) { a.h3 = 1; snd('cecrackle'); }
    if (t >= H0 + 45 && !a.h4) { a.h4 = 1; gbBoom(now, wx + side * 3, gy - 46, true); if (ag <= 56) gbenHit('gbch', now, { launch: 16, stun: 0.6 }); }
    if (t >= H0 + 250) cuenEnd(now);
  } else if (a.type === 'gbcard') {
    if (!a.th && t >= 240) { a.th = 1; snd('swing', 1); const hx = d.x - side * 22, hy = gy - 38, ty = gy - 32 - (gojoLift || 0), ang = Math.atan2(ty - hy, Math.max(30, Math.abs(wx - hx))), list = a.fan ? [-0.24, 0, 0.24] : [0]; (d.gc = d.gc || []).push(...list.map(o => ({ x: hx, y: hy, vx: -side * Math.cos(ang + o) * GB_CSPD, vy: Math.sin(ang + o) * GB_CSPD, chg: !!a.chg, born: now, i: (Math.random() * 4) | 0, dir: -side }))); }
    if (t >= 480) cuenEnd(now);
  } else if (a.type === 'gbslam' || a.type === 'gbstab') {
    const slam = a.type === 'gbslam', END = slam ? 620 : 480; const ex = Math.max(8, Math.abs(a.x0 - wx) - 22), mv = slam ? Math.min(6, ex) * Math.min(1, Math.max(0, (t - 200) / 120)) : Math.min(14, ex) * Math.min(1, Math.max(0, (t - 120) / 120)); d.x = a.x0 - side * mv;
    if (!a.h1 && t >= (slam ? 330 : 250)) { a.h1 = 1; const axw = d.x - side * (slam ? 26 : 34); gbRings.push({ t0: now, x: axw, big: false }); if (slam) { shakeAmp = 2; shakeUntil = now + 110; snd('land', 0); } if (Math.abs(wx - axw) <= 22 && gap * side > -4) gbenHit(slam ? 'gbslam' : 'gbstab', now, slam ? {} : {}); }
    if (t >= END) cuenEnd(now);
  } else if (a.type === 'gbroddash') {
    const T = [0, 110, 220, 400, 470, 560, 660, 760, 880], k = gbAt2(t, T), u = Math.min(1, Math.max(0, (t - 400) / 380)), stop = wx + side * 28; let nx = a.x0 - side * 64 * gbenEase(u); nx = side > 0 ? Math.max(nx, Math.min(a.x0, stop)) : Math.min(nx, Math.max(a.x0, stop)); d.x = nx; a.k = k;
    if (!a.s1 && t >= 160) { a.s1 = 1; snd('land', 1); shakeAmp = 2; shakeUntil = now + 100; }
    if (!a.s2 && t >= 400) { a.s2 = 1; snd('jump'); }
    if (!a.h1 && t >= 770) { a.h1 = 1; const axw = d.x - side * 26; gbBoom(now, axw, gy - 24, true); snd('land', 1); if (Math.abs(wx - axw) < 34 && gojoLift <= 14) gbenHit('gbrdash', now, { stun: 1 }); }
    if (t >= 1050) cuenEnd(now);
  } else if (a.type === 'gbult') {
    if (!a.u0) { a.u0 = 1; d.gbUlt = true; }
    if (t >= 420 && t < 2100) { const u = (t - 420) / 1680; shakeAmp = Math.max(shakeAmp, 1 + 2.5 * u); shakeUntil = Math.max(shakeUntil, now + 70); if (!a.s1) { a.s1 = 1; snd('slowin'); } if (((t / 260) | 0) !== a.ring) { a.ring = (t / 260) | 0; gbRings.push({ t0: now, x: d.x, big: false }); } }
    if (!a.h1 && t >= 2260) { a.h1 = 1; gbBoom(now, d.x - side * 28, gy - 8, true); shakeAmp = 8; shakeUntil = now + 480; snd('slowout'); snd('land', 1); d.gw = { t0: now, x0: d.x - side * 30, dir: -side, hit: false, seed: Math.random() * 100 }; }
    if (t >= 2900) cuenEnd(now);
  } else cuenEnd(now);
}
function gbenLook(a, t, g, now) {      // the picture (and the height) of his move by the time: his own pictures, the same ones as when you play him
  gbenInit(a); const side = a.side, ty = a.type;
  if (ty === 'gbleap') { const u = Math.min(1, t / 420); return { src: g.df[Math.min(7, Math.floor(u * 8))], lift: gbArc(16, u) }; }
  if (ty === 'gbrip') {
    const A = a.A, jab = g.atk[1], R0 = A + 130, P0 = R0 + 425;
    if (t < A) return { src: jab[Math.min(2, Math.floor(t / A * 3))] };
    if (t < A + 120) return { src: gbAt(jab, t, A - 120, 40) };
    if (t < R0) return { src: jab[5] };
    if (t < P0) return { src: gbAt(g.ripP, t, R0, 85) };
    if (t < P0 + 100) return { src: jab[2] };
    return { src: t < P0 + 260 ? jab[3] : t < P0 + 340 ? jab[4] : jab[5] };
  }
  if (ty === 'gbkick') {
    const A = a.A, kk = g.kickP, U0 = A + 260;
    if (t < A) return { src: kk[Math.min(2, Math.floor(t / A * 3))] };
    if (t < A + 250) return { src: t < A + 90 ? kk[3] : t < A + 170 ? kk[4] : kk[5] };
    const k = Math.max(0, Math.min(5, Math.floor((t - U0) / 55))); return { src: g.upP[k], lift: [0, 0, 3, 8, 8, 3][k] };
  }
  if (ty === 'gbcharge') {
    const C = a.A, P0 = C, K0 = C + 200, W0 = K0 + 260, H0 = W0 + 480;
    if (t < C) return { src: gbTurn(g.walk[Math.floor(t / 38) % 10], 0.22, 58) };
    if (t < K0) return { src: g.atk[1][t < P0 + 35 ? 1 : t < P0 + 70 ? 2 : t < P0 + 110 ? 3 : t < P0 + 150 ? 4 : 5] };
    if (t < W0) return { src: g.kickP[t < K0 + 35 ? 1 : t < K0 + 70 ? 2 : t < K0 + 150 ? 3 : t < K0 + 200 ? 4 : 5] };
    if (t < H0) return { src: g.atk[0][1] };
    return { src: g.atk[0][t < H0 + 45 ? 2 : t < H0 + 130 ? 3 : t < H0 + 190 ? 4 : 5] };
  }
  if (ty === 'gbcard') return { src: g.atk[1][Math.min(5, Math.floor(t / 70))] };
  if (ty === 'gbslam') return { src: g.rm1a[gbAt2(t, [0, 60, 150, 260, 320, 470])] };
  if (ty === 'gbstab') return { src: g.rm1b[gbAt2(t, [0, 80, 160, 240, 330])] };
  if (ty === 'gbroddash') { const k = gbAt2(t, [0, 110, 220, 400, 470, 560, 660, 760, 880]); return { src: g.rdash[k], lift: GB_ROD.dlift[k] }; }
  if (ty === 'gbult') { const k = t < 420 ? gbAt2(t, [0, 140, 280]) : t < 2100 ? 3 + Math.floor((t - 420) / 120) % 4 : 7 + gbAt2(t, [2100, 2180, 2260, 2400, 2650]); return { src: g.rult[Math.min(11, k)] }; }
  return { src: g.frames[0] };
}
function gbenDisc(ctx_, X, Y, r, col, al) { if (al <= 0 || r < 1) return; ctx_.globalAlpha = al; ctx_.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); ctx_.fillRect(X - w, Y + y, w * 2, 1); } }
function gbenWorld(now, dt, d, g, cx) {      // once a frame, after he is drawn: the cards in flight, the wave, the rod, the sun, the scrap and the glow of his hand, the bursts. Turned over like his picture (he faces left when he is on your right)
  const on = vs.ph === 'fight' && d.ko < 0, face = d.x - wx > -4 ? -1 : 1, sx = cx + Math.round(d.x - wx), a = d.fa, a0 = ctx.globalAlpha, lift = d.gbLift || 0, hy0 = gy - 61 - lift;
  if (d.gc) {      // the cards he threw: straight lines, 4 s, a purple glow; one reaches you when it is at your column and at the height of your body
    for (const c of d.gc) {
      if (!on) { c.done = 1; continue; } c.x += c.vx * dt; c.y += c.vy * dt; const X = cx + Math.round(c.x - wx), Y = Math.round(c.y);
      gbenDisc(ctx, X, Y, 6, '#7a2bff', c.chg ? 0.35 : 0.22); gbenDisc(ctx, X, Y, 4, '#ff5cd6', 0.3); ctx.globalAlpha = 1; ctx.drawImage(GB_CIMG[c.chg ? 1 : 0][c.i], X - 3, Y - 5);
      if (now - c.born > 60 && Math.abs(c.x - wx) < 11) { const top = gy - (stance === 'stand' ? 60 : 30) - (gojoLift || 0), bot = gy + 2 - (gojoLift || 0); if (c.y >= top - 4 && c.y <= bot) { const h0 = hurtAt, guard = guardUp(now); gojoHit(CUEN_X[c.chg ? 'gbcardc' : 'gbcard'], now); if (hurtAt !== h0 || guard) { c.done = 1; gbFx.push({ t0: now, ms: 380, x: c.x, y: c.y, big: false, small: true }); } } }
      if (now - c.born > 4000 || Math.abs(c.x - wx) > 440) c.done = 1;
    }
    d.gc = d.gc.filter(c => !c.done);
  }
  const W = d.gw; if (W) {      // the purple wave: 520 px/s along the floor for 290 px, one hit when its front reaches you, only if you are on the ground
    const e = now - W.t0; if (!on || e > 640) d.gw = null; else {
      const fx = W.x0 + W.dir * Math.min(290, e * 0.52); W.fx = fx;
      if (!W.hit && W.dir * (fx - wx) >= -6 && W.dir * (wx - W.x0) >= -40) { W.hit = true; if ((gojoLift || 0) <= 14) { const h0 = hurtAt; gojoHit(CUEN_X.gbwave, now); if (hurtAt !== h0) { pStun = Math.max(pStun, now + 1200); gbFx.push({ t0: now, ms: 520, x: wx, y: gy - 24, big: true }); shakeAmp = 6; shakeUntil = now + 300; snd('finisher'); } } }
      const fade = Math.max(0, Math.min(1, (640 - e) / 160));
      for (let k = 0; k <= 36; k++) { const dd = k * 2, x = fx - W.dir * dd, h = Math.max(1, Math.round(15 * Math.pow(1 - dd / 72, 1.3) * (0.78 + 0.22 * Math.sin(x * 0.55 - now / 55 + W.seed)))), X = Math.round(cx + x - wx); ctx.globalAlpha = fade * (0.5 + 0.5 * (1 - dd / 72)); ctx.fillStyle = '#3a1a6e'; ctx.fillRect(X, gy + 2 - h, 2, h); ctx.fillStyle = '#7a2bff'; ctx.fillRect(X, gy + 2 - Math.round(h * 0.7), 2, Math.round(h * 0.7)); ctx.fillStyle = '#e6c8ff'; ctx.fillRect(X, gy + 2 - h, 2, Math.max(1, Math.round(h * 0.18))); }
      ctx.globalAlpha = fade * 0.35; ctx.fillStyle = '#b06bff'; const gx0 = Math.round(cx + Math.min(W.x0, fx) - wx) - 20; ctx.fillRect(gx0, gy + 2, Math.round(Math.abs(fx - W.x0)) + 40, 2);
      ctx.globalAlpha = fade; ctx.fillStyle = '#f0dcff'; for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(cx + fx - wx + W.dir * Math.random() * 60), Math.round(gy - 2 - Math.random() * 20), 1, 1); ctx.globalAlpha = a0;
    }
  }
  if (d.ko < 0) {      // everything that sits on his picture: turned over about his middle column, drawn as when you play him with hx0 = -32 (the left edge of his picture)
    ctx.save(); ctx.translate(sx, 0); ctx.scale(face, 1);
    const rec = d.gbPic && GB_RDM.get(d.gbPic), lg = gojoLift; gojoLift = lift;
    if (rec) { gbRodPow = a && a.type === 'gbult' ? Math.min(1, Math.max(0, (now - a.at - 420) / 1680)) : 0; gbRodTip = gbRodPow; gbRodDraw(now, 0, rec); gbRodPow = 0; gbRodTip = 0; }
    if (rec && a && a.type === 'gbult') { const e = now - a.at; if (e >= 420 && e < 2260) { const u = e < 2100 ? Math.pow((e - 420) / 1680, 0.8) : 1 - (e - 2100) / 160, R = (3 + 19 * Math.max(0, u)) * (1 + 0.06 * Math.sin(now / 70)), X = Math.round(-32 + rec[2]), Y = Math.round(hy0 + rec[3] + 9); gbenDisc(ctx, X, Y, Math.round(R + 7), '#7a2bff', 0.14); gbenDisc(ctx, X, Y, Math.round(R + 3.5), '#9a55ff', 0.24); gbenDisc(ctx, X, Y, Math.round(R), '#b06bff', 0.8); gbenDisc(ctx, X, Y, Math.round(R * 0.65), '#e6c8ff', 0.95); gbenDisc(ctx, X, Y, Math.max(1, Math.round(R * 0.32)), '#ffffff', 1); ctx.globalAlpha = 0.75; ctx.fillStyle = '#e6c8ff'; for (let i = 0; i < 14; i++) { const an = now / 600 + i * 0.4488, L = R * (1.25 + 0.5 * ((i * 7) % 5) / 5); for (let q = R; q < L; q += 1) ctx.fillRect(Math.round(X + Math.cos(an) * q), Math.round(Y + Math.sin(an) * q), 1, 1); } ctx.globalAlpha = a0; } }
    gojoLift = lg;
    if (d.gbMode === 'cards' && !a) { const pu = 0.5 + 0.5 * Math.sin(now / 200); for (let i = 0; i < 3; i++) { const X = -32 + 44 + i * 2, Y = Math.round(hy0 + 26 - i * 2 + Math.sin(now / 300 + i) * 1.5); gbenDisc(ctx, X + 3, Y + 5, 7, '#7a2bff', 0.12 + 0.1 * pu); ctx.globalAlpha = 1; ctx.drawImage(GB_CIMG[0][i], X, Y); } }      // (cards mode: three cards fanned in his hand, with their purple aura)
    if (a && a.type === 'gbrip' && a.R0 !== undefined) {      // the scrap: from the hem to the hand, in the fingers, and from the hand to your face
      const e = now - a.at, T0 = a.R0 + 170, f = u => Math.max(0, Math.min(1, u)); let X = null, Y = 0, gl = 0.5; const hx0 = -32, you = (wx - d.x) * face;
      if (e >= T0 && e < a.R0 + 330) { const u = f((e - T0) / 160); X = hx0 + 41 + 3 * u; Y = hy0 + 35 - 12 * u; }
      else if (e >= a.R0 + 330 && e < a.P0) { X = hx0 + 44; Y = hy0 + 23; gl = 0.6 + 0.25 * Math.sin(e / 45); }
      else if (e >= a.P0 && e < a.P0 + 100) { const u = f((e - a.P0) / 100); X = hx0 + 44 + (you - 5 - hx0 - 44) * u; Y = hy0 + 23 + (gy - 47 - hy0 - 23) * u; gl = 0.9; }
      if (X !== null) { X = Math.round(X); Y = Math.round(Y); gbenDisc(ctx, X, Y, 4, '#7a2bff', 0.35 * gl); gbenDisc(ctx, X, Y, 3, '#ff5cd6', 0.55 * gl); gbenDisc(ctx, X, Y, 2, '#ffd0f4', 0.8); ctx.globalAlpha = 1; ctx.fillStyle = '#5a5a22'; ctx.fillRect(X - 1, Y, 3, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1); }
    }
    if (a && a.type === 'gbcharge' && a.W0 !== undefined) {      // his hand charged with purple energy
      const e = now - a.at;
      if (e >= a.W0 && e < a.H0 + 230) { const up = e < a.H0, u = up ? (e - a.W0) / 480 : 1 - (e - a.H0 - 45) / 185, hx0 = -32, hx = up ? hx0 + 27 : hx0 + (e < a.H0 + 130 ? 50 : 47), hy = up ? hy0 + 22 : hy0 + (e < a.H0 + 130 ? 13 : 12), r = Math.max(1, Math.round(2 + 10 * Math.max(0, Math.min(1, u)) + Math.sin(e / 40))), X = Math.round(hx), Y = Math.round(hy);
        gbenDisc(ctx, X, Y, r + 3, '#3a1070', 0.4); gbenDisc(ctx, X, Y, r + 1, '#7a2bff', 0.55); gbenDisc(ctx, X, Y, Math.max(1, r - 2), '#b06bff', 0.7); gbenDisc(ctx, X, Y, Math.max(1, r - 5), '#ffffff', 0.9);
        ctx.globalAlpha = 1; for (let i = 0; i < 7; i++) { const tt = e / 90 + i * 0.9, rr = r + 4 + (i % 3) * 2; ctx.fillStyle = i % 2 ? '#e6c8ff' : '#b06bff'; ctx.fillRect(Math.round(X + Math.cos(tt) * rr), Math.round(Y + Math.sin(tt) * rr * 0.8), 1, 1); } }
    }
    ctx.restore(); ctx.globalAlpha = a0;
  }
  if (!(vs && vs.me === GB_WHO) && gbFx.length) {      // the bursts (his rip blast, his hard punch, a card that is stopped, the wave): the same drawing as gbFront's; when you play Gambit yourself gbFront draws them
    gbFx = gbFx.filter(q => now >= q.t0 && now - q.t0 < q.ms);
    for (const q of gbFx) {
      const u = (now - q.t0) / q.ms, X = Math.round(cx + q.x - wx), Y = q.y;
      if (q.tear) { ctx.globalAlpha = 1 - u; for (let i = 0; i < 6; i++) { const an = i * 1.1 + 0.4, rr = 2 + 7 * u * (1 + (i % 3) * 0.4); ctx.fillStyle = i % 2 ? '#5a5a22' : '#8a8a3a'; ctx.fillRect(Math.round(X + Math.cos(an) * rr), Math.round(Y + Math.sin(an) * rr), 1, 1); } ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 2, Y, 5, 1); continue; }
      const R = q.small ? 11 : q.big ? 26 : 18, ee = 1 - (1 - u) * (1 - u);
      if (u < 0.3) gbenDisc(ctx, X, Y, Math.round(R * 0.6 * (1 - u / 0.3) + 2), '#ffffff', 1 - u / 0.3);
      gbenDisc(ctx, X, Y, Math.round(R * 0.5 * ee), '#ff5cd6', 0.45 * (1 - u)); gbenDisc(ctx, X, Y, Math.round(R * 0.35 * ee), '#b06bff', 0.55 * (1 - u));
      for (let i = 0; i < 3; i++) gbRing(X, Y, R * ee * (0.55 + 0.25 * i), R * ee * (0.55 + 0.25 * i) * 0.7, ['#ffffff', '#ff8fe0', '#7a2bff'][i], (1 - u) * 0.9);
      ctx.globalAlpha = 1 - u; ctx.fillStyle = q.big ? '#e6c8ff' : '#ffd0f4';
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + 0.2, l0 = R * 0.3 * ee, l1 = R * (0.7 + 0.5 * ((i * 7) % 3) / 3) * ee; for (let s = l0; s < l1; s += 2) ctx.fillRect(Math.round(X + Math.cos(an) * s), Math.round(Y + Math.sin(an) * s * 0.85), 1, 1); }
      for (let i = 0; i < 14; i++) { const an = i * 0.9 + 0.3, sp = R * (0.8 + (i % 4) * 0.25) * ee, gr = 10 * u * u; ctx.fillStyle = i % 3 ? '#ffffff' : '#ff5cd6'; ctx.fillRect(Math.round(X + Math.cos(an) * sp), Math.round(Y + Math.sin(an) * sp * 0.8 + gr), 1, i % 2 ? 1 : 2); }
    }
    ctx.globalAlpha = a0;
  }
}
