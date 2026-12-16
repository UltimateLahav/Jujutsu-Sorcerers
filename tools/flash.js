// ================================================================ v1.280 FLASH, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/flash_sheet.png (drawn by tools/flash_game.py from the approved art, art/flash_v6.svg), in as FL_PNG)
// The user: "add him as a character but he has an idle anim and can walk, normal speed and everything"; asked, he chose: TRAINING only, a READY BOUNCE idle, a PLAIN walk (no effects). He is the fighter slot cu8 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there": no jump, crouch, dash, hurt, K.O. or blows (v1.285: but he blocks); the stick is on, every button but BLOCK is hidden (see the CSS of body.fl, toggled in tick). The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// His pictures: 36 of 64 x 64 in one strip (the last 8 are the BLOCK REACTION): 16 IDLE (a loop of 1.3 s at 12 a second: the knees dip and rise twice, the fists bob), 10 WALK (a loop at wf a second: 5 pictures with a foot planted, 5 swinging). His middle is column 32 and his soles are on row 62, like everyone's. The walk is "normal speed": 56 px/s forward and 38 back, what the other fighters have (the stats list says "THEY HAVE 56" and "THEY HAVE 38"); wf 20 pictures a second: the planted foot moves back 2.8 px a picture, which is 56 px/s, so the feet do not slide going forward.
// v1.282-v1.284 (history): the user first asked for a super-speed "barrage" block; v1.283 put it on the BLOCK button with a 2 s / 5 s timer; v1.284 changed its look to a hand with yellow lightning.
// v1.285 The user: "It will just work as the flash stands with his idle animation and when he is hit, then he will react, the block has the same cooldown as any other character, the block just works the same but just with a different animation". So all the timer / barrage code is gone: his block is the GAME'S OWN block (customScene: hold the BLOCK button and the pictures of g.bl play at BLOCK FPS, the guard is up from the 3rd picture, blows from the front bounce off, a block raised just before a blow is a PARRY, he walks at a third of his speed while it is up, there is no cooldown: jump, crouch and block have none in this game, see MOVE COOLDOWNS), only with his own pictures: 10 of them, 2 SNAP (a flat hand comes up in front of him, yellow action lines), 6 HOLD (a loop: yellow lightning crackles off both hands), 2 IMPACT (a big lightning burst on the hand: he REACTS to a blocked blow or a parry with them for 140 ms, flHitAt). The blows nothing blocks (CONCENTRATED FIST, UPPERCUT) still hit him, as for everybody.
// v1.286 The user: "make his normal idle animation be his block idle anim but if he is hit then he will bring his arm forward to block with action lines on his bottom arm". So the guard is no longer a different picture: while BLOCK is held he shows his normal IDLE (or the walk when he walks at a third of his speed) and ONLY when a blow is blocked or parried does he react: 8 pictures in which his bottom arm (the near, lower one) comes forward flat to take the blow with yellow action lines on it, a flash of lightning on the hand, and goes back (FL_RX ms a picture). The rules of the block are still the game's own.
// v1.287 The user: "Make his M1 be a very fast right hook and then a quick Left hook and then a third kick and then a barrage of 20 punches in 0.5 seconds and then the 5th is a uppercut sending the enemy back"; asked, he chose: a tap per blow (the string starts again at the right hook after a pause, the game's M1 rule: 5 blows, then the ATTACK button is dead for 1 s), the whole combo about 15 HP, the barrage PINS the enemy (held in place and shaken until the 20th punch). 26 new pictures (right hook 5, left hook 5, kick 6, barrage 4 shown 5 times = 20 punches, uppercut 6); damage: hooks 2 + 2, kick 2, barrage 6 (every third of its 20 punches takes 1 HP, the other 14 are free hits that only shake him: a hit takes at least 1 HP, so 20 real ones would be 20), uppercut 3 = 15; the uppercut knocks the enemy far back (and a little up). The blows are the custom engine's own (g.atk / g.ev / g.set / g.rdy like Gambit's); the barrage punches are callbacks (flBarrage).
// v1.288 The user: "add a dash which makes the flash run really fast forward and also make the flash's speed be 3 times faster than his current one, also in the dash behind the flash yellow lightning rods will appears to make it seem like he is moving fast". So: he runs at 3 x the speed (168 forward, 114 back instead of 56 / 38; the walk pictures are a RUN now: a longer stride, hips low, arms pumping, 40 pictures a second so his feet keep up with the ground), and the DASH button (the game's own dash: 1 s cooldown, free, his blows miss you for the first part) sends him 150 px forward in 0.25 s (600 px/s) on 6 sprint pictures with yellow lightning rods behind him in the pictures and more rods left in the air along the way (flTrail: they stay where they were made and fade in 0.26 s). The dash is always forward (he has no back dash pictures).
// v1.289 The user: "Add a crouch to flash and a jump to crouch and a crouch to jump"; asked, he chose: add the plain JUMP too (a crouch jump and a landing into a crouch need one), a jump like the others (22 px high, 0.7 s, steered in the air), and a SLOW CROUCH WALK. 47 more pictures after the dash (66 - 112): JUMP 12 (spread over the whole jump: load, push-off, rise, the tuck at the top, fall, touch-down), CROUCH 5 (down; the same backward stands him up), CROUCH IDLE 12 (a loop), CROUCH WALK 8 (cwk: at 30 px/s forward, cw 18; its own picture rate cwf 14 a second, see the build patch of cuPh), CROUCH JUMP 5 (the spring from a crouch), JUMP TO CROUCH 5 (he lands INTO a crouch when the stick is held down or CROUCH was pressed in the air; the landing pictures play over 250 ms, GB_LC). The jump, crouch, crouch jump and landing are the custom engine's own (the stick up / down, S / C / Space), the landing-into-a-crouch is Gambit's code (g.gb || g.fl in the build patches).
// v1.290 The user: "Add now his special is "Blitz" he will dash forward and in 0.1 second he will punch the enemy in the face and in the next 0.1 second he will appear behind him so it will go like this the entire move is 0.6 seconds long it will take the flash 0.4 seconds to blitz to the enemy and 0.1 to deal the punch and another 0.1 to be behind the enemy all while his back is filled with yellow lightning rods to make it seem like he is very fast"; asked, he chose: 12 HP, a 3 s cooldown (the game's move cooldowns, MV_CD.blitz). BLITZ is the BLUE button (the special slot of every fighter; its name is BLITZ). The move is a script played by flBzStep, in game time from the press: 0 - 400 ms he sprints to the enemy (wherever he is, he is in front of him at 400 ms: the speed is whatever it takes; the road is p = u^1.8 so it speeds up, dense rods all along his back); 400 - 500 ms the punch (4 pictures of 25 ms; the blow lands on the second one, at 425 ms, for 12 HP, stuns the enemy for 0.5 s so that he stays where he is, with a flash and sparks); 500 - 600 ms he zips THROUGH the enemy (the bodies are not solid for it) and stops behind him (2 pictures of the pass, 3 of the braking); at 600 ms he is standing 28 px behind him and the game turns the fight over about him so that he faces him again (the FACING rule, see mirBusy). While it plays the buttons are dead (ctl) and nothing of the enemy's touches him (gojoHit), the rods are made four at a time (flTrail). Not stopped by a block: a blocked punch does no damage and the move goes on.
// v1.291 The user: "Make the flash slide back when he blitzes the enemy, also add if I walk backwards and use special then I can bicycle kick the enemy and if I jump and use special again then the flash will punch the enemy 200 times in 0.4 seconds the total of the combo will be 20 HP the 200 punches in total so each punch deals around 0.1 HP"; asked, he chose: SLIDE ALL THE WAY BACK (after he lands behind the enemy he slides back to the spot he blitzed from, a hit-and-run; the 0.4 / 0.1 / 0.1 s stay as they were, the slide is extra: 0.25 - 0.45 s, 450 px/s), the BICYCLE KICK is a BACKFLIP KICK (6 HP, one strong hit that throws the enemy back and a little up, a 2 s cooldown), the 200 punches are thrown where he is, hanging in the air (a 5 s cooldown). BLUE now depends on what he is doing (flBzKind): in the air the AIR FLURRY, walking back (the stick left / A held) the BICYCLE KICK, else the BLITZ; the name on the button and its cooldown follow. All three are scripts played by flBzStep in game time since the press (nothing of the enemy's touches him meanwhile, his buttons are dead). The bicycle kick: 100 ms of load, a 480 ms backflip (the height is a 38 px arc that flBzLift gives to customScene, he goes 34 px back; the pictures are the upright poses turned about his hips, tools/flash_game.py rotate; the kick lands when he is 30 % round, the feet up in front of him) and 120 ms of landing. The air flurry: 400 ms, the jump's clock is held (cuJumpAt moves on with the game clock) so that he hangs where he was and goes on falling afterwards; 200 punches, each one 0.1 HP: every frame throws the punches that are due (cuHit once for the checks, the sparks and the block, the other punches are added by hand: hits.n, hits.dmg, the enemy's HP, so the total is exactly 20 HP); the enemy is stunned and held in place with a 1 px shake; a block stops it.
// v1.292 The user: "Now add if I walk forward then I will slide kick the enemy, no questions just make it, also add if I jump and use special then I'll kick the enemy hard and fast, make it very high quality so take your time and no questions asked okay? No planning and no asking for my permission to do shit okay? Just make it". Done without a question round (my choices): BLUE now also depends on the stick. On the ground: FORWARD = the SLIDE KICK (he drops and slides on his hip along the floor at up to 800 px/s, slowing down, with the near leg stretched out sole first: it lands on the enemy's legs when they are 34 px away, 8 HP and he is swept off his feet like by a SWEEP; he stops 18 px short of the enemy or after 150 px; 70 ms drop + up to 300 ms slide + 240 ms to get up; 3 s cooldown), BACK = the BICYCLE KICK, nothing = the BLITZ. In the air: FORWARD = the AIR KICK (kick him hard and fast: a 70 ms wind-up, then he shoots at the enemy at 800 px/s in 0.1 - 0.26 s with the body leaning back and the leg straight out, the boot hits his chest: 14 HP, knock-back 95, a 16 px launch, a 0.45 s stun, a big flash, a hard shake and a 65 ms hit stop; then he flips off him 40 px back and lands; a kick at nobody makes him fall; 4 s cooldown), BACK = the AIR FLURRY, and with the stick in the middle it is the AIR KICK when the enemy is farther than the punches reach (46 px) and the AIR FLURRY when he is close (so a plain jump + special always does the move that fits). The name on the button says which one it is right now. The pictures of the kicks are the upright poses turned about his hips (tools/flash_game.py `turned`, `heal` closes the holes that turning leaves).
// v1.293 The user: "Add a flash hurt animations". So now he REACTS to a blow that hurts him (before, he stood there): the game picks one of ten reactions at random for every blow (a heavy one always the fourth, the uppercut flight the eighth) and plays them as pictures of the fighter's HURT lists (`hus`: one { f, ms } for each of the ten, like Ryu's, the reaction lasts as long as for everybody: RX_DUR): the HEAD SNAP (the head and chest jerk back, the arms fly, a spark), DOUBLED OVER (a gut punch), STAGGER (a step back), KNOCKED DOWN (he falls on his back, lies there a moment and gets up: for the heavy blows and the uppercut flight), LEGS BUCKLE; 32 pictures, 6 - 8 each, and the K.O. (6 pictures at 12 a second, the last one stays: he lies there). While he reacts the buttons do not work (the engine's rule for every fighter); his specials cannot be interrupted (nothing touches him while they play).
const FL_HUR = ['hu', 'hb', 'hs', 'hs', 'hf', 'hu', 'hu', 'hf', 'hl', 'hl'], FL_HN = { hu: 6, hb: 6, hs: 6, hf: 8, hl: 6 }, FL_KO = 6;      // (which of the five sets each of the ten reactions shows, as for Ryu; how many pictures a set has; the pictures of the K.O.)
const FL_WHO = 'cu8', FL_N = 16, FL_WK = 10, FL_BL = 8, FL_RX = 35, FL_DS = 6, FL_JP = 12, FL_CR = 5, FL_CI = 12, FL_CW = 8, FL_CJ = 5, FL_JC = 5, FL_BZ1 = 400, FL_BZ2 = 100, FL_BZ3 = 100, FL_BZG = 26, FL_BZB = 28, FL_BZD = 12, FL_SL_V = 450, FL_BK = 8, FL_FU = 4, FL_SL = 3, FL_BK_LOAD = 100, FL_BK_AIR = 480, FL_BK_LAND = 120, FL_BK_H = 38, FL_BK_D = 34, FL_BK_LG = 10, FL_BK_HIT = 0.3, FL_BK_DMG = 6, FL_FU_T = 400, FL_FU_N = 200, FL_FU_HP = 20, FL_FU_REACH = 46, FL_SK = 8, FL_AK = 4, FL_SK_DROP = 70, FL_SK_T = 300, FL_SK_REC = 240, FL_SK_D = 150, FL_SK_STOP = 18, FL_SK_DMG = 8, FL_AK_WIND = 70, FL_AK_V = 800, FL_AK_LIFT = 18, FL_AK_GAP = 26, FL_AK_DMG = 14, FL_AK_BACK = 40, FL_PNG = '/*__FL_PNG__*/';
const FL_PU = [5, 5, 6, 4, 6], FL_BAR = 20;      // (the pictures of the five blows; the barrage's 4 pictures are shown 5 times in turn: 20 punches)
const FL_BLOWS = [      // his M1: [name, damage, knock-back, launch height, the picture it lands on (1 - n), pictures a second, the step forward in px, the hit stop (ms), the shake]
  { n: 'RIGHT HOOK', d: 2, kn: 0, f: 3, v: 50, m: 6, h: 25, w: 1 }, { n: 'LEFT HOOK', d: 2, kn: 0, f: 3, v: 46, m: 6, h: 25, w: 1 }, { n: 'KICK', d: 2, kn: 4, f: 3, v: 34, m: 5, h: 40, w: 2 },
  { n: 'BARRAGE', v: 40, m: 0 }, { n: 'UPPERCUT', d: 3, kn: 60, l: 14, f: 3, v: 26, m: 5, h: 70, w: 3 }];
