// ================================================================ v1.314 GAMBIT'S FATALITY (this file is spliced into the page by the build, after tools/gambit.js)
// The user: "Now the fatality will go like this: gambit will punch the enemy in the face as he pulls out his rod slamming it to the enemy's face lifting him up and then he pulls his rod back and pulls his cards out and then throws them at the enemy slicing him as he grabs his rod and cuts it to be sharp as he powers it up with his purple aura as he stabs the enemy in the head and when he pulls the rod out, the enemy's brain falls out in a horrifying and gore moment, this is a fatality so make it a cutscene"
// (asked: the same rules as Flash's: the FATALITY button (key H), the enemy at 20 % health or less and close, half of the energy (free in Training), in any of his modes; the blood and the brain follow the game's gore setting: FULL = everything, CLEAN = blood but no brain, OFF = none, the same scene with sparks).
// It is the script `gbfat` of gbS (the pictures of his M1 and the others, no new art), run on its own clock S.te that slows down for the stab (gfRate). The rod is steered by gbFatRod (it follows the script's angle, or points at the enemy's head), the blood, the cuts, the cards in flight and the brain are drawn by gbFatFront (in the world, inside the camera), the camera by gbZoom, the bars, the vignette, the flash, the word FATALITY and the fade by gbPost.
//  0.00 s ready | 0.25 PUNCH to the face | 0.60 the rod comes out | 0.78 SLAM to the face (0.93) and it LIFTS him up (1.0 - 1.35) | 1.3 the rod is pulled back, 1.45 the CARDS come out | 1.9 six cards are THROWN (every 0.15 s): each one cuts him |
//  2.95 he grabs the rod, a card CUTS THE TIP to a point (3.3) while the rod POWERS UP | 3.95 the STAB through the head (slow motion) | 4.65 the rod is pulled out and the BRAIN falls | 5.3 he falls | 5.6 FATALITY | 6.7 black, K.O.
const GF_END = 6700, GF_TITLE = 5600;
const GF_Z = [[0, 1], [250, 1.25], [600, 1.2], [930, 1.75], [1300, 1.45], [1900, 1.4], [2750, 1.5], [2950, 1.8], [3700, 2.1], [3950, 2.6], [4800, 2.6], [5300, 1.9], [6000, 1.45], [6700, 1.3]];      // (the camera's zoom: [script ms, factor])
const gfRate = te => te < 3800 ? 1 : te < 3900 ? 1 - 0.7 * flSm(te, 3800, 3900) : te < 4650 ? 0.3 : te < 5000 ? 0.3 + 0.7 * flSm(te, 4650, 5000) : 1;      // (the speed of the scene's clock: slow motion for the stab and the pull)
let gbFCine = false, gbRodSharp = false, gbRodPow = 0, gbRodTip = 0;      // (the pad and the HUD are hidden; the rod's tip is a point; how far the rod is powered up, 0 - 1)
const gbFatOn = () => gbSOn() && gbS.kind === 'gbfat';
const gfGore = () => typeof gdSet === 'function' ? gdSet() : 0, gfBloodOn = () => gfGore() <= 1, gfBrain = () => gfGore() === 0;
function gbFatClean() { if (!gbFCine) return; gbFCine = false; $('pad').classList.remove('cine'); $('hud').classList.remove('cine'); if (dummy) dummy.flFrozen = false; gbRodSharp = false; gbRodPow = 0; gbRodTip = 0; }
function gbFatState(now) {      // the FATALITY button: 0 = ready; 1 = the enemy is above 20 % health; 2 = too far away; 3 = not possible right now
  if (!vs || vs.story || vs.cv || lacks('fat') || vs.ph !== 'fight' || gbS || gbDOn() || !dummy || dummy.ko >= 0 || dummy.cap || dummy.mode !== 'fighter' || now - spawnAt < 900) return 3;
  if (!(dummy.hp <= dummy.max * FAT_LOW)) return 1;
  if (Math.abs(dummy.x - wx) > FAT_RANGE) return 2;
  return hurtAt >= 0 || cuJumpAt >= 0 || cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' ? 3 : 0;
}
function gbFatBegin(now) {      // (a patch of the game's FATALITY code: fatState said 0 and the energy was paid): the cutscene starts; his modes are put away, the pad and the HUD go
  cineClear(); closeSettings(); if (gbRodOn()) gbRodSet(false, now); if (gbCardsOn()) gbCardsSet(false, now); gbStub = null;
  stance = 'stand'; stickCr = false; stickDown = false; cuAtkQ = cuLpQ = 0; slowAt = -1e9; slowFin = false; stopMs = 0; const d = dummy; d.ai = 'rest'; d.pull = null; d.vx = 0; d.vact = null; d.cact = null; d.cheld = null; d.held = null;
  $('pad').classList.add('cine'); $('hud').classList.add('cine'); gbFCine = true; snd('fatalstart');
  gbS = { kind: 'gbfat', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift: 0, last: now, h: 0, te: 0, ex0: d.x, ex: d.x, cuts: [], cards: [], drops: [], splats: [], brain: null, fall: 0 };
}
const gfLift = te => 32 * flSm(te, 940, 1350) + (te > 1400 && te < 5300 ? 0.8 * Math.sin(te / 260) : 0);      // (how high the enemy hangs: the rod lifts him 32 px)
const gfPush = te => 4 * flSm(te, 380, 430) - 4 * flSm(te, 430, 560) + 5 * flSm(te, 930, 990) - 5 * flSm(te, 1000, 1300) + 10 * flSm(te, 5300, 6000);      // (where the enemy is, px from where he stood: knocked back by the punch and the slam, brought back by the rod, pushed away as he falls)
function gfPow(te) { return te < 2950 ? 0 : te < 3950 ? flSm(te, 2950, 3950) : te < 4650 ? 1 : 1 - flSm(te, 4650, 5300); }      // (how powered up the rod is)
function gfWound(S) { const d = dummy; return [d.x - 2, gy - (d.airH || 0) - 50]; }
function gfHandW(S) { return [wx + 20, gy - 38]; }      // (about where his hand is: the cards come from here)
function gfToP(X, Y) { return [32 + X - wx, Y - (gy - 61 - (gojoLift || 0))]; }      // (a place of the world in the pixels of his picture)
function gfBlood(S, now, x, y, n, dir, big) {      // a spray of blood from (x, y): drops that fly and fall, some of them land on the floor
  if (!gfBloodOn()) { spark(x, y, Math.ceil(n / 2), ['#e6c8ff', '#b06bff', '#ffffff'], false, dir); return; }
  spark(x, y, n, ['#ff2a2a', '#c21020', '#7a0a10'], !!big, dir);
  for (let i = 0; i < n; i++) S.drops.push({ x, y, vx: dir * (10 + Math.random() * 70) * (big ? 1.4 : 1) + (Math.random() - 0.5) * 30, vy: -40 - Math.random() * (big ? 120 : 70), c: Math.random() < 0.5 ? '#b0121c' : '#7a0a10', w: Math.random() < 0.3 ? 2 : 1 });
  if (S.drops.length > 140) S.drops.splice(0, S.drops.length - 140);
}
function gbFatStep(g, S, e0, d, now) {      // the cutscene: returns his picture (null = over)
  const dms = Math.min(50, Math.max(0, now - S.last)); S.last = now; S.te += dms * gfRate(S.te); const te = S.te, dts = dms * gfRate(te) / 1000; popups.length = 0;
  d.ai = 'rest'; d.vx = 0; d.stunUntil = Math.max(d.stunUntil || 0, now + 200); d.flFrozen = true; if (d.hp < flFloor(d)) d.hp = flFloor(d);
  const jit = (te >= 1900 && te < 2950) ? (Math.floor(te / 45) % 2 ? 1 : -1) * 0.6 : (te >= 3980 && te < 4700) ? (Math.floor(te / 35) % 2 ? 1.2 : -1.2) : 0; d.x = S.ex0 + gfPush(te) + jit; S.ex = d.x;
  const L = gfLift(te); if (te >= 940 && te < 5300) d.air = Object.assign(airMake(now, L, 0, AIR_G, 'up'), { hover: true }); else if (te >= 5300 && !S.fall) { S.fall = now; d.air = airMake(now, L, 0, AIR_G, 'up'); }
  const hd = gfWound(S);
  if (!S.hit.p && te >= 380) { S.hit.p = 1; snd('smack', 1); spark(d.x - 4, gy - 48, 10, ['#fff9b0', '#ffe14a', '#ffffff'], true, -1); shakeAmp = 3; shakeUntil = now + 140; hitStop(45); gfBlood(S, now, d.x - 3, gy - 46, 8, 1, false); }
  if (!S.hit.r && te >= 600) { S.hit.r = 1; snd('cecrackle'); gbRings.push({ t0: now, x: wx, big: false }); }
  if (!S.hit.s && te >= 930) { S.hit.s = 1; snd('concboom'); snd('land', 2); spark(d.x - 4, gy - 46, 22, ['#e6c8ff', '#b06bff', '#ffffff'], true, -1); shakeAmp = 6; shakeUntil = now + 320; hitStop(95); flash(now, 120, 0.35); gfBlood(S, now, d.x - 3, gy - 46, 22, 1, true); S.cuts.push({ dx: -1, dy: 46, a: 0.2, big: true }); }
  if (!S.hit.c && te >= 1450) { S.hit.c = 1; snd('swing', 0); }
  for (let i = 0; i < 6; i++) { const t0 = 1900 + i * 150; if (!S.hit['t' + i] && te >= t0) { S.hit['t' + i] = 1; snd('swing', i & 1); S.cards.push({ t0: te, i, from: gfHandW(S), to: [d.x + (i % 3 - 1) * 2, gy - (d.airH || 0) - 14 - ((i * 11) % 38)], hit: false }); } }
  for (const c of S.cards) if (!c.hit && te - c.t0 >= 170) { c.hit = true; snd('smack', 0); const wy = c.to[1]; spark(c.to[0] - 3, wy, 6, ['#ffffff', '#ffe0ff'], false, -1); S.cuts.push({ dx: (c.i % 3 - 1) * 2 + (c.i % 2 ? -3 : 3), dy: gy - (d.airH || 0) - wy, a: (c.i % 2 ? -0.6 : 0.6) + c.i * 0.11, big: false }); gfBlood(S, now, c.to[0] - 3, wy, 7, 1, false); shakeAmp = 1.5; shakeUntil = now + 90; if (c.i === 5) hitStop(40); }
  if (te >= 2950 && te < 3700 && now - (S.sh || 0) > 220) { S.sh = now; const u = flSm(te, 2950, 3700); shakeAmp = 0.8 + 3 * u; shakeUntil = now + 120; if (te > 3050) gbRings.push({ t0: now, x: wx, big: false }); }
  if (!S.hit.sp && te >= 3300) { S.hit.sp = 1; snd('slowin'); snd('cecrackle'); gbSharp(S, now); }
  if (!S.hit.sw && te >= 3560) { S.hit.sw = 1; snd('finisher'); }
  if (!S.hit.stab && te >= 3990) { S.hit.stab = 1; snd('concboom'); snd('fatalstart'); spark(hd[0], hd[1], 34, ['#ffffff', '#e6c8ff', '#b06bff'], true, 1); shakeAmp = 8; shakeUntil = now + 520; hitStop(130); flash(now, 150, 0.55); S.stabNow = now; gfBlood(S, now, hd[0] + 6, hd[1], 30, 1, true); gfBlood(S, now, hd[0] - 4, hd[1], 14, -1, true); S.wound = true; }
  if (S.hit.stab && te >= 4050 && te < 4650 && now - (S.hb || 0) > 200) { S.hb = now; snd('land', 0.7); gfBlood(S, now, hd[0] + 5, hd[1] + 2, 3, 1, false); }
  if (!S.hit.pull && te >= 4660) { S.hit.pull = 1; snd('slowout'); snd('smack', 2); shakeAmp = 6; shakeUntil = now + 300; spark(hd[0], hd[1], 20, ['#ff2a2a', '#c21020', '#ffffff'], true, -1); gfBlood(S, now, hd[0] - 2, hd[1], 26, -1, true); }
  if (!S.brain && te >= 4730 && gfBrain()) { S.brain = { x: hd[0] - 1, y: hd[1] + 1, vx: -22, vy: -48, rot: 0, vr: -5, on: true, t0: now }; snd('hurt', 3); }
  if (S.hit.pull && te < 5400 && now - (S.bl || 0) > 90) { S.bl = now; gfBlood(S, now, hd[0] - 1, hd[1] + 4, 2, -1, false); }
  if (te >= GF_TITLE && !S.titleNow) { S.titleNow = now; snd('finisher'); }
  for (const p of S.drops) { p.vy += 380 * dts; p.x += p.vx * dts; p.y += p.vy * dts; if (p.y >= gy + 1) { p.dead = true; if (S.splats.length < 90) S.splats.push({ x: p.x, w: p.w + 1 }); } } S.drops = S.drops.filter(p => !p.dead);
  const B = S.brain; if (B && B.on) { B.vy += 380 * dts; B.x += B.vx * dts; B.y += B.vy * dts; B.rot += B.vr * dts; if (B.y >= gy - 2) { B.y = gy - 2; B.on = false; B.rot = 0.2; snd('land', 0); snd('smack', 0); gfBlood(S, now, B.x, gy - 2, 14, 1, true); S.pool = now; } }
  if (S.pool) S.poolR = Math.min(16, (now - S.pool) / 120);
  if (te >= GF_END) { gbFatClean(); d.flFrozen = false; const left = Math.max(0, d.hp); hits.n++; hits.dmg = Math.round(hits.dmg + left); d.hp = 0; blackUntil = now + 300; d.air = null; d.airH = 0; koDummy(now); d.koAt = now - 20000; gbS = null; return null; }
  return gbFatPic(g, S, te);
}
function gbSharp(S, now) { const d = dummy; spark(wx + 28, gy - 58, 14, ['#ffffff', '#d8d4ec', '#b06bff'], true, 1); S.sharpAt = now; }
function gbFatPic(g, S, te) {      // his picture
  const at = (L, t0, ms) => L[Math.max(0, Math.min(L.length - 1, Math.floor((te - t0) / ms)))];
  if (te < 250) return g.frames[Math.floor(te / 83) % g.frames.length];
  if (te < 600) return at(g.atk[1], 250, 55);
  if (te < 780) return at(g.rm1a, 600, 60);
  if (te < 1000) return g.rm1a[3 + Math.min(2, Math.floor((te - 780) / 75))];
  if (te < 1300) return g.rm1a[te < 1150 ? 4 : 1];
  if (te < 1450) return g.rm1b[1];
  if (te < 1900) return g.rm1b[0];
  if (te < 2900) { const i = Math.min(5, Math.floor((te - 1900) / 150)); return g.atk[1][Math.min(5, 1 + Math.floor((te - (1900 + i * 150)) / 35))]; }
  if (te < 2950) return g.frames[0];
  if (te < 3230) return g.rult[Math.min(2, Math.floor((te - 2950) / 95))];
  if (te < 3950) return g.rult[3 + Math.floor((te - 3230) / 110) % 4];
  if (te < 4050) return g.rm1b[te < 3995 ? 2 : 3];
  if (te < 4660) return g.rm1b[3];
  if (te < 5000) return g.rm1b[4];
  if (te < 5400) return g.rm1b[1];
  return g.frames[Math.floor(te / 83) % g.frames.length];
}
function gbFatRod(now, cx) {      // the rod of the picture drawn now, turned by the script (null = no rod in his hand: the punch, the cards)
  const S = gbS, te = S.te, r0 = gbRSrc ? GB_RDM.get(gbRSrc) : null; if (!r0) return null;
  const G = [r0[4], r0[5]], gap = Math.hypot(r0[6] - r0[4], r0[7] - r0[5]), head = gfToP(...gfWound(S)); let T = null, ang = null, grip = 20, len = 46;
  if (te >= 1000 && te < 1300) ang = 0.8 - 1.9 * flSm(te, 1000, 1250);
  else if (te >= 2950 && te < 3950) ang = -1.2 - 0.12 * Math.sin(te / 80);
  else if (te >= 3950 && te < 5000) { const u = [head[0] + 6 - G[0], head[1] - G[1]], n = Math.hypot(u[0], u[1]) || 1, back = te < 4660 ? 0 : 52 * flSm(te, 4660, 5000), pre = te < 3990 ? -26 * (1 - flSm(te, 3950, 3990)) : 0; T = [G[0] + u[0] / n * (n - back + pre), G[1] + u[1] / n * (n - back + pre)]; }
  if (ang === null && !T) return r0;
  let ux, uy; if (T) { ux = T[0] - G[0]; uy = T[1] - G[1]; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; } else { ux = Math.cos(ang); uy = Math.sin(ang); T = [G[0] + ux * (len - grip), G[1] + uy * (len - grip)]; }
  return [G[0] - ux * grip, G[1] - uy * grip, T[0], T[1], G[0], G[1], G[0] - ux * gap, G[1] - uy * gap, r0[8], r0[9]];
}
function gfZoomAt(te) { let a = GF_Z[0]; for (let i = 1; i < GF_Z.length; i++) { const b = GF_Z[i]; if (te < b[0]) return a[1] + (b[1] - a[1]) * flSm(te, a[0], b[0]); a = b; } return a[1]; }
function gbZoom(now) {      // customScene, at the start of the world's drawing: the camera zooms about the two of them, on his head for the stab
  if (!gbFatOn()) return; const S = gbS, te = S.te, Z = gfZoomAt(te); S.zZ = Z; S.zP = null; if (Z <= 1.001) return;
  const cx = Math.round(VW / 2), hu = flSm(te, 3600, 3950) * (1 - flSm(te, 5200, 5700)), mx = (wx + S.ex) / 2, fx = cx + mx + (S.ex - mx) * hu * 0.7 - wx, fy = gy - 40 - hu * (12 + (dummy.airH || 0) * 0.9) + 26 * flSm(te, 5300, 6000), p = Math.min(1, (Z - 1) / 1.2);
  let px = fx + (VW / 2 - fx) * p, py = fy + (VH / 2 - 4 - fy) * p; px = Math.max(VW - Z * (VW - fx), Math.min(Z * fx, px)); py = Math.max(VH - Z * (VH - fy), Math.min(Z * fy, py));
  ctx.translate(px, py); ctx.scale(Z, Z); ctx.translate(-fx, -fy); S.zP = [px, py, fx, fy];
}
function gbFoes(now, dt) {      // customScene: draws the enemy (drawFoes): when he falls every big picture he is drawn with is turned about his feet
  const S = gbS, te = S.te || 0; if (!(gbFatOn() && te >= 5300)) { drawFoes(now, dt); return; }
  const u = flSm(te, 5300, 6150), ang = 1.45 * u * u, orig = ctx.drawImage;
  ctx.drawImage = function (img, ...a) {
    const n = a.length; if (img && img !== EMPTY && (n === 2 || n === 4 || n === 8) && img.width >= 16 && img.height >= 40 && (n === 2 ? img.width : n === 4 ? a[2] : a[6]) <= 128) {
      let dx, dy, dw = img.width, dh = img.height; if (n === 2) { dx = a[0]; dy = a[1]; } else if (n === 4) { dx = a[0]; dy = a[1]; dw = a[2]; dh = a[3]; } else { dx = a[4]; dy = a[5]; dw = a[6]; dh = a[7]; }
      this.save(); this.translate(dx + dw / 2, dy + dh); this.rotate(ang); this.translate(-(dx + dw / 2), -(dy + dh)); orig.call(this, img, ...a); this.restore(); return;
    } return orig.call(this, img, ...a);
  };
  try { drawFoes(now, dt); } finally { ctx.drawImage = orig; }
}
function gfBrainDraw(X, Y, rot) {      // the brain: a pink and grey lump with folds, turned by rot
  ctx.save(); ctx.translate(X, Y); ctx.rotate(rot); const P = [['#c4707f', -5, -2, 10, 5], ['#e8a0b0', -4, -3, 8, 4], ['#f6c8d0', -3, -3, 3, 1], ['#b0505f', -1, -2, 1, 4], ['#b0505f', 2, -3, 1, 3], ['#a85565', -4, 0, 3, 1], ['#a85565', 1, 0, 3, 1], ['#7a2f3a', -5, 1, 10, 1]];
  for (const [c, x, y, w, h] of P) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); } ctx.fillStyle = '#7a0a10'; ctx.fillRect(-2, 2, 2, 1); ctx.fillRect(3, 1, 1, 2); ctx.restore();
}
function gbFatFront(now, cx) {      // in the world (zoomed with the camera), in front of the sprites: the blood on the floor and in the air, the cuts and the wound on the enemy, the cards in flight, the brain
  const S = gbS, te = S.te, d = dummy, a0 = ctx.globalAlpha, ax = Math.round(cx + S.ex - wx), ah = Math.round(d.airH || 0), blood = gfBloodOn();
  if (blood) { ctx.fillStyle = '#7a0a10'; for (const p of S.splats) ctx.fillRect(Math.round(cx + p.x - wx), gy + 1 + (p.w & 1), p.w, 1); if (S.poolR) { const pr = Math.round(S.poolR) + 3; ctx.fillStyle = '#5c070c'; ctx.fillRect(ax - 4 - pr, gy + 2, 2 * pr + 8, 2); ctx.fillStyle = '#8c0e16'; ctx.fillRect(ax - 3 - pr, gy + 2, 2 * pr + 4, 1); } }
  if (blood) for (const c of S.cuts) { const y0 = gy - ah - c.dy, x0 = ax + c.dx - 4, L = c.big ? 14 : 9, ca = Math.cos(c.a), sa = Math.sin(c.a); ctx.fillStyle = '#c21020'; for (let i = 0; i < L; i++) ctx.fillRect(Math.round(x0 + ca * i), Math.round(y0 + sa * i), 1, 1); ctx.fillStyle = '#ff5a5a'; for (let i = 1; i < L - 1; i += 3) ctx.fillRect(Math.round(x0 + ca * i), Math.round(y0 + sa * i) - 1, 1, 1); ctx.fillStyle = '#7a0a10'; const dr = Math.min(10, (te - 1900) / 200); ctx.fillRect(Math.round(x0 + ca * L * 0.6), Math.round(y0 + sa * L * 0.6) + 1, 1, Math.max(1, Math.round(dr))); }
  if (S.wound && blood) { const wx0 = ax - 3, wy0 = gy - ah - 52; ctx.fillStyle = '#2a0408'; ctx.fillRect(wx0, wy0, 4, 4); ctx.fillStyle = '#c21020'; ctx.fillRect(wx0 - 1, wy0 + 1, 6, 2); ctx.fillStyle = '#7a0a10'; const len = Math.min(26, (te - 3990) / 40); if (te < 5300) ctx.fillRect(wx0 + 1, wy0 + 4, 1, Math.max(0, Math.round(len))); else ctx.fillRect(wx0 + 1, wy0 + 4, 1, 26); }
  for (const c of S.cards) { const u = Math.min(1, (te - c.t0) / 170); if (c.hit) continue; const x = cx + c.from[0] - wx + (c.to[0] - c.from[0]) * u, y = c.from[1] + (c.to[1] - c.from[1]) * u; ctx.globalAlpha = 0.4; ctx.fillStyle = '#b06bff'; for (let k = 1; k <= 3; k++) ctx.fillRect(Math.round(x - 4 * k * (1 - 0)), Math.round(y - (c.to[1] - c.from[1]) / 170 * 4 * k), 2, 1); ctx.globalAlpha = 1; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(te / 45 + c.i); ctx.drawImage(GB_CIMG[1][c.i % 4], -3, -5); ctx.restore(); }
  if (te >= 1450 && te < 1900) { const [hx, hy] = gfHandW(S), X = Math.round(cx + hx - wx), pu = 0.5 + 0.5 * Math.sin(now / 90); gbDisc(X, hy, 7, '#7a2bff', 0.2 + 0.1 * pu); ctx.globalAlpha = 1; for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(X, hy); ctx.rotate(-0.5 + k * 0.3 - 1.57 + 1.57); ctx.drawImage(GB_CIMG[1][k % 4], -3, -12); ctx.restore(); } }
  if (te >= 3300 && te < 3420) { const u = (te - 3300) / 120, r = gbFatRod(now, cx); if (r) { const X = cx - 32 + r[2], Y = gy - 61 - (gojoLift || 0) + r[3]; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) ctx.fillRect(Math.round(X - 9 + i * 1.4 + u * 4), Math.round(Y - 7 + i * 1.1 - u * 3), 2, 1); ctx.globalAlpha = 1; } }
  ctx.fillStyle = '#7a0a10'; for (const p of S.drops) ctx.fillRect(Math.round(cx + p.x - wx), Math.round(p.y), p.w, 1); ctx.fillStyle = '#c21020'; for (const p of S.drops) if (p.w === 1) ctx.fillRect(Math.round(cx + p.x - wx), Math.round(p.y) - 1, 1, 1);
  const B = S.brain; if (B) gfBrainDraw(Math.round(cx + B.x - wx), Math.round(B.y), B.rot);
  ctx.globalAlpha = a0;
}
function gbPost(now, cx) {      // the end of the frame (screen pixels, the zoom and the shake taken off): the vignette (it gets darker towards the stab, with a red heartbeat), the white flash of the stab, the cinema bars, the word FATALITY and the fade to black
  if (!gbFatOn()) return; const S = gbS, te = S.te, r = now - S.t0, a0 = ctx.globalAlpha; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dk = 0.45 + 0.3 * flSm(te, 3000, 3950), gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.65); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (dk * Math.min(1, r / 300)).toFixed(2) + ')'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (te >= 2950 && te < 5100) { const pw = gfPow(te), g2 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g2.addColorStop(0, 'rgba(90,20,160,0)'); g2.addColorStop(1, 'rgba(90,20,160,' + (0.28 * pw * (0.7 + 0.3 * Math.sin(now / 90))).toFixed(2) + ')'); ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH); }
  if (te >= 3990 && te < 5000 && gfBloodOn()) { const pu = Math.pow(Math.max(0, Math.sin(now / 130)), 4) * 0.35, g3 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g3.addColorStop(0, 'rgba(120,0,10,0)'); g3.addColorStop(1, 'rgba(120,0,10,' + pu.toFixed(2) + ')'); ctx.fillStyle = g3; ctx.fillRect(0, 0, VW, VH); }
  if (S.stabNow) { const u = (now - S.stabNow) / 520; if (u < 1) { ctx.globalAlpha = Math.pow(1 - u, 2) * 0.9; ctx.fillStyle = '#f0dcff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; } }
  const bh = Math.round(VH * 0.14 * flSm(r, 0, 450)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh);
  if (S.titleNow) { const k = (now - S.titleNow) / 1000; ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * Math.min(1, k / 0.3)).toFixed(2) + ')'; ctx.fillRect(0, bh, VW, VH - 2 * bh); fatTitle(k, 1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  if (te > GF_END - 320) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (te - (GF_END - 320)) / 300).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore(); ctx.globalAlpha = a0;
}
