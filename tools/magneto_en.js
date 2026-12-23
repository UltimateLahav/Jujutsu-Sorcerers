// ================================================================ v1.329 THE ENEMY MAGNETO (spliced into the page right after tools/magneto_moves.js; updateFighterVs, cuFoe, erTick, erTriggers, drawGiantNow, fatGo and srFrame call it)
// The user: "make an enemy of magneto and a fatality for the enemy and add him to normal battle". He has every move you have with him, with his own pictures (seen facing you) and the same metal:
//   his M1 (the slab thrown, pulled back from behind you, slammed down), TRUCK ROOF, METAL GRAB, METAL STORM, METAL PULL, METAL STRAP, the METAL COUNTER, his plate DASH (with the jump and crouch every enemy has), the MAGNET BLOCK against fighters with metal on them,
//   and, turned onto you as cutscenes, his ULTIMATE and his FATALITY (at low health): those two run YOUR Magneto's own code with you in the enemy's place and the picture turned round, so they are the same scenes.
// Each move is an entry of ER (tools/enemy_rest.js): d.sx = { type, at, ... }; a blow of yours stops it unless it says armor.
const MGE = 'cu9';
const mgeOn = () => !!vs && vs.foe === MGE;
const mgeDir = d => d.x >= wx ? -1 : 1;      // (from him to you)
const mgeHand = d => ({ x: d.x + mgeDir(d) * 24, y: gy - 46 - (d.airH || 0) });
const mgeScr = (x, cx) => Math.round(cx + x - wx);
function mgePic(set, fi, lift) { const a = CU_GAME[9][set], src = a[Math.max(0, Math.min(a.length - 1, Math.floor(fi)))]; return { src: vs.inv ? invOf(src) : src, info: CUEN_INFO, lift: lift || 0 }; }
const mgeCrossed = (a, b, x, r) => (a - x) * (b - x) <= 0 || Math.abs(b - x) <= r;      // (a piece that flies passed x this frame: a slow frame cannot skip over you)
const mgeShake = (now, ms, amp) => erShake(now, ms, amp);
function mgeThrowMe(now, dir, lift, v) { gAir = airMake(now, lift, Math.sqrt(2 * AIR_G * 34), AIR_G, 'up'); wxv = dir * v; pStun = 0; hurtK = AIR_RX; hurtAt = now; snd('concboom'); snd('swing', 3); puff(wx, 8); spark(wx, gy - 30, 16, ['#ffffff', '#9fd8ff', '#c6cfdd'], true, dir); mgeShake(now, 250, 4); hitStop(70); say('THROWN!', wx, '#9fd8ff', 9, now); }
let mgeTie = null;      // (his METAL STRAP on you: { t0, vs, x, dir, on, out, at })

