// ================================================================ v1.321 FLASH'S OTHER MOVES AS THE ENEMY (this file is spliced into the page right after Gambit's enemy code; flenTry, flenAct and flenLook of the Flash enemy hand over to it)
// The user: "Add everything that the enemies are missing that the user can do". The enemy Flash had his M1 chain, the UPPERCUT, the BLITZ and the SLIDE KICK. Here are the rest of what you can do when you play him, as the ENEMY's moves, with the same pictures (CU_GAME[8].bz: run, punch, bike, flurry, ak; the enemy faces left and drawDummy turns them over) and numbers close to yours:
//   BICYCLE KICK (a backflip that kicks you: 6 and a throw back and up), AIR KICK (he jumps, hangs a moment and dives boots first: 14, thrown far back), AIR FLURRY (he jumps in your face and hangs there: eight bursts of punches, 24 in all, you cannot move while it lasts), the ULTIMATE (grade 3 and up, once in each round, after 10 s: six blows from the front and from behind that nothing blocks: 8, 8, 9, 9, 10 and the uppercut for 16: 60 in all) and the LAST RESORT mode (once in each round, at 15 % health, grade 3 and up: for 8 s his waits are short and he uses the BARRAGE (12 punches and the last one for 5), the TORNADO (you are thrown up and held for a second while he runs round you, then 20), the BACK BLITZ (6 and a throw) and the SLAM (8, you are put on the floor)).
// Every blow reaches you through gbenHit (gojoHit: your guard, crouch, jump, dash and the grade's damage work on it, except what is marked as unblockable). The FATALITY is not here: it has a file of its own (tools/enfat.js).
let fl2Ok = false;
function fl2Reg() {      // the numbers of the blows (cuenNum: damage, knock-back on you, { nb: nothing blocks it, heavy: the big fall })
  if (fl2Ok) return true; fl2Ok = true;
  const X = (key, dm, kn, ex) => { CUEN_X[key] = cuenK++; cuenNum(CUEN_X[key], dm, kn, ex); };
  X('flbike', 6, 50, {}); X('flak', 14, 95, { heavy: true }); X('flfu', 3, 6, {});
  X('flu8', 8, 30, { nb: true }); X('flu9', 9, 30, { nb: true }); X('flu10', 10, 30, { nb: true }); X('flu16', 16, 110, { nb: true, heavy: true });
  X('flmbar', 1, 8, { nb: true }); X('flmbarE', 5, 40, { nb: true, heavy: true }); X('fltor', 20, 60, { nb: true, heavy: true }); X('flmfwd', 6, 80, { heavy: true }); X('flmslam', 8, 6, { nb: true, heavy: true });
  return true;
}
function fl2Try(now, ag, G) {      // which of his other moves starts now (true when one did); each has its own wait
  const d = dummy, S = d.sp = d.sp || {}, gi = vs.gi, ok = (k, c0) => now >= (S[k] === undefined ? d.born + (c0 || 0) : S[k]);
  if (d.flmUsed === undefined) { d.flmUsed = false; d.flmUntil = 0; d.flUlt = false; }
  if (!d.flmUsed && gi >= 3 && d.hp > 0 && d.hp <= d.max * 0.15 && now - d.born > 4000) { d.flmUsed = true; d.flmUntil = now + 8000; flash(now, 180, 0.35); say('LAST RESORT!', d.x, '#ffd84a', 8, now); snd('cecrackle'); shakeAmp = 3; shakeUntil = now + 250; puff(d.x, 5); }
  const mode = now < d.flmUntil, c = [];      // (the moves that can start now: [wait key, wait ms, type])
  if (mode) {
    if (ag <= 330 && ok('mbar')) c.push(['mbar', 900, 'flmbar']);
    if (ag <= 300 && ok('mtor')) c.push(['mtor', 2200, 'flmtor']);
    if (ag <= 330 && ok('mfwd')) c.push(['mfwd', 1300, 'flmfwd']);
    if (ag <= 120 && ok('mslam')) c.push(['mslam', 1600, 'flmslam']);
  } else {
    if (gi >= 3 && !d.flUlt && now - d.born > 10000 && ag <= 330 && Math.random() < 0.3 && !dom && !fd && !ult) { d.flUlt = true; cuenStart(0, now, 'flult'); return true; }
    if (gi >= 1 && ag <= 54 && ok('bike', 2000)) c.push(['bike', 5000, 'flbike']);
    if (gi >= 1 && ag >= 70 && ag <= 300 && ok('ak', 2500)) c.push(['ak', 5500, 'flairkick']);
    if (gi >= 2 && ag <= 56 && ok('fu', 3000)) c.push(['fu', 6500, 'flflurry']);
  }
  if (!c.length || Math.random() > (mode ? 0.85 : 0.4)) return false;
  const [k, cd, type] = c[(Math.random() * c.length) | 0]; S[k] = now + cd; cuenStart(0, now, type); return true;
}
const FL2_UL = [[650, -1, 8, 'p', 'flu8'], [1000, 1, 8, 'p', 'flu8'], [1350, -1, 9, 'k', 'flu9'], [1700, 1, 9, 'p', 'flu9'], [2050, -1, 10, 'c', 'flu10'], [2650, -1, 16, 'u', 'flu16']];      // (the strikes of the ultimate: when it lands (ms), in front (-1) or behind (1) of you, damage, the kind of blow, its number)
function fl2Act(now, dt, gap, ag, toward, G, g, a, t) {      // what he does, every frame of the move
  const d = dummy, P = g.bz; if (a.init === undefined) { a.init = 1; a.x0 = d.x; a.side = d.x - wx >= 0 ? 1 : -1; if (a.type !== 'flult') { snd('dash', 0); puff(d.x, 3); } }
  if (vs.ph !== 'fight') { cuenEnd(now); return; }
  const side = a.side, front = gap * side > -4;      // (you are still in front of him)
  if (a.type === 'flbike') {
    const E1 = 100, E2 = 580, E3 = 700;
    if (t >= E1 && t < E2) { const u = (t - E1) / 480, w = Math.max(0, (u - 0.3) / 0.7), f = u < 0.3 ? 10 * u / 0.3 : 10 - 44 * w * w * (3 - 2 * w); d.x = a.x0 - side * f; if (!a.hit && u >= 0.3) { a.hit = 1; if (ag <= 54 && front && gbenHit('flbike', now, { launch: 20, stun: 0.3 })) { shakeAmp = 3; shakeUntil = now + 180; hitStop(40); spark(wx, gy - 40, 14, ['#fff9b0', '#ffe14a', '#ffffff'], true, -side); } } }
    else if (t >= E2) { d.x = a.x0 + side * 34; if (t >= E3) { snd('land', 1); puff(d.x, 3); cuenEnd(now); } }
  } else if (a.type === 'flairkick') {
    const RISE = 180, WIND = 250;
    if (t < RISE) { /* (the jump: the lift is in fl2Look) */ }
    else if (t < WIND) d.x = a.x0 + side * 4 * (t - RISE) / (WIND - RISE);
    else {
      if (a.td === undefined) { a.x1 = d.x; a.dist = Math.max(0, Math.min(208, Math.abs(d.x - wx) - 26)); a.td = Math.max(100, Math.min(260, a.dist / 800 * 1000)); }
      const u = (t - WIND) / a.td;
      if (u < 1) d.x = a.x1 - side * a.dist * Math.pow(Math.max(0, u), 1.35);
      else {
        if (a.t1 === undefined) { a.t1 = t; a.xi = d.x; a.hit = ag <= 52 && front && gbenHit('flak', now, { launch: 16, stun: 0.45 }); if (a.hit) { shakeAmp = 4; shakeUntil = now + 240; hitStop(65); flash(now, 90, 0.25); spark(wx, gy - 34, 22, ['#fff9b0', '#ffe14a', '#ffffff'], true, -side); } }
        const r = t - a.t1;
        if (a.hit) { if (r >= 60) { const u2 = Math.min(1, (r - 60) / 300); d.x = a.xi + side * 40 * (u2 * u2 * (3 - 2 * u2)); } if (r >= 460) { snd('land', 1); puff(d.x, 3); cuenEnd(now); } }
        else if (r >= 250) { snd('land', 1); puff(d.x, 3); cuenEnd(now); }
      }
    }
  } else if (a.type === 'flflurry') {
    const UP = 120, HANG = 520, END = 700;
    if (t < UP) { const goal = wx + side * 34; d.x += (goal - d.x) * Math.min(1, dt * 14); }
    else if (t < HANG) { const i = Math.floor((t - UP) / 50); if ((a.n | 0) <= i && i < 8) { a.n = i + 1; if (ag <= 58 && front) { if (gbenHit('flfu', now, { stun: 0.4 })) { spark(wx, gy - 30 - (gojoLift || 0), 6, ['#fff9b0', '#ffffff'], false, -side); shakeAmp = 1; shakeUntil = now + 60; } } } }
    else if (t >= END) { snd('land', 1); puff(d.x, 3); cuenEnd(now); }
  } else if (a.type === 'flult') {
    if (a.k === undefined) { a.k = 0; snd('cecrackle'); flash(now, 160, 0.3); say('ULTIMATE!', d.x, '#ffd84a', 8, now); }
    if (t < 450) { shakeUntil = Math.max(shakeUntil, now + 70); shakeAmp = Math.max(shakeAmp, 1 + 2 * t / 450); }
    for (let i = 0; i < FL2_UL.length; i++) {
      const s = FL2_UL[i], tt = t - (s[0] - 120);
      if (tt >= 0 && !(a['m' + i])) { a['m' + i] = 1; d.x = wx + (s[1] < 0 ? side : -side) * 28; snd('dash', 1); puff(d.x, 3); }      // (he blinks in front of you or behind you)
      if (t >= s[0] && !(a['h' + i])) { a['h' + i] = 1; const u = s[3] === 'u'; if (gbenHit(s[4], now, u ? { launch: 16, stun: 0.6 } : { stun: 0.3 })) { hitStop(u ? 80 : 40); shakeAmp = u ? 5 : 3; shakeUntil = now + (u ? 320 : 200); flash(now, u ? 200 : 110, u ? 0.5 : 0.32); spark(wx, gy - 40, u ? 30 : 18, ['#fff9b0', '#ffe14a', '#ffffff'], true, s[1] < 0 ? -side : side); if (u) snd('concboom'); } }
    }
    if (t >= 3500) cuenEnd(now);
  } else if (a.type === 'flmbar') {
    if (a.ra === undefined) { a.ra = ag > 44 ? Math.min(250, ag * 1.6) : 0; a.xa = d.x; }
    if (t < a.ra) d.x = a.xa + (wx + side * 30 - a.xa) * Math.pow(t / a.ra, 1.4);
    else { const r = t - a.ra, n = Math.floor(r / 80); a.n = a.n | 0; if (r < 1000) { while (a.n < n && a.n < 12) { a.n++; gbenHit('flmbar', now, { stun: 0.25 }); spark(wx, gy - 20 - Math.random() * 30, 3, ['#fff9b0', '#ffffff'], false, -side); } if (r % 3 < 1) { shakeAmp = 1; shakeUntil = now + 60; } } else { if (!a.e) { a.e = 1; if (gbenHit('flmbarE', now, { launch: 14, stun: 0.5 })) { hitStop(60); shakeAmp = 4; shakeUntil = now + 260; flash(now, 150, 0.35); } } if (r >= 1150) cuenEnd(now); } }
  } else if (a.type === 'flmtor') {
    if (!a.fz) { a.fz = 1; d.x = wx + side * 40; gbenHit('flmbar', now, { launch: 18, stun: 1.05 }); }
    if (t < 1000) { const ang = t / 1000 * Math.PI * 6; d.x = wx + side * 40 * Math.cos(ang); if (Math.random() < 0.4) puff(d.x, 1); }
    else { if (!a.e) { a.e = 1; d.x = wx + side * 30; if (gbenHit('fltor', now, { stun: 0.4 })) { hitStop(60); shakeAmp = 4; shakeUntil = now + 260; flash(now, 150, 0.35); spark(wx, gy - 34, 26, ['#fff9b0', '#ffe14a', '#ffffff'], true, -side); } } if (t >= 1150) cuenEnd(now); }
  } else if (a.type === 'flmfwd') {
    const E1 = 200, E2 = 450, E3 = 550;
    if (t < E1) { const u = t / E1; d.x = a.x0 + side * 36 * u * u * (3 - 2 * u); }
    else { if (a.xb === undefined) a.xb = d.x; if (t < E2) { const u = (t - E1) / (E2 - E1); d.x = a.xb + (wx + side * FL_BZG - a.xb) * Math.pow(u, 1.5); } else if (t < E3) { d.x = wx + side * FL_BZG; if (!a.hit && t >= E2 + 25) { a.hit = 1; if (ag <= 60 && gbenHit('flmfwd', now, { launch: 30, stun: 0.6 })) { hitStop(40); shakeAmp = 3; shakeUntil = now + 180; spark(wx, gy - 44, 16, ['#fff9b0', '#ffe14a', '#ffffff'], true, -side); } } } else cuenEnd(now); }
  } else if (a.type === 'flmslam') {
    if (t < 90) d.x += (wx + side * 24 - d.x) * Math.min(1, dt * 24);
    else { if (!a.hit) { a.hit = 1; if (ag <= 60 && gbenHit('flmslam', now, { stun: 0.5 })) { hitStop(50); shakeAmp = 3; shakeUntil = now + 200; spark(wx, gy - 20, 16, ['#fff9b0', '#ffe14a', '#ffffff'], true, -side); puff(wx, 5); } } if (t >= 350) cuenEnd(now); }
  } else cuenEnd(now);
}
function fl2Look(a, t, g, now) {      // the picture (and the height) of the move by the time: his own pictures
  const P = g.bz, ty = a.type, ease = u => u * u * (3 - 2 * u);
  if (ty === 'flbike') {
    if (t < 100) return { src: P.bike[0] };
    if (t < 580) { const u = (t - 100) / 480; return { src: P.bike[1 + Math.min(P.bike.length - 2, Math.floor(u * (P.bike.length - 1)))], lift: Math.round(38 * 4 * u * (1 - u)) }; }
    return { src: g.jump[t < 640 ? 10 : 11] };
  }
  if (ty === 'flairkick') {
    if (t < 180) return { src: g.jump[Math.min(5, 1 + Math.floor(t / 36))], lift: Math.round(18 * ease(t / 180)) };
    if (t < 250) return { src: P.ak[0], lift: 18 + Math.round(3 * Math.sin(Math.PI * (t - 180) / 70)) };
    const td = a.td || 150, u = (t - 250) / td;
    if (u < 1) return { src: P.ak[u < 0.3 ? 1 : 2], lift: 18 };
    const r = t - (a.t1 === undefined ? t : a.t1);
    if (a.hit) {
      if (r < 60) return { src: P.ak[3], lift: 18 };
      const u2 = Math.min(1, (r - 60) / 300);
      if (u2 < 1) return { src: P.bike[5 + Math.min(2, Math.floor(u2 * 3))], lift: Math.max(0, Math.round(18 * (1 - u2) + 22 * Math.sin(Math.PI * u2))) };
      return { src: g.jump[r < 410 ? 10 : 11] };
    }
    const u2 = Math.min(1, r / 150); if (u2 < 1) return { src: P.ak[3], lift: Math.round(18 * (1 - u2)) };
    return { src: g.jump[r < 200 ? 10 : 11] };
  }
  if (ty === 'flflurry') {
    if (t < 120) return { src: g.jump[Math.min(5, 1 + Math.floor(t / 24))], lift: Math.round(20 * ease(t / 120)) };
    if (t < 520) return { src: P.flurry[Math.floor((t - 120) / 25) % P.flurry.length], lift: 20 };
    const u = Math.min(1, (t - 520) / 180); return { src: g.jump[u < 0.6 ? 10 : 11], lift: Math.round(20 * (1 - u)) };
  }
  if (ty === 'flult') {
    for (let i = FL2_UL.length - 1; i >= 0; i--) {
      const s = FL2_UL[i], tt = t - s[0];
      if (tt >= -120) {
        if (tt < 0) return { src: P.run[Math.floor(t / 40) % 4] };
        const k = s[3];
        if (k === 'p') return { src: P.punch[Math.min(P.punch.length - 1, Math.floor(tt / 25))] };
        if (k === 'k') return { src: P.ak[tt < 70 ? 1 : tt < 180 ? 2 : 3] };
        if (k === 'c') return { src: tt < 350 ? g.atk[3][Math.floor(tt / 25) % g.atk[3].length] : P.punch[P.punch.length - 1] };
        return { src: g.atk[4][Math.min(g.atk[4].length - 1, Math.floor(tt / 40))] };
      }
    }
    return { src: P.run[Math.floor(t / 40) % 4] };
  }
  if (ty === 'flmbar') { const r = t - (a.ra || 0); return r < 0 ? { src: P.run[Math.floor(t / 40) % 4] } : { src: g.atk[3][Math.floor(r / 25) % g.atk[3].length] }; }
  if (ty === 'flmtor') return { src: P.run[Math.floor(t / 40) % 4] };
  if (ty === 'flmfwd') {
    if (t < 200) return { src: g.walk[(((Math.floor(t / 25) * -1) % g.walk.length) + g.walk.length) % g.walk.length] };
    if (t < 450) return { src: P.run[Math.floor(t / 40) % 4] };
    return { src: P.punch[Math.min(P.punch.length - 1, Math.floor((t - 450) / 25))] };
  }
  if (ty === 'flmslam') return { src: t < 90 ? P.flurry[0] : P.flurry[1], lift: 20 };
  return { src: g.frames[0] };
}
