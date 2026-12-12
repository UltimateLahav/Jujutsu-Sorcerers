// ================================================================ v1.280 FLASH, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/flash_sheet.png (drawn by tools/flash_game.py from the approved art, art/flash_v6.svg), in as FL_PNG)
// The user: "add him as a character but he has an idle anim and can walk, normal speed and everything"; asked, he chose: TRAINING only, a READY BOUNCE idle, a PLAIN walk (no effects). He is the fighter slot cu8 of the custom engine (customScene draws him, the enemy, the HUD and the effects are the shared ones). Everything he cannot do is an empty list, which customScene reads as "not there": no jump, crouch, block, dash, hurt, K.O. or blows; the stick is on, every button is hidden (see the CSS of body.fl, toggled in tick). The fighter screen lets him fight in TRAINING only, as your fighter (fsWhy).
// His pictures: 26 of 64 x 64 in one strip: 16 IDLE (a loop of 1.3 s at 12 a second: the knees dip and rise twice, the fists bob), 10 WALK (a loop at wf a second: 5 pictures with a foot planted, 5 swinging). His middle is column 32 and his soles are on row 62, like everyone's. The walk is "normal speed": 56 px/s forward and 38 back, what the other fighters have (the stats list says "THEY HAVE 56" and "THEY HAVE 38"); wf 20 pictures a second: the planted foot moves back 2.8 px a picture, which is 56 px/s, so the feet do not slide going forward.
const FL_WHO = 'cu8', FL_N = 16, FL_WK = 10, FL_PNG = '/*__FL_PNG__*/';
let flUI = false;      // (is his HUD on: the buttons are hidden, see tick)
NAMES[FL_WHO] = 'FLASH'; CEC[FL_WHO] = ['#3a0707', '#ff3b2b', '#ffe98a', '#ff7a3a'];      // (his name on the HUD and his energy bar: the red and gold of his suit)
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(FL_N, 0), walk = cut(FL_WK, FL_N);
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push)
    CU_GAME[8] = { name: 'FLASH', frames, walk, jump: [], cr: [], ci: [], cj: [], jc: [], crMs: 60, hu: [], ko: [], bl: [], df: [], db: [], atk: [], an: [], rdy: [], cl: [], ev: [], set: [], vfx: [], vxs: [], tipAll: [], body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 20, st: { ...cuStats(null), fw: 56, bk: 38, cw: 0 } };      // (no wbk: customScene plays the walk backward when he walks back; no jump, so the stick up does nothing; no crouch list, so the stick down does nothing)
  };
  a.src = FL_PNG;
})();

