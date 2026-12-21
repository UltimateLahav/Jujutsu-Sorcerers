// ================================================================ v1.322 THE FATALITIES OF FLASH AND GAMBIT ON YOU (this file is spliced into the page right after Sukuna's other moves; fatGo starts it, srFrame hands over to it)
// The user: "Add everything that the enemies are missing that the user can do" and, asked whether the fatalities are enemy moves too: "Yes, at low health". The enemies Ryu, Iron Man, Sukuna, Yuji, Verity, the Cat and Freddy already did their FATALITY to you; the enemies Flash and Gambit did not have one (the game fell back on Gojo's own scene turned round, which showed YOU doing it). Here they are: what you do to the enemy when you play them, done to you. Like the other enemies' they are cutscenes of their own, on their own clock: you are drawn by the kit of the other fatalities (yfKit: your own pictures, never the inverted ones), the whole picture is turned round (the attacker is on the right, facing you), nothing can be done, the buttons and the bars are gone, and at the end you are out and the enemy wins the round.
//   FLASH (the NECK SNAP, tools/flash.js): he charges (yellow speed lines), blitzes in front of you and punches your face four times, blitzes behind you, back in front, kicks you, and then runs round you with eight fast punches from all sides; he takes your head in his hands and slowly turns it (slow motion, a heartbeat), and the head SNAPS round at the CRACK (a white flash, rays, the colours go); the body hangs and falls backwards; FATALITY, black. The times and the zoom are his own (FL_F_K, FL_F_H, flFeo, flFTwist, flFFall, FL_F_Z, flFRate).
//   GAMBIT (the ROD, tools/gambit_fat.js): a punch to the face, the rod comes out and SLAMS into it, lifting you 32 px into the air; he pulls the rod back and the cards out and throws six: each one cuts you; he grabs the rod, a card cuts the tip to a point, it powers up with purple aura; the STAB through your head in slow motion; he pulls the rod out and the BRAIN falls (the blood and the brain follow the game's gore setting: FULL = everything, CLEAN = blood but no brain, OFF = sparks); you fall. His times, his pictures (gbFatPic), the rod (the copy of gbFatRod below), the cards and the blood (gfBlood) are his own.
// Nothing here touches the enemy's own state, and your own state is put right at the end by the round that ends: vs.hp = 0, endRound('enemy', 'fatal'), as for the others.
function enfStart(now, n) {
  const d = dummy, g = CU_GAME[n]; if (!g || !g.frames || !g.frames.length) return false;
  if (n === 8 && !(g.bz && g.atk[0] && g.atk[2])) return false; if (n === 7 && !(g.rm1a && g.rm1b && g.rult && g.atk[1])) return false;
  cineClear(); closeSettings(); stickDown = false; d.ai = 'rest'; d.pull = null; d.vx = 0; d.vact = null; d.cact = null; d.cheld = null; d.held = null; d.fa = null; vs.catHold = 0;
  slowAt = -1e9; slowFin = false; stopMs = 0; cuAtkAt = cuJumpAt = -1; cuDash = null; cuShots = []; cuAtkQ = cuLpQ = 0; blkAt = blkEnd = -1; stance = 'stand'; gojoLift = 0; $('pad').classList.add('cine'); $('hud').classList.add('cine'); snd('fatalstart');
  sr = { enf: n, u: 0, wx0: wx, g0: Math.max(26, Math.min(FAT_RANGE, Math.abs(d.x - wx))), did: {}, K: yfKit(vs.me, true), inv: !!vs.inv, drops: [], splats: [], cuts: [], cards: [], brain: null, trail: [], shake: 0, titleNow: 0, crackNow: 0, skipped: false, tapAt: -1e9, fxA: 0, wasRun: false };
  return true;
}
function enfEnd(now) {      // you are out and the enemy wins the round
  const s = sr; wx = s.wx0; srReset(); blackUntil = now + 500; if (!vs || vs.ph !== 'fight') return;
  vs.hp = 0; vs.sh = 0; vs.hitAt = now; endRound('enemy', 'fatal', now);
}
function enfVic(s, now, p) {      // your picture for a pose of the script: ['idle'] or ['rx', which of the ten reactions, 0 - 1]
  return yfVPic(s.K, p, now, false);
}
function enfSplit(src, info, x, l, rot, tw) {      // your picture in two pieces: the body (turned about your feet) and the head (turned about the neck: it turns narrow and round, trembling, and snaps); you face left in this picture (the whole of it is turned round on the screen)
  const hx = info.cx - info.x0, top = info.top || 0, w = src.width, h = src.height, cut = Math.round(h * 0.34);
  yfSave(); ctx.translate(Math.round(x), gy + 2 - Math.round(l)); if (rot) ctx.rotate(rot); ctx.scale(-1, 1);
  ctx.drawImage(src, 0, cut, w, h - cut, -hx, -62 - top + cut, w, h - cut);
  if (tw) { ctx.save(); ctx.translate(tw.off, -62 - top + cut); ctx.rotate(tw.tilt); ctx.scale(tw.sx, 1); ctx.drawImage(src, 0, 0, w, cut, -hx, -cut, w, cut); ctx.restore(); } else ctx.drawImage(src, 0, 0, w, cut, -hx, -62 - top, w, cut);
  yfRestore();
}
function enfZoom(z, mx, my) {      // the camera: zoom z about the middle of the two of them, kept inside the picture
  const hw = VW / 2 / z, hh = VH / 2 / z; return { z, fx: Math.max(hw, Math.min(VW - hw, mx)), fy: Math.max(hh, Math.min(VH - hh, my)) };
}
function enfFrame(now, dt) {
  const s = sr, n = s.enf, cx = Math.round(VW / 2), END = n === 8 ? FL_F_END : GF_END;
  keyL = keyR = padL = padR = jumpReq = atkReq = crReq = lpReq = dashReq = ceReq = domReq = blockHeld = false; fatReq = 0; cuAtkQ = cuLpQ = 0;
  dt = Math.min(0.05, dt || 0.016); const rate = n === 8 ? flFRate(s.u) : gfRate(s.u); s.u += dt * 1000 * rate; const te = s.u, sdt = dt * rate; wx = s.wx0; gojoLift = 0; popups.length = 0;
  s.shake *= Math.exp(-dt * 9); let shx = 0, shy = 0; if (s.shake > 0.25 && !SET.lite) { shx = (Math.random() * 2 - 1) * s.shake; shy = (Math.random() * 2 - 1) * s.shake; }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  ctx.translate(VW, 0); ctx.scale(-1, 1);      // (the whole picture is turned round: he is on the right, facing you)
  const cam = n === 8 ? enfFlash(s, te, now, dt, cx) : enfGambit(s, te, now, dt, cx);
  suFgCamBegin({ z: cam.z, fx: cam.fx, fy: cam.fy, sx: shx, sy: shy, roll: 0 });
  drawBackdrop(now); drawSmoke(now, sdt); cam.draw(); drawSparks(now, sdt);
  ctx.restore(); ctx.restore();
  enfPost(s, te, now, END);
  if (te >= END) enfEnd(now);
}
function enfPost(s, te, now, END) {      // the end of the frame (screen pixels): the vignette, the speed lines, the flash of the crack or the stab, the cinema bars, the word FATALITY and the fade to black
  const n = s.enf, r = now - (s.t0 = s.t0 || now), a0 = ctx.globalAlpha; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const heart = n === 8 ? (te >= 2860 && te < FL_F_CRACK ? flSm(te, 2860, 3200) : 0) : (te >= 3990 && te < 5000 ? 1 : 0);
  const dk = n === 8 ? 0.5 + 0.3 * flSm(te, 2850, 3350) : 0.45 + 0.3 * flSm(te, 3000, 3950), gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.65); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (dk * Math.min(1, r / 300)).toFixed(2) + ')'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (heart > 0 && (n === 8 || gfBloodOn())) { const pu = Math.pow(Math.max(0, Math.sin(now / 130)), 4) * 0.35 * heart, g2 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g2.addColorStop(0, 'rgba(120,0,10,0)'); g2.addColorStop(1, 'rgba(120,0,10,' + pu.toFixed(2) + ')'); ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH); }
  if (n === 7 && te >= 2950 && te < 5100) { const pw = gfPow(te), g3 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g3.addColorStop(0, 'rgba(90,20,160,0)'); g3.addColorStop(1, 'rgba(90,20,160,' + (0.28 * pw * (0.7 + 0.3 * Math.sin(now / 90))).toFixed(2) + ')'); ctx.fillStyle = g3; ctx.fillRect(0, 0, VW, VH); }
  if (n === 8 && (s.wasRun || te < FL_F_CH)) { ctx.globalAlpha = 0.75; for (let i = 0; i < 16; i++) { const h = Math.imul(i * 7919 + ((now / 50) | 0) * 104729, 2246822519) >>> 0, y = h % VH, len = 40 + (h >> 8) % 120, x0 = (h >> 16) % VW; ctx.fillStyle = i % 3 ? '#ffe14a' : '#fff9b0'; ctx.fillRect(x0, y, len, 1); } ctx.globalAlpha = 1; }
  if (s.crackNow) { const u = (now - s.crackNow) / 500; if (u < 1) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 1 - u; const hx = Math.round(VW / 2), hy = Math.round(VH / 2 - 20); for (let i = 0; i < 14; i++) { const h = Math.imul(i * 40503 + 7, 2654435761) >>> 0, an = i * Math.PI / 7 + (h % 100) / 400, len = 12 + u * (40 + h % 30); for (let q = 5; q < len; q += 2) ctx.fillRect(Math.round(hx + Math.cos(an) * q + ((q >> 2) % 2)), Math.round(hy + Math.sin(an) * q), 1, 1); } ctx.globalAlpha = 1; } if (u < 0.6) { ctx.globalAlpha = Math.pow(1 - u / 0.6, 2) * 0.95; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; } }
  if (s.stabNow) { const u = (now - s.stabNow) / 520; if (u < 1) { ctx.globalAlpha = Math.pow(1 - u, 2) * 0.9; ctx.fillStyle = '#f0dcff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; } }
  const bh = Math.round(VH * 0.14 * flSm(r, 0, 450)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh);
  if (s.titleNow) { const k = (now - s.titleNow) / 1000; ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * Math.min(1, k / 0.3)).toFixed(2) + ')'; ctx.fillRect(0, bh, VW, VH - 2 * bh); fatTitle(k, 1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  if (te > END - 320) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (te - (END - 320)) / 300).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore(); ctx.globalAlpha = a0;
}
// ---- FLASH'S NECK SNAP
function enfFlash(s, te, now, dt, cx) {      // the script of Flash's fatality, with you as the victim; returns the camera and the drawing (in the turned-round picture: you are on the right of him, facing left)
  const g = CU_GAME[8], P = g.bz, H = FL_F_H, once = (k, fn) => { if (!s.did[k]) { s.did[k] = 1; fn(); } };
  const jit = te >= 1900 && te < 2750 ? (Math.floor(te / 50) % 2 ? 1 : -1) : te >= 2850 && te < 3250 ? (Math.floor(te / 40) % 2 ? 1 : -1) : 0, ex = s.g0 + flFeo(te) + jit;      // (where you are: pulled in by the grab, lunged at, kicked)
  const rl = flFrel(te, -s.g0), dead = te >= FL_F_CRACK; if (!dead) s.fxA = ex + rl.r; const fx = dead ? s.fxA : ex + rl.r, flip = rl.run ? !!rl.left : rl.r > 0, pic = flFPose(te, rl, g, P);
  for (let i = 0; i < H.length; i++) if (!s.did['h' + i] && te >= H[i][0]) { s.did['h' + i] = 1; const k = H[i][2]; s.hitAt = te; s.hitK = k === 'k' ? 5 : k === 'r' ? 0 : 3; spark(wx + ex - 4, gy - 44, k === 'r' ? 6 : 14, ['#fff9b0', '#ffe14a', '#ffffff'], k !== 'r', flip ? 1 : -1); snd(k === 'k' ? 'smack' : 'hit', 1); if (k !== 'r') s.shake = Math.max(s.shake, 3); }
  if (te >= 2800) once('slowin', () => snd('slowin')); if (te >= 3600) once('slowout', () => snd('slowout'));
  if (te >= 2860 && te < FL_F_CRACK && now - (s.hb || 0) > 420) { s.hb = now; snd('land', 0.7); }
  if (te >= FL_F_CRACK) once('crack', () => { s.crackNow = now; s.shake = 7; spark(wx + ex - 2, gy - 50, 40, ['#ffffff', '#fff9b0', '#ffe14a'], true, flip ? 1 : -1); snd('concboom'); snd('land', 2); });
  if (te >= FL_F_TITLE) once('title', () => { s.titleNow = now; snd('finisher'); });
  if (rl.run && !s.wasRun) { s.trail.push({ x: s.lastFx === undefined ? fx : s.lastFx, pic: s.lastPic || pic, flip: s.lastFlip, t: now }); snd('dash', 1); } s.wasRun = rl.run; s.lastFx = fx; s.lastPic = pic; s.lastFlip = flip;
  s.trail = s.trail.filter(q => now - q.t < 260);
  // your picture: idle, a reaction to each blow, then limp (the head turns in the grip, snaps, the body falls)
  let vp; if (s.hitAt !== undefined && te - s.hitAt < 260 && te < 1900) vp = enfVic(s, now, ['rx', s.hitK, Math.min(1, (te - s.hitAt) / 260)]); else if (te >= 1900 && te < FL_F_CRACK) vp = enfVic(s, now, ['rx', 1, 0.35]); else if (dead) vp = enfVic(s, now, ['rx', 1, 0.7]); else vp = enfVic(s, now, ['idle']);
  const tw = flFTwist(te), fall = dead ? flFFall(te) : null, mid = cx + (fx + ex) / 2;
  const cam = enfZoom(flFZoomAt(te), mid, gy - 40);
  cam.draw = () => {
    shadow(cx + ex, 9); shadow(cx + fx, 9);
    for (const q of s.trail) { ctx.globalAlpha = 0.45 * (1 - (now - q.t) / 260); yfSpr(s.inv ? invOf(q.pic) : q.pic, CUEN_INFO, cx + q.x, 0, q.flip ? -1 : 1); } ctx.globalAlpha = 1;
    if (tw || fall) enfSplit(vp.src, vp.info, cx + ex, 0, fall ? fall.ang * -1 : 0, tw ? { sx: tw.sx, tilt: tw.tilt + (fall ? fall.droop : 0), off: tw.off } : fall ? { sx: -0.6, tilt: 0.5 + fall.droop, off: 2 } : null);
    else yfSpr(vp.src, vp.info, cx + ex, 0, -1);
    yfSpr(s.inv ? invOf(pic) : pic, CUEN_INFO, cx + fx, 0, flip ? -1 : 1);
  };
  return cam;
}
// ---- GAMBIT'S ROD
function enfGbRod(s, te, r0, head) {      // the rod of the picture drawn now, turned by the script (null = no rod in his hand: the punch, the cards); the copy of gbFatRod: head = where your head is in the pixels of his picture
  if (!r0) return null;
  const G = [r0[4], r0[5]], gap = Math.hypot(r0[6] - r0[4], r0[7] - r0[5]); let T = null, ang = null, grip = 20, len = 46;
  if (te >= 1000 && te < 1300) ang = 0.8 - 1.9 * flSm(te, 1000, 1250);
  else if (te >= 2950 && te < 3950) ang = -1.2 - 0.12 * Math.sin(te / 80);
  else if (te >= 3950 && te < 5000) { const u = [head[0] + 6 - G[0], head[1] - G[1]], nn = Math.hypot(u[0], u[1]) || 1, back = te < 4660 ? 0 : 52 * flSm(te, 4660, 5000), pre = te < 3990 ? -26 * (1 - flSm(te, 3950, 3990)) : 0; T = [G[0] + u[0] / nn * (nn - back + pre), G[1] + u[1] / nn * (nn - back + pre)]; }
  if (ang === null && !T) return r0;
  let ux, uy; if (T) { ux = T[0] - G[0]; uy = T[1] - G[1]; const nn = Math.hypot(ux, uy) || 1; ux /= nn; uy /= nn; } else { ux = Math.cos(ang); uy = Math.sin(ang); T = [G[0] + ux * (len - grip), G[1] + uy * (len - grip)]; }
  return [G[0] - ux * grip, G[1] - uy * grip, T[0], T[1], G[0], G[1], G[0] - ux * gap, G[1] - uy * gap, r0[8], r0[9]];
}
function enfGambit(s, te, now, dt, cx) {      // the script of Gambit's fatality, with you as the victim
  const g = CU_GAME[7], once = (k, fn) => { if (!s.did[k]) { s.did[k] = 1; fn(); } }, dts = dt * gfRate(te);
  const jit = (te >= 1900 && te < 2950) ? (Math.floor(te / 45) % 2 ? 1 : -1) * 0.6 : (te >= 3980 && te < 4700) ? (Math.floor(te / 35) % 2 ? 1.2 : -1.2) : 0, vx = s.g0 + gfPush(te) + jit, L = gfLift(te), hd = [wx + vx - 2, gy - L - 50];      // (where you are, how high the rod holds you, and your head)
  const wb = (x, y, n, dir, big) => gfBlood(s, now, x, y, n, dir, big), W = wx + vx;
  once('p', () => { if (te < 380) { delete s.did.p; return; } snd('smack', 1); spark(W - 4, gy - 48, 10, ['#fff9b0', '#ffe14a', '#ffffff'], true, -1); s.shake = 3; wb(W - 3, gy - 46, 8, 1, false); s.rx = 5; s.rxAt = te; });
  once('r', () => { if (te < 600) { delete s.did.r; return; } snd('cecrackle'); });
  once('s', () => { if (te < 930) { delete s.did.s; return; } snd('concboom'); snd('land', 2); spark(W - 4, gy - 46, 22, ['#e6c8ff', '#b06bff', '#ffffff'], true, -1); s.shake = 6; flash(now, 120, 0.35); wb(W - 3, gy - 46, 22, 1, true); s.cuts.push({ dx: -1, dy: 46, a: 0.2, big: true }); s.rx = 4; s.rxAt = te; });
  once('c', () => { if (te < 1450) { delete s.did.c; return; } snd('swing', 0); });
  for (let i = 0; i < 6; i++) once('t' + i, () => { if (te < 1900 + i * 150) { delete s.did['t' + i]; return; } snd('swing', i & 1); s.cards.push({ t0: te, i, from: [wx + 20, gy - 38], to: [W + (i % 3 - 1) * 2, gy - L - 14 - ((i * 11) % 38)], hit: false }); });
  for (const c of s.cards) if (!c.hit && te - c.t0 >= 170) { c.hit = true; snd('smack', 0); spark(c.to[0] - 3, c.to[1], 6, ['#ffffff', '#ffe0ff'], false, -1); s.cuts.push({ dx: (c.i % 3 - 1) * 2 + (c.i % 2 ? -3 : 3), dy: gy - L - c.to[1], a: (c.i % 2 ? -0.6 : 0.6) + c.i * 0.11, big: false }); wb(c.to[0] - 3, c.to[1], 7, 1, false); s.shake = Math.max(s.shake, 1.5); s.rx = 1; s.rxAt = te; }
  if (te >= 2950 && te < 3700 && now - (s.sh || 0) > 220) { s.sh = now; s.shake = Math.max(s.shake, 0.8 + 3 * flSm(te, 2950, 3700)); }
  once('sp', () => { if (te < 3300) { delete s.did.sp; return; } snd('slowin'); snd('cecrackle'); gbSharp({}, now); });
  once('sw', () => { if (te < 3560) { delete s.did.sw; return; } snd('finisher'); });
  once('stab', () => { if (te < 3990) { delete s.did.stab; return; } snd('concboom'); snd('fatalstart'); spark(hd[0], hd[1], 34, ['#ffffff', '#e6c8ff', '#b06bff'], true, 1); s.shake = 8; flash(now, 150, 0.55); s.stabNow = now; wb(hd[0] + 6, hd[1], 30, 1, true); wb(hd[0] - 4, hd[1], 14, -1, true); s.wound = true; s.rx = 6; s.rxAt = te; });
  if (s.wound && te >= 4050 && te < 4650 && now - (s.hb || 0) > 200) { s.hb = now; snd('land', 0.7); wb(hd[0] + 5, hd[1] + 2, 3, 1, false); }
  once('pull', () => { if (te < 4660) { delete s.did.pull; return; } snd('slowout'); snd('smack', 2); s.shake = 6; spark(hd[0], hd[1], 20, ['#ff2a2a', '#c21020', '#ffffff'], true, -1); wb(hd[0] - 2, hd[1], 26, -1, true); });
  if (!s.brain && te >= 4730 && gfBrain()) { s.brain = { x: hd[0] - 1, y: hd[1] + 1, vx: -22, vy: -48, rot: 0, vr: -5, on: true }; snd('hurt', 3); }
  if (s.did.pull && te < 5400 && now - (s.bl || 0) > 90) { s.bl = now; wb(hd[0] - 1, hd[1] + 4, 2, -1, false); }
  if (te >= GF_TITLE) once('title', () => { s.titleNow = now; snd('finisher'); });
  for (const p of s.drops) { p.vy += 380 * dts; p.x += p.vx * dts; p.y += p.vy * dts; if (p.y >= gy + 1) { p.dead = true; if (s.splats.length < 90) s.splats.push({ x: p.x, w: p.w + 1 }); } } s.drops = s.drops.filter(p => !p.dead);
  const B = s.brain; if (B && B.on) { B.vy += 380 * dts; B.x += B.vx * dts; B.y += B.vy * dts; B.rot += B.vr * dts; if (B.y >= gy - 2) { B.y = gy - 2; B.on = false; B.rot = 0.2; snd('land', 0); snd('smack', 0); wb(B.x, gy - 2, 14, 1, true); s.pool = now; } }
  if (s.pool) s.poolR = Math.min(16, (now - s.pool) / 120);
  // the pictures
  const pic = gbFatPic(g, null, te), r0 = GB_RDM.get(pic), headP = [32 + (hd[0] - wx), hd[1] - (gy - 61)];
  let vp; const rxA = s.rx !== undefined && te - s.rxAt < 280 ? Math.min(1, (te - s.rxAt) / 280) : -1;      // (your pictures: the ones of the ten reactions that stand up: a flinch at every blow, doubled over while the rod holds you, rigid on the rod, a collapse when it is pulled out)
  if (te >= 4660) vp = enfVic(s, now, ['rx', 9, 0.5]); else if (te >= 3990) vp = enfVic(s, now, ['idle']); else if (rxA >= 0 && te < 930) vp = enfVic(s, now, ['rx', 5, rxA]); else if (rxA >= 0) vp = enfVic(s, now, ['rx', 5, rxA]); else if (te >= 930) vp = enfVic(s, now, ['rx', 1, 0.4]); else vp = enfVic(s, now, ['idle']);
  const fallA = 1.45 * Math.pow(flSm(te, 5300, 6150), 2), hu = flSm(te, 3600, 3950) * (1 - flSm(te, 5200, 5700)), Z = gfZoomAt(te);
  const mx = cx + vx / 2, cam = enfZoom(Z, mx + (vx - vx / 2) * hu * 0.7, gy - 40 - hu * (12 + L * 0.9) + 26 * flSm(te, 5300, 6000));
  cam.draw = () => {
    const ax = cx + vx;
    ctx.fillStyle = '#7a0a10'; if (gfBloodOn()) { for (const p of s.splats) ctx.fillRect(Math.round(cx + p.x - wx), gy + 1 + (p.w & 1), p.w, 1); if (s.poolR) { const pr = Math.round(s.poolR) + 3; ctx.fillStyle = '#5c070c'; ctx.fillRect(Math.round(ax) - 4 - pr, gy + 2, 2 * pr + 8, 2); ctx.fillStyle = '#8c0e16'; ctx.fillRect(Math.round(ax) - 3 - pr, gy + 2, 2 * pr + 4, 1); } }
    shadow(cx + vx, 9); shadow(cx, 9);
    yfSpr(vp.src, vp.info, ax, L, -1, { r: fallA });
    yfSpr(s.inv ? invOf(pic) : pic, CUEN_INFO, cx, 0, 1);
    if (r0) { const rr = enfGbRod(s, te, r0, headP); gbRodSharp = te >= 3350; gbRodPow = gfPow(te); gbRodTip = te < 3950 ? gbRodPow : 0.2; if (rr) gbRodDraw(now, cx, rr); gbRodSharp = false; gbRodPow = 0; gbRodTip = 0; }
    enfGbFront(s, te, now, cx, ax, L);
  };
  return cam;
}
function enfGbFront(s, te, now, cx, ax, ah) {      // in front of the sprites: the cuts and the wound on you, the cards in flight, the brain (the copy of gbFatFront)
  const a0 = ctx.globalAlpha, blood = gfBloodOn();
  if (blood) for (const c of s.cuts) { const y0 = gy - ah - c.dy, x0 = ax + c.dx - 4, L = c.big ? 14 : 9, ca = Math.cos(c.a), sa = Math.sin(c.a); ctx.fillStyle = '#c21020'; for (let i = 0; i < L; i++) ctx.fillRect(Math.round(x0 + ca * i), Math.round(y0 + sa * i), 1, 1); ctx.fillStyle = '#ff5a5a'; for (let i = 1; i < L - 1; i += 3) ctx.fillRect(Math.round(x0 + ca * i), Math.round(y0 + sa * i) - 1, 1, 1); ctx.fillStyle = '#7a0a10'; const dr = Math.min(10, (te - 1900) / 200); ctx.fillRect(Math.round(x0 + ca * L * 0.6), Math.round(y0 + sa * L * 0.6) + 1, 1, Math.max(1, Math.round(dr))); }
  if (s.wound && blood) { const wx0 = ax - 3, wy0 = gy - ah - 52; ctx.fillStyle = '#2a0408'; ctx.fillRect(wx0, wy0, 4, 4); ctx.fillStyle = '#c21020'; ctx.fillRect(wx0 - 1, wy0 + 1, 6, 2); ctx.fillStyle = '#7a0a10'; const len = Math.min(26, (te - 3990) / 40); if (te < 5300) ctx.fillRect(wx0 + 1, wy0 + 4, 1, Math.max(0, Math.round(len))); else ctx.fillRect(wx0 + 1, wy0 + 4, 1, 26); }
  for (const c of s.cards) { const u = Math.min(1, (te - c.t0) / 170); if (c.hit) continue; const x = cx + c.from[0] - wx + (c.to[0] - c.from[0]) * u, y = c.from[1] + (c.to[1] - c.from[1]) * u; ctx.globalAlpha = 0.4; ctx.fillStyle = '#b06bff'; for (let k = 1; k <= 3; k++) ctx.fillRect(Math.round(x - 4 * k), Math.round(y - (c.to[1] - c.from[1]) / 170 * 4 * k), 2, 1); ctx.globalAlpha = 1; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(te / 45 + c.i); ctx.drawImage(GB_CIMG[1][c.i % 4], -3, -5); ctx.restore(); }
  if (te >= 1450 && te < 1900) { const hx = cx + 20, hy = gy - 38, pu = 0.5 + 0.5 * Math.sin(now / 90); gbDisc(hx, hy, 7, '#7a2bff', 0.2 + 0.1 * pu); ctx.globalAlpha = 1; for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.5 + k * 0.3); ctx.drawImage(GB_CIMG[1][k % 4], -3, -12); ctx.restore(); } }
  const B = s.brain; if (B && B.on !== undefined && gfBrain()) gfBrainDraw(Math.round(cx + B.x - wx), Math.round(B.y), B.rot);
  ctx.globalAlpha = a0;
}