let flB = null;      // (the special in progress: { kind ('blitz', 'bike' or 'flurry'), t0, x0 (where he stood), vs (the fight it belongs to), hit (the blow has been thrown), xf (where the pass began), xs / ts (the slide back: where it began, how long it takes), lift (the height of the bicycle kick), last (the last frame: the jump's clock), pinned / pin / done / stop (the flurry) })
const flBzOn = () => !!flB && flB.vs === vs;
let flDir = 0, flDirAt = -1e9;      // (the way the stick was held last and when: a key let go a few milliseconds before the game reads BLUE still counts, 100 ms)
const flDirNow = () => (keyR || padR) && !(keyL || padL) ? 1 : (keyL || padL) && !(keyR || padR) ? -1 : 0;
const flBzDir = () => flDirNow() || (pnow() - flDirAt < 100 ? flDir : 0);
const flBzKind = () => {      // what BLUE would start now. On the ground: forward = SLIDE KICK, back = BICYCLE KICK, else BLITZ. In the air: forward = AIR KICK, back = AIR FLURRY, else the one that fits: the flurry when the enemy is within the reach of the punches, the kick when he is farther
  const dr = flBzDir();
  if (cuJumpAt >= 0) return dr > 0 ? 'airkick' : dr < 0 ? 'flurry' : dummy && dummy.ko < 0 && Math.abs(dummy.x - wx) > FL_FU_REACH ? 'airkick' : 'flurry';
  return dr < 0 ? 'bike' : dr > 0 ? 'slide' : 'blitz';
};
const flBzLift = () => flBzOn() && (flB.kind === 'bike' || flB.kind === 'airkick') ? (flB.lift || 0) : null;      // (customScene: the height of the backflip, null = not mine)
const FL_BZ_SAY = { blitz: 'BLITZ!', bike: 'BICYCLE KICK!', flurry: 'FLURRY!', slide: 'SLIDE KICK!', airkick: 'AIR KICK!' }, FL_BZ_LAB = { blitz: 'BLITZ', bike: 'BICYCLE<br>KICK', flurry: 'AIR<br>FLURRY', slide: 'SLIDE<br>KICK', airkick: 'AIR<br>KICK' };
function flBzTry(now, ctl) {      // customScene: BLUE was pressed (lpr): it starts when he is free, in a fight and the cooldown of that move is over (a press in the cooldown says WAIT); the BLITZ needs the enemy in front of him
  if (!ctl || flB || !flMe() || !dummy || dummy.ko >= 0 || dummy.cap || vs.ph !== 'fight') return;
  if (stance !== 'stand' || cuAtkAt >= 0 || cuDash || blkAt >= 0) return;
  const kind = flBzKind();
  if (kind === 'blitz' && dummy.x - wx < 8) { say('NO TARGET', wx, '#9a9aa8', 8, now); return; }
  if (!mvOk('p', kind, now)) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  mvUse('p', kind, now); flB = { kind, t0: now, x0: wx, vs, hit: false, xf: null, last: now, lift: 0, pinned: false, pin: 0, done: 0, stop: false };
  if (kind === 'airkick') { flB.h0 = gojoLift || 0; flB.lift = flB.h0; cuJumpAt = -1; cuJumpC = cuLC = false; }      // (the AIR KICK takes over the jump: the script gives the height)
  say(FL_BZ_SAY[kind], wx + 14, '#ffd84a', 8, now); snd('dash', kind === 'bike' ? 1 : 0); if (kind === 'blitz' || kind === 'bike' || kind === 'slide') puff(wx - 5, 5);
}
function flBzHit(now) {      // the BLITZ punch lands in his face: 12 HP, the enemy is stunned for 0.5 s and held where he is, a flash, sparks and a shake (no hit stop: it would stretch the 0.6 s)
  const hit = cuHit(FL_BZD, now, { stun: 0.5, knock: 0, sy: 44 }, undefined, 70);
  if (hit) { dummy.vx = 0; shakeAmp = 3; shakeUntil = now + 200; spark(dummy.x - 4, gy - 44, 16, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); }
  return hit;
}
function flBikeHit(now) {      // the BICYCLE KICK lands: 6 HP, the enemy is thrown back (knock 50) and a little up (20 px), stunned for 0.3 s, a flash, sparks, a shake and a short hit stop
  const hit = cuHit(FL_BK_DMG, now, { knock: 50, launch: 20, stun: 0.3, sy: 44 }, undefined, 44);
  if (hit) { shakeAmp = 3; shakeUntil = now + 180; spark(dummy.x - 4, gy - 44, 14, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); hitStop(40); }
  return hit;
}
function flFlurryHit(n, now) {      // n of the 200 punches are due this frame: one cuHit with no damage does the checks, the spark, the smack and the block; the rest is added by hand: every punch is 0.1 HP and counts as a hit
  const B = flB, d = dummy, blk = dBlocks() && d.x > wx, hit = cuHit(0, now, { free: true, knock: 0 }, undefined, 46);
  if (!hit) { if (blk) B.stop = true; return; }
  if (!B.pinned) { B.pinned = true; B.pin = d.x; if (!d.net) cuStun(0.5, now, true); }
  const dm = n * FL_FU_HP / FL_FU_N; hits.n += n - 1; hits.dmg = Math.round((hits.dmg + dm) * 10) / 10; d.hp = Math.max(0, d.hp - dm);
  d.vx = 0; d.x = B.pin + (Math.floor(B.done / 4) % 2 ? 1 : -1);
  if (d.hp <= 0) koDummy(now);
}
function flBlitzStep(g, P, e, d, now) {      // the BLITZ: 0 - 400 ms the run-up, 400 - 500 the punch, 500 - 600 through the enemy to behind him, then the SLIDE BACK to where he started
  const B = flB;
  if (e < FL_BZ1) { const u = Math.max(0, e / FL_BZ1); wx = B.x0 + (Math.max(B.x0, d.x - FL_BZG) - B.x0) * Math.pow(u, 1.8); return P.run[Math.floor(e / 40) % P.run.length]; }
  if (e < FL_BZ1 + FL_BZ2) {
    wx = Math.max(B.x0, d.x - FL_BZG); const k = Math.min(P.punch.length - 1, Math.floor((e - FL_BZ1) / 25));
    if (!B.hit && k >= 1) { B.hit = true; flBzHit(now); }
    return P.punch[k];
  }
  if (e < FL_BZ1 + FL_BZ2 + FL_BZ3) {
    if (B.xf === null) { B.xf = wx; if (!B.hit) { B.hit = true; flBzHit(now); } snd('dash', 1); }
    const u = (e - FL_BZ1 - FL_BZ2) / FL_BZ3, xb = d.x + FL_BZB; wx = B.xf + (xb - B.xf) * (1 - (1 - u) * (1 - u));
    return u < 0.55 ? P.pass[Math.min(P.pass.length - 1, Math.floor(u / 0.275))] : P.land[Math.min(P.land.length - 1, Math.floor((u - 0.55) / 0.15))];
  }
  if (B.ts === undefined) { B.xs = d.x + FL_BZB; B.ts = Math.max(250, Math.min(450, Math.abs(B.xs - B.x0) / FL_SL_V * 1000)); B.pf = -1; }      // (he is standing behind him: now he slides back to where he started, fast and slowing down, in 0.25 - 0.45 s, with dust)
  const u = Math.min(1, (e - FL_BZ1 - FL_BZ2 - FL_BZ3) / B.ts); wx = B.xs + (B.x0 - B.xs) * (1 - (1 - u) * (1 - u));
  const pf = Math.floor(e / 50); if (pf !== B.pf) { B.pf = pf; puff(wx, 1); }
  if (u >= 1) { wx = B.x0; flB = null; return null; }
  return P.slide[Math.min(P.slide.length - 1, Math.floor(u * P.slide.length))];
}
function flBikeStep(g, P, e, now) {      // the BICYCLE KICK: 100 ms load, a 480 ms backflip (a 38 px arc: 10 px forward up to the kick, which lands 30 % round, then 34 px back), 120 ms landing
  const B = flB, E1 = FL_BK_LOAD, E2 = E1 + FL_BK_AIR, E3 = E2 + FL_BK_LAND;
  if (e < E1) { B.lift = 0; return P.bike[0]; }
  if (e < E2) {
    const u = (e - E1) / FL_BK_AIR; B.lift = Math.round(FL_BK_H * 4 * u * (1 - u)); const w = Math.max(0, (u - FL_BK_HIT) / (1 - FL_BK_HIT)); wx = B.x0 + (u < FL_BK_HIT ? FL_BK_LG * u / FL_BK_HIT : FL_BK_LG - (FL_BK_LG + FL_BK_D) * w * w * (3 - 2 * w));      // (he leaps 10 px FORWARD up to the kick, so that his feet reach the enemy, and then goes 34 px back)
    if (!B.hit && u >= FL_BK_HIT) { B.hit = true; flBikeHit(now); }
    return P.bike[1 + Math.min(P.bike.length - 2, Math.floor(u * (P.bike.length - 1)))];
  }
  B.lift = 0; wx = B.x0 - FL_BK_D;
  if (e < E3) return g.jump[e < E2 + FL_BK_LAND / 2 ? 10 : 11];
  snd('land', 1); puff(wx, 3); flB = null; return null;
}
function flFlurryStep(g, P, e, now, dt) {      // the AIR FLURRY: 400 ms, 200 punches (the ones that are due by now are thrown every frame); the jump's clock waits so that he hangs where he is
  const B = flB; if (cuJumpAt >= 0) cuJumpAt += dt;
  const n = Math.min(FL_FU_N, Math.floor(e * FL_FU_N / FL_FU_T)) - B.done;
  if (n > 0) { if (!B.stop) flFlurryHit(n, now); B.done += n; }
  if (e >= FL_FU_T) { flB = null; return null; }
  return P.flurry[Math.floor(e / 25) % P.flurry.length];
}
function flSlideHit(now) {      // the SLIDE KICK lands on his legs: 8 HP, he is swept off his feet (put on the floor like a SWEEP does), a flash, dust and a shake
  const hit = cuHit(FL_SK_DMG, now, { low: true, knock: 8, sy: 8 }, undefined, 44);
  if (hit) { cuFx([['d', 1]], now, true, []); shakeAmp = 3; shakeUntil = now + 170; spark(dummy.x - 8, gy - 8, 14, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); puff(dummy.x - 10, 4); hitStop(35); }
  return hit;
}
function flSlideStep(g, P, e, d, now) {      // the SLIDE KICK: 70 ms to drop, 300 ms of slide (fast, slowing down; he stops 18 px short of the enemy or after 150 px), 240 ms to get up
  const B = flB, E1 = FL_SK_DROP, E2 = E1 + FL_SK_T;
  if (e < E1) { wx = B.x0 + 6 * e / E1; return P.sk[e < E1 / 2 ? 0 : 1]; }
  if (B.xs === undefined) { B.xs = wx; B.pf = -1; }
  if (e < E2) {
    const u = (e - E1) / FL_SK_T, xe = Math.max(B.xs, Math.min(B.x0 + FL_SK_D, d.x - FL_SK_STOP)); wx = B.xs + (xe - B.xs) * (1 - Math.pow(1 - u, 2.2));
    const pf = Math.floor(e / 35); if (pf !== B.pf) { B.pf = pf; puff(wx - 6, 1); }
    if (!B.tried && d.x - wx <= 34) { B.tried = true; if (flSlideHit(now)) { B.hit = true; B.hitAt = now; } }      // (one try: a blocked kick or an enemy behind him is not tried again every frame)
    return B.hit && now - B.hitAt < 90 ? P.sk[3] : u < 0.5 ? P.sk[2] : P.sk[4];
  }
  const r = e - E2; if (r < FL_SK_REC) return P.sk[5 + Math.min(2, Math.floor(r / (FL_SK_REC / 3)))];
  flB = null; return null;
}
function flAirKickHit(now) {      // the AIR KICK lands in his chest: 14 HP, thrown far back (knock 95) and a little up (16 px), stunned 0.45 s, a big flash, sparks, a hard shake and a hit stop
  const hit = cuHit(FL_AK_DMG, now, { knock: 95, launch: 16, stun: 0.45, sy: 34 }, undefined, 46);
  if (hit) { shakeAmp = 4; shakeUntil = now + 240; spark(dummy.x - 6, gy - 34, 22, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); hitStop(65); }
  return hit;
}
function flAirKickStep(g, P, e, d, now) {      // the AIR KICK: 70 ms of wind-up in the air, the dive (800 px/s, 0.1 - 0.26 s, it speeds up), the hit, then he flips off the enemy 40 px back and lands (a kick at nobody: he just falls)
  const B = flB, E1 = FL_AK_WIND;
  if (e < E1) { B.lift = B.h0 + Math.round(3 * Math.sin(Math.PI * e / E1)); wx = B.x0 - 4 * e / E1; return P.ak[0]; }
  if (B.td === undefined) { B.x1 = wx; B.h1 = B.lift; B.td = Math.max(100, Math.min(260, Math.max(0, d.x - FL_AK_GAP - wx) / FL_AK_V * 1000)); }
  const u = (e - E1) / B.td;
  if (u < 1) {
    const p = Math.pow(Math.max(0, u), 1.35), xt = Math.max(B.x1, Math.min(d.x - FL_AK_GAP, B.x1 + FL_AK_V * 0.26)); wx = B.x1 + (xt - B.x1) * p; B.lift = Math.round(B.h1 + (FL_AK_LIFT - B.h1) * p);
    return P.ak[u < 0.3 ? 1 : 2];
  }
  if (B.t1 === undefined) { B.t1 = e; B.xi = wx; B.lift = FL_AK_LIFT; B.hit = flAirKickHit(now); }
  const r = e - B.t1;
  if (B.hit) {
    if (r < 60) return P.ak[3];
    const u2 = Math.min(1, (r - 60) / 300);
    if (u2 < 1) { wx = B.xi - FL_AK_BACK * (u2 * u2 * (3 - 2 * u2)); B.lift = Math.max(0, Math.round(FL_AK_LIFT * (1 - u2) + 22 * Math.sin(Math.PI * u2))); return P.bike[5 + Math.min(2, Math.floor(u2 * 3))]; }
    wx = B.xi - FL_AK_BACK; B.lift = 0; if (r < 60 + 300 + 100) return g.jump[r < 60 + 300 + 50 ? 10 : 11];
  } else {
    const u2 = Math.min(1, r / 150); if (u2 < 1) { B.lift = Math.round(FL_AK_LIFT * (1 - u2)); return P.ak[3]; }
    B.lift = 0; if (r < 150 + 100) return g.jump[r < 150 + 50 ? 10 : 11];
  }
  snd('land', 1); puff(wx, 3); flB = null; return null;
}
function flBzStep(g, now) {      // customScene (the `sp` of the picture): where he is and which picture, in game time since the press
  if (!flB) return null;
  if (flB.vs !== vs || vs.ph !== 'fight' || !dummy || dummy.ko >= 0) { flB = null; return null; }
  const e = now - flB.t0, dt = now - flB.last; flB.last = now;
  return flB.kind === 'blitz' ? flBlitzStep(g, g.bz, e, dummy, now) : flB.kind === 'bike' ? flBikeStep(g, g.bz, e, now) : flB.kind === 'slide' ? flSlideStep(g, g.bz, e, dummy, now) : flB.kind === 'airkick' ? flAirKickStep(g, g.bz, e, dummy, now) : flFlurryStep(g, g.bz, e, now, dt);
}
let flRods = [];      // (the lightning rods of the dash: { t0, x (a place of the world), y, len, sd })
function flTrail(now, cx) {      // customScene, behind him: while he dashes two yellow lightning rods are made every frame a little behind him at any height of his body; they stay where they were made, a jagged line of pixels pointing back, and fade out
  { const dn = flDirNow(); if (dn) { flDir = dn; flDirAt = now; } }
  const lb = $('lapl'), lk = flBzKind(), lt = FL_BZ_LAB[lk]; if (lb && lb.innerHTML !== lt) lb.innerHTML = lt; { const bl = $('lap'); if (bl && bl.classList.contains('lg') !== (lk === 'bike')) bl.classList.toggle('lg', lk === 'bike'); }      // (BICYCLE is 7 letters: a little smaller, see the CSS of body.fl #lap.lg)      // (the name of his BLUE button: the move it would start now)
  const kd = flBzOn() ? flB.kind : null, sl = kd === 'bike' || (kd === 'blitz' && flB.ts !== undefined), big = kd === 'blitz' && !sl, n = big ? 4 : kd === 'flurry' || kd === 'slide' || kd === 'airkick' ? 3 : sl ? 3 : cuDash ? 2 : 0, yr = kd === 'slide' ? 18 : kd === 'airkick' ? 34 : big ? 56 : 50;      // (the rods: four a frame in the BLITZ's run, three round the flurry and in a slide, two in the dash; sliding or flying back they trail on the other side)
  if (flMe() && n) for (let k = 0; k < n; k++) flRods.push({ t0: now, x: wx - (sl ? -1 : 1) * (2 + Math.random() * (big ? 8 : 12)), y: gy - (gojoLift || 0) - 3 - Math.random() * yr, len: (big ? 22 : 14) + Math.random() * (big ? 40 : 24), sd: (Math.random() * 100) | 0, d: sl ? -1 : 1 });
  flRods = flRods.filter(r => now >= r.t0 && now - r.t0 < 260); if (!flRods.length) return;
  const a0 = ctx.globalAlpha;
  for (const r of flRods) {
    const u = (now - r.t0) / 260, X = Math.round(cx + (r.x - wx)), L = Math.round(r.len * (1 - 0.3 * u)); ctx.globalAlpha = 1 - u;
    for (let i = 0; i < L; i++) { const Y = Math.round(r.y + Math.sin((i + r.sd) * 0.9) * 1.2); ctx.fillStyle = i % 5 === 0 ? '#fff9b0' : '#ffe14a'; ctx.fillRect(X - i * (r.d || 1), Y, 1, 1); if (i % 3 === 0) { ctx.fillStyle = '#d9a40e'; ctx.fillRect(X - i * (r.d || 1), Y + 1, 1, 1); } }
  }
  ctx.globalAlpha = a0;
}
let flPin = 0, flStopBar = -1;      // (where the barrage holds the enemy; when a blocked punch ended the barrage)
function flBarrage(i, now) {      // one of the 20 punches of the barrage: the first one freezes the enemy for 0.7 s; every punch pins him in place (a little shake left and right); every third takes 1 HP, the others are free hits (they flinch him and spark); a blocked punch ends it
  if (!dummy || dummy.ko >= 0) return; if (i === 0) { flPin = dummy.x; flStopBar = -1; if (!dummy.net) cuStun(0.7, now, true); } if (flStopBar >= 0) return;
  const real = i % 3 === 2, blk = dBlocks() && dummy.x > wx, hit = cuHit(real ? 1 : 0, now, { free: !real, knock: 0 }, undefined, 44);
  if (!hit && blk) { flStopBar = now; return; }
  if (hit) { dummy.vx = 0; dummy.x = flPin + (i === FL_BAR - 1 ? 0 : i % 2 ? 1 : -1); if (i === FL_BAR - 1) { hitStop(50); dummy.stunUntil = now; } }      // (the last punch lets him go: the uppercut can send him flying)
}
let flUI = false, flBlocked = 0, flHitAt = -1e9;      // (is his HUD on: the buttons are hidden, see tick; how many blows his block has caught (the tests count them); when the last one was caught, for the reaction)
const flMe = () => !!vs && vs.me === FL_WHO;
const flBlPic = (g, now, el, dir) => { const d = now - flHitAt; if (d >= 0 && d < FL_BL * FL_RX) return g.flb[Math.floor(d / FL_RX)]; return dir ? g.walk[((Math.floor(cuPh) % g.walk.length) + g.walk.length) % g.walk.length] : g.frames[Math.floor(el / (1000 / IDLE_FPS)) % g.frames.length]; };      // (which picture while his block is up: the reaction for 8 x 35 ms after a caught blow, else his normal walk or idle)
function flHit(now) { flBlocked++; flHitAt = now; spark(wx + 12, gy - 32, 9, ['#ffe98a', '#f5c518', '#ffffff'], false, 1); }      // (a blow was blocked or parried: the burst picture and gold sparks; the small shake is the game's own)
NAMES[FL_WHO] = 'FLASH'; CEC[FL_WHO] = ['#3a0707', '#ff3b2b', '#ffe98a', '#ff7a3a'];      // (his name on the HUD and his energy bar: the red and gold of his suit)
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(FL_N, 0), walk = cut(FL_WK, FL_N), flb = cut(FL_BL, FL_N + FL_WK), k2 = FL_N + FL_WK + FL_BL, df = cut(FL_DS, FL_N + FL_WK + FL_BL + FL_PU.reduce((a, b) => a + b, 0)), k3 = FL_N + FL_WK + FL_BL + FL_PU.reduce((a, b) => a + b, 0) + FL_DS, jump = cut(FL_JP, k3), cr = cut(FL_CR, k3 + FL_JP), ci = cut(FL_CI, k3 + FL_JP + FL_CR), cwk = cut(FL_CW, k3 + FL_JP + FL_CR + FL_CI), cj = cut(FL_CJ, k3 + FL_JP + FL_CR + FL_CI + FL_CW), jc = cut(FL_JC, k3 + FL_JP + FL_CR + FL_CI + FL_CW + FL_CJ), k4 = k3 + FL_JP + FL_CR + FL_CI + FL_CW + FL_CJ + FL_JC, k5 = k4 + 13, bz = { run: cut(4, k4), punch: cut(4, k4 + 4), pass: cut(2, k4 + 8), land: cut(3, k4 + 10), bike: cut(FL_BK, k5), flurry: cut(FL_FU, k5 + FL_BK), slide: cut(FL_SL, k5 + FL_BK + FL_FU), sk: cut(FL_SK, k5 + FL_BK + FL_FU + FL_SL), ak: cut(FL_AK, k5 + FL_BK + FL_FU + FL_SL + FL_SK) }, k6 = k5 + FL_BK + FL_FU + FL_SL + FL_SK + FL_AK, hset = {}, ko = (() => { let k = k6; for (const n of ['hu', 'hb', 'hs', 'hf', 'hl']) { hset[n] = cut(FL_HN[n], k); k += FL_HN[n]; } return cut(FL_KO, k); })(), bp = cut(FL_PU[3], k2 + FL_PU[0] + FL_PU[1] + FL_PU[2]), atk = [cut(FL_PU[0], k2), cut(FL_PU[1], k2 + FL_PU[0]), cut(FL_PU[2], k2 + FL_PU[0] + FL_PU[1]), Array.from({ length: FL_BAR }, (_, i) => bp[i % bp.length]), cut(FL_PU[4], k2 + FL_PU[0] + FL_PU[1] + FL_PU[2] + FL_PU[3])];
    const tipOf = c => { const sp = cuSpan(suAlpha(c), r => r - 1), o = {}; for (const r in sp) o[r] = sp[r][1]; return o; };      // (how far each row of a picture reaches in front of his middle column: the reach of his fist)
    const ev = FL_BLOWS.map((b, k) => { if (k === 3) return Array.from({ length: FL_BAR }, (_, i) => ({ f: i + 1, k: 'i', c: 0, src: -1, id: i, cb: now => flBarrage(i, now) })); const tips = atk[k].map(tipOf), e = { f: b.f, k: 'i', d: b.d, sp: b.d, fx: (b.kn ? [['k', b.kn, 0, 0, -1]] : []).concat(b.l ? [['l', b.l, 0, 0, -1]] : [], [['h', b.h, 0, 1, 0], ['w', b.w, 0, 1, 0]]), c: 0, src: -1, id: 0, dy: 0 }; e.tip = cuMaxRows([tips[b.f - 1], tips[b.f]]); return [e]; });      // (the impact of each blow: the limb on its landing picture and the next, a knock-back, a launch, and if it hit a hit stop and a shake; the barrage's punches are callbacks)
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push)
    CU_GAME[8] = { name: 'FLASH', frames, walk, jump, cr, ci, cwk, cj, jc, crMs: 60, cwf: 14, hu: hset.hu, hus: FL_HUR.map((r, k) => ({ f: hset[r], ms: RX_DUR[k] / hset[r].length })), ko, bl: flb, an: FL_BLOWS.map(b => b.n), rdy: [0, 1, 2, 3, 4], set: FL_BLOWS.map(b => ({ v: b.v, m: b.m, c: 0, d: 0, lt: 0.4, e: 1 }))      /* (lt, e: the step forward is done by the picture the blow lands on, fast at first) */, vfx: FL_BLOWS.map(() => []), vxs: FL_BLOWS.map(() => []), tipAll: ev.map(l => cuMaxRows(l.map(e => e.tip))), atk, ev, df, db: [], cl: [], body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 40, fl: true, flb, bz, st: { ...cuStats(null), fw: 168, bk: 114, cw: 18, jh: 22, jt: 713, dfw: 150, dbk: 150, dtm: 250 } };      // (no wbk: customScene plays the walk backward when he walks back; no jump, so the stick up does nothing; no crouch list, so the stick down does nothing)
  };
  a.src = FL_PNG;
})();