// ---------------------------------------------------------------- his M1: the slab out of the floor, thrown past you, pulled back into you from behind, then lifted and slammed down on you (8 / 10 / 14, the higher grades go further into the chain)
erAdd('mgm1', { who: MGE, gi: 0, cd: 0, dur: 3200, p: 0, ok: () => false,      // (never chosen by chance: it is his basic attack, mgeBrain starts it)
  start(S, d) { S.P = { x: d.x + mgeDir(d) * 30, y: gy + 2, rot: 0, k: 0, at: S.at, r: 9 }; gritAt(S.P.x, 8, 90, 0); puff(S.P.x, 5); snd('twbreak', 1); mgeShake(S.at, 120, 2); },
  tick(S, d, c) {
    const now = c.now, P = S.P, e = now - P.at, dir = mgeDir(d), next = k => { P.k = k; P.at = now; P.x0 = P.x; P.y0 = P.y; }, end = () => { mgShatter(P.x, Math.min(P.y, gy - 4), 8); eSpEnd(d, now); };
    if (P.k === 0) { const u = mgU(e, 0, 260); P.x = d.x + dir * 30; P.y = gy + 2 - 44 * mgBack2(u); P.rot = u * 2.4; if (e >= 260) { next(1); P.tx = wx + dir * 42; snd('swing', 2); } }
    else if (P.k === 1) {      // thrown at you
      const L = P.tx - P.x0, u = Math.min(1, e / Math.max(160, Math.abs(L) / 0.5)), px = P.x; P.x = P.x0 + L * u; P.y = P.y0 + (gy - 40 - P.y0) * u - Math.sin(u * Math.PI) * 10; P.rot += c.dt * 16 * dir;
      if (!P.hit1 && mgeCrossed(px, P.x, wx, 10) && (gojoLift || 0) < 30) { P.hit1 = true; erHit(erNum('mgm1a', 8, 26, {}), now); spark(wx, gy - 34, 8, ['#ffffff', '#c6cfdd'], false, dir); }
      if (u >= 1) { if (vs.gi >= 1) next(2); else end(); }
    } else if (P.k === 2) { P.y = P.y0 + Math.sin(e / 130) * 2.5; P.rot += c.dt * 2; if (e >= 300) { next(3); snd('swing', 2); } }
    else if (P.k === 3) {      // pulled back, from behind you
      const u = mgEase(mgU(e, 40, 400)), px = P.x; P.x = P.x0 + (d.x + dir * 20 - P.x0) * u; P.y = P.y0 + (gy - 36 - P.y0) * Math.sin(u * Math.PI * 0.8) + (gy - 72 - P.y0) * u * u; P.rot -= c.dt * 18 * dir;
      if (!P.hit2 && e > 60 && u < 0.97 && mgeCrossed(px, P.x, wx, 10) && (gojoLift || 0) < 30) { P.hit2 = true; erHit(erNum('mgm1b', 10, 30, { nb: true }), now); spark(wx, gy - 34, 8, ['#ffffff', '#c6cfdd'], false, -dir); }
      if (e >= 420) { if (vs.gi >= 2) next(4); else end(); }
    } else {      // up over you, a moment, straight down
      if (e < 220) P.tx = wx;
      if (e < 300) { const u = mgEase(mgU(e, 0, 300)); P.x = P.x0 + (P.tx - P.x0) * u; P.y = P.y0 + (gy - 92 - P.y0) * u; P.r = 9 + 5 * u; P.rot += c.dt * 9; }
      else if (e < 500) { P.x = P.tx; P.y = gy - 92 + Math.sin(e / 20); P.rot += c.dt * 24; P.r = 14; }
      else { const u = mgIn(mgU(e, 500, 590)); P.x = P.tx; P.y = gy - 92 + 86 * u; P.rot += c.dt * 6;
        if (u >= 1) { if (Math.abs(wx - P.x) <= 22 && (gojoLift || 0) < 30) erHit(erNum('mgm1c', 14, 14, { nb: true, heavy: true }), now); mgShatter(P.x, gy - 4, 14); gritAt(P.x, 12, 130, 0); shockAt(P.x, 120, 60, 0.7); puff(P.x, 9); snd('land', 2); mgeShake(now, 260, 5); eSpEnd(d, now); } }
    }
  },
  look(S, d, t) { const k = S.P.k, e = pnow() - S.P.at; if (k <= 1) return mgePic('bl', t / 17); if (k === 2) return mgePic('bl', 14); if (k === 3) return mgePic('bl', 14 - e / 30); return e < 500 ? mgePic('jump', 3 + e / 45, 6) : mgePic('cr', 5); },
  front(S, d, t, now, cx) { const P = S.P, X = mgeScr(P.x, cx), Y = Math.round(P.y), h = mgeHand(d); mgGlow(X, Y, Math.round(P.r + 4), 0.2); if (P.k !== 1) mgArcLine(mgeScr(h.x, cx), Math.round(h.y), X, Y, now, 0.6); mgMetal(MG_SLAB, X, Y, P.rot, P.r / 9); } });

