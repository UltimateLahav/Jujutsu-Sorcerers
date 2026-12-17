// ================================================================ v1.271 GAMBIT, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/gambit_sheet.png (drawn by tools/gambit_game.py from the approved art, tools/gambit_v8.py, and the poses of tools/gambit_rig.py), in as GB_PNG)
// v1.271 The user: "Looks good now add him to the game but only in idle animation you cannot move him at all for now". He is the fighter slot cu7 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there". The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// v1.272 The user: "Add a walking animation and jumping animation for gambit and when he jumps make it so a purple aura appears beneath his feet"; asked, he chose: he walks forward and backward (the backward walk is the same pictures played backward), he can steer in the air, and the aura is a BURST ONLY (a purple ring comes out of the floor when he leaves it and again when he lands). So now he has WALK (10 pictures) and JUMP (12 pictures, spread over the whole jump: up, the tuck at the top, down, the knees bending on the landing); the stick is back (left / right walks, up jumps) but every button stays hidden (he has no moves yet), see the CSS of body.gb, toggled in tick; he still has no crouch, block, dash, hurt or K.O. pictures and no blows.
// v1.273 The user: "Add a crouch and add a crouch to jump and a jump to crouch animation no questions asked". So now he has a CROUCH (the stick pushed down, or S / C: 5 pictures down and the same backward to stand up, then a CROUCH IDLE loop of 12; he cannot walk crouched: cw 0), a CROUCH JUMP (from a crouch the stick up springs him up: 5 SPRING pictures over the first 0.25 s of the jump, see YJ_T) and a JUMP TO CROUCH (he lands with the stick held down, or S / C pressed in the air: 5 landing pictures over 0.25 s that end in the crouch, see gbLcAt and the landing in customScene). Still no block, dash, hurt, K.O. or blows.
// v1.274 The user, about his M1 (the plain ATTACK button; I had suggested a three-punch combo of a right hook, a left jab and a backfist, drawn from his bio: a street fighter with quick savate-style hands): "Then add these punches as the combos". So the ATTACK button is back for him (it shows the name of the next punch: RIGHT HOOK, LEFT JAB, BACKFIST; press it again within 0.7 s of a punch to go on), 6 pictures each (the near arm hooks, the far arm jabs, the near arm snaps a backfist); the blow lands on its 4th picture for 8, 8 and 12 damage (the last one nudges the enemy back, a hit stop and a shake on each). He still has no block, dash, hurt or K.O. pictures. Every other button stays hidden.
// v1.275 The user: "Remove the cards from his hands for now". So there is no card in any picture any more (no card, no pink glow, no sparkles around his hand): the pictures are drawn again without it (tools/gambit_rig.py CARD = False); the game code did not change. Put it back with CARD = True in gambit_game.py.
// v1.299 The user: "Add a block anim where gambit gets in a fighting pose and whatever comes his way then he tries to dodge but if a hit is over 15 damage per attack so if its higher than 15 damage per attack then only a 50% chance of dodging and 30 HP to 20HP per attack its 25% chance to dodge and above that its 0%, add a hurt animations for him and his dash'll be him jumping forward, and add a KO animation for him". No question round. BLOCK (the button is back; 6 pictures: the fists come up to the face and the knees bend, the last picture holds) is a DODGE: while the guard is held, every blow of the enemy that reaches him from the front (gojoHit, a patch of the game: gbRoll) rolls its damage (what it would take off him, gbDodgeP): up to 15 he always dodges, 16 - 19: 50 %, 20 - 30: 25 %, above 30: 0 %. A dodge is a short backward hop (the jump pictures, 34 px back, 18 px high, 0.38 s, nothing touches him, the purple aura bursts and copies of him are left behind: gbDStep, gbGh); a dodge that fails takes the blow right through the guard (no block). HURT: three sets of pictures (A: the head snaps back, 5; B: doubled over, 6; F: a fall, a lie and getting up, 11) for the ten reactions as for Flash (hus), KO: 7 pictures (back, over, flat). DASH = a LEAP forward on the jump pictures (the stick back leaps back), 16 px high (gbDashLift, a patch of the lift). The new pictures are 83 - 117 of the strip.
// v1.300 The user: "Make 10 different dodge animations and remove from any character a text from about that says what happened". No question round. TEN DODGES (GB_DK), one at random each time, never the same twice in a row: HOP BACK (the jump pictures), BACKFLIP and FRONT FLIP (the tucked jump picture turned all the way round while he hops: gbTurn), DUCK (the crouch pictures down, the crouch idle, up), LIMBO LEAN (his idle picture bent back about his feet), LEAP OVER (the dash pictures, forward, not into the enemy), SKID BACK (the walk pictures backwards, fast, leaning back), PIROUETTE (turned about his own height: gbSpin), BLINK (he fades out, is 46 px back and fades in, a purple burst at both places) and BACK ROLL (the crouch picture turned twice... once, low on the floor). All are made from his existing pictures at run time (no new art); nothing touches him in any of them. The words "DODGE!" and "NO DODGE" are not said any more, and the game's say() now drops the words that tell what happened to a blow (MISS, MISSED, WHIFF, BLOCKED, DODGE!, NO DODGE, PARRY!, GUARD BREAK, IMMUNE) for every fighter (a build patch).
// v1.301 The user: "now add to his special that he will punch the enemy in the face and then rips his clothes just a tiny piece and then he explodes it on the enemy face, if he walks backwards then gambit will kick the enemy's face and then uppercut them, and if he walks forward then he'll charge forward and then he will punch and kick the enemy as he powers his hand up with purple energy and then punches hard". No question round. The BLUE button (the special) is back for him, like Flash's: the move depends on the stick (flBzDir): RIP BLAST (neutral: he steps in, a jab to the face 8, tears a scrap off the hem of his coat, holds it up glowing, presses it on the face and it EXPLODES 14), KICK + UPPERCUT (walking back: a high kick to the face 8, then an uppercut that throws the enemy up 12), CHARGE (walking forward: he runs in with purple copies behind him, a punch 7, a kick 7, then his hand is charged with purple energy for half a second and a hard punch 20 that throws him back and up). Each is a script (gbS, gbSStep: the picture and where he stands, like Flash's moves): nothing touches him, the buttons are dead, the enemy is held between the blows (pinned + stunned) and cannot block them; they have cooldowns (3 s, 3 s, 4.5 s: MV_CD keys gbrip, gbkick, gbcharge). The effects (the scrap, the glow of the hand, the explosions) are drawn in front of the sprites by gbFront. 17 new pictures (118 - 134 of the strip): the KICK (6), the UPPERCUT (6) and the RIP (5).
// His pictures: 83 of 64 x 64 in one strip: 16 IDLE (a loop of 1.3 s at 12 a second: a breath, the card floats and its edge glows, the sparkles twinkle, the red eye flares and blinks once, the hem of the coat sways), 10 WALK (a loop of 0.6 s at wf a second), 12 JUMP, 5 CROUCH (down), 12 CROUCH IDLE, 5 CROUCH JUMP (the spring), 5 JUMP TO CROUCH (the landing), 3 x 6 PUNCH (right hook, left jab, backfist). His middle is column 32 and his soles are on row 62, like everyone's.
const GB_WHO = 'cu7', GB_N = 16, GB_WK = 10, GB_JP = 12, GB_CR = 5, GB_CI = 12, GB_CJ = 5, GB_JC = 5, GB_LC = 250, GB_PU = 6, GB_BL = 6, GB_HA = 5, GB_HB = 6, GB_HF = 11, GB_KO = 7, GB_KK = 6, GB_UP = 6, GB_RP = 5, GB_HUR = ['a', 'b', 'a', 'b', 'f', 'a', 'b', 'f', 'a', 'b'], GB_PNG = '/*__GB_PNG__*/';
let gbUI = false, gbLcAt = -1e9;      // (is his HUD on: the buttons are hidden, see tick)
NAMES[GB_WHO] = 'GAMBIT'; CEC[GB_WHO] = ['#2a0a24', '#ff5cd6', '#ffd0f4', '#ff8fe0'];      // (his name on the HUD and his energy bar: the pink of his cards)
const GB_BLOWS = [      // his M1: [name, damage, knock-back, the picture it lands on (1 - 6), pictures a second, the step forward in px, the hit stop (ms), the shake]
  { n: 'RIGHT HOOK', d: 8, kn: 0, f: 4, v: 26, m: 4, h: 35, w: 2 }, { n: 'LEFT JAB', d: 8, kn: 0, f: 4, v: 28, m: 3, h: 30, w: 2 }, { n: 'BACKFIST', d: 12, kn: 6, f: 4, v: 24, m: 6, h: 60, w: 3 }];
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(GB_N, 0), walk = cut(GB_WK, GB_N), jump = cut(GB_JP, GB_N + GB_WK), k1 = GB_N + GB_WK + GB_JP, cr = cut(GB_CR, k1), ci = cut(GB_CI, k1 + GB_CR), cj = cut(GB_CJ, k1 + GB_CR + GB_CI), jc = cut(GB_JC, k1 + GB_CR + GB_CI + GB_CJ), k2 = k1 + GB_CR + GB_CI + GB_CJ + GB_JC, atk = GB_BLOWS.map((b, k) => cut(GB_PU, k2 + k * GB_PU)), k3 = k2 + 3 * GB_PU, bl = cut(GB_BL, k3), ha = cut(GB_HA, k3 + GB_BL), hb = cut(GB_HB, k3 + GB_BL + GB_HA), hf = cut(GB_HF, k3 + GB_BL + GB_HA + GB_HB), ko = cut(GB_KO, k3 + GB_BL + GB_HA + GB_HB + GB_HF), k4 = k3 + GB_BL + GB_HA + GB_HB + GB_HF + GB_KO, kickP = cut(GB_KK, k4), upP = cut(GB_UP, k4 + GB_KK), ripP = cut(GB_RP, k4 + GB_KK + GB_UP), hsets = { a: ha, b: hb, f: hf };
    const tipOf = c => { const sp = cuSpan(suAlpha(c), r => r - 1), o = {}; for (const r in sp) o[r] = sp[r][1]; return o; };      // (how far each row of a picture reaches in front of his middle column: the reach of his fist)
    const ev = GB_BLOWS.map((b, k) => { const tips = atk[k].map(tipOf), e = { f: b.f, k: 'i', d: b.d, sp: b.d, fx: (b.kn ? [['k', b.kn, 0, 0, -1]] : []).concat([['h', b.h, 0, 1, 0], ['w', b.w, 0, 1, 0]]), c: 0, src: -1, id: 0, dy: 0 }; e.tip = cuMaxRows([tips[b.f - 1], tips[b.f]]); return [e]; });      // (the impact of each blow: the limb on its landing picture and the next, a knock-back, and if it hit a hit stop and a shake)
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push, like Iron Man's)
    CU_GAME[7] = { name: 'GAMBIT', frames, walk, jump, cr, ci, cj, jc, crMs: 60, kickP, upP, ripP, hu: ha, hus: GB_HUR.map((q, k) => ({ f: hsets[q], ms: RX_DUR[k] / hsets[q].length })), ko, bl, df: [jump[0], jump[2], jump[3], jump[4], jump[5], jump[7], jump[9], jump[10]], db: [], atk, an: GB_BLOWS.map(b => b.n), rdy: [0, 1, 2], cl: [], ev, set: GB_BLOWS.map(b => ({ v: b.v, m: b.m, c: 0, d: 0 })), vfx: GB_BLOWS.map(() => []), vxs: GB_BLOWS.map(() => []), tipAll: ev.map(l => cuMaxRows(l.map(e => e.tip))), body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 17, gb: true, st: { ...cuStats(null), fw: 44, bk: 40, jh: 24, jt: 713, cw: 0, dfw: 62, dbk: 50, dtm: 340 } };      // (no wbk and no cwk, an EMPTY list there would make customScene divide by 0: customScene plays the walk backward and crouched he just stays on his crouch idle; cw 0: he cannot move crouched; crMs 60: the crouch takes 5 x 60 ms; customScene plays the walk backward when he walks back; wf 17 pictures a second: a step of his feet on the floor (15 px) lasts 0.35 s, so they go back at about the speed he walks (44 forward, 40 back px/s); jh / jt: the jump is 24 px high and lasts 0.7 s, like the others')
  };
  a.src = GB_PNG;
})();
// ---- THE PURPLE AURA of his jump: a burst of purple light on the floor under his feet when he leaves it (a big one) and again when he lands (a smaller one): a glow disc, two rings that go out and fade, and sparks that rise (take-off) or fly out (landing). They stay where they were made (a place of the world, so he walks away from them), and customScene draws them behind him, in front of his shadow.
// ---- v1.299 THE DODGE: while the BLOCK is held a blow from the front that would hurt him is dodged, with the chance of its damage; the dash is a leap forward. v1.300: ten different dodges (GB_DK), one of them at random each time (never the same twice in a row)
const GB_DH = 18;
const gbDodgeP = dm => dm <= 15 ? 1 : dm < 20 ? 0.5 : dm <= 30 ? 0.25 : 0;      // (the chance to dodge a blow of dm damage: up to 15 always, 16 - 19 half, 20 - 30 a quarter, above that none)
let gbD = null, gbGh = [], gbLastK = -1;      // (the dodge: { t0, x0, vs, lift, last, kind, pic }; the copies he leaves: { x, lift, pic, t }; the last kind that was used)
const gbDOn = () => !!gbD && gbD.vs === vs;
const gbDashLift = dp => Math.round(16 * 4 * dp * (1 - dp));      // (the leap of the dash: 16 px high)
const gbEaseOut = u => 1 - (1 - u) * (1 - u), gbArc = (h, u) => Math.round(h * 4 * u * (1 - u));
function gbTurn(src, ang, py, alpha) {      // a picture of him turned `ang` radians (clockwise) about (32, py), a little see-through if asked (a new 64 x 64 canvas)
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; if (alpha !== undefined) q.globalAlpha = alpha;
  q.translate(32, py); q.rotate(ang); q.translate(-32, -py); q.drawImage(src, 0, 0); return c;
}
function gbSpin(src, k) {      // a picture of him seen turned about his own height: k = 1 is face on, 0 edge on, below 0 from behind (a new canvas)
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(32, 0); q.scale(k, 1); q.drawImage(src, -32, 0); return c;
}
const gbFwd = () => Math.max(0, Math.min(26, dummy ? dummy.x - wx - 24 : 0));      // (how far a forward dodge may go: not into the enemy)
const GB_DK = [      // the ten dodges: ms, how far he moves (px, + forward; a function of how far on the dodge is), how high (an arc), the picture (u 0 - 1), and whether he leaves copies of himself
  { n: 'HOP BACK', ms: 380, h: 18, gh: true, dx: u => -34 * gbEaseOut(u), pic: (u, g) => g.jump[Math.min(11, Math.floor(u * 12))] },
  { n: 'BACKFLIP', ms: 480, h: 26, gh: true, dx: u => -42 * gbEaseOut(u), pic: (u, g) => u < 0.12 ? g.jump[1] : u > 0.88 ? g.jump[10] : gbTurn(g.jump[5], -2 * Math.PI * (u - 0.12) / 0.76, 35) },
  { n: 'DUCK', ms: 420, h: 0, gh: false, dx: u => 0, pic: (u, g) => u < 0.28 ? g.cr[Math.min(4, Math.floor(u / 0.28 * 5))] : u < 0.72 ? g.ci[Math.floor((u - 0.28) / 0.44 * 12) % 12] : g.cr[Math.max(0, 4 - Math.floor((u - 0.72) / 0.28 * 5))] },
  { n: 'LIMBO LEAN', ms: 360, h: 0, gh: false, dx: u => -10 * Math.sin(Math.PI * u), pic: (u, g) => gbTurn(g.frames[0], -0.75 * Math.sin(Math.PI * u), 58) },
  { n: 'LEAP OVER', ms: 400, h: 22, gh: true, dx: u => gbFwd() * gbEaseOut(u), pic: (u, g) => g.df[Math.min(7, Math.floor(u * 8))] },
  { n: 'FRONT FLIP', ms: 480, h: 30, gh: true, dx: u => gbFwd() * 0.8 * gbEaseOut(u), pic: (u, g) => u < 0.12 ? g.jump[1] : u > 0.88 ? g.jump[10] : gbTurn(g.jump[5], 2 * Math.PI * (u - 0.12) / 0.76, 35) },
  { n: 'SKID BACK', ms: 320, h: 0, gh: true, dx: u => -42 * gbEaseOut(u), pic: (u, g) => gbTurn(g.walk[(9 - Math.floor(u * 20) % 10 + 10) % 10], -0.18, 58) },
  { n: 'PIROUETTE', ms: 440, h: 6, gh: false, dx: u => -22 * gbEaseOut(u), pic: (u, g) => gbSpin(g.frames[0], Math.cos(2 * Math.PI * u)) },
  { n: 'BLINK', ms: 340, h: 0, gh: false, dx: u => u < 0.35 ? 0 : -46, pic: (u, g) => u < 0.35 ? gbTurn(g.frames[0], 0, 58, 1 - u / 0.35) : gbTurn(g.frames[0], 0, 58, Math.min(1, (u - 0.35) / 0.3)) },
  { n: 'BACK ROLL', ms: 440, h: 4, gh: true, dx: u => -46 * gbEaseOut(u), pic: (u, g) => gbTurn(g.ci[0], -2 * Math.PI * u, 44) }];
