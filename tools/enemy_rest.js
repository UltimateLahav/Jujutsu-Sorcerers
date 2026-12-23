// ================================================================ v1.326 THE LAST MOVES OF THE ENEMIES (spliced into the page right after tools/enemy_special.js; eSpStart, eSpBrain, eSpPick, eSpLook and eSpDraw hand over to it)
// The user: "add the enemy moves you still didnt make". Each move is an entry of ER: who has it, from which grade (gi), its wait (cd), how long it lasts (dur), how often it is chosen (p), when it may start (ok), and what it does every frame (tick),
// how the enemy looks (look) and what is drawn besides him (draw). While one runs d.sx = { type, at, ... } as for the other moves of tools/enemy_special.js; a blow of yours stops it unless it says armor.
const ER = {}, erN = {};
const erAdd = (name, m) => { ER[name] = m; ESP[name] = { cd: m.cd, gi: m.gi, dur: m.dur }; };
function erNum(key, dm, kn, ex, low) { const id = vs.foe + ':' + key; if (erN[id] === undefined) { erN[id] = cuenK++; cuenNum(erN[id], dm, kn, ex || {}); if (low) (KICKS[vs.foe] = KICKS[vs.foe] || []).push(erN[id]); } return erN[id]; }      // (a blow of its own: damage, knock-back on you, { nb: nothing blocks it, heavy: the big fall }; low: it reaches a crouching you)
function erHit(n, now, melee) { const S = dummy && dummy.sx; if (S && S === eSpLastS) { hurtAt = -1; hurtEnd = -1e9; } const h = hurtAt; if (melee) meleeHit(n, now); else gojoHit(n, now); if (hurtAt === h) return false; eSpLastS = S; return true; }      // (your guard, crouch, jump and dash work on it; the next blow of the same move lands too)
function erDmg(dm, now, k) { const n = Math.max(1, Math.round(dm * GRADES[vs.gi].dmg)); say('' + n, wx, '#ff9a5a', 8, now); vsHurt(n, now); hurtK = k === undefined ? 1 : k; hurtAt = now; snd('hurt', hurtK); }      // (inside a grab: nothing blocks it)
function erGrabOk(now, high) { return !(dom && !dom.rev) && !catGlove(now) && !(dgAt >= 0 && now - dgAt < 11000 / DASH_FPS) && (gojoLift || 0) < (high || 18) && !gojoGone && !(cuMe() && (suHit(now) || ryUlHit() || irUlHit() || flBzOn() || flMOn() || gbDOn() || gbSOn())); }      // (can you be seized now?)
function erHold(now, x, lift) {      // you are held: no control, moved to the world place x, lifted
  pStun = Math.max(pStun, now + 160); blkAt = blkEnd = -1; blockHeld = false; atkAt = -1; atkQ = false; jumpAt = teleAt = -1; lpAt = -1; dash = null; mbAt = -1; mbPending = false; dgAt = -1; stance = 'stand'; wxv = 0; wx = x;
  if (lift > 0) { if (!gAir || !gAir.hover) gAir = { at: now, h0: 0, v0: 0, g: 0, kind: 'up', T: 1e9, hover: true }; gAir.h0 = lift; gAir.until = now + 250; } else if (gAir && gAir.hover) gAir = null;
}
function erFlat(now) { hurtK = 4; hurtAt = now - 330; }      // (the middle picture of the heavy fall: you lie flat on the floor, for as long as this is said every frame; 480 showed you already getting up)
const erShake = (now, ms, amp) => { shakeUntil = Math.max(shakeUntil, now + ms); shakeAmp = Math.max(shakeAmp, amp); };
const erInv = src => vs && vs.inv && src && src.width ? invOf(src) : src;
const erF = (a, fi) => a[Math.max(0, Math.min(a.length - 1, Math.floor(fi)))];
const erGojo = (k, fi) => ({ src: erInv(erF(k === 4 || k === 5 ? lapseF[k - 4] : atkF[k], fi)), info: D['atk' + k] });      // (a picture of the enemy Gojo: strip k of yours, 4 and 5 are the orb casts; inverted when you are Gojo too)
function erYu(d) { if (d && d.inhUntil) { const sp = spikyY(); return { P: sp.N, I: sp.I, inv: !!vs.inv }; } return { P: vs.inv ? YUF.inv : YUF.norm, I: YU, inv: false }; }      // (the enemy Yuji's pictures: the spiky hair in INHERITENCE)
function erY(d, k, fi) { const q = erYu(d), src = erF(q.P.atk[k], fi); return { src: q.inv ? invOf(src) : src, info: q.I.atk[k] }; }
function erGlow(x, y, r, col, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// ---------------------------------------------------------------- THE TWO MOVES THEY ALL SHARE: the CROUCH PUNCHES and the HEAVY STRIKE, with each fighter's own pictures
function erCrouchPunches(name, who, o) {      // o: a, b = the two pictures (d, fi); fps; hit = the picture on which each lands; dm
  const first = 150, len = 15000 / o.fps;
  erAdd(name, { who, gi: 1, cd: 5000, dur: first + 2 * len + 80, p: 0.4, ok: (d, ag) => ag <= 34 && (stance !== 'stand' || Math.random() < 0.3),
    tick(S, d, c) { for (let i = 0; i < 2; i++) { const at = first + i * len; if (!(S.sw & 1 << i) && c.t >= at) { S.sw |= 1 << i; snd('f:swing', 2); } if (!(S.hit & 1 << i) && c.t >= at + o.hit[i] * 1000 / o.fps) { S.hit |= 1 << i; snd('f:hit', 2); if (c.ag <= 30) erHit(erNum(name + i, o.dm[i], i ? 30 : 14, {}, true), c.now, true); } } },
    look(S, d, t) { if (t < first) return o.down(d, t / first * 14); const i = t < first + len ? 0 : 1; return o.pic(d, i, (t - first - i * len) * o.fps / 1000); } });
}
function erHeavy(name, who, o) {      // the last M1 charged: 0.5 s with the fist drawn back, then 1.6 times the damage; no guard stops it and you are knocked down (a dash or a jump gets out of it)
  const hold = 500, imp = hold + (o.imp - o.hold) * 1000 / o.fps;
  erAdd(name, { who, gi: 2, cd: 10000, dur: hold + (15 - o.hold) * 1000 / o.fps + 150, p: 0.3, ok: (d, ag) => ag <= 40 && stance === 'stand',
    start() { snd('charge'); },
    tick(S, d, c) { if (!S.sw && c.t >= hold) { S.sw = 1; snd('swing', 3); } if (!S.hit && c.t >= imp) { S.hit = 1; snd('smack', 3); if (c.ag <= 40) { const guard = guardUp(c.now); if (erHit(erNum(name, o.dm, 150, { nb: true, heavy: true }), c.now)) { erShake(c.now, 240, 4); hitStop(90); if (guard) say('GUARD BREAK', wx, '#ffd34d', 8, c.now + 90); } } } },
    look(S, d, t) { return o.pic(d, t < hold ? Math.min(o.hold, t * o.hold / 250) : o.hold + (t - hold) * o.fps / 1000); },
    draw(S, d, t, now, cx) { if (t >= hold) return; const x = Math.round(cx + d.x - wx), k = t / hold; erGlow(x, gy - 30, 10 + 14 * k, o.col, 0.5 + 0.4 * Math.sin(now / 40)); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const a = i * 0.63 + now / 90, r = 24 * (1 - (now / 260 + i * 0.1) % 1); ctx.fillRect(x + Math.round(Math.cos(a) * r), gy - 30 + Math.round(Math.sin(a) * r), 1, 1); } } });
}
erCrouchPunches('gcp', 'gojo', { fps: 38, hit: [6, 7], dm: [10, 13], down: (d, fi) => ({ src: erInv(erF(crF.dn, fi)), info: D.cdn }), pic: (d, i, fi) => erGojo(6 + i, fi) });
erCrouchPunches('ycp', 'yuji', { fps: 38, hit: [6, 7], dm: [10, 13], down: (d, fi) => { const q = erYu(d), src = erF(q.P.cdn, fi); return { src: q.inv ? invOf(src) : src, info: q.I.cdn }; }, pic: (d, i, fi) => erY(d, 30 + i, fi) });
erHeavy('gheavy', 'gojo', { fps: 24, hold: 3, imp: 7, dm: 22, col: 'rgba(150,200,255,1)', pic: (d, fi) => erGojo(3, fi) });
erHeavy('yheavy', 'yuji', { fps: 24, hold: 3, imp: 7, dm: 22, col: 'rgba(255,90,90,1)', pic: (d, fi) => erY(d, 3, fi) });