// ---------------------------------------------------------------- TRUCK ROOF: a truck behind him, its roof torn off and thrown at you (28, you are flung; jump high or dash)
erAdd('mgroof', { who: MGE, gi: 1, cd: 9000, dur: 2700, p: 0.35, ok: (d, ag) => ag >= 40 && ag <= 260,
  start(S, d) { const x = d.x - mgeDir(d) * 34; S.T = { t0: S.at, x, roof: { x, y: gy - 52, rot: 0, thrown: false, fall: false } }; snd('dash', 1); },
  tick(S, d, c) {
    const now = c.now, t = c.t, T = S.T, R = T.roof, dir = mgeDir(d); if (!R) return;
    if (R.fall) { R.vy += 420 * c.dt; R.x += R.vx * c.dt; R.y += R.vy * c.dt; R.rot += c.dt * 6; if (R.y >= gy - 3) { mgShatter(R.x, gy - 3, 10); puff(R.x, 6); snd('land', 1); T.roof = null; } }
    else if (R.thrown) { const e = now - R.t0, L = R.tx - R.x0, dur = Math.max(160, Math.abs(L) / 0.55), u = Math.min(1.25, e / dur), px = R.x; if (e < dur * 0.5) R.tx = wx; R.x = R.x0 + (R.tx - R.x0) * u; R.y = R.y0 + (gy - 34 - R.y0) * Math.min(1, u) - Math.sin(Math.min(1, u) * Math.PI) * 6; R.rot += c.dt * 15 * dir;
      if (!R.tried && mgeCrossed(px, R.x, wx, 18) && (gojoLift || 0) < 34) { R.tried = true; if (erHit(erNum('mgroof', 28, 120, { nb: true, heavy: true }), now)) { eSpLaunch(dir, 300, 30); R.fall = true; R.vx = -dir * 40; R.vy = -120; mgShatter(R.x, R.y, 14); snd('concboom'); flash(now, 90, 0.25); mgeShake(now, 340, 6); hitStop(90); } }
      if (!R.fall && u >= 1.25) { R.fall = true; R.vx = dir * 160; R.vy = 0; } }
    else if (t < 240) { R.x = T.x; R.y = gy - 52; }
    else if (t < 660) { R.x = T.x + (Math.floor(t / 30) % 2 ? 1 : -1) * (t > 440 ? 2 : 1); R.y = gy - 52 - 3 * mgU(t, 440, 660); if (Math.random() < 0.35) spark(T.x - 24 + Math.random() * 48, gy - 49, 3, ['#ffffff', '#ffd34d', '#ff9a3a'], false, Math.random() < 0.5 ? 1 : -1); if (!S.tore && t >= 440) { S.tore = true; snd('twbreak', 3); mgeShake(now, 220, 3); } }
    else if (t < 1250) { const u = mgEase(mgU(t, 660, 960)), hx = d.x + dir * 8, hy = gy - 80; R.x = T.x + (hx - T.x) * u; R.y = gy - 55 + (hy - (gy - 55)) * u + (t > 960 ? Math.sin(t / 90) * 1.5 : 0); R.rot = 0.18 * u * dir; }
    else { R.thrown = true; R.t0 = now; R.x0 = R.x; R.y0 = R.y; R.tx = wx; snd('swing', 3); snd('dash', 1); }
  },
  look(S, d, t) { if (t < 240) return mgePic('bl', t / 16); if (t < 660) return mgePic('bl', 12 + (Math.floor(t / 60) % 2)); if (t < 1250) return mgePic('jump', 7 + (t / 90) % 3, Math.round(8 * mgEase(mgU(t, 660, 920)))); if (t < 1500) return mgePic('jump', 4 + 4 * mgU(t, 1250, 1400), Math.round(8 * (1 - mgU(t, 1250, 1450)))); return mgePic('bl', 14 - (t - 1500) / 30); },
  front(S, d, t, now, cx) { const keep = mgTruck; mgTruck = S.T; mgTruckDraw(now, cx); mgRoofDraw(now, cx); mgTruck = keep; const R = S.T.roof; if (R && !R.thrown && !R.fall && t > 120) { const h = mgeHand(d); mgArcLine(mgeScr(h.x, cx), Math.round(h.y), mgeScr(R.x, cx), Math.round(R.y), now, 0.7); } } });