function gbPreview(k, foeWho) {      // what the blow k would take off him (the same sum as gojoHit's, with the usual 0 - 4 bonus at 2)
  const mul = vs ? (vs.net ? 1 : vs.cv ? (vs.dmgMul || 1) : GRADES[vs.gi].dmg) : 1; return m1Cap(foeWho, k, Math.round((DMG[k] + (k >= 27 ? 0 : 2)) * mul * (assistLvl() >= 2 ? 0.7 : 1)));
}
function gbRoll(k, now, foeWho) {      // gojoHit, before the guard: 0 = nothing to do (he is not blocking), 1 = dodged, 2 = the dodge failed (the guard does not stop this blow)
  if (!(blkAt >= 0 && blkEnd < 0) || gbDOn() || cuDash || !dummy || dummy.x <= wx) return 0;
  const p = gbDodgeP(gbPreview(k, foeWho));
  if (Math.random() < p) { gbDodgeStart(now); return 1; }
  return 2;
}
function gbDodgeStart(now, kind) {      // kind: one of the ten (at random, never the same as the last one, if not given)
  if (kind === undefined) { kind = (Math.random() * GB_DK.length) | 0; if (kind === gbLastK) kind = (kind + 1 + ((Math.random() * (GB_DK.length - 1)) | 0)) % GB_DK.length; }
  gbLastK = kind; gbD = { t0: now, x0: wx, vs, lift: 0, last: -1e9, kind, pic: null, blinked: false }; blkAt = -1; blkEnd = -1; stance = 'stand'; snd('dash', 1); gbRings.push({ t0: now, x: wx, big: true });
}
function gbDStep(g, now) {      // customScene (the `sp` of the picture): the dodge he is doing
  if (!gbDOn()) { gbD = null; return null; }
  const K = GB_DK[gbD.kind], u = (now - gbD.t0) / K.ms; if (u >= 1) { gbRings.push({ t0: now, x: wx, big: false }); snd('land', 0.6); gbD = null; return null; }
  if (gbD.kind === 8 && !gbD.blinked && u >= 0.35) { gbD.blinked = true; gbRings.push({ t0: now, x: gbD.x0, big: false }); gbRings.push({ t0: now, x: gbD.x0 + K.dx(1), big: true }); }
  wx = gbD.x0 + K.dx(u); gbD.lift = gbArc(K.h, u);
  const pic = K.pic(u, g); gbD.pic = pic;
  if (K.gh && now - gbD.last > 55) { gbD.last = now; gbGh.push({ x: wx, lift: gbD.lift, pic, t: now }); }
  return pic;
}
// ---- v1.301 THE SPECIAL (BLUE): RIP BLAST (neutral), KICK + UPPERCUT (back), CHARGE (forward)
const GB_SPK = { gbrip: 'RIP<br>BLAST', gbkick: 'KICK<br>UPPER', gbcharge: 'CHARGE' }, GB_GAP = { gbrip: 26, gbkick: 31, gbcharge: 27 };
const gbSpKind = () => { const dr = flBzDir(); return dr < 0 ? 'gbkick' : dr > 0 ? 'gbcharge' : 'gbrip'; };      // (what BLUE would start now: the stick back, forward or neither)
let gbS = null, gbFx = [];      // (the special that is running: { kind, t0, x0, vs, A (the way in, ms), pin (where the enemy is held), hit, lift ... }; the explosions: { t0, ms, x (world), y (screen), big })
const gbSOn = () => !!gbS && gbS.vs === vs;
function gbSpTry(now, ctl) {      // customScene: BLUE was pressed: it starts when he is free, the enemy is in front of him (8 - 110 px) and the cooldown of that special is over
  if (!ctl || gbS || gbDOn() || !dummy || dummy.ko >= 0 || dummy.cap || vs.ph !== 'fight') return;
  if (stance !== 'stand' || cuAtkAt >= 0 || cuDash || blkAt >= 0 || cuJumpAt >= 0) return;
  const kind = gbSpKind(), gap = dummy.x - wx;
  if (gap < 8 || gap > 110) { say('NO TARGET', wx, '#9a9aa8', 8, now); return; }
  if (!mvOk('p', kind, now)) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mvUse('p', kind, now); gbS = { kind, t0: now, x0: wx, vs, A: Math.max(kind === 'gbcharge' ? 140 : 80, Math.min(kind === 'gbcharge' ? 420 : 300, (gap - GB_GAP[kind]) / 0.52)), pin: null, hit: {}, lift: 0, sx: wx };
  snd('dash', 0); gbRings.push({ t0: now, x: wx, big: false });
}
function gbSHit(now, dmg, o) {      // a blow of the special: the enemy cannot block it (and it is stunned without the word STUN); true when it landed
  const d = dummy, st = o.stun || 0; o = { ...o }; delete o.stun; d.flFrozen = true; const hit = cuHit(dmg, now, o, undefined, 80); d.flFrozen = false; if (hit && st) cuStun(st, now, true); return hit;
}
function gbBoom(now, x, y, big) { gbFx.push({ t0: now, ms: big ? 700 : 520, x, y, big }); shakeAmp = big ? 6 : 4; shakeUntil = now + (big ? 300 : 200); hitStop(big ? 100 : 70); flash(now, big ? 140 : 90, big ? 0.4 : 0.3); snd('concboom'); }
function gbSStep(g, now) {      // customScene (the `sp` of the picture): where he is and which picture; null = no special (or it is over)
  const S = gbS; if (!S) return null;
  if (S.vs !== vs || vs.ph !== 'fight' || !dummy || dummy.ko >= 0) { gbS = null; return null; }
  const d = dummy, e = now - S.t0; S.e = e; if (S.pin !== null) { d.x = S.pin; d.vx = 0; d.stunUntil = Math.max(d.stunUntil || 0, now + 150); }
  const pic = S.kind === 'gbrip' ? gbRipStep(g, S, e, d, now) : S.kind === 'gbkick' ? gbKickStep(g, S, e, d, now) : gbChargeStep(g, S, e, d, now);
  if (!pic) { gbS = null; return null; } return pic;
}
function gbWay(S, e, d, ease) {      // the way in: he moves to his place in front of the enemy in S.A ms; true when he is there (and the enemy is held where he stands)
  const u = Math.min(1, e / S.A), tx = Math.max(S.x0, d.x - GB_GAP[S.kind]);
  wx = S.x0 + (tx - S.x0) * (ease ? ease(u) : gbEaseOut(u)); if (u >= 1) { if (S.pin === null) { S.pin = d.x; S.sx = wx; } return true; } return false;
}
const gbAt = (list, e, t0, ms) => list[Math.max(0, Math.min(list.length - 1, Math.floor((e - t0) / ms)))];
function gbRipStep(g, S, e, d, now) {      // jab to the face, the rip, the scrap pressed on the face: it explodes
  const A = S.A, jab = g.atk[1], R0 = A + 130, P0 = R0 + 425; S.R0 = R0; S.P0 = P0;
  if (!gbWay(S, e, d)) return jab[Math.min(2, Math.floor(e / A * 3))];
  if (e < A + 120) { if (!S.hit.a) { S.hit.a = 1; gbSHit(now, 8, { stun: 1.2, knock: 0, sy: 46 }); } return gbAt(jab, e, A - 120, 40); }
  if (e < R0) return jab[5];
  if (e < P0) { if (e >= R0 + 170 && !S.hit.t) { S.hit.t = 1; gbFx.push({ t0: now, ms: 300, x: wx + 9, y: gy - 26, big: false, tear: true }); snd('swing', 2); } return gbAt(g.ripP, e, R0, 85); }
  if (e < P0 + 100) return jab[2];
  if (e < P0 + 420) { if (!S.hit.b) { S.hit.b = 1; gbBoom(now, d.x - 2, gy - 47, false); gbSHit(now, 14, { knock: 6, stun: 0.5, sy: 46 }); S.pin = null; } return e < P0 + 260 ? jab[3] : e < P0 + 340 ? jab[4] : jab[5]; }
  return null;
}
function gbKickStep(g, S, e, d, now) {      // a high kick to the face, then an uppercut that throws him up
  const A = S.A, kk = g.kickP, U0 = A + 260;
  if (!gbWay(S, e, d)) return kk[Math.min(2, Math.floor(e / A * 3))];
  if (e < A + 250) { if (!S.hit.a) { S.hit.a = 1; gbSHit(now, 8, { stun: 1.2, knock: 0, sy: 52 }); } return e < A + 90 ? kk[3] : e < A + 170 ? kk[4] : kk[5]; }
  if (e < U0 + 330) {
    const k = Math.min(5, Math.floor((e - U0) / 55)); if (k < 0) return kk[5];
    S.lift = [0, 0, 3, 8, 8, 3][k];
    if (k >= 3 && !S.hit.b) { S.hit.b = 1; if (gbSHit(now, 12, { launch: 34, knock: 2, stun: 0.5, sy: 44 })) { shakeAmp = 4; shakeUntil = now + 200; hitStop(60); } S.pin = null; }
    return g.upP[k];
  }
  return null;
}
function gbChargeStep(g, S, e, d, now) {      // he runs in (purple copies behind him), punches, kicks, charges his hand with purple energy, and punches hard
  const C = S.A, P0 = C, K0 = C + 200, W0 = K0 + 260, H0 = W0 + 480; S.W0 = W0; S.H0 = H0;
  if (!gbWay(S, e, d, u => Math.pow(u, 1.4))) {
    if (now - (S.gl || 0) > 45) { S.gl = now; gbGh.push({ x: wx, lift: 0, pic: g.walk[Math.floor(e / 38) % 10], t: now }); } if (now - (S.rg || 0) > 110) { S.rg = now; gbRings.push({ t0: now, x: wx, big: false }); }
    return gbTurn(g.walk[Math.floor(e / 38) % 10], 0.22, 58);
  }
  if (e < K0) { if (e >= P0 + 70 && !S.hit.a) { S.hit.a = 1; gbSHit(now, 7, { stun: 1.7, knock: 0, sy: 46 }); } return g.atk[1][e < P0 + 35 ? 1 : e < P0 + 70 ? 2 : e < P0 + 110 ? 3 : e < P0 + 150 ? 4 : 5]; }
  if (e < W0) { if (e >= K0 + 70 && !S.hit.b) { S.hit.b = 1; gbSHit(now, 7, { stun: 1.6, knock: 0, sy: 52 }); } return g.kickP[e < K0 + 35 ? 1 : e < K0 + 70 ? 2 : e < K0 + 150 ? 3 : e < K0 + 200 ? 4 : 5]; }
  if (e < H0) { if (!S.hit.w) { S.hit.w = 1; snd('cecrackle'); gbRings.push({ t0: now, x: wx, big: true }); } return g.atk[0][1]; }
  if (e < H0 + 250) {
    if (e >= H0 + 45 && !S.hit.c) { S.hit.c = 1; gbBoom(now, d.x - 3, gy - 46, true); gbSHit(now, 20, { knock: 8, launch: 16, stun: 0.6, sy: 46 }); S.pin = null; }
    return g.atk[0][e < H0 + 45 ? 2 : e < H0 + 130 ? 3 : e < H0 + 190 ? 4 : 5];
  }
  return null;
}
function gbDisc(X, Y, r, col, a) { if (a <= 0 || r < 1) return; ctx.globalAlpha = a; ctx.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect(X - w, Y + y, w * 2, 1); } }
function gbFront(now, cx) {      // in front of the sprites: the scrap he tore off, the glow of his hand, and the explosions
  const a0 = ctx.globalAlpha, S = gbSOn() ? gbS : null, ly = gojoLift || 0, hx0 = cx - 32, hy0 = gy - 61 - ly;
  if (S && S.kind === 'gbrip' && S.R0 !== undefined) {      // the scrap: from the hem to the hand, in the fingers, and from the hand to the face
    const e = S.e, T0 = S.R0 + 170, f = u => Math.max(0, Math.min(1, u)); let X = null, Y = 0, gl = 0.5;
    if (e >= T0 && e < S.R0 + 330) { const u = f((e - T0) / 160); X = hx0 + 41 + 3 * u; Y = hy0 + 35 - 12 * u; }
    else if (e >= S.R0 + 330 && e < S.P0) { X = hx0 + 44; Y = hy0 + 23; gl = 0.6 + 0.25 * Math.sin(e / 45); }
    else if (e >= S.P0 && e < S.P0 + 100) { const u = f((e - S.P0) / 100); X = hx0 + 44 + (cx + (dummy.x - wx) - 5 - hx0 - 44) * u; Y = hy0 + 23 + (gy - 47 - hy0 - 23) * u; gl = 0.9; }
    if (X !== null) { X = Math.round(X); Y = Math.round(Y); gbDisc(X, Y, 4, '#7a2bff', 0.35 * gl); gbDisc(X, Y, 3, '#ff5cd6', 0.55 * gl); gbDisc(X, Y, 2, '#ffd0f4', 0.8); ctx.globalAlpha = 1; ctx.fillStyle = '#5a5a22'; ctx.fillRect(X - 1, Y, 3, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1); }
  }
  if (S && S.kind === 'gbcharge' && S.W0 !== undefined && S.e >= S.W0 && S.e < S.H0 + 230) {      // his hand charged with purple energy: it grows while it is held back, and it flares on the hard punch
    const e = S.e, up = e < S.H0, u = up ? (e - S.W0) / 480 : 1 - (e - S.H0 - 45) / 185, hx = up ? hx0 + 27 : hx0 + (e < S.H0 + 130 ? 50 : 47), hy = up ? hy0 + 22 : hy0 + (e < S.H0 + 130 ? 13 : 12), r = Math.max(1, Math.round(2 + 10 * Math.max(0, Math.min(1, u)) + Math.sin(e / 40))), X = Math.round(hx), Y = Math.round(hy);
    gbDisc(X, Y, r + 3, '#3a1070', 0.4); gbDisc(X, Y, r + 1, '#7a2bff', 0.55); gbDisc(X, Y, Math.max(1, r - 2), '#b06bff', 0.7); gbDisc(X, Y, Math.max(1, r - 5), '#ffffff', 0.9);
    ctx.globalAlpha = 1; for (let i = 0; i < 7; i++) { const t = e / 90 + i * 0.9, rr = r + 4 + (i % 3) * 2; ctx.fillStyle = i % 2 ? '#e6c8ff' : '#b06bff'; ctx.fillRect(Math.round(X + Math.cos(t) * rr), Math.round(Y + Math.sin(t) * rr * 0.8), 1, 1); }
  }
  gbFx = gbFx.filter(q => now >= q.t0 && now - q.t0 < q.ms);
  for (const q of gbFx) {
    const u = (now - q.t0) / q.ms, X = Math.round(cx + q.x - wx), Y = q.y;
    if (q.tear) { ctx.globalAlpha = 1 - u; for (let i = 0; i < 6; i++) { const an = i * 1.1 + 0.4, rr = 2 + 7 * u * (1 + (i % 3) * 0.4); ctx.fillStyle = i % 2 ? '#5a5a22' : '#8a8a3a'; ctx.fillRect(Math.round(X + Math.cos(an) * rr), Math.round(Y + Math.sin(an) * rr), 1, 1); } ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 2, Y, 5, 1); continue; }
    const R = q.big ? 26 : 18, ee = 1 - (1 - u) * (1 - u);
    if (u < 0.3) gbDisc(X, Y, Math.round(R * 0.6 * (1 - u / 0.3) + 2), '#ffffff', 1 - u / 0.3);
    gbDisc(X, Y, Math.round(R * 0.5 * ee), '#ff5cd6', 0.45 * (1 - u)); gbDisc(X, Y, Math.round(R * 0.35 * ee), '#b06bff', 0.55 * (1 - u));
    for (let i = 0; i < 3; i++) gbRing(X, Y, R * ee * (0.55 + 0.25 * i), R * ee * (0.55 + 0.25 * i) * 0.7, ['#ffffff', '#ff8fe0', '#7a2bff'][i], (1 - u) * 0.9);
    ctx.globalAlpha = 1 - u; ctx.fillStyle = q.big ? '#e6c8ff' : '#ffd0f4';
    for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + 0.2, l0 = R * 0.3 * ee, l1 = R * (0.7 + 0.5 * ((i * 7) % 3) / 3) * ee; for (let s = l0; s < l1; s += 2) ctx.fillRect(Math.round(X + Math.cos(an) * s), Math.round(Y + Math.sin(an) * s * 0.85), 1, 1); }
    for (let i = 0; i < 14; i++) { const an = i * 0.9 + 0.3, sp = R * (0.8 + (i % 4) * 0.25) * ee, gr = 10 * u * u; ctx.fillStyle = i % 3 ? '#ffffff' : '#ff5cd6'; ctx.fillRect(Math.round(X + Math.cos(an) * sp), Math.round(Y + Math.sin(an) * sp * 0.8 + gr), 1, i % 2 ? 1 : 2); }
  }
  ctx.globalAlpha = a0;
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
  { const dn = flDirNow(); if (dn) { flDir = dn; flDirAt = now; } const lb = $('lapl'), lt = GB_SPK[gbSpKind()]; if (lb && lb.innerHTML !== lt) lb.innerHTML = lt; }      // (v1.301 the BLUE button says what a press would start now)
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

