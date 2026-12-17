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
// v1.294 The user: a MODE for Flash that is available only when he is about to die (around 10 % of his health), on the MODE button, once per fight, for 10 seconds: the whole screen turns grey like a 1950s TV (no glitches), the yellow lightning rods are always behind him, all his blows deal 50 % damage (cuS.dm 50) but nothing has a cooldown and the enemy cannot hurt him (gojoHit); the old specials are replaced: BLUE = a BARRAGE of 1000 punches in 1 s (15 HP in all); walking BACK + BLUE = the TORNADO (he spins round the enemy for 1 s, 20 HP, the enemy goes up and is frozen at once); walking FORWARD + BLUE = he steps back, blitzes forward and punches the enemy in the face (6 HP), the enemy flies back for 0.6 s and is frozen in the air for 1.5 s; in the air ATTACK = the SLAM (8 HP, the enemy is slammed back down, Flash drops a little but is still in the air). The TIME STOP: the enemy is frozen at once for the length of a move (flFrzStep: no movement, no AI, his air time and his reaction stand still, and nothing blocks), and then everything the move did lands on him at once (flMRelease: one big hit). 'And also add enemy AI, now make the game no questions': Flash can be the ENEMY too (see the end of this file). Without a health bar that can run out (Training with the health left on 0) the mode is available all the time, otherwise only at 10 % or less.
// v1.298 The user: "Make the enemy head twist a bit so it looks like it was snapped and dont make the enemy teleport down please". No question round. (1) The head: while the enemy is drawn in the twist and the fall (flFoes, a build patch of customScene's drawFoes call) every big picture he is drawn with is drawn in two pieces by flFSplit (a wrapper of ctx.drawImage for that moment; cut 34 % from the top: the neck): in the grip the head turns slowly (it gets narrower, trembling), and at the CRACK it SNAPS round in 60 ms to the other way (it shows turned the wrong way round, tilted, pushed 2 px to the side) and hangs so. (2) No teleport: the enemy no longer switches to the knock-down reaction. After the CRACK the body hangs limp for a moment, then FALLS BACKWARDS about his feet, accelerating to nearly flat (flFFall: the same split turns the lower piece), the head drooping more, and stays down for the title; when the K.O. comes at the end (after the black) it starts with him already on the floor (dummy.koAt in the past), so nothing pops.
// v1.297 The user: "Make the fatality a cutscene since its a fatality, and make it more cinematic". No question round. The fatality is now a CUTSCENE like the other fighters' fatalities: the pad and the HUD go (the classes `cine`, the canvas HUD is not drawn: build patch on drawVs, the damage numbers are cleared), cinema bars slide in, the scene has its OWN CLOCK (`flB.te`, script ms, advanced by flFRate: normal speed to 2.8 s, slow motion (0.3) for the grip and the twist with a heartbeat and a red pulse at the edges, nearly stopped (0.15) just before the CRACK, slow (0.25) after it), a CAMERA with a zoom (FL_F_Z keys through flZoom: a build patch applies it at the start of the world's drawing; the overlay is drawn in screen pixels with the zoom and shake taken off: wide, in on the grab, out for the dodges, in for the fast punches, slowly in on his head, a punch-in at the CRACK, out again), at the CRACK the colours drain (flMGray), a white flash, rays, hit stop and the enemy drops to the floor (the fourth reaction held), then the word FATALITY slams in (fatTitle, red, over a darkened screen), the screen fades to black and only then the enemy is knocked out (koDummy: the round ends with the usual K.O.). Nothing else changed in the moves.
// v1.296 The user (he meant the FATALITY, not the ultimate: the ULTIMATE is the first one again, see v1.295 below): "now the ultimate will be: the flash grabs the enemy and punches his face but the enemy tries to punch back and then the flash dodges appearing behind them and then the enemy tries to kick the flash but he dodges infront of them just moving aside as the enemy gets kicked fast and the flash then starts to punch the enemy from front and back just before the enemy can react and then the flash gets behind the enemy and grabs their head as he starts to twists and then 'CRACK' the enemy neck gets broken killing them". No question round. The FATALITY (the FATALITY button, key H; 50 % energy like the others', free in Training; only when the enemy is at 20 % health or less and close: flFatState, which the game's fatState and its fatReq code call for Flash) is a 4 s cutscene with the same busy rules as his specials (flFatStep, kind 'fat'): 0.45 s charge, a blitz in front of the enemy, a GRAB and four punches in the face (3 HP each), his punch back (the enemy lunges, a white swing, Flash has vanished: a picture of him stays where he was and he is behind the enemy), the enemy turns round and kicks (the same), Flash blinks to the front and KICKS him (6 HP), eight fast punches from front and behind alternately (2 HP each, 60 ms blitzes), then behind him he grips his head and twists (the enemy trembles, the screen darkens, the enemy turns his head round) and at 3.35 s CRACK: white flash, rays, big shake, hit stop, and the enemy takes all the HP he has left (cuHit: a normal K.O.). The blows before it never take the last HP, so the neck snap is always what kills him (34 HP before). The camera is a little left of the enemy (he faces left) or right of him (he faces right: the game turns him to face the camera), at the end onto Flash. Poses are his existing pictures: the block arm (grab), the punch, the M1 kick, the right hook raised (the grip and the twist).
// v1.295 The user: "Add an ultimate which makes him punch the enemy and then blitz the enemy multiple times throwing him away and punching him so fast, the cutscene should deal around 60 damage". No question round. The ULTIMATE is the DOMAIN button (key V; the button every built-in fighter's ultimate sits on): it costs 67 % of the energy (free in Training) and has the 30 s wait of the others (`domReadyAt`; none in the LAST RESORT mode). A 3.5 s cutscene (flUltStep, kind 'ult', the same busy rules as his other specials: nothing touches him, no buttons, physCollide and the fight's turning are off) in which the enemy is held (dBlocks false, no AI, no air physics of his own: his air pose is kept by moving the start of his flight) while Flash hits him six times, blitzing from side to side of him: a charge of 0.45 s with a burst of rods, then FL_UL_S: [hit at ms, side of the enemy he stands on (-1 left, facing right; 1 right, facing left: his picture is drawn turned over by flUDraw), damage, how far the enemy is thrown (+ right, - left), his height, how long the throw takes, kind]: punch in the face 8 (thrown 100 right), blitz across and punch 8 (170 left, over him), kick 9 (150 right), blitz and punch 9 (120 left), a rapid 12-punch combo 10 (held up and shaken), and a finishing uppercut 16 (thrown 100 right and 52 up): 8+8+9+9+10+16 = 60 HP, each one a cuHit (full damage whatever the mode: the mode's 50 % is taken back out), a white flash, a shake and a short hit stop on each. The camera follows the middle between the two of them and eases back onto Flash at the end; Flash is drawn by flUltStep into a wide picture (so that he can stand anywhere and face either way, with the game's own shake), his shadow and the copies behind him by flUBack, the screen gets a dark vignette and speed lines cross it while he blitzes (flUOver). The enemy falls at the end (a held-pose flight: no fall damage).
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
const flBzKind = () => {      // what BLUE would start now. In the LAST RESORT mode: in the air or standing the BARRAGE, back the TORNADO, forward the BACK BLITZ.
  if (flMOn()) { const dm = flBzDir(); return cuJumpAt >= 0 ? 'mbar' : dm < 0 ? 'mtor' : dm > 0 ? 'mfwd' : 'mbar'; }
  // (outside the mode:) On the ground: forward = SLIDE KICK, back = BICYCLE KICK, else BLITZ. In the air: forward = AIR KICK, back = AIR FLURRY, else the one that fits: the flurry when the enemy is within the reach of the punches, the kick when he is farther
  const dr = flBzDir();
  if (cuJumpAt >= 0) return dr > 0 ? 'airkick' : dr < 0 ? 'flurry' : dummy && dummy.ko < 0 && Math.abs(dummy.x - wx) > FL_FU_REACH ? 'airkick' : 'flurry';
  return dr < 0 ? 'bike' : dr > 0 ? 'slide' : 'blitz';
};
const flBzLift = () => flBzOn() && (flB.kind === 'bike' || flB.kind === 'airkick' || flB.kind === 'ult') ? (flB.lift || 0) : null;      // (customScene: the height of the backflip, null = not mine)
const FL_BZ_SAY = { blitz: 'BLITZ!', bike: 'BICYCLE KICK!', flurry: 'FLURRY!', slide: 'SLIDE KICK!', airkick: 'AIR KICK!', mbar: 'BARRAGE!', mtor: 'TORNADO!', mfwd: 'BLITZ!', mslam: 'SLAM!' }, FL_BZ_LAB = { blitz: 'BLITZ', bike: 'BICYCLE<br>KICK', flurry: 'AIR<br>FLURRY', slide: 'SLIDE<br>KICK', airkick: 'AIR<br>KICK', mbar: 'BARRAGE', mtor: 'TORNADO', mfwd: 'BLITZ' };
function flBzTry(now, ctl) {      // customScene: BLUE was pressed (lpr): it starts when he is free, in a fight and the cooldown of that move is over (a press in the cooldown says WAIT); the BLITZ needs the enemy in front of him
  if (!ctl || flB || !flMe() || !dummy || dummy.ko >= 0 || dummy.cap || vs.ph !== 'fight') return;
  if (stance !== 'stand' || cuAtkAt >= 0 || cuDash || blkAt >= 0) return;
  const kind = flBzKind();
  if (kind === 'blitz' && dummy.x - wx < 8) { say('NO TARGET', wx, '#9a9aa8', 8, now); return; }
  if (!flMOn() && !mvOk('p', kind, now)) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  if (!flMOn()) mvUse('p', kind, now); flB = { air: cuJumpAt >= 0, kind, t0: now, x0: wx, vs, hit: false, xf: null, last: now, lift: 0, pinned: false, pin: 0, done: 0, stop: false };
  if (kind === 'airkick') { flB.h0 = gojoLift || 0; flB.lift = flB.h0; cuJumpAt = -1; cuJumpC = cuLC = false; }      // (the AIR KICK takes over the jump: the script gives the height)
  say(FL_BZ_SAY[kind], wx + 14, '#ffd84a', 8, now); snd('dash', kind === 'bike' ? 1 : 0); if (kind === 'blitz' || kind === 'bike' || kind === 'slide' || kind === 'mfwd') puff(wx - 5, 5);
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
// ---- v1.295 THE ULTIMATE
const FL_UL_COST = 67, FL_UL_CH = 450, FL_UL_END = 3500;
const FL_UL_S = [[650, -1, 8, 100, 28, 250, 'p'], [1000, 1, 8, -170, 34, 250, 'p'], [1350, -1, 9, 150, 30, 250, 'k'], [1700, 1, 9, -120, 36, 250, 'p'], [2050, -1, 10, 0, 40, 350, 'c'], [2650, -1, 16, 100, 52, 500, 'u']];
const flUlOn = () => flBzOn() && flB.kind === 'ult';
function flUlTry(now) {      // customScene: the DOMAIN button: it starts if he stands or crouches on the ground with nothing else going on, the wait is over (none in the mode), a living enemy is there and the energy is there (67 %)
  if (!flMe() || flB || !dummy || dummy.ko >= 0 || dummy.cap || vs.ph !== 'fight' || cuAtkAt >= 0 || cuDash || blkAt >= 0 || cuJumpAt >= 0 || (stance !== 'stand' && stance !== 'crouch')) return;
  if (!flMOn() && now < domReadyAt) { say('WAIT', wx, '#9a9aa8', 8, now); return; }
  if (!ceSpend(FL_UL_COST * 100 / cuS.em, now)) return;
  domReadyAt = now + DOM_CD; stance = 'stand'; stickCr = false; stickDown = false; cuAtkQ = cuLpQ = 0; if (flM) { flM.frz = null; flM.later = null; }
  flB = { kind: 'ult', t0: now, x0: wx, vs, last: now, hit: [], fx: wx, fh: 0, lift: 0, flip: false, pic: null, blitz: false, cs: -1 }; say('ULTIMATE!', wx + 14, '#ffffff', 10, now); snd('dash', 0); flash(now, 160, 0.3); shakeUntil = now + 300; shakeAmp = 2;
}
function flUHit(now, i) {      // strike i lands: the damage is the real one (the mode's 50 % taken back out), the enemy cannot block it; every strike has its flash, shake and hit stop
  const d = dummy, s = FL_UL_S[i], u = s[6] === 'u'; d.flFrozen = true; const hit = cuHit(s[2] * 100 / cuS.dm, now, { sy: 40 }, undefined, 1e9, -1e9);
  if (hit) { if (s[6] === 'c') hits.n += 11; hitStop(u ? 80 : 40); shakeAmp = u ? 5 : 3; shakeUntil = now + (u ? 320 : 200); flash(now, u ? 200 : 110, u ? 0.5 : 0.32); spark(d.x - 4, gy - 40 - (d.airH || 0), u ? 30 : 18, ['#fff9b0', '#ffe14a', '#ffffff'], true, flB.flip ? -1 : 1); if (u) snd('concboom'); }
  return hit;
}
function flUPic(i, t, g, P) {      // his picture t ms after strike i began (the punch, the kick, the 12-punch combo, the uppercut), then he holds the last picture
  const k = FL_UL_S[i][6];
  if (k === 'p') return P.punch[Math.min(P.punch.length - 1, Math.max(0, Math.floor(t / 25)))];
  if (k === 'k') return P.ak[t < 70 ? 1 : t < 180 ? 2 : 3];
  if (k === 'c') return t < 350 ? g.atk[3][Math.floor(t / 25) % g.atk[3].length] : P.punch[P.punch.length - 1];
  return g.atk[4][Math.min(g.atk[4].length - 1, Math.max(0, Math.floor(t / 40)))];
}
function flUltStep(g, P, e, d, now, dt) {      // the cutscene (see the header of this file): returns a wide picture with Flash drawn in it where he really is (the camera is the middle between the two of them), so the game draws him with its shake and fade; null = over
  const B = flB, S = FL_UL_S, n = S.length;
  if (!B.seg) { let ex = d.x, eh = 0; B.seg = S.map(s => { const o = { ex0: ex, eh0: eh, ex1: ex + s[3], eh1: s[4], fx: ex + s[1] * 26 }; ex = o.ex1; eh = o.eh1; return o; }); }
  // the enemy: held where the last throw left him, thrown at every strike
  let ex = B.seg[0].ex0, eh = 0;
  for (let i = 0; i < n; i++) { if (e < S[i][0]) break; const o = B.seg[i], u = Math.min(1, (e - S[i][0]) / S[i][5]), k = 1 - (1 - u) * (1 - u); ex = o.ex0 + (o.ex1 - o.ex0) * k; eh = o.eh0 + (o.eh1 - o.eh0) * k; }
  for (let i = 0; i < n; i++) if (!B.hit[i] && e >= S[i][0]) { B.hit[i] = true; d.x = B.seg[i].ex0; flUHit(now, i); }
  if (d.ko >= 0) { wx = B.fx; flB = null; return null; }
  if (e >= S[4][0] && e < S[4][0] + 350) { ex += Math.floor(e / 30) % 2 ? 1 : -1; const c = Math.floor(e / 30); if (c !== B.cs) { B.cs = c; spark(d.x - 4 + Math.random() * 6, gy - 20 - eh - Math.random() * 30, 3, ['#fff9b0', '#ffffff'], false, 1); shakeAmp = 1; shakeUntil = now + 50; } }
  d.x = ex; d.vx = 0; d.stunUntil = Math.max(d.stunUntil || 0, now + 200); d.flFrozen = true;
  if (eh > 0.5) { if (!d.air || !d.air.ult) d.air = Object.assign(airMake(now, 0, 220, AIR_G, 'up'), { hover: true, ult: true }); d.airH = eh; d.air.at = now - (220 - Math.sqrt(Math.max(0, 220 * 220 - 2 * AIR_G * Math.min(eh, 80)))) / AIR_G * 1000; }
  // Flash: charges, then for every strike blitzes (130 ms, the first 200) to the side of the enemy, strikes and holds the picture; he floats up with the enemy
  let j = S.findIndex(s => e < s[0]); if (j < 0) j = n - 1;
  const prev = j === 0 ? B.x0 : B.seg[j - 1].fx, tgt = B.seg[j].fx, bs = j === 0 ? S[0][0] - 200 : S[j][0] - 130;
  let fx, pic, blitz = false;
  if (e < FL_UL_CH) { fx = B.x0; B.flip = false; pic = g.frames[Math.floor(e / (1000 / IDLE_FPS)) % g.frames.length]; if (B.cs2 !== (e / 90 | 0)) { B.cs2 = e / 90 | 0; spark(B.fx - 6 + Math.random() * 12, gy - 14 - Math.random() * 40, 2, ['#ffe14a', '#fff9b0'], false, 1); } }
  else if (e >= S[j][0]) { fx = tgt; B.flip = S[j][1] > 0; pic = flUPic(j, e - S[j][0], g, P); }
  else if (e >= bs) { const u = (e - bs) / (S[j][0] - bs); blitz = true; fx = prev + (tgt - prev) * u * u; B.flip = tgt < prev; pic = P.run[Math.floor(e / 40) % 4]; if (B.sj !== j) { B.sj = j; snd('dash', 1); } }
  else { fx = prev; B.flip = S[j - 1][1] > 0; pic = flUPic(j - 1, e - S[j - 1][0], g, P); }
  B.fh += ((e > S[n - 1][0] + 300 ? 0 : eh * 0.7) - B.fh) * Math.min(1, dt / 70); B.lift = Math.round(B.fh);
  B.fx = fx; B.pic = pic; B.blitz = blitz;
  // the camera: the middle between the two of them, at the end back onto Flash
  const last = B.seg[n - 1].fx, fin = e >= FL_UL_END - 600; wx += ((fin ? last : (fx + ex) / 2) - wx) * Math.min(1, dt / (fin ? 110 : 120));
  if (e >= FL_UL_END) { d.flFrozen = false; d.stunUntil = Math.max(d.stunUntil || 0, now + 800); d.air = Object.assign(airMake(now, eh, 0, AIR_G, 'up'), { hover: true }); wx = last; domReadyAt = flMOn() ? 0 : now + DOM_CD; flB = null; return null; }
  const cv = document.createElement('canvas'); cv.width = 2 * VW; cv.height = 64; cv.ox = VW - 32; const c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false;
  c2.translate(VW + Math.round(fx - wx), 0); if (B.flip) c2.scale(-1, 1); c2.drawImage(pic, -32, 0);
  return cv;
}
function flUBack(now, cx) {      // behind him (flTrail): his own shadow where he really is, and copies of him behind him while he blitzes
  const B = flB; if (!(flUlOn() && B.pic)) return;
  const x = cx + Math.round(B.fx - wx), y = gy - 61 - (B.lift || 0), sw = Math.max(5, Math.round(9 * (1 - (B.lift || 0) / 70))), sv = Math.round(sw * 2 / 3), a0 = ctx.globalAlpha;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x - sw, gy + 3, sw * 2, 2); ctx.fillRect(x - sv, gy + 2, sv * 2, 1); ctx.fillRect(x - sv, gy + 5, sv * 2, 1);
  if (B.blitz) for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.16 * (4 - k); ctx.save(); ctx.translate(x + (B.flip ? 1 : -1) * k * 9, 0); if (B.flip) ctx.scale(-1, 1); ctx.drawImage(B.pic, -32, y); ctx.restore(); }
  ctx.globalAlpha = a0;
}
function flUOver(now, cx) {      // the end of the frame: a dark vignette round the screen and yellow speed lines while he charges and blitzes
  const B = flB; if (!flUlOn()) return; const e = now - B.t0, a0 = ctx.globalAlpha, fade = Math.max(0, Math.min(1, e / 250, (FL_UL_END - e) / 250));
  const gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VW * 0.65); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (0.6 * fade).toFixed(2) + ')'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (B.blitz || e < FL_UL_CH) { ctx.globalAlpha = 0.75; for (let i = 0; i < 16; i++) { const h = Math.imul(i * 7919 + ((now / 50) | 0) * 104729, 2246822519) >>> 0, y = h % VH, len = 40 + (h >> 8) % 120, x0 = (h >> 16) % VW; ctx.fillStyle = i % 3 ? '#ffe14a' : '#fff9b0'; ctx.fillRect(B.flip ? x0 : VW - x0 - len, y, len, 1); } }
  ctx.globalAlpha = a0;
}
// ---- v1.296 THE FATALITY: THE NECK SNAP
const FL_F_CH = 450, FL_F_CRACK = 3350, FL_F_TITLE = 4300, FL_F_END = 6450;      // (script time in ms: the clock of the fatality runs slower than the game's in the slow motion, see flFRate)
const FL_F_K = [[650, -1, 200], [1300, 1, 80], [1650, -1, 80]];      // where he is: [arrives at ms, which side of the enemy (-1 = in front of him, to the left; 1 = behind him), how long the blitz to it takes]
const FL_F_H = [[800, 3, 'p'], [900, 3, 'p'], [1000, 3, 'p'], [1100, 3, 'p'], [1750, 6, 'k']];      // the blows: [ms, HP, kind: p = punch in the face, k = the kick, r = a fast punch]
for (let k = 0; k < 8; k++) { FL_F_H.push([1900 + 110 * k, 2, 'r']); if (k) FL_F_K.push([1900 + 110 * k, k % 2 ? 1 : -1, 60]); }
const flFOn = () => flBzOn() && flB.kind === 'fat';
const flCineOn = () => flBzOn() && (flB.kind === 'ult' || flB.kind === 'fat');
const flSm = (e, a, b) => { if (e <= a) return 0; if (e >= b) return 1; const u = (e - a) / (b - a); return u * u * (3 - 2 * u); };
const FL_F_Z = [[0, 1], [500, 1.12], [800, 1.5], [1300, 1.45], [1500, 1.2], [1900, 1.3], [2100, 1.6], [2800, 1.6], [3300, 2.5], [3350, 2.5], [3380, 3.0], [3700, 2.4], [4100, 1.4], [6450, 1.25]];      // (the camera's zoom: [script ms, factor]: wide, in on the grab, out for the dodges, in for the fast punches, slowly in on his head, a punch-in at the CRACK, then out)
const flFRate = te => te < 2800 ? 1 : te < 2860 ? 1 - 0.7 * flSm(te, 2800, 2860) : te < 3250 ? 0.3 : te < 3350 ? 0.15 : te < 3600 ? 0.25 : te < 3900 ? 0.25 + 0.75 * flSm(te, 3600, 3900) : 1;      // (the speed of the scene's clock: slow motion for the grip and the twist, nearly stopped before the CRACK, slow after it)
function flFZoomAt(te) { let a = FL_F_Z[0]; for (let i = 1; i < FL_F_Z.length; i++) { const b = FL_F_Z[i]; if (te < b[0]) return a[1] + (b[1] - a[1]) * flSm(te, a[0], b[0]); a = b; } return a[1]; }
let flFCine = false;      // (the pad and the HUD are hidden by the fatality: put back by flFatClean)
function flFatClean() { if (!flFCine) return; flFCine = false; $('pad').classList.remove('cine'); $('hud').classList.remove('cine'); if (dummy) dummy.flFrozen = false; }
function flZoom(now) {      // customScene, at the start of the world's drawing: the camera zooms in on the two of them (about a point that is moved towards the middle of the screen as it zooms, and never so far that the edge of the picture shows)
  const B = flB; if (!flFOn()) return; const te = B.te || 0, Z = flFZoomAt(te); B.zZ = Z; B.zP = null; if (Z <= 1.001) return;
  const cx = Math.round(VW / 2), hu = flSm(te, 2750, 3300), mx = (B.fx + B.ex) / 2, fx = cx + mx + (B.ex - mx) * hu - wx, fy = gy - 40 - 8 * hu + 28 * flSm(te, 3700, 4300), p = Math.min(1, (Z - 1) / 1.2);      // (after the CRACK the camera tilts down to the fallen enemy)
  let px = fx + (VW / 2 - fx) * p, py = fy + (VH / 2 - 4 - fy) * p; px = Math.max(VW - Z * (VW - fx), Math.min(Z * fx, px)); py = Math.max(VH - Z * (VH - fy), Math.min(Z * fy, py));
  ctx.translate(px, py); ctx.scale(Z, Z); ctx.translate(-fx, -fy); B.zP = [px, py, fx, fy];
}
const flZmap = (x, y) => { const B = flB, z = B && B.zP; return z ? [z[0] + B.zZ * (x - z[2]), z[1] + B.zZ * (y - z[3])] : [x, y]; };      // (a place of the world on the zoomed screen)
function flFatState(now) {      // the FATALITY button (the same rules as the others': the enemy at 20 % health or less and close; the game's fatState asks this for Flash): 0 = ready; 1 = the enemy is above 20 % health; 2 = too far away; 3 = not possible right now
  if (!vs || vs.story || vs.cv || lacks('fat') || vs.ph !== 'fight' || flB || !dummy || dummy.ko >= 0 || dummy.cap || dummy.mode !== 'fighter' || now - spawnAt < 900) return 3;
  if (!(dummy.hp <= dummy.max * FAT_LOW)) return 1;
  if (Math.abs(dummy.x - wx) > FAT_RANGE) return 2;
  return hurtAt >= 0 || cuJumpAt >= 0 || cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' ? 3 : 0;
}
function flFatBegin(now) {      // (a patch of the game's FATALITY code: fatState said 0 and the energy was paid): the cutscene starts: the pad and the HUD go, the bars come in, the neck snap begins
  cineClear(); closeSettings(); stance = 'stand'; stickCr = false; stickDown = false; cuAtkQ = cuLpQ = 0; if (flM) { flM.frz = null; flM.later = null; }
  slowAt = -1e9; slowFin = false; stopMs = 0; const d = dummy; d.ai = 'rest'; d.pull = null; d.vx = 0; d.vact = null; d.cact = null; d.cheld = null; d.held = null;
  $('pad').classList.add('cine'); $('hud').classList.add('cine'); flFCine = true; snd('fatalstart');
  flB = { kind: 'fat', t0: now, x0: wx, vs, last: now, fx: wx, fh: 0, lift: 0, flip: false, pic: null, blitz: false, hit: [], gh: [], run0: false, dead: false, ex: 0, te: 0 };
}
const flFloor = d => Math.max(3, d.max * 0.01 + 1);      // (the least HP he keeps until the snap: 3, or a bit more than one tick of bleeding, see goreTick: GT.bleed is 0.3 % of his full health every half second)
function flFHit(now, h) {      // a blow lands: the real damage (the mode's 50 % taken back out) but never the last 3 HP (the neck snap kills), the enemy cannot block it
  const d = dummy, dm = Math.floor(Math.min(h[1], Math.max(0, (d.hp - flFloor(d)) / 2))); d.flFrozen = true;      // (half of what he has above the floor at most: a body that is hurt takes up to twice the damage, see goreTick)
 
  const hit = cuHit(dm * 100 / cuS.dm, now, dm > 0 ? { sy: 44 } : { free: true, sy: 44 }, undefined, 1e9, -1e9);
  if (hit) { const k = h[2]; spark(d.x - 4, gy - 44, k === 'r' ? 6 : 14, ['#fff9b0', '#ffe14a', '#ffffff'], k !== 'r', flB.flip ? 1 : -1); if (k !== 'r') { shakeAmp = 3; shakeUntil = now + 160; hitStop(k === 'k' ? 45 : 25); } }
  return hit;
}
function flFKill(now) {      // CRACK: the neck is broken: a hit stop, rays and a flash (flFOver), the head snaps (flFTwist); the body goes limp and falls by flFFall a moment later, the K.O. itself comes at the end of the scene
  const d = dummy, B = flB; B.crackNow = now; d.air = null; d.airH = 0;
  shakeAmp = 7; shakeUntil = now + 450; hitStop(110); spark(d.x - 2, gy - 50, 40, ['#ffffff', '#fff9b0', '#ffe14a'], true, B.flip ? 1 : -1); snd('concboom'); snd('land', 2);
}
const FL_F_CUT = 0.34;      // (the neck: the enemy's picture is cut 34 % from the top: the head above, the body below)
function flFTwist(te) {      // the enemy's head: how wide it shows (1 = as it was, below 0 = turned right round), how far it is tilted (radians) and pushed to the side (px): it turns slowly in the grip, trembling, and SNAPS round at the CRACK
  if (te < 2850) return null;
  if (te < FL_F_CRACK) { const u = flSm(te, 2850, 3300); return { sx: 1 - 0.5 * u, tilt: 0.14 * u * Math.sin(te / 60), off: 0 }; }
  const k = flSm(te, FL_F_CRACK, FL_F_CRACK + 60);
  return { sx: 0.5 - 1.1 * k, tilt: 0.5 * k, off: 2 * k };
}
function flFFall(te) {      // the body after the CRACK: it hangs, then falls backwards about his feet (an accelerating fall to nearly flat) with the head dropping more
  const u = Math.max(0, Math.min(1, (te - 3450) / 900)); return { ang: -1.45 * u * u, droop: 0.4 * u };
}
function flFSplit(orig, c, img, a) {      // one picture of the enemy drawn in two pieces: the body (turned about his feet as he falls) and the head (turned about his neck): used for every big picture drawn while the enemy is drawn
  let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw = sw, dh = sh;
  if (a.length === 2) { dx = a[0]; dy = a[1]; } else if (a.length === 4) { dx = a[0]; dy = a[1]; dw = a[2]; dh = a[3]; } else { [sx, sy, sw, sh, dx, dy, dw, dh] = a; }
  const te = flB.te || 0, tw = flFTwist(te), fl = flFFall(te); if (!tw) return orig.call(c, img, ...a);
  flB.splits = (flB.splits || 0) + 1;
  const cut = Math.round(sh * FL_F_CUT), cd = dh * cut / sh, px = dx + dw / 2, py = dy + dh;
  c.save(); c.translate(px, py); c.rotate(fl.ang); c.translate(-px, -py);
  orig.call(c, img, sx, sy + cut, sw, sh - cut, dx, dy + cd, dw, dh - cd);
  c.translate(px, dy + cd); c.rotate(tw.tilt + fl.droop); c.scale(tw.sx, 1); c.translate(-px + tw.off, -(dy + cd));
  orig.call(c, img, sx, sy, sw, cut, dx, dy, dw, cd);
  c.restore();
}
function flFoes(now, dt) {      // customScene: draws the enemy (drawFoes): in the fatality's twist and fall every big picture he is drawn with goes through flFSplit
  const B = flB; if (!(flFOn() && (B.te || 0) >= 2850)) { drawFoes(now, dt); return; }
  const orig = ctx.drawImage;      // (the game's own drawImage, which skips a missing picture: it is put back afterwards)
  ctx.drawImage = function (img, ...a) { const n = a.length; if (img && img !== EMPTY && (n === 2 || n === 4 || n === 8) && img.width >= 16 && img.height >= 40 && (n === 2 ? img.width : n === 4 ? a[2] : a[6]) <= 128) return flFSplit(orig, this, img, a); return orig.call(this, img, ...a); };
  try { drawFoes(now, dt); } finally { ctx.drawImage = orig; }
}
function flFeo(e) {      // where the enemy is (px from where he stood): pulled in by the grab, lunges with his punch, turns and lunges with his kick, is kicked forward
  return -5 * flSm(e, 650, 720) - 8 * flSm(e, 1180, 1250) + 8 * flSm(e, 1250, 1400) + 10 * flSm(e, 1520, 1600) - 10 * flSm(e, 1600, 1720) + 8 * flSm(e, 1750, 1830);
}
function flFrel(e, r0) {      // where Flash is, px from the enemy (minus = in front of him, plus = behind him) and whether he is blitzing: from the keys
  let cur = r0; for (const [t, s, ms] of FL_F_K) { const to = s * 26; if (e < t - ms) return { r: cur, run: false }; if (e < t) { const u = (e - (t - ms)) / ms; return { r: cur + (to - cur) * u * u, run: true, left: to < cur }; } cur = to; }
  return { r: cur, run: false };
}
function flFPose(e, rl, g, P) {      // his picture: the charge, the blitz, the grab, the punches, the kick, the grip on the head and the twist
  if (e < FL_F_CH) return g.frames[Math.floor(e / 83) % g.frames.length];
  if (rl.run) return P.run[Math.floor(e / 40) % 4];
  if (e >= 1655 && e < 1855) return g.atk[2][Math.min(g.atk[2].length - 1, Math.floor((e - 1655) / 33))];
  for (let i = FL_F_H.length - 1; i >= 0; i--) { const h = FL_F_H[i], t = e - h[0]; if (h[2] !== 'k' && t >= 0 && t < 140) return P.punch[Math.min(P.punch.length - 1, Math.floor(t / 25))]; }
  if (e >= 3900) return g.frames[Math.floor(e / 83) % g.frames.length];
  if (e >= FL_F_CRACK) return g.atk[0][3];
  if (e >= 2850) return g.atk[0][Math.floor(e / 70) % 2 ? 2 : 3];
  if (e >= 650 && e < 1240) return g.bl[1];
  return g.frames[Math.floor(e / 83) % g.frames.length];
}
function flFatStep(g, P, e0, d, now, dt) {      // the cutscene (see the header of this file): returns a wide picture with Flash drawn in it where he really is, so the game draws him with its shake; null = over
  const B = flB, H = FL_F_H; B.te += dt * flFRate(B.te); const e = B.te; popups.length = 0;      // (no damage numbers: it is a film)
  if (B.ex0 === undefined) { B.ex0 = d.x; B.r0 = wx - d.x; }
  let ex = d.x;
  if (!B.dead) {      // the enemy: held, moved by the script, hit by every blow
    ex = B.ex0 + flFeo(e);
    for (let i = 0; i < H.length; i++) if (!B.hit[i] && e >= H[i][0]) { B.hit[i] = true; d.x = ex; flFHit(now, H[i]); }
    if (d.ko >= 0) { wx = B.fx; flFatClean(); flB = null; return null; }
    const jit = e >= 1900 && e < 2750 ? (Math.floor(e / 50) % 2 ? 1 : -1) : e >= 2850 && e < 3250 ? (Math.floor(e / 40) % 2 ? 1 : -1) : 0;
    d.x = ex + jit; d.vx = 0; d.stunUntil = Math.max(d.stunUntil || 0, now + 200); d.flFrozen = true; d.air = null; d.airH = 0;      // (bleeding must not kill him before the snap: he is kept above a floor, more than a tick of blood)
    if (d.hp < flFloor(d)) d.hp = flFloor(d);
    if (e >= 2800 && !B.s1) { B.s1 = true; snd('slowin'); }
    if (e >= 2860 && e < FL_F_CRACK && now - (B.hb || 0) > 420) { B.hb = now; snd('land', 0.7); }      // (a heartbeat while he twists)
    if (e >= FL_F_CRACK) { flFKill(now); B.dead = true; }
  } else {      // the enemy hangs limp, then falls and lies where he fell (flFFall draws it): the K.O. comes at the end
    d.vx = 0; d.stunUntil = now + 500; d.flFrozen = true;
    if (e >= 3600 && !B.s2) { B.s2 = true; snd('slowout'); }
    if (e >= FL_F_TITLE && !B.titleNow) { B.titleNow = now; snd('finisher'); }
  }
  B.ex = d.x;
  const rl = flFrel(e, B.r0), fx = B.dead ? B.fx : ex + rl.r, face = e < 1400 ? -1 : e < 1900 ? 1 : e < 3100 ? -1 : 1;
  B.flip = rl.run ? rl.left : rl.r > 0; const pic = flFPose(e, rl, g, P);
  if (rl.run && !B.run0 && B.pic) { B.gh.push({ x: B.fx, pic: B.pic, flip: B.flip, t: now }); snd('dash', 1); } B.run0 = rl.run;
  B.fx = fx; B.pic = pic; B.blitz = rl.run;
  wx += ((ex + 12 * face) - wx) * Math.min(1, dt / 100);      // (the camera: a little left of the enemy, or a little right when he turns to look behind him: so he faces left, or right)
  if (e >= FL_F_END) { wx = B.fx; d.flFrozen = false; flFatClean(); const left = Math.max(0, d.hp); hits.n++; hits.dmg = Math.round(hits.dmg + left); d.hp = 0; blackUntil = now + 300; flB = null; koDummy(now); d.koAt = now - 20000; return null; }      // (the screen is black now: the K.O.)
  const cv = document.createElement('canvas'); cv.width = 2 * VW; cv.height = 64; cv.ox = VW - 32; const c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false;
  c2.translate(VW + Math.round(fx - wx), 0); if (B.flip) c2.scale(-1, 1); c2.drawImage(pic, -32, 0);
  return cv;
}
function flFArc(x, y, dir, u, h) {      // the enemy's swing (u 0 - 1): a white crescent of pixels flying out in front of his fist or foot
  ctx.fillStyle = '#ffffff'; const r = 8 + u * 18;
  for (let i = 0; i < 16; i++) { const a = (i / 15 - 0.5) * 2.2 * (0.6 + u * 0.6); ctx.globalAlpha = (1 - u * 0.7) * (0.3 + 0.7 * i / 16); ctx.fillRect(Math.round(x + dir * Math.cos(a) * r), Math.round(y + Math.sin(a) * r * h), 2, 1); }
  ctx.globalAlpha = 1;
}
function flFBack(now, cx) {      // behind him (flTrail): his own shadow where he really is, copies of him behind him while he blitzes, the picture he left behind when he vanished, and the enemy's swings
  const B = flB; if (!(flFOn() && B.pic)) return;
  const x = cx + Math.round(B.fx - wx), y = gy - 61, e = B.te || 0, a0 = ctx.globalAlpha;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x - 9, gy + 3, 18, 2); ctx.fillRect(x - 6, gy + 2, 12, 1); ctx.fillRect(x - 6, gy + 5, 12, 1);
  B.gh = B.gh.filter(o => now - o.t < 260);
  for (const o of B.gh) { ctx.globalAlpha = 0.5 * (1 - (now - o.t) / 260); ctx.save(); ctx.translate(cx + Math.round(o.x - wx), 0); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(o.pic, -32, y); ctx.restore(); }
  if (B.blitz) for (let k = 3; k >= 1; k--) { ctx.globalAlpha = 0.16 * (4 - k); ctx.save(); ctx.translate(x + (B.flip ? 1 : -1) * k * 9, 0); if (B.flip) ctx.scale(-1, 1); ctx.drawImage(B.pic, -32, y); ctx.restore(); }
  ctx.globalAlpha = a0;
  const ex = cx + Math.round(B.ex - wx);
  if (e >= 1180 && e < 1300) flFArc(ex - 8, gy - 42, -1, (e - 1180) / 120, 0.6);
  if (e >= 1520 && e < 1700) flFArc(ex + 8, gy - 16, 1, (e - 1520) / 180, 1);
}
function flFOver(now, cx) {      // the end of the frame, in screen pixels (the zoom and the shake taken off): after the CRACK the colours go, a dark vignette that gets darker towards the neck snap with a red heartbeat, yellow speed lines while he charges and blitzes, the white flash and the rays of the CRACK, the cinema bars, the word FATALITY and the fade to black
  const B = flB; if (!flFOn()) return; const e = B.te || 0, r = now - B.t0, a0 = ctx.globalAlpha;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (B.dead) flMGray();
  const dk = 0.5 + 0.3 * flSm(e, 2850, 3350), gr = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VW * 0.65); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + (dk * Math.min(1, r / 300)).toFixed(2) + ')'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  if (e >= 2860 && e < FL_F_CRACK) { const pu = Math.pow(Math.max(0, Math.sin(now / 130)), 4) * 0.35 * flSm(e, 2860, 3200), g2 = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.25, VW / 2, VH / 2, VW * 0.6); g2.addColorStop(0, 'rgba(120,0,10,0)'); g2.addColorStop(1, 'rgba(120,0,10,' + pu.toFixed(2) + ')'); ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH); }
  if (B.blitz || e < FL_F_CH) { ctx.globalAlpha = 0.75; for (let i = 0; i < 16; i++) { const h = Math.imul(i * 7919 + ((now / 50) | 0) * 104729, 2246822519) >>> 0, y = h % VH, len = 40 + (h >> 8) % 120, x0 = (h >> 16) % VW; ctx.fillStyle = i % 3 ? '#ffe14a' : '#fff9b0'; ctx.fillRect(B.flip ? x0 : VW - x0 - len, y, len, 1); } ctx.globalAlpha = 1; }
  if (B.crackNow) {
    const u = (now - B.crackNow) / 500, [hx, hy] = flZmap(cx + Math.round(B.ex - wx), gy - 52);
    if (u < 1) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 1 - u; for (let i = 0; i < 14; i++) { const h = Math.imul(i * 40503 + 7, 2654435761) >>> 0, an = i * Math.PI / 7 + (h % 100) / 400, len = 12 + u * (40 + h % 30); for (let s = 5; s < len; s += 2) ctx.fillRect(Math.round(hx + Math.cos(an) * s + ((s >> 2) % 2)), Math.round(hy + Math.sin(an) * s), 1, 1); } ctx.globalAlpha = 1; }
    if (u < 0.6) { ctx.globalAlpha = Math.pow(1 - u / 0.6, 2) * 0.95; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  }
  const bh = Math.round(VH * 0.14 * flSm(r, 0, 450)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh);      // (the cinema bars)
  if (B.titleNow) { const k = (now - B.titleNow) / 1000; ctx.fillStyle = 'rgba(0,0,0,' + (0.55 * Math.min(1, k / 0.3)).toFixed(2) + ')'; ctx.fillRect(0, bh, VW, VH - 2 * bh); fatTitle(k, 1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); }
  if (e > FL_F_END - 320) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (e - (FL_F_END - 320)) / 300).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.restore(); ctx.globalAlpha = a0;
}
function flPost(now, cx) {      // the end of the frame (a patch of customScene): the grey of the mode, then what keeps its colour, then the vignettes and lines of the ultimate and the fatality
  if (flMOn()) flMGrayAll(now, cx); flUOver(now, cx); flFOver(now, cx);
}
// ---- v1.294 THE LAST RESORT MODE
const FL_M_T = 10000, FL_M_HP = 0.1;
let flM = null;      // (the mode: { vs, t0, until, last, frz: { pin, until } = the enemy is frozen, later: when to freeze him in the air after the back blitz })
const flMOn = () => !!flM && flM.vs === vs;
const flMAvail = () => flMe() && !!vs && vs.ph === 'fight' && !vs.flmUsed && !flMOn() && !!dummy && dummy.ko < 0 && (vs.hp <= PHP * FL_M_HP || (!!vs.practice && TR.php === 0));
function flMTry(now, ctl) {      // customScene: the MODE button was pressed
  if (!flMe() || !ctl || flMOn()) return;
  if (!flMAvail()) { say(vs.flmUsed ? 'USED UP' : 'HP TOO HIGH', wx, '#9a9aa8', 8, now); return; }
  flM = { vs, t0: now, until: now + FL_M_T, last: now, frz: null, later: null }; vs.flmUsed = true; CU_GAME[8].st.dm = 50; say('LAST RESORT!', wx + 14, '#ffffff', 10, now); snd('dash', 0); flash(now, 200, 0.35); shakeUntil = now + 200; shakeAmp = 2;
}
function flMEnd(now) { flM = null; if (CU_GAME[8]) CU_GAME[8].st.dm = 100; if (dummy) dummy.flFrozen = false; }
function flFrzStep(now, dt) {      // every frame of the mode: the enemy is frozen while flM.frz says so (he stands still, his air time and his reaction stand still too, no AI, and nothing blocks: dBlocks); the back blitz freezes him in the air 0.6 s after its punch
  const d = dummy, L = flM && flM.later; if (L && now >= L.at && d && d.ko < 0) { flM.frz = { pin: d.x, until: now + L.ms }; flM.later = null; }
  if (flCineOn()) return; const f = flM && flM.frz; if (!d) return; if (!f || now >= f.until || d.ko >= 0) { if (f) flM.frz = null; d.flFrozen = false; return; }
  d.flFrozen = true; d.stunUntil = Math.max(d.stunUntil || 0, now + 200); d.vx = 0; d.x = f.pin; if (d.air) d.air.at += dt; if (d.rxAt) d.rxAt += dt;
}
function flMStep(now) {      // every frame (flTrail): the timer, the freeze, no cooldowns, the grey page of the pad, the MODE button
  if (flFCine && !flFOn()) flFatClean();
  if (flM && (flM.vs !== vs || vs.ph !== 'fight' || now >= flM.until)) flMEnd(now);
  const on = flMOn(); document.body.classList.toggle('flm', on); if (!on && CU_GAME[8].st.dm !== 100) CU_GAME[8].st.dm = 100;
  if (on) { const dt = now - flM.last; flM.last = now; for (const k in mvc.p) delete mvc.p[k]; domReadyAt = 0; flFrzStep(now, dt); } else if (dummy && dummy.flFrozen && !flCineOn()) dummy.flFrozen = false;
  setDomUI(now);
  { const dl = $('doml'); if (dl && dl.innerHTML !== 'ULTI<br>MATE') dl.innerHTML = 'ULTI<br>MATE'; }
  const b = $('ce'), l = $('cel'); if (b && l) { const av = flMAvail(), t = on ? 'LIMIT<br>' + Math.ceil((flM.until - now) / 1000) : 'LAST<br>RESORT'; if (l.innerHTML !== t) l.innerHTML = t; const op = av || on ? '' : '0.35'; if (b.style.opacity !== op) b.style.opacity = op; }
}
function flMGray() {      // the very end of the frame: everything drawn so far goes grey (blend mode 'saturation' with a grey: the light of every pixel stays, the colour goes), like a 1950s TV; flMOver then draws what keeps its colour
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, VW, VH); ctx.restore();
}
function flMRelease(now, dmg, o, n) {      // the time stop ends: everything the move did lands on the enemy at once, one big hit (the damage given is the real one: the mode's 50 % is taken back out first); n = how many punches it counts as
  const d = dummy; if (!d || d.ko >= 0) return false; d.flFrozen = true; if (flM) flM.frz = null;
  const hit = cuHit(dmg * 100 / cuS.dm, now, o, undefined, 1e9, -1e9); d.flFrozen = false;
  if (hit) { if (n > 1) hits.n += n - 1; hitStop(60); shakeAmp = 4; shakeUntil = now + 260; flash(now, 150, 0.35); spark(d.x - 4, gy - 34, 26, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); }
  return hit;
}
function flMBarStep(g, P, e, d, now, dt) {      // the BARRAGE: 1000 punches in 1 s, 15 HP in all. If the enemy is farther than 44 px he first blinks in (up to 250 ms); the enemy is frozen for the whole of it, then it all lands at once. In the air he hangs where he is
  const B = flB; if (B.ra === undefined) { B.ra = d.x - wx > 44 ? Math.min(250, (d.x - wx) * 1.6) : 0; B.xa = wx; }
  if (B.air && cuJumpAt >= 0) cuJumpAt += dt;
  if (e < B.ra) { wx = B.xa + (Math.max(B.xa, d.x - 30) - B.xa) * Math.pow(e / B.ra, 1.4); return B.air ? P.flurry[0] : P.run[Math.floor(e / 40) % 4]; }
  if (B.t1 === undefined) { B.t1 = e; if (flM) flM.frz = { pin: d.x, until: 1e18 }; }
  const r = e - B.t1; if (r < 1000) { if (Math.random() < 0.7) spark(d.x - 6 + Math.random() * 8, gy - 20 - Math.random() * 30, 2, ['#fff9b0', '#ffffff'], false, 1); if (r % 3 < 1) { shakeAmp = 1; shakeUntil = now + 60; } const k = Math.floor(r / 25); return B.air ? P.flurry[k % 4] : g.atk[3][k % g.atk[3].length]; }
  flMRelease(now, 15, { knock: 40, launch: 14, sy: 36 }, 1000); flB = null; return null;
}
function flMTorStep(g, P, e, d, now, dt) {      // the TORNADO: he blinks next to the enemy, the enemy is thrown up and frozen at once (0.1 s: about 18 px), 1 s of him spinning round the enemy (the wind: flMOver), then the 20 HP and the knock-back land at once
  const B = flB; if (!B.fz) { B.fz = true; B.pin = d.x; wx = d.x - 40; d.air = airMake(now, 0, 200, AIR_G, 'up'); B.frAt = now + 100; }
  if (!B.fr && now >= B.frAt) { B.fr = true; if (flM) flM.frz = { pin: B.pin, until: 1e18 }; }
  if (e >= 1000) { flMRelease(now, 20, { knock: 60, sy: 36 }, 1); flB = null; return null; }
  return EMPTY;      // (the picture is drawn by flMOver: three copies of him run round the enemy)
}
function flMFwdStep(g, P, e, d, now, dt) {      // the BACK BLITZ: 0 - 200 ms he steps back 36 px, 200 - 450 he blitzes forward, 450 - 550 the punch in the face (6 HP, the enemy is thrown back and up for 0.6 s), and 0.6 s after the punch the enemy is frozen in the air for 1.5 s
  const B = flB, E1 = 200, E2 = 450, E3 = 550;
  if (e < E1) { const u = e / E1; wx = B.x0 - 36 * u * u * (3 - 2 * u); return g.walk[((Math.floor(e / 25) * -1) % g.walk.length + g.walk.length) % g.walk.length]; }
  if (B.xb === undefined) B.xb = wx;
  if (e < E2) { const u = (e - E1) / (E2 - E1); wx = B.xb + (Math.max(B.xb, d.x - FL_BZG) - B.xb) * Math.pow(u, 1.5); return P.run[Math.floor(e / 40) % 4]; }
  if (e < E3) { wx = Math.max(B.xb, d.x - FL_BZG); const k = Math.min(P.punch.length - 1, Math.floor((e - E2) / 25)); if (!B.hit && k >= 1) { B.hit = true; if (flMRelease(now, 6, { knock: 80, launch: 30, sy: 44 }, 1) && flM) flM.later = { at: now + 600, ms: 1500 }; } return P.punch[k]; }
  flB = null; return null;
}
function flMSlamStep(g, P, e, d, now, dt) {      // the SLAM (in the air, ATTACK): he blinks to the enemy in the air, punches him down (8 HP, he is put on the floor whatever he was doing, frozen or flying), and drops a little (the jump goes on 160 ms further) but is still in the air
  const B = flB; if (cuJumpAt >= 0) cuJumpAt += dt;
  if (e < 90) { wx = B.x0 + (Math.max(B.x0, d.x - 24) - B.x0) * (e / 90); return P.flurry[0]; }
  if (!B.hit) { B.hit = true; if (flM) flM.frz = null; d.air = null; d.airH = 0; d.flFrozen = true; const hit = cuHit(8 * 100 / cuS.dm, now, { knock: 6, sy: 40 }, undefined, 1e9, -1e9); d.flFrozen = false; if (hit) { cuFx([['d', 1]], now, true, []); hitStop(50); shakeAmp = 3; shakeUntil = now + 200; spark(d.x - 4, gy - 20, 16, ['#fff9b0', '#ffe14a', '#ffffff'], true, 1); puff(d.x, 5); } B.t1 = e; }
  if (e < 90 + 160) return P.flurry[1];
  if (cuJumpAt >= 0) cuJumpAt -= 160;      // (lower in the same jump)
  flB = null; return null;
}
function flSlamTry(now, ctl) {      // customScene: ATTACK was pressed in the air in the mode
  if (!ctl || flB || !flMOn() || !dummy || dummy.ko >= 0 || cuJumpAt < 0 || stance !== 'stand' || cuAtkAt >= 0 || cuDash || blkAt >= 0) return;
  flB = { kind: 'mslam', air: true, t0: now, x0: wx, vs, hit: false, last: now, lift: 0 }; say('SLAM!', wx + 14, '#ffd84a', 8, now); snd('dash', 1);
}
function flMStepKind(g, P, e, d, now, dt) { const k = flB.kind; return k === 'mbar' ? flMBarStep(g, P, e, d, now, dt) : k === 'mtor' ? flMTorStep(g, P, e, d, now, dt) : k === 'mfwd' ? flMFwdStep(g, P, e, d, now, dt) : flMSlamStep(g, P, e, d, now, dt); }
function flRodsDraw(now, cx) {
  const a0 = ctx.globalAlpha;
  for (const r of flRods) {
    const u = (now - r.t0) / 260, X = Math.round(cx + (r.x - wx)), L = Math.round(r.len * (1 - 0.3 * u)); ctx.globalAlpha = Math.max(0, 1 - u);
    for (let i = 0; i < L; i++) { const Y = Math.round(r.y + Math.sin((i + r.sd) * 0.9) * 1.2); ctx.fillStyle = i % 5 === 0 ? '#fff9b0' : '#ffe14a'; ctx.fillRect(X - i * (r.d || 1), Y, 1, 1); if (i % 3 === 0) { ctx.fillStyle = '#d9a40e'; ctx.fillRect(X - i * (r.d || 1), Y + 1, 1, 1); } }
  }
  ctx.globalAlpha = a0;
}
function flMOver(now, cx) {      // after the grey: the yellow lightning rods behind him, and the wind of the tornado with the three copies of him running round the enemy
  flRodsDraw(now, cx);
  const B = flB; if (!(B && B.kind === 'mtor' && B.fz && flBzOn())) return;
  const e = now - B.t0, X = cx + Math.round(B.pin - wx), k = Math.min(1, e / 150);
  for (let i = 0; i < 90; i++) { const h = i / 90 * 76, th = e * 0.05 + i * 0.9 + h * 0.03, r = (5 + 0.42 * h) * k; ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fff9b0' : '#ffe14a'; ctx.fillRect(Math.round(X + Math.cos(th) * r), Math.round(gy - 10 - h + Math.sin(th) * r * 0.3), i % 4 === 0 ? 3 : 2, 1); }
}
function flMGhosts(now, cx) {      // before the grey: three copies of him run round the enemy (they go grey too)
  const B = flB; if (!(B && B.kind === 'mtor' && B.fz && flBzOn())) return;
  const e = now - B.t0, X = cx + Math.round(B.pin - wx), P = CU_GAME[8].bz;
  for (let c = 0; c < 3; c++) { const th = e * 0.0188 + c * 2.094, px = X + Math.cos(th) * 30, py = gy - 61 + Math.sin(th) * 6, pic = P.run[(Math.floor(e / 40) + c) % 4]; ctx.save(); ctx.translate(Math.round(px), 0); if (Math.sin(th) > 0) ctx.scale(-1, 1); ctx.globalAlpha = 0.9; ctx.drawImage(pic, -32, Math.round(py), 64, 64); ctx.restore(); }
}
function flMGrayAll(now, cx) { flMGhosts(now, cx); flMGray(); flMOver(now, cx); }
function flBzStep(g, now) {      // customScene (the `sp` of the picture): where he is and which picture, in game time since the press
  if (!flB) return null;
  if (flB.vs !== vs || vs.ph !== 'fight' || !dummy || (dummy.ko >= 0 && !(flB.kind === 'fat' && flB.dead))) { if (flB.kind === 'ult' || flB.kind === 'fat') { wx = flB.fx; if (dummy) dummy.flFrozen = false; } if (flB.kind === 'fat') flFatClean(); flB = null; return null; }
  const e = now - flB.t0, dt = now - flB.last; flB.last = now;
  if (flB.kind === 'ult') return flUltStep(g, g.bz, e, dummy, now, dt);
  if (flB.kind === 'fat') return flFatStep(g, g.bz, e, dummy, now, dt);
  if (flB.kind[0] === 'm') return flMStepKind(g, g.bz, e, dummy, now, dt);
  return flB.kind === 'blitz' ? flBlitzStep(g, g.bz, e, dummy, now) : flB.kind === 'bike' ? flBikeStep(g, g.bz, e, now) : flB.kind === 'slide' ? flSlideStep(g, g.bz, e, dummy, now) : flB.kind === 'airkick' ? flAirKickStep(g, g.bz, e, dummy, now) : flFlurryStep(g, g.bz, e, now, dt);
}
let flRods = [];      // (the lightning rods of the dash: { t0, x (a place of the world), y, len, sd, d })
function flTrail(now, cx) {
  flUBack(now, cx); flFBack(now, cx);      // customScene, behind him: while he dashes two yellow lightning rods are made every frame a little behind him at any height of his body; they stay where they were made, a jagged line of pixels pointing back, and fade out (in the LAST RESORT mode three a frame, always, and they are drawn after the grey: flMOver)
  { const dn = flDirNow(); if (dn) { flDir = dn; flDirAt = now; } }
  flMStep(now);
  const lb = $('lapl'), lk = flBzKind(), lt = FL_BZ_LAB[lk]; if (lb && lb.innerHTML !== lt) lb.innerHTML = lt; { const bl = $('lap'), lgn = lk === 'bike' || lk === 'mbar' || lk === 'mtor'; if (bl && bl.classList.contains('lg') !== lgn) bl.classList.toggle('lg', lgn); }      // (BICYCLE, BARRAGE and TORNADO are 7 letters: a little smaller, see the CSS of body.fl #lap.lg)
  const kd = flBzOn() ? flB.kind : null, sl = kd === 'bike' || (kd === 'blitz' && flB.ts !== undefined), big = kd === 'blitz' && !sl, n = big ? 4 : kd === 'flurry' || kd === 'slide' || kd === 'airkick' ? 3 : sl ? 3 : cuDash ? 2 : flMOn() ? 3 : 0, yr = kd === 'slide' ? 18 : kd === 'airkick' ? 34 : big ? 56 : 50;      // (the rods: four a frame in the BLITZ's run, three round the flurry and in a slide, two in the dash; sliding or flying back they trail on the other side)
  const ult = kd === 'ult' || kd === 'fat', px = ult ? flB.fx : wx, ph = ult ? flB.fh || 0 : gojoLift || 0, sl2 = sl || (ult && !!flB.flip);
  if (flMe() && (n || ult)) for (let k = 0, nn = ult ? 4 : n; k < nn; k++) flRods.push({ t0: now, x: px - (sl2 ? -1 : 1) * (2 + Math.random() * (big ? 8 : 12)), y: gy - ph - 3 - Math.random() * (ult ? 50 : yr), len: (big ? 22 : 14) + Math.random() * (big ? 40 : 24), sd: (Math.random() * 100) | 0, d: sl2 ? -1 : 1 });
  flRods = flRods.filter(r => now >= r.t0 && now - r.t0 < 260); if (!flRods.length || flMOn()) return;
  flRodsDraw(now, cx);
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

// ================================================================ v1.294 FLASH AS THE ENEMY (Training). The user: "also add enemy AI, now make the game no questions". The brain is the shared one of the custom enemies (tools/cuen.js, cuFoe): he walks up to arm's length (2.4 x faster than the others), throws the chain of his M1 (RIGHT HOOK, LEFT HOOK, KICK), now and then the UPPERCUT, and reads your blows like the others (stun, hurt, dodge, block and your swing: updateFighterVs); his hurt, block, dodge and K.O. pictures are the ones you see when you play him. His numbers (5, 5, 5, 9) are higher than his own because a punch of his is one of three. Two special moves of his own (the build patches hook flenTry, flenAct and flenLook into cuenSpecialTry, cuenSpecialAct and cuenActLook): the BLITZ, a hit and run (0.4 s run at you, the punch in your face for 14, through you, and a slide back to where he started; grade 2 and up, every 4.5 s) and the SLIDE KICK (a low slide that sweeps you off your feet for 8; every 3.5 s). He walks through you while he blitzes (physCollide skips him).
let flenOk = false;
function flenReg() {      // the numbers of his blows (the tables gojoHit reads), made the first time he is the enemy
  if (flenOk) return true; const g = CU_GAME[8]; if (!g || !g.ev || !g.ev.length) return false;
  KICKS.cu8 = []; const D = [5, 5, 5, 0, 9];
  g.ev.forEach((ev, k) => ev.forEach(e => { if (e.k !== 'i' || e.d === undefined || e.cb) return; const o = cuenMods(e); e.gk = cuenK++; cuenNum(e.gk, D[k], o.knock ? o.knock * 6 : Math.min(120, 9 + D[k] * 2), { nb: !!o.gb, heavy: !!o.launch }); if (k === 2) KICKS.cu8.push(e.gk); }));
  CUEN[8] = { chain: [0, 1, 2], far: [], farCd: 0, up: 4 };
  CUEN_X.flblitz = cuenK++; cuenNum(CUEN_X.flblitz, 14, 90, { heavy: true }); CUEN_X.flslide = cuenK++; cuenNum(CUEN_X.flslide, 8, 70, { heavy: true }); KICKS.cu8.push(CUEN_X.flslide);
  flenOk = true; return true;
}
function flenTry(now, ag, G) {      // his special moves (cuenSpecialTry asks every 0.35 - 0.8 s): the BLITZ from 60 - 320 px (grade 2 and up), the SLIDE KICK from 50 - 160 px
  const d = dummy, r = Math.random(); d.sp = d.sp || {};
  if (vs.gi >= 1 && ag >= 60 && ag <= 320 && now >= (d.sp.blitz || 0) && r < 0.35) { d.sp.blitz = now + 4500; cuenStart(0, now, 'flblitz'); return true; }
  if (ag >= 50 && ag <= 160 && now >= (d.sp.slide || 0) && r < 0.3) { d.sp.slide = now + 3500; cuenStart(0, now, 'flslide'); return true; }
  return false;
}
function flenAct(now, dt, gap, ag, toward, G, g, a, t) {      // what he does, every frame of the move (the enemy is on your right: his x is bigger than yours)
  const d = dummy; if (a.x0 === undefined) { a.x0 = d.x; snd('dash', 0); puff(d.x, 4); }
  if (vs.ph !== 'fight') { cuenEnd(now); return; }
  if (a.type === 'flblitz') {
    const tx = Math.min(a.x0, wx + FL_BZG);
    if (t < 400) { const u = t / 400; d.x = a.x0 + (tx - a.x0) * Math.pow(u, 1.8); }
    else if (t < 500) { d.x = Math.min(a.x0, wx + FL_BZG); if (!a.hit && t >= 425) { a.hit = true; if (ag <= 60 && gap > -4) gojoHit(CUEN_X.flblitz, now); } }
    else if (t < 600) { if (a.xf === undefined) { a.xf = d.x; snd('dash', 1); } const u = (t - 500) / 100; d.x = a.xf + (wx - 28 - a.xf) * (1 - (1 - u) * (1 - u)); }
    else { if (a.xs === undefined) { a.xs = d.x; a.ts = Math.max(250, Math.min(450, Math.abs(a.xs - a.x0) / FL_SL_V * 1000)); } const u = Math.min(1, (t - 600) / a.ts); d.x = a.xs + (a.x0 - a.xs) * (1 - (1 - u) * (1 - u)); if (u >= 1) { d.x = a.x0; cuenEnd(now); } }
  } else {
    if (t < 70) { /* (the drop) */ }
    else if (t < 370) { if (a.xs === undefined) a.xs = d.x; const u = (t - 70) / 300, xe = Math.max(wx + 30, a.xs - 150); d.x = a.xs + (Math.min(a.xs, xe) - a.xs) * (1 - Math.pow(1 - u, 2.2)); if (!a.hit && d.x - wx <= 34) { a.hit = true; a.hitAt = now; if (gap > -4) gojoHit(CUEN_X.flslide, now); } }
    else if (t >= 610) cuenEnd(now);
  }
}
function flenLook(a, t, g, now) {      // the picture of his move by the time (his own pictures, the same ones as when you play him)
  const P = g.bz;
  if (a.type === 'flblitz') {
    if (t < 400) return { src: P.run[Math.floor(t / 40) % 4] };
    if (t < 500) return { src: P.punch[Math.min(3, Math.floor((t - 400) / 25))] };
    if (t < 600) { const u = (t - 500) / 100; return { src: u < 0.55 ? P.pass[Math.min(1, Math.floor(u / 0.275))] : P.land[Math.min(2, Math.floor((u - 0.55) / 0.15))] }; }
    return { src: P.slide[Math.min(2, Math.floor((t - 600) * 3 / (a.ts || 300)))] };
  }
  if (t < 70) return { src: P.sk[t < 35 ? 0 : 1] };
  if (t < 370) return { src: a.hit && now - a.hitAt < 90 ? P.sk[3] : t < 220 ? P.sk[2] : P.sk[4] };
  return { src: P.sk[5 + Math.min(2, Math.floor((t - 370) / 80))] };
}