// ---------------------------------------------------------------- METAL STORM: the ground lifts, the metal comes out of it and flies at you one piece after the other (3 each, the girder 10)
erAdd('mgstorm', { who: MGE, gi: 2, cd: 13000, dur: 2300, p: 0.3, ok: (d, ag) => ag >= 40 && ag <= 300,
  start(S, d) { const P = [], N = 10; for (let i = 0; i < N; i++) { const big = i === N - 1, x = d.x - 46 + i * 11 + (Math.random() - 0.5) * 8; P.push({ state: 'ground', i, big, x0: x, x, y: gy + 4, rot: Math.random() * 6, kind: big ? 3 : i % 3, at: 90 + i * 38, hx: d.x - 30 + (i % 6) * 12, hy: gy - 92 - (i >= 6 ? 12 : 0) }); } P.t0 = S.at; S.P = P; snd('twbreak', 3); mgeShake(S.at, 380, 3); gritAt(d.x, 14, 130, 0); shockAt(d.x, 90, 40, 0.6); say('METAL STORM!', d.x, '#9fd8ff', 8, S.at); },
  tick(S, d, c) {
    const now = c.now, t = c.t, dir = mgeDir(d);
    for (const q of S.P) {
      if (q.state === 'done') continue;
      if (q.state === 'ground') { if (t >= q.at) { q.state = 'rise'; q.t1 = now; puff(q.x0, 3); gritAt(q.x0, 6, 90, 0); } }
      else if (q.state === 'rise') { const u = mgEase(Math.min(1, (now - q.t1) / 420)); q.x = q.x0 + (q.hx - q.x0) * u; q.y = gy + 4 + (q.hy - gy - 4) * u; q.rot += c.dt * 5; if (now - q.t1 >= 420) q.state = 'hover'; }
      else if (q.state === 'hover') { q.x = q.hx + Math.cos(now / 190 + q.i) * 3; q.y = q.hy + Math.sin(now / 150 + q.i * 1.7) * 3; q.rot += c.dt * 3; if (t >= 950 + q.i * 90) { q.state = 'fly'; const tx = wx + Math.random() * 12 - 6, ty = gy - 26 - Math.random() * 24, L = Math.hypot(tx - q.x, ty - q.y) || 1; q.vx = (tx - q.x) / L * 520; q.vy = (ty - q.y) / L * 520; snd('swing', q.i % 3); } }
      else { const px = q.x; q.x += q.vx * c.dt; q.y += q.vy * c.dt; q.rot += c.dt * 18;
        if (q.y > gy - 62 && (gojoLift || 0) < 34 && mgeCrossed(px, q.x, wx, 10)) { if (erHit(q.big ? erNum('mgstormb', 10, 90, { heavy: true }) : erNum('mgstorm', 3, 8, {}), now) && q.big) { mgeShake(now, 260, 5); hitStop(70); } mgShatter(q.x, q.y, q.big ? 10 : 3); q.state = 'done'; }
        else if (q.y >= gy - 3 || Math.abs(q.x - d.x) > 340) { mgShatter(q.x, gy - 4, 4); q.state = 'done'; } }
    }
  },
  look(S, d, t) { if (t < 300) return mgePic('ci', (t / 60) % 12); if (t < 560) return mgePic('cr', 14 - (t - 300) / 17); if (t < 900) return mgePic('jump', 6 + (t / 80) % 3, Math.round(5 * mgEase(mgU(t, 560, 800)))); return mgePic('bl', t < 1900 ? 14 - (Math.floor(t / 70) % 2) * 3 : 14 - (t - 1900) / 15, Math.round(5 * (1 - mgU(t, 1900, 2200)))); },
  front(S, d, t, now, cx) { mgStormDraw(now, cx, S.P, mgeHand(d), mgeScr(d.x, cx)); } });

// ---------------------------------------------------------------- METAL PULL: he takes hold of the metal on your clothes, drags you through the air and throws you back (18)
erAdd('mgpull', { who: MGE, gi: 2, cd: 10000, dur: 900, p: 0.3, armor: true, ok: (d, ag, now) => ag >= 40 && ag <= 240 && erGrabOk(now, 40),
  start() { snd('dash', 1); },
  tick(S, d, c) {
    const t = c.t, now = c.now, dir = mgeDir(d);
    if (!S.tried && t >= 180) { S.tried = true; if (c.ag <= 250 && erGrabOk(now, 40)) { S.got = true; S.from = wx; S.lift0 = gojoLift || 0; say('PULLED!', wx, '#9fd8ff', 8, now); snd('smack', 1); } else say('MISS', d.x + dir * 30, '#9a9aa8', 8, now); }
    if (S.got && !S.thrown) { const u = mgEase(mgU(t, 200, 500)); S.h = S.lift0 + (30 - S.lift0) * u + Math.sin(u * Math.PI) * 6; erHold(now, S.from + (d.x + dir * 26 - S.from) * u, S.h);
      if (t >= 680) { S.thrown = true; erDmg(18, now, AIR_RX); mgeThrowMe(now, dir, S.h, 500); } }
  },
  look(S, d, t) { return t < 180 ? mgePic('jump', 4 + t / 45) : t < 680 ? mgePic('bl', 14 - (t > 500 ? Math.floor(t / 60) % 2 : 0) * 2) : mgePic('bl', 14 - (t - 680) / 18); },
  front(S, d, t, now, cx) { if (!S.got || S.thrown) return; const h = mgeHand(d), EX = Math.round(cx), EY = gy - 34 - Math.round(gojoLift || 0); mgArcLine(mgeScr(h.x, cx), Math.round(h.y), EX + 4, EY, now, 0.9); for (let i = 0; i < 5; i++) { const px = EX - 6 + (i * 5) % 13, py = EY - 16 + i * 8; ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, 2, 2); ctx.fillStyle = '#6fb8ff'; ctx.fillRect(px + 2, py, 3 + (Math.floor(now / 60 + i) % 3), 1); } } });