// ---------------------------------------------------------------- GOJO: MAX BLUE, the CURSED ENERGY mode and the SIMPLE DOMAIN
erAdd('gmblue', { who: 'gojo', gi: 3, cd: 15000, dur: 2600, p: 0.25, ok: (d, ag) => ag >= 30 && ag <= 220,
  start() { snd('charge'); },
  tick(S, d, c) {      // the orb opens between you (0.45 s), drags you in, and if it has you it swings you round and grinds you for 1.4 s, then bursts
    const t = c.t, now = c.now;
    if (S.ox === undefined && t >= 450) { S.ox = wx + (c.gap > 0 ? 1 : -1) * Math.max(24, Math.min(70, c.ag / 2)); S.born = now; snd('concboom'); say('MAX BLUE', S.ox, '#7fb8ff', 12, now); }
    if (S.ox === undefined) return; erShake(now, 60, 1);
    if (!S.got && t < 800) { const pull = S.ox - wx; if (!(dgAt >= 0)) wx += Math.sign(pull) * Math.min(Math.abs(pull), 120 * c.dt); }
    if (!S.got && !S.tried && t >= 800) { S.tried = true; if (Math.abs(wx - S.ox) <= 34 && erGrabOk(now)) { S.got = true; say('CAUGHT!', wx, '#7fb8ff', 8, now); } }
    if (S.got && t < 2200) { const a = (t - 800) / 1000 * 8; erHold(now, S.ox + Math.cos(a) * 14, 16 + Math.sin(a) * 14); if (now >= (S.next || 0)) { S.next = now + 200; erDmg(3, now); spark(wx, gy - 30 - (gojoLift || 0), 5, ['#9fd8ff', '#ffffff'], false, Math.cos(a) > 0 ? 1 : -1); } }
    if (t >= 2200 && !S.burst) { S.burst = true; snd('concboom'); spark(S.ox, gy - 34, 26, ['#9fd8ff', '#ffffff', '#4a8cff'], true, 1); spark(S.ox, gy - 34, 16, ['#9fd8ff', '#ffffff'], true, -1); if (S.got) { gAir = airMake(now, gojoLift || 0, 120, AIR_G, 'up'); wxv = c.away * 420; hurtK = AIR_RX; hurtAt = now; pStun = 0; flash(now, 100, 0.3); erShake(now, 300, 4); } }
  },
  look(S, d, t) { return erGojo(4, Math.min(8, t / 50)); },
  draw(S, d, t, now, cx) { if (S.ox === undefined || S.burst) return; const X = Math.round(cx + S.ox - wx), Y = gy - 34, f = orbF[Math.floor(now / 50) % orbF.length]; erGlow(X, Y, 34, 'rgba(70,140,255,1)', 0.7); ctx.drawImage(f, X - (D.orb.cx - D.orb.x0), Y - (f.height >> 1)); ctx.fillStyle = '#9fd8ff'; for (let i = 0; i < 26; i++) { const a = i * 1.7 + now / 110, q = 46 - ((now / 5 + i * 19) % 40); ctx.fillRect(X + Math.round(Math.cos(a) * q), Y + Math.round(Math.sin(a) * q * 0.6), 1, 1); } } });
erAdd('gce', { who: 'gojo', gi: 3, cd: 22000, dur: 560, p: 0.2, ok: (d, ag, now) => ag >= 40 && !(now < d.gceUntil),
  start() { snd('ceon'); },
  tick(S, d, c) { if (!S.on && c.t >= 420) { S.on = true; d.gceUntil = c.now + 10000; d.gceAt = c.now; say('CURSED ENERGY', d.x, '#7df0ff', 8, c.now); flash(c.now, 120, 0.25); erShake(c.now, 160, 2); puff(d.x, 8); } },      // (for 10 s every blow of his does 1.3 times the damage, as yours does)
  look(S, d, t) { return erGojo(4, Math.min(6, t / 60)); } });
const erSD = (name, who, pic) => erAdd(name, { who, gi: 4, cd: 30000, dur: 7000, p: 0, ok: () => false,      // the SIMPLE DOMAIN: never chosen by chance, he raises it the moment you cast a domain (see erSdTry); a blow of yours breaks it
  start(S, d) { erSdBorn(S, d, S.at); },
  tick() {},
  look(S, d, t) { return pic(d, t); },
  draw(S, d, t, now) { if (!S.born) return; const keep = smd; smd = { x: d.x, born: S.born }; drawSMD(now, false); drawSMD(now, true); smd = keep; } });
function erSdBorn(S, d, now) { S.born = now; snd('ceon'); snd('stun'); say('SIMPLE DOMAIN', d.x, '#7df4ff', 12, now); spark(d.x, gy - 6, 26, ['#7df4ff', '#d6fcff', '#2fc3e6'], true, 1); spark(d.x, gy - 6, 26, ['#7df4ff', '#d6fcff', '#2fc3e6'], true, -1); erShake(now, 200, 2); }
erSD('gsd', 'gojo', (d, t) => erGojo(11, 4));
erSD('ysd', 'yuji', (d, t) => erY(d, 27, Math.min(14, t / 70)));
const erSdUp = () => { const d = dummy, S = d && d.sx; return !!S && (S.type === 'gsd' || S.type === 'ysd'); };
function erSdTry(now) {      // you begin a domain (or a domain-like attack): the enemy Gojo / Yuji answers with his SIMPLE DOMAIN, when he can
  const d = dummy; if (!d || !vs || vs.story || vs.k5 || vs.tn || vs.net || (vs.foe !== 'gojo' && vs.foe !== 'yuji') || vs.gi < 4 || d.ko >= 0) return false; if (erSdUp()) return true;
  const name = vs.foe === 'gojo' ? 'gsd' : 'ysd'; if (d.cap || d.air || now < d.stunUntil || now - d.rxAt < RX_DUR[d.rx] || (d.spT && now < d.spT[name])) return false;
  d.sx = null; eSpStart(d, name, now); return true;      // (the circle is up at once: whatever else he was doing is dropped)
}
function erNegate(now) {      // your domain opened onto his SIMPLE DOMAIN: it breaks up and does nothing
  const home = dom && dom.kind === 'home'; dom = null; domHold = false; blindOff = false; domReadyAt = now + DOM_CD; setDomUI(now); if (home) { snd('homeoff'); if (atkK === 32) { atkAt = -1; atkQ = false; } } else snd('voidoff');
  say('DOMAIN NEGATED', dummy.x, '#7df4ff', 10, now); snd('block'); flash(now, 160, 0.3); erShake(now, 300, 3);
}

