// ================================================================ v1.271 GAMBIT, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/gambit_sheet.png (drawn by tools/gambit_game.py from the approved art, tools/gambit_v8.py, and the poses of tools/gambit_rig.py), in as GB_PNG)
// v1.271 The user: "Looks good now add him to the game but only in idle animation you cannot move him at all for now". He is the fighter slot cu7 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there". The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// v1.272 The user: "Add a walking animation and jumping animation for gambit and when he jumps make it so a purple aura appears beneath his feet"; asked, he chose: he walks forward and backward (the backward walk is the same pictures played backward), he can steer in the air, and the aura is a BURST ONLY (a purple ring comes out of the floor when he leaves it and again when he lands). So now he has WALK (10 pictures) and JUMP (12 pictures, spread over the whole jump: up, the tuck at the top, down, the knees bending on the landing); the stick is back (left / right walks, up jumps) but every button stays hidden (he has no moves yet), see the CSS of body.gb, toggled in tick; he still has no crouch, block, dash, hurt or K.O. pictures and no blows.
// v1.273 The user: "Add a crouch and add a crouch to jump and a jump to crouch animation no questions asked". So now he has a CROUCH (the stick pushed down, or S / C: 5 pictures down and the same backward to stand up, then a CROUCH IDLE loop of 12; he cannot walk crouched: cw 0), a CROUCH JUMP (from a crouch the stick up springs him up: 5 SPRING pictures over the first 0.25 s of the jump, see YJ_T) and a JUMP TO CROUCH (he lands with the stick held down, or S / C pressed in the air: 5 landing pictures over 0.25 s that end in the crouch, see gbLcAt and the landing in customScene). Still no block, dash, hurt, K.O. or blows.
// v1.274 The user, about his M1 (the plain ATTACK button; I had suggested a three-punch combo of a right hook, a left jab and a backfist, drawn from his bio: a street fighter with quick savate-style hands): "Then add these punches as the combos". So the ATTACK button is back for him (it shows the name of the next punch: RIGHT HOOK, LEFT JAB, BACKFIST; press it again within 0.7 s of a punch to go on), 6 pictures each (the near arm hooks, the far arm jabs, the near arm snaps a backfist); the blow lands on its 4th picture for 8, 8 and 12 damage (the last one nudges the enemy back, a hit stop and a shake on each). He still has no block, dash, hurt or K.O. pictures. Every other button stays hidden.
// v1.275 The user: "Remove the cards from his hands for now". So there is no card in any picture any more (no card, no pink glow, no sparkles around his hand): the pictures are drawn again without it (tools/gambit_rig.py CARD = False); the game code did not change. Put it back with CARD = True in gambit_game.py.
// v1.299 The user: "Add a block anim where gambit gets in a fighting pose and whatever comes his way then he tries to dodge but if a hit is over 15 damage per attack so if its higher than 15 damage per attack then only a 50% chance of dodging and 30 HP to 20HP per attack its 25% chance to dodge and above that its 0%, add a hurt animations for him and his dash'll be him jumping forward, and add a KO animation for him". No question round. BLOCK (the button is back; 6 pictures: the fists come up to the face and the knees bend, the last picture holds) is a DODGE: while the guard is held, every blow of the enemy that reaches him from the front (gojoHit, a patch of the game: gbRoll) rolls its damage (what it would take off him, gbDodgeP): up to 15 he always dodges, 16 - 19: 50 %, 20 - 30: 25 %, above 30: 0 %. A dodge is a short backward hop (the jump pictures, 34 px back, 18 px high, 0.38 s, nothing touches him, the purple aura bursts and copies of him are left behind: gbDStep, gbGh); a dodge that fails takes the blow right through the guard (no block). HURT: three sets of pictures (A: the head snaps back, 5; B: doubled over, 6; F: a fall, a lie and getting up, 11) for the ten reactions as for Flash (hus), KO: 7 pictures (back, over, flat). DASH = a LEAP forward on the jump pictures (the stick back leaps back), 16 px high (gbDashLift, a patch of the lift). The new pictures are 83 - 117 of the strip.
// v1.300 The user: "Make 10 different dodge animations and remove from any character a text from about that says what happened". No question round. TEN DODGES (GB_DK), one at random each time, never the same twice in a row: HOP BACK (the jump pictures), BACKFLIP and FRONT FLIP (the tucked jump picture turned all the way round while he hops: gbTurn), DUCK (the crouch pictures down, the crouch idle, up), LIMBO LEAN (his idle picture bent back about his feet), LEAP OVER (the dash pictures, forward, not into the enemy), SKID BACK (the walk pictures backwards, fast, leaning back), PIROUETTE (turned about his own height: gbSpin), BLINK (he fades out, is 46 px back and fades in, a purple burst at both places) and BACK ROLL (the crouch picture turned twice... once, low on the floor). All are made from his existing pictures at run time (no new art); nothing touches him in any of them. The words "DODGE!" and "NO DODGE" are not said any more, and the game's say() now drops the words that tell what happened to a blow (MISS, MISSED, WHIFF, BLOCKED, DODGE!, NO DODGE, PARRY!, GUARD BREAK, IMMUNE) for every fighter (a build patch).
// v1.301 The user: "now add to his special that he will punch the enemy in the face and then rips his clothes just a tiny piece and then he explodes it on the enemy face, if he walks backwards then gambit will kick the enemy's face and then uppercut them, and if he walks forward then he'll charge forward and then he will punch and kick the enemy as he powers his hand up with purple energy and then punches hard". No question round. The BLUE button (the special) is back for him, like Flash's: the move depends on the stick (flBzDir): RIP BLAST (neutral: he steps in, a jab to the face 8, tears a scrap off the hem of his coat, holds it up glowing, presses it on the face and it EXPLODES 14), KICK + UPPERCUT (walking back: a high kick to the face 8, then an uppercut that throws the enemy up 12), CHARGE (walking forward: he runs in with purple copies behind him, a punch 7, a kick 7, then his hand is charged with purple energy for half a second and a hard punch 20 that throws him back and up). Each is a script (gbS, gbSStep: the picture and where he stands, like Flash's moves): nothing touches him, the buttons are dead, the enemy is held between the blows (pinned + stunned) and cannot block them; they have cooldowns (3 s, 3 s, 4.5 s: MV_CD keys gbrip, gbkick, gbcharge). The effects (the scrap, the glow of the hand, the explosions) are drawn in front of the sprites by gbFront. 17 new pictures (118 - 134 of the strip): the KICK (6), the UPPERCUT (6) and the RIP (5).
// v1.302 The user (asked, he answered): "Add a new mode called "Cards" which then when used will replace a joystick with all the other moves including block and dash but the mode will still appear, so what the joystick does is control the user's hand which if i put down then I put my hands down but also under the health bar a 10 cards which are poker cards that have a purple aura so how the joystick works is it controls gambit's arm the back layer arm so if i point down for 2 seconds then I will charge up my cards and when I lift the hand out of behind the character then the user will grab 3 cards and if he winds up then he can throw one or if the user clicks on the cards under the health bar then they get a red outline making the cards i chose appear and when i throw or pull the joystick back and then i will swerve it forward then I will throw the cards". CARDS MODE (the MODE button, a free switch): the right-hand buttons (ATTACK, BLOCK, DASH, BLUE ...) are replaced by a second joystick (#ajoy) that moves his far arm, the left stick still walks, jumps and crouches (keys on a desktop: I up, K down, J back, L forward). The pictures are the ones WITHOUT the far arm (65 more pictures, 135 - 199 of the strip, swapped in for the mode) and the arm is drawn by code behind his body wherever the stick puts it (gbArmDraw; where his shoulder is comes from the picture: GB_SH). Stick DOWN (or let go) = the hand rests behind the coat; held there for 2 s it CHARGES: all 10 cards under the health bar are filled and become charged (purple, 10 damage instead of 6). Lifting the hand out of the rest zone with an empty hand GRABS 3 cards (the ones tapped red under the health bar first, else at random). With cards in the hand: pull the stick BACK (wind-up) and swerve it FORWARD within 0.7 s = one card is thrown, its height by the way the stick points as it comes forward; 0.4 s between throws. A card hits for 6 (10 charged), a small purple pop; the enemy can block it. The 10 cards are drawn by gbHud under the health bar (a tap on one with a card in it gives it a red outline: up to 3).
// v1.303 The user (asked, he answered): "Make the cards aim for the user and also give the user control over the cards so if he threw a card then he moves his hand let's say back then he controls the card and can move it where he wants but the speed never changes, also the card can hit the user, add also if i am in the air and I throw a card then I can grab it to fly around a bit". He chose: the card leaves the hand AIMED AT THE ENEMY; then the arm stick STEERS the LAST card (it turns toward the way the stick points, 8 rad/s, always 300 px/s, 3 s of flight; it starts to obey when the stick has come back to the middle or moved on from where the throw left it; no new card can be thrown while one is steered); a card that reaches him after 0.3 s HURTS HIM like it hurts the enemy (6, 10 charged); a card thrown IN THE AIR that touches him (or any card that touches him while he is in the air) is CAUGHT: he rides it (kind 'gbride' of the scripts: nothing touches him, he is on the card at its speed, steered by the arm stick, 3 s, up to 36 px high), and when the ride ends or the card touches the floor he FALLS (kind 'gbfall'). A ground card that reaches him hurts him.
// v1.313 The user: "Now add a dash which makes gambit smash the rod to the ground and then jump forward, pulling the rod out and slaming it down stunning the enemy for a moment, add his M1 to be like this: first M1 is a slam of the rod down and the second is a lunge forward with the sword trying to stab the enemy, his ultimate which only works in his base or normal mode goes like this, Gambit pulls his rod out lifting it up with 1 hand powering it up so much that it looks like a purple sun as he slams the rod down with both hands the screen shakes as the ground gets w purple wave which for 50 meters just goes forward dealing 70 damage but its a 1 time use" (asked: the dash and the M1 in Rod mode only; once per fight; the wave runs along the whole screen and can be jumped; the DOMAIN button is the ultimate button, free, normal mode only). 32 new rod pictures (tools/gambit_rod.py: M1 SLAM 6, M1 LUNGE 5, DASH 9, ULTIMATE 12; the sheet has 283 pictures, the rod ones start at 200). ROD M1: in Rod mode the attack press (gbAReq) starts `gbm1`: k 0 = a SLAM (620 ms, hits at 330 ms for 10, knock 3, 20 px round the rod's end 26 px ahead), k 1 = a LUNGE (480 ms, steps 14 px, hits at 250 ms for 12, knock 7, reach 34 +- 22), a blow within 650 ms of the end of the last one is the other one; the button says SLAM or LUNGE. ROD DASH (gbDReq): `gbdash` (1050 ms; 3.5 s wait MV_CD gbroddash): the rod smashed into the floor, he leans on it, pulls it out, leaps 64 px forward (the lift of each picture in GB_ROD.dlift), slams it down: 8 damage and 1 s of stun to an enemy within 34 px of the end of the rod (gbSHit: it cannot be blocked). ULTIMATE (DOMAIN button, V; gbUltTry: normal mode only, once in each fight: vs.gbUlt): `gbult` 2.9 s: the rod comes out (0.42 s), one hand lifts it and a PURPLE SUN grows on its tip (gbSunDraw, 1.7 s, the screen shake grows), both hands slam it down (at 2.26 s: big shake, flash), `gbWave`: a purple wave runs along the floor at 520 px/s for 290 px (about a screen = the 50 metres) and hits the enemy once for 70 (knock 14, launch, 1.2 s of stun) if he is on the ground (airH <= 14: he can jump over it). The rod is drawn for every picture that has a record, in any mode.
// v1.312 The user: "Make the rod just a plain one no special things on it just the rod glowing purple make it a simple metal rod". gbRodBody is now a plain steel rod, 5 px wide (an outline, a light edge, steel, a dark side, an outline), and nothing else: the rings, the runes, the shoe, the head, the tip glow and the sparks are gone. The purple glow is two soft strokes round it (16 px and 10 px wide) that breathe (gbRodDraw); the rod left planted (gbStub) is the same rod with a faint glow.
// v1.311 The user: "Make it more like a metal rod that is very detailed" (asked: polished steel; a thicker rod). gbRodBody is redrawn as a 7 px POLISHED STEEL rod shaded like a cylinder (PAL: outline, a bright highlight stripe, light, mid, shade, deep shade across 7 columns, one step brighter on the rings), a pointed steel shoe (a cone), four bevelled rings 9 px across with a bright bevel on one side, a dark one on the other and two bolts (cap, band), a flared head with a silver spike, and the purple runes cut in the steel (a wave of light); the aura is wider (11 px). Drawn column by column across the rod so a slanted rod keeps its shading.
// v1.310 The user: "Make the rod more detailed" (asked: metal caps and rings + glowing runes; dark iron with purple energy). gbRodBody draws the rod: a dark iron shaft (outline, body, a light edge and a purple-tinted shadow edge), a pointed iron shoe at the butt, four metal rings (7 across, 4 along, dark edge all round: above the shoe, in the middle, below the head, the collar), the head (a flare and a silver spike) and purple runes (three little shapes) between the rings that light up one after another (a wave, 110 ms a rune); the aura, the glow at the tip and the sparks are as before; the rod left planted (gbStub) is drawn with the same function.
// v1.308 The user: "Add another mode for gambit where he pulls out a rod enchanted with purple aura his fighting pose or his IDLE changes into him bracing for the enemy to come at him with his rod blocking and his block animation changes to him blocking with the rod, his walking animation changes to him holding the rod and his crouching is him planting the rod to the ground as he gets on one knee and when he jumps he will jump up and plant the rod in the ground and he will stay up there until thr user crouches that's it for now" (asked; he chose: MODE cycles Normal, Cards, Rod; he perches CROUCHED on top of the rod; nothing else to do up there, only the crouch brings him down; attack and special are off in Rod mode). The rod pictures come from tools/gambit_rod.py (the same rig, NO far arm, the near hand posed on the rod): idle 8, walk 10, block 6, crouch down 5, crouch idle 6, vault 10, perch 6 = 51 pictures cut from index 200 of the sheet; the rod itself, the aura, the far arm and the two gloves are drawn by CODE (gbRodDraw) from one record per picture (GB_ROD.recs / GB_RDM: butt, tip, near glove, far glove, far shoulder), so the rod can be planted on the floor under a picture that is lifted. gbPics(mode) swaps the sets (0 normal, 1 Cards, 2 Rod: frames, walk, cr, ci, bl); the MODE press (gbCardsToggle) goes Normal -> Cards -> Rod -> Normal. In Rod mode the attack, dash and blue are off, the jump press is taken (gbVReq) and starts the script `gbvault` (10 pictures in 0.52 s, he moves 13.5 px forward while the rod stays planted 15 px in front of where he stood), then `gbperch` (lift 44, the rod straight down under his feet, he is hittable and a blow knocks him off) until the crouch (gbCrIn = the crouch button or the stick down, read before the engine uses it): gbPerchDrop -> `gbfall`; the rod he leaves behind fades (gbStub). The dodges use his normal pictures in Rod mode.
// v1.307 The user: "The throwing all 3 cards is not working fix it make it work similar to how it works to throw a normal card and all the new features in this update dont work, do a triple check they work and fix all the game's bugs". Found with a test that drives the real #ajoy stick with a mouse (steps of 16 ms along straight lines and arcs): (1) the wind-up was cancelled whenever the stick crossed the rest zone (the middle or the bottom: `if (rest) C.wind = 0`), so only a swing over the top threw anything, and the fan (from below) never came out; now the wind-up lives 0.7 s through the rest zone. (2) The fan is decided by the path: the stick in the lower half after the wind-up (C.lowAt) = ALL the cards of the hand (2 or 3) as a fan (gbRelease), otherwise one card; 2.5 s wait. (3) The circle was one full turn in 1.4 s and any jitter reset it: now 4.4 rad (250 degrees) within a sliding 1.6 s window of the unwrapped angle (C.cum, C.cah), and a swing with 3 rad of turning waits 0.3 s before it throws (a circle may be starting). (4) The kick window was too small to hit (the card only rose 38 px above a hand that is already 60 px up): it is now 100 px above his feet to his feet, 24 px either side, lift > 4. (5) A missed card flew out of the screen and was gone: now it also falls at the edge of the screen (|dx| > VW/2 + 6) and over the top (y < -20); pick-up reach 14 px.
// v1.306 The user: "Make if I throw from the bottom so if i wind up the throw by pushing it back and I throw it from below then 3 cards will fly forward, also add that if i miss the card throw then after a few seconds then it will fall down where it was with velocity so add physics to it when it falls and also add if the user does a circle fast then he will be able to hold out a card spin it and then if he throws it up and then jumps he can kick it forward very fast" (asked; he chose: a fan steered together, a fallen card that is picked up again, a kick that happens by itself when he is next to the card in the air). 1) FAN: wind up (stick back), swing forward LOW (the average y of the last 0.15 s is above 0.35): with 3 cards in the hand all 3 leave 0.3 rad apart (gbFan, group `grp`, the middle one is the steered one; the others turn by the same angle; steering starts after 0.3 s so the swing does not dive them into the floor); 4 s wait (C.fanAt), until then it is a normal single throw. 2) FALL: a card whose 4 s are up or that reaches the floor does not vanish: gbDrop gives it the velocity it had, gbFallCard: gravity 520 px/s2, bounce (0.35 of the speed back), friction, it lies still (rest); walking over it (within 14 px) puts it back in a free place of the row; gone after 12 s. 3) CIRCLE: the stick turns about one full turn (5.6 rad) in 1.4 s, each step under 1.6 rad (gbCdStep, C.ca): he holds one card out spinning (gbSpinStart, 5 s wait C.spinAt, 4 s to use it); the stick flicked up (after it was down once) tosses it (gbToss: gravity 520 px/s2, 200 px/s up); in the air beside it (gojoLift > 4, within 24 px and from 100 px above his feet to his feet) he kicks it: gbKick starts the script `gbak` (the kick pictures kickP, 0.3 s in the air, then gbfall) and the card leaves at 400 px/s (`spd`), forward and down by atan2(lift, 110), 16 damage (22 charged); cards fly in steps of at most 8 px (gbMoveCard) so the fast one cannot jump over the enemy.
// v1.305 The user: "Make the user grab the card with the hand he threw and then he will be able to navigate it around so dont make it like hover on it like a glider". So the ride is different: he does NOT stand on a big card any more. The card he caught stays small, in his far hand (the glove closed on it): he HANGS from it by the arm and is dragged along BEHIND it, 33 px back, his head toward the card and his feet trailing (his arm-less jump picture turned toward the card by gbFly, face down; on the left it is mirrored). The arm stick still steers the card (same 200 px/s, 12 rad/s); his body swings round behind every turn (8 rad/s). The body never goes through the floor and is never lower than he stands (low down it trails sideways or above the card). The ride ends after 4 s, when the card gets within 9 px of the floor, or when Cards mode is switched off; then he lets go and falls.
// v1.304 The user: "Its almost impossible to move it make it move able make the cards actually navigate and not instantly target the enemy and also make it so I actually grab the card almost right after I throw it midair, no questions just do it". So: NO aim at the enemy any more: a card leaves the hand the way the stick points (flat forward with a flick up or down) and flies where YOU take it. It is slower (200 px/s, constant: GB_CSPD instead of 300, so there is time to steer), it turns fast (12 rad/s instead of 8: a turning circle of 17 px) and it obeys the stick AT ONCE (the wait for the stick to come back to the middle is gone); a card flies 4 s; it hits the enemy within 12 px of him. A card thrown IN THE AIR is caught 0.12 s after the throw (no need to steer it into him): he is on it and rides it for 4 s (the ride has the same speed and turn). The jump of a ground card that touches him in the air still catches it too.
// His pictures: 83 of 64 x 64 in one strip: 16 IDLE (a loop of 1.3 s at 12 a second: a breath, the card floats and its edge glows, the sparkles twinkle, the red eye flares and blinks once, the hem of the coat sways), 10 WALK (a loop of 0.6 s at wf a second), 12 JUMP, 5 CROUCH (down), 12 CROUCH IDLE, 5 CROUCH JUMP (the spring), 5 JUMP TO CROUCH (the landing), 3 x 6 PUNCH (right hook, left jab, backfist). His middle is column 32 and his soles are on row 62, like everyone's.
const GB_WHO = 'cu7', GB_N = 16, GB_WK = 10, GB_JP = 12, GB_CR = 5, GB_CI = 12, GB_CJ = 5, GB_JC = 5, GB_LC = 250, GB_PU = 6, GB_BL = 6, GB_HA = 5, GB_HB = 6, GB_HF = 11, GB_KO = 7, GB_KK = 6, GB_UP = 6, GB_RP = 5, GB_SH = { frames: [0, 0, 0, 0, 0, -1, -1, -1, -1, -1, -1, -1, -1, 0, 0, 0], walk: [1, 1, 0, 0, 0, 1, 1, 0, 0, 0], jump: [-1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], cr: [2, 5, 8, 11, 10], ci: [10, 10, 10, 10, 9, 9, 9, 9, 9, 9, 10, 10], cj: [10, 7, -1, 0, 0], jc: [4, 8, 12, 11, 10] }, GB_HUR = ['a', 'b', 'a', 'b', 'f', 'a', 'b', 'f', 'a', 'b'], GB_PNG = '/*__GB_PNG__*/';
const GB_SHM = new Map();
const GB_ROD = /*__GB_ROD__*/ null;      // (v1.308 the rod records of the 51 rod pictures, see tools/gambit_rod.py)
const GB_RDM = new Map();      // (a rod picture -> [butt x, y, tip x, y, near glove x, y, far glove x, y, far shoulder x, y] in picture pixels)
let gbUI = false, gbLcAt = -1e9;      // (is his HUD on: the buttons are hidden, see tick)
NAMES[GB_WHO] = 'GAMBIT'; CEC[GB_WHO] = ['#2a0a24', '#ff5cd6', '#ffd0f4', '#ff8fe0'];      // (his name on the HUD and his energy bar: the pink of his cards)
const GB_BLOWS = [      // his M1: [name, damage, knock-back, the picture it lands on (1 - 6), pictures a second, the step forward in px, the hit stop (ms), the shake]
  { n: 'RIGHT HOOK', d: 8, kn: 0, f: 4, v: 26, m: 4, h: 35, w: 2 }, { n: 'LEFT JAB', d: 8, kn: 0, f: 4, v: 28, m: 3, h: 30, w: 2 }, { n: 'BACKFIST', d: 12, kn: 6, f: 4, v: 24, m: 6, h: 60, w: 3 }];
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(GB_N, 0), walk = cut(GB_WK, GB_N), jump = cut(GB_JP, GB_N + GB_WK), k1 = GB_N + GB_WK + GB_JP, cr = cut(GB_CR, k1), ci = cut(GB_CI, k1 + GB_CR), cj = cut(GB_CJ, k1 + GB_CR + GB_CI), jc = cut(GB_JC, k1 + GB_CR + GB_CI + GB_CJ), k2 = k1 + GB_CR + GB_CI + GB_CJ + GB_JC, atk = GB_BLOWS.map((b, k) => cut(GB_PU, k2 + k * GB_PU)), k3 = k2 + 3 * GB_PU, bl = cut(GB_BL, k3), ha = cut(GB_HA, k3 + GB_BL), hb = cut(GB_HB, k3 + GB_BL + GB_HA), hf = cut(GB_HF, k3 + GB_BL + GB_HA + GB_HB), ko = cut(GB_KO, k3 + GB_BL + GB_HA + GB_HB + GB_HF), k4 = k3 + GB_BL + GB_HA + GB_HB + GB_HF + GB_KO, kickP = cut(GB_KK, k4), upP = cut(GB_UP, k4 + GB_KK), ripP = cut(GB_RP, k4 + GB_KK + GB_UP), k5 = k4 + GB_KK + GB_UP + GB_RP, na = { frames: cut(GB_N, k5), walk: cut(GB_WK, k5 + GB_N), jump: cut(GB_JP, k5 + GB_N + GB_WK), cr: cut(GB_CR, k5 + GB_N + GB_WK + GB_JP), ci: cut(GB_CI, k5 + GB_N + GB_WK + GB_JP + GB_CR), cj: cut(GB_CJ, k5 + GB_N + GB_WK + GB_JP + GB_CR + GB_CI), jc: cut(GB_JC, k5 + GB_N + GB_WK + GB_JP + GB_CR + GB_CI + GB_CJ) }, hsets = { a: ha, b: hb, f: hf };
    const tipOf = c => { const sp = cuSpan(suAlpha(c), r => r - 1), o = {}; for (const r in sp) o[r] = sp[r][1]; return o; };      // (how far each row of a picture reaches in front of his middle column: the reach of his fist)
    const ev = GB_BLOWS.map((b, k) => { const tips = atk[k].map(tipOf), e = { f: b.f, k: 'i', d: b.d, sp: b.d, fx: (b.kn ? [['k', b.kn, 0, 0, -1]] : []).concat([['h', b.h, 0, 1, 0], ['w', b.w, 0, 1, 0]]), c: 0, src: -1, id: 0, dy: 0 }; e.tip = cuMaxRows([tips[b.f - 1], tips[b.f]]); return [e]; });      // (the impact of each blow: the limb on its landing picture and the next, a knock-back, and if it hit a hit stop and a shake)
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push, like Iron Man's)
    CU_GAME[7] = { name: 'GAMBIT', frames, walk, jump, cr, ci, cj, jc, crMs: 60, kickP, upP, ripP, na, hu: ha, hus: GB_HUR.map((q, k) => ({ f: hsets[q], ms: RX_DUR[k] / hsets[q].length })), ko, bl, df: [jump[0], jump[2], jump[3], jump[4], jump[5], jump[7], jump[9], jump[10]], db: [], atk, an: GB_BLOWS.map(b => b.n), rdy: [0, 1, 2], cl: [], ev, set: GB_BLOWS.map(b => ({ v: b.v, m: b.m, c: 0, d: 0 })), vfx: GB_BLOWS.map(() => []), vxs: GB_BLOWS.map(() => []), tipAll: ev.map(l => cuMaxRows(l.map(e => e.tip))), body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 17, gb: true, st: { ...cuStats(null), fw: 44, bk: 40, jh: 24, jt: 713, cw: 0, dfw: 62, dbk: 50, dtm: 340 } };      // (no wbk and no cwk, an EMPTY list there would make customScene divide by 0: customScene plays the walk backward and crouched he just stays on his crouch idle; cw 0: he cannot move crouched; crMs 60: the crouch takes 5 x 60 ms; customScene plays the walk backward when he walks back; wf 17 pictures a second: a step of his feet on the floor (15 px) lasts 0.35 s, so they go back at about the speed he walks (44 forward, 40 back px/s); jh / jt: the jump is 24 px high and lasts 0.7 s, like the others')
  for (const k in na) na[k].forEach((c, i) => GB_SHM.set(c, GB_SH[k][i]));
    { const rk = []; let k0 = 200; for (const n of [8, 10, 6, 5, 6, 10, 6, 6, 5, 9, 12]) { rk.push(cut(n, k0)); k0 += n; }      // (v1.308 the rod pictures: idle 8, walk 10, block 6, crouch down 5, crouch idle 6, vault 10, perch 6)
      CU_GAME[7].rd = { frames: rk[0], walk: rk[1], bl: rk[2], cr: rk[3], ci: rk[4] }; CU_GAME[7].rv = rk[5]; CU_GAME[7].rp = rk[6]; CU_GAME[7].rm1a = rk[7]; CU_GAME[7].rm1b = rk[8]; CU_GAME[7].rdash = rk[9]; CU_GAME[7].rult = rk[10]; rk.flat().forEach((c, i) => GB_RDM.set(c, GB_ROD.recs[i])); }      // (the shoulder of each picture without the far arm: how many rows the picture is lowered)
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
  const pic = K.pic(u, gbRodOn() && g.std ? Object.assign(Object.create(g), g.std) : g); gbD.pic = pic;      // (in Rod mode the dodges use his normal pictures: the rod is put away for them)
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
  if (S.vs !== vs || vs.ph !== 'fight' || !dummy || dummy.ko >= 0) { if (S.kind === 'gbfat') gbFatClean(); gbS = null; return null; }
  const d = dummy, e = now - S.t0; S.e = e; if (S.pin !== null) { d.x = S.pin; d.vx = 0; d.stunUntil = Math.max(d.stunUntil || 0, now + 150); }
  const pic = S.kind === 'gbrip' ? gbRipStep(g, S, e, d, now) : S.kind === 'gbkick' ? gbKickStep(g, S, e, d, now) : S.kind === 'gbride' ? gbRideStep(g, S, e, d, now) : S.kind === 'gbak' ? gbAkStep(g, S, e, d, now) : S.kind === 'gbvault' ? gbVaultStep(g, S, e, d, now) : S.kind === 'gbm1' ? gbM1Step(g, S, e, d, now) : S.kind === 'gbdash' ? gbDashStep(g, S, e, d, now) : S.kind === 'gbult' ? gbUltStep(g, S, e, d, now) : S.kind === 'gbfat' ? gbFatStep(g, S, e, d, now) : S.kind === 'gbperch' ? gbPerchStep(g, S, e, d, now) : S.kind === 'gbfall' ? gbFallStep(g, S, e, d, now) : gbChargeStep(g, S, e, d, now);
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
  if (gbFatOn()) gbFatFront(now, cx);
  gbRodFront(now, cx);
  if (gbCardsOn()) gbCardsFront(now, cx);
  if (gbSOn() && gbS.kind === 'gbride') gbRideDraw(now, cx);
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
    const R = q.small ? 11 : q.big ? 26 : 18, ee = 1 - (1 - u) * (1 - u);
    if (u < 0.3) gbDisc(X, Y, Math.round(R * 0.6 * (1 - u / 0.3) + 2), '#ffffff', 1 - u / 0.3);
    gbDisc(X, Y, Math.round(R * 0.5 * ee), '#ff5cd6', 0.45 * (1 - u)); gbDisc(X, Y, Math.round(R * 0.35 * ee), '#b06bff', 0.55 * (1 - u));
    for (let i = 0; i < 3; i++) gbRing(X, Y, R * ee * (0.55 + 0.25 * i), R * ee * (0.55 + 0.25 * i) * 0.7, ['#ffffff', '#ff8fe0', '#7a2bff'][i], (1 - u) * 0.9);
    ctx.globalAlpha = 1 - u; ctx.fillStyle = q.big ? '#e6c8ff' : '#ffd0f4';
    for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + 0.2, l0 = R * 0.3 * ee, l1 = R * (0.7 + 0.5 * ((i * 7) % 3) / 3) * ee; for (let s = l0; s < l1; s += 2) ctx.fillRect(Math.round(X + Math.cos(an) * s), Math.round(Y + Math.sin(an) * s * 0.85), 1, 1); }
    for (let i = 0; i < 14; i++) { const an = i * 0.9 + 0.3, sp = R * (0.8 + (i % 4) * 0.25) * ee, gr = 10 * u * u; ctx.fillStyle = i % 3 ? '#ffffff' : '#ff5cd6'; ctx.fillRect(Math.round(X + Math.cos(an) * sp), Math.round(Y + Math.sin(an) * sp * 0.8 + gr), 1, i % 2 ? 1 : 2); }
  }
  ctx.globalAlpha = a0;
}
// ---- v1.302 CARDS MODE (the MODE button): a second joystick moves his far arm; poker cards with a purple aura under the health bar are the ammunition
const GB_AR = 17, GB_CARDS = 10, GB_CSPD = 200, GB_CTURN = 12, GB_CLIFE = 4000;      // (the card's constant speed in px/s, how fast it turns in rad/s, how long a card or a ride lasts in ms)      // (the length of the arm in px, how many cards there are)
let gbCd = { on: false, vs: null, slots: [], sel: [], hand: [], restAt: -1, chgP: 0, chgDone: false, wasRest: true, wind: 0, nextAt: 0, hist: [], cards: [], last: 0, hx: 0, hy: 0, hd: 0, flashAt: -1e9, rz: 0, cp: 0, ca: 0, cum: 0, cah: [], cth: null, spin: null, fanAt: 0, spinAt: 0, lowAt: -1e9, pend: 0 };
const gbArm = { x: 0, y: 0, id: null, keys: {} };      // (the arm stick: the finger on #ajoy, or the keys I K J L)
const gbCardsOn = () => gbCd.on && gbCd.vs === vs;
const gbArmX = () => gbArm.id !== null ? gbArm.x : (gbArm.keys.KeyL ? 1 : 0) - (gbArm.keys.KeyJ ? 1 : 0), gbArmY = () => { const y = gbArm.id !== null ? gbArm.y : (gbArm.keys.KeyK ? 1 : 0) - (gbArm.keys.KeyI ? 1 : 0), x = gbArmX(); return gbArm.id === null && x && y ? y * 0.7 : y; };
function gbPics(mode) {      // the set of pictures he has now: 0 = the normal ones, 1 = Cards (no far arm), 2 = Rod (no far arm, the near hand on the rod)
  const g = CU_GAME[7]; if (!g || !g.na) return; if (!g.std) g.std = { frames: g.frames, walk: g.walk, jump: g.jump, cr: g.cr, ci: g.ci, cj: g.cj, jc: g.jc, bl: g.bl };
  Object.assign(g, g.std); if (mode === 1) Object.assign(g, g.na); else if (mode === 2 && g.rd) Object.assign(g, g.rd);
}
function gbCardsSet(on, now) {      // the mode on or off: the pictures without the far arm go in (or the others come back), ten new cards, the right-hand buttons give way to the arm stick
  const g = CU_GAME[7]; if (!g || !g.na) return;
  gbPics(on ? 1 : gbRodOn() ? 2 : 0);
  gbCd.on = on; gbCd.vs = vs; gbCd.slots = Array(GB_CARDS).fill(1); gbCd.sel = []; gbCd.hand = []; gbCd.restAt = -1; gbCd.chgP = 0; gbCd.chgDone = false; gbCd.wasRest = true; gbCd.wind = 0; gbCd.cards = []; gbCd.hist = []; gbCd.spin = null; gbCd.ca = gbCd.cum = 0; gbCd.cah = []; gbCd.cth = null; gbCd.fanAt = gbCd.spinAt = 0; gbCd.lowAt = -1e9; gbCd.pend = 0; gbArm.x = gbArm.y = 0; gbArm.keys = {};
  document.body.classList.toggle('gbc', on);
}
function gbCardsToggle(now, ctl) {      // customScene: the MODE button was pressed: Normal -> Cards -> Rod -> Normal (free, not while a move plays or he is on the rod)
  if (!ctl || gbS || gbDOn() || vs.ph !== 'fight') return;
  if (gbRodOn()) gbRodSet(false, now); else if (gbCardsOn()) { gbCardsSet(false, now); gbRodSet(true, now); } else gbCardsSet(true, now);
  snd('dash', 0); gbRings.push({ t0: now, x: wx, big: true });
}
// ---- v1.308 ROD MODE: he pulls out a rod with a purple aura; idle, walk, block and crouch hold it, the jump is a vault: he plants it, rises up it and perches crouched on its top until you crouch (or he is hit)
let gbRd = { on: false, vs: null }, gbAReq = false, gbDReq = false, gbM1 = { n: 1, until: 0 }, gbWave = null, gbVReq = false, gbCrIn = false, gbStub = null, gbRSrc = null;      // (the mode; a jump pressed; crouch pressed / held; the rod he left planted: { x, t0 }; the picture drawn now)
const gbRodOn = () => gbRd.on && gbRd.vs === vs, gbPerchOn = () => gbSOn() && gbS.kind === 'gbperch';
function gbRodSet(on, now) {
  const g = CU_GAME[7]; if (!g || !g.rd) return; gbRd.on = on; gbRd.vs = vs; gbPics(on ? 2 : gbCd.on && gbCd.vs === vs ? 1 : 0); document.body.classList.toggle('gbr', on); gbVReq = gbAReq = gbDReq = false; gbStub = null; gbM1.until = 0; lastLabel = '';
  if (on) gbFx.push({ t0: now, ms: 380, x: wx + 14, y: gy - 34, big: false, small: true });
}
function gbRodTry(now, ctl) {      // customScene: a jump was pressed in Rod mode (the generic jump is off): the vault, from standing
  const v = gbVReq, a = gbAReq, dh = gbDReq; gbVReq = gbAReq = gbDReq = false; if ((!v && !a && !dh) || !ctl || !gbRodOn() || gbS || gbDOn() || vs.ph !== 'fight' || stance !== 'stand' || cuJumpAt >= 0 || cuAtkAt >= 0 || cuDash || blkAt >= 0) return;
  if (a) { gbRodM1(now); return; } if (dh) { gbRodDash(now); return; }
  cuJumpC = cuLC = false; gbS = { kind: 'gbvault', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift: 0, last: now, h: 0, rx: wx + 15 }; snd('jump'); gbRings.push({ t0: now, x: wx, big: true });
}
function gbVaultStep(g, S, e, d, now) {      // 10 pictures in 0.52 s: he coils, plants the rod 15 px in front of him, is pulled up it (his legs trail) and ends crouched on its top
  const k = Math.min(9, Math.floor(e / 52)); S.lift = GB_ROD.lifts[35 + k]; let nx = S.x0 + GB_ROD.vsx[k]; if (dummy) nx = Math.min(nx, Math.max(S.x0, dummy.x - 26)); wx = nx;
  if (k >= 2 && !S.pl) { S.pl = 1; gbRings.push({ t0: now, x: S.rx, big: false }); snd('land', 0); shakeAmp = 1; shakeUntil = now + 90; }
  if (e >= 520) { S.kind = 'gbperch'; S.pt0 = now; S.last = now; gbRings.push({ t0: now, x: S.rx, big: true }); }
  return g.rv[k];
}
function gbPerchDrop(S, now, knock) { gbStub = { x: S.rx, t0: now }; S.kind = 'gbfall'; S.h = GB_ROD.rodH; S.vy = knock ? -90 : 0; S.fvx = knock ? -40 : 24; S.last = now; snd('swing', 0); }
function gbPerchStep(g, S, e, d, now) {      // on the top of the rod, crouched, for as long as you like; the crouch (the button or the stick down) lets him drop, a blow knocks him off
  S.lift = GB_ROD.rodH; if (hurtAt > S.pt0) gbPerchDrop(S, now, true); else if (gbCrIn && now - S.pt0 > 250) gbPerchDrop(S, now, false);
  return S.kind === 'gbfall' ? g.jump[8] : g.rp[Math.floor((now - S.pt0) / 140) % 6];
}
// ---- v1.313 THE ROD'S M1 (slam, then a lunge), THE ROD DASH and THE ULTIMATE
const gbAt2 = (e, T) => { let k = 0; for (let i = 0; i < T.length; i++) if (e >= T[i]) k = i; return k; };      // (the picture whose time has come: T = the start time of each picture)
function gbRodM1(now) {      // ATTACK in Rod mode: the first blow is a SLAM of the rod, the second a LUNGE (a stab); a blow within 0.65 s of the last one that ended makes it the next
  const k = now < gbM1.until ? 1 - gbM1.n : 0; gbM1.n = k; gbS = { kind: 'gbm1', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift: 0, k, last: now, h: 0 }; snd('swing', k);
}
function gbM1Step(g, S, e, d, now) {
  const slam = S.k === 0, T = slam ? [0, 60, 150, 260, 320, 470] : [0, 80, 160, 240, 330], END = slam ? 620 : 480; let k = gbAt2(e, T);
  if (slam) wx = S.x0 + 6 * Math.min(1, Math.max(0, (e - 200) / 120)); else wx = S.x0 + 14 * Math.min(1, Math.max(0, (e - 120) / 120)); if (dummy) wx = Math.min(wx, Math.max(S.x0, dummy.x - 22));
  if (!S.hit.b && e >= (slam ? 330 : 250)) {
    S.hit.b = 1; const ax = wx + (slam ? 26 : 34); gbRings.push({ t0: now, x: ax, big: false });
    if (slam) { shakeAmp = 2; shakeUntil = now + 110; snd('land', 0); }
    if (cuHit(slam ? 10 : 12, now, { knock: slam ? 3 : 7, sy: 40 }, ax, slam ? 20 : 22, slam ? -20 : -22)) { gbFx.push({ t0: now, ms: 380, x: ax, y: gy - 30, big: false, small: true }); snd('smack', slam ? 0 : 1); }
  }
  if (e >= END) { gbM1.until = now + 650; return null; } return (slam ? g.rm1a : g.rm1b)[k];
}
function gbRodDash(now) {      // DASH in Rod mode: he smashes the rod into the ground, leans on it, pulls it out and leaps forward, and slams it down where he lands (it stuns the enemy)
  if (!mvOk('p', 'gbroddash', now)) { say('WAIT', wx, '#9a9aa8', 8, now); return; } mvUse('p', 'gbroddash', now);
  gbS = { kind: 'gbdash', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift: 0, last: now, h: 0 }; snd('dash', 0); gbRings.push({ t0: now, x: wx, big: false });
}
function gbDashStep(g, S, e, d, now) {
  const T = [0, 110, 220, 400, 470, 560, 660, 760, 880], k = gbAt2(e, T); S.lift = GB_ROD.dlift[k];
  const u = Math.min(1, Math.max(0, (e - 400) / 380)); let nx = S.x0 + 64 * (1 - (1 - u) * (1 - u)); if (dummy) nx = Math.min(nx, Math.max(S.x0, dummy.x - 28)); wx = nx;
  if (!S.hit.s && e >= 160) { S.hit.s = 1; gbRings.push({ t0: now, x: S.x0 + 22, big: false }); snd('land', 1); shakeAmp = 2; shakeUntil = now + 100; }
  if (!S.hit.p && e >= 400) { S.hit.p = 1; snd('jump'); gbRings.push({ t0: now, x: wx, big: true }); }
  if (!S.hit.b && e >= 770) {
    S.hit.b = 1; const ax = wx + 26; gbRings.push({ t0: now, x: ax, big: true }); shakeAmp = 4; shakeUntil = now + 180; snd('land', 1); snd('concboom'); hitStop(60);
    if (dummy && dummy.ko < 0 && Math.abs(dummy.x - ax) < 34 && gbSHit(now, 8, { knock: 4, stun: 1, sy: 36 })) gbFx.push({ t0: now, ms: 420, x: ax, y: gy - 24, big: true });
  }
  if (e >= 1050) return null; return g.rdash[k];
}
function gbUltTry(now, ctl) {      // DOMAIN in his normal mode: the ULTIMATE, once in each fight
  if (!ctl || gbS || gbDOn() || gbCardsOn() || gbRodOn() || !dummy || dummy.ko >= 0 || dummy.cap || vs.ph !== 'fight') return;
  if (stance !== 'stand' || cuAtkAt >= 0 || cuDash || blkAt >= 0 || cuJumpAt >= 0) return;
  if (vs.gbUlt) { say('USED', wx, '#9a9aa8', 8, now); return; } vs.gbUlt = true;
  gbS = { kind: 'gbult', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift: 0, last: now, h: 0 }; snd('cecrackle'); gbRings.push({ t0: now, x: wx, big: true });
}
function gbUltStep(g, S, e, d, now) {      // 2.9 s: the rod comes out, one hand lifts it overhead and a purple sun gathers on it, both hands bring it down, the wave runs along the ground
  const k = e < 420 ? gbAt2(e, [0, 140, 280]) : e < 2100 ? 3 + Math.floor((e - 420) / 120) % 4 : 7 + gbAt2(e, [2100, 2180, 2260, 2400, 2650]);      // (pull out 3, power up: a loop of 4, rise 1, swing 1, the blow 1, hold 1, recover 1)
  if (e >= 420 && e < 2100) { const u = (e - 420) / 1680; shakeAmp = 1 + 2.5 * u; shakeUntil = now + 70; if (!S.hit.s) { S.hit.s = 1; snd('slowin'); } if (((e / 260) | 0) !== S.ring) { S.ring = (e / 260) | 0; gbRings.push({ t0: now, x: wx, big: false }); } }
  if (!S.hit.w && e >= 2260) {
    S.hit.w = 1; gbBoom(now, wx + 28, gy - 8, true); shakeAmp = 8; shakeUntil = now + 480; snd('slowout'); snd('land', 1);
    gbWave = { t0: now, x0: wx + 30, vs, hit: false, seed: Math.random() * 100 };
  }
  if (e >= 2900) return null; return g.rult[k];
}
function gbWaveStep(now) {      // (every frame, gbAura) the purple wave: 520 px/s along the floor for 290 px; it hits the enemy once for 70 if he is on the ground, and he can jump over it
  const W = gbWave; if (!W) return; if (W.vs !== vs || vs.ph !== 'fight') { gbWave = null; return; } const e = now - W.t0; if (e > 640 || now < W.t0) { gbWave = null; return; }
  const fx = W.x0 + Math.min(290, e * 0.52); W.fx = fx;
  if (!W.hit && dummy && dummy.ko < 0 && fx >= dummy.x - 6 && W.x0 - 40 <= dummy.x && (dummy.airH || 0) <= 14) { W.hit = true; dummy.flFrozen = true; const hit = cuHit(70, now, { knock: 14, launch: 10, sy: 40 }, dummy.x, 24, -24); dummy.flFrozen = false; if (hit) cuStun(1.2, now, true); if (hit) { gbFx.push({ t0: now, ms: 520, x: dummy.x, y: gy - 24, big: true }); shakeAmp = 6; shakeUntil = now + 300; snd('finisher'); } }
}
function gbWaveDraw(now, cx) {
  const W = gbWave; if (!W || W.fx === undefined) return; const a0 = ctx.globalAlpha, e = now - W.t0, fade = Math.max(0, Math.min(1, (640 - e) / 160)), fx = W.fx;
  for (let x = fx - 72; x <= fx; x += 2) {
    const dd = fx - x, h = Math.max(1, Math.round(15 * Math.pow(1 - dd / 72, 1.3) * (0.78 + 0.22 * Math.sin(x * 0.55 - now / 55 + W.seed)))), X = Math.round(cx + x - wx);
    ctx.globalAlpha = fade * (0.5 + 0.5 * (1 - dd / 72)); ctx.fillStyle = '#3a1a6e'; ctx.fillRect(X, gy + 2 - h, 2, h); ctx.fillStyle = '#7a2bff'; ctx.fillRect(X, gy + 2 - Math.round(h * 0.7), 2, Math.round(h * 0.7)); ctx.fillStyle = '#e6c8ff'; ctx.fillRect(X, gy + 2 - h, 2, Math.max(1, Math.round(h * 0.18)));
  }
  ctx.globalAlpha = fade * 0.35; ctx.fillStyle = '#b06bff'; ctx.fillRect(Math.round(cx + W.x0 - 20 - wx), gy + 2, Math.round(fx - W.x0 + 20), 2);      // (the glow on the ground behind the crest)
  ctx.globalAlpha = fade; ctx.fillStyle = '#f0dcff'; for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(cx + fx - wx - Math.random() * 60), Math.round(gy - 2 - Math.random() * 20), 1, 1);
  ctx.globalAlpha = a0;
}
function gbSunDraw(now, cx, r) {      // the purple sun that gathers above the rod while he powers up (it is drawn on the tip of the rod and collapses into it when he swings)
  const S = gbSOn() && gbS.kind === 'gbult' ? gbS : null; if (!S || !r) return; const e = S.e; if (e < 420 || e >= 2260) return;
  const u = e < 2100 ? Math.pow((e - 420) / 1680, 0.8) : 1 - (e - 2100) / 160, R = (3 + 19 * Math.max(0, u)) * (1 + 0.06 * Math.sin(now / 70)), X = Math.round(cx - 32 + r[2]), Y = Math.round(gy - 61 - (gojoLift || 0) + r[3] + 9), a0 = ctx.globalAlpha;
  gbDisc(X, Y, Math.round(R + 7), '#7a2bff', 0.14); gbDisc(X, Y, Math.round(R + 3.5), '#9a55ff', 0.24); gbDisc(X, Y, Math.round(R), '#b06bff', 0.8); gbDisc(X, Y, Math.round(R * 0.65), '#e6c8ff', 0.95); gbDisc(X, Y, Math.max(1, Math.round(R * 0.32)), '#ffffff', 1);
  ctx.globalAlpha = 0.75; ctx.fillStyle = '#e6c8ff'; for (let i = 0; i < 14; i++) { const an = now / 600 + i * 0.4488, L = R * (1.25 + 0.5 * ((i * 7) % 5) / 5); for (let q = R; q < L; q += 1) ctx.fillRect(Math.round(X + Math.cos(an) * q), Math.round(Y + Math.sin(an) * q), 1, 1); }      // (rays)
  ctx.globalAlpha = a0;
}
function gbRodBody(now, bx, by, tx, ty) {      // v1.312 the rod itself: a plain steel rod, 5 px wide, shaded across (an outline, a light edge, steel, a dark side, an outline); the purple glow is drawn round it by gbRodDraw; v1.314 in the fatality its tip is cut to a point (gbRodSharp)
  const L = Math.hypot(tx - bx, ty - by); if (L < 4) return; const ux = (tx - bx) / L, uy = (ty - by) / L, nx = -uy, ny = ux, C = ['#0b0814', '#d8d4ec', '#9a96b6', '#625c84', '#0b0814'], cut = gbRodSharp ? 8 : 0;
  for (let t = 0; t <= (cut ? L + 3 : L); t += 0.5) { const k = cut && t > L - cut ? Math.max(0, (L + 3 - t) / (cut + 3)) : 1, h = 2 * k; if (h < 0.3) continue; for (let q = -h; q <= h + 0.01; q += 0.5) { ctx.fillStyle = C[Math.max(0, Math.min(4, Math.round(q / h * 2) + 2))]; ctx.fillRect(Math.round(bx + ux * t + nx * q - 0.5), Math.round(by + uy * t + ny * q - 0.5), 1, 1); } }
}
function gbRodDraw(now, cx, r) {      // the rod with its aura, the far arm from his shoulder to the rod, the two gloves on it
  const ox = cx - 32, oy = gy - 61 - (gojoLift || 0), a0 = ctx.globalAlpha, pu = 0.5 + 0.5 * Math.sin(now / 160), bx = ox + r[0], by = oy + r[1], tx = ox + r[2], ty = oy + r[3];
  const seg = (x0, y0, x1, y1, w, col) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); ctx.fillStyle = col; for (let i = 0; i <= n; i++) { const u = i / n; ctx.fillRect(Math.round(x0 + (x1 - x0) * u - w / 2), Math.round(y0 + (y1 - y0) * u - w / 2), w, w); } };
  const sx = ox + r[8], sy = oy + r[9], fx = ox + r[6], fy = oy + r[7], ex = (sx + fx) / 2 - 1.5, ey = (sy + fy) / 2 + 2.5; ctx.globalAlpha = 1;
  seg(sx, sy, ex, ey, 5, '#0f0b14'); seg(ex, ey, fx, fy, 5, '#0f0b14'); seg(sx, sy, ex, ey, 3, '#34321c'); seg(ex, ey, fx, fy, 3, '#2a2818');
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#9a55ff'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.globalAlpha = 0.16 + 0.08 * pu + 0.14 * gbRodPow; ctx.lineWidth = 16 + 5 * gbRodPow; ctx.stroke(); ctx.globalAlpha = 0.3 + 0.12 * pu + 0.2 * gbRodPow; ctx.lineWidth = 10 + 3 * gbRodPow; ctx.stroke(); ctx.restore(); if (gbRodTip > 0.05) { gbDisc(Math.round(tx), Math.round(ty), Math.round(2 + 6 * gbRodTip), '#b06bff', 0.4 * gbRodTip); gbDisc(Math.round(tx), Math.round(ty), Math.round(1 + 2.5 * gbRodTip), '#ffffff', 0.7 * gbRodTip); }      // (the purple glow: two soft strokes, it breathes)
  ctx.globalAlpha = 1; gbRodBody(now, bx, by, tx, ty); ctx.globalAlpha = 1;
  for (const [gx, gy] of [[fx, fy], [ox + r[4], oy + r[5]]]) { ctx.fillStyle = '#0f0b14'; ctx.fillRect(Math.round(gx) - 2, Math.round(gy) - 2, 4, 4); ctx.fillStyle = '#1b1826'; ctx.fillRect(Math.round(gx) - 1, Math.round(gy) - 1, 2, 2); }
  ctx.globalAlpha = a0;
}
function gbRodFront(now, cx) {      // in front of the sprites (gbFront): the rod of the picture drawn now, and the rod he left planted (it fades)
  const a0 = ctx.globalAlpha;
  if (gbStub) { const u = (now - gbStub.t0) / 900; if (u >= 1 || now < gbStub.t0) gbStub = null; else { const X = Math.round(cx + gbStub.x - wx); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#9a55ff'; ctx.globalAlpha = 0.25 * (1 - u); ctx.fillRect(X - 5, gy - GB_ROD.rodH, 11, GB_ROD.rodH + 1); ctx.globalAlpha = 1 - u; gbRodBody(now, X, gy + 1, X, gy - GB_ROD.rodH); } }
  ctx.globalAlpha = a0; const F = gbFatOn(); gbRodSharp = F && gbS.te >= 3350; gbRodPow = F ? gfPow(gbS.te) : 0; gbRodTip = F ? (gbS.te < 3950 ? gbRodPow : 0.2) : 0; const r = F ? gbFatRod(now, cx) : gbRSrc ? GB_RDM.get(gbRSrc) : null; if (r) gbRodDraw(now, cx, r); gbRodSharp = false; gbRodPow = 0; gbRodTip = 0; gbSunDraw(now, cx, r); gbWaveDraw(now, cx);
}
function gbGrab(now) {      // the hand comes out of the rest zone empty: it takes 3 cards (the tapped ones first, the others at random), they leave the row under the health bar
  const C = gbCd, have = []; C.slots.forEach((v, i) => { if (v) have.push(i); }); if (!have.length) return;
  const pick = C.sel.filter(i => C.slots[i]); const rest = have.filter(i => !pick.includes(i)); while (pick.length < 3 && rest.length) pick.push(rest.splice((Math.random() * rest.length) | 0, 1)[0]);
  C.hand = pick.slice(0, 3).map(i => { const q = C.slots[i] === 2; C.slots[i] = 0; return q; }); C.sel = []; snd('swing', 0);
}
function gbCharge(now) {      // 2 s with the hand down: ten cards, all of them charged
  const C = gbCd; C.slots = Array(GB_CARDS).fill(2); C.hand = C.hand.map(() => true); C.flashAt = now; gbRings.push({ t0: now, x: wx, big: true }); snd('cecrackle'); shakeAmp = 1; shakeUntil = now + 120;
}
function gbThrow(now, yAvg) {      // a card leaves the hand the way the stick points (flat forward, up or down with the flick); from now on the arm stick steers it (the last card thrown)
  const C = gbCd, q = C.hand.shift(), cx = Math.round(VW / 2), x0 = wx + (C.hx - cx), ax = gbArmX(), ay = gbArmY(), psi = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.abs(ay) > 0.15 ? ay : yAvg, Math.max(ax, 0.4))));
  const c = { x: x0, y: C.hy, psi, chg: q, t0: now, air: cuJumpAt >= 0 && (gojoLift || 0) > 3 };
  C.cards.push(c); C.ctl = c; C.nextAt = now + 400; C.wind = 0; snd('swing', 1);
}
function gbSteer(o, dt, ax, ay) {      // a card (or the card he rides) turns toward the way the stick points, at once and fast (12 rad/s); its speed never changes; the stick in the middle: it flies straight on
  if (Math.hypot(ax, ay) < 0.3) return;
  let df = Math.atan2(ay, ax) - o.psi; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI;
  const st = GB_CTURN * dt; o.psi += Math.max(-st, Math.min(st, df));
}
const gbCtlAlive = () => !!gbCd.ctl && gbCd.cards.includes(gbCd.ctl);      // (a card he steers is in the air: no new card until it is gone)
function gbSelfHit(now, c) {      // a card hits him: 6 (10 charged), like an enemy's blow: his hurt reaction
  if (!vs || vs.ph !== 'fight' || dom) return; const dm = c.chg ? 10 : 6; hurtK = (Math.random() * 10) | 0; hurtAt = now; cuAtkAt = -1; blkAt = blkEnd = -1; vsHurt(dm, now); say('' + dm, wx, '#ff9a5a', 8, now); snd('hurt', hurtK);
  gbFx.push({ t0: now, ms: 380, x: c.x, y: Math.round(c.y), big: false, small: true }); shakeAmp = 2; shakeUntil = now + 120;
}
function gbCardSelf(now, c) {      // a card thrown in the air is caught 0.12 s after the throw; any card that reaches him later (after 0.3 s) is caught when he is in the air and hurts him on the ground; true when the card is gone
  if (c.spd || gbSOn() || gbDOn() || !vs || vs.ph !== 'fight') return false;
  if (c.air && now - c.t0 >= 120) { gbRideStart(now, c); return true; }
  if (now - c.t0 < 300) return false;
  const lift = gojoLift || 0; if (Math.abs(c.x - wx) > 9 || c.y < gy - lift - 60 || c.y > gy - lift) return false;
  if (c.air || cuJumpAt >= 0 || lift > 3) { gbRideStart(now, c); return true; }
  if (hurtAt >= 0 && now - hurtAt < 500) return false; gbSelfHit(now, c); return true;
}
function gbRideStart(now, c) {      // he grabs the card with the hand that threw it: the card flies on (steered by the arm stick), he hangs from it by the arm and is dragged along behind it
  cuJumpAt = -1; cuJumpC = cuLC = false; stance = 'stand'; blkAt = blkEnd = -1; gbCd.ctl = null;
  const lift = Math.max(0, Math.round(gojoLift || 0)), bx = wx, by = gy - 27 - lift, D0 = Math.max(14, Math.hypot(c.x - bx, c.y - by));      // (the body centre now; the card stays where it is: nothing jumps)
  gbS = { kind: 'gbride', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift, sx: wx, x: c.x, y: Math.min(gy - 2, Math.max(14, c.y)), psi: c.psi, chg: c.chg, last: now, h: 0, th: Math.atan2(c.y - by, c.x - bx), D: D0, bx, by };
  gbRings.push({ t0: now, x: wx, big: true }); snd('dash', 1); snd('cecrackle');
}
function gbFly(src, th) {      // him seen hanging from a hand that is `th` radians away (th = the way the card is): his head toward the card, his feet trailing, his face down; { pic, ox, oy } = the picture (64 x 64, turned about his middle) and where his shoulder lands relative to his middle
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const fl = Math.cos(th) < 0 ? -1 : 1, r = th + Math.PI / 2;
  q.translate(32, 34); q.rotate(r); q.scale(fl, 1); q.translate(-32, -34); q.drawImage(src, 0, 0);
  const sx = (30.5 - 32) * fl, sy = 18.5 - 34; return { pic: c, ox: sx * Math.cos(r) - sy * Math.sin(r), oy: sx * Math.sin(r) + sy * Math.cos(r) };
}
function gbRideStep(g, S, e, d, now) {      // the ride: the card flies at its speed wherever the stick points; he trails behind it on his arm (33 px, swinging round behind every turn); 4 s, the card on the floor ends it
  const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000)); S.last = now; gbSteer(S, dt, gbArmX(), gbArmY());
  S.x += Math.cos(S.psi) * GB_CSPD * dt; S.y = Math.max(14, S.y + Math.sin(S.psi) * GB_CSPD * dt); S.pin = null;
  let df = S.psi - S.th; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI; S.th += Math.max(-8 * dt, Math.min(8 * dt, df)); S.D += Math.max(-140 * dt, Math.min(140 * dt, 33 - S.D));      // (his body swings round behind the card at 8 rad/s; the arm pulls out to 33 px in a moment)
  let sn = Math.sin(S.th), cs = Math.cos(S.th) || 0.001; const sMin = Math.min(0.95, Math.max(-Math.max(0, (gy - 9 - S.y) / (S.D + 27)), (S.y - gy + 27) / S.D));      // (never through the floor and never lower than he stands: low down he trails sideways or above the card instead of hanging under it)
  if (sn < sMin) { sn = sMin; cs = (cs < 0 ? -1 : 1) * Math.sqrt(1 - sn * sn); S.th = Math.atan2(sn, cs); }
  S.bx = S.x - cs * S.D; S.by = S.y - sn * S.D; wx = S.bx; S.lift = Math.max(0, Math.round(gy - 27 - S.by)); S.fl = gbFly(g.jump[0], S.th);
  if (now - (S.gl || 0) > 55) { S.gl = now; gbGh.push({ x: wx, lift: S.lift, pic: S.fl.pic, t: now }); }
  if (e > GB_CLIFE || S.y >= gy - 9 || !gbCardsOn()) { S.kind = 'gbfall'; S.h = Math.max(0, S.lift); S.vy = 0; S.fvx = Math.cos(S.psi) * 120; S.last = now; gbFx.push({ t0: now, ms: 380, x: S.x, y: Math.round(S.y), big: false, small: true }); }
  return S.fl.pic;
}
function gbFallStep(g, S, e, d, now) {      // after the ride: he lets go and falls (a little forward) and lands
  const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000)); S.last = now; S.vy += 520 * dt; S.h = Math.max(0, S.h - S.vy * dt); S.fvx *= 0.96; wx += S.fvx * dt; S.lift = Math.round(S.h);
  if (S.h <= 0) { gbRings.push({ t0: now, x: wx, big: false }); snd('land', 1); return null; }
  return g.jump[Math.min(11, 8 + Math.floor(S.vy / 120))];
}
function gbRelease(now) {      // the swerve forward is done: a swing that came from below (the stick was in the lower half after the wind-up) throws ALL the cards of the hand as a fan, any other swing throws one
  const C = gbCd, ya = C.hist.length ? C.hist.reduce((t, h) => t + h.y, 0) / C.hist.length : 0; C.pend = 0;
  if (now - C.lowAt < 500 && C.hand.length >= 2 && now >= C.fanAt) gbFan(now); else gbThrow(now, ya);
}
function gbFan(now) {      // thrown from below (wind up back, swing forward low): 3 cards leave in a fan (about 17 degrees apart); the arm stick steers all three together; 4 s wait
  const C = gbCd, cx = Math.round(VW / 2), x0 = wx + (C.hx - cx), grp = now, air = cuJumpAt >= 0 && (gojoLift || 0) > 3, n = Math.min(3, C.hand.length), mid = Math.floor(n / 2);
  C.hand.splice(0, n).forEach((q, k) => { const c = { x: x0, y: C.hy, psi: -0.12 + (k - (n - 1) / 2) * 0.3, chg: q, t0: now, air: air && k === mid, grp, free: now + 300 }; C.cards.push(c); if (k === mid) C.ctl = c; });
  C.nextAt = now + 400; C.fanAt = now + 2500; C.wind = 0; snd('swing', 1); snd('swing', 0);
}
function gbSpinStart(now) {      // a fast circle with the arm stick: a card is held out spinning (5 s wait from the circle); true when there was a card to hold
  const C = gbCd; let q;
  if (C.hand.length) q = C.hand.shift(); else { const i = C.slots.findIndex(v => v); if (i < 0) return false; q = C.slots[i] === 2; C.slots[i] = 0; }
  C.spin = { t0: now, q, ok: false }; C.spinAt = now + 5000; gbRings.push({ t0: now, x: wx, big: false }); snd('cecrackle'); return true;
}
function gbToss(now) {      // the stick flicked up while the card spins: it flies straight up and falls back (gravity 520 px/s2, it rises 38 px); jump to it and he kicks it
  const C = gbCd, cx = Math.round(VW / 2); C.cards.push({ x: wx + (C.hx - cx), y: C.hy, psi: -Math.PI / 2, chg: C.spin.q, t0: now, toss: true, vx: 0, vy: -200, rot: 0, rv: 14 }); C.spin = null; snd('swing', 1);
}
function gbKick(now, c) {      // in the air beside the tossed card: he kicks it forward (and down toward where the enemy stands) at 400 px/s, 16 damage (22 charged); he hangs in the air 0.3 s, then falls
  const lift = Math.max(0, Math.round(gojoLift || 0)); cuJumpAt = -1; cuJumpC = cuLC = false; stance = 'stand'; blkAt = blkEnd = -1;
  gbS = { kind: 'gbak', t0: now, x0: wx, vs, A: 0, pin: null, hit: {}, lift, sx: wx, last: now, h: 0 };
  gbCd.cards.push({ x: wx + 14, y: gy - lift - 26, psi: Math.min(0.8, Math.atan2(lift, 110)), chg: c.chg, t0: now, spd: 400, dmg: c.chg ? 22 : 16, air: false });
  gbFx.push({ t0: now, ms: 380, x: wx + 14, y: gy - lift - 26, big: false, small: true }); gbRings.push({ t0: now, x: wx, big: false }); snd('smack', 1); shakeAmp = 2; shakeUntil = now + 100;
}
function gbAkStep(g, S, e, d, now) {      // the air kick: his leg comes up and through, then he falls
  if (e >= 300) { S.kind = 'gbfall'; S.h = S.lift; S.vy = 0; S.fvx = 0; S.last = now; }
  return g.kickP[e < 45 ? 1 : e < 90 ? 2 : e < 170 ? 3 : e < 240 ? 4 : 5];
}
function gbDrop(now, c) {      // a card that missed (4 s up, or it hit the floor) falls from where it is with the speed it had
  c.vx = Math.cos(c.psi) * (c.spd || GB_CSPD); c.vy = Math.sin(c.psi) * (c.spd || GB_CSPD); c.fall = true; c.rest = false; c.f0 = now; c.rot = c.psi; c.rv = (c.vx >= 0 ? 1 : -1) * 9;
}
function gbTossCard(now, c, dt) {      // a tossed card: gravity; beside him in the air = the kick; on the floor = a fallen card
  c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.rv * dt; const lift = gojoLift || 0;
  if (!gbSOn() && !gbDOn() && vs.ph === 'fight' && lift > 4 && now - c.t0 > 120 && Math.abs(c.x - wx) < 24 && c.y > gy - lift - 100 && c.y < gy - lift + 4) { gbKick(now, c); c.gone = true; return; }
  if (c.y >= gy - 2) { c.y = gy - 2; c.toss = false; c.fall = true; c.rest = false; c.f0 = now; }
}
function gbFallCard(now, c, dt) {      // a fallen card: gravity, bounces (a third of the speed back), slides to a stop; walk over it to take it back into the row; gone after 12 s
  const C = gbCd, lift = gojoLift || 0;
  if (!c.rest) {
    c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.rv * dt;
    if (c.y >= gy - 2) { c.y = gy - 2; if (c.vy > 60) { c.vy *= -0.35; c.vx *= 0.7; c.rv *= 0.6; snd('land', 0); } else { c.vy = 0; c.vx *= Math.pow(0.03, dt); c.rv *= Math.pow(0.03, dt); if (Math.abs(c.vx) < 6) { c.rest = true; c.rot = Math.PI / 2; } } }
  }
  if (vs.ph === 'fight' && !gbSOn() && now - c.f0 > 350 && Math.abs(c.x - wx) < 14 && c.y > gy - lift - 62 && c.y < gy - lift + 3) { const i = C.slots.indexOf(0); if (i >= 0) { C.slots[i] = c.chg ? 2 : 1; c.gone = true; gbFx.push({ t0: now, ms: 380, x: c.x, y: Math.round(c.y), big: false, small: true }); snd('swing', 0); return; } }
  if (now - c.f0 > 12000) c.gone = true;
}
function gbMoveCard(now, c, dt) {      // a card that flies: moved in steps of at most 8 px (the fast kicked card must not jump over the enemy); true when it is gone (hit something)
  const spd = c.spd || GB_CSPD, n = Math.max(1, Math.ceil(spd * dt / 8));
  for (let k = 0; k < n; k++) { c.x += Math.cos(c.psi) * spd * dt / n; c.y += Math.sin(c.psi) * spd * dt / n; if (gbCardHit(now, c) || gbCardSelf(now, c)) return true; }
  return false;
}
function gbCardHit(now, c) {      // a card reaches the enemy: 6 (10 charged), a small purple pop; true when it is gone
  const d = dummy, ah = d.airH || 0; if (Math.abs(d.x - c.x) > 12 || c.y < gy - 62 - ah || c.y > gy - ah + 2) return false;
  const hit = cuHit(c.dmg || (c.chg ? 10 : 6), now, { knock: c.spd ? 4 : 1, sy: Math.max(8, gy - c.y) }, c.x, 14, -14);
  if (hit) { gbFx.push({ t0: now, ms: 380, x: c.x, y: Math.round(c.y), big: false, small: true }); snd('smack', 0); }
  return hit || dBlocks();
}
function gbArmDraw(cx, sh) {      // the far arm, behind his body: from his shoulder (it moves with his picture) down, back or out to where the stick points
  const C = gbCd, sx = cx - 32 + 30.5, sy = gy - 61 - (gojoLift || 0) + 18.5 + sh, ax = gbArmX(), ay = gbArmY(), m = Math.hypot(ax, ay), th = m < 0.35 ? Math.PI / 2 : Math.atan2(ay, ax), dx = Math.cos(th), dy = Math.sin(th);
  const hx = sx + dx * GB_AR, hy = sy + dy * GB_AR, ex = sx + dx * GB_AR * 0.5 - dy * 2.6, ey = sy + dy * GB_AR * 0.5 + dx * 2.6; C.hx = hx; C.hy = hy; C.hd = th;
  const seg = (x0, y0, x1, y1, w, col) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); ctx.fillStyle = col; for (let i = 0; i <= n; i++) { const u = i / n; ctx.fillRect(Math.round(x0 + (x1 - x0) * u - w / 2), Math.round(y0 + (y1 - y0) * u - w / 2), w, w); } };
  const a0 = ctx.globalAlpha; ctx.globalAlpha = 1;
  seg(sx, sy, ex, ey, 5, '#0f0b14'); seg(ex, ey, hx, hy, 5, '#0f0b14'); seg(sx, sy, ex, ey, 3, '#34321c'); seg(ex, ey, hx, hy, 3, '#2a2818'); seg(hx - dx, hy - dy, hx + dx * 1.5, hy + dy * 1.5, 4, '#0f0b14'); seg(hx - dx * 0.5, hy - dy * 0.5, hx + dx, hy + dy, 3, '#1b1826');
  ctx.globalAlpha = a0;
}
function gbCdStep(now, cx, src) {      // every frame of the mode (gbAura): the stick, the rest zone and the charge, the grab, the throw, the cards that fly, the arm
  const C = gbCd, dt = Math.min(0.05, Math.max(0, (now - (C.last || now)) / 1000)); C.last = now;
  const ax = gbArmX(), ay = gbArmY(), m = Math.hypot(ax, ay), deg = Math.atan2(ay, ax) * 180 / Math.PI, rest = m < 0.35 || (deg >= 50 && deg <= 130), down = m >= 0.5 && deg >= 50 && deg <= 130;      // (rest: the hand is behind his coat; down: the stick is really pushed down, which is what charges the cards)
  C.hist.push({ t: now, y: ay }); while (C.hist.length && now - C.hist[0].t > 150) C.hist.shift();
  if (m >= 0.55) {      // a fast circle (4.4 rad of turning, about 250 degrees, within 1.6 s, the stick out at the edge) = hold a card out, spinning
    const th = Math.atan2(ay, ax); if (C.cth !== null) { let d = th - C.cth; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) <= 1.6) C.cum += d; else C.cah = []; /* a jump of the stick is not a turn */ }
    C.cth = th; C.cah.push({ t: now, a: C.cum }); while (C.cah.length > 1 && now - C.cah[0].t > 1600) C.cah.shift(); C.ca = C.cum - C.cah[0].a;
    if (Math.abs(C.ca) >= 4.4) { C.cah = [{ t: now, a: C.cum }]; C.ca = 0; C.pend = 0; C.wind = 0; if (!C.spin && now >= C.spinAt && vs.ph === 'fight' && !gbSOn() && !gbDOn()) gbSpinStart(now); }
  } else { C.cth = null; C.cah = []; C.ca = 0; }
  if (C.spin) {      // the held card: flick the stick up (after it came back down) to toss it; 4 s and he puts it back
    if (ay > -0.4) C.spin.ok = true;
    if (now - C.spin.t0 > 4000 || vs.ph !== 'fight') { C.hand.push(C.spin.q); C.spin = null; } else if (C.spin.ok && ay < -0.8 && now - C.spin.t0 > 250 && C.arm) gbToss(now);
  }
  if (down) { if (C.restAt < 0) C.restAt = now; C.chgP = Math.min(1, (now - C.restAt) / 2000); if (C.chgP >= 1 && !C.chgDone) { C.chgDone = true; gbCharge(now); } }
  else { C.restAt = -1; C.chgP = 0; C.chgDone = false; }
  if (rest && now - C.wind > 700) C.wind = 0;      // (the stick may cross the middle or the bottom on the swing: the wind-up is kept for 0.7 s)
  if (!C.wind) C.pend = 0;
  if (!rest && C.wasRest && C.hand.length === 0) gbGrab(now);
  C.wasRest = rest;
  if (C.hand.length && !rest && vs.ph === 'fight' && !gbSOn() && !gbCtlAlive() && !C.spin) {
    if (ax < -0.45) { if (!C.wind) C.lowAt = -1e9; C.wind = now; } else if (C.wind && now - C.wind > 700) C.wind = 0;
    else if (C.wind && ax > 0.25) {
      if (ay > 0.35) C.lowAt = now;
      if (now < C.nextAt) C.wind = 0;      // (a swerve in the 0.4 s wait is lost: no throw waits for the wait to end)
      else if (Math.abs(C.ca) < 3) gbRelease(now);
      else { if (!C.pend) C.pend = now; if (now - C.pend > 300) gbRelease(now); }      // (a swing that already turned the stick 3 rad could be the start of a circle: it waits 0.3 s to see)
    }
    if (C.wind && ay > 0.35) C.lowAt = now;
  }
  C.rz = rest ? 1 : 0;
  if (!vs.ph || vs.ph !== 'fight') C.wind = 0;
  if (C.ctl && !C.ctl.fall && now >= (C.ctl.free || 0)) { const p0 = C.ctl.psi; gbSteer(C.ctl, dt, ax, ay); const dp = C.ctl.psi - p0; if (dp && C.ctl.grp) for (const o of C.cards) if (o !== C.ctl && o.grp === C.ctl.grp) o.psi += dp; }      // (a fan is steered as one)
  for (const c of C.cards) {
    if (c.fall) { gbFallCard(now, c, dt); continue; } if (c.toss) { gbTossCard(now, c, dt); continue; }
    if (gbMoveCard(now, c, dt)) c.gone = true; else if (now - c.t0 > GB_CLIFE || c.y >= gy - 2 || c.y < -20 || Math.abs(c.x - wx) > VW / 2 + 6) gbDrop(now, c);      // (a card that is out of time, on the floor, over the top or at the edge of the screen falls from where it is)
  }
  C.cards = C.cards.filter(c => !c.gone);
  if (C.ctl && (!C.cards.includes(C.ctl) || C.ctl.fall)) C.ctl = (C.ctl.grp && C.cards.find(q => q.grp === C.ctl.grp && !q.fall)) || null;
  const sh = src ? GB_SHM.get(src) : undefined; C.arm = sh !== undefined; if (sh !== undefined) gbArmDraw(cx, sh);
}
const GB_SUIT = [['101', '111', '010'], ['010', '111', '010'], ['010', '111', '111'], ['010', '111', '101']];      // (the pip of a card: a heart, a diamond, a spade, a club)
function gbCardImg(chg, i) {      // one poker card, 7 x 10: white, a purple edge (pale when charged) and a pip in the middle (red or black)
  const c = document.createElement('canvas'); c.width = 7; c.height = 10; const q = c.getContext('2d'); q.fillStyle = chg ? '#e6c8ff' : '#9a55ff'; q.fillRect(0, 0, 7, 10); q.fillStyle = '#f8f4ff'; q.fillRect(1, 1, 5, 8);
  q.fillStyle = i % 4 < 2 ? '#d8202c' : '#1b1826'; GB_SUIT[i % 4].forEach((row, y) => { for (let x = 0; x < 3; x++) if (row[x] === '1') q.fillRect(2 + x, 3 + y, 1, 1); }); q.fillStyle = q.fillStyle; q.fillRect(1, 1, 1, 1); q.fillRect(5, 8, 1, 1); return c;
}
const GB_CIMG = [0, 1].map(k => [0, 1, 2, 3].map(i => gbCardImg(!!k, i)));
function gbHud(now, ux, uy) {      // after the health bars: the ten cards under the health bar, with their purple aura; red outline = chosen to be grabbed; a purple line under them while he charges
  if (!gbCardsOn()) return; const C = gbCd, a0 = ctx.globalAlpha; ctx.save(); ctx.translate(ux, uy);
  for (let i = 0; i < GB_CARDS; i++) {
    const x = 6 + i * 9, y = 47, v = C.slots[i], ch = v === 2, pu = 0.5 + 0.5 * Math.sin(now / 220 + i * 0.7);
    if (v) { ctx.globalAlpha = (ch ? 0.55 : 0.3) * (0.6 + 0.4 * pu); ctx.fillStyle = ch ? '#e6c8ff' : '#7a2bff'; ctx.fillRect(x - 1, y - 1, 9, 12); ctx.globalAlpha = 1; ctx.drawImage(GB_CIMG[ch ? 1 : 0][i % 4], x, y); if (ch && ((now / 120 + i) | 0) % 6 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 6, y - 1, 1, 1); } }
    else { ctx.globalAlpha = 0.5; ctx.fillStyle = '#3a3050'; ctx.fillRect(x, y, 7, 1); ctx.fillRect(x, y + 9, 7, 1); ctx.fillRect(x, y, 1, 10); ctx.fillRect(x + 6, y, 1, 10); ctx.globalAlpha = 1; }
    if (C.sel.includes(i) && v) { ctx.fillStyle = '#ff2a2a'; ctx.fillRect(x - 2, y - 2, 11, 1); ctx.fillRect(x - 2, y + 11, 11, 1); ctx.fillRect(x - 2, y - 2, 1, 14); ctx.fillRect(x + 8, y - 2, 1, 14); }
  }
  if (C.chgP > 0 && C.chgP < 1) { ctx.fillStyle = '#241033'; ctx.fillRect(6, 59, 90, 2); ctx.fillStyle = '#b06bff'; ctx.fillRect(6, 59, Math.round(90 * C.chgP), 2); }
  const fw = C.fanAt - now, sw = C.spinAt - now;      // (the waits: pink = the fan, blue = the circle; they fill up and go away when the move is ready)
  if (fw > 0) { ctx.fillStyle = '#241033'; ctx.fillRect(6, 62, 40, 1); ctx.fillStyle = '#ff9ad0'; ctx.fillRect(6, 62, Math.round(40 * Math.max(0, 1 - fw / 2500)), 1); }
  if (sw > 0) { ctx.fillStyle = '#241033'; ctx.fillRect(6, 64, 40, 1); ctx.fillStyle = '#9ad0ff'; ctx.fillRect(6, 64, Math.round(40 * Math.max(0, 1 - sw / 5000)), 1); }
  if (now - C.flashAt < 400) { ctx.globalAlpha = 1 - (now - C.flashAt) / 400; ctx.fillStyle = '#ffffff'; ctx.fillRect(5, 46, 92, 13); }
  ctx.restore(); ctx.globalAlpha = a0;
}
function gbCardsFront(now, cx) {      // in front of the sprites: the cards in his hand (a fan with an aura), the energy he gathers while he charges, the cards that fly
  const C = gbCd, a0 = ctx.globalAlpha;
  if (C.arm && C.hand.length && !C.rz) {
    const th = C.hd, n = C.hand.length, hx = C.hx + Math.cos(th) * 4, hy = C.hy + Math.sin(th) * 4;
    gbDisc(Math.round(hx), Math.round(hy), 9, '#7a2bff', 0.22 + 0.1 * Math.sin(now / 150)); ctx.globalAlpha = 1;
    for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 0.42; ctx.save(); ctx.translate(Math.round(hx), Math.round(hy)); ctx.rotate(th + Math.PI / 2 + off); ctx.drawImage(GB_CIMG[C.hand[k] ? 1 : 0][k % 4], -3, -12); ctx.restore(); }
  }
  if (C.arm && C.spin) {      // the card he holds out, spinning
    const X = Math.round(C.hx + Math.cos(C.hd) * 4), Y = Math.round(C.hy + Math.sin(C.hd) * 4); gbDisc(X, Y, 10, '#7a2bff', 0.25 + 0.1 * Math.sin(now / 90)); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(X, Y); ctx.scale(2 * Math.max(0.2, Math.abs(Math.cos(now / 40))), 2); ctx.drawImage(GB_CIMG[C.spin.q ? 1 : 0][0], -3, -5); ctx.restore();
    ctx.fillStyle = '#e6c8ff'; for (let i = 0; i < 4; i++) { const t = now / 80 + i * 1.57; ctx.fillRect(Math.round(X + Math.cos(t) * 9), Math.round(Y + Math.sin(t) * 7), 1, 1); }
  }
  if (C.arm && C.chgP > 0.05 && C.chgP < 1) {      // the energy he gathers at his hand and round him
    const r = 2 + 8 * C.chgP, X = Math.round(C.hx), Y = Math.round(C.hy); gbDisc(X, Y, r + 2, '#3a1070', 0.3); gbDisc(X, Y, r, '#7a2bff', 0.45); gbDisc(X, Y, Math.max(1, r - 3), '#e6c8ff', 0.7);
    ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const t = now / 100 + i * 1.05, rr = r + 3 + (i % 2) * 2; ctx.fillStyle = i % 2 ? '#e6c8ff' : '#b06bff'; ctx.fillRect(Math.round(X + Math.cos(t) * rr), Math.round(Y + Math.sin(t) * rr * 0.8), 1, 1); }
    if (((now / 300) | 0) !== C.cp) { C.cp = (now / 300) | 0; gbRings.push({ t0: now, x: wx, big: false }); }
  }
  for (const c of C.cards) {
    const X = Math.round(cx + c.x - wx), Y = Math.round(c.y), loose = c.fall || c.toss, spin = loose ? 1 : Math.cos((now - c.t0) / 45), ca = Math.cos(c.psi), sa = Math.sin(c.psi), kz = c.spd ? 1.4 : 1;
    gbDisc(X, Y, c === C.ctl ? 8 : c.rest ? 4 : 6, '#7a2bff', (c === C.ctl ? 0.35 : 0.25) + (c.rest ? 0.1 * Math.sin(now / 200) : 0)); ctx.globalAlpha = 0.5; ctx.fillStyle = '#b06bff'; if (!loose) for (let k = 1; k <= (c.spd ? 6 : 3); k++) ctx.fillRect(Math.round(X - ca * 3.6 * k), Math.round(Y - sa * 3.6 * k), 2, 1);
    ctx.globalAlpha = 1; ctx.save(); ctx.translate(X, Y); ctx.rotate(loose ? c.rot : c.psi); ctx.scale(Math.max(0.25, Math.abs(spin)) * kz, kz); ctx.drawImage(GB_CIMG[c.chg ? 1 : 0][(c.t0 | 0) % 4], -3, -5); ctx.restore();
  }
  ctx.globalAlpha = a0;
}
function gbRideDraw(now, cx) {      // the arm from his shoulder (it turns with his body) to the card, and the card in his hand: spinning, with its aura
  const S = gbS, f = S.fl; if (!f) return; const a0 = ctx.globalAlpha, sx = cx + f.ox, sy = gy - 27 - S.lift + f.oy, X = Math.round(cx + S.x - wx), Y = Math.round(S.y);
  const seg = (x0, y0, x1, y1, w, col) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); ctx.fillStyle = col; for (let i = 0; i <= n; i++) { const u = i / n; ctx.fillRect(Math.round(x0 + (x1 - x0) * u - w / 2), Math.round(y0 + (y1 - y0) * u - w / 2), w, w); } };
  const mx = (sx + X) / 2 - (Y - sy) * 0.06, my = (sy + Y) / 2 + (X - sx) * 0.06; ctx.globalAlpha = 1;
  seg(sx, sy, mx, my, 5, '#0f0b14'); seg(mx, my, X, Y, 5, '#0f0b14'); seg(sx, sy, mx, my, 3, '#34321c'); seg(mx, my, X, Y, 3, '#2a2818');
  gbDisc(X, Y, 10, '#7a2bff', 0.3 + 0.1 * Math.sin(now / 90)); ctx.globalAlpha = 1; ctx.save(); ctx.translate(X, Y); ctx.rotate(S.psi); ctx.scale(1.6 * Math.max(0.3, Math.abs(Math.cos((now - S.t0) / 45))), 1.6); ctx.drawImage(GB_CIMG[S.chg ? 1 : 0][0], -3, -5); ctx.restore();
  seg(X - 2, Y - 1, X + 1, Y + 1, 4, '#0f0b14'); seg(X - 1, Y, X + 1, Y, 2, '#1b1826'); ctx.globalAlpha = a0;      // (the glove closed on the card)
}
(() => {      // the arm stick (the finger on #ajoy), the keys I K J L, and the taps on the cards under the health bar
  const el = $('ajoy'), kn = $('aknob'), cvs = $('game'); if (!el || !kn || !cvs) return; const set = (dx, dy) => { kn.style.setProperty('--kx', dx + 'px'); kn.style.setProperty('--ky', dy + 'px'); };
  const move = e => { const r = el.getBoundingClientRect(), R = r.width * 0.3; let dx = (e.clientX - (r.left + r.width / 2)) / R, dy = (e.clientY - (r.top + r.height / 2)) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } set(dx * R, dy * R); gbArm.x = dx; gbArm.y = dy; };
  const rel = () => { gbArm.id = null; gbArm.x = gbArm.y = 0; el.classList.remove('on'); set(0, 0); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); if (gbArm.id !== null) return; gbArm.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (err) { /* older WebViews */ } el.classList.add('on'); move(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === gbArm.id) move(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, e => { if (e.pointerId === gbArm.id) rel(); }));
  el.addEventListener('contextmenu', e => e.preventDefault());
  const live = () => gbCardsOn() && state === 'play' && !!vs && vs.me === GB_WHO;
  addEventListener('keydown', e => { if (!live()) return; if (e.code === 'KeyI' || e.code === 'KeyK' || e.code === 'KeyJ' || e.code === 'KeyL') { gbArm.keys[e.code] = true; e.stopImmediatePropagation(); e.preventDefault(); } else if (e.code === 'KeyB' || e.code === 'KeyV' || e.code === 'KeyH' || e.code === 'KeyF') e.stopImmediatePropagation(); }, true);
  addEventListener('keyup', e => { if (e.code === 'KeyI' || e.code === 'KeyK' || e.code === 'KeyJ' || e.code === 'KeyL') { if (gbArm.keys[e.code]) { delete gbArm.keys[e.code]; e.stopImmediatePropagation(); } } }, true);
  cvs.addEventListener('pointerdown', e => {
    if (!live()) return; const r = cvs.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width, y = (e.clientY - r.top) * VH / r.height; if (y < 43 || y > 61) return;
    const i = Math.floor((x - 6) / 9); if (i < 0 || i >= GB_CARDS || !gbCd.slots[i]) return; const at = gbCd.sel.indexOf(i);
    if (at >= 0) gbCd.sel.splice(at, 1); else { gbCd.sel.push(i); if (gbCd.sel.length > 3) gbCd.sel.shift(); }
  });
})();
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
function gbAura(now, cx, src) {
  gbGhosts(now, cx);
  if (gbCd.on && gbCd.vs !== vs) gbCardsSet(false, now);
  if (gbRd.on && gbRd.vs !== vs) gbRodSet(false, now);
  gbRSrc = src; gbWaveStep(now);
  if (gbCardsOn()) gbCdStep(now, cx, src);
  { const dn = flDirNow(); if (dn) { flDir = dn; flDirAt = now; } const lb = $('lapl'), lt = GB_SPK[gbSpKind()]; if (lb && lb.innerHTML !== lt) lb.innerHTML = lt; const cl = $('cel'), ct = gbRodOn() ? 'ROD<br>ON' : gbCd.on ? 'CARDS<br>ON' : 'CARDS'; if (cl && cl.innerHTML !== ct) cl.innerHTML = ct; const dl = $('doml'), dt = vs && vs.gbUlt ? 'ULTI<br>USED' : 'ULTI<br>MATE'; if (dl && dl.innerHTML !== dt) dl.innerHTML = dt; if (gbRodOn()) { const al = $('atkl'), at = now < gbM1.until ? (gbM1.n === 0 ? 'LUNGE' : 'SLAM') : 'SLAM'; if (al && al.textContent !== at) al.textContent = at; } }      // (v1.301 the BLUE button says what a press would start now)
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