// ---------------------------------------------------------------- METAL GRAB: strips of metal wrap you, he drags you in and flings you back (18; a dash or a jump gets out before it closes)
erAdd('mggrab', { who: MGE, gi: 1, cd: 10000, dur: 1150, p: 0.35, armor: true, ok: (d, ag, now) => ag >= 24 && ag <= 220 && stance === 'stand' && erGrabOk(now, 4),
  start() { snd('dash', 1); },
  tick(S, d, c) {
    const t = c.t, now = c.now, dir = mgeDir(d);
    if (!S.tried && t >= 320) { S.tried = true; if (c.ag <= 250 && erGrabOk(now, 14)) { S.got = true; S.from = wx; say('GRABBED!', wx, '#9fd8ff', 8, now); snd('block'); puff(wx, 5); } else say('MISS', d.x + dir * 30, '#9a9aa8', 8, now); }
    if (S.got && !S.free) { const u = mgEase(mgU(t, 360, 700)), h = 18 * mgEase(mgU(t, 680, 860)); erHold(now, S.from + (d.x + dir * 30 - S.from) * u + (t > 760 ? (Math.floor(t / 35) % 2 ? 2 : -2) : 0), h); if (t > 380 && t < 700 && Math.random() < 0.6) spark(wx, gy - 2, 2, ['#ffffff', '#9fd8ff'], false, 1);
      if (t >= 920) { S.free = true; erDmg(18, now, AIR_RX); mgeThrowMe(now, dir, h, 500); } }
  },
  look(S, d, t) { return t < 320 ? mgePic('bl', t / 22) : t < 740 ? mgePic('bl', 14 - (Math.floor(t / 60) % 2)) : t < 920 ? mgePic('bl', 8) : t < 1050 ? mgePic('jump', 7 + (t - 920) / 60) : mgePic('bl', 14 - (t - 1050) / 15); },
  front(S, d, t, now, cx) { if (S.got) mgGripDraw(now, cx, { kind: 'grab', t0: S.at + 140, caught: true, thrown: S.free }, { x: wx, airH: gojoLift || 0, zm: 0, spin: 0 }, mgeHand(d)); } });

// ---------------------------------------------------------------- METAL STRAP: bands burst from the floor under you and pin you on your back for 2 s (8), then you burst free; move away before they close
erAdd('mgstrap', { who: MGE, gi: 2, cd: 15000, dur: 800, p: 0.35, ok: (d, ag) => ag >= 14 && ag <= 230 && stance !== 'down' && !mgeTie,
  start(S, d) { S.T = { t0: S.at, vs, x: wx, dir: wx >= d.x ? 1 : -1, out: false, at: [-6, 9, 22] }; snd('twbreak', 1); gritAt(wx, 10, 70, 0); say('STRAP', d.x, '#9fd8ff', 8, S.at); },
  tick(S, d, c) {
    const now = c.now; if (!S.done && c.t >= TIE_ON) { S.done = true; if (Math.abs(wx - S.T.x) <= 16 && erGrabOk(now, 10)) { erDmg(8, now); S.T.on = true; mgeTie = S.T; say('STRAPPED!', wx, '#9fd8ff', 8, now); snd('concboom'); snd('smack', 2); mgeShake(now, 220, 4); for (const o of S.T.at) spark(wx + S.T.dir * o, gy + 2, 6, ['#ffffff', '#c6cfdd', '#9fd8ff'], true, S.T.dir); } else say('MISS', S.T.x, '#9a9aa8', 8, now); }
  },
  look(S, d, t) { return mgePic('ci', t / 60); },
  front(S, d, t, now, cx) { if (!S.T.on) mgTieDraw(now, cx, S.T, [mgeScr(mgeHand(d).x, cx), gy - 20]); } });

