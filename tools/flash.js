// ================================================================ v1.280 FLASH, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/flash_sheet.png (drawn by tools/flash_game.py from the approved art, art/flash_v6.svg), in as FL_PNG)
// The user: "add him as a character but he has an idle anim and can walk, normal speed and everything"; asked, he chose: TRAINING only, a READY BOUNCE idle, a PLAIN walk (no effects). He is the fighter slot cu8 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there": no jump, crouch, block, dash, hurt, K.O. or blows; the stick is on, every button is hidden (see the CSS of body.fl, toggled in tick). The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// His pictures: 34 of 64 x 64 in one strip (v1.282: the last 8 are the BARRAGE): 16 IDLE (a loop of 1.3 s at 12 a second: the knees dip and rise twice, the fists bob), 10 WALK (a loop at wf a second: 5 pictures with a foot planted, 5 swinging). His middle is column 32 and his soles are on row 62, like everyone's. The walk is "normal speed": 56 px/s forward and 38 back, what the other fighters have (the stats list says "THEY HAVE 56" and "THEY HAVE 38"); wf 20 pictures a second: the planted foot moves back 2.8 px a picture, which is 56 px/s, so the feet do not slide going forward.
// v1.282 The user: "Now add a block animation which is his IDLE but when a punch comes then he will just Block it with Super speed so a barrage ability will make him just block the attacks with Super speed"; asked, he chose: automatic, the look is his idle with BLURRED ARMS and gold sparks, 2 s on, then a 5 s cooldown. 8 more pictures (BARRAGE): his idle stance, the arms in a new guard every picture with the last three fading behind them, white speed streaks, gold sparks.
// v1.283 The user: "Make it as a block button". So it is not automatic any more: the BLOCK button (the only button he has) starts the BARRAGE when it is pressed (hold or tap, only the press counts) if it is ready: for the next 2 s every blow of the enemy's that a guard can block is blocked from the front (0 damage, no knock-back, a gold spark and a small shake on each; the blows that nothing blocks, like the CONCENTRATED FIST and the UPPERCUT, still land), he stands in his blur (he cannot walk while it is on), then 5 s of cooldown (the button is dimmed; a press says WAIT).
// v1.284 The user: "Make him not barrage but just put his hand quickly with action lines of yellow lightning on his hands". The blur is gone: the BLOCK button (same rules as v1.283: 2 s, 5 s cooldown, no walking) makes him snap a flat hand up in front of him with yellow lightning round both hands. 10 block pictures now: 2 SNAP (the hand comes up, yellow action lines), 6 HOLD (a loop, the lightning crackles), 2 IMPACT (a big lightning burst on the hand, shown for 140 ms after every blocked blow).
const FL_WHO = 'cu8', FL_N = 16, FL_WK = 10, FL_BL = 10, FL_BFPS = 24, FL_ON = 2000, FL_CD = 5000, FL_PNG = '/*__FL_PNG__*/';
let flUI = false, flAt = -1e9, flUntil = -1e9, flCd = -1e9, flSpk = 0, flBlocked = 0, flVs = null, flPrev = false, flHitAt = -1e9;      // (the last blocked blow, for the IMPACT pictures; is his HUD on: the buttons are hidden, see tick; when the BARRAGE started, when it ends, when it may start again, the last spark of the barrage, how many blows it has blocked in this fight, the fight he was last seen in, was the BLOCK button down at the last frame)
const flMe = () => !!vs && vs.me === FL_WHO;
const flOnNow = now => flMe() && now >= flAt && now < flUntil;      // (the BARRAGE is on)
function flGuard(k, now) {      // gojoHit asks for every blow of the enemy's that gets as far as the guard: true = his guard is up for it (the BARRAGE is on and the enemy is in front; the blows nothing blocks are sorted out by gojoHit itself)
  return flMe() && !!CU_GAME[8] && !!dummy && dummy.x > wx && now >= flAt && now < flUntil;
}
const flPic = (g, now) => { const k = Math.floor((now - flAt) * FL_BFPS / 1000); return now - flHitAt < 140 ? g.flb[8 + (Math.floor((now - flHitAt) / 70) % 2)] : g.flb[k < 2 ? k : 2 + (k - 2) % 6]; };      // (which block picture: the burst right after a blocked blow, else the snap (2 pictures), then the crackling loop (6))
function flHit(now) { flBlocked++; flHitAt = now; spark(wx + 12, gy - 32, 9, ['#ffe98a', '#f5c518', '#ffffff'], false, 1); }      // (a gold spark on every blocked blow; the small shake is the game's own)
function flStep(now) {      // every frame of his fight (customScene, behind him): a new fight starts clean; the press of the BLOCK button starts the BARRAGE; while it is on, gold sparks fly round his hands
  if (flVs !== vs || now - spawnAt < 200) { flVs = vs; flAt = flUntil = flCd = -1e9; flSpk = 0; flBlocked = 0; flHitAt = -1e9; flPrev = blockHeld; }      // (a new fight, or a new round, starts clean)
  const press = blockHeld && !flPrev; flPrev = blockHeld;
  if (press && vs.ph === 'fight' && now >= pStun && hurtAt < 0 && !flOnNow(now)) {
    if (now >= flCd) { flAt = now; flUntil = now + FL_ON; flCd = flUntil + FL_CD; say('SPEED BLOCK!', wx + 14, '#ffd84a', 8, now); snd('dash', 0); }
    else say('WAIT', wx, '#9a9aa8', 8, now);
  }
  document.body.classList.toggle('flcd', now < flCd && !flOnNow(now));      // (the button is dimmed while it is not ready)
  if (now >= flAt && now < flUntil && now - flSpk > 70) { flSpk = now; spark(wx + 10 + Math.random() * 12, gy - 40 + Math.random() * 14, 2, ['#ffe98a', '#ffffff'], false, 1); }
}
NAMES[FL_WHO] = 'FLASH'; CEC[FL_WHO] = ['#3a0707', '#ff3b2b', '#ffe98a', '#ff7a3a'];      // (his name on the HUD and his energy bar: the red and gold of his suit)
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(FL_N, 0), walk = cut(FL_WK, FL_N), flb = cut(FL_BL, FL_N + FL_WK);
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push)
    CU_GAME[8] = { name: 'FLASH', frames, walk, jump: [], cr: [], ci: [], cj: [], jc: [], crMs: 60, hu: [], ko: [], bl: [], df: [], db: [], atk: [], an: [], rdy: [], cl: [], ev: [], set: [], vfx: [], vxs: [], tipAll: [], body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 20, fl: true, flb, st: { ...cuStats(null), fw: 56, bk: 38, cw: 0 } };      // (no wbk: customScene plays the walk backward when he walks back; no jump, so the stick up does nothing; no crouch list, so the stick down does nothing)
  };
  a.src = FL_PNG;
})();