// ---------------------------------------------------------------- what runs beside the moves, every frame (updateFighterVs calls it first)
function erTick(now) {
  mgeTick(now);
  const d = dummy; if (!d || !vs) return;
  if (d.sx && (vs.ph !== 'fight' || d.ko >= 0)) d.sx = null;      // (the round is over: nothing of his move stays on the screen)
  if (vs.foe === 'yuji' && d.inhUntil && !d.homeUsed && !d.sx && !vs.story && !vs.net && vs.gi >= ER.yhome.gi && now >= d.inhUntil - 8000 && vs.ph === 'fight' && d.ko < 0 && !d.cap && !d.air && now >= d.stunUntil && !ryUlBusy() && !yu && !fd && erGrabOk(now, 200)) eSpStart(d, 'yhome', now);
  if (d.zoneUntil && d.spT && d.spT.bflash > now + 4000) d.spT.bflash = now + 4000;      // (in THE ZONE his BLACK FLASH comes back after 4 s)
  if (d.zoneUntil && now >= d.zoneUntil) { d.zoneUntil = 0; snd('ceoff'); }
  if ((d.zoneUntil || d.inhUntil) && now >= (d.sparkAt || 0)) { d.sparkAt = now + (d.inhUntil ? 50 : 100); spark(d.x + Math.random() * 12 - 6, gy - 6 - Math.random() * 44, d.inhUntil ? 2 : 1, ['#ff2a3a', '#1a0508', '#ff7a5a'], false, Math.random() < 0.5 ? 1 : -1); }
  if (d.inhUntil && now >= d.inhUntil && !dom) { d.inhUntil = 0; d.noModes = true; d.hp = Math.max(1, d.hp - Math.round(d.max * 0.5)); d.hitAt = now; say('INHERITENCE ENDS', d.x, '#ff8a7a', 8, now); say('-50%', d.x, '#ff3a4a', 12, now + 90); snd('ceoff'); snd('smack', 3); puff(d.x, 10); }      // (the price, as for you: not won in 10 s = half his health, and no more modes)
}
const erMul = now => { const d = dummy; if (!d || !vs) return 1; if (vs.foe === 'gojo') return now < d.gceUntil ? 1.3 : 1; if (vs.foe !== 'yuji') return 1; return d.inhUntil ? (dom && dom.rev && dom.ph === 'town' ? 1 : 0.5) : d.zoneUntil && d.sx && d.sx.type === 'bflash' ? 1.5 : 1; };      // (gojoHit: the CURSED ENERGY of the enemy Gojo; for Yuji INHERITENCE halves every blow and THE ZONE's BLACK FLASH hits harder)
function erPre(src, x, y, now) {      // drawDummy, before his picture: the red and black aura of THE ZONE and of INHERITENCE round him
  const d = dummy; if (!d || !vs || vs.foe !== 'yuji' || !(d.zoneUntil || d.inhUntil) || !src || !src.width) return;
  const j = Math.floor(now / 70) % 3, a = ctx.globalAlpha; ctx.globalAlpha = d.inhUntil ? 0.7 + 0.25 * Math.sin(now / 40) : 0.5 + 0.3 * (0.5 + 0.5 * Math.sin(now / 60));
  for (const [dx, dy] of (d.inhUntil ? ZN3 : ZN)) ctx.drawImage(tintOf(src, '#e8182c'), x + dx + j - 1, y + dy);
  ctx.globalAlpha = 0.85; for (const [dx, dy] of Z1) ctx.drawImage(tintOf(src, '#1a0508'), x + dx, y + dy);
  ctx.globalAlpha = a;
}

// ---------------------------------------------------------------- YUJI: THE ZONE, INHERITENCE and its cursed techniques (SHRINE, GRAB + CLEAVE; PIERCING BLOOD is in tools/enemy_special.js)
erAdd('yzone', { who: 'yuji', gi: 3, cd: 26000, dur: 800, p: 0.2, ok: (d, ag, now) => ag >= 36 && !d.noModes && !d.zoneUntil && !d.inhUntil,
  start() { snd('ceon'); snd('charge'); },
  tick(S, d, c) { if (!S.on && c.t >= 600) { S.on = true; d.zoneUntil = c.now + 10000; d.ce = false; d.ceFlame = 0; say('THE ZONE', d.x, '#ff2a3a', 12, c.now); snd('concboom'); flash(c.now, 160, 0.35); erShake(c.now, 260, 3); spark(d.x, gy - 30, 30, ['#ff2a3a', '#1a0508', '#ffffff'], true, 1); shockAt(d.x, 160, 80, 0.6); } },      // (for 10 s his M1 is the four blows of the zone and his BLACK FLASH comes back fast and hits harder)
  look(S, d, t) { return erY(d, 11, t / 50); } });
erAdd('yinh', { who: 'yuji', gi: 4, cd: 1e9, dur: 1100, p: 0.8, armor: true, ok: (d) => d.hp < d.max * 0.55 && !d.noModes && !d.inhUntil && !d.inhUsed,
  start(S, d) { d.inhUsed = true; spikyY(); snd('ceon'); snd('rumble'); },
  tick(S, d, c) { if (!S.on && c.t >= 800) { S.on = true; d.inhUntil = c.now + 10000; d.zoneUntil = 0; d.ce = false; d.ceFlame = 0; say('INHERITENCE', d.x, '#ff3a4a', 12, c.now); snd('concboom'); flash(c.now, 200, 0.45); erShake(c.now, 360, 4); spark(d.x, gy - 30, 40, ['#ff2a3a', '#1a0508', '#ffffff'], true, 1); spark(d.x, gy - 30, 24, ['#ff2a3a', '#1a0508'], true, -1); shockAt(d.x, 200, 100, 0.7); } },      // (10 s: four BLACK FLASHES as his M1, the cursed techniques, half damage; if you are still standing when it ends he loses half of his health)
  look(S, d, t) { return erY(d, 11, t / 75); } });
const erTech = d => !!d.inhUntil;
erAdd('yshrine', { who: 'yuji', gi: 4, cd: 3500, dur: 1500, p: 0.4, ok: (d, ag) => erTech(d) && ag >= 40 && ag <= 220,      // SHRINE: a block torn out of the floor and thrown in an arc (frame 9); a guard stops it, a crouch lets a high one pass
  start() { snd('swing', 3); },
  tick(S, d, c) {
    const f = c.t * 16 / 1000;
    if (!S.sw && f >= 4) { S.sw = 1; snd('land', 1.6); erShake(c.now, 140, 2); }
    if (!S.thrown && f >= 9) { S.thrown = true; snd('swing', 3); S.bx = d.x + c.toward * 12; S.bh = 34; S.bd = c.toward; }
    if (S.thrown && !S.gone) { S.bh += (S.vy = (S.vy === undefined ? 70 : S.vy - 620 * c.dt)) * c.dt; S.bx += S.bd * 330 * c.dt;
      const hit = Math.abs(S.bx - wx) <= 14 && S.bh <= 54 && S.bh >= -2;
      if (hit && !S.tried) { S.tried = true; if (erHit(erNum('yshrine', 55, 260, { heavy: true }), c.now)) { S.gone = true; say('SHRINE!', wx, '#d6d2e4', 10, c.now + 60); erShake(c.now, 160, 3); } }
      if ((S.bh <= 0 && S.vy < 0) || Math.abs(S.bx - wx) > VW) S.gone = true;
      if (S.gone) { spark(S.bx, gy - Math.max(S.bh, 5), 24, ['#8c8898', '#5e5a6c', '#383444', '#ffffff'], true, 1); puff(S.bx, 6); snd('land', 1.6); } } },
  look(S, d, t) { return erY(d, 25, t * 16 / 1000); },
  draw(S, d, t, now, cx) { if (!S.thrown || S.gone) return; ctx.drawImage(tqStoneImg(), Math.round(cx + S.bx - wx) - 8, Math.round(gy - S.bh) - 7); ctx.fillStyle = '#8c8898'; for (let i = 1; i <= 3; i++) ctx.fillRect(Math.round(cx + S.bx - wx) - S.bd * i * 5, Math.round(gy - S.bh) - 3 + (i % 2) * 4, 2, 1); } });