// ---------------------------------------------------------------- METAL COUNTER: your blow is coming: a plate comes out of the floor between you, takes it and is thrown back (10)
erAdd('mgcounter', { who: MGE, gi: 1, cd: 5000, dur: 640, p: 0, ok: () => false, armor: true,
  start(S, d) { S.x = d.x + mgeDir(d) * 24; S.h = 4; S.rot = 0; snd('block'); snd('twbreak', 1); gritAt(S.x, 8, 90, 0); puff(S.x, 5); say('METAL!', d.x, '#9fd8ff', 8, pnow()); },
  tick(S, d, c) {
    const t = c.t, now = c.now, dir = mgeDir(d); if (t < 520) d.dodgeUntil = now + 80;      // (nothing of yours reaches him past the plate)
    if (t < 250) { S.x = d.x + dir * 24; S.h = 4 + 40 * mgEase(mgU(t, 0, 110)); }
    else if (!S.gone) { if (!S.fly) { S.fly = true; snd('swing', 3); } const px = S.x; S.x += dir * 520 * c.dt; S.rot += c.dt * 14; if (!S.tried && mgeCrossed(px, S.x, wx, 10) && (gojoLift || 0) < 34) { S.tried = true; if (erHit(erNum('mgcounter', 10, 70, {}), now)) { S.gone = true; mgShatter(S.x, gy - 30, 12); } } if (Math.abs(S.x - d.x) > 320) S.gone = true; }
  },
  look(S, d, t) { return mgePic('bl', t < 330 ? t / 10 : 14 - (t - 330) / 30); },
  front(S, d, t, now, cx) { if (!S.gone) mgShieldDraw(now, cx, { state: S.fly ? 'fly' : 'up', x: S.x, h: S.h, rot: S.rot }, mgeHand(d)); } });
function erMgTry(now, ag) {      // the enemy Magneto, when your blow is coming
  const d = dummy; if (!mgeOn() || vs.story || vs.net || vs.gi < ER.mgcounter.gi || ag > 70) return; const at = Math.max(atkAt, cuAtkAt); if (at < 0 || at === d.mgcSeen) return; d.mgcSeen = at;
  if (d.sx || d.air || d.cap || d.mv || (d.spT && now < d.spT.mgcounter) || Math.random() > 0.1 + vs.gi * 0.04) return;
  eSpStart(d, 'mgcounter', now); d.dodgeUntil = now + 200;
}

// ---------------------------------------------------------------- his ULTIMATE: turned onto you (you watch it)
erAdd('mgult', { who: MGE, gi: 4, cd: 45000, dur: 300, p: 0.25, armor: true, ok: (d, ag, now) => ag <= 230 && stance === 'stand' && erGrabOk(now, 4),
  start(S, d) { mgeCine(S.at, 'ult'); }, tick() {}, look() { return mgePic('bl', 14); } });

// ---------------------------------------------------------------- his brain between the moves (cuFoe hands over here): he keeps his distance and throws his M1
function mgeBrain(now, dt, gap, ag, toward, G) {
  const d = dummy; if (d.ai === 'rest') { if (now - d.aiAt > d.restFor && now - d.born > 900) d.ai = 'think'; else return; }
  d.walkDir = toward;
  if (gap > -4 && now >= (d.nextDecide || 0)) { d.nextDecide = now + 250; if (now >= (d.m1At || 0) && ag <= 220 && now - d.born > 1200 && Math.random() < G.aggr * 0.8) { d.m1At = now + 1800 + Math.random() * 900; eSpStart(d, 'mgm1', now); return; } }
  const move = ag > 110 ? toward : ag < 48 && G.smart >= 1 ? -toward : 0;
  if (move) { d.x += move * FOE_WALK * G.spd * dt; d.ai = 'walk'; } else d.ai = 'think';
}

