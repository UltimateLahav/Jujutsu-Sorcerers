// ================================================================ v1.315 MAGNETO, A FIGHTER OF TRAINING (this file is spliced into the page by the build, before the FACING part; the build puts the strip of his pictures, tools/magneto_sheet.png (drawn by tools/magneto_game.py), in as MG_PNG)
// The user: "Add him as a character can only move for now and his his idle is how looking forward" (asked: he stands in profile looking towards the enemy, like the others; TRAINING only like Gambit and Flash). He is the fighter slot cu9 of the custom engine: 22 pictures of 64 x 64 in one strip: 12 IDLE (a loop of 1 s at 12 a second: a breath, the cape, the hem of the robe and the hair sway, one blink), 10 WALK (a loop of two steps at wf a second: the feet go back and forth under the long robe, the cape trails, the near arm swings, a bob). He walks at 46 px/s forwards and 40 backwards; there is no jump, no crouch, no blow, no block: every button is hidden (body.mg) and only the stick works. His middle is column 32 and his soles are on row 61, like everyone's.
const MG_WHO = 'cu9', MG_N = 12, MG_WK = 10, MG_PNG = '/*__MG_PNG__*/';
let mgUI = false;      // (is his HUD on: the buttons are hidden, see tick)
NAMES[MG_WHO] = 'MAGNETO'; CEC[MG_WHO] = ['#2a0a14', '#ff3a4a', '#ffd0d4', '#ff7a86'];      // (his name on the HUD and his energy bar: the red of his robe)
(() => {
  const a = new Image(); a.onload = () => {
    const cut = (n, k0) => Array.from({ length: n }, (_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(a, (k0 + i) * 64, 0, 64, 64, 0, 0, 64, 64); return c; });
    const frames = cut(MG_N, 0), walk = cut(MG_WK, MG_N);
    const body = cuWiden(frames.map(c => cuSpan(suAlpha(c), r => r - 1))), hs = Object.values(body).map(v => v[1]).sort((x, y) => x - y);      // (the widest every row of his idle pictures gets: his body in the hitboxes of the enemy's blows, and the middle of the rows' reach for the push)
    CU_GAME[9] = { name: 'MAGNETO', frames, walk, jump: [], cr: [], ci: [], cj: [], jc: [], crMs: 60, hu: [], ko: [], bl: [], df: [], db: [], atk: [], an: [], rdy: [], cl: [], ev: [], set: [], vfx: [], vxs: [], tipAll: [], body, push: Math.max(6, hs.length ? hs[hs.length >> 1] : 6), cs: null, wf: 12, mg: true, st: { ...cuStats(null), fw: 46, bk: 40, cw: 0 } };      // (no wbk: customScene plays the walk backward when he walks back; no jump, so the stick up does nothing; no crouch list, so the stick down does nothing; 12 pictures a second: a step of his feet lasts 0.4 s, about the speed he walks)
  };
  a.src = MG_PNG;
})();
