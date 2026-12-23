// ================================================================ v1.324 THE OTHER MOVES OF THE ENEMIES GOJO, YUJI, VERITY AND THE CARTOON CAT (this file is spliced into the page right after tools/enemy_moves.js; updateFighterVs and drawDummy call it)
// The user: "Add everything that the enemies are missing that the user can do". The enemy Freddy and the fighters of the custom engine got theirs; these four had only their blows (and Verity and the Cat some of theirs). With their own pictures, and the game's own glowing orbs:
//   GOJO: LAPSE BLUE (grade 2: a blue orb in front of you drags you into it and bursts, 10), REVERSAL RED (grade 3: a red orb flies at you, 18, and hurls you back; a guard stops it, a jump over it), TELEPORT (grade 3: gone, behind you, and a blow at once), HOLLOW PURPLE (grade 5, once a round: after 1.4 s of charge a great purple orb crosses the street, 45, nothing blocks it; hit him during the charge to stop it, or dash through it) and UNLIMITED VOID (grade 6, once a round: you are held 2 s in the void while he walks in).
//   YUJI: BLACK FLASH (grade 3: he lunges and his punch cracks with black lightning, 24), PIERCING BLOOD (grade 4: a thin beam of blood, 14 and you bleed; a crouch passes under it) and SHRINE SLASHES (grade 5: four cuts across you, 5 each).
//   VERITY: RIP AND THROW (grade 3: she lunges, seizes you and flings you away, 16).
//   THE CAT: GIANT SMASH (grade 3: it swells up and pounds the ground: a shock near it throws you up, 18; a jump clears it).
// Each is a timeline d.sx = { type, at, ... }; a blow of yours that lands stops it (as for every enemy).
let eSpK = null;
const ESP = { blue: { cd: 9000, gi: 1, dur: 1100 }, red: { cd: 8000, gi: 2, dur: 900 }, tp: { cd: 10000, gi: 2, dur: 520 }, purple: { cd: 1e9, gi: 4, dur: 1900 }, void: { cd: 1e9, gi: 5, dur: 2200 }, bflash: { cd: 8000, gi: 2, dur: 700 }, pierce: { cd: 9000, gi: 3, dur: 800 }, slash: { cd: 12000, gi: 4, dur: 1000 }, rip: { cd: 10000, gi: 2, dur: 1000 }, smash: { cd: 10000, gi: 2, dur: 900 } };
function eSpReg() {      // the numbers of the new blows, made the first time (cuenNum: damage, knock-back on you, { nb, heavy })
  if (eSpK) return eSpK; eSpK = {}; const X = (k, dm, kn, ex) => { eSpK[k] = cuenK++; cuenNum(eSpK[k], dm, kn, ex); };
  X('blue', 10, 20, {}); X('red', 18, 130, { heavy: true }); X('purple', 45, 160, { nb: true, heavy: true }); X('bflash', 24, 120, { heavy: true }); X('pierce', 14, 40, {}); X('slash', 5, 8, {}); X('rip', 16, 150, { nb: true, heavy: true }); X('smash', 18, 80, { nb: true, heavy: true });
  return eSpK;
}
let eSpLastS = null;
function eSpHit(k, now) { const S = dummy && dummy.sx; if (S && S === eSpLastS) { hurtAt = -1; hurtEnd = -1e9; } const h = hurtAt; gojoHit(eSpReg()[k], now); if (hurtAt === h) return false; eSpLastS = S; return true; }      // (the next cut of the same move lands too)
const eSpLaunch = (away, v, h) => { wxv = away * v; if (!gAir) { gAir = airMake(pnow(), 0, Math.sqrt(2 * AIR_G * h), AIR_G, 'up'); hurtK = AIR_RX; } };      // (you are flung: a slide and a flight)
function eSpStart(d, type, now) {
  d.sx = { type, at: now, fired: false }; d.spT = d.spT || {}; d.spT[type] = now + ESP[type].cd; d.spNext = now + ESP[type].dur + 1500; d.ai = 'think'; d.aiAt = now; d.held = null; d.vx = 0; eSpReg();
  if (ER[type]) { if (ER[type].start) ER[type].start(d.sx, d, now); return; }
  if (type === 'tp') { puff(d.x, 8); snd('vanish'); } else if (type === 'purple') { snd('charge'); say('HOLLOW PURPLE', d.x, '#c78bff', 8, now); } else if (type === 'void') { snd('slowin'); say('UNLIMITED VOID', d.x, '#9fd8ff', 8, now); } else if (type === 'blue') snd('charge'); else if (type === 'red') snd('redfire'); else snd('swing', 3);
}
function eSpEnd(d, now) { d.sx = null; d.ai = 'rest'; d.aiAt = now; d.restFor = 450 / (0.45 + GRADES[vs.gi].aggr * 0.9); }
function eSpPick(d, now, ag, gap) {      // which move may start now (each has its grade, its distance and its wait)
  const gi = Math.max(0, Math.min(5, vs.gi)), ok = t => gi >= ESP[t].gi && now >= ((d.spT && d.spT[t]) || (t === 'purple' || t === 'void' ? d.born + 12000 : d.born + 4000)), r = Math.random, c = [];
  for (const n in ER) { const m = ER[n]; if (m.who !== vs.foe || !m.p || !ok(n) || !m.ok(d, ag, now)) continue; if (n === 'yinh' && r() < m.p) return n; if (r() < m.p) c.push(n); }
  if (c.length && r() < 0.55) return c[(r() * c.length) | 0];
  if (vs.foe === 'gojo') { if (ok('blue') && ag <= 220) c.push('blue'); if (ok('red') && ag >= 20 && ag <= 280) c.push('red'); if (ok('tp') && ag >= 40) c.push('tp'); if (ok('purple') && ag >= 30 && ag <= 320 && r() < 0.5) return 'purple'; if (ok('void') && ag <= 260 && r() < 0.35) return 'void'; }
  else if (vs.foe === 'yuji') { if (ok('bflash') && ag <= 110 && ag >= 16) c.push('bflash'); if (ok('pierce') && ag >= 70 && ag <= 300) c.push('pierce'); if (ok('slash') && ag <= 260) c.push('slash'); }
  else if (vs.foe === 'verity') { if (ok('rip') && ag <= 90) c.push('rip'); }
  else if (vs.foe === 'cat') { if (ok('smash') && ag <= 90) c.push('smash'); }
  return c.length ? c[(r() * c.length) | 0] : null;
}
function eSpBrain(now, dt, gap, ag, toward, G) {      // updateFighterVs, before the fighter's own brain: true while one of these moves is running
  const d = dummy; if (vs.story || vs.k5 || vs.tn || vs.net || !/^(gojo|yuji|verity|cat|freddy|cu3|cu7|cu9)$/.test(vs.foe) || vs.ph !== 'fight') return false;
  const S = d.sx;
  if (!S) {
    if (now < (d.spNext || d.born + 4000) || d.ai === 'attack' || d.fa || d.vact || d.cact || d.mv || d.cap || d.air || (d.vform && d.vform !== 'verity') || (dom && !(dom.rev && dom.ph === 'town')) || fd || ult || gap < -4) return false;
    d.spNext = now + 500 + Math.random() * 600; if (Math.random() > 0.25 + G.aggr * 0.3) return false; const t = eSpPick(d, now, ag, gap); if (!t) return false; eSpStart(d, t, now); return true;
  }
  const t = now - S.at, away = gap > 0 ? -1 : 1;      // (away: the direction from him to you)
  if (d.rxAt > S.at && !(ER[S.type] && ER[S.type].armor)) { eSpEnd(d, now); return false; }      // (your blow stopped it; this is asked once his reel is over, so any blow since the move began counts)
  const hand = d.x + (gap > 0 ? -16 : 16);
  if (ER[S.type]) ER[S.type].tick(S, d, { t, now, dt, gap, ag, toward, away });
  else if (S.type === 'blue') {
    if (t >= 260 && !S.ox) { S.ox = wx + (gap > 0 ? 22 : -22); S.born = now; }
    if (S.ox && !S.fired) { const pull = S.ox - wx; if (Math.abs(pull) > 2 && !(dgAt >= 0)) wx += Math.sign(pull) * Math.min(Math.abs(pull), 80 * dt); shakeUntil = Math.max(shakeUntil, now + 60); shakeAmp = Math.max(shakeAmp, 1);
      if (t >= 880) { S.fired = true; if (Math.abs(wx - S.ox) <= 26) eSpHit('blue', now); snd('concboom'); spark(S.ox, gy - 32, 18, ['#9fd8ff', '#ffffff', '#4a8cff'], true, 1); } }
  } else if (S.type === 'red') {
    if (t >= 320 && !S.rx) { S.rx = hand; S.rdir = away; snd('redfire'); }
    if (S.rx && !S.fired) { S.rx += S.rdir * 330 * dt; if (Math.abs(S.rx - wx) < 12) { S.fired = true; if ((gojoLift || 0) <= 22 && eSpHit('red', now)) { eSpLaunch(S.rdir, 380, 22); flash(now, 90, 0.2); shakeUntil = now + 220; shakeAmp = 4; } spark(S.rx, gy - 32, 16, ['#ff5a5a', '#ffd0d0', '#ffffff'], true, S.rdir); } else if (Math.abs(S.rx - d.x) > 420) S.fired = true; }
  } else if (S.type === 'tp') {
    if (t >= 220 && !S.fired) { S.fired = true; d.x = wx - (gap > 0 ? 24 : -24); puff(d.x, 8); snd('arrive'); }
    if (t >= ESP.tp.dur) { d.sx = null; d.ai = 'think'; d.aiAt = now; d.nextDecide = now; return false; }      // (and his own brain swings at once)
  } else if (S.type === 'purple') {
    if (t < 1400) { shakeUntil = Math.max(shakeUntil, now + 80); shakeAmp = Math.max(shakeAmp, 1 + 2 * t / 1400); if (Math.random() < 0.3) puff(d.x + Math.random() * 16 - 8, 1); }
    else if (!S.px) { S.px = hand; S.pdir = away; flash(now, 160, 0.3); snd('concboom'); }
    if (S.px) { S.px += S.pdir * 300 * dt; if (!S.fired && Math.abs(S.px - wx) < 26) { S.fired = true; if (!(dgAt >= 0) && eSpHit('purple', now)) { eSpLaunch(S.pdir, 420, 30); flash(now, 160, 0.4); shakeUntil = now + 450; shakeAmp = 6; } } }
  } else if (S.type === 'void') {
    if (!S.fired && t >= 200) { S.fired = true; pStun = Math.max(pStun, now + 2000); say('...', wx, '#9fd8ff', 8, now); }
    if (ag > 34) d.x += toward * 60 * dt;
  } else if (S.type === 'bflash') {
    if (t >= 120 && t < 360 && ag > 22) d.x += toward * 300 * dt;
    if (!S.fired && t >= 360) { S.fired = true; if (ag <= 40 && eSpHit('bflash', now)) { S.bolt = now; hitStop(120); flash(now, 120, 0.3); shakeUntil = now + 300; shakeAmp = 5; say('BLACK FLASH!', wx, '#ff4a5a', 9, now); } snd('concboom'); }
  } else if (S.type === 'pierce') {
    if (!S.fired && t >= 380) { S.fired = true; S.beam = now; S.bdir = away; S.bx = hand; snd('redfire'); if (ag <= 330 && stance === 'stand' && (gojoLift || 0) < 12 && eSpHit('pierce', now)) { if (dotStart('p', 'bleed', { until: now + 1500, next: now + 100 }, now)) say('BLEEDING', wx, '#ff4a5a', 8, now + 90); } }
  } else if (S.type === 'slash') {
    S.n = S.n | 0; if (S.n < 4 && t >= 300 + S.n * 130) { S.n++; if (ag <= 280 && eSpHit('slash', now)) { spark(wx, gy - 20 - Math.random() * 30, 8, ['#ffffff', '#ff2a3a'], false, away); snd('sukcut', S.n % 3); (S.cuts = S.cuts || []).push({ x: wx, y: gy - 16 - Math.random() * 34, a: Math.random() * 1.2 - 0.6, at: now }); } }
  } else if (S.type === 'rip') {
    if (t >= 100 && t < 420 && ag > 22) d.x += toward * 220 * dt;
    if (!S.fired && t >= 420) { S.fired = true; if (ag <= 36 && !(dgAt >= 0) && (gojoLift || 0) < 18) { S.got = true; pStun = Math.max(pStun, now + 420); say('SEIZED!', wx, '#ffd34d', 8, now); snd('smack', 2); } }
    if (S.got && !S.thrown && t >= 800) { S.thrown = true; if (eSpHit('rip', now)) { eSpLaunch(away, 440, 36); shakeUntil = now + 260; shakeAmp = 4; snd('concboom'); say('THROWN!', wx, '#ffd34d', 9, now); } }
  } else if (S.type === 'smash') {
    if (!S.fired && t >= 450) { S.fired = true; S.wave = now; snd('land', 2); shakeUntil = now + 380; shakeAmp = 6; puff(d.x, 10); gritAt(d.x, 14, 130, 0); shockAt(d.x, 220, 90, 0.9); if (ag <= 80 && (gojoLift || 0) <= 10 && eSpHit('smash', now)) eSpLaunch(away, 260, 34); }
  }
  if (d.sx === S && t >= ESP[S.type].dur) eSpEnd(d, now);
  return !!d.sx;
}
function eSpLook(now) {      // drawDummy: the picture of the move ({ src, info }), or null
  const d = dummy, S = d.sx; if (!S || !vs) return null; const t = now - S.at, inv = src => src && vs.inv && src.width ? invOf(src) : src;
  if (ER[S.type]) return ER[S.type].look ? ER[S.type].look(S, d, t) : null;
  if (vs.foe === 'gojo') { if (S.type === 'tp') { const src = teleF[Math.min(teleF.length - 1, Math.floor((t % 260) / 260 * teleF.length))]; return { src: vs.inv ? invOf(src) : src, info: D.tele }; } const k = S.type === 'red' || (S.type === 'purple' && t > 700) ? 1 : 0, set = lapseF[k], info = D['atk' + (4 + k)], fi = Math.min(set.length - 1, Math.floor((S.type === 'purple' ? t / 100 : t / 45))); const src = set[Math.min(set.length - 1, Math.max(0, fi < 9 ? fi : 9))]; return { src: vs.inv ? invOf(src) : src, info }; }      // (the enemy Gojo is drawn in the colours of foeSet: inverted when you are Gojo too)
  if (vs.foe === 'yuji') { const ys = vs.inv ? YUF.inv : YUF.norm, k = S.type === 'bflash' ? 9 : S.type === 'pierce' ? 11 : 4, fi = Math.max(0, Math.min(14, Math.floor(t / (S.type === 'bflash' ? 45 : 55)))); return { src: ys.atk[k][fi], info: YU.atk[k] }; }
  if (vs.foe === 'verity') { const fi = Math.min(14, Math.floor(t / 60)); return { src: vfr(S.got ? 'seize' : 'scare_grab', fi, false, !!vs.inv), info: { w: 64, h: 64, cx: 32, x0: 0, top: 0 } }; }
  if (vs.foe === 'cat') { const I = CAT_CELL.pound; return { src: cfr('pound', Math.min(14, Math.floor(t / 60)), false, !!vs.inv), info: { w: I[0], h: I[1], cx: I[2], x0: 0, top: I[3] } }; }
  return null;
}
function eSpOrb(X, Y, r, core, mid, glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 1, X, Y, r * 1.8); g.addColorStop(0, core); g.addColorStop(0.45, mid); g.addColorStop(1, glow); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r * 1.8, 0, 6.3); ctx.fill(); ctx.restore(); }
function eSpDraw(now) {      // drawDummy, first: the orbs, beams, cuts and the void
  const d = dummy, S = d && d.sx; if (!S || !vs) return; const cx = Math.round(VW / 2), t = now - S.at, X = x => Math.round(cx + x - wx), dir = d.x >= wx ? -1 : 1;
  if (ER[S.type]) { if (ER[S.type].draw) ER[S.type].draw(S, d, t, now, cx); }
  else if (S.type === 'blue' && S.ox && !S.fired) { const r = 6 + 6 * Math.min(1, (now - S.born) / 500) + Math.sin(now / 50); eSpOrb(X(S.ox), gy - 32, r, 'rgba(235,250,255,0.95)', 'rgba(70,140,255,0.7)', 'rgba(20,60,200,0)'); ctx.fillStyle = '#9fd8ff'; for (let i = 0; i < 14; i++) { const a = i * 2.4 + now / 130, q = 30 - ((now / 6 + i * 23) % 26); ctx.fillRect(X(S.ox) + Math.round(Math.cos(a) * q), gy - 32 + Math.round(Math.sin(a) * q * 0.6), 1, 1); } }
  else if (S.type === 'red' && S.rx && !S.fired) eSpOrb(X(S.rx), gy - 32, 7, 'rgba(255,240,240,0.95)', 'rgba(255,60,60,0.75)', 'rgba(160,0,0,0)');
  else if (S.type === 'purple') { if (t < 1400) { ctx.fillStyle = 'rgba(30,0,50,' + (0.35 * Math.min(1, t / 700)).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); eSpOrb(X(d.x + dir * 18), gy - 36, 3 + 12 * t / 1400, 'rgba(255,240,255,0.95)', 'rgba(170,80,255,0.75)', 'rgba(80,0,160,0)'); } else if (S.px) eSpOrb(X(S.px), gy - 32, 22 + Math.sin(now / 40) * 2, 'rgba(255,240,255,0.98)', 'rgba(150,60,255,0.85)', 'rgba(70,0,150,0)'); }
  else if (S.type === 'void' && t > 120) { const a = Math.min(0.7, (t - 120) / 400) * (t > 1900 ? Math.max(0, 1 - (t - 1900) / 300) : 1); ctx.fillStyle = 'rgba(4,2,20,' + a.toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = 'rgba(220,240,255,' + Math.min(1, a * 1.4).toFixed(2) + ')'; for (let i = 0; i < 90; i++) { const h = Math.imul(i * 7919 + 13, 2246822519) >>> 0, q = ((now / 30 + (h % 97)) % 90) / 90, ang = (h % 628) / 100, rr = 6 + q * 190; ctx.fillRect(Math.round(cx + Math.cos(ang) * rr), Math.round(gy - 40 + Math.sin(ang) * rr * 0.55), q > 0.6 ? 2 : 1, 1); } }
  else if (S.type === 'bflash' && S.bolt) { const u = (now - S.bolt) / 260; if (u < 1) { ctx.globalAlpha = 1 - u; const bx = X(wx), by = gy - 34; for (let i = 0; i < 7; i++) yfBolt(bx, by, i * 0.9 + (now / 40 | 0), 14 + (i % 3) * 8); ctx.globalAlpha = 1; } }
  else if (S.type === 'pierce' && S.beam) { const u = (now - S.beam) / 260; if (u < 1) { const sx = X(S.bx), ex = S.bdir < 0 ? 0 : VW, y = gy - 36; ctx.globalAlpha = 1 - u * u; ctx.fillStyle = '#7a0a14'; ctx.fillRect(Math.min(sx, ex), y - 2, Math.abs(ex - sx), 4); ctx.fillStyle = '#ff2a3a'; ctx.fillRect(Math.min(sx, ex), y - 1, Math.abs(ex - sx), 2); ctx.fillStyle = '#ffd0d0'; ctx.fillRect(Math.min(sx, ex), y, Math.abs(ex - sx), 1); ctx.globalAlpha = 1; } }
  else if (S.type === 'slash' && S.cuts) for (const c of S.cuts) { const u = (now - c.at) / 220; if (u >= 1) continue; ctx.globalAlpha = 1 - u; const x0 = X(c.x) - 14, ca = Math.cos(c.a), sa = Math.sin(c.a); ctx.fillStyle = '#ff2a3a'; for (let i = 0; i < 28; i++) ctx.fillRect(Math.round(x0 + ca * i), Math.round(c.y + sa * i), 1, 2); ctx.fillStyle = '#ffffff'; for (let i = 2; i < 26; i++) ctx.fillRect(Math.round(x0 + ca * i), Math.round(c.y + sa * i), 1, 1); ctx.globalAlpha = 1; }
}