// ---------------------------------------------------------------- every frame beside the moves (erTick calls it): the lean when he is hit (he has no hurt pictures), the strap on you, the shards
let mgeLast = 0;
function mgeTick(now) {
  const d = dummy, dt = Math.min(0.05, Math.max(0, (now - mgeLast) / 1000)); mgeLast = now;
  if (!mgeOn() || !d) { mgeTie = null; return; }
  if (!mgMe()) mgBitsStep(dt);
  if (d.ko < 0 && !d.air && now - d.rxAt < RX_DUR[d.rx]) { d.mgeLean = true; d.tip = -mgeDir(d) * 0.3 * Math.sin(Math.PI * Math.max(0, (now - d.rxAt) / RX_DUR[d.rx])); }
  else if (d.mgeLean) { d.mgeLean = false; d.tip = 0; }
  const T = mgeTie; if (!T) return;
  if (T.vs !== vs || vs.ph !== 'fight' || d.ko >= 0) { mgeTie = null; return; }
  if (now - T.t0 < TIE_OUT) { erHold(now, T.x, 0); erFlat(now); return; }
  mgeTie = null; for (const o of T.at) mgShatter(T.x + T.dir * o, gy - 8, 5); snd('twbreak', 3); snd('concboom'); mgeShake(now, 300, 5); flash(now, 90, 0.2); shockAt(T.x, 120, 60, 0.6); spark(T.x, gy - 14, 30, ['#ffffff', '#ffe9a0', '#c6cfdd'], true, 1); say('BROKE FREE!', T.x, '#ffe9a0', 8, now);      // (you get up by yourself: the end of the fall)
}
function mgeFront(now) {      // after your picture is drawn (drawGiantNow): everything of his that is over you
  const d = dummy; if (!mgeOn() || !d) return; const cx = Math.round(VW / 2), S = d.sx;
  if (d.mv && /dash/.test(d.mv.t)) { const X = mgeScr(d.x, cx), Y = gy + 1; mgGlow(X, Y + 3, 10, 0.2); mgPoly([[-18, -2], [18, -2], [14, 5], [-13, 5]], MG_C.edge, X, Y, 0); mgPoly([[-17, -1], [17, -1], [13, 3], [-12, 3]], MG_C.mid, X, Y, 0); ctx.fillStyle = MG_C.hi; ctx.fillRect(X - 17, Y - 1, 34, 1); }      // (his plate DASH)
  if (S && ER[S.type] && ER[S.type].front) ER[S.type].front(S, d, now - S.at, now, cx);
  if (mgeTie) mgTieDraw(now, cx, mgeTie);
  if (!mgMe()) mgBitsDraw(cx);
  if (d.ai === 'block' && MG_METAL.includes(vs.me) || d.ai === 'block' && vs.me === MGE) { const h = mgeHand(d), X = mgeScr(h.x, cx), Y = Math.round(h.y), p = (now / 140) % 3; ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,200,255,0.6)'; ctx.beginPath(); ctx.arc(X, Y, 8 + p * 3, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); ctx.restore(); }      // (the MAGNET BLOCK against metal)
}

