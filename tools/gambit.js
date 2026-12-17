// ================================================================ v1.271 GAMBIT, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/gambit_sheet.png (drawn by tools/gambit_game.py from the approved art, tools/gambit_v8.py, and the poses of tools/gambit_rig.py), in as GB_PNG)
// v1.271 The user: "Looks good now add him to the game but only in idle animation you cannot move him at all for now". He is the fighter slot cu7 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there". The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// v1.272 The user: "Add a walking animation and jumping animation for gambit and when he jumps make it so a purple aura appears beneath his feet"; asked, he chose: he walks forward and backward (the backward walk is the same pictures played backward), he can steer in the air, and the aura is a BURST ONLY (a purple ring comes out of the floor when he leaves it and again when he lands). So now he has WALK (10 pictures) and JUMP (12 pictures, spread over the whole jump: up, the tuck at the top, down, the knees bending on the landing); the stick is back (left / right walks, up jumps) but every button stays hidden (he has no moves yet), see the CSS of body.gb, toggled in tick; he still has no crouch, block, dash, hurt or K.O. pictures and no blows.
// v1.273 The user: "Add a crouch and add a crouch to jump and a jump to crouch animation no questions asked". So now he has a CROUCH (the stick pushed down, or S / C: 5 pictures down and the same backward to stand up, then a CROUCH IDLE loop of 12; he cannot walk crouched: cw 0), a CROUCH JUMP (from a crouch the stick up springs him up: 5 SPRING pictures over the first 0.25 s of the jump, see YJ_T) and a JUMP TO CROUCH (he lands with the stick held down, or S / C pressed in the air: 5 landing pictures over 0.25 s that end in the crouch, see gbLcAt and the landing in customScene). Still no block, dash, hurt, K.O. or blows.
// v1.274 The user, about his M1 (the plain ATTACK button; I had suggested a three-punch combo of a right hook, a left jab and a backfist, drawn from his bio: a street fighter with quick savate-style hands): "Then add these punches as the combos". So the ATTACK button is back for him (it shows the name of the next punch: RIGHT HOOK, LEFT JAB, BACKFIST; press it again within 0.7 s of a punch to go on), 6 pictures each (the near arm hooks, the far arm jabs, the near arm snaps a backfist); the blow lands on its 4th picture for 8, 8 and 12 damage (the last one nudges the enemy back, a hit stop and a shake on each). He still has no block, dash, hurt or K.O. pictures. Every other button stays hidden.
// v1.275 The user: "Remove the cards from his hands for now". So there is no card in any picture any more (no card, no pink glow, no sparkles around his hand): the pictures are drawn again without it (tools/gambit_rig.py CARD = False); the game code did not change. Put it back with CARD = True in gambit_game.py.
// v1.299 The user: "Add a block anim where gambit gets in a fighting pose and whatever comes his way then he tries to dodge but if a hit is over 15 damage per attack so if its higher than 15 damage per attack then only a 50% chance of dodging and 30 HP to 20HP per attack its 25% chance to dodge and above that its 0%, add a hurt animations for him and his dash'll be him jumping forward, and add a KO animation for him". No question round. BLOCK (the button is back; 6 pictures: the fists come up to the face and the knees bend, the last picture holds) is a DODGE: while the guard is held, every blow of the enemy that reaches him from the front (gojoHit, a patch of the game: gbRoll) rolls its damage (what it would take off him, gbDodgeP): up to 15 he always dodges, 16 - 19: 50 %, 20 - 30: 25 %, above 30: 0 %. A dodge is a short backward hop (the jump pictures, 34 px back, 18 px high, 0.38 s, nothing touches him, the purple aura bursts and copies of him are left behind: gbDStep, gbGh); a dodge that fails takes the blow right through the guard (no block). HURT: three sets of pictures (A: the head snaps back, 5; B: doubled over, 6; F: a fall, a lie and getting up, 11) for the ten reactions as for Flash (hus), KO: 7 pictures (back, over, flat). DASH = a LEAP forward on the jump pictures (the stick back leaps back), 16 px high (gbDashLift, a patch of the lift). The new pictures are 83 - 117 of the strip.
// His pictures: 83 of 64 x 64 in one strip: 16 IDLE (a loop of 1.3 s at 12 a second: a breath, the card floats and its edge glows, the sparkles twinkle, the red eye flares and blinks once, the hem of the coat sways), 10 WALK (a loop of 0.6 s at wf a second), 12 JUMP, 5 CROUCH (down), 12 CROUCH IDLE, 5 CROUCH JUMP (the spring), 5 JUMP TO CROUCH (the landing), 3 x 6 PUNCH (right hook, left jab, backfist). His middle is column 32 and his soles are on row 62, like everyone's.
const GB_WHO = 'cu7', GB_N = 16, GB_WK = 10, GB_JP = 12, GB_CR = 5, GB_CI = 12, GB_CJ = 5, GB_JC = 5, GB_LC = 250, GB_PU = 6, GB_BL = 6, GB_HA = 5, GB_HB = 6, GB_HF = 11, GB_KO = 7, GB_HUR = ['a', 'b', 'a', 'b', 'f', 'a', 'b', 'f', 'a', 'b'], GB_PNG = '/*__GB_PNG__*/';
let gbUI = false, gbLcAt = -1e9;      // (is his HUD on: the buttons are hidden, see tick)
NAMES[GB_WHO] = 'GAMBIT'; CEC[GB_WHO] = ['#2a0a24', '#ff5cd6', '#ffd0f4', '#ff8fe0'];      // (his name on the HUD and his energy bar: the pink of his cards)
const GB_BLOWS = [      // his M1: [name, damage, knock-back, the picture it lands on (1 - 6), pictures a second, the step forward in px, the hit stop (ms), the shake]
  { n: 'RIGHT HOOK', d: 8, kn: 0, f: 4, v: 26, m: 4, h: 35, w: 2 }, { n: 'LEFT JAB', d: 8, kn: 0, f: 4, v: 28, m: 3, h: 30, w: 2 }, { n: 'BACKFIST', d: 12, kn: 6, f: 4, v: 24, m: 6, h: 60, w: 3 }];
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(GB_N, 0), walk = cut(GB_WK, GB_N), jump = cut(GB_JP, GB_N + GB_WK), k1 = GB_N + GB_WK + GB_JP, cr = cut(GB_CR, k1), ci = cut(GB_CI, k1 + GB_CR), cj = cut(GB_CJ, k1 + GB_CR + GB_CI), jc = cut(GB_JC, k1 + GB_CR + GB_CI + GB_CJ), k2 = k1 + GB_CR + GB_CI + GB_CJ + GB_JC, atk = GB_BLOWS.map((b, k) => cut(GB_PU, k2 + k * GB_PU)), k3 = k2 + 3 * GB_PU, bl = cut(GB_BL, k3), ha = cut(GB_HA, k3 + GB_BL), hb = cut(GB_HB, k3 + GB_BL + GB_HA), hf = cut(GB_HF, k3 + GB_BL + GB_HA + GB_HB), ko = cut(GB_KO, k3 + GB_BL + GB_HA + GB_HB + GB_HF), hsets = { a: ha, b: hb, f: hf };
    const tipOf = c => { const sp = cuSpan(suAlpha(c), r => r - 1), o = {}; for (const r in sp) o[r] = sp[r][1]; return o; };      // (how far each row of a picture reaches in front of his middle column: the reach of his fist)
    const ev = GB_BLOWS.map((b, k) => { const tips = atk[k].map(tipOf), e = { f: b.f, k: 'i', d: b.d, sp: b.d, fx: (b.kn ? [['k', b.kn, 0, 0, -1]] : []).concat([['h', b.h, 0, 1, 0], ['w', b.w, 0, 1, 0]]), c: 0, src: -1, id: 0, dy: 0 }; e.tip = cuMaxRows([tips[b.f - 1], tips[b.f]]); return [e]; });      // (the impact of each blow: the limb on its landing picture and the next, a knock-back, and if it hit a hit stop and a shake)
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push, like Iron Man's)
    CU_GAME[7] = { name: 'GAMBIT', frames, walk, jump, cr, ci, cj, jc, crMs: 60, hu: ha, hus: GB_HUR.map((q, k) => ({ f: hsets[q], ms: RX_DUR[k] / hsets[q].length })), ko, bl, df: [jump[0], jump[2], jump[3], jump[4], jump[5], jump[7], jump[9], jump[10]], db: [], atk, an: GB_BLOWS.map(b => b.n), rdy: [0, 1, 2], cl: [], ev, set: GB_BLOWS.map(b => ({ v: b.v, m: b.m, c: 0, d: 0 })), vfx: GB_BLOWS.map(() => []), vxs: GB_BLOWS.map(() => []), tipAll: ev.map(l => cuMaxRows(l.map(e => e.tip))), body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 17, gb: true, st: { ...cuStats(null), fw: 44, bk: 40, jh: 24, jt: 713, cw: 0, dfw: 62, dbk: 50, dtm: 340 } };      // (no wbk and no cwk, an EMPTY list there would make customScene divide by 0: customScene plays the walk backward and crouched he just stays on his crouch idle; cw 0: he cannot move crouched; crMs 60: the crouch takes 5 x 60 ms; customScene plays the walk backward when he walks back; wf 17 pictures a second: a step of his feet on the floor (15 px) lasts 0.35 s, so they go back at about the speed he walks (44 forward, 40 back px/s); jh / jt: the jump is 24 px high and lasts 0.7 s, like the others')
  };
  a.src = GB_PNG;
})();
// ---- THE PURPLE AURA of his jump: a burst of purple light on the floor under his feet when he leaves it (a big one) and again when he lands (a smaller one): a glow disc, two rings that go out and fade, and sparks that rise (take-off) or fly out (landing). They stay where they were made (a place of the world, so he walks away from them), and customScene draws them behind him, in front of his shadow.
// ---- v1.299 THE DODGE: while the BLOCK is held a blow from the front that would hurt him is dodged by a backward hop, with the chance of its damage; the dash is a leap forward
const GB_DD = 380, GB_DX = 34, GB_DH = 18;
const gbDodgeP = dm => dm <= 15 ? 1 : dm < 20 ? 0.5 : dm <= 30 ? 0.25 : 0;      // (the chance to dodge a blow of dm damage: up to 15 always, 16 - 19 half, 20 - 30 a quarter, above that none)
let gbD = null, gbGh = [];      // (the hop: { t0, x0, vs, lift }; the copies he leaves: { x, lift, pic, t })
const gbDOn = () => !!gbD && gbD.vs === vs;
const gbDashLift = dp => Math.round(16 * 4 * dp * (1 - dp));      // (the leap of the dash: 16 px high)
function gbPreview(k, foeWho) {      // what the blow k would take off him (the same sum as gojoHit's, with the usual 0 - 4 bonus at 2)
  const mul = vs ? (vs.net ? 1 : vs.cv ? (vs.dmgMul || 1) : GRADES[vs.gi].dmg) : 1; return m1Cap(foeWho, k, Math.round((DMG[k] + (k >= 27 ? 0 : 2)) * mul * (assistLvl() >= 2 ? 0.7 : 1)));
}
function gbRoll(k, now, foeWho) {      // gojoHit, before the guard: 0 = nothing to do (he is not blocking), 1 = dodged, 2 = the dodge failed (the guard does not stop this blow)
  if (!(blkAt >= 0 && blkEnd < 0) || gbDOn() || cuDash || !dummy || dummy.x <= wx) return 0;
  const p = gbDodgeP(gbPreview(k, foeWho));
  if (Math.random() < p) { gbDodgeStart(now); return 1; }
  say('NO DODGE', wx, '#ff9a5a', 8, now); return 2;
}
function gbDodgeStart(now) { gbD = { t0: now, x0: wx, vs, lift: 0, last: -1e9 }; blkAt = -1; blkEnd = -1; stance = 'stand'; say('DODGE!', wx, '#9fd8ff', 8, now); snd('dash', 1); gbRings.push({ t0: now, x: wx, big: true }); }
function gbDStep(g, now) {      // customScene (the `sp` of the picture): the backward hop on the jump pictures
  if (!gbDOn()) { gbD = null; return null; }
  const u = (now - gbD.t0) / GB_DD; if (u >= 1) { gbRings.push({ t0: now, x: wx, big: false }); snd('land', 0.6); gbD = null; return null; }
  wx = gbD.x0 - GB_DX * (1 - (1 - u) * (1 - u)); gbD.lift = Math.round(GB_DH * 4 * u * (1 - u));
  const pic = g.jump[Math.min(g.jump.length - 1, Math.floor(u * g.jump.length))];
  if (now - gbD.last > 55) { gbD.last = now; gbGh.push({ x: wx, lift: gbD.lift, pic, t: now }); }
  return pic;
}
function gbGhosts(now, cx) {      // the copies of him the hop leaves behind: they fade in 0.25 s
  gbGh = gbGh.filter(o => now - o.t < 250 && o.t <= now); if (!gbGh.length) return; const a0 = ctx.globalAlpha;
  for (const o of gbGh) { ctx.globalAlpha = 0.45 * (1 - (now - o.t) / 250); ctx.drawImage(o.pic, Math.round(cx + o.x - wx) - 32, gy - 61 - o.lift); }
  ctx.globalAlpha = a0;
}
const GB_AU = { ms: 560, col: ['#3a1070', '#7a2bff', '#b06bff', '#e6c8ff'] };
let gbRings = [], gbAir = false;      // (the bursts: { t0, x (the place in the world), big }; was he in the air at the last frame)
function gbRing(X, Y, rx, ry, col, a) {      // a ring of pixels on the floor (a flat ellipse)
  if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = col; const n = Math.max(16, Math.round(rx * 3.2));
  for (let i = 0; i < n; i++) { const t = i / n * 6.2832; ctx.fillRect(Math.round(X + Math.cos(t) * rx), Math.round(Y + Math.sin(t) * ry), 2, 1); }
}
function gbAura(now, cx) {
  gbGhosts(now, cx);
  if (now - spawnAt < 200) { gbRings.length = 0; gbAir = false; gbLcAt = -1e9; }      // (a new fight starts clean)
  const air = cuJumpAt >= 0; if (air !== gbAir) { gbRings.push({ t0: now, x: wx, big: air }); gbAir = air; }
  gbRings = gbRings.filter(r => now >= r.t0 && now - r.t0 < GB_AU.ms); if (!gbRings.length) return;
  const a0 = ctx.globalAlpha, Y = gy + 3;
  for (const r of gbRings) {
    const u = (now - r.t0) / GB_AU.ms, e = 1 - (1 - u) * (1 - u), k = r.big ? 1 : 0.72, X = Math.round(cx + (r.x - wx)), u2 = Math.max(0, (now - r.t0 - 90) / GB_AU.ms), e2 = 1 - (1 - u2) * (1 - u2);
    const dr = (6 + 10 * e) * k, dh = dr * 0.3;      // the glow disc: it spreads a little and fades
    ctx.fillStyle = GB_AU.col[1]; ctx.globalAlpha = 0.5 * (1 - u);
    for (let y = -Math.round(dh); y <= Math.round(dh); y++) { const w = Math.round(dr * Math.sqrt(Math.max(0, 1 - (y / (dh || 1)) * (y / (dh || 1))))); ctx.fillRect(X - w, Y + y, w * 2, 1); }
    ctx.fillStyle = GB_AU.col[2]; ctx.globalAlpha = 0.5 * (1 - u); const cw = Math.round(dr * 0.55); ctx.fillRect(X - cw, Y, cw * 2, 1);      // (a bright core)
    gbRing(X, Y, (4 + 22 * e) * k, (4 + 22 * e) * k * 0.3, GB_AU.col[3], 0.95 * (1 - u));      // the first ring, light
    gbRing(X, Y, (4 + 22 * e) * k - 2, ((4 + 22 * e) * k - 2) * 0.3, GB_AU.col[2], 0.8 * (1 - u));
    if (u2 > 0 && u2 < 1) gbRing(X, Y, (3 + 15 * e2) * k, (3 + 15 * e2) * k * 0.3, GB_AU.col[1], 0.85 * (1 - u2));      // the second ring, a little later and smaller, deeper purple
    for (let i = 0; i < 9; i++) {      // sparks: they rise from the floor (take-off) or fly out and up (landing), one pixel each
      const sx = ((i * 37 + 11) % 19 - 9) * k * (r.big ? 0.8 : 1.3), up = (6 + (i % 4) * 5) * u * (r.big ? 1.4 : 0.8) * k, sa = 1 - u;
      ctx.fillStyle = GB_AU.col[i % 2 ? 3 : 2]; ctx.globalAlpha = sa; ctx.fillRect(Math.round(X + sx * (r.big ? 1 : 0.6 + e)), Math.round(Y - up - (i % 3)), 1, i % 3 ? 1 : 2);
    }
  }
  ctx.globalAlpha = a0;
}