erAdd('ycleave', { who: 'yuji', gi: 4, cd: 4000, dur: 900, p: 0.45, ok: (d, ag) => erTech(d) && ag <= 50,      // GRAB + CLEAVE: the hand closes on you (frame 3), the cleave across you (frame 7), a shove (frame 9)
  start() { snd('swing', 2); },
  tick(S, d, c) {
    const f = c.t * 18 / 1000;
    if (!S.tried && f >= 3) { S.tried = true; if (c.ag <= 46 && stance === 'stand' && erGrabOk(c.now)) { S.got = d.x + c.toward * 26; S.gat = c.now; snd('smack', 1); say('GRABBED', wx, '#ff8a7a', 8, c.now); } }
    if (S.got !== undefined && !S.free) erHold(c.now, S.got, 4);
    if (S.got !== undefined && !S.cut && f >= 7) { S.cut = true; snd('swing', 3); erDmg(50, c.now); S.slash = c.now; tqBlood(wx, gy - 30, 30, c.toward); say('CLEAVE!', wx, '#ff3a4a', 12, c.now + 40); erShake(c.now, 140, 3); hitStop(70); }
    if (S.got !== undefined && !S.free && f >= 9) { S.free = true; wxv = c.toward * 300; }
  },
  look(S, d, t) { return erY(d, 26, t * 18 / 1000); },
  draw(S, d, t, now, cx) { if (!S.slash || now - S.slash > 260) return; const k = (now - S.slash) / 260, x = Math.round(cx), y = gy - 30; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round'; for (const [c, w] of [['#1a0508', 5], ['#ffffff', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 30, y - 22 + 44 * 0.1); ctx.lineTo(x + 30 * (0.3 + k), y + 22 * (0.3 + k)); ctx.stroke(); } ctx.restore(); } });

// ---------------------------------------------------------------- THE CARTOON CAT: CARTOON THROW, GIANT LIFT, ARM HANG and its GROUND POUND, the HEAVY STRIKE (the same pictures and the same giant as yours)
const erCat = (name, fi, loop, lift, ox, oy) => { const I = CAT_CELL[name]; return { src: cfr(name, fi, loop, !!vs.inv), info: { w: I[0], h: I[1], cx: I[2], x0: 0, top: I[3] }, lift: lift || 0, ox: ox || 0, oy: oy || 0 }; };
function erHand(ff, sc) {      // where the giant's glove is on his picture ff (the same sums as the player's Cat in it)
  const f = Math.min(13.999, ff), i = Math.floor(f), u = f - i, sg = GSC[i] + (GSC[i + 1] - GSC[i]) * u, hx = TALK.hand[i][0] + (TALK.hand[i + 1][0] - TALK.hand[i][0]) * u, hy = TALK.hand[i][1] + (TALK.hand[i + 1][1] - TALK.hand[i][1]) * u;
  return [Math.round(-64 + hx * sg), Math.round(gy + 4 - 64 * sg + hy * sg - gy + 24)];
}
const erGiant = (S, d, cx, ff, fa) => pendingGiants.push({ who: 'foe', sx: Math.round(cx + S.x0 - wx), ff, fa: fa === undefined ? 1 : fa, dir: S.dir, inv: !!vs.inv, strip: 'hugegrab' });
erAdd('cthrow', { who: 'cat', gi: 3, cd: 20000, dur: 1250, p: 0.3, armor: true, ok: (d, ag) => ag >= 60 && ag <= 240,      // CARTOON THROW: his giant picks him up and throws him down on you (25; dash out of the way)
  start(S, d) { S.x0 = d.x; S.dir = d.x >= wx ? -1 : 1; S.tx = wx - S.dir * 6; snd('boing'); say('CARTOON THROW', d.x, '#ff8fb0', 8, pnow()); },
  tick(S, d, c) {
    const ff = c.t * CT.tossFps / 1000;
    if (ff < TOSS_REL) { S.tx = wx - S.dir * 6; d.x = S.x0; } else { const u = Math.min(1, (ff - TOSS_REL) / (TOSS_HIT - TOSS_REL)); d.x = S.x0 + (S.tx - S.x0) * (u * u * (3 - 2 * u)); S.u = u; }
    if (!S.hit && ff >= TOSS_HIT) { S.hit = true; snd('land', 2); erShake(c.now, 300, 5); puff(d.x, 10); shockAt(d.x, 180, 80, 0.7); if (Math.abs(d.x - wx) <= 30) erHit(erNum('cthrow', 25, 130, { nb: true, heavy: true }), c.now); }
  },
  look(S, d, t) { const ff = t * CT.tossFps / 1000; if (ff < 4.6) return erCat('toon', Math.min(14, ff * 3.2), false); if (ff < TOSS_REL) { const h = erHand(ff); return erCat('held', ff * 3, true, 0, h[0], h[1]); } if (ff < TOSS_HIT) return erCat('toss', (S.u || 0) * 14, false, Math.round(150 * (1 - (S.u || 0) ** 2))); return erCat('jump', 13, false); },
  draw(S, d, t, now, cx) { const ff = t * CT.tossFps / 1000; if (ff < 15) erGiant(S, d, cx, ff); } });
erAdd('clift', { who: 'cat', gi: 3, cd: 14000, dur: 2100, p: 1, ok: () => false, armor: true,      // GIANT LIFT: not chosen by chance: it is his way out when you swing at him close up (see erDodgeTry)
  start(S, d) { S.x0 = d.x; S.dir = d.x >= wx ? -1 : 1; snd('boing'); },
  tick(S, d, c) { d.x = S.x0; if (c.t > 150 && c.t < 1900) d.dodgeUntil = c.now + 80; },      // (up in the glove nothing reaches him)
  look(S, d, t) { if (t < LIFT.grabMs) return erCat('toon', Math.min(14, liftVF(t) * 3.2), false); if (t < LIFT.t3) { const h = erHand(liftVF(t)); return erCat('held', t * LIFT.fps * 3 / 1000, true, 0, h[0], h[1]); } return erCat('jump', 13, false); },
  draw(S, d, t, now, cx) { erGiant(S, d, cx, liftVF(t), Math.max(0, Math.min(1, (LIFT.total - t) / LIFT.fadeMs))); } });
function erDodgeTry(now, ag) {      // the enemy Cat, when your swing is coming: now and then the giant snatches him out of the way
  const d = dummy; if (vs.foe !== 'cat' || vs.story || vs.net || vs.gi < ER.clift.gi || ag > 40 || atkAt < 0 || atkAt === d.liftSeen) return; d.liftSeen = atkAt;
  if (d.sx || d.cact || d.air || d.cap || (d.spT && now < d.spT.clift) || d.ai === 'attack' || Math.random() > 0.2 + (vs.gi - 3) * 0.08) return;
  eSpStart(d, 'clift', now); d.dodgeUntil = now + 200; say('LIFT!', d.x, '#ff8fb0', 8, now);
}
const HANG_E = { up: 300, walk: 1700, wind: 80, dive: 300, land: 320, py: 46 };      // the ms of each part of his hang and how high he hangs
erAdd('chang', { who: 'cat', gi: 2, cd: 16000, dur: HANG_E.up + HANG_E.walk + HANG_E.wind + HANG_E.dive + HANG_E.land, p: 0.3, ok: (d, ag) => ag >= 24 && ag <= 200,      // ARM HANG: his arms shoot up, he walks along them over you and comes down like a hammer (35 and a shock wave)
  start(S, d) { snd('boing'); },
  tick(S, d, c) {
    const t = c.t, w = HANG_E.up + HANG_E.walk;
    if (t > HANG_E.up && !S.dove) { if (c.ag > 6) d.x += c.toward * 75 * c.dt; }
    if (t >= w && !S.sw) { S.sw = 1; snd('swing', 3); }
    if (t >= w + HANG_E.wind) S.dove = true;
    if (!S.hit && t >= w + HANG_E.wind + HANG_E.dive) { S.hit = true; S.x = d.x; snd('land', 2); snd('concboom'); puff(d.x - 10, 5); puff(d.x + 10, 5); gritAt(d.x, 14, 130, 0); shockAt(d.x, 220, 110, 0.6); erShake(c.now, 320, 6); flash(c.now, 120, 0.28); pwFx.push({ x: d.x, born: c.now }); hitStop(60);
      if (Math.abs(d.x - wx) <= HANG.reach && (gojoLift || 0) <= 10) erHit(erNum('chang', HANG.dmg, 120, { nb: true, heavy: true }, true), c.now); }
  },
  py(t) { const w = HANG_E.up + HANG_E.walk, e = k => k * k * (3 - 2 * k); if (t < HANG_E.up) return HANG_E.py * e(t / HANG_E.up); if (t < w + HANG_E.wind) return HANG_E.py; const k = (t - w - HANG_E.wind) / HANG_E.dive; return k < 1 ? HANG_E.py * (1 - k * k) : 0; },
  look(S, d, t) { const w = HANG_E.up + HANG_E.walk, py = this.py(t), a = w + HANG_E.wind; if (t < HANG_E.up) return erCat('hangup', t / HANG_E.up * 15, false, py); if (t < w) return erCat('hangmv', t * WALK_FPS / 1000, true, py); if (t < a) return erCat('pound', (t - w) / HANG_E.wind * 3, false, py); if (t < a + HANG_E.dive) return erCat('pound', 3 + 3.99 * (t - a) / HANG_E.dive, false, py); return erCat('pound', 7 + Math.min(7.99, (t - a - HANG_E.dive) / HANG_E.land * 8), false, 0); },
  draw(S, d, t, now, cx) {      // the arms run up out of the top of his picture, to the top of the screen
    if (t >= HANG_E.up + HANG_E.walk + HANG_E.wind) return; const L = this.look(S, d, t), I = L.info, y = Math.round(gy - 60 - I.top - L.lift); if (!L.src || !L.src.width || y <= 0) return;
    ctx.save(); ctx.translate(Math.round(cx + d.x - wx), 0); if (d.x >= wx) ctx.scale(-1, 1); ctx.drawImage(L.src, 0, 0, I.w, 1, -I.cx, 0, I.w, y); ctx.restore(); } });
erHeavy('cheavy', 'cat', { fps: 18, hold: 4, imp: 9, dm: 24, col: 'rgba(255,120,180,1)', pic: (d, fi) => erCat(CAT_ATK.strip[1], fi, false) });

// ---------------------------------------------------------------- FREDDY: the CROUCH RAKE (he drops and rakes along the floor with his claws: it catches you crouching)
erAdd('frake', { who: 'freddy', gi: 1, cd: 5000, dur: 700, p: 0.45, ok: (d, ag) => ag <= 34 && (stance !== 'stand' || Math.random() < 0.3),
  start() { snd('f:swing', 2); },
  tick(S, d, c) { if (!S.hit && c.t >= 300) { S.hit = 1; snd('f:hit', 2); if (c.ag <= 30) erHit(erNum('frake', 12, 40, {}, true), c.now, true); } },
  look(S, d, t) { return { src: erInv(fredA(6, Math.min(14, Math.floor(t / 45)))), info: FRED_INFO, ox: FRED_RAKE_X }; } });

// ---------------------------------------------------------------- VERITY: BLOOD DRAG, HEAVY PUNCH, AIR COMBO, AIR BITE, LAG COUNTER (her smoke ball she already uses: at half health, see storyBattleTick)
const ER_V = { w: 64, h: 64, cx: 32, x0: 0, top: 0 };
const erV = (name, fi, loop, lift, ox) => ({ src: vfr(name, fi, loop, !!vs.inv), info: ER_V, lift: lift || 0, ox: ox || 0 });
erHeavy('vheavy', 'verity', { fps: 13, hold: 3, imp: 7, dm: 24, col: 'rgba(255,220,90,1)', pic: (d, fi) => erV('m3', fi, false) });
erAdd('vdrag', { who: 'verity', gi: 3, cd: 18000, dur: 2100, p: 0.3, ok: (d, ag) => ag >= 14 && ag <= 80 && stance === 'stand',      // BLOOD DRAG: she lunges and bites, then backs away dragging you by the feet (a guard, a jump or a dash stops the bite)
  start() { snd('swing', 3); },
  tick(S, d, c) {
    const t = c.t, now = c.now;
    if (t < 250) { if (c.ag > 24) d.x += c.toward * Math.min(c.ag - 22, 420 * c.dt); return; }
    if (!S.tried) { S.tried = true; if (c.ag < 36 && erGrabOk(now, 14) && !(guardUp(now) && d.x > wx)) { S.got = true; S.gat = t; S.dir = c.toward; S.sm = []; erDmg(14, now); say('DRAG!', wx, '#ff5a5a', 8, now + 60); erShake(now, 220, 3); flash(now, 70, 0.25); snd('smack', 3); } else { say(guardUp(now) ? 'BLOCKED' : 'MISS', wx, '#9fd8ff', 8, now); S.over = true; } }
    if (S.got && !S.let) {
      const x0 = wx; d.x -= S.dir * 95 * c.dt; erHold(now, d.x + S.dir * 26, 0); erFlat(now);
      if (Math.floor(x0 / 6) !== Math.floor(wx / 6)) S.sm.push({ x: wx - S.dir * 10 + Math.random() * 8, r: Math.random() });
      if (now >= (S.next || 0)) { S.next = now + 110; const n = Math.max(1, Math.round(2 * GRADES[vs.gi].dmg)); vsHurt(n, now); spark(wx, gy - 4, 4, ['#c4121c', '#6e0a12'], false, -S.dir); }
      if (t - S.gat >= 1150) { S.let = true; wxv = -S.dir * 150; hurtK = 4; hurtAt = now - 250; }
    }
  },
  look(S, d, t) { if (t < 250) return erV('bite', t / 250 * 8, false); if (S.over) return erV('idle', 0, false); if (S.got && !S.let) return erV('walk', 14 - (t / 60) % 15, false); return erV('idle', t / 100, true); },
  draw(S, d, t, now, cx) { if (!S.sm) return; for (const s of S.sm) { const x = Math.round(cx + s.x - wx); ctx.fillStyle = '#6e0a12'; ctx.fillRect(x - 4, gy + 2, 9, 2); ctx.fillStyle = '#b01220'; ctx.fillRect(x - 3 + ((s.r * 3) | 0), gy + 2, 4, 1); } } });
erAdd('vair', { who: 'verity', gi: 4, cd: 16000, dur: 1600, p: 0.3, ok: (d, ag) => ag <= 34 && stance === 'stand',      // AIR COMBO: a punch kicks you up, she levitates after you, claws you twice in the air and kicks you to the floor (only the first blow can be stopped)
  start() { snd('f:swing', 3); },
  tick(S, d, c) {
    const t = c.t, now = c.now;
    if (!S.tried && t >= 220) { S.tried = true; snd('f:hit', 3); if (c.ag <= 36) { const h = hurtAt, up = erGrabOk(now, 14) && !(guardUp(now) && d.x > wx); if (erHit(erNum('vair0', 8, 20, {}), now) && up) { S.got = d.x + c.toward * 22; say('LAUNCH!', wx, '#ffd34d', 8, now); puff(wx, 6); erShake(now, 120, 2); } } }
    if (S.got === undefined) { if (t > 500) S.over = true; return; }
    if (t < 1250) erHold(now, S.got, Math.min(34, (t - 220) / 260 * 34));
    for (const [at, i] of [[600, 1], [850, 2]]) if (t >= at && !(S.n >= i)) { S.n = i; snd('smack', 3); erDmg(8, now, i * 3); spark(wx, gy - 34 - (gojoLift || 0), 10, ['#ffffff', '#ffd34d'], false, c.toward); hitStop(50); }
    if (t >= 1150 && !S.slam) { S.slam = true; snd('smack', 3); erDmg(18, now, 4); say('SLAM!', wx, '#ffd34d', 12, now + 80); gAir = airMake(now, 34, -80, 900, 'drop'); erShake(now, 250, 4); }
  },
  look(S, d, t) {
    if (t < 220) return erV('m3', t / 220 * 7, false); if (S.over || S.got === undefined) return erV('m3', 7 + (t - 220) / 60, false);
    const lift = t < 480 ? (t - 220) / 260 * 30 : t < 1250 ? 30 : Math.max(0, 30 * (1 - (t - 1250) / 200));
    if (t < 600) return erV('jump', (t - 220) / 40, false, lift); if (t < 850) return erV('m0', (t - 600) / 16, false, lift); if (t < 1100) return erV('m1', (t - 850) / 16, false, lift); return erV('m3', (t - 1100) / 30, false, lift);
  } });
erAdd('vpounce', { who: 'verity', gi: 3, cd: 11000, dur: 900, p: 0.35, ok: (d, ag) => ag >= 36 && ag <= 130,      // AIR BITE: she leaps and falls on you head first, jaws open (22 and you bleed)
  start(S, d) { snd('jump'); },
  tick(S, d, c) {
    const fa = c.t * ATK_FPS[24] / 1000;
    if (fa >= 3 && fa < 8.5 && c.ag > 16) d.x += c.toward * Math.min(c.ag - 16, 300 * c.dt);
    if (!S.hit && fa >= 9) { S.hit = true; snd('smack', 3); snd('land', 1); gritAt(d.x, 6, 50, 0); shockAt(d.x, 80, 40, 0.6); if (c.ag <= 28 && erHit(erNum('vpounce', 22, 60, {}), c.now, true)) { dotStart('p', 'bleed', { until: c.now + 3000, next: c.now + 100 }, c.now); erShake(c.now, 200, 3); } }
  },
  look(S, d, t) { const fa = t * ATK_FPS[24] / 1000, u = Math.max(0, Math.min(1, (fa - 3) / 5.5)), lift = fa < 3 ? 34 * Math.sin(Math.min(1, fa / 3) * 1.5708) : fa >= 8.5 ? 0 : 34 * (1 - u * u); return erV('pounce', fa, false, Math.round(lift)); } });
erAdd('vlag', { who: 'verity', gi: 4, cd: 1e9, dur: 2300, p: 0, ok: () => false, armor: true,      // LAG COUNTER: your swing is coming: she stutters like a bad connection, is suddenly behind you and bites (30). Once a round
  start(S, d) { S.x0 = d.x; snd('stun'); },
  tick(S, d, c) {
    const t = c.t, now = c.now; if (t < 1100) d.dodgeUntil = now + 80;
    if (t < 500) d.x = S.x0 + (Math.random() < 0.4 ? (Math.random() - 0.5) * 22 : 0);
    else if (!S.tp) { S.tp = true; S.side = d.x >= wx ? -1 : 1; d.x = wx + S.side * 24; snd('vanish'); puff(d.x, 8); say('LAG', d.x, '#9fd8ff', 8, now); }
    else if (t < 900) d.x = wx + S.side * (24 + (Math.random() < 0.3 ? (Math.random() - 0.5) * 16 : 0));
    else if (!S.hit) { S.hit = true; snd('smack', 3); snd('splat'); if (Math.abs(d.x - wx) <= 34) { const h = hurtAt; gojoHit(erNum('vlag', 30, 120, { nb: true, heavy: true }), now); if (hurtAt !== h) { erShake(now, 300, 5); flash(now, 120, 0.35); hitStop(120); say('!!!', wx, '#ff4a5a', 12, now); } } }
  },
  look(S, d, t) { return t < 900 ? erV(t < 500 ? 'idle' : 'bite', t < 500 ? (t / 37 | 0) * 3 % 15 : (t - 500) / 80, false, 0, t % 90 < 45 ? 3 : -3) : erV('bite', Math.min(14, 5 + (t - 900) / 50), false); },
  draw(S, d, t, now, cx) { if (t >= 900 || (now / 60 | 0) % 2) return; const x = Math.round(cx + d.x - wx); ctx.fillStyle = 'rgba(159,216,255,0.8)'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 24 + (i * 37 + (now / 30 | 0)) % 40, gy - 60 + (i * 13 + (now / 45 | 0)) % 56, 8 + i * 3, 1); } });
function erLagTry(now, ag) {      // the enemy Verity, when your swing is coming: once a round she may answer it with the LAG COUNTER
  const d = dummy; if (vs.foe !== 'verity' || vs.story || vs.net || vs.gi < ER.vlag.gi || d.lagUsed || ag > 44 || atkAt < 0 || atkAt === d.lagSeen) return; d.lagSeen = atkAt;
  if (d.sx || d.vact || d.air || d.cap || (d.vform && d.vform !== 'verity') || now - d.born < 8000 || Math.random() > 0.25) return;
  d.lagUsed = true; eSpStart(d, 'vlag', now); d.dodgeUntil = now + 200;
}

// ---------------------------------------------------------------- SUKUNA: the COUNTER (his crouch punches are in tools/suk_en2.js: they are his M1 when you are crouched, and now and then anyway)
const erCu = (src, lift) => ({ src: vs.inv && src && src.width ? invOf(src) : src, info: CUEN_INFO, lift: lift || 0 });
erAdd('sucounter', { who: 'cu3', gi: 2, cd: 14000, dur: 900, p: 0, ok: () => false, armor: true,      // he waits, your swing goes past him, and the slash answers it (22; nothing blocks it)
  start(S, d) { S.side = d.x >= wx ? 1 : -1; say('COUNTER', d.x, '#ffd0d8', 8, pnow()); },
  tick(S, d, c) {
    const t = c.t, now = c.now; if (t < 400) d.dodgeUntil = now + 100;
    if (!S.dodged && t >= 140) { S.dodged = true; d.x = wx + S.side * 24; puff(d.x, 4); snd('dash', 1); }
    if (!S.hit && t >= 420) { S.hit = true; snd('sukcut', 1); if (c.ag <= 40 && erHit(erNum('sucounter', 22, 130, { nb: true, heavy: true }), now)) { suenCutFx(now, 2, true); suenBleed(now, 1200); } }
  },
  look(S, d, t) { const g = cuFoeG(), f = t < 420 ? Math.min(6, Math.floor(t / 60)) : Math.min(14, 7 + Math.floor((t - 420) / 50)); return erCu(g.atk[3][f], g.al && g.al[3] ? g.al[3][f] : 0); } });
function erCounterTry(now, ag) {      // the enemy Sukuna, when your swing is coming
  const d = dummy; if (vs.foe !== 'cu3' || !cuFoeOn() || vs.gi < ER.sucounter.gi || ag > 46 || atkAt < 0 && cuAtkAt < 0) return; const at = Math.max(atkAt, cuAtkAt); if (at === d.ctrSeen) return; d.ctrSeen = at;
  if (d.sx || d.fa || d.air || d.cap || (d.spT && now < d.spT.sucounter) || Math.random() > 0.15 + (vs.gi - 2) * 0.07) return;
  eSpStart(d, 'sucounter', now); d.dodgeUntil = now + 250;
}

// ---------------------------------------------------------------- GAMBIT: the CARD SPIN into the TOSS and KICK, the CARD RIDE, the ROD VAULT and PERCH
const erCard = (X, Y, chg, i) => { gbenDisc(ctx, X, Y, 6, '#7a2bff', chg ? 0.35 : 0.22); gbenDisc(ctx, X, Y, 4, '#ff5cd6', 0.3); ctx.globalAlpha = 1; ctx.drawImage(GB_CIMG[chg ? 1 : 0][i & 3], X - 3, Y - 5); };
const erGbPic = (d, src, lift) => { d.gbPic = src; d.gbLift = lift || 0; return erCu(src, lift); };
erAdd('gbspin', { who: 'cu7', gi: 2, cd: 9000, dur: 1600, p: 0.45, ok: (d, ag) => d.gbMode === 'cards' && ag >= 50 && ag <= 240,      // a card spins on his fingers, he flicks it up, jumps and kicks it at you (16; 22 charged at the higher grades)
  start(S, d) { snd('cecrackle'); S.chg = vs.gi >= 4; S.dir = d.x >= wx ? -1 : 1; },
  tick(S, d, c) {
    const t = c.t; if (!S.up && t >= 600) { S.up = true; snd('swing', 1); }
    if (!S.kick && t >= 950) { S.kick = true; snd('smack', 1); const x = d.x + S.dir * 14, y = gy - 68, ang = Math.atan2(gy - 30 - (gojoLift || 0) - y, Math.max(20, Math.abs(wx - x))); S.cx = x; S.cy = y; S.vx = S.dir * Math.cos(ang) * 400; S.vy = Math.sin(ang) * 400; shakeAmp = 2; shakeUntil = c.now + 100; }
    if (S.kick && !S.gone) { S.cx += S.vx * c.dt; S.cy += S.vy * c.dt;
      const top = gy - (stance === 'stand' ? 60 : 30) - (gojoLift || 0), bot = gy + 2 - (gojoLift || 0);
      if (!S.tried && Math.abs(S.cx - wx) < 14 && S.cy >= top - 6 && S.cy <= bot) { S.tried = true; const g0 = guardUp(c.now); if (erHit(erNum('gbkc' + (S.chg ? 1 : 0), S.chg ? 22 : 16, 40, {}), c.now) || g0) S.gone = true; }
      if (S.cy >= gy - 2 || Math.abs(S.cx - wx) > VW) S.gone = true;
      if (S.gone) { spark(S.cx, Math.min(S.cy, gy - 4), 12, ['#ff5cd6', '#e6c8ff', '#ffffff'], true, S.dir); snd('tink'); } }
  },
  look(S, d, t) { const g = cuFoeG(); if (t < 600) return erGbPic(d, g.atk[1][2]); if (t < 820) return erGbPic(d, g.atk[1][3], 0); if (t < 1200) { const k = (t - 820) / 380; return erGbPic(d, g.kickP[t < 865 ? 1 : t < 910 ? 2 : t < 990 ? 3 : t < 1060 ? 4 : 5], Math.round(30 * Math.sin(k * Math.PI))); } return erGbPic(d, g.atk[1][5]); },
  draw(S, d, t, now, cx) {
    const x = Math.round(cx + d.x - wx);
    if (t < 600) { const X = x + S.dir * 16, Y = gy - 40; gbenDisc(ctx, X, Y, 8, '#7a2bff', 0.2); ctx.save(); ctx.globalAlpha = 1; ctx.translate(X, Y); ctx.rotate(now / 40); ctx.drawImage(GB_CIMG[S.chg ? 1 : 0][0], -3, -5); ctx.restore(); }
    else if (!S.kick) { const k = (t - 600) / 350; erCard(x + S.dir * 15, Math.round(gy - 40 - 34 * Math.sin(k * 1.5708)), S.chg, (now / 60) | 0); }
    else if (!S.gone) erCard(Math.round(cx + S.cx - wx), Math.round(S.cy), S.chg, (now / 40) | 0);
    ctx.globalAlpha = 1; } });
erAdd('gbride', { who: 'cu7', gi: 3, cd: 13000, dur: 1150, p: 0.35, ok: (d, ag) => d.gbMode === 'cards' && ag >= 90 && ag <= 300,      // CARD RIDE: he throws a card, grabs it and is pulled along behind it, straight into you (10; then he drops in front of you)
  start(S, d) { snd('swing', 1); S.dir = d.x >= wx ? -1 : 1; },
  tick(S, d, c) {
    const t = c.t; if (t < 220) return;
    if (!S.on) { S.on = true; snd('dash', 1); snd('cecrackle'); }
    if (t < 900) { if (c.ag > 34) d.x += c.toward * Math.min(c.ag - 34, 300 * c.dt); if (!S.hit && c.ag <= 48) { S.hit = true; const g0 = guardUp(c.now); if (erHit(erNum('gbride', 10, 90, {}), c.now) || g0) { S.drop = true; spark(wx, gy - 30, 16, ['#ff5cd6', '#e6c8ff', '#ffffff'], true, S.dir); snd('smack', 3); } } }
    else if (!S.landed) { S.landed = true; snd('land', 1); puff(d.x, 4); }
  },
  look(S, d, t) { const g = cuFoeG(); if (t < 220) return erGbPic(d, g.atk[1][Math.min(5, Math.floor(t / 37))]); if (t < 900 && !S.drop) return erGbPic(d, gbFly(g.jump[0], -0.15).pic, 8); if (t < 1050) return erGbPic(d, g.jump[9], Math.max(0, Math.round(8 * (1 - (t - 900) / 150)))); return erGbPic(d, g.jump[11]); },
  draw(S, d, t, now, cx) { if (t >= 900 || S.drop) return; const x = Math.round(cx + d.x - wx), X = x + S.dir * (t < 220 ? 16 + t / 8 : 36), Y = gy - 34 + Math.round(Math.sin(now / 50) * 2); for (let i = 1; i < 6; i++) gbenDisc(ctx, X - S.dir * i * 9, Y, Math.max(1, 5 - i), '#b06bff', 0.4 - i * 0.06); erCard(X, Y, true, (now / 40) | 0); ctx.globalAlpha = 1; } });
erAdd('gbvaultp', { who: 'cu7', gi: 2, cd: 15000, dur: 2900, p: 0.35, ok: (d, ag) => d.gbMode === 'rod' && ag >= 30 && ag <= 140,      // ROD VAULT: he plants the rod, is pulled up it and crouches on top (only a jumping blow reaches him), then drops
  start(S, d) { S.x0 = d.x; S.dir = d.x >= wx ? -1 : 1; S.max = Math.max(0, Math.abs(d.x - wx) - 26); snd('jump'); gbRings.push({ t0: pnow(), x: d.x, big: true }); },
  tick(S, d, c) {
    const t = c.t; if (t < 520) { const k = Math.min(9, Math.floor(t / 52)); d.x = S.x0 + S.dir * Math.min(S.max, GB_ROD.vsx[k]); if (k >= 2 && !S.pl) { S.pl = 1; snd('land', 0); shakeAmp = 1; shakeUntil = c.now + 90; } }
    if (t > 260 && t < 2400 && (gojoLift || 0) <= 10) d.dodgeUntil = c.now + 80;      // (up there your standing blows go under him)
    if (!S.down && t >= 2750) { S.down = true; snd('land', 1); puff(d.x, 5); gbRings.push({ t0: c.now, x: d.x, big: false }); }
  },
  look(S, d, t) { const g = cuFoeG(); if (t < 520) { const k = Math.min(9, Math.floor(t / 52)); return erGbPic(d, g.rv[k], GB_ROD.lifts[35 + k]); } if (t < 2400) return erGbPic(d, g.rp[Math.floor((t - 520) / 140) % 6], GB_ROD.rodH); const k = Math.min(1, (t - 2400) / 350); return erGbPic(d, g.jump[k < 0.7 ? 8 : 11], Math.round(GB_ROD.rodH * (1 - k * k))); } });
// ---------------------------------------------------------------- HIS TWO BIG ONES, turned round onto you (you watch them, no control): the BLACK FLASH ULTIMATE and the HOMETOWN
function erUltHit(S, d, i, now) {      // blow i of the ULTIMATE lands on you (your numbers: 20 / 25 / 30 / 75, half when he casts it in INHERITENCE)
  const dm = Math.max(1, Math.round(YUT.dmg[i] * S.f)); say('' + dm, wx, '#ff9a5a', 8, now + 30); vsHurt(dm, now); hurtK = i === 3 ? 4 : 1; hurtAt = now; snd('hurt', hurtK);
  if (i === 3) { S.rel = now; S.v = 620; S.hr = gojoLift || 0; yuBig(now, wx, d.x); return; }
  snd('hit', 3); snd('smack', 3); erShake(now, 120, 2); buzz(60); bfFx(now, wx, [22, 21, 20][i]); const b = bfList[bfList.length - 1]; if (b) b.y = gy - [24, 46, 44][i] - Math.round(gojoLift || 0);
}
erAdd('yult', { who: 'yuji', gi: 4, cd: YUT.cd, dur: 9000, p: 0.25, armor: true, ok: (d, ag, now) => ag <= YUT.reach && stance === 'stand' && erGrabOk(now, 4) && !yu,
  start(S, d) { S.beat = -1; S.bAt = S.at; S.hit = [false, false, false, false]; S.ti = [0, 0, 0, 0]; S.lift = 0; S.h = 0; S.sd = d.x >= wx ? 1 : -1; S.f = d.inhUntil ? 0.5 : 1; S.rel = 0; snd('swing', 3); },
  tick(S, d, c) {
    const now = c.now; if (S.beat < 0) { S.beat = 0; S.bAt = now; }
    let fa = (now - S.bAt) * YU_ATK.fps[YUT.k[S.beat]] / 1000;
    if (S.beat < 3 && fa >= YUT.next[S.beat]) { S.beat++; S.bAt = now; fa = 0; if (S.beat === 1 || S.beat === 3) snd('charge'); }
    const i = S.beat; if (!S.hit[i] && fa >= YUT.imp[i]) { S.hit[i] = true; S.ti[i] = now; if (i === 2) S.h2 = S.h; erUltHit(S, d, i, now); if (vs.ph !== 'fight') return; }
    S.lift = yuLiftAt(YUT.k[i], fa); if (i === 0 && !S.hit[0]) d.x = wx + S.sd * Math.max(YUT.near, Math.abs(d.x - wx) - 360 * c.dt);      // (he closes up while he coils)
    if (S.rel) { S.v *= Math.exp(-5 * c.dt); S.hr = Math.max(0, S.hr - 90 * c.dt); erHold(now, wx - S.sd * S.v * c.dt, S.hr); erFlat(now); }      // (blasted away, flat)
    else {
      const u = x => yuEase((now - x) / 1000 / YUT.rise);      // (the same heights as the enemy you hold: thrown up, popped, slammed down)
      S.h = !S.hit[0] ? 0 : S.hit[2] ? S.h2 * (1 - Math.pow(Math.min(1, (now - S.ti[2]) / 1000 / YUT.fall), 2)) : YUT.hov * u(S.ti[0]) + (S.hit[1] ? YUT.pop * yuEase((now - S.ti[1]) / 120) : 0);
      erHold(now, wx, S.h); if (S.hit[2] && S.h <= 0.2 && !S.landed) { S.landed = true; puff(wx, 8); snd('land', 1.4); erShake(now, 120, 2); }
    }
    if (i === 3 && fa >= 15 && S.rel && now - S.rel > 900) eSpEnd(d, now);
  },
  look(S, d, t) { const k = YUT.k[Math.max(0, S.beat)]; return Object.assign(erY(d, k, (t - (S.bAt - S.at)) * YU_ATK.fps[k] / 1000), { lift: S.lift }); } });

const erMe = { get x() { return wx; }, get airH() { return gojoLift || 0; } };      // (the scissor marks of his HOMETOWN follow you)
const erSignFi = t => { const f = t * YU_ATK.fps[32] / 1000; return Math.floor(f < 11 ? f : 5 + (f - 5) % 6); };      // (the hand sign, held while his cut-in plays)
erAdd('yhome', { who: 'yuji', gi: 4, cd: 1e9, dur: HD.pose + HD.face + HD.burst, p: 0, armor: true, ok: () => true,      // (erTick starts it: only in INHERITENCE, once)
  start(S, d) {
    d.homeUsed = true; erHold(S.at, wx, 0); combo = 0;
    dom = { kind: 'home', rev: true, ph: 'pose', p0: S.at, t0: S.at, last: S.at, zoomed: false, burst: false, town: false, si: 0, cum: 0, fin2: false, marks: [], ping: S.at + 1500 + HD.pose + HD.face + HD.burst };
    snd('domainstart'); say('DOMAIN EXPANSION', d.x, '#ff3a4a', 12, S.at);
  },
  tick() {}, look(S, d, t) { return erY(d, 32, erSignFi(t)); } });

function erTriggers(now, ag) { erLagTry(now, ag); erDodgeTry(now, ag); erCounterTry(now, ag); erMgTry(now, ag); }      // (updateFighterVs, once he can act)
// ER_END