// ---------------------------------------------------------------- his ULTIMATE and his FATALITY on you: your Magneto's own scenes (mgUltStep / mgFatStep) with a stand-in for you where the enemy was, and the whole picture turned round
function mgeCine(now, kind) {
  const d = dummy, g = CU_GAME[9]; if (!d || !g || !g.bl) return false;
  cineClear(); closeSettings(); if (mgMe()) mgReset(); stickDown = false; d.ai = 'rest'; d.pull = null; d.vx = 0; d.sx = null; d.fa = null; d.mv = null; d.held = null; d.tip = 0; mgeTie = null; vs.catHold = 0;      // (your own Magneto's metal is dropped)
  slowAt = -1e9; slowFin = false; stopMs = 0; cuAtkAt = cuJumpAt = -1; cuDash = null; cuShots = []; cuAtkQ = cuLpQ = 0; blkAt = blkEnd = -1; stance = 'stand'; gojoLift = 0; $('pad').classList.add('cine'); $('hud').classList.add('cine'); snd(kind === 'fat' ? 'fatalstart' : 'domainstart');
  const V = { x: wx + Math.max(26, Math.min(kind === 'fat' ? FAT_RANGE : 200, Math.abs(d.x - wx))), air: null, airH: 0, ko: -1 };
  const M = kind === 'fat' ? { kind: 'fat', t0: now, last: now, te: 0, vs, lift: 0, hit: {}, ex0: V.x, iron: [], n: 0, drops: [], splats: [] } : { kind: 'ult', t0: now, vs, lift: 0, from: V.x, ev: 0, cuts: 0, onHit: (dm, at) => { sr.dmg += dm; sr.hurtAt = at; } };
  if (kind === 'ult') { mgRod = null; mgDrops.length = 0; mgM = null; mgSh = null; mgQ = 0; }
  mgBits.length = 0; sr = { enf: 9, mge: kind, M, V, dmg: 0, hurtAt: -1e9, pic: null, K: yfKit(vs.me, true), wx0: wx, x0: d.x, last: now };
  return true;
}
function mgeAsHim(s, fn) { const kS = mgS, kD = dummy; mgS = s.M; dummy = s.V; try { return fn(); } finally { if (mgS) s.M = mgS; else s.over = true; mgS = kS; dummy = kD; } }      // (run a piece of your Magneto's code as him, on the stand-in for you)
function mgeVictim(s, now, cx) {      // you: your own picture, held in the air, turned, near or far, tipped onto your back, and facing him
  const V = s.V, u = (now - s.hurtAt) / 260, P = enfVic(s, now, u >= 0 && u < 1 ? ['rx', 3, u] : ['idle']), src = P.src, info = P.info, hx = info.cx - info.x0, top = info.top || 0;
  const X = Math.round(cx + V.x - wx), lift = s.mge === 'fat' ? s.M.h || 0 : V.airH || 0; if (!src || !src.width) return;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(X - 9, gy + 3, 18, 2);
  ctx.save(); ctx.translate(X, gy + 2 - Math.round(lift));
  if (V.tip) { ctx.translate(0, -5); ctx.rotate(V.tip); ctx.translate(0, 5); }
  if (V.zm) ctx.scale(V.zm, V.zm);
  if (V.spin) { ctx.translate(0, -30); ctx.rotate(V.spin); ctx.translate(0, 30); }
  ctx.scale(-1, 1); ctx.drawImage(src, -hx, -62 - top); ctx.restore();
}
function mgeCineFrame(now, dt) {
  const s = sr, cx = Math.round(VW / 2), fat = s.mge === 'fat', g = CU_GAME[9];
  keyL = keyR = padL = padR = jumpReq = atkReq = crReq = lpReq = dashReq = ceReq = domReq = blockHeld = false; fatReq = 0; cuAtkQ = cuLpQ = 0;
  dt = Math.min(0.05, dt || 0.016); wx = s.wx0; gojoLift = 0; popups.length = 0; mgBitsStep(dt);
  mgeAsHim(s, () => { if (fat) { if (s.M.te + 60 >= MF_END) s.over = true; else s.pic = mgFatStep(g, now, s.M) || s.pic; } else s.pic = mgUltStep(g, now, dt, now - s.M.t0) || s.pic; });
  popups.length = 0;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  ctx.translate(VW, 0); ctx.scale(-1, 1);      // (turned round: he is on the right, facing you)
  if (now < shakeUntil && !SET.lite) ctx.translate(Math.round((Math.random() * 2 - 1) * shakeAmp), Math.round((Math.random() * 2 - 1) * shakeAmp));
  const kS = mgS, kD = dummy; mgS = s.M; dummy = s.V;
  try {
    const cam = fat ? mgCam() : null; if (cam) { ctx.translate(cam.px, cam.py); ctx.scale(cam.Z, cam.Z); ctx.translate(-cam.fx, -cam.fy); }
    drawBackdrop(now); mgeVictim(s, now, cx);
    const pic = s.pic || g.frames[0]; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(cx - 9, gy + 3, 18, 2); ctx.drawImage(vs.inv ? invOf(pic) : pic, cx - 32, gy - 61 - (s.M.lift || 0));
    if (fat) mgFatFront(now, cx); else { mgGripDraw(now, cx); mgRodDraw(now, cx); }
    mgBitsDraw(cx); drawSparks(now, dt);
  } finally { mgS = kS; dummy = kD; }
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!fat) { const bh = Math.round(VH * 0.14 * mgU(now - s.M.t0, 0, 400)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  ctx.restore();
  if (fat) mgeAsHim(s, () => mgPost(now, cx));
  if (s.over) mgeCineEnd(now);
}
function mgeCineEnd(now) {
  const s = sr; wx = s.wx0; srReset(); blackUntil = now + 400; mgBits.length = 0; mgRod = null; mgDrops.length = 0; if (!vs || vs.ph !== 'fight') return;
  if (s.mge === 'fat') { vs.hp = 0; vs.sh = 0; vs.hitAt = now; endRound('enemy', 'fatal', now); return; }      // (you are out and he wins the round)
  const d = dummy; d.x = wx + (s.x0 >= wx ? 1 : -1) * 90; d.sx = null; d.ai = 'rest'; d.aiAt = now; d.restFor = 1400; d.spNext = now + 2600; d.m1At = now + 2200;      // the ULTIMATE: you land a few steps from him, with the damage of its blows
  if (s.dmg) { const n = Math.max(1, Math.round(s.dmg * GRADES[vs.gi].dmg)); vsHurt(n, now); say('' + n, wx, '#ff9a5a', 8, now); hurtK = 1; hurtAt = now; snd('hurt', 1); }
}
