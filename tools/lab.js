// ================================================================ v1.244 CURSED LAB, REMADE IN v1.262, HAIRSTYLES IN v1.263, 80 STYLES AND EXTRAS IN v1.264, CLOTHES IN v1.265, FACE AND BODY IN v1.266, SHADOW SUMMON IN v1.267, CONTINUE + M1 COMBO IN v1.268, 25 PUNCHES IN v1.269
// The user (v1.269): 'Add 20 more punching animations so make them really good, ask me 4 questions max'. Answers: a MIX (7 boxing, 7 martial arts, 6 heavy), a PICK LIST WITH PICTURES (tap a step, a list of all 25 with a small picture of each), each punch with ITS OWN arm path, body (lean, step, crouch) and EFFECT (swoosh and spark shapes), GROUNDED + A FEW LEAPS (superman punch, ground pound, dragon fist, double slam). A punch is now data: entries (an arm each, with its own timing and start: ONE-TWO and DOUBLE JAB hit twice, DOUBLE PALM and the slams use both arms) + body numbers at five moments (lean, step, crouch dp, jump jy) + fx (spark kind, colours, trail, shake). The pose has a new number dy (the hip goes down), so a crouch bends the knees.
// The user (v1.268): 'add after I finish with the character design an option to continue ... remove the UI of power and add it where the next UI part appears, which removes all the character designs / clothes and adds the power, also add a M1 option ... 1 to 5 which is how many M1 punches the combo will be, also add 1 punching animation to choose for punches 1 to 5 ..., the first punch will be a right hook'. Built with the defaults (the user had not answered the questions): CONTINUE under the design tabs opens a second screen (no tabs, no colours) with the POWER card and the M1 card; M1: 1 - 5 punches (4 at first), each step has a punch to tap through RIGHT HOOK / LEFT JAB / LEFT HOOK / UPPERCUT / HEAVY CROSS (step 1 is always the right hook; 2 - 5 start as jab, left hook, uppercut, heavy cross), TEST M1 COMBO plays it on him in the lab (a guard, the arm, the lean, the step, a swoosh and a spark); kept in js_lab2 as m1n / m1s.
// The user (v1.267): 'We need abilities so what do we add?' (I listed 13 ideas), then 'Add number 3' = SHADOW SUMMON. Answers: LAB PREVIEW ONLY (it cannot be used in a fight yet), 2 shadow copies for 8 seconds (cooldown 15 s), a little dependent on the body (slim = faster, muscular / heavy = harder hits, tall = longer), only number 3 but 'make it look good as if its a normal official character from the actual playable roster' (so: a roster-style ability card with stats, a charge / rise / fight / dissolve animation with sounds, copies drawn from the user's own figure).
// The user (v1.262): "I want you to remake the cursed lab so remove all options and make a plain sprite a normal human in the game style that you can only see when you open the cursed lab". Answers: a young man with a switch to a young woman (her features clear: hair, chest, bottom), just look at him, remove the old code and erase the old saved fighters.
// The user (v1.263): "Now make 20 different hairstyles to choose for men and woman on the side, a stand 90 degrees up rectangle showing the head with hair but make it accurate to real life and actual hairstyles". Answers: 20 for men + 20 for women (the list changes with the switch), an upright box with a scrolling list of the 20 small heads (tap the one you want), the heads in side view like his body only bigger (his body in the middle shows the same hair), natural + fun colours (13).
// The user (v1.264): "Add 20 more options from real life to each gender make it look much better and let the user customize their skin color". Answers: 20 more hairstyles for each (40 + 40) AND a separate picker of extras (beards, glasses, hats, earrings), 14 skin colours (10 real ones + 4 fun ones, a HAIR / SKIN switch above the swatches), more hair detail (strands, shine, highlights, shadows: labFin works on the finished pixels of every style).
// The user (v1.266): "Add number 3 and ask questions" (number 3 of my ideas: a face and body tab). Answers: FACE = eyes, eyebrows and mouth, scars / freckles / moles, face marks and tattoos; BODY = body type, height, chest / shoulders / waist steps, age look; two new tabs FACE and BODY; all 80 outfits must fit every body.
// The user (v1.265): "now make multiple clothes such as jujutsu sorcerers uniform or just casual uniforms, make shit like that make 40 for each gender". Answers: a mix (10 Jujutsu-style, 10 casual, 10 real uniforms, 10 formal / traditional for each sex), a CLOTHES tab next to HAIR and EXTRAS with small full-body pictures and the name, fixed colours (no colour picker), and capes / long coats and gloves / scarves / ties / bags as a GEAR tab (no shoe picker: the shoes belong to the outfit).
// WHAT IS LEFT: the CURSED LAB card of the mode screen opens a screen with one human (a young man or a young woman, in the TOKYO UNIFORM at first; a plain face and body) standing in his frame, breathing and blinking; on the left the upright box with the tabs HAIR (the 40 hairstyles of him or of her), EXTRAS (12 for the head), CLOTHES (40 outfits, shown as whole bodies), GEAR (capes, coats, neckwear, gloves, bags), FACE (eyes, eyebrows, mouth, freckles / moles / scars, face marks and tattoos) BODY (type, height, age look, chest, shoulders, waist: whole bodies) and POWER (the card of the cursed technique SHADOW SUMMON with a button that plays it on the figure: a preview only), on the right the 13 hair colours, the 14 skin tones and the 10 eye colours, under him the switch man / woman and BACK. Nothing else: the premade fighters, the body / gear / power options, the techniques, the traits, the five saved slots, FIGHT and MAP of v1.244 / v1.245 are gone (tools/labav.js too), and so are their hooks in heian.js, custom.js, mvcd.js and template.html. The five old saves (key js_lab) are erased when the game starts. The choice of each sex (hairstyle, colour, skin, extras, gear, outfit, face, body) is kept in the key js_lab2.
// HIS PICTURE is drawn at run time with the shaded capsules of c15MegKit (the same look as the people of the street, Goku, Iron Man and Ranos: tools/megumi.js, chap4e.js), side view facing right like every fighter, on a canvas of 72 x 104 with the soles on row 99 and the middle of him on column 34; the pose is the pose of c4xRig (hip, lean, head, arms [{ al, el }], legs [{ ax, ay, a }]) so he can be moved later. labHuman(pose) is cached by the numbers of the pose (c4xCv).
// A POSE: sx 0 man / 1 woman, hs (0 - 39: the hairstyle), hc (0 - 12: the colour), sk (0 - 13: the skin), xm (the bit mask of the extras and the gear), cl (0 - 39: the outfit), ex 'calm' / 'blink', br (0 - 1: the breath, the chest moves with it), and the numbers of c4xRig.
// THE HAIR: every style is a function that draws with the tools of labCtx in the units of the head (x forward, y down, 1 unit = 1 pixel on his body and 2 pixels in the list, so the same function gives the small head of the body and the bigger head of the list): one for the hair behind the body (long hair, a ponytail, a braid) and one for the hair on the head; flat colour with the dark outline and a few lighter / darker strokes, like the hair of the other people of the game; short cuts have a taper of dots over the skin (the fade).
const LABH = { W: 72, H: 104, GY: 99, cx: 34, L1: 22.2, L2: 21.4, LT: 27.5, UA: 15.2, FA: 13.4, AH: 3.4 }, LABW = { ...LABH, L1: 21.0, L2: 20.2, LT: 26.2, UA: 14.4, FA: 12.8 };      // (the sizes of him and of her: she is a little shorter than he is)
const LABC = { sole: '#34343f', white: '#f4f1ea', dark: '#1d1713', lip: '#c0585e' };
const LABHC = [['BLACK', '#1d1b22'], ['DARK BROWN', '#3b2b20'], ['BROWN', '#6b4a30'], ['AUBURN', '#8a3f26'], ['GINGER', '#c4622a'], ['BLONDE', '#dcb85c'], ['GREY', '#9a9aa6'], ['WHITE', '#dcdbe6'], ['BLUE', '#2f6fe0'], ['PINK', '#e86aa8'], ['GREEN', '#2fae5a'], ['PURPLE', '#8a4fd0'], ['RED', '#d02a35']];      // (the natural ones, then the fun ones)
const LABSK = [['PORCELAIN', '#f6dccb'], ['FAIR', '#f0c8a8'], ['LIGHT', '#e8b08a'], ['OLIVE', '#d29d6c'], ['TAN', '#c08458'], ['CARAMEL', '#a66a40'], ['BROWN', '#855031'], ['DARK BROWN', '#643a25'], ['DEEP', '#47281b'], ['EBONY', '#34201a'], ['BLUE', '#7aa8e8'], ['GREEN', '#7cc77c'], ['PURPLE', '#b090e0'], ['GREY', '#a4a4b4']], labSkI = n => Math.max(0, Math.min(LABSK.length - 1, n | 0));      // (the skin colours: ten real ones from very light to very dark, then four fun ones)
const LAB_KEY = 'js_lab2', LAB = { sex: 0, hs: [4, 5], hc: [1, 1], sk: [2, 2], ex: [0, 0], cl: [0, 0], fc: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], bd: [[1, 1, 1, 2, 2, 2], [1, 1, 1, 2, 2, 2]], tab: 0, ctab: 0, step: 0, m1n: 4, m1s: [0, 1, 2, 3, 4] }, LABTW = 46, LABTH = 56, LABTX = 29, LABTY = 26, LABBAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];      // (the list heads are LABTW x LABTH pixels, the middle of the head at LABTX, LABTY; LABBAY: the pattern of the dots of a fade)
const labSkM = {};
const labM = sk => { const i = labSkI(sk); return labSkM[i] || (labSkM[i] = { sk: c4M(LABSK[i][1]), skF: c4M(LABSK[i][1], 0.1), skx: LABSK[i][1] }); };      // (the materials of the skin colour number sk; the clothes have their own: labOutfit)
const labRnd = (x, y, s) => { let h = Math.imul(x ^ Math.imul(y, 0x9E3779B1), 0x85EBCA6B) ^ s; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; return (h >>> 0) % 1000 / 1000; };      // (the same number for the same pixel: the speckles of the afro do not flicker)
const labMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function labCtx(p, hx, hy, k, hc, w, M, gr) {      // the tools to draw hair on the head whose middle is (hx, hy): k pixels to a unit of the head
  const hb = (LABHC[hc] || LABHC[1])[1], hex = gr ? labMix(hb, '#cfcfd8', gr) : hb, Mh = c4M(hex), K = c4K, flat = c => Object.assign([c, c, c, c], { o: Mh.o }), rx = w ? 5.4 : 5.7, ry = w ? 5.8 : 6.0;
  const lum = (0.2126 * parseInt(hex.slice(1, 3), 16) + 0.7152 * parseInt(hex.slice(3, 5), 16) + 0.0722 * parseInt(hex.slice(5, 7), 16)) / 255, tc = flat(K(lum < 0.3 ? '#a49ab4' : '#2a2630'));      // (the hair tie: light on dark hair, dark on light hair)
  const E = (x, y, a, b) => c4ell(hx + x * k, hy + y * k, a * k, b * k), C = (a, b, c, d, r, s = r) => c4cap(hx + a * k, hy + b * k, hx + c * k, hy + d * k, r * k, s * k);
  const cl = (sh, hl, ny, hxx = -1.8, sl = 0.3) => c4clip(sh, (x, y) => (x < hx + hxx * k || y < hy + (hl + sl * (4.6 - (x - hx) / k)) * k) && y < hy + ny * k);      // (keeps the face free: hair behind x = hxx, or above the hairline that rises from hl at the forehead to the sideburn; not lower than ny)
  const H = {
    p, k, w, hx, hy, Mh, skm: (M || labM(2)).sk, skx: (M || labM(2)).skx, hex, hl: K(labMix(hex, '#ffeed2', 0.27)), sd: Mh[1], dk: Mh[0], E, C, U: c4uni, cl,
    cy: (sh, ym) => c4clip(sh, (x, y) => y < hy + ym * k),
    cs: (sh, f) => c4clip(sh, (x, y) => f((x - hx) / k, (y - hy) / k)),      // (a clip with a test in the units of the head: f(x, y) true = keep)
    top: (t, hl, ny, hxx) => cl(E(-0.4, -0.8, rx + t, ry + t), hl, ny, hxx),      // (the hair over the skull, t thick)
    f: sh => p.put(sh, Mh, 2), fb: sh => p.put(sh, flat(Mh[1]), 2), L: sh => p.put(sh, Mh, 0),      // (flat + outline, darker (behind) + outline, shaded + outline)
    st(x0, y0, x1, y1, c) { const a = [hx + x0 * k, hy + y0 * k], b = [hx + x1 * k, hy + y1 * k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1; for (let j = 0; j <= n; j++) { const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n); if (c === H.hl && labRnd(x, y, 5) < 0.34) continue; p.px(x, y, c); } },      // (a stroke; the light ones are broken, like strands that catch the light)
    sn(c, ...v) { for (let i = 0; i + 3 < v.length; i += 4) H.st(v[i], v[i + 1], v[i + 2], v[i + 3], c); },      // (strokes: x0, y0, x1, y1 ...)
    dith(sh, d0, d1, y0, y1, c = Mh[2], ph = 0) {      // dots of the hair colour over the shape (bare skin between them): dense (d0) at the height y0, thin (d1) at y1
      const ya = hy + y0 * k, yb = hy + y1 * k;
      for (let y = Math.max(Math.floor(sh.b[1]), Math.ceil(ya - 0.5)); y <= Math.min(Math.ceil(sh.b[3]), Math.floor(yb - 0.5)); y++) for (let x = Math.floor(sh.b[0]); x <= Math.ceil(sh.b[2]); x++) if (sh.f(x + 0.5, y + 0.5) && (ph > 7 ? labRnd(x, y, ph) : (LABBAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 + (labRnd(x, y, 3) - 0.5) * 0.4) < d0 + (d1 - d0) * Math.max(0, Math.min(1, (y + 0.5 - ya) / (yb - ya)))) p.px(x, y, c);
    },
    tap(y0, y1, d0, d1, xm = -1.2) { H.dith(c4clip(E(-0.4, -0.8, rx + 0.2, ry + 0.2), (x) => x < hx + xm * k), d0, d1, y0, y1); },      // (the short back and sides: a fade of dots over the skull behind the face)
    spk(cx, cy, a, b, angs, len, r, lean) { return angs.map(g => { const q = g * Math.PI / 180, bx = cx + a * Math.cos(q), by = cy + b * Math.sin(q), vx = lean * Math.cos(q), vy = lean * Math.sin(q) - (1 - lean), m = Math.hypot(vx, vy) || 1; return C(bx, by, bx + vx / m * len, by + vy / m * len, r, 0.3); }); },      // (spikes round an ellipse: lean 1 outwards, 0 straight up)
    tie(x, y, r = 1.2) { p.put(E(x, y, r, r * 0.38), tc, 3); },      // (the hair tie: a thin band)
    cloud(v, hl, ny, hxx, b) { const q = v.map(([x, y, r]) => cl(E(x, y, r, r), hl, ny, hxx)); p.put(c4uni(...(b ? [cl(E(...b), hl, ny, hxx), ...q] : q)), Mh, 2); for (const s of q) p.put(s, Mh, 1); },      // (curls: one outline round all the balls [x, y, r] (and the flat base b = [x, y, rx, ry]), each ball shaded)
    brd(v, r = 1.8, sp = 1.6) {      // a braid along the points v = [x, y, x, y ...]: the plait with the marks where the strands cross
      const n = v.length / 2 - 1, s = []; for (let i = 0; i < n; i++) s.push(C(v[i * 2], v[i * 2 + 1], v[i * 2 + 2], v[i * 2 + 3], r)); p.put(c4uni(...s), Mh, 2); let q = 0;
      for (let i = 0; i < n; i++) { const x = v[i * 2], y = v[i * 2 + 1], dx = v[i * 2 + 2] - x, dy = v[i * 2 + 3] - y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; for (let t = 0.7; t < l - 0.3; t += sp, q++) { const cx = x + ux * t, cy = y + uy * t, s2 = q % 2 ? 1 : -1; H.st(cx - uy * r * 0.8 - ux * s2 * 0.7, cy + ux * r * 0.8 - uy * s2 * 0.7, cx + uy * r * 0.8 + ux * s2 * 0.7, cy - ux * r * 0.8 + uy * s2 * 0.7, q % 2 ? Mh[1] : H.hl); } }
    },
    stm(sh, c, ...v) { for (let i = 0; i + 3 < v.length; i += 4) { const a = [hx + v[i] * k, hy + v[i + 1] * k], b = [hx + v[i + 2] * k, hy + v[i + 3] * k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1; for (let j = 0; j <= n; j++) { const x = Math.round(a[0] + (b[0] - a[0]) * j / n), y = Math.round(a[1] + (b[1] - a[1]) * j / n); if (sh.f(x + 0.5, y + 0.5)) p.px(x, y, c); } } },      // (strokes drawn only where they are inside the shape sh: waves over the scalp)
    sh(s) { const t = H.skm[3]; p.put(s, Object.assign([t, t, t, t], { o: H.skm.o }), 3); },      // (a shine on bare skin: the lightest tone of the skin, flat, no outline)
    ring(x, y, a, b, t, c, sq) { const th = Math.max(1 / k, t); for (let j = Math.floor(hy + (y - b - 1) * k); j <= Math.ceil(hy + (y + b + 1) * k); j++) for (let i = Math.floor(hx + (x - a - 1) * k); i <= Math.ceil(hx + (x + a + 1) * k); i++) { const dx = ((i + 0.5 - hx) / k - x) / a, dy = ((j + 0.5 - hy) / k - y) / b, d = sq ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy); if (d <= 1 && d > 1 - th / Math.min(a, b)) p.px(i, j, c); } },      // (a frame round (x, y), an ellipse or with sq a box, t units thick: the glasses)
    cut(v) { const y1 = Math.min(p.h, Math.floor(hy + v * k)); if (y1 > 0) p.g.fill(0, 0, y1 * p.w); },      // (the rows above the line v are cleared: the hair under a hat does not stick out above it)
  };
  return H;
}
// the 40 styles of him and the 40 of her (the first 20 of each are those of v1.263, the others v1.264): [name, 1 if the ear is drawn over the hair (0: the hair covers it), the hair behind the body or 0, the hair on the head, 0 if the finish (labFin) must not touch it: curls, dots]
const labRope = (H, x, y, len, sway, r, f) => {      // a lock of dreadlocks from (x, y) hanging len down, swaying by `sway`: two capsules with a dark mark across every 2.4 units
  const mx = x + sway * 0.6, ex = x + sway; f(H.U(H.C(x, y, mx, y + len * 0.5, r, r * 0.95), H.C(mx, y + len * 0.5, ex, y + len, r * 0.95, r * 0.7)));
  for (let t = 1.2; t < len - 0.6; t += 2.4) { const u = t / len, cx = u < 0.5 ? x + (mx - x) * u * 2 : mx + (ex - mx) * (u - 0.5) * 2; H.st(cx - r * 0.8, y + t, cx + r * 0.8, y + t + 0.6, H.sd); }
};
const LABMS = [
  ['BUZZ CUT', 1, 0, H => { const t = H.top(0.25, -3.6, 2.9, -1.4); H.dith(t, 1, 0.12, -6.8, 2.9, H.sd, 9); H.dith(t, 0.38, 0.04, -6.8, 2.9, undefined, 12); }],
  ['CREW CUT', 1, 0, H => { H.f(H.top(1.1, -3.9, -2.2)); H.tap(-2.8, 2.9, 0.92, 0.08); H.sn(H.hl, 0.4, -7.6, 3, -6.9, -3.4, -6.9, -4.6, -5.6); }],
  ['CAESAR CUT', 1, 0, H => { H.f(H.U(H.top(1.0, -3.4, -2.2), H.cy(H.E(2.6, -4.4, 3.6, 1.9), -2.9))); H.tap(-2.8, 2.9, 0.9, 0.08); H.sn(H.hl, 0.6, -7.5, 3, -6.6, 1.5, -5.4, 4.2, -4.4); }],
  ['IVY LEAGUE', 1, 0, H => { H.f(H.U(H.top(1.6, -3.7, -2.0), H.cl(H.E(2.7, -5.7, 3.0, 2.0), -3.7, 9))); H.tap(-2.4, 2.9, 0.85, 0.1); H.st(0.8, -7.4, 2.8, -4.6, H.dk); H.sn(H.hl, 1.2, -8, 4, -7.2, 3.6, -6, 5.2, -4.8, -2.4, -7.4, -4.4, -6.4); }],
  ['SIDE PART', 1, 0, H => { H.f(H.U(H.top(1.9, -3.8, -1.2), H.cl(H.E(2.2, -5.6, 2.8, 2.0), -3.8, 9))); H.tap(-1.6, 2.9, 0.9, 0.08); H.st(0.8, -8, 3.4, -4.6, H.dk); H.sn(H.hl, 3.6, -6.8, 5, -5.4, 0, -8.2, 3, -7.6, -3, -7.6, -1.6, -8.2); H.sn(H.sd, -2, -5, -3.6, -3.4); }],
  ['SLICK BACK', 1, 0, H => { H.f(H.U(H.top(1.7, -4.9, -0.2), H.cl(H.E(-5.2, -0.6, 2.2, 3.0), -4.9, 2.4, -1.8))); H.tap(0.2, 2.9, 0.6, 0.05); H.sn(H.hl, 4, -6.6, -0.6, -8.2, 3.4, -5.4, -2.6, -7.6, 2.2, -4.4, -4.6, -6.4); H.sn(H.sd, 1, -3.6, -5, -2.4); }],
  ['POMPADOUR', 1, 0, H => { H.f(H.U(H.top(1.5, -3.7, -2.0), H.cl(H.E(3.0, -7.2, 4.6, 3.2), -3.7, 9))); H.tap(-2.2, 2.9, 0.85, 0.08); H.sn(H.hl, 6.2, -7.2, 2.6, -9.8, 5.2, -5.8, 0.4, -9.2, -0.8, -7.6, -3.4, -7.2); H.sn(H.sd, 6.4, -5, 4.2, -4.2); }],
  ['QUIFF', 1, 0, H => { H.f(H.U(H.top(1.4, -3.7, -2.0), H.cl(H.E(3.6, -6.5, 3.3, 2.4), -3.7, 9))); H.tap(-2.2, 2.9, 0.85, 0.08); H.sn(H.hl, 5.8, -7, 3.2, -8.6, 4.6, -5.6, 1.2, -8.2, -1.6, -8, -4, -6.6); }],
  ['UNDERCUT', 1, 0, H => { H.f(H.U(H.top(2.0, -4.4, -3.0), H.cl(H.E(1.0, -6.4, 4.4, 2.6), -4.4, 9), H.cy(H.E(-5.4, -2.8, 2.4, 2.4), -0.8))); H.tap(-3.2, 2.9, 0.3, 0.02, -1.0); H.sn(H.hl, 4.4, -7, -1, -8.8, 3, -6.2, -3.6, -7.6, 0, -5.4, -5, -5.8); H.sn(H.sd, 1.8, -4.6, -4.6, -4.4); }],
  ['HIGH FADE', 1, 0, H => { H.f(H.U(H.top(1.3, -3.9, -4.0), ...H.spk(-0.4, -2.6, 4.6, 3.6, [-30, -55, -80, -105, -130], 2.8, 1.5, 0.35))); H.tap(-4.2, 1.8, 0.95, 0, -1.0); H.sn(H.hl, 3, -7.4, 4.6, -6.2, -0.4, -8.6, 1.6, -8, -3.4, -7.6, -4.8, -6.6); }],
  ['SPIKY', 1, 0, H => { H.f(H.U(H.top(0.9, -3.6, -2.4), ...H.spk(-0.8, -2.6, 4.8, 3.8, [-165, -148, -130, -112, -94, -76, -58, -40], 5.4, 1.9, 0.75))); H.tap(-2.4, 2.9, 0.85, 0.08); H.sn(H.hl, 2.6, -9.4, 3.8, -7.4, -1.2, -11, -0.8, -8.4, -4.4, -9.4, -3.4, -7.4); }],
  ['MESSY FRINGE', 1, 0, H => { H.f(H.U(H.top(2.0, -3.4, -0.6), H.C(0.2, -5.8, 3.0, -2.6, 1.3, 0.4), H.C(2.2, -6.0, 5.2, -3.4, 1.2, 0.4), H.C(-1.6, -6.0, 1.2, -2.8, 1.2, 0.3), H.C(-5.6, -1.4, -6.8, 2.6, 1.4, 0.4), H.C(-3.8, -0.6, -4.6, 3.8, 1.3, 0.4), H.C(-1.8, -3.4, -2.4, 0.4, 1.3, 0.5))); H.sn(H.hl, 3, -7.4, 5, -6, 0, -7.8, 2, -6.8, -2.6, -7.2, -3.6, -6); H.sn(H.sd, 0.8, -4.6, 2, -3.4, -4, -2, -4.8, 1.2); }],
  ['CURTAINS', 0, 0, H => { H.f(H.U(H.top(2.0, -4.0, 3.0, -0.2), H.C(3.4, -4.8, 1.0, 1.4, 1.7, 0.9))); H.sn(H.hl, 0.6, -8, 4.6, -4.8, -1.6, -7.4, 2.4, -3.6, -3.6, -4.8, -2, -1); H.sn(H.sd, -0.2, -6.4, 2.6, -2, -3.8, -2.4, -3.4, 1.8); }],
  ['CURLY TOP', 1, 0, H => { H.tap(-1.6, 2.9, 0.8, 0.05); H.cloud([[-6, -1.6, 1.6], [-5.6, -3.6, 1.8], [-4.4, -5.6, 1.9], [-2.6, -7, 2], [-0.4, -7.6, 2], [1.6, -7, 1.9], [3.4, -5.8, 1.8], [4.6, -4.2, 1.5], [-3.8, -2.6, 2.2], [-1.6, -5, 2.2], [0.8, -4.6, 2.1], [2.8, -3.8, 1.5]], -3.7, 2.4, -1.8, [-0.8, -4.6, 5.2, 3.2]); }],
  ['AFRO', 0, 0, H => { const v = []; for (let a = -245; a <= 55; a += 17) { const q = a * Math.PI / 180; v.push([-1.8 + 6.5 * Math.cos(q), -3.4 + 6.1 * Math.sin(q), 2.3]); } H.cloud(v, -3.7, 7, -0.6, [-1.8, -3.4, 6.4, 6.0]); const b = H.cl(H.E(-1.8, -3.4, 5.4, 5.0), -3.7, 7, -0.6); H.dith(b, 0.22, 0.22, -9, 4, H.hl, 9); H.dith(b, 0.2, 0.2, -9, 4, H.sd, 10); }],
  ['WAVY SURFER', 0, H => H.fb(H.U(H.C(-4.8, 0.4, -5.6, 5.6, 3.4, 3.0), H.C(-5.6, 5.6, -4.6, 9, 3.0, 2.2))), H => { H.f(H.U(H.top(2.3, -3.8, 3.0, -1.2), H.C(0.6, -5.8, 4.8, -3.7, 1.8, 1.0), H.C(-3, 0.5, -2.4, 3.6, 3.0, 2.4))); H.sn(H.hl, 3.4, -7, 5, -5.2, -0.4, -8.4, 2.6, -7.6, -3.8, -6.2, -2.2, -7.4); H.sn(H.sd, -2.6, -3, -3.6, 1.6, -4.6, -2.2, -5, 2, -3.4, 2, -2.4, 4, -2.4, 4, -3.4, 6); }],
  ['LONG HAIR', 0, H => H.fb(H.C(-5, -1, -4.6, 20, 4.4, 3.6)), H => { H.f(H.U(H.top(2.0, -3.8, 6, -0.4), H.C(-3.4, -1, -2.4, 13, 3.6, 2.6), H.C(0.4, -5.9, 4.8, -3.6, 2.0, 1.0))); H.sn(H.hl, 3.6, -7, 5, -5.2, 0, -8.2, 3, -7.4, -3, -5, -2, 3, -3, 6, -2.4, 11); H.sn(H.sd, -1.4, -2, -1.6, 8, -4.2, -1, -4, 10); }],
  ['MULLET', 1, H => H.fb(H.C(-5.4, 0.4, -6.6, 10.5, 3.0, 2.0)), H => { H.f(H.U(H.top(1.7, -3.8, 0.6, -1.4), H.C(0.6, -5.6, 3.4, -3.0, 1.2, 0.4), H.C(2.4, -5.8, 5.0, -3.4, 1.1, 0.4))); H.sn(H.hl, 2.6, -7.8, 4.6, -6.2, -1.6, -8, 1, -8.2, -4.6, -6, -5.4, -3); H.sn(H.sd, -3.6, 0.4, -4, 3); }],
  ['MAN BUN', 1, 0, H => { H.L(H.E(-3.6, -8.4, 3.0, 3.0)); H.f(H.top(1.0, -4.8, -0.6)); H.tie(-3.4, -6, 1.8); H.tap(-1.0, 2.9, 0.8, 0.05); H.sn(H.hl, 4, -6.4, 0, -8, 2, -5.6, -2, -7.4, -3.4, -9.6, -2.6, -10.2); }],
  ['MOHAWK', 1, 0, H => { H.f(H.U(H.top(0.4, -3.9, -2.6), ...H.spk(-0.4, -0.8, 5.1, 5.4, [-62, -75, -88, -101, -114, -127, -140, -153], 5.2, 1.5, 0.3))); H.tap(-3.4, 2.9, 0.3, 0, -0.4); H.sn(H.hl, 1.2, -9.4, 1.8, -7, -1.2, -10, -1, -7.4, -4.2, -9.6, -3.4, -7.2); }],
  ['BALD', 1, 0, H => { H.sh(H.E(1.0, -5.0, 2.0, 0.8)); H.sh(H.E(3.0, -3.6, 0.9, 0.6)); H.dith(H.top(-0.5, -3.4, 2.9, -1.0), 0.02, 0.34, -3, 2.9, H.sd, 11); }, 0],
  ['BALDING', 1, 0, H => { H.sh(H.E(1.0, -5.0, 2.0, 0.8)); H.f(H.cs(H.top(1.0, -3.6, 2.9, -1.8), (u, v) => v > -1.4 || (u < -3.4 && v > -4.8))); H.tap(0.2, 2.9, 0.7, 0.04); H.dith(H.top(-0.5, -3.6, 2.9, -1.0), 0.07, 0.07, -7, -1.4, H.sd, 11); }],
  ['HIGH AND TIGHT', 1, 0, H => { H.f(H.top(0.9, -4.6, -3.2, -1.0)); H.tap(-3.4, 0.6, 0.9, 0, -0.6); H.sn(H.hl, 3.4, -7.2, 0.4, -8, -2.6, -7, -4.4, -5.6); }],
  ['FLAT TOP', 1, 0, H => { H.f(H.U(H.top(1.0, -4.0, -3.0), H.cs(H.cl(H.E(-0.2, -6.0, 6.2, 4.4), -4.0, 9), (u, v) => v > -8.2))); H.tap(-3.4, 2.9, 0.85, 0.04); }],
  ['HIGH TOP FADE', 1, 0, H => { H.f(H.U(H.top(1.0, -4.4, -3.4), H.cs(H.cl(H.E(-0.6, -7.0, 6.0, 5.4), -4.4, 9), (u, v) => v > -11.2))); H.tap(-3.8, 2.9, 0.9, 0.03); }],
  ['FRENCH CROP', 1, 0, H => { H.f(H.U(H.top(1.4, -3.9, -2.4, -1.4), H.cy(H.cl(H.E(2.6, -5.0, 3.6, 2.4), -3.9, 9), -3.0))); H.tap(-3, 1.8, 0.95, 0.02); H.sn(H.hl, 3.6, -6.8, 5, -5.4, 0, -8, 3, -7.4, -3, -7, -1, -8); H.sn(H.sd, 2.4, -4.2, 4.4, -4, 0, -4.6, 1.4, -4.4); }],
  ['360 WAVES', 1, 0, H => { const t = H.top(1.0, -3.9, 1.6, -1.4); H.f(t); H.tap(-0.6, 2.9, 0.6, 0.05); for (let r = 1.6, c = 0; r < 7.4; r += 1.5, c++) { let a, b; for (let g = -178; g <= -30; g += 7) { const q = g * Math.PI / 180, x = -0.8 + r * 1.05 * Math.cos(q) + Math.sin(g * 0.45 + c * 2) * 0.5, y = -1.2 + r * 0.95 * Math.sin(q); if (a !== undefined) H.stm(t, c % 2 ? H.hl : H.sd, a, b, x, y); a = x; b = y; } } }, 0],
  ['SHORT AFRO', 0, 0, H => { const v = []; for (let a = -245; a <= 55; a += 22) { const q = a * Math.PI / 180; v.push([-1.6 + 5.4 * Math.cos(q), -3.2 + 5.0 * Math.sin(q), 1.8]); } H.cloud(v, -3.7, 5, -0.6, [-1.6, -3.2, 5.2, 4.8]); const b = H.cl(H.E(-1.6, -3.2, 4.4, 4.0), -3.7, 5, -0.6); H.dith(b, 0.2, 0.2, -9, 4, H.hl, 9); H.dith(b, 0.18, 0.18, -9, 4, H.sd, 10); }, 0],
  ['TWISTS', 1, 0, H => { const A = [-165, -145, -125, -105, -85, -65, -45, -28]; H.f(H.U(H.top(0.8, -3.8, -1.2), ...H.spk(-0.8, -1.6, 4.9, 4.4, A, 3.6, 1.35, 0.6))); H.tap(-2.4, 2.9, 0.8, 0.05); A.forEach((g, i) => { const q = g * Math.PI / 180, bx = -0.8 + 4.9 * Math.cos(q), by = -1.6 + 4.4 * Math.sin(q), vx = 0.6 * Math.cos(q), vy = 0.6 * Math.sin(q) - 0.4, m = Math.hypot(vx, vy); for (const t of [0.3, 0.62, 0.92]) { const cx = bx + vx / m * 3.6 * t, cy = by + vy / m * 3.6 * t, nx = -vy / m, ny = vx / m; H.st(cx - nx * 1.2 - vx / m * 0.5, cy - ny * 1.2 - vy / m * 0.5, cx + nx * 1.2 + vx / m * 0.5, cy + ny * 1.2 + vy / m * 0.5, i % 2 ? H.sd : H.hl); } }); }, 0],
  ['BOWL CUT', 0, 0, H => { H.f(H.cl(H.E(-0.4, -0.8, 8.0, 8.1), -2.6, 1.4, -0.8, 0.08)); H.sn(H.hl, 3.4, -7.6, 5.6, -5.4, -0.6, -8.8, 2.4, -8.2, -4, -7.2, -2, -8.4); H.sn(H.sd, 5.2, -3.4, 2, -3.6, -3.6, 0.6, -4.2, -2); }],
  ['COMMA HAIR', 1, 0, H => { H.f(H.U(H.top(1.7, -3.8, -1.2, -1.4), H.cl(H.E(2.4, -5.6, 3.8, 2.2), -3.8, 9), H.C(5.0, -4.6, 5.6, -2.4, 1.3, 0.8), H.C(5.6, -2.4, 4.4, -1.4, 0.8, 0.3))); H.tap(-2.4, 2.9, 0.8, 0.05); H.sn(H.hl, 3.6, -7, 5.4, -5.4, 0.4, -8.2, 3.2, -7.4, -3, -7.4, -1, -8); H.st(2.6, -4.6, 4.8, -3.2, H.dk); }],
  ['SWOOP FRINGE', 0, 0, H => { H.f(H.U(H.top(2.1, -3.6, 5.4, -0.6), H.C(0.2, -6, 5.6, -3.8, 2.0, 1.0), H.C(5.6, -3.8, 4.2, -1.6, 1.0, 0.4), H.C(-2.6, -1, -1.6, 7.2, 3.2, 1.2))); H.sn(H.hl, 3.4, -7.4, 5.4, -5.6, -0.6, -8.4, 2.4, -7.8, -3.4, -6.4, -3.6, -2); H.sn(H.sd, 5, -3.6, 3, -4, -2.4, 0.4, -2.2, 5); }],
  ['SHOULDER LENGTH', 1, H => H.fb(H.C(-5, -1, -4.8, 11, 4.4, 3.8)), H => { H.f(H.U(H.top(1.9, -3.8, 5.4, -2.2), H.C(2.6, -5.6, -1, -0.6, 1.6, 1.2))); H.f(H.C(-4.2, 0.4, -4.4, 10.2, 3, 2.8)); H.sn(H.hl, 3, -7.4, 4.6, -5.6, -1, -8.4, 2, -7.4, -4.2, -6, -4.4, 3, -4.6, 8); H.st(0.4, -8.2, 2.6, -5.6, H.dk); H.sn(H.sd, -3.2, 2, -3.4, 8, -5.6, 3, -5.6, 10); }],
  ['LONG SLICK BACK', 1, H => H.fb(H.C(-5.2, -1.6, -5.6, 19, 4.2, 3.6)), H => { H.f(H.U(H.top(1.7, -4.9, 1.6, -2.0), H.C(-3.8, 0.4, -4.4, 12, 3, 2.8))); H.sn(H.hl, 4, -6.6, -0.6, -8.2, 3.4, -5.4, -2.6, -7.6, 2.2, -4.4, -4.6, -6.4, -4.4, -2, -4.8, 6); H.sn(H.sd, 1, -3.6, -5, -2.4, -3, 2, -3.6, 9); }],
  ['CURLY MOP', 0, 0, H => H.cloud([[-6.2, 1.6, 2.1], [-6.4, -1.2, 2.2], [-5.4, -3.8, 2.2], [-3.8, -6, 2.3], [-1.4, -7.4, 2.3], [1, -7.2, 2.2], [3, -5.8, 2], [4.4, -4.4, 1.6], [-3.4, -1.6, 2.6], [-1.4, -4.4, 2.5], [1.2, -4.6, 2.3], [-4.8, 3.6, 2], [-2.6, 2.6, 2.1], [2.6, -3.4, 1.4]], -3.7, 4.2, -0.6, [-1.6, -3.4, 5.6, 4.4]), 0],
  ['MAN PONYTAIL', 1, H => H.fb(H.C(-5.4, 1.4, -6.8, 13, 2.4, 1.2)), H => { H.f(H.top(1.5, -4.2, 0.8, -1.8)); H.tie(-5.2, 1.6, 1.2); H.sn(H.hl, 3.4, -7.2, 0, -8.4, -2.6, -7.4, -4.8, -4); H.st(0.8, -8, 3, -5.2, H.dk); }],
  ['DREADLOCKS', 0, H => { for (const [x, l, s] of [[-6.4, 17, -0.8], [-5, 19, 0.6], [-3.6, 15, -0.4]]) labRope(H, x, -1.4, l, s, 1.5, H.fb); }, H => { H.f(H.top(1.7, -3.8, 1.2, -1.8)); for (const [x, y, l, s] of [[-5.6, -1.6, 15, 0.8], [-3.4, -0.4, 13, -0.6], [-1.6, 0.8, 10, 0.4], [-7, -3.4, 12, -0.8], [-4.6, -4.6, 8, 0.5]]) labRope(H, x, y, l, s, 1.5, H.f); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4.4); }, 0],
  ['CORNROWS', 1, H => { for (const v of [[-5.8, 1.2, -6.4, 5, -6, 10.4], [-4.6, 1.6, -5.2, 6, -4.8, 11.6], [-6.6, 0, -7.6, 4.6, -7.2, 9.6]]) H.brd(v, 1.1); }, H => { H.f(H.top(0.9, -3.9, 1.8, -1.6)); for (const v of [[3.2, -5.4, 0.6, -7.2, -2.6, -6.8, -5, -4.6, -6, -1.6], [4.4, -3.8, 1.2, -5.2, -2.6, -4.8, -5.2, -2.6, -6.2, 0.4], [2.6, -2.6, -0.8, -3, -3.8, -1.8, -5.6, 0.4, -6.2, 2.4]]) H.brd(v, 0.95); }, 0],
  ['BOX BRAIDS', 0, H => { for (const [x, l] of [[-6.4, 20], [-5, 21], [-3.6, 19]]) H.brd([x, -1, x - 0.4, l * 0.4, x + 0.2, l * 0.75, x - 0.2, l], 1.1); }, H => { H.f(H.top(1.5, -4.0, 0.4, -1.8)); for (const [x, y, l] of [[-5.4, -2, 19], [-2.6, 0.4, 17], [-4, -4, 20]]) H.brd([x, y, x - 0.3, y + l * 0.4, x + 0.3, y + l * 0.75, x, y + l], 1.2); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4.6); }, 0],
  ['TOP KNOT', 1, 0, H => { H.L(H.E(-0.6, -9.2, 2.8, 2.8)); H.f(H.top(0.7, -4.8, -1.8, -1.0)); H.tie(-0.6, -6.6, 1.9); H.tap(-2.4, 2.9, 0.55, 0.02); H.sn(H.hl, 3, -6.6, 0, -7.6, -3.4, -6.2); }],
];
const LABWS = [
  ['PIXIE CUT', 1, 0, H => { H.f(H.U(H.top(1.3, -3.7, -0.4, -1.6), H.C(-0.4, -6, 4.6, -3.7, 1.8, 0.8), H.C(-5.6, -0.6, -6.2, 2.4, 1.1, 0.4), H.C(-3.8, 0.6, -3.8, 2.8, 1, 0.3))); H.tap(-0.8, 3.4, 0.8, 0); H.sn(H.hl, 3, -7.2, 4.6, -6, -1, -7.8, 1.6, -7.2, -3.6, -6.4, -5, -4.2); H.sn(H.sd, 0, -5, 2.6, -4.4); }],
  ['SHORT BOB', 0, 0, H => { H.f(H.U(H.top(2.2, -3.8, 5.8, -0.4), H.C(-3.6, 0.4, -3, 5.4, 3.6, 3.2), H.C(-0.2, -6, 4.8, -3.8, 2, 0.9))); H.sn(H.hl, 3.4, -7, 5, -5.4, -1, -8.2, 2, -7.6, -4.6, -5.8, -3.6, -1); H.sn(H.sd, -3.8, 1, -3.6, 5, -5.6, 0, -5.4, 4); }],
  ['LONG BOB', 0, 0, H => { H.f(H.U(H.top(2.3, -3.8, 10.4, -0.4), H.C(-3.9, 0.4, -3.4, 9.8, 3.9, 3.4), H.C(-0.2, -6, 4.8, -3.8, 2, 0.9))); H.sn(H.hl, 3.4, -7, 5, -5.4, -1, -8.2, 2, -7.6, -4.6, -5.6, -4, 2, -5, 5, -4.2, 8); H.sn(H.sd, -3.8, 3, -3.6, 9, -6, 1, -5.8, 8); }],
  ['BOB + BANGS', 0, 0, H => { H.f(H.U(H.top(2.2, -3.8, 5.8, -0.4), H.C(-3.6, 0.4, -3, 5.4, 3.6, 3.2), H.cy(H.E(2.2, -4.4, 3.6, 1.9), -2.8))); H.sn(H.hl, 3.4, -7, 5.4, -5.4, -1, -8.2, 2, -7.6, -4.6, -5.8, -3.6, -1); H.sn(H.sd, -3.8, 1, -3.6, 5, 1.6, -4.2, 4.6, -4); }],
  ['SHAG CUT', 0, 0, H => { H.f(H.U(H.top(2.4, -3.5, 4, -0.8), H.E(-0.6, -7.2, 4.6, 2), H.C(-3.6, 1, -5.2, 7, 1.6, 0.4), H.C(-2.2, 2, -2.6, 8.2, 1.6, 0.4), H.C(-4.6, 0, -6.8, 5.4, 1.4, 0.4), H.C(-1.2, 1.8, -0.8, 6.4, 1.4, 0.4), H.C(0.6, -5.8, 3.4, -2.8, 1.3, 0.5), H.C(2, -6, 5, -3, 1.2, 0.4))); H.sn(H.hl, 3, -8, 5, -5.6, -1, -8.8, 1.6, -9, -4, -6.4, -5, -3); H.sn(H.sd, -3, 2, -3.6, 6, -1.6, 3, -1.6, 7); }],
  ['STRAIGHT LONG', 1, H => H.fb(H.C(-5, -1.2, -4.8, 20.5, 4.4, 3.8)), H => { H.f(H.U(H.top(1.9, -3.8, 6.5, -2.2), H.C(2.6, -5.6, -1, -0.6, 1.6, 1.2))); H.f(H.C(-4.2, 0.5, -4.4, 15, 3, 2.8)); H.sn(H.hl, 3, -7.4, 4.6, -5.6, -1, -8.4, 2, -7.4, -4.2, -6, -4.4, 4, -4.6, 10); H.st(0.4, -8.2, 2.6, -5.6, H.dk); H.sn(H.sd, -3.2, 2, -3.4, 12, -5.6, 3, -5.6, 14); }],
  ['LAYERED LONG', 0, H => H.fb(H.C(-5, -1, -4.8, 20, 4.4, 3.6)), H => { H.f(H.U(H.top(2.1, -3.9, 5, -0.2), H.C(3.2, -4.8, 0.6, 2, 1.9, 1.1), H.C(0.6, 2, -0.6, 8.6, 1.7, 1.3), H.C(-3.4, -1, -3, 13, 4, 2.8), H.C(-0.6, 8, -1.2, 12.4, 1.2, 0.4), H.C(-3, 10, -3.6, 15, 1.4, 0.4))); H.sn(H.hl, 3, -7.4, 5, -5, 0, -8.4, 3, -7.6, -3, -7, -2, 3, -3, 8, -2, 11); H.sn(H.sd, 1, -3, 0, 4, -3.4, 3, -3.4, 12); }],
  ['BEACH WAVES', 0, H => H.fb(H.U(H.C(-5, -1, -5.8, 6, 4.4, 4.2), H.C(-5.8, 6, -4.6, 12, 4.2, 4), H.C(-4.6, 12, -5.8, 19, 4, 3.4))), H => { H.f(H.U(H.top(2.3, -3.9, 5, -0.3), H.C(3.2, -4.6, 0.4, 1.6, 1.9, 1.2), H.C(-3.4, -1, -2.2, 4, 3.6, 3.4), H.C(-2.2, 4, -3.8, 9, 3.4, 3.2), H.C(-3.8, 9, -2.4, 14, 3.2, 2.8))); H.sn(H.hl, 3, -7.4, 5, -5, 0, -8.4, 3, -7.6, -2, 2, -1.4, 4, -3.6, 6, -3.2, 8, -2.6, 11, -2.4, 13); H.sn(H.sd, -3.6, 0, -2.6, 2, -3.4, 5, -4.4, 7, -3.6, 10, -2.8, 12); }],
  ['LONG CURLS', 0, H => H.cloud([[-6, 1, 2.8], [-6.8, 3.6, 2.6], [-5.6, 6, 2.8], [-6.8, 8.6, 2.6], [-5.6, 11, 2.8], [-6.8, 13.6, 2.6], [-5.6, 16, 2.6], [-6.4, 18.6, 2.2]], -9, 99, 99, [-6.2, 9, 3.2, 8.6]), H => H.cloud([[-3.4, -5.4, 2.6], [-0.8, -7.2, 2.6], [1.8, -6.4, 2.2], [-4.6, -3.2, 2.8], [-2.6, -3.8, 2.6], [-3.4, -0.4, 2.8], [-1.6, 1.8, 2.4], [-3.8, 3.6, 2.6], [-1.8, 5.8, 2.4], [-3.8, 8, 2.6], [-1.8, 10.4, 2.4], [-3.6, 12.6, 2.4], [-2.2, 15, 2.2]], -3.9, 17, -0.4, [-2.8, 4, 2.6, 6.5])],
  ['CURLY BOB', 0, 0, H => H.cloud([[-5.8, 3.4, 2.4], [-6, 0.6, 2.5], [-3.6, 5.4, 2.3], [-5.2, -3.4, 2.5], [-3.4, -5.8, 2.5], [-0.8, -7, 2.4], [1.8, -6.2, 2.1], [-3.2, -1.6, 2.6], [-1.8, 2.6, 2.4], [-4.2, 7, 2], [-1.4, 5.6, 1.8], [-4.4, 1.6, 2.4]], -3.9, 8, -0.4, [-3.2, -0.4, 3.4, 5])],
  ['AFRO', 0, 0, H => { const v = []; for (let a = -240; a <= 55; a += 17) { const q = a * Math.PI / 180; v.push([-1.8 + 6.1 * Math.cos(q), -3.2 + 5.7 * Math.sin(q), 2.2]); } H.cloud(v, -3.9, 7, -0.6, [-1.8, -3.2, 6, 5.6]); const b = H.cl(H.E(-1.8, -3.2, 5, 4.7), -3.9, 7, -0.6); H.dith(b, 0.22, 0.22, -9, 4, H.hl, 9); H.dith(b, 0.2, 0.2, -9, 4, H.sd, 10); }],
  ['HIGH PONYTAIL', 1, H => H.fb(H.U(H.C(-4, -6.6, -9.6, -4.6, 2.6, 2.2), H.C(-9.6, -4.6, -10.8, 3, 2.2, 1.6), H.C(-10.8, 3, -9.6, 9, 1.6, 0.6))), H => { H.f(H.top(1.4, -4.4, -0.6, -1.8)); H.tie(-4.2, -6.4, 1.6); H.sn(H.hl, 3, -7.6, 0, -8.6, -2, -8, -4, -4.4); H.sn(H.sd, 1, -4.6, -3, -3.4); }],
  ['LOW PONYTAIL', 1, H => H.fb(H.C(-5.4, 2, -6.6, 16, 2.4, 1)), H => { H.f(H.top(1.4, -3.8, 1.8, -1.8)); H.tie(-5.2, 2, 1.2); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4); H.st(0.6, -8, 2.8, -5.2, H.dk); }],
  ['PIGTAILS', 1, H => H.fb(H.C(-5.8, 2.4, -6.6, 12.5, 2.4, 1.4)), H => { H.f(H.top(1.4, -3.8, 0.6, -1.8)); H.f(H.C(-3.6, 2.4, -3.2, 13.6, 2.6, 1.4)); H.tie(-3.6, 2.4, 1.2); H.tie(-5.8, 2.2, 1.1); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -3.4, 5, -3.2, 10); H.st(0.6, -8, 2.8, -5.2, H.dk); }],
  ['HALF UP', 1, H => H.fb(H.C(-5, -1, -4.8, 19.5, 4.2, 3.4)), H => { H.f(H.U(H.top(1.7, -3.9, 6.5, -2.2), H.C(-4.2, 0.5, -4.4, 14, 3, 2.8))); H.L(H.E(-3.4, -8.2, 2.2, 2.2)); H.tie(-3.4, -6.4, 1.5); H.sn(H.hl, 3, -7.4, 0, -8.4, -4.2, 3, -4.4, 10); H.st(0.8, -8, 3, -5.4, H.dk); }],
  ['MESSY BUN', 1, 0, H => { H.L(H.E(-2.6, -9, 4, 3.4)); H.L(H.E(-5.4, -8, 2, 2)); H.L(H.E(0.4, -10, 2, 2)); H.f(H.top(1.4, -4, -0.4, -1.8)); H.f(H.C(-5.4, -0.2, -6.2, 5.4, 1.1, 0.4)); H.f(H.C(1.4, -6.6, 2.6, -3.2, 1, 0.3)); H.tie(-3, -6.6, 1.6); H.sn(H.hl, 2, -7, 0, -8.4, -2, -10.4, -0.6, -11.4); }],
  ['BALLET BUN', 1, 0, H => { H.L(H.E(-1.8, -9.4, 3.2, 3)); H.f(H.top(1.1, -4.8, -1.4, -1.8)); H.tie(-1.8, -6.8, 2.2); H.sn(H.hl, 3, -7.2, 0, -8.4, -2.8, -6.4, -3.8, -3); H.st(0, -8, 2.4, -5.6, H.dk); }],
  ['LOW BUN', 1, 0, H => { H.f(H.top(1.3, -4.2, 1.6, -1.8)); H.L(H.E(-7, 3.4, 3.4, 3.2)); H.tie(-5.2, 2.2, 1.3); H.sn(H.hl, 3, -7.4, 0, -8.4, -3.4, -6.6, -4.6, -2); H.st(0.6, -8, 3, -5.2, H.dk); }],
  ['SIDE BRAID', 1, H => H.fb(H.C(-5, -0.6, -4.8, 6, 3.2, 2.6)), H => { H.f(H.top(1.3, -3.9, 2.2, -1.8)); H.brd([-4.4, 1.6, -3, 5, -1.4, 9, -1, 13.4, -0.6, 18], 1.9); H.tie(-0.6, 18.6, 1.3); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4); H.st(0.6, -8, 2.8, -5.2, H.dk); }],
  ['FRENCH BRAID', 1, 0, H => { H.f(H.top(1.2, -4.2, 1.2, -1.8)); H.brd([3, -6.4, -1, -7.4, -4.6, -5, -6.2, -0.6, -6, 4.6, -5.8, 10, -5.8, 16], 1.6); H.tie(-5.8, 16.8, 1.1); H.sn(H.hl, 3, -7.2, 0, -8.8, -3, -8, -5, -5); }],
  ['BUZZ CUT', 1, 0, H => { const t = H.top(0.25, -3.8, 2.9, -1.4); H.dith(t, 1, 0.12, -6.8, 2.9, H.sd, 9); H.dith(t, 0.38, 0.04, -6.8, 2.9, undefined, 12); }, 0],
  ['SHAVED SIDES', 1, 0, H => { H.f(H.U(H.top(2.0, -4.4, -3.0), H.cl(H.E(1.0, -6.4, 4.6, 2.7), -4.4, 9), H.cy(H.C(-0.6, -6.4, -5, -3.2, 2.7, 1.8), -2.6))); H.tap(-3.2, 2.9, 0.9, 0.02, -1.0); H.sn(H.hl, 4.4, -7, -1, -8.8, 3, -6.2, -3.6, -7.6); H.sn(H.sd, 1.8, -4.6, -4.6, -4.4); }],
  ['SHORT AFRO', 0, 0, H => { const v = []; for (let a = -240; a <= 55; a += 22) { const q = a * Math.PI / 180; v.push([-1.6 + 5.0 * Math.cos(q), -3.0 + 4.7 * Math.sin(q), 1.7]); } H.cloud(v, -3.9, 5, -0.6, [-1.6, -3.0, 4.9, 4.5]); const b = H.cl(H.E(-1.6, -3.0, 4.0, 3.7), -3.9, 5, -0.6); H.dith(b, 0.2, 0.2, -9, 4, H.hl, 9); H.dith(b, 0.18, 0.18, -9, 4, H.sd, 10); }, 0],
  ['FINGER WAVES', 0, 0, H => { const t = H.cl(H.E(-0.4, -0.8, 6.7, 7.1), -3.8, 2.4, -0.4, 0.3); H.f(t); for (let r = 0; r < 4; r++) { let a, b; for (let i = 0; i <= 12; i++) { const q = i / 12, x = 4.4 - q * 10.4, y = -7.6 + r * 2.5 + q * (1.2 + r * 0.7) + Math.sin(q * 7.5 + r * 2) * 0.9; if (i) { H.stm(t, H.hl, a, b, x, y); H.stm(t, H.sd, a, b + 1, x, y + 1); } a = x; b = y; } } }, 0],
  ['PIN CURLS', 0, 0, H => { H.f(H.cl(H.E(-0.4, -0.8, 7.0, 7.2), -3.8, 2.4, -0.6, 0.3)); H.L(H.C(5.0, -6.2, 0.8, -8.2, 1.7, 1.9)); H.cloud([[-5.2, 1.6, 2.2], [-4.2, 4.2, 2.1], [-2, 4.4, 1.9], [-6.2, -1.4, 2.0], [-6, 4.4, 1.6]], -9, 99, 99); H.sn(H.hl, 3.6, -6.4, 1, -8.2); H.st(2.2, -7.2, 2.2, -5.6, H.dk); }, 0],
  ['BLUNT BANGS', 1, H => H.fb(H.C(-5, -1.2, -4.8, 20.5, 4.4, 3.8)), H => { H.f(H.U(H.top(2.0, -3.2, 6.5, -2.2), H.cy(H.cl(H.E(2.4, -4.8, 3.9, 2.2), -3.2, 9), -2.5))); H.f(H.C(-4.2, 0.5, -4.4, 15, 3, 2.8)); H.sn(H.hl, 3, -7.4, 4.6, -5.6, -1, -8.4, 2, -7.4, -4.2, -6, -4.4, 4, -4.6, 10); H.sn(H.sd, 1.4, -4.4, 4.6, -4.2, -3.2, 2, -3.4, 12, -5.6, 3, -5.6, 14); }],
  ['CURTAIN BANGS', 1, H => H.fb(H.C(-5, -1.2, -4.8, 20, 4.4, 3.8)), H => { H.f(H.U(H.top(2.0, -3.9, 6.5, -2.2), H.C(3.8, -6.2, 0.6, 1.6, 2.0, 1.3), H.C(-4.2, 0.5, -4.4, 15, 3, 2.8))); H.sn(H.hl, 3, -7.4, 0, -8.4, 3.6, -5.2, 1.4, 0, -4.2, -6, -4.4, 4, -4.6, 10); H.sn(H.sd, 2.6, -4.2, 0.4, 1.6, -3.2, 2, -3.4, 12); }],
  ['WOLF CUT', 0, H => H.fb(H.U(H.C(-5, 0, -5.6, 12, 4.2, 3.4), H.C(-6.4, 8, -7.4, 15, 2.6, 1), H.C(-3.6, 8, -3.8, 16, 2, 0.8))), H => { H.f(H.U(H.top(2.6, -3.5, 4, -0.8), H.E(-0.6, -7.4, 4.6, 2.2), H.C(-3.6, 1, -5.4, 9, 1.8, 0.4), H.C(-2.2, 2, -2.8, 11, 1.7, 0.4), H.C(-4.8, 0, -7, 7, 1.5, 0.4), H.C(-1.2, 1.8, -0.4, 8, 1.4, 0.4), H.C(0.6, -5.8, 3.6, -2.4, 1.4, 0.5), H.C(2.2, -6, 5, -2.8, 1.3, 0.4))); H.sn(H.hl, 3, -8, 5, -5.6, -1, -8.8, 1.6, -9, -4, -6.4, -5, -3); H.sn(H.sd, -3, 2, -3.6, 8, -1.6, 3, -1.6, 9); }],
  ['BLOWOUT', 0, H => H.fb(H.U(H.C(-5.6, -1, -6.4, 10, 4.6, 4.6), H.E(-6.8, 11.4, 3.6, 2.6))), H => { H.f(H.U(H.top(3.0, -3.7, 6, -0.4), H.E(-2.2, -4.6, 7.8, 5.6), H.C(-4.8, 0, -5.6, 9.2, 4.6, 4.2), H.E(-5.4, 10.6, 3.4, 2.5), H.C(0.6, -6.2, 4.8, -3.4, 2.2, 1.2))); H.sn(H.hl, 3.6, -8, 5.4, -5.8, -1, -10, 2.4, -9.2, -5, -8, -3, -9, -6.8, -4, -7.2, -1); H.sn(H.sd, -3.8, 1, -4, 8.6, -6, 2, -6.4, 9); }],
  ['HIME CUT', 1, H => H.fb(H.C(-5, -1.2, -4.8, 20.5, 4.4, 3.8)), H => { H.f(H.U(H.top(2.0, -3.2, 6.5, -2.2), H.cy(H.cl(H.E(2.4, -4.8, 3.9, 2.2), -3.2, 9), -2.6))); H.f(H.C(-4.2, 0.5, -4.4, 15, 3, 2.8)); H.f(H.C(1.6, -2.6, 1.8, 6.4, 1.2, 1)); H.sn(H.hl, 3, -7.4, 4.6, -5.6, -1, -8.4, 2, -7.4, -4.2, -6, -4.4, 4, -4.6, 10, 1.4, -1, 1.6, 4); H.sn(H.sd, 1.4, -4.4, 4.6, -4.2, -3.2, 2, -3.4, 12); }],
  ['SPACE BUNS', 1, 0, H => { H.L(H.E(-3.4, -9, 2.5, 2.5)); H.f(H.top(1.3, -4.2, 1.2, -1.8)); H.L(H.E(0.6, -9.2, 2.6, 2.6)); H.tie(0.6, -7, 1.5); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4.4); H.st(0.6, -8, 2.8, -5.2, H.dk); }, 0],
  ['AFRO PUFF', 1, 0, H => { H.f(H.top(1.3, -4.4, 1.0, -1.8)); H.cloud([[-5.6, -8.4, 2.6], [-3.2, -9.8, 2.6], [-7.6, -6.2, 2.4], [-4.6, -6.6, 2.8], [-1.6, -8.2, 2.4], [-6.2, -10, 2.0], [-8, -8.6, 1.8]], -12, 99, 99, [-4.8, -7.8, 3.6, 3.2]); H.tie(-3.4, -6.4, 1.6); }, 0],
  ['SIDE PONYTAIL', 1, 0, H => { H.f(H.top(1.4, -4.0, 1.0, -1.8)); H.f(H.U(H.C(-3.4, 1.2, -1.4, 8, 2.4, 2.2), H.C(-1.4, 8, 0.4, 14.4, 2.2, 0.8))); H.tie(-3.4, 1.2, 1.5); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4.4, -2.2, 3, -1.4, 9); H.sn(H.sd, -3.4, 3, -1.2, 11); }],
  ['BUBBLE PONYTAIL', 1, H => { H.L(H.E(-6.6, -5.4, 2.4, 2.1)); H.L(H.E(-8.4, -1.8, 2.5, 2.3)); H.L(H.E(-8.8, 2.8, 2.4, 2.4)); H.L(H.E(-8.4, 7.2, 2.1, 2.5)); for (const [x, y] of [[-7.4, -3.6], [-8.6, 0.6], [-8.6, 5]]) H.tie(x, y, 1.6); }, H => { H.f(H.top(1.4, -4.4, -0.6, -1.8)); H.tie(-4.4, -6.2, 1.6); H.sn(H.hl, 3, -7.6, 0, -8.6, -2, -8, -4, -4.4); H.sn(H.sd, 1, -4.6, -3, -3.4); }, 0],
  ['FISHTAIL BRAID', 1, 0, H => { H.f(H.top(1.3, -3.9, 2.2, -1.8)); H.brd([-4.4, 1.6, -3, 5, -1.6, 9, -1, 13.4, -0.6, 18], 2.1, 0.9); H.tie(-0.6, 18.6, 1.3); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4); H.st(0.6, -8, 2.8, -5.2, H.dk); }, 0],
  ['BRAIDED PIGTAILS', 1, H => { H.brd([-6.2, 0.8, -7, 5, -6.6, 10, -6.8, 15], 1.6); H.tie(-6.8, 15.6, 1.1); }, H => { H.f(H.top(1.4, -3.9, 1.2, -1.8)); H.brd([-3.4, 1.4, -2.4, 5.6, -1.4, 10, -1.6, 15.4], 1.8); H.tie(-1.6, 16, 1.2); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4); H.st(0.6, -8, 2.8, -5.2, H.dk); }, 0],
  ['BOX BRAIDS', 0, H => { for (const [x, l] of [[-6.4, 21], [-5, 22], [-3.6, 20]]) H.brd([x, -1, x - 0.4, l * 0.4, x + 0.2, l * 0.75, x - 0.2, l], 1.1); }, H => { H.f(H.top(1.4, -4.0, 0.4, -1.8)); for (const [x, y, l] of [[-5.4, -2, 20], [-2.6, 0.4, 18], [-4, -4, 21]]) H.brd([x, y, x - 0.3, y + l * 0.4, x + 0.3, y + l * 0.75, x, y + l], 1.2); H.sn(H.hl, 3, -7.4, 0, -8.4, -2.6, -7.6, -5, -4.6); }, 0],
  ['CORNROWS', 1, H => { for (const v of [[-5.6, 1.2, -6.2, 5, -5.8, 10.4], [-4.4, 1.6, -5, 6, -4.6, 11.6], [-6.4, 0, -7.4, 4.6, -7, 9.6]]) H.brd(v, 1.1); }, H => { H.f(H.top(0.9, -3.9, 1.8, -1.6)); for (const v of [[3.2, -5.4, 0.6, -7, -2.6, -6.6, -4.8, -4.6, -5.8, -1.6], [4.2, -3.8, 1.2, -5, -2.6, -4.6, -5, -2.6, -6, 0.4], [2.6, -2.6, -0.8, -3, -3.8, -1.8, -5.4, 0.4, -6, 2.4]]) H.brd(v, 0.95); }, 0],
  ['LOCS', 0, H => { for (const [x, l, s] of [[-6, 19, -0.8], [-4.6, 21, 0.6], [-3.4, 17, -0.4]]) labRope(H, x, -1.4, l, s, 1.5, H.fb); }, H => { H.f(H.top(1.6, -3.9, 1.2, -1.8)); for (const [x, y, l, s] of [[-5.2, -1.6, 17, 0.8], [-3.2, -0.4, 15, -0.6], [-1.6, 0.8, 11, 0.4], [-6.6, -3.4, 14, -0.8], [-4.4, -4.6, 9, 0.5]]) labRope(H, x, y, l, s, 1.5, H.f); H.sn(H.hl, 3, -7.6, 0, -8.6, -2.6, -7.8, -5, -4.6); }, 0],
  ['CROWN BRAID', 1, H => H.fb(H.C(-5, -1, -4.8, 19.5, 4.2, 3.4)), H => { H.f(H.U(H.top(1.4, -4.4, 6.5, -2.2), H.C(-4.2, 0.4, -4.4, 14, 3, 2.8))); H.brd([4, -4.6, 2.4, -7.2, -1, -8.2, -4.4, -6.4, -6.4, -2.6, -6, 1.4], 1.8); H.sn(H.hl, 3, -6.6, 0, -7.4, -4, -5, -4.4, 4, -4.6, 10); H.sn(H.sd, -3.2, 2, -3.4, 12, -5.6, 3, -5.6, 14); }, 0],
];
const labStyle = o => { const l = o.sx === 1 ? LABWS : LABMS; return l[o.hs] || l[0]; };
const labHair = (H, S, ear) => { if (!S[1]) ear(); S[3](H); if (S[1]) ear(); };      // (the ear before the hair if the hair covers it, after it if the hair is behind the ear)
const labFin = (H, layer, seed) => {      // the finish of the hair, drawn on its finished pixels (layer 1: the hair behind the body, 2: the hair on the head and a beard): a bright band a little under the top edge, light and dark strands along the way the hair flows (from the crown, hanging straight down lower), a shade on the lower edge
  const { p, k, hx, hy, Mh } = H, W = p.w, N = p.h, src = p.g.slice(), cx = Math.round(hx), cy = Math.round(hy), U = c => c >>> 0, bk = layer === 1, base = U(Mh[bk ? 1 : 2]), lite = U(H.hl), dark = U(Mh[bk ? 0 : 1]), str = bk ? U(Mh[2]) : U(c4K(labMix(H.hex, '#ffeed2', 0.16))), set = new Set([0, 1, 2, 3].map(i => U(Mh[i])).concat(lite));
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < N && set.has(src[y * W + x]), a0 = Math.max(1, Math.round(1.1 * k)), a1 = a0 + Math.max(1, Math.round(k));
  for (let y = Math.max(0, cy - 14 * k); y < Math.min(N, cy + 27 * k); y++) for (let x = Math.max(0, cx - 17 * k); x < Math.min(W, cx + 12 * k); x++) {
    if (src[y * W + x] !== base) continue;
    let up = 0, dn = 0; while (up < 9 * k && solid(x, y - 1 - up)) up++; while (dn < 9 * k && solid(x, y + 1 + dn)) dn++;
    if (up + dn < 2) continue;      // (a thin line of hair is left as it is)
    const u = (x + 0.5 - cx) / k, v = (y + 0.5 - cy) / k, wv = Math.max(0, Math.min(1, (v - 0.5) / 5)), du = u + 1.6, dv = v + 10.5;
    const s = (1 - wv) * Math.atan2(dv, du) * 6 + wv * u, a = (1 - wv) * Math.hypot(du, dv) + wv * v, i = Math.floor(s), j = Math.floor(a / 3.4);      // (s: which strand, a: how far along it)
    let c = base; if (labRnd(i, j + 40, seed + 5) < 0.66) { const r = labRnd(i, seed, 71); c = r < 0.14 ? dark : r > 0.88 ? str : base; }
    if (!bk && c === base) { if (up >= a0 && up <= a1 && labRnd(x, y, seed) < 0.4 + 0.55 * Math.max(0, Math.min(1, (u + 5) / 9))) c = lite; else if (dn === 0 && up + dn >= 3) c = dark; }
    if (c !== base) p.g[y * W + x] = c;
  }
};
const LABAC = { frame: '#23202c', frameP: '#8a2a52', cap: '#2d4fb0', capD: '#1c2f78', beanie: '#d8672c', beanieD: '#a8481a', pom: '#f0e8d8', hat: '#e4c987', hatD: '#8a6a34', band: '#e0507a', bow: '#e8506e', clip: '#f0c040', flower: '#ff8fb8', flowerC: '#ffd84a', gold: '#f0c850' };
const labBeard = kind => H => {      // beards in the colour of the hair (drawn before the finish): stubble, short, full, long, goatee, moustache, handlebar
  const mouth = (u, v) => u > 2.6 && u < 6.4 && v > 3.5 && v < 4.9, low = e => H.U(H.E(1.2, 1.8, 5.0 + e, 5.4 + e), H.C(-0.8, 4.8, 3.6, 5.2, 2.5 + e, 2.3 + e));      // (the lips stay free; the lower face a little bigger)
  if (kind === 'stub') H.dith(H.cs(H.U(H.E(1.2, 1.8, 4.5, 4.9), H.C(-0.6, 4.7, 3.4, 5.1, 2.1, 1.9)), (u, v) => u > -1.2 && v > 0.8 + (u + 1.2) * 0.4 && !mouth(u, v)), 0.62, 0.62, -1, 9, c4K(labMix(H.skx, H.hex, 0.55)), 11);      // (stubble: dots between the skin and the hair in colour)
  else if (kind === 'short') H.f(H.cs(low(0.5), (u, v) => u > -1.6 && v > 1.0 + (u + 1.6) * 0.42 && !mouth(u, v)));
  else if (kind === 'full' || kind === 'long') { const b = H.cs(low(0.6), (u, v) => u > -1.8 && v > -0.2 + (u + 1.8) * 0.4 && !mouth(u, v)); H.f(kind === 'long' ? H.U(b, H.C(0.8, 5.4, 1.8, 13, 3.4, 1.2)) : b); }
  else if (kind === 'goat') H.f(H.U(H.cs(H.E(2.8, 5.4, 2.8, 2.6), (u, v) => v > 4.8 && u > 0.4), H.C(3.2, 3.2, 6.0, 3.4, 0.85, 0.6)));
  else if (kind === 'mous') H.f(H.C(3.2, 3.2, 6.0, 3.4, 0.85, 0.6));
  else H.f(H.U(H.C(3.0, 3.3, 6.0, 3.5, 0.85, 0.6), H.C(5.8, 3.5, 7.2, 2.4, 0.7, 0.5)));
};
const labGlass = (kind, col) => H => {      // glasses round the eye, an arm back to the ear (round, square, cat-eye, sunglasses)
  const p = H.p, c = c4K(col || LABAC.frame);
  if (kind === 'sun') { const d = c4K('#15121c'); p.put(H.E(3.9, 0.1, 2.5, 2.1), [d, d, d, d], 3); H.ring(3.9, 0.1, 2.6, 2.2, 0.8, c); p.px(Math.round(H.hx + 3.0 * H.k), Math.round(H.hy - 0.9 * H.k), c4K('#8a86a0')); }
  else H.ring(3.9, 0.1, kind === 'sq' ? 2.7 : kind === 'cat' ? 2.5 : 2.4, kind === 'sq' || kind === 'cat' ? 2.0 : 2.4, 0.9, c, kind === 'sq');
  if (kind === 'cat') H.st(1.9, -0.8, 1.2, -2.2, c);
  H.st(1.5, 0, -1.4, 0.6, c); H.st(6.1, 0.2, 6.4, 1.2, c);
};
const labHat = kind => H => {      // things on the head: a cap, a beanie, a sun hat, a headband, a bow, a hair clip, a flower
  const p = H.p, E = H.E, C = H.C, low = (b, s) => (u, v) => v < b + Math.max(0, -u - 0.8) * s;      // (the edge of a cap goes lower behind the head)
  if (kind === 'cap') { const M = c4M(LABAC.cap), D = c4M(LABAC.capD); p.put(H.cs(E(-0.5, -3.2, 6.7, 5.7), low(-3.0, 0.5)), M, 0); p.put(C(3.4, -3.6, 7.6, -2.6, 1.0, 0.6), D, 0); H.st(-0.5, -8.6, 0.9, -3.4, D[0]); p.put(E(-0.5, -8.8, 0.8, 0.5), D, 0); }
  else if (kind === 'beanie') { const M = c4M(LABAC.beanie), D = c4M(LABAC.beanieD), dome = H.cs(E(-0.5, -2.8, 6.5, 6.0), low(-2.5, 0.55)); p.put(dome, M, 0); p.put(H.cs(dome, (u, v) => v > -4.5 + Math.max(0, -u - 0.8) * 0.55), D, 0); for (let u = -5.5; u < 4.6; u += 1.3) { const e = -2.5 + Math.max(0, -u - 0.8) * 0.55; H.st(u, e - 1.8, u, e - 0.3, D[0]); } p.put(E(-0.5, -9.2, 1.9, 1.9), c4M(LABAC.pom), 0); }
  else if (kind === 'sun') { const M = c4M(LABAC.hat), D = c4M(LABAC.hatD), crown = E(-0.4, -6.0, 5.2, 3.6); p.put(crown, M, 0); p.put(H.cs(crown, (u, v) => v > -5.0), D, 0); p.put(E(-0.4, -3.9, 8.4, 1.5), M, 0); }
  else if (kind === 'band') { const s = []; let a; for (let g = -60; g >= -168; g -= 12) { const q = g * Math.PI / 180, x = -0.4 + (H.w ? 6.4 : 6.7) * Math.cos(q), y = -0.8 + (H.w ? 6.8 : 7.0) * Math.sin(q); if (a) s.push(C(a[0], a[1], x, y, 0.8, 0.8)); a = [x, y]; } p.put(c4uni(...s), c4M(LABAC.band), 0); }
  else if (kind === 'bow') { p.put(c4uni(C(-2.6, -7.2, -5.8, -9.6, 1.7, 1.2), C(-2.6, -7.2, 0.6, -9.8, 1.7, 1.2)), c4M(LABAC.bow), 0); p.put(E(-2.6, -7.3, 1.1, 1.1), c4M(LABAC.bow, 0.12), 0); }
  else if (kind === 'clip') { p.put(C(1.4, -5.6, 4.2, -6.4, 0.6, 0.6), c4M(LABAC.clip), 0); p.px(Math.round(H.hx + 2.8 * H.k), Math.round(H.hy - 6.0 * H.k), c4K('#ffffff')); }
  else { const q = [0, 1, 2, 3, 4].map(i => { const a = (i * 72 - 90) * Math.PI / 180; return E(-0.4 + 1.4 * Math.cos(a), -3.4 + 1.4 * Math.sin(a), 1.1, 1.1); }); p.put(c4uni(...q), c4M(LABAC.flower), 0); p.put(E(-0.4, -3.4, 0.9, 0.9), c4M(LABAC.flowerC), 0); }
};
const labEar = kind => (H, o) => {      // an earring at the lobe (only where the ear can be seen)
  const g = c4K(LABAC.gold);      // (always drawn: with hair over the ear it shows on the hair)
  if (kind === 'stud') H.p.rect(Math.round(H.hx - 1.9 * H.k), Math.round(H.hy + 2.4 * H.k), H.k, H.k, g); else H.ring(-1.7, 4.0, 1.3, 1.8, 0.5, g);
};
// the extras of him and of her: [name, group (one of a group at a time), 1 if drawn after the finish, the top of a hat (the hair above it is hidden) or 0, the drawing]
const LABXM = [['STUBBLE', 0, 0, 0, labBeard('stub')], ['SHORT BEARD', 0, 0, 0, labBeard('short')], ['FULL BEARD', 0, 0, 0, labBeard('full')], ['LONG BEARD', 0, 0, 0, labBeard('long')], ['GOATEE', 0, 0, 0, labBeard('goat')], ['MOUSTACHE', 0, 0, 0, labBeard('mous')], ['HANDLEBAR', 0, 0, 0, labBeard('handle')],
  ['ROUND GLASSES', 1, 1, 0, labGlass('round')], ['SQUARE GLASSES', 1, 1, 0, labGlass('sq')], ['SUNGLASSES', 1, 1, 0, labGlass('sun')], ['BASEBALL CAP', 2, 1, -8.9, labHat('cap')], ['BEANIE', 2, 1, -8.9, labHat('beanie')]];
const LABXW = [['ROUND GLASSES', 1, 1, 0, labGlass('round')], ['CAT-EYE GLASSES', 1, 1, 0, labGlass('cat', LABAC.frameP)], ['SUNGLASSES', 1, 1, 0, labGlass('sun')], ['HEADBAND', 2, 1, 0, labHat('band')], ['BOW', 2, 1, 0, labHat('bow')], ['HAIR CLIP', 2, 1, 0, labHat('clip')], ['FLOWER', 2, 1, 0, labHat('flower')], ['BEANIE', 2, 1, -8.9, labHat('beanie')], ['SUN HAT', 2, 1, -9.6, labHat('sun')], ['BASEBALL CAP', 2, 1, -8.9, labHat('cap')],
  ['STUD EARRINGS', 3, 1, 0, labEar('stud')], ['HOOP EARRINGS', 3, 1, 0, labEar('hoop')]];
const LABNH = 12;      // (the first 12 extras of each are for the head: the EXTRAS tab; the rest is gear for the body: the GEAR tab)
LABXM.push(['CAPE', 'out', 2, 0, { k: 'cape', c: '#a31c2e', c2: '#e8c25a' }], ['LONG COAT', 'out', 2, 0, { k: 'coat', c: '#202029', c2: '#9a9aaa' }], ['TRENCH COAT', 'out', 2, 0, { k: 'trench', c: '#b8a07a', c2: '#7a5c34' }], ['HOODED CLOAK', 'out', 2, 0, { k: 'cloak', c: '#3a3358', c2: '#d6b04a' }],
  ['SCARF', 'neck', 2, 0, { k: 'scarf', c: '#c4303a', c2: '#f0e8d8' }], ['NECK TIE', 'neck', 2, 0, { k: 'tie', c: '#a31c2e' }], ['BOW TIE', 'neck', 2, 0, { k: 'bow', c: '#c4303a' }],
  ['GLOVES', 'glove', 2, 0, { k: 'glove', c: '#1d1d26' }], ['HALF GLOVES', 'glove', 2, 0, { k: 'fing', c: '#2a2a34' }],
  ['BACKPACK', 'bag', 2, 0, { k: 'pack', c: '#3a5a98', c2: '#e8c25a' }], ['SHOULDER BAG', 'bag', 2, 0, { k: 'shoulder', c: '#8a5a34', c2: '#d6b04a' }], ['BRIEFCASE', 'bag', 2, 0, { k: 'case', c: '#4a3524', c2: '#d6b04a' }]);
LABXW.push(['CAPE', 'out', 2, 0, { k: 'cape', c: '#a31c2e', c2: '#e8c25a' }], ['LONG COAT', 'out', 2, 0, { k: 'coat', c: '#202029', c2: '#9a9aaa' }], ['TRENCH COAT', 'out', 2, 0, { k: 'trench', c: '#b8a07a', c2: '#7a5c34' }], ['HOODED CLOAK', 'out', 2, 0, { k: 'cloak', c: '#3a3358', c2: '#d6b04a' }],
  ['SCARF', 'neck', 2, 0, { k: 'scarf', c: '#c4303a', c2: '#f0e8d8' }], ['RIBBON TIE', 'neck', 2, 0, { k: 'ribbon', c: '#d8456a' }], ['CHOKER', 'neck', 2, 0, { k: 'choker', c: '#1d1d26' }],
  ['GLOVES', 'glove', 2, 0, { k: 'glove', c: '#1d1d26' }], ['HALF GLOVES', 'glove', 2, 0, { k: 'fing', c: '#2a2a34' }], ['LONG GLOVES', 'glove', 2, 0, { k: 'long', c: '#f2eee8' }],
  ['BACKPACK', 'bag', 2, 0, { k: 'pack', c: '#d8456a', c2: '#f2eee8' }], ['SHOULDER BAG', 'bag', 2, 0, { k: 'shoulder', c: '#8a5a34', c2: '#d6b04a' }], ['HANDBAG', 'bag', 2, 0, { k: 'hand', c: '#c04070', c2: '#d6b04a' }]);
const labBack = (H, S, o) => { if (S[2]) { S[2](H); if (S[4] !== 0) labFin(H, 1, o.hs + (o.sx ? 60 : 0) + 3); } };      // (the hair behind the body, with its finish)
function labDress(H, S, o, ear) {      // the hair on the head, a beard, the finish, then what is worn: glasses, hats, earrings
  labHair(H, S, ear);
  const on = (o.sx === 1 ? LABXW : LABXM).filter((e, i) => e[2] !== 2 && (((o.xm | 0) >> i) & 1)), hat = on.find(e => e[3]);
  for (const e of on) if (!e[2]) e[4](H, o);
  if (hat) H.cut(hat[3]);
  if (S[4] !== 0) labFin(H, 2, o.hs + (o.sx ? 60 : 0) + 1);
  for (const e of on) if (e[2]) e[4](H, o);
}
// ---------------------------------------------------------------- the face and the body (v1.266)
// The FACE of a person is o.fc = [eyes 0-11, eyebrows 0-7, mouth 0-7, a detail 0-10, a mark / tattoo 0-11, eye colour 0-9]; all 0 = the face of v1.265. The BODY is o.bd = [type 0-4, height 0-2, age 0-3, chest 0-4, shoulders 0-4, waist 0-4]; 1, 1, 1, 2, 2, 2 = the average one (the steps 2 are the normal ones).
const LABEC = [['DARK', '#1d1713'], ['BROWN', '#5a3a22'], ['HAZEL', '#8a6a30'], ['AMBER', '#c8861a'], ['GREEN', '#2f8a4a'], ['BLUE', '#3a6fd0'], ['GREY', '#7a8a9a'], ['VIOLET', '#8a4fd0'], ['RED', '#d02a35'], ['PINK', '#e86aa8']];
const LABFE = ['NORMAL', 'BIG', 'SMALL', 'NARROW', 'SLEEPY', 'SHARP', 'WIDE', 'DROOPY', 'CAT', 'ANIME', 'FIERCE', 'HAPPY'], LABFB = ['NORMAL', 'THICK', 'THIN', 'ARCHED', 'ANGRY', 'SAD', 'BUSHY', 'NONE'], LABFM = ['NORMAL', 'SMILE', 'BIG SMILE', 'SMIRK', 'FROWN', 'OPEN', 'FANGS', 'FLAT'];
const LABFD = ['NONE', 'FRECKLES', 'MOLE', 'BEAUTY MARK', 'TEAR MOLE', 'BLUSH', 'CHEEK SCAR', 'EYE SCAR', 'NOSE SCAR', 'LIP SCAR', 'FOREHEAD SCAR'], LABFK = ['NONE', 'SUKUNA MARKS', 'CURSED LINES', 'WAR PAINT', 'TEAR TATTOO', 'LIGHTNING', 'STAR', 'NOSE BANDAGE', 'CHEEK BANDAGE', 'CURSED SEAL', 'TEMPLE CURL', 'FOX LINES'];
const LABFN = [LABFE.length, LABFB.length, LABFM.length, LABFD.length, LABFK.length, LABEC.length], LABBN = [5, 3, 4, 5, 5, 5];      // (how many of each: the numbers in a save are checked against these)
const LABFH = ['SHORT', 'AVERAGE', 'TALL'], LABFA = ['TEEN', 'YOUNG ADULT', 'ADULT', 'OLDER'], LABFS = ['MUCH LESS', 'LESS', 'NORMAL', 'MORE', 'MUCH MORE'];
const LABHS = [0.89, 0.95, 1], LABAH = [0.975, 1, 1, 0.985];      // (the height of the legs and the trunk: short, average, tall (as tall as the figure of v1.265); teens a little smaller, older people a little shorter)
const LABBTM = [['SLIM', { m: -0.9, c: -0.5, w: -0.6, h: -0.3, s: -0.4 }], ['AVERAGE', { m: 0, c: 0, w: 0, h: 0, s: 0 }], ['ATHLETIC', { m: 0.4, c: 0.6, w: -0.2, h: 0, s: 0.5 }], ['MUSCULAR', { m: 1.0, c: 1.3, w: 0.1, h: 0.2, s: 1.1 }], ['HEAVY', { m: 0.9, c: 0.8, w: 1.0, h: 0.7, s: 0.7 }]];
const LABBTW = [['SLIM', { m: -0.7, c: -0.5, w: -0.5, h: -0.3, s: -0.3 }], ['AVERAGE', { m: 0, c: 0, w: 0, h: 0, s: 0 }], ['ATHLETIC', { m: 0.35, c: -0.1, w: -0.1, h: 0.1, s: 0.4 }], ['CURVY', { m: 0.3, c: 0.9, w: -0.2, h: 0.9, s: 0 }], ['FULL', { m: 0.9, c: 0.8, w: 0.9, h: 0.8, s: 0.2 }]];      // (the build: m = the legs and arms, c = the chest (the bust), w = the waist, h = the hips, s = the shoulders; added pixels of thickness)
const labBody = o => {      // the numbers of a body: its height (hs), thickness of the limbs (m), chest (c), waist (w), hips (h), shoulders (s), the grey of the hair (gr)
  const b = o.bd || [1, 1, 1, 2, 2, 2], e = ((o.sx === 1 ? LABBTW : LABBTM)[b[0]] || LABBTM[1])[1];
  const f = 1.8;      // (in a side view only the depth shows, so the steps are made big)
  return { hs: LABHS[b[1]] * LABAH[b[2]], m: (e.m + (b[2] === 0 ? -0.2 : 0)) * f, c: (e.c + (b[3] - 2) * 0.5) * f * (o.sx === 1 ? 0.75 : 1), w: (e.w + (b[5] - 2) * 0.45) * f, h: (e.h + (b[5] - 2) * 0.2) * f, s: (e.s + (b[4] - 2) * 0.35) * f, gr: [0, 0, 0.12, 0.5][b[2]] || 0 };
};
const labR = (o, B = labBody(o)) => { const R = o.sx === 1 ? LABW : LABH, a = 0.6 + 0.4 * B.hs; return { ...R, L1: R.L1 * B.hs, L2: R.L2 * B.hs, LT: R.LT * B.hs, UA: R.UA * a, FA: R.FA * a }; };      // (the sizes of the figure for this body: the legs and the trunk with the height, the arms a little less)
function labFace(p, hx, hy, k, o) {      // the head without hair, facing right: the skull and the face, the nose, the chin, the eye, the brow, the mouth. Returns the function that draws the ear
  const M = labM(o.sk), K = c4K, w = o.sx === 1, sk = M.sk, Wt = K(LABC.white), Dk = K(LABC.dark), SKX = LABSK[labSkI(o.sk)][1];
  const E = (x, y, a, b) => c4ell(hx + x * k, hy + y * k, a * k, b * k), C = (a, b, c, d, r, s) => c4cap(hx + a * k, hy + b * k, hx + c * k, hy + d * k, r * k, s * k), R = (x, y, a, b, c) => p.rect(x, y, a * k, b * k, c);
  p.put(c4uni(E(-0.4, -0.8, w ? 5.4 : 5.7, w ? 5.8 : 6.0), E(1.2, 1.8, w ? 4.2 : 4.5, w ? 4.7 : 4.9), C(w ? 4.7 : 4.8, 1.2, 6.0, 2.4, w ? 0.8 : 0.9, 0.5)), sk);      // (the skull, the face, the nose)
  p.put(w ? E(2.8, 4.4, 2.1, 2.1) : C(-0.6, 4.7, 3.4, 5.1, 2.1, 1.9), sk, 3);      // (the chin: small for her, square for him; flat colour, so it has no bright edge that looks like teeth)
  const X = Math.round(hx + 2.9 * k), Y = Math.round(hy - 0.2 * k), mx = Math.round(hx + 4.2 * k), my = Math.round(hy + (w ? 4.4 : 4.1) * k);
  R(Math.round(hx + 4.2 * k), Math.round(hy + 2.9 * k), 1, 1, sk[0]);      // (the nostril)
  const f = o.fc || [], fe = f[0] | 0, fb = f[1] | 0, fm = f[2] | 0, fd = f[3] | 0, fk = f[4] | 0, ic = K((LABEC[f[5] | 0] || LABEC[0])[1]), ag = o.bd ? o.bd[2] : 1;
  const dot = (ux, uy, c, a = 1, b = 1) => p.rect(Math.round(hx + ux * k), Math.round(hy + uy * k), a * k, b * k, c), ln = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1; for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };      // (a block / a line in the units of the head)
  const ink = K('#241a2c'), scar = K(labMix(SKX, '#7a2830', 0.65)), mole = K(labMix(SKX, '#2a1410', 0.7)), fold = K(labMix(SKX, '#2a1410', 0.3));
  if (fk === 3) dot(0.4, -1.2, ink, 5, 2);      // (war paint: a bar across the eyes, the eye is drawn over it)
  const q = (dx, dy, c, a = 1, b = 1) => R(X + dx * k, Y + dy * k, a, b, c); let top = 0;      // (a block of the eye: dx, dy in pixels of the body, the eye of v1.265 = a white pixel and the iris in front of it)
  if (o.ex === 'blink') q(0, 0, Dk, 3);
  else {
    switch (fe) {
      case 1: top = -1; q(0, -1, Wt, 2, 2); q(1, -1, ic, 1, 2); break;
      case 2: q(1, 0, ic); break;
      case 3: top = -1; q(0, 0, Wt, 2); q(1, 0, ic); q(0, -1, Dk, 2); q(0, 1, Dk, 2); break;
      case 4: top = -1; q(0, -1, Dk, 3); q(0, 0, Wt, 2); q(1, 0, ic); break;
      case 5: top = -1; q(0, 0, Wt, 2); q(1, 0, ic); q(-1, -1, Dk); q(0, -1, Dk, 2); break;
      case 6: q(-1, 0, Wt, 3); q(1, 0, ic); break;
      case 7: q(0, 0, Wt, 2); q(1, 0, ic); q(-1, 1, Dk); break;
      case 8: top = -1; q(0, 0, Wt, 2); q(1, 0, ic); q(0, -1, Dk, 2); q(-1, -1, Dk); q(-2, -2, Dk); break;
      case 9: top = -2; q(0, -1, Wt, 2, 2); q(1, -1, ic, 1, 2); q(1, -1, Wt); q(0, -2, Dk, 2); break;
      case 10: top = -1; q(0, 0, Wt, 2); q(1, 0, ic); q(-1, -1, Dk); q(0, -1, Dk, 3); break;
      case 11: top = -1; q(0, 0, Dk); q(1, -1, Dk); q(2, 0, Dk); break;
      default: q(0, 0, Wt, 2); q(1, 0, ic);
    }
    if (w && [0, 1, 6, 7, 9].includes(fe)) { const ly = Y + top * k - 1; p.rect(X + 2 * k, ly, k, 1, Dk); p.rect(X + k, ly, k, 1, Dk); }      // (her lashes)
  }
  if (fb !== 7) {      // the eyebrow: three blocks in a row (thick: two high; thin: two; bushy: four), each can sit a step higher or lower (arched, angry, sad)
    const th = fb === 1 || fb === 6 ? 2 : 1, dy = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, -1, 0], [-1, 0, 1], [1, 0, -1], [0, 0, 0, 0]][fb], n = fb === 6 ? 4 : fb === 2 ? 2 : 3, x0 = X - k * (fb === 2 ? 0 : 1), bc = K(labMix(SKX, '#120c0a', 0.62));
    for (let i = 0; i < n; i++) p.rect(x0 + i * k, Y - 2 * k + (dy[i] || 0) * k - (th > 1 ? k : 0), k, w && k > 1 ? th : th * k, bc);
  }
  const lip = K(w ? LABC.lip : labMix(SKX, '#6a2d2a', 0.5)), inner = K('#5a1c22'), mc = (i, dy, c = lip) => R(mx - k + i * k, my + dy * k, 1, 1, c);      // (the mouth: three blocks in a row, the corners can sit higher or lower)
  switch (fm) {
    case 1: mc(0, -1); mc(1, 0); mc(2, -1); break;
    case 2: mc(0, -1); mc(2, -1); for (let i = 0; i < 3; i++) mc(i, 0, Wt); mc(1, 1, inner); break;
    case 3: mc(0, 0); mc(1, 0); mc(2, -1); break;
    case 4: mc(0, 1); mc(1, 0); mc(2, 1); break;
    case 5: for (let i = 0; i < 3; i++) mc(i, 0); mc(1, 1, inner); mc(2, 1, inner); mc(1, 2); mc(2, 2); break;
    case 6: for (let i = 0; i < 3; i++) mc(i, 0); mc(0, 1, Wt); mc(2, 1, Wt); break;
    case 7: R(mx - k, my, 3, 1, K(labMix(SKX, '#2a1410', 0.55))); break;
    default: for (let i = 0; i < 3; i++) mc(i, 0);
  }
  if (w && fm !== 2 && fm !== 5 && fm !== 6 && fm !== 7) mc(1, 1, K('#9c3f48'));      // (the lower lip of her)
  if (ag >= 2) { ln(3.4, 3.2, 3.0, 4.2, fold); if (ag === 3) { ln(1.6, -0.2, 0.9, -0.9, fold); ln(1.6, 0.2, 0.9, 0.6, fold); dot(2.6, 1.0, fold, 2); } }      // (the lines of age: by the mouth, then at the eye and under it)
  switch (fd) {      // a detail: freckles, moles, a blush, scars
    case 1: for (const [x, y] of [[1.2, 1.4], [2.4, 1.3], [3.3, 1.6], [1.8, 2.4], [2.9, 2.5]]) dot(x, y, K(labMix(SKX, '#6a3a20', 0.45))); break;
    case 2: dot(1.8, 2.6, mole); break;
    case 3: dot(3.1, 3.5, mole); break;
    case 4: dot(3.0, 1.3, mole); break;
    case 5: dot(1.6, 1.8, K(labMix(SKX, '#ff6a80', 0.5)), 2); break;
    case 6: ln(1.0, 0.9, 3.0, 3.0, scar); break;
    case 7: ln(3.1, -2.6, 3.6, 1.8, scar); break;
    case 8: ln(4.0, 1.1, 5.7, 1.8, scar); break;
    case 9: ln(3.9, 3.6, 4.3, 5.2, scar); break;
    case 10: ln(2.4, -4.4, 3.6, -2.6, scar); break;
  }
  switch (fk) {      // a face mark or a tattoo
    case 1: ln(1.8, 1.6, 4.0, 1.8, ink); ln(1.6, 2.6, 3.6, 2.8, ink); break;
    case 2: ln(2.6, 1.6, 2.6, 3.2, ink); ln(3.4, 1.6, 3.4, 3.2, ink); break;
    case 4: dot(3.0, 1.2, K('#2a3a8a'), 1, 2); break;
    case 5: ln(1.2, 0.8, 2.0, 1.8, K('#3ab0ff')); ln(2.0, 1.8, 1.6, 1.8, K('#3ab0ff')); ln(1.6, 1.8, 2.6, 3.0, K('#3ab0ff')); break;
    case 6: for (const [x, y] of [[2.0, 1.8], [2.0, 1.0], [2.0, 2.6], [1.2, 1.8], [2.8, 1.8]]) dot(x, y, K('#f0c850')); break;
    case 7: dot(3.9, 1.2, K('#f4f1ea'), 3, 1); dot(3.9, 2.0, K('#f4f1ea'), 3, 1); dot(4.6, 1.2, K('#d8c9a8'), 1, 2); break;
    case 8: dot(1.4, 1.4, K('#f4f1ea'), 3, 3); dot(2.4, 1.4, K('#d8c9a8'), 1, 3); dot(1.4, 2.4, K('#d8c9a8'), 3, 1); break;
    case 9: for (const [x, y] of [[2.4, 1.0], [1.8, 1.6], [3.0, 1.6], [2.4, 2.2], [2.4, 1.6]]) dot(x, y, K('#d02a35')); break;
    case 10: for (const [x, y] of [[0.6, 0.5], [1.0, 0.2], [1.4, 0.5], [1.2, 0.9]]) dot(x, y, ink); break;
    case 11: ln(1.4, 1.4, 3.0, 1.2, ink); ln(1.4, 2.0, 3.0, 2.0, ink); ln(1.4, 2.6, 3.0, 2.8, ink); break;
  }
  const ec = Object.assign([sk[1], sk[1], sk[1], sk[1]], { o: sk.o });
  return () => { p.put(E(-1.6, 1.1, 1.0, 1.55), ec, 3); R(Math.round(hx - 1.9 * k), Math.round(hy + 0.7 * k), 1, 1, sk[0]); };
}
// ---------------------------------------------------------------- the clothes (v1.265)
// The user (v1.265): "now make multiple clothes such as jujutsu sorcerers uniform or just casual uniforms, make shit like that make 40 for each gender". Answers: a mix (10 sorcerer outfits, 10 casual, 10 real uniforms, 10 formal / traditional) for each, a CLOTHES tab with a small full-body picture of every outfit, fixed designs (no colour picker), and extras: capes and long coats, gloves, scarves, ties and bags (the GEAR tab).
// THE CLOTHES are data: an outfit is [name, cut of the top, sleeve (0 none, 1 short, 2 three-quarter, 3 long, 4 wide), bottom, shoes, colours [top, bottom, shoes, trim, shirt / socks, tie / ribbon / sash, pattern of the skirt], flags, pattern of the skirt]; labDrawHuman draws it over the body with the same capsules as the rest. Flags: tie, bow, ribbon, front (shirt front), belt, sash, side (stripes), epa, badge, and a pattern of the top: stripe, vstripe, check, dot, flower.
// the cuts of a top: [thicker than a T-shirt, lower end (negative: longer), collar, front, a seam at the hem, colour of the cuffs (3 trim, 4 shirt, 0 none)]
const LABT = {
  tee: [0, 0, '', '', 0, 0], long: [0.1, 0, '', '', 0, 0], polo: [0, 0, 'polo', 'dot', 0, 0], shirt: [0.15, -0.06, 'shirt', 'btn', 0, 0], hood: [0.5, -0.1, 'hood', '', 1, 3], jkt: [0.5, -0.14, 'high', 'btn', 0, 0],
  blz: [0.4, -0.12, 'lapel', 'btn2', 0, 4], zip: [0.4, -0.08, 'high', 'zip', 1, 3], bmb: [0.5, -0.04, 'rib', 'zip', 1, 3], den: [0.4, -0.08, 'shirt', 'btn', 1, 0], lth: [0.4, -0.06, 'lapel', 'zip', 0, 0],
  sweat: [0.4, -0.08, 'rib', '', 1, 3], tank: [0, 0, '', '', 0, 0], vest: [0.2, -0.06, 'v', 'btn', 0, 0], jers: [0.15, -0.04, '', '', 0, 0], gi: [0.3, -0.08, 'wrap', '', 0, 0], robe: [0.5, -0.1, 'wrap', '', 0, 0],
  dress: [0, 0, '', '', 0, 0], lab: [0.6, -0.2, 'lapel', 'btn', 0, 4], turtle: [0.15, -0.04, 'turtle', '', 0, 0], crop: [0, 0.24, '', '', 0, 0], chef: [0.5, -0.12, 'high', 'btn2', 0, 0], sailor: [0.1, -0.02, 'sailor', '', 0, 3], haori: [0.5, -0.1, 'wrap', '', 0, 0], scrub: [0.1, -0.02, 'v', '', 0, 0]
};
// the bottoms: [thickness at the hip, at the knee, at the ankle, how far down the leg they go (0 bare, 1 to the knee, 2 to the ankle)]; skirts: [the row where the hem ends, how wide it is at the hem]; long tops: the row of the hem
const LABB = { jeans: [5, 4.1, 3.1, 2], pants: [5, 4.3, 3.4, 2], baggy: [5.8, 5.3, 4.7, 2], tight: [4.6, 3.7, 2.8, 2], jog: [5, 4.3, 3.3, 2], shorts: [5.2, 4.8, 4.4, 0.62], bermuda: [5.2, 4.6, 3.9, 1.3], hakama: [6.4, 6.2, 6.0, 2] };
const LABSKT = { skirt: [66, 7.0], pleat: [74, 7.4], pencil: [76, 6.0], midi: [85, 7.4], maxi: [96, 8.0] }, LABLONG = { robe: 94, haori: 84, lab: 78, chef: 72 };
const LABOM = [      // HIM: sorcerer outfits, casual, uniforms, formal and traditional (10 each)
  ['TOKYO UNIFORM', 'jkt', 3, 'pants', 'dress', ['#2b3a66', '#222e55', '#14141c', '#d9b64c', '#e8e8ee']],
  ['KYOTO UNIFORM', 'jkt', 3, 'pants', 'dress', ['#40527f', '#33426a', '#14141c', '#e8e6f2', '#e8e8ee']],
  ['SORCERER HOODIE', 'hood', 3, 'pants', 'sneak', ['#262634', '#30303f', '#1b1b24', '#8a63e0', '#262634']],
  ['MISSION GEAR', 'zip', 3, 'baggy', 'boot', ['#33403a', '#4d5742', '#2a211b', '#a8ae96', '#33403a']],
  ['WHITE UNIFORM', 'jkt', 3, 'pants', 'dress', ['#ecebf0', '#d6d6e0', '#2a2a34', '#3a4a7a', '#ecebf0']],
  ['TEACHER BLACK', 'jkt', 3, 'pants', 'boot', ['#1a1a22', '#1a1a22', '#0e0e12', '#9a9aaa', '#1a1a22']],
  ['HEIAN ROBE', 'robe', 4, 'none', 'geta', ['#e8e4f0', '#e8e4f0', '#6a4a34', '#9a6ac8', '#e8e4f0'], 'sash'],
  ['CURSE USER', 'turtle', 3, 'pants', 'boot', ['#22222c', '#2c2c38', '#16161c', '#7a5ad8', '#22222c'], 'belt'],
  ['TRAINING SUIT', 'zip', 3, 'jog', 'sneak', ['#243a6e', '#243a6e', '#eaeaf0', '#eaeaf0', '#243a6e'], 'side'],
  ['SHRINE PRIEST', 'gi', 3, 'hakama', 'geta', ['#f0eee8', '#8fa4bc', '#6a4a34', '#3a3a46', '#f0eee8'], 'belt'],
  ['WHITE T-SHIRT', 'tee', 1, 'jeans', 'sneak', ['#e9e8e4', '#3a5a98', '#e8e8ec', '#3a3a46', '#e9e8e4']],
  ['BLACK T-SHIRT', 'tee', 1, 'jeans', 'sneak', ['#25252d', '#3a5a98', '#e8e8ec', '#3a3a46', '#25252d']],
  ['HOODIE', 'hood', 3, 'jeans', 'sneak', ['#6f7f96', '#3a5a98', '#e8e8ec', '#55627a', '#6f7f96']],
  ['DENIM JACKET', 'den', 3, 'jeans', 'sneak', ['#4a6ea8', '#2a3a58', '#e8e8ec', '#d0daee', '#e9e8e4']],
  ['LEATHER JACKET', 'lth', 3, 'jeans', 'boot', ['#33261f', '#2c3350', '#1c1410', '#b8b8c6', '#25252d']],
  ['BOMBER JACKET', 'bmb', 3, 'pants', 'sneak', ['#41603c', '#b8a272', '#e8e8ec', '#e8832a', '#41603c']],
  ['STRIPED SHIRT', 'long', 3, 'jeans', 'sneak', ['#e9e8e4', '#3a5a98', '#e8e8ec', '#2f4f9a', '#e9e8e4'], 'stripe'],
  ['FLANNEL SHIRT', 'shirt', 3, 'jeans', 'boot', ['#b03030', '#3a5a98', '#4a3524', '#22222a', '#b03030'], 'check'],
  ['HAWAIIAN SHIRT', 'shirt', 1, 'bermuda', 'sandal', ['#2a8aa8', '#d8c9a0', '#8a5a34', '#f4e45a', '#2a8aa8'], 'flower'],
  ['TANK TOP', 'tank', 0, 'shorts', 'sneak', ['#e0602a', '#6a6e7c', '#e8e8ec', '#3a3a46', '#e0602a']],
  ['SCHOOL BLAZER', 'blz', 3, 'pants', 'dress', ['#2b3a66', '#5f6475', '#14141c', '#d9b64c', '#f4f1ea', '#a82a3a'], 'tie'],
  ['JUMPSUIT', 'zip', 3, 'pants', 'boot', ['#35629e', '#35629e', '#2a211b', '#e0b82a', '#35629e'], 'belt'],
  ['SOCCER KIT', 'jers', 1, 'shorts', 'cleat', ['#d02a35', '#f0f0f4', '#1c1c24', '#f0f0f4', '#d02a35'], 'side'],
  ['BASKET KIT', 'tank', 0, 'bermuda', 'sneak', ['#f2b21c', '#f2b21c', '#f0f0f4', '#2a2a6e', '#f2b21c'], 'side'],
  ['KARATE GI', 'gi', 3, 'baggy', 'bare', ['#f0eee8', '#f0eee8', '#f0eee8', '#1c1c22', '#f0eee8'], 'belt'],
  ['POLICE', 'shirt', 1, 'pants', 'dress', ['#6f8fc0', '#222e55', '#14141c', '#d9b64c', '#6f8fc0', '#1c1c24'], 'tie epa badge'],
  ['DOCTOR', 'lab', 3, 'pants', 'dress', ['#f4f4f8', '#3a8aa8', '#e8e8ec', '#c0c4d0', '#3a8aa8']],
  ['CHEF', 'chef', 3, 'pants', 'work', ['#f4f4f6', '#2a2a34', '#1c1c22', '#c0c4d0', '#f4f4f6']],
  ['PILOT', 'shirt', 1, 'pants', 'dress', ['#f4f4f8', '#222e55', '#14141c', '#d9b64c', '#f4f4f8', '#1c1c24'], 'tie epa'],
  ['FIRE FIGHTER', 'zip', 3, 'baggy', 'boot', ['#e8b81c', '#3a3a44', '#1c1c22', '#c8ccd8', '#e8b81c'], 'side'],
  ['BLACK SUIT', 'blz', 3, 'pants', 'dress', ['#1c1c24', '#1c1c24', '#0e0e12', '#3a3a48', '#f4f1ea', '#8a2230'], 'tie'],
  ['NAVY SUIT', 'blz', 3, 'pants', 'dress', ['#2b3a66', '#2b3a66', '#14141c', '#3a4a7a', '#f4f1ea', '#d9b64c'], 'tie'],
  ['GREY SUIT', 'blz', 3, 'pants', 'dress', ['#8e92a0', '#8e92a0', '#2a2a34', '#6a6e7c', '#f4f1ea', '#2a4a8a'], 'tie'],
  ['WHITE SUIT', 'blz', 3, 'pants', 'dress', ['#ecebf0', '#ecebf0', '#c8c4b8', '#c8c8d4', '#1c1c24', '#8a2230'], 'tie'],
  ['TUXEDO', 'blz', 3, 'pants', 'dress', ['#16161c', '#16161c', '#0c0c10', '#3a3a48', '#f4f1ea', '#16161c'], 'bow front'],
  ['BUSINESS VEST', 'vest', 3, 'pants', 'dress', ['#3e4356', '#3e4356', '#1c1c22', '#8e92a0', '#f4f1ea', '#8a2230'], 'tie'],
  ['KIMONO', 'robe', 3, 'none', 'geta', ['#2a3f6e', '#2a3f6e', '#6a4a34', '#2a3f6e', '#2a3f6e', '#d9b64c'], 'sash'],
  ['YUKATA', 'robe', 3, 'none', 'geta', ['#7fb0d8', '#7fb0d8', '#6a4a34', '#f2f2fa', '#7fb0d8', '#d8452a'], 'sash flower'],
  ['HAORI HAKAMA', 'haori', 4, 'hakama', 'geta', ['#16161c', '#58688a', '#6a4a34', '#e8e0c8', '#e8e4da', '#e8e0c8'], 'sash'],
  ['MONK ROBE', 'robe', 4, 'none', 'sandal', ['#8a2f2a', '#8a2f2a', '#5a3a24', '#d6a82a', '#8a2f2a', '#d6a82a'], 'sash']
];
const LABOW = [      // HER: the same four kinds
  ['TOKYO UNIFORM', 'jkt', 3, 'pleat', 'dress', ['#2b3a66', '#222e55', '#14141c', '#d9b64c', '#e8e8ee']],
  ['KYOTO UNIFORM', 'jkt', 3, 'pleat', 'dress', ['#40527f', '#33426a', '#14141c', '#e8e6f2', '#e8e8ee']],
  ['SORCERER HOODIE', 'hood', 3, 'tight', 'sneak', ['#262634', '#30303f', '#1b1b24', '#8a63e0', '#262634']],
  ['MISSION GEAR', 'zip', 3, 'baggy', 'boot', ['#33403a', '#4d5742', '#2a211b', '#a8ae96', '#33403a']],
  ['WHITE UNIFORM', 'jkt', 3, 'pleat', 'dress', ['#ecebf0', '#d6d6e0', '#2a2a34', '#3a4a7a', '#ecebf0']],
  ['TEACHER BLACK', 'jkt', 3, 'pants', 'boot', ['#1a1a22', '#1a1a22', '#0e0e12', '#9a9aaa', '#1a1a22']],
  ['HEIAN ROBE', 'robe', 4, 'none', 'geta', ['#e8e4f0', '#e8e4f0', '#6a4a34', '#9a6ac8', '#e8e4f0'], 'sash'],
  ['CURSE USER', 'turtle', 3, 'tight', 'boot', ['#22222c', '#2c2c38', '#16161c', '#7a5ad8', '#22222c'], 'belt'],
  ['TRAINING SUIT', 'zip', 3, 'jog', 'sneak', ['#243a6e', '#243a6e', '#eaeaf0', '#eaeaf0', '#243a6e'], 'side'],
  ['SHRINE MAIDEN', 'gi', 4, 'hakama', 'geta', ['#f4f1ea', '#c0302a', '#6a4a34', '#c0302a', '#f4f1ea'], 'belt'],
  ['PINK TOP', 'tee', 1, 'jeans', 'sneak', ['#e8a8c2', '#3a5a98', '#e8e8ec', '#3a3a46', '#e8a8c2']],
  ['TEE AND SKIRT', 'tee', 1, 'skirt', 'sneak', ['#e9e8e4', '#c04070', '#e8e8ec', '#3a3a46', '#e9e8e4']],
  ['SUMMER DRESS', 'dress', 0, 'midi', 'sandal', ['#f2d65c', '#f2d65c', '#8a5a34', '#f2d65c', '#f2d65c']],
  ['HOODIE', 'hood', 3, 'tight', 'sneak', ['#c05a8a', '#26262f', '#e8e8ec', '#a04070', '#c05a8a']],
  ['DENIM SKIRT', 'den', 3, 'skirt', 'sneak', ['#4a6ea8', '#e9e8e4', '#e8e8ec', '#d0daee', '#e9e8e4']],
  ['LEATHER JACKET', 'lth', 3, 'tight', 'boot', ['#33261f', '#1c1c24', '#1c1410', '#b8b8c6', '#e9e8e4']],
  ['STRIPED TOP', 'long', 3, 'jeans', 'sneak', ['#e9e8e4', '#3a5a98', '#e8e8ec', '#2f4f9a', '#e9e8e4'], 'stripe'],
  ['FLORAL DRESS', 'dress', 1, 'midi', 'sandal', ['#f2e8f0', '#f2e8f0', '#8a5a34', '#e06a9a', '#f2e8f0'], 'flower'],
  ['CROP TOP', 'crop', 1, 'shorts', 'sneak', ['#6a4ad8', '#3a5a98', '#e8e8ec', '#e9e8e4', '#6a4ad8']],
  ['SWEATER SKIRT', 'sweat', 3, 'maxi', 'dress', ['#e8d8c0', '#6a4a6e', '#8a5a34', '#c8b090', '#e8d8c0']],
  ['SAILOR UNIFORM', 'sailor', 1, 'pleat', 'sock', ['#f4f4f8', '#2b3a66', '#2a1a14', '#2b3a66', '#f4f4f8', '#c0302a']],
  ['SCHOOL BLAZER', 'blz', 3, 'pleat', 'sock', ['#2b3a66', '#6a2a3a', '#2a1a14', '#d9b64c', '#f4f1ea', '#a82a3a', '#2a1a24'], 'tie', 'check'],
  ['SOCCER KIT', 'jers', 1, 'shorts', 'cleat', ['#d02a35', '#f0f0f4', '#1c1c24', '#f0f0f4', '#d02a35'], 'side'],
  ['BASKET KIT', 'tank', 0, 'bermuda', 'sneak', ['#f2b21c', '#f2b21c', '#f0f0f4', '#2a2a6e', '#f2b21c'], 'side'],
  ['KARATE GI', 'gi', 3, 'baggy', 'bare', ['#f0eee8', '#f0eee8', '#f0eee8', '#1c1c22', '#f0eee8'], 'belt'],
  ['POLICE', 'shirt', 1, 'pants', 'dress', ['#6f8fc0', '#222e55', '#14141c', '#d9b64c', '#6f8fc0', '#1c1c24'], 'tie epa badge'],
  ['NURSE', 'scrub', 1, 'pants', 'sneak', ['#f2a8c0', '#f2a8c0', '#f4f4f8', '#e9e8e4', '#f2a8c0', '#d02a35'], 'badge'],
  ['DOCTOR', 'lab', 3, 'pants', 'dress', ['#f4f4f8', '#3a8aa8', '#e8e8ec', '#c0c4d0', '#3a8aa8']],
  ['CHEF', 'chef', 3, 'pants', 'work', ['#f4f4f6', '#2a2a34', '#1c1c22', '#c0c4d0', '#f4f4f6']],
  ['FLIGHT CREW', 'blz', 3, 'pencil', 'heel', ['#25397a', '#25397a', '#14141c', '#d9b64c', '#f4f1ea', '#d02a35'], 'ribbon'],
  ['BLACK SUIT', 'blz', 3, 'pencil', 'heel', ['#1c1c24', '#1c1c24', '#0e0e12', '#3a3a48', '#f4f1ea', '#8a2230'], 'ribbon'],
  ['NAVY SUIT', 'blz', 3, 'pants', 'heel', ['#2b3a66', '#2b3a66', '#14141c', '#3a4a7a', '#f4f1ea', '#d9b64c'], 'tie'],
  ['GREY SUIT', 'blz', 3, 'pencil', 'heel', ['#8e92a0', '#8e92a0', '#2a2a34', '#6a6e7c', '#f4f1ea', '#2a4a8a'], 'ribbon'],
  ['TUXEDO', 'blz', 3, 'pants', 'heel', ['#16161c', '#16161c', '#0c0c10', '#3a3a48', '#f4f1ea', '#16161c'], 'bow front'],
  ['EVENING GOWN', 'dress', 0, 'maxi', 'heel', ['#4a1f6e', '#4a1f6e', '#14141c', '#d9b64c', '#4a1f6e']],
  ['RED DRESS', 'dress', 0, 'midi', 'heel', ['#c0202a', '#c0202a', '#14141c', '#e8e8ee', '#c0202a']],
  ['WEDDING DRESS', 'dress', 0, 'maxi', 'heel', ['#f6f2f8', '#f6f2f8', '#e8e4ec', '#e8d8f0', '#f6f2f8']],
  ['KIMONO', 'robe', 3, 'none', 'geta', ['#c04070', '#c04070', '#6a4a34', '#f2e8d0', '#c04070', '#d9b64c'], 'sash flower'],
  ['YUKATA', 'robe', 3, 'none', 'geta', ['#7fa8d8', '#7fa8d8', '#6a4a34', '#f2f2fa', '#7fa8d8', '#d8452a'], 'sash flower'],
  ['GRAD HAKAMA', 'gi', 4, 'hakama', 'boot', ['#e8b8c8', '#7a1f3a', '#2a1a14', '#f4e8ec', '#e8b8c8', '#7a1f3a'], 'flower belt']
];
const labOutfit = o => { const l = o.sx === 1 ? LABOW : LABOM, e = l[o.cl | 0] || l[0], d = new Set((e[6] || '').split(' ')), c = e[5].slice(); c[5] = c[5] || c[3]; c[6] = c[6] || c[3]; return { n: e[0], t: e[1], s: e[2], b: e[3], f: e[4], c, d, k: ['stripe', 'vstripe', 'check', 'dot', 'flower'].find(x => d.has(x)) || '', k2: e[7] || '' }; };
const labGear = o => { const G = {}; (o.sx === 1 ? LABXW : LABXM).forEach((e, i) => { if (e[2] === 2 && (((o.xm | 0) >> i) & 1)) G[e[1]] = e[4]; }); return G; };      // (what he wears on his body: the cape or coat, neckwear, gloves, bag)
function labPat(p, sh, kind, col) {      // a pattern over the pixels of a shape: wide stripes across, thin stripes down, checks, dots, small flowers
  if (!kind) return; const c = c4K(col);
  for (let y = Math.floor(sh.b[1]); y <= Math.ceil(sh.b[3]); y++) for (let x = Math.floor(sh.b[0]); x <= Math.ceil(sh.b[2]); x++) {
    if (!sh.f(x + 0.5, y + 0.5)) continue; const j = Math.floor(y / 6), cx = (x + (j & 1) * 3) % 6, cy = y % 6;
    if (kind === 'stripe' ? y % 4 < 2 : kind === 'vstripe' ? x % 4 === 0 : kind === 'check' ? ((x >> 1) + (y >> 1)) % 2 === 0 : kind === 'dot' ? x % 4 === 0 && y % 4 === 2 : (cx === 2 && cy >= 1 && cy <= 3) || (cy === 2 && cx >= 1 && cx <= 3)) p.px(x, y, c);
  }
}
function labDrawHuman(o) {
  const w = o.sx === 1, B = labBody(o), R = labR(o, B), p = new C4Pix(R.W, R.H), J = c4xRig(R, { ...o, y: R.GY - R.AH - (R.L1 + R.L2) * 0.992 + (o.dy || 0) }), { P, Nk, Sh, hd, arms, legs } = J, at = (t, d = 0) => J.at(t, d), M = labM(o.sk), br = o.br || 0, sc = (w ? 0.9 : 1) * (1 + 0.07 * (B.m + B.s * 0.6) / 1.8), K = c4K, yy = v => R.GY - (LABH.GY - v) * B.hs, lm = B.m * 0.4;      // (yy: a row of the figure of v1.265 on this body (the hems of the long things); lm: the legs are thicker or thinner)
  const S = labStyle(o), H = labCtx(p, hd[0], hd[1], 1, o.hc, w, M, B.gr), O = labOutfit(o), C = O.c, F = O.d, G = labGear(o), co = G.out, cs = co && co.k !== 'cape' ? co : 0, nw = G.neck, gl = G.glove, bg = G.bag;
  const mt = (n, far) => c4M(C[n], far), [tg, tl, tcol, tfr, thm, tcf] = LABT[O.t] || LABT.tee, [b0, b1, b2, cv] = LABB[O.b] || [0, 0, 0, 0], skt = LABSKT[O.b], lgH = LABLONG[O.t] ? yy(LABLONG[O.t]) : 0;
  const drawArm = k => {      // the bare arm, then the sleeve over it (short, three-quarter, long, wide; a coat has its own), the gloves
    const a = arms[k], far = k ? 0 : 0.1, sm = M['sk' + (k ? '' : 'F')], E = a.E, W = a.W, h = a.h, sl = cs ? (cs.k === 'cloak' ? 4 : 3) : O.s, wide = sl === 4, th = cs ? 0.5 : 0, tm = cs ? c4M(cs.c, far) : O.t === 'vest' ? mt(4, far) : mt(0, far), cu = cs ? c4M(cs.c2, far) : tcf ? mt(tcf, far) : 0, pk = cs ? '' : O.k;
    p.put(c4uni(c4ell(Sh[0], Sh[1], 4.5 * sc, 4.5 * sc), c4cap(Sh[0], Sh[1], E[0], E[1], 3.6 * sc, 3.0 * sc)), sm); p.put(c4cap(E[0], E[1], W[0], W[1], 3.0 * sc, 2.3 * sc), sm); p.put(c4ell(h[0], h[1], 2.5 * sc, 2.9 * sc), sm);      // (the shoulder, the arm, the hand)
    if (sl >= 1) {
      const f1 = sl === 1 ? 0.5 : 1, m1 = [Sh[0] + (E[0] - Sh[0]) * f1, Sh[1] + (E[1] - Sh[1]) * f1], s1 = c4uni(c4ell(Sh[0], Sh[1], (4.7 + th) * sc, (4.7 + th) * sc), c4cap(Sh[0], Sh[1], m1[0], m1[1], (4.5 + th) * sc, ((sl === 1 ? 4.1 : wide ? 4.8 : 3.9) + th) * sc));
      p.put(s1, tm, sl === 1 ? 1 : 0); labPat(p, s1, pk, C[3]);
      if (sl >= 2) {
        const f2 = sl === 2 ? 0.5 : 1, q = [E[0] + (W[0] - E[0]) * f2, E[1] + (W[1] - E[1]) * f2], s2 = c4cap(E[0], E[1], q[0], q[1], ((wide ? 4.8 : 3.9) + th) * sc, ((wide ? 5.4 : 3.4) + th) * sc);
        p.put(s2, tm, 0); labPat(p, s2, pk, C[3]); if (F.has('side') && !cs) { p.line([Sh[0], Sh[1] + 1], E, K(C[3])); p.line(E, q, K(C[3])); }
        if (sl >= 3 && cu && !wide) p.put(c4ell(q[0], q[1] + 0.2, (3.1 + th) * sc, 1.3 * sc), cu, 1);
      }
    }
    if (gl) {      // gloves: the hand and the wrist (long gloves: up to the elbow), half gloves leave the fingers bare
      const gc = c4M(gl.c, far), hand = gl.k === 'fing' ? c4clip(c4ell(h[0], h[1], 2.8 * sc, 3.2 * sc), (x, y) => y >= h[1] - 0.4) : c4ell(h[0], h[1], 2.8 * sc, 3.2 * sc);
      p.put(c4uni(gl.k === 'long' ? c4cap(E[0], E[1], W[0], W[1], 3.2 * sc, 2.7 * sc) : c4cap(W[0], W[1] - 1.4, h[0], h[1], 2.7 * sc, 2.8 * sc), hand), gc);
    }
  };
  const drawLeg = k => {      // the bare leg, the trousers over it (to the knee, or to the ankle), the shoe
    const l = legs[k], s = k ? '' : 'F', far = k ? 0 : 0.1, Hp = [P[0] + 0.3, P[1] + 1.2], ang = -(l.a || 0) * C4RAD, ca = Math.cos(ang), sa = Math.sin(ang), Rt = (x, y) => [l.ax + x * ca - y * sa, l.ay + x * sa + y * ca], ak = [l.ax, l.ay - 2.4], Kn = l.K, bm = mt(1, far), sm = M['sk' + s], sh = mt(2, far), f = O.f;
    if (cv < 2) p.put(c4uni(c4cap(Hp[0], Hp[1], Kn[0], Kn[1], (w ? 4.9 : 4.5) + lm, 3.8 + lm), c4cap(Kn[0], Kn[1], ak[0], ak[1], 3.8 + lm, 2.8 + lm * 0.6)), sm);      // (a bare leg: under a skirt or short trousers)
    if (f === 'sock') { const q = [ak[0] + (Kn[0] - ak[0]) * 0.55, ak[1] + (Kn[1] - ak[1]) * 0.55]; p.put(c4cap(ak[0], ak[1], q[0], q[1], 3.0, 3.5), c4M(C[4], far)); }      // (a knee sock)
    if (cv > 0) {
      const f1 = Math.min(cv, 1), r0 = b0 + lm + (w ? 0.5 : 0), q = [Hp[0] + (Kn[0] - Hp[0]) * f1, Hp[1] + (Kn[1] - Hp[1]) * f1], thigh = c4cap(Hp[0], Hp[1], q[0], q[1], r0, r0 + (b1 + lm - r0) * f1);
      let sh2 = thigh; if (cv > 1) { const f2 = cv - 1, q2 = [Kn[0] + (ak[0] - Kn[0]) * f2, Kn[1] + (ak[1] - Kn[1]) * f2]; sh2 = c4uni(thigh, c4cap(Kn[0], Kn[1], q2[0], q2[1], b1 + lm, b1 + lm + (b2 - b1) * f2)); if (F.has('side')) p.line(Kn, q2, K(C[3])); }
      p.put(sh2, bm); if (O.b === 'jog') p.put(c4ell(ak[0], ak[1] - 0.4, b2 + lm + 0.4, 1.2), mt(3, far), 1); if (F.has('side')) p.line([Hp[0] + 0.4, Hp[1] + 4], cv > 1 ? Kn : q, K(C[3]));
    }
    const hh = Rt(-3.2, 0.3), tt = Rt(7.0, 0.9), sole = K(LABC.sole);      // (the shoe)
    if (f === 'sneak' || f === 'cleat') { p.put(c4cap(hh[0], hh[1], tt[0], tt[1], 3.1, 2.3), sh); p.line(Rt(-3.0, 3.3), Rt(7.4, 3.0), sole); if (f === 'sneak') { const m1 = Rt(5.4, -0.6), m2 = Rt(3.6, -1.6); p.px(m1[0], m1[1], sh[0]); p.px(m2[0], m2[1], sh[0]); } else for (const x of [-1.5, 1.5, 4.5]) { const q = Rt(x, 4.0); p.px(q[0], q[1], sole); } }
    else if (f === 'dress' || f === 'sock') { const a = Rt(-2.8, 0.8), b = Rt(6.4, 1.4), q = Rt(4.4, 0.2); p.put(c4cap(a[0], a[1], b[0], b[1], 2.8, 2.0), sh); p.line(Rt(-2.8, 3.1), Rt(6.8, 3.0), sole); p.px(q[0], q[1], sh[3]); }
    else if (f === 'heel') { const a = Rt(-2.2, -0.2), b = Rt(6.0, 2.6); p.put(c4cap(a[0], a[1], b[0], b[1], 2.5, 1.5), sh); p.line(Rt(-2.4, 1.6), Rt(-2.4, 4.0), sh[0]); }
    else if (f === 'sandal' || f === 'bare') { p.put(c4cap(hh[0], hh[1], tt[0], tt[1], 2.6, 1.8), sm); if (f === 'sandal') { p.line(Rt(-3.0, 3.2), Rt(7.0, 2.9), sh[1]); p.line(Rt(1.0, -0.8), Rt(1.4, 3.0), sh[1]); p.line(Rt(4.0, -0.4), Rt(4.4, 3.0), sh[1]); } }
    else if (f === 'geta') { const a = Rt(-3.0, 0.0), b = Rt(7.0, 0.4); p.put(c4cap(a[0], a[1], b[0], b[1], 2.6, 1.8), c4M('#e8e4da', far)); for (const x of [-1.2, 4.6]) { const q = Rt(x, 2.6); p.rect(Math.round(q[0]), Math.round(q[1]), 2, 3, sh[1]); } p.line(Rt(-3, 2.4), Rt(7, 2.4), sh[0]); }
    else { p.put(c4cap(l.ax, l.ay - 9, l.ax, l.ay - 0.5, 3.4, 3.2), sh); p.put(c4cap(hh[0], hh[1], tt[0], tt[1], 3.1, 2.3), sh); p.line(Rt(-3.0, 3.3), Rt(7.4, 3.0), sole); p.line([l.ax - 3.2, l.ay - 8.8], [l.ax + 3.2, l.ay - 8.8], sh[3]); }      // (a boot)
  };
  const bt = at(0, -5.4), h0 = at(0), h1 = at(0.2), t2 = at(w ? 0.37 : 0.38), t3 = at(w ? 0.66 : 0.68), bu = at(0.7, 4.0 + br * 0.3 + (w ? B.c * 0.35 : 0));
  const torso = (g, t, hem, crop) => {      // the top: the chest (and the bust for her), the waist, down to the hem (a long hem goes on down to the row `hem`)
    const lo = at((w ? 0.17 : 0.16) + t), r0 = (crop ? (w ? 4.6 : 5.6) : w ? 5.6 : 6.5) + B.h * 0.5, bc = B.c, bw = B.w, bs = B.s, q = [];
    if (w) q.push(c4ell(bu[0], bu[1], 4.5 + g + bc, 4.6 + g + bc), c4cap(lo[0], lo[1], t2[0], t2[1], r0 + g, 4.3 + g * 0.6 + bw), c4cap(t2[0], t2[1], t3[0], t3[1], 4.3 + g * 0.6 + bw, 5.5 + g + bc * 0.4), c4cap(t3[0], t3[1], Nk[0], Nk[1], 5.5 + g + bc * 0.4, 3.8 + g * 0.5 + bs * 0.6));
    else q.push(c4cap(lo[0], lo[1], t2[0], t2[1], r0 + g, 6.1 + g + bw), c4cap(t2[0], t2[1], t3[0], t3[1], 6.1 + g + bw, 7.3 + br * 0.3 + g + bc), c4cap(t3[0], t3[1], Nk[0], Nk[1], 7.3 + br * 0.3 + g + bc, 4.8 + g * 0.5 + bs));
    if (hem) q.push(c4clip(c4cap(lo[0], lo[1], P[0] + 0.6, hem - 3, r0 + g, (w ? 7.0 : 7.4) + g * 0.3 + B.h * 0.6), (x, y) => y <= hem));
    return c4uni(...q);
  };
  const fill = (sh, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = Math.floor(sh.b[0]); x <= Math.ceil(sh.b[2]); x++) if (sh.f(x + 0.5, y + 0.5)) p.px(x, y, c); };      // (the pixels of a shape between two rows)
  const edge = (sh, y) => { let x = Math.ceil(sh.b[2]); while (x > sh.b[0] && !sh.f(x + 0.5, y + 0.5)) x--; return x; }, edgeB = (sh, y) => { let x = Math.floor(sh.b[0]); while (x < sh.b[2] && !sh.f(x + 0.5, y + 0.5)) x++; return x; };      // (the front and the back of a shape on a row)
  labBack(H, S, o);      // (the hair behind the body: long hair, a ponytail, a braid; it hangs straight down from the head)
  if (co && co.k === 'cape') { const a = at(0.86, -3), z = R.GY - 12, e = [P[0] - 8.2, z - 3]; p.put(c4clip(c4cap(a[0], a[1], e[0], e[1], 3.2, 7.8), (x, y) => y <= z), c4M(co.c)); p.line([e[0] - 6.4, z - 1], [e[0] + 6.4, z - 1], K(co.c2)); }      // (a cape hangs behind him)
  if (bg && bg.k === 'pack') { const c = at(0.5, -9.2); p.put(c4ell(c[0], c[1], 5.4, 9.0), c4M(bg.c)); p.put(c4cap(c[0] - 1.8, c[1] + 3.4, c[0] + 0.6, c[1] + 3.4, 2.2, 2.2), c4M(bg.c)); p.line([c[0] - 3.8, c[1] - 4.0], [c[0] + 3.4, c[1] - 4.0], K(bg.c2)); }      // (a backpack on his back)
  drawArm(0); drawLeg(0); drawLeg(1);
  if (skt) {      // a skirt or the skirt of a dress: pleats, a pattern
    const hem = yy(skt[0]), sk = c4clip(c4uni(c4cap(h1[0], h1[1], P[0] + 0.8, hem - 3, 5.8 + B.h * 0.6, skt[1] + B.h * 0.6), c4ell(bt[0], bt[1], 5.0 + B.h * 0.7, 6.2 + B.h * 0.7)), (x, y) => y <= hem); p.put(sk, mt(O.t === 'dress' ? 0 : 1)); labPat(p, sk, O.t === 'dress' ? O.k : O.k2, O.t === 'dress' ? C[3] : C[6]);
    if (O.b === 'pleat') for (let x = P[0] - 5; x <= P[0] + 6; x += 2.5) p.line([x, h1[1] + 5], [x + 0.5, hem - 1], mt(1)[0]);
  } else if (cv > 0 && !lgH) p.put(w ? c4uni(c4cap(h0[0], h0[1], h1[0], h1[1], 6.5 + B.h, 5.7 + B.h), cv < 1.5 ? c4ell(bt[0] + 0.6, bt[1] - 0.4, 4.0 + B.h * 0.7, 4.8 + B.h * 0.7) : c4ell(bt[0], bt[1], 4.7 + B.h, 5.6 + B.h)) : c4cap(h0[0], h0[1], h1[0], h1[1], 6.1 + B.h, 5.9 + B.h), mt(1));      // (the hips and the bottom in the trousers)
  if (O.t === 'crop') p.put(c4cap(at(0.15)[0], at(0.15)[1], at(0.5)[0], at(0.5)[1], (w ? 4.9 : 5.8) + B.w, (w ? 4.5 : 5.6) + B.w), M.sk);      // (a bare waist under a short top)
  const ts = torso(tg, tl, lgH, O.t === 'crop'), yb = Math.floor(ts.b[3] - 0.5), ln = y => Math.round(at(y)[1]);
  p.put(ts, mt(0)); labPat(p, ts, O.k, C[3]);
  if (thm && !lgH) fill(ts, yb - 2, yb - 2, mt(0)[0]);      // (the seam of a knitted hem)
  if (tfr === 'btn' || tfr === 'btn2' || tfr === 'dot') for (const t of tfr === 'btn' ? [0.3, 0.42, 0.54, 0.66] : tfr === 'dot' ? [0.7, 0.78] : [0.36, 0.52]) { const y = ln(t); p.px(edge(ts, y) - 1.5, y, K(C[3])); }
  if (tfr === 'zip') for (let t = 0.2; t <= 0.78; t += 0.04) { const y = ln(t); p.px(edge(ts, y) - 1.5, y, K(C[3])); }
  if (F.has('front')) for (let t = 0.3; t <= 0.9; t += 0.03) { const y = ln(t); p.rect(edge(ts, y) - 2, y, 2, 1, K(C[4])); }      // (a shirt front)
  if (F.has('belt')) { const y = ln(w ? 0.28 : 0.26), x = edge(ts, y); fill(ts, y, y + 1, K(C[3])); p.rect(x - 1, y + 2, 2, 5, K(C[3])); }
  if (F.has('sash')) { const y = ln(0.42); fill(ts, y, y + 3, K(C[5])); p.rect(edgeB(ts, y) - 2, y - 1, 3, 7, K(C[5])); }
  const nb = [hd[0] - 0.8, hd[1] + 4.6, Nk[0] + 0.2, Nk[1] - 0.2];      // (the neck)
  p.put(c4cap(nb[0], nb[1], nb[2], nb[3], w ? 2.2 : 2.7, w ? 2.8 : 3.4), M.sk);
  if (cs) {      // a coat over the top: to the knee (a cloak to the ankle), the collar, the buttons, the belt of a trench coat
    const hem = yy(cs.k === 'cloak' ? 95 : cs.k === 'trench' ? 85 : 83), sh = torso(tg + 0.9, -0.18, hem, 0); p.put(sh, c4M(cs.c));
    if (cs.k !== 'cloak') for (const t of [0.32, 0.46, 0.6]) { const y = ln(t); p.px(edge(sh, y) - 1.5, y, K(cs.c2)); }
    if (cs.k === 'trench') { const y = ln(0.28); fill(sh, y, y + 1, K(cs.c2)); }
    if (cs.k === 'cloak') p.put(c4ell(Nk[0] - 4.8, Nk[1] - 1.4, 4.4, 5.2), c4M(cs.c), 0);
    p.put(c4cap(Nk[0] - 0.3, Nk[1] + 1.0, Nk[0] + 0.2, Nk[1] - 3.2, 3.9, 3.6), c4M(cs.c));
  } else {
    if (tcol === 'high' || tcol === 'turtle') p.put(c4cap(Nk[0] - 0.3, Nk[1] + 0.8, Nk[0] + 0.1, Nk[1] - 3.4, w ? 3.0 : 3.5, w ? 2.8 : 3.2), mt(0));      // (a stand-up collar round the neck)
    else if (tcol === 'rib') p.put(c4cap(Nk[0] - 0.3, Nk[1] + 0.6, Nk[0] + 0.1, Nk[1] - 1.8, w ? 3.0 : 3.5, w ? 2.8 : 3.2), mt(3));
    else if (tcol === 'hood') p.put(c4ell(Nk[0] - 4.2, Nk[1] - 1.2, 4.0, 4.6), mt(0));
    else if (tcol === 'polo' || tcol === 'shirt') { p.put(c4cap(Nk[0] + 2.4, Nk[1] - 2.8, Nk[0] + 4.0, Nk[1] + 1.4, 1.2, 1.4), mt(0)); p.put(c4cap(Nk[0] - 2.8, Nk[1] - 3, Nk[0] - 3.2, Nk[1] + 0.4, 1.1, 1.2), mt(0)); }
    else if (tcol === 'lapel' || tcol === 'v') { p.put(c4cap(Nk[0] + 1.2, Nk[1] - 2.2, Nk[0] + 3.4, Nk[1] + 8.0, 1.2, 2.6), mt(4), 1); if (tcol === 'lapel') p.put(c4cap(Nk[0] + 2.6, Nk[1] - 0.6, Nk[0] + 5.4, Nk[1] + 6.0, 0.8, 1.2), mt(0)); }
    else if (tcol === 'wrap') { p.line([Nk[0] + 3, Nk[1] - 1.6], at(0.52, w ? 5.2 : 6.2), K(C[3])); p.line([Nk[0] + 1.8, Nk[1] - 1.8], at(0.5, w ? 4.8 : 5.8), K(C[3])); }
    else if (tcol === 'sailor') { p.put(c4cap(Nk[0] - 3.4, Nk[1] - 0.6, Nk[0] - 5.8, Nk[1] + 7.6, 1.8, 2.8), mt(3)); p.put(c4cap(Nk[0] + 1.6, Nk[1] - 1.6, Nk[0] + 3.6, Nk[1] + 5.6, 0.9, 1.0), mt(3), 1); }
  }
  if (F.has('tie')) { const a = at(0.86, w ? 4.0 : 4.6), b = at(0.5, w ? 5.2 : 5.6); p.put(c4cap(a[0], a[1], b[0], b[1], 1.1, 1.8), mt(5), 0); }
  if (F.has('bow') || F.has('ribbon') || tcol === 'sailor') { const c = [Nk[0] + 3.0, Nk[1] + (tcol === 'sailor' ? 4.6 : 0.2)]; p.put(c4uni(c4ell(c[0] - 1.8, c[1], 1.9, 1.4), c4ell(c[0] + 1.8, c[1], 1.9, 1.4)), mt(5)); if (F.has('ribbon') || tcol === 'sailor') p.put(c4cap(c[0], c[1] + 1, c[0] + 0.6, c[1] + 4.6, 0.9, 0.7), mt(5), 1); }
  if (nw) {      // neckwear he wears himself: a scarf, a tie, a bow tie, a ribbon, a choker
    const nc = c4M(nw.c);
    if (nw.k === 'scarf') { const tl2 = at(0.5, w ? 5.6 : 6.4); p.put(c4ell(Nk[0] + 0.2, Nk[1] - 1.8, 4.3, 3.1), nc); p.put(c4cap(Nk[0] + 3.0, Nk[1] - 0.6, tl2[0], tl2[1], 1.9, 1.7), nc); p.put(c4cap(Nk[0] - 2.8, Nk[1] - 1.0, Nk[0] - 7.6, Nk[1] + 4.0, 1.6, 1.2), nc); p.line([Nk[0] - 3.6, Nk[1] - 1.2], [Nk[0] + 3.8, Nk[1] - 1.2], K(nw.c2)); p.line([tl2[0] - 1, tl2[1] - 1], [tl2[0] + 1, tl2[1] - 1], K(nw.c2)); }
    else if (nw.k === 'tie') { const a = at(0.86, w ? 4.0 : 4.6), b = at(0.46, w ? 5.2 : 5.6); p.put(c4cap(a[0], a[1], b[0], b[1], 1.1, 1.9), nc); p.put(c4ell(a[0], a[1], 1.5, 1.3), nc); }
    else if (nw.k === 'bow' || nw.k === 'ribbon') { const c = [Nk[0] + 3.0, Nk[1] + 0.2]; p.put(c4uni(c4ell(c[0] - 1.8, c[1], 1.9, 1.4), c4ell(c[0] + 1.8, c[1], 1.9, 1.4)), nc); if (nw.k === 'ribbon') p.put(c4cap(c[0], c[1] + 1, c[0] + 0.6, c[1] + 4.6, 0.9, 0.7), nc, 1); }
    else if (nw.k === 'choker') { const m = [nb[0] + (nb[2] - nb[0]) * 0.3, nb[1] + (nb[3] - nb[1]) * 0.3]; p.put(c4ell(m[0] + 0.2, m[1] + 0.6, 3.1, 1.2), nc, 1); p.rect(Math.round(m[0]) + 2, Math.round(m[1]) + 1, 2, 2, K('#e0405a')); }
  }
  if (co && co.k === 'cape') { p.put(c4ell(Nk[0] - 0.6, Nk[1] - 0.4, 4.0, 2.8), c4M(co.c)); p.px(Nk[0] + 3.2, Nk[1] - 0.4, K(co.c2)); p.px(Nk[0] + 3.2, Nk[1] + 0.6, K(co.c2)); }      // (the collar and the clasp of the cape)
  const ear = labFace(p, hd[0], hd[1], 1, o);
  if (bg && bg.k === 'pack') p.put(c4cap(Sh[0] + 0.4, Sh[1] - 2.4, at(0.5, w ? 5.4 : 6.4)[0], at(0.5, w ? 5.4 : 6.4)[1], 1.1, 1.0), c4M(bg.c));      // (the strap of the backpack over his shoulder)
  const bb = [at(0, 3.6)[0], P[1] + 3.6];      // (a shoulder bag hangs at the hip: the strap crosses his chest, the bag is in front of his arm)
  if (bg && bg.k === 'shoulder') { const s1 = at(0.9, 1.6); p.put(c4cap(s1[0], s1[1], bb[0] - 1.6, bb[1] - 3.0, 0.9, 0.9), c4M(bg.c2), 1); }
  drawArm(1);
  if (bg && bg.k === 'shoulder') { p.put(c4cap(bb[0] - 2.8, bb[1], bb[0] + 2.8, bb[1], 3.6, 3.6), c4M(bg.c)); p.line([bb[0] - 4.8, bb[1] - 1.6], [bb[0] + 5.0, bb[1] - 1.6], c4M(bg.c)[0]); p.rect(Math.round(bb[0]) - 1, Math.round(bb[1]) - 2, 2, 2, K(bg.c2)); }
  if (F.has('epa')) p.rect(Math.round(Sh[0]) - 2, Math.round(Sh[1]) - 5, 5, 2, K(C[3]));
  if (F.has('badge')) { const y = ln(0.62); p.rect(edge(ts, y) - 3, y, 2, 2, K(C[5])); }
  if (bg && (bg.k === 'case' || bg.k === 'hand')) { const h = arms[1].h, big = bg.k === 'case', c = [h[0] + 0.8, h[1] + (big ? 7.4 : 6.4)], r = big ? 2.6 : 1.6; p.put(c4cap(c[0] - r, c[1], c[0] + r, c[1], big ? 4.0 : 3.0, big ? 4.0 : 3.0), c4M(bg.c)); p.rect(Math.round(h[0]) - 1, Math.round(h[1]) + 2, 3, 1, K(bg.c2)); p.rect(Math.round(h[0]) - 1, Math.round(h[1]) + 3, 1, big ? 3 : 2, K(bg.c2)); p.rect(Math.round(h[0]) + 1, Math.round(h[1]) + 3, 1, big ? 3 : 2, K(bg.c2)); p.px(c[0], c[1] - 0.6, K(bg.c2)); }      // (a briefcase or a handbag in his hand)
  labDress(H, S, o, ear); return p;      // (the hair last: long hair falls over the shoulder and the arm)
}
const labHuman = o => c4xCv('lh', o, labDrawHuman);
function labDrawHead(o) {      // the head of the list: the head, the neck and the top of the shoulders, twice as big as on his body ({ sx, hs, hc })
  const w = o.sx === 1, p = new C4Pix(LABTW, LABTH), k = 2, hx = LABTX, hy = LABTY, M = labM(o.sk), S = labStyle(o), H = labCtx(p, hx, hy, k, o.hc, w, M, labBody(o).gr);
  labBack(H, S, o);
  p.put(c4cap(hx - 2.2 * k, hy + 13 * k, hx - 3 * k, hy + 34 * k, 6.4 * k, 7.2 * k), c4M(labOutfit(o).c[0]));      // (the shoulders, in the colour of the top)
  p.put(c4cap(hx - 0.8 * k, hy + 4.6 * k, hx - 1.6 * k, hy + 10 * k, (w ? 2.2 : 2.7) * k, (w ? 2.8 : 3.4) * k), M.sk);      // (the neck)
  labDress(H, S, o, labFace(p, hx, hy, k, o)); return p;
}
const labThumb = o => c4xCv('lt', o, labDrawHead);
function labPose(now, sx) {      // the pose at the time `now` (ms): he stands and breathes (a breath every 2.6 s), blinks now and then
  const t = now / 1000, b = (Math.sin(t * 2.4) + 1) / 2, R = sx === 1 ? LABW : LABH;
  return { sx, hs: LAB.hs[sx], hc: LAB.hc[sx], sk: LAB.sk[sx], xm: LAB.ex[sx], cl: LAB.cl[sx], fc: LAB.fc[sx], bd: LAB.bd[sx], ex: (t % 3.7) < 0.14 ? 'blink' : 'calm', br: b, lean: 2 + b * 0.8 + (LAB.bd[sx][2] === 3 ? 1.5 : 0), hdy: -1.4 - b * 0.5, arms: [{ al: -3 + b * 1, el: 8 }, { al: 2 - b * 1, el: 9 }], legs: [{ ax: R.cx - 3.4, ay: R.GY - R.AH, a: 0 }, { ax: R.cx + 4.6, ay: R.GY - R.AH, a: 0 }] };
}
// ---------------------------------------------------------------- the screen
const LABHM = (1 << LABNH) - 1;      // (the bits of the head extras; the bits above are the gear)
function labFixEx(sx, m) {      // an extras mask made right: one extra of each group at most (anything wrong or missing: none)
  const X = sx ? LABXW : LABXM; if (!Number.isInteger(m) || m < 0 || m >= 1 << X.length) return 0;
  const seen = {}; let r = 0; X.forEach((e, i) => { if (((m >> i) & 1) && !seen[e[1]]) { seen[e[1]] = 1; r |= 1 << i; } }); return r;
}
function labToggle(sx, m, i) {      // tap an extra: it goes on and the others of its group go off; tap it again and it goes off (-1: the head extras go off, -2: the gear goes off)
  if (i === -1) return m & ~LABHM; if (i === -2) return m & LABHM; if ((m >> i) & 1) return m & ~(1 << i);
  const X = sx ? LABXW : LABXM; let r = m | (1 << i); X.forEach((e, j) => { if (j !== i && e[1] === X[i][1]) r &= ~(1 << j); }); return r;
}
function labLoad() {      // the choice kept in the storage: man / woman, and the hairstyle, hair colour, skin and extras of each (anything wrong or missing: the plain ones)
  let s = {}; try { s = JSON.parse(localStorage.getItem(LAB_KEY) || '{}') || {}; } catch { s = {}; }      // (nothing saved, or the storage is blocked)
  const ok = (a, n, d) => [0, 1].map(i => Array.isArray(a) && Number.isInteger(a[i]) && a[i] >= 0 && a[i] < n ? a[i] : d[i]);
  LAB.sex = s.sex === 1 ? 1 : 0; LAB.hs = ok(s.hs, 40, [4, 5]); LAB.hc = ok(s.hc, LABHC.length, [1, 1]); LAB.sk = ok(s.sk, LABSK.length, [2, 2]); LAB.ex = [0, 1].map(i => labFixEx(i, Array.isArray(s.ex) ? s.ex[i] : 0)); LAB.cl = ok(s.cl, 40, [0, 0]);
  const okn = (a, i, lim, d) => lim.map((n, j) => Array.isArray(a) && Array.isArray(a[i]) && Number.isInteger(a[i][j]) && a[i][j] >= 0 && a[i][j] < n ? a[i][j] : d[j]);      // (a list of numbers for each sex, each checked against its own limit)
  LAB.fc = [0, 1].map(i => okn(s.fc, i, LABFN, [0, 0, 0, 0, 0, 0])); LAB.bd = [0, 1].map(i => okn(s.bd, i, LABBN, [1, 1, 1, 2, 2, 2]));
  LAB.m1n = Number.isInteger(s.m1n) && s.m1n >= 1 && s.m1n <= 5 ? s.m1n : 4; LAB.m1s = [0, 1, 2, 3, 4].map(k => k === 0 ? 0 : Array.isArray(s.m1s) && Number.isInteger(s.m1s[k]) && s.m1s[k] >= 0 && s.m1s[k] < LABM1S.length ? s.m1s[k] : k);      // (the M1 combo: the number of punches, and the punch of each step; the first is always the right hook)
}
function labSave() { try { localStorage.setItem(LAB_KEY, JSON.stringify({ sex: LAB.sex, hs: LAB.hs, hc: LAB.hc, sk: LAB.sk, ex: LAB.ex, cl: LAB.cl, fc: LAB.fc, bd: LAB.bd, m1n: LAB.m1n, m1s: LAB.m1s })); } catch { /* the storage is blocked: the choice stays until the game is closed */ } }
// ---------------------------------------------------------------- the power: SHADOW SUMMON (v1.267)
const LABPSP = [1.3, 1, 1.1, 0.9, 0.75], LABPPO = [0.8, 1, 1.1, 1.3, 1.2], LABPSW = [1.3, 1, 1.15, 1, 0.85], LABPPW = [0.8, 1, 1.1, 0.95, 1.05], LABPHT = [-1, 0, 1.5];      // (the body: speed and power by body type (him / her), the time by height)
const labPower = sx => { const b = LAB.bd[sx]; return { spd: (sx ? LABPSW : LABPSP)[b[0]], pow: (sx ? LABPPW : LABPPO)[b[0]], time: 8 + LABPHT[b[1]], cd: 15 }; };      // (what the body gives: faster / slower shadows, harder / lighter hits, 7 / 8 / 9.5 seconds; the cooldown is the wait before it can be used again)
const LABPW = { t0: null, req: false, st: 'ready', D: 8000, cd: 15000, spd: 1, pow: 1, ln: [-1, -1], lh: [-1, -1], dis: false };      // (t0: when it was used (ms of the game clock), req: the button was pressed, st: ready / active / cool, D: how long, cd: the cooldown, ln / lh: the lunge and the hit of each copy that made a sound)
const LABPWS = [{ ox: -21, s: 0.82, dy: 0, ph: 0 }, { ox: 20, s: 0.9, dy: 1.5, ph: 0.5 }];      // (the two copies: one behind him on the left and a little smaller, one in front on the right)
const LABPWC = (() => { const m = () => { const c = document.createElement('canvas'); c.width = 72; c.height = 104; return c; }; return { v: m(), e: m(), d: m() }; })();      // (v: his shape in violet, e: in black, d: the shadow with its violet edge and its eye)
const labPwCl = x => Math.max(0, Math.min(1, x)), labPwEz = x => x * x * (3 - 2 * x), labPwFr = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };      // (a number kept between 0 and 1; a smooth step; the same "random" number for the same n, so a dust speck always flies the same way)
const labRig = o => { const B = labBody(o), R = labR(o, B); return c4xRig(R, { ...o, y: R.GY - R.AH - (R.L1 + R.L2) * 0.992 + (o.dy || 0) }); }, labHeadPos = o => labRig(o).hd;      // (the joints of his pose; where his head is, to put the glowing eye on the shadow)
function labPwTint(cv, src, col) { const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 72, 104); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 72, 104); g.globalCompositeOperation = 'source-over'; }
function labPwSil(src, hd) {      // the shadow of his figure: black, a violet edge, a glowing eye
  const { v, e, d } = LABPWC, g = d.getContext('2d'), ex = Math.round(hd[0] + 2.9), ey = Math.round(hd[1] - 0.2); labPwTint(v, src, '#9a5cff'); labPwTint(e, src, '#0a0414'); g.clearRect(0, 0, 72, 104);
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(v, x, y);
  g.drawImage(e, 0, 0); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, 104); gr.addColorStop(0.35, 'rgba(60,20,120,0)'); gr.addColorStop(1, 'rgba(90,40,190,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, 72, 104); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,90,130,0.45)'; g.fillRect(ex - 1, ey, 1, 1); g.fillStyle = '#ff3a6e'; g.fillRect(ex, ey, 2, 1);
}
function labPwStep(now) {      // where the technique is at this frame: the ms since it was used (-1: nothing to draw); a press of the button starts it; the button and the meter follow it
  if (LABPW.req) { LABPW.req = false; if (LABPW.t0 === null || now - LABPW.t0 >= LABPW.cd) { const p = labPower(LAB.sex); Object.assign(LABPW, { t0: now, D: p.time * 1000, cd: p.cd * 1000, spd: p.spd, pow: p.pow, ln: [-1, -1], lh: [-1, -1], dis: false }); snd('ceon'); } }
  let el = LABPW.t0 === null ? -1 : now - LABPW.t0; if (el < 0) { LABPW.t0 = null; el = -1; }
  const st = el < 0 ? 'ready' : el < LABPW.D ? 'active' : el < LABPW.cd ? 'cool' : 'ready'; LABPW.st = st; labPwUi(el);
  return st === 'active' ? el : -1;
}
function labPwUi(el) {      // the button says what it does, the meter shows the time left (green: ready, violet: the shadows are here, grey: it recharges)
  if (LAB.step !== 1) return; const st = LABPW.st, left = st === 'active' ? LABPW.D - el : st === 'cool' ? LABPW.cd - el : 0, b = $('labUse'), m = $('labPwBar'), txt = st === 'ready' ? 'USE SHADOW SUMMON' : st === 'active' ? 'SHADOWS ' + (left / 1000).toFixed(1) + ' S' : 'RECHARGING ' + Math.ceil(left / 1000) + ' S';
  if (b.textContent !== txt) b.textContent = txt; if (b.disabled !== (st !== 'ready')) b.disabled = st !== 'ready';
  m.firstChild.style.width = (st === 'ready' ? 100 : st === 'active' ? 100 * left / LABPW.D : 100 * (el - LABPW.D) / (LABPW.cd - LABPW.D)).toFixed(1) + '%'; m.dataset.s = st;
}
function labPwStats() {      // the card: the three numbers of this body (the pips) and a line about what the body gives
  const p = labPower(LAB.sex), cl = n => Math.max(1, Math.min(5, n)), pip = n => '<span class="pips">' + '<span class="pip on"></span>'.repeat(n) + '<span class="pip"></span>'.repeat(5 - n) + '</span>', row = (a, n, v) => '<span>' + a + '</span>' + pip(n) + '<span>' + v + '</span>';
  $('labPwSt').innerHTML = row('POWER', cl(Math.round(p.pow * 3)), 'x' + p.pow.toFixed(1)) + row('SPEED', cl(Math.round(p.spd * 3)), 'x' + p.spd.toFixed(1)) + row('TIME', cl(Math.round(p.time - 5)), p.time.toFixed(1) + ' S') + '<span>COOLDOWN</span><span></span><span>' + p.cd + ' S</span>';
  const bits = [p.spd > 1.05 ? 'FAST SHADOWS' : p.spd < 0.95 ? 'SLOW SHADOWS' : '', p.pow > 1.05 ? 'HARD HITS' : p.pow < 0.95 ? 'LIGHT HITS' : '', p.time > 8 ? 'LONG TIME' : p.time < 8 ? 'SHORT TIME' : ''].filter(Boolean);
  $('labPwNote').textContent = 'YOUR BODY: ' + (bits.join(' / ') || 'AN AVERAGE BODY, NO BONUS');
}
function labPwBack(g, el) {      // behind him: the room goes dark, rings and dust at his feet, the pools of the two copies, the violet glow round him while it charges
  const D = LABPW.D, R = LAB.sex ? LABW : LABH, GY = R.GY, cx = R.cx, k = labPwCl(Math.min(el / 400, (D - el) / 700)), fo = labPwCl((D - el) / 700);
  g.fillStyle = 'rgba(14,4,34,' + (0.42 * k).toFixed(3) + ')'; g.fillRect(0, 0, 72, 104);
  if (el < 1000) { g.globalAlpha = 0.5 * Math.sin(labPwCl(el / 1000) * Math.PI); for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(LABPWC.v, x, y); g.globalAlpha = 1; }
  g.lineWidth = 1; for (let j = 0; j < 2; j++) { const u = labPwCl((el - j * 180) / 700); if (u > 0 && u < 1) { g.strokeStyle = 'rgba(154,92,255,' + ((1 - u) * 0.8).toFixed(3) + ')'; g.beginPath(); g.ellipse(cx + 3, GY + 0.5, 6 + 26 * u, 1.2 + 4.8 * u, 0, 0, Math.PI * 2); g.stroke(); } }
  for (const c of LABPWS) { const r = 15 * c.s * labPwEz(labPwCl((el - 300) / 700)) * fo; if (r > 0.5) { g.fillStyle = 'rgba(10,3,24,0.8)'; g.beginPath(); g.ellipse(cx + c.ox + 3, GY + c.dy + 0.5, r, r * 0.16 + 0.6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(154,92,255,0.65)'; g.stroke(); } }
  if (el < 1500) for (let i = 0; i < 14; i++) { const u = (el / 900 + labPwFr(i)) % 1; g.fillStyle = 'rgba(185,140,255,' + ((1 - u) * (1 - el / 1500)).toFixed(3) + ')'; g.fillRect(Math.round(cx + (labPwFr(i + 9) - 0.5) * 22), Math.round(GY - u * 60), 1, 2); }
}
function labPwCopy(g, el, i) {      // one shadow copy: rises from its pool, hovers, lunges at the enemy now and then (its own sound), fades into dust at the end
  const c = LABPWS[i], D = LABPW.D, R = LAB.sex ? LABW : LABH, GY = R.GY, cx = R.cx, rise = labPwEz(labPwCl((el - 650 - i * 160) / 650)), out = labPwCl((D - el) / 800); if (rise <= 0) return;
  const P = 2800 / LABPW.spd, a = el - 1400 + c.ph * P, cyc = Math.floor(a / P), u = (((a % P) + P) % P) / P, q = el < 1400 || u >= 0.2 ? -1 : u / 0.2, lg = q >= 0 ? Math.sin(q * Math.PI) : 0, bob = Math.sin(el / 260 + i * 2) * 0.6, yTop = GY - 106 * c.s * rise + c.dy;
  if (q >= 0 && LABPW.ln[i] !== cyc) { LABPW.ln[i] = cyc; snd('swing', 0); } if (q >= 0.5 && LABPW.lh[i] !== cyc) { LABPW.lh[i] = cyc; snd('hit', 0); }
  g.save(); g.globalAlpha = (0.94 - 0.06 * Math.sin(el / 90 + i)) * out; g.beginPath(); g.rect(0, yTop, 72, 110); g.clip();
  g.translate(cx + c.ox + lg * (8 + 2 * LABPW.pow), GY + c.dy + bob); g.rotate(0.1 * lg); g.scale(c.s, c.s); g.drawImage(LABPWC.d, -cx, -GY); g.restore();
  if (rise >= 1 && out >= 1) for (let n = 0; n < 6; n++) { const f = (el / 1800 + labPwFr(n + 3 + i * 30)) % 1; g.fillStyle = 'rgba(185,140,255,' + ((1 - f) * 0.8).toFixed(3) + ')'; g.fillRect(Math.round(cx + c.ox + (labPwFr(n + i * 30) - 0.5) * 22 * c.s), Math.round(GY + c.dy - f * 92 * c.s), 1, 1); }      // (sparks of dark energy float up round the copy)
  if (rise < 1) for (let n = 0; n < 10; n++) { g.fillStyle = n % 3 ? '#9a5cff' : '#ffffff'; g.fillRect(Math.round(cx + c.ox + (labPwFr(n + i * 20) - 0.5) * 22 * c.s), Math.round(yTop + labPwFr(n + 5) * 3), 1, 1); }
  if (out < 1) for (let n = 0; n < 24; n++) { const f = labPwFr(n + i * 40), y = GY + c.dy - labPwFr(n + 7 + i * 40) * 98 * c.s - (1 - out) * 28 * (0.5 + f); g.fillStyle = 'rgba(' + (n % 3 ? '154,92,255' : '255,255,255') + ',' + (out * 0.9).toFixed(3) + ')'; g.fillRect(Math.round(cx + c.ox + (f - 0.5) * 22 * c.s), Math.round(y), 1 + (n % 4 === 0 ? 1 : 0), 1); }
  if (q >= 0.2 && q < 1) {      // the slash at the end of the lunge: a crescent in front of the copy that sweeps open, then fades, with a spark at its tip
    const sw = labPwCl((q - 0.2) / 0.35), fa = 1 - labPwCl((q - 0.6) / 0.4), r = (8 + 3 * LABPW.pow) * c.s, hx = cx + c.ox + lg * (8 + 2 * LABPW.pow) + 9 * c.s, hy = GY + c.dy - 52 * c.s;
    for (let t = 0; t <= 1; t += 0.03) if (t <= sw) { const an = -1.1 + 2.2 * t, x = hx + Math.cos(an) * r * 0.5 + r * 0.35, y = hy + Math.sin(an) * r; g.fillStyle = 'rgba(122,60,255,' + (0.85 * fa).toFixed(3) + ')'; g.fillRect(Math.round(x), Math.round(y) - 1, 2, 3); g.fillStyle = 'rgba(255,255,255,' + fa.toFixed(3) + ')'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    if (sw > 0.8) { const x = Math.round(hx + Math.cos(1.1) * r * 0.5 + r * 0.35), y = Math.round(hy + Math.sin(1.1) * r); g.fillStyle = 'rgba(255,214,255,' + fa.toFixed(3) + ')'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); }
  }
}
// ---------------------------------------------------------------- the M1 combo (v1.268: 1 to 5 punches, the first is always the right hook; v1.269: 25 punches to pick from; v1.270: each one has its own body and rhythm)
// A PUNCH = { n: name, c: group, e: [entries], mi: the entry the guard hand follows (0), k: [body rows], fx }.
// An ENTRY = lE(a: the arm (0 far = his left, 1 near = his right), w: the wind-up and h: the hit ([upper arm angle from straight down, bend of the elbow]), t: the ms of wind-up / strike / hold / return, o: when it starts (ms), p: a point on the way (the overhand goes up and over), q: 1 = no sound and no spark).
// A BODY ROW = { t: ms from the start of the punch, then the values he has from there (a value left out stays as it was; at t 0 and at the end of the punch everything is 0), z: 1 = ease out (a strike) }:
//   ln lean (degrees forward), dp crouch, jy jump (pixels), bx all of him back, hx / hy head forward / down, fd fl fa = the far (lead) foot forward, up, angle (negative = the heel up), nd nl na = the same for the near (rear) foot.
// FX = lF(k: spark 0 star / 1 ring / 2 burst / 3 slash / 5 shock on the floor / 6 claw, c: its colour, n: its size, tr: the swoosh 0 dots / 1 spiral / 2 thick, tc: its colour 'r,g,b', sh: the shake of the picture in pixels).
const LABM1P = [0, -0.35, 1, 1, 0], LABM1C = ['BOXING', 'MARTIAL ARTS', 'HEAVY'], LABM1F = ['ln', 'dp', 'jy', 'bx', 'hx', 'hy', 'fd', 'fl', 'fa', 'nd', 'nl', 'na'];      // (LABM1P: how far he leans into a punch at the five moments of the main entry: back a little in the wind-up, all the way at the hit; it drops the guard hand)
const lE = (a, w, h, t, o, p, q) => ({ a, w, h, t, o: o || 0, p: p || null, q: q || 0 }), lF = (k, c, n, tr, tc, sh) => ({ k, c, n, tr, tc, sh: sh || 0 });
const LABM1S = [
  { n: 'RIGHT HOOK', c: 0, e: [lE(1, [-70, 150], [78, 42], [140, 70, 90, 140])], k: [{ t: 140, ln: -1.75, bx: 3, fd: -0.7, nd: 0.28 }, { t: 210, ln: 5, fd: 2, nd: -0.8, z: 1 }, { t: 300 }], fx: lF(0, '#fff0aa', 1, 0, '214,196,255') },
  { n: 'LEFT JAB', c: 0, e: [lE(0, [14, 150], [93, 2], [45, 40, 40, 70])], k: [{ t: 45, ln: -0.5, bx: 1, fd: -0.8, nd: 0.3 }, { t: 85, ln: 2.5, bx: 3, fd: 3.5, nd: 1.4, hx: 1, z: 1 }, { t: 125 }], fx: lF(0, '#fff0aa', 1, 0, '214,196,255') },
  { n: 'LEFT HOOK', c: 0, e: [lE(0, [-55, 140], [72, 48], [120, 70, 80, 120])], k: [{ t: 120, ln: -1.5, bx: 3, hx: -1.2, hy: 0.5, fd: 0.3, nd: 0.8 }, { t: 190, ln: 4.5, hx: 1.5, hy: 0, fd: 1, fl: 0.8, fa: -14, nd: -1.8, z: 1 }, { t: 270 }], fx: lF(0, '#fff0aa', 1, 0, '214,196,255') },
  { n: 'UPPERCUT', c: 0, e: [lE(1, [-20, 20], [50, 130], [220, 55, 80, 150])], k: [{ t: 110, dp: 3, ln: -1, hy: 1.5, fd: 0.8, nd: -0.8, bx: 1 }, { t: 220, dp: 5.5, ln: -2, hy: 2.5, hx: -0.5, fd: 1.5, nd: -1.5, bx: 2 }, { t: 275, dp: 0, jy: 1.6, ln: 4.5, hy: -1.5, hx: 1, fd: 2, nd: -2, bx: 3, z: 1 }, { t: 355 }], fx: lF(0, '#fff0aa', 1, 0, '214,196,255') },
  { n: 'HEAVY CROSS', c: 2, e: [lE(1, [-60, 120], [90, 0], [190, 80, 150, 200])], k: [{ t: 95, ln: -1.5, dp: 1, bx: 2, nd: 0.6 }, { t: 190, ln: -2, dp: 1.5, bx: 3, hx: -1, nd: 1.2, na: -8 }, { t: 270, ln: 8.5, dp: 0, bx: 5, hx: 1.5, hy: 0.5, fd: 3, nd: 1, nl: 1, na: -30, z: 1 }, { t: 420 }], fx: lF(0, '#ffd8a0', 2, 2, '255,200,150', 1) },
  { n: 'OVERHAND RIGHT', c: 0, e: [lE(1, [-25, 170], [100, -5], [150, 95, 80, 150], 0, [95, 70])], k: [{ t: 75, ln: -3, dp: 1, hy: 1.5, bx: 2, fd: -0.5, nd: 0.5 }, { t: 150, ln: -4, dp: 2, hy: 2.5, hx: -1, bx: 3, fd: 0.5, nd: -0.5 }, { t: 245, ln: 9, dp: 1, bx: 4, hy: 2, hx: 2.5, fd: 4, nd: -1.2, z: 1 }, { t: 325 }], fx: lF(0, '#ffe08a', 2, 2, '255,214,150') },
  { n: 'BODY SHOT', c: 0, e: [lE(1, [-40, 100], [55, 20], [110, 55, 15, 50]), lE(0, [-35, 95], [55, 22], [60, 55, 90, 130], 140)], mi: 1, k: [{ t: 110, dp: 6, ln: 2, hy: 3.5, hx: -0.8, fd: 2, nd: -2.5, bx: 2 }, { t: 165, dp: 8, ln: 6, hy: 4.5, hx: 0.5, fd: 3, nd: -3.2, bx: 3, z: 1 }, { t: 200, dp: 7, ln: 2, hy: 3, hx: -1.5, fd: 2.5, nd: -3 }, { t: 255, dp: 9, ln: 8, hy: 5, hx: 1, fd: 3.5, nd: -3.8, z: 1 }, { t: 345 }], fx: lF(1, '#ffb070', 2, 0, '255,176,112') },
  { n: 'SHOVEL HOOK', c: 0, e: [lE(0, [-20, 50], [52, 45], [100, 55, 20, 60]), lE(0, [-15, 55], [78, 60], [50, 60, 80, 120], 235)], mi: 1, k: [{ t: 100, dp: 4, ln: -2, hx: -1.5, hy: 1.2, fd: 1.5, nd: -0.5, bx: 2 }, { t: 155, dp: 5, ln: 3, hx: 0, hy: 2, fd: 2, nd: -1, bx: 3, z: 1 }, { t: 235, dp: 3.5, ln: 0, hx: -0.5, hy: 1.2, fd: 1.5, nd: -0.5, bx: 2 }, { t: 285, dp: 4.5, ln: -2, hx: -1.5, hy: 1.5 }, { t: 345, dp: 0.5, ln: 6.5, hx: 1.2, hy: -0.5, fd: 2.5, nd: -1.2, na: -18, nl: 0.8, bx: 4, z: 1 }, { t: 425 }], fx: lF(0, '#ffe9a0', 1, 0, '255,233,160') },
  { n: 'BOLO PUNCH', c: 0, e: [lE(1, [-65, 30], [88, 12], [220, 100, 90, 170])], k: [{ t: 110, ln: -3, bx: 2, nd: -1.6, nl: 1.2, hx: -1, hy: -0.5 }, { t: 220, ln: -4, nd: -1.2, nl: 0.5, hy: -1, fd: -0.5 }, { t: 320, ln: 7, dp: 1, jy: 1.4, bx: 5, hy: 1, hx: 2, fd: 4, nd: 0.8, nl: 0, z: 1 }, { t: 410 }], fx: lF(2, '#ffc878', 2, 2, '255,200,120') },
  { n: 'ONE-TWO', c: 0, e: [lE(0, [14, 150], [95, 2], [50, 45, 30, 70]), lE(1, [-30, 110], [80, 4], [70, 55, 100, 130], 150)], mi: 1, k: [{ t: 50, ln: -0.5, bx: 1, fd: -0.4 }, { t: 95, ln: 2, bx: 3, fd: 2.6, nd: 1, hx: 0.8, z: 1 }, { t: 150, ln: 1, fd: 2, nd: 0.6 }, { t: 220, ln: -1.2, fd: 2.4, nd: 0.3, na: -14, nl: 0.6, hx: -0.4 }, { t: 275, ln: 7, bx: 5, hx: 1.5, fd: 3.6, nd: 1.8, na: -30, nl: 1.2, z: 1 }, { t: 375 }], fx: lF(0, '#fff0aa', 1.5, 0, '255,240,170') },
  { n: 'DOUBLE JAB', c: 0, e: [lE(0, [14, 150], [88, 2], [45, 40, 25, 60]), lE(0, [14, 150], [102, -2], [35, 40, 70, 90], 170)], mi: 1, k: [{ t: 45, ln: -0.3, fd: -0.5 }, { t: 85, ln: 2, bx: 2, fd: 2.4, nd: 0.8, z: 1 }, { t: 130, ln: 0.5, bx: 1, fd: 1.2, nd: 0.4 }, { t: 205, ln: -0.3, fd: 1.4, nd: 0.6, hy: 0.8 }, { t: 245, ln: 3.2, bx: 4, fd: 4.2, nd: 2.4, hx: 1.2, hy: 0, z: 1 }, { t: 315 }], fx: lF(0, '#fff0aa', 1, 0, '214,196,255') },
  { n: 'CHECK HOOK', c: 0, e: [lE(0, [14, 150], [78, 40], [45, 30, 5, 45], 0, null, 1), lE(0, [22, 135], [72, 44], [60, 55, 70, 110], 130)], mi: 1, k: [{ t: 45, ln: -0.5, hx: 0.5 }, { t: 75, ln: 1, bx: 1, hx: 1, fd: 1 }, { t: 125, ln: 0, bx: 0, hx: 0, fd: 0 }, { t: 190, ln: -1.5, bx: 3, hx: -1.2, hy: 0.5 }, { t: 245, ln: -4.5, bx: 7, hx: -1.8, hy: 0.5, fd: -3, fl: 0.6, nd: -2.6, z: 1 }, { t: 315 }], fx: lF(3, '#ffffff', 1, 0, '230,230,255') },
  { n: 'PALM STRIKE', c: 1, e: [lE(1, [-5, 100], [70, 14], [90, 45, 200, 170])], k: [{ t: 90, dp: 2, ln: -1, fd: 2, nd: -2.2, bx: 2 }, { t: 135, dp: 3.8, ln: 4, fd: 4, nd: -4, bx: 3, hx: 0.5, z: 1 }, { t: 335 }], fx: lF(1, '#bfe6ff', 2, 0, '190,230,255') },
  { n: 'BACKFIST', c: 1, e: [lE(0, [60, 120], [96, -14], [70, 50, 70, 100])], k: [{ t: 70, ln: -1, nl: 1.8, nd: 2.2, hx: -0.5 }, { t: 120, ln: 3, bx: 4, fd: 1, nl: 0, nd: 5.2, hx: 1, z: 1 }, { t: 190 }], fx: lF(3, '#e8f4ff', 1, 0, '232,244,255') },
  { n: 'KNIFE HAND', c: 1, e: [lE(1, [135, 15], [70, 5], [110, 45, 20, 60]), lE(0, [130, 20], [72, 5], [70, 45, 90, 120], 150)], mi: 1, k: [{ t: 110, ln: -2, hy: -1.5, fl: 1.2, fa: -16, nl: 1.2, na: -16, bx: 2 }, { t: 155, ln: 4, dp: 2, hy: 0.5, fl: 0, fa: 0, nl: 0, na: 0, fd: 2, nd: -3, bx: 3, z: 1 }, { t: 175 }, { t: 220, ln: -2, dp: 0.5, hy: -1.5, fl: 1, fa: -14, nl: 1, na: -14, fd: 1, nd: -1.5 }, { t: 265, ln: 7, dp: 3.5, hy: 1.5, hx: 1.5, fl: 0, fa: 0, nl: 0, na: 0, fd: 3, nd: -4, bx: 4, z: 1 }, { t: 355 }], fx: lF(3, '#d8f0ff', 2, 0, '200,230,255') },
  { n: 'DRAGON FIST', c: 1, e: [lE(1, [-35, 55], [102, 25], [150, 80, 110, 160])], k: [{ t: 150, dp: 5, ln: -2.5, hy: 2, hx: -0.5, fd: 1, nd: -1.5, bx: 2 }, { t: 230, dp: 0, jy: 5, ln: 6, hy: -0.5, hx: 1, fd: 3, fl: 2.5, nd: -2, bx: 3, z: 1 }, { t: 340 }], fx: lF(2, '#ffd966', 2, 2, '255,217,102') },
  { n: 'WHEEL PUNCH', c: 1, e: [lE(1, [225, 0], [92, 0], [170, 120, 90, 170], 0, [178, 60])], k: [{ t: 170, ln: -2.5, dp: 1.5, hy: 0, hx: -1.5, bx: 3, fd: -1, nd: 1.5 }, { t: 230, ln: -1, dp: 1.5, fd: 2, nd: -0.5 }, { t: 290, ln: 8, dp: 2, hy: 1, hx: 2, fd: 5, nd: -2, bx: 4, z: 1 }, { t: 380 }], fx: lF(0, '#fff4c0', 2, 2, '255,244,192') },
  { n: 'DOUBLE PALM', c: 1, e: [lE(0, [30, 110], [72, 10], [70, 45, 110, 120], 0, null, 1), lE(1, [20, 120], [70, 10], [70, 45, 110, 120])], mi: 1, k: [{ t: 70, dp: 6, ln: -2, fd: 2.5, nd: -2.5, bx: 2, hy: 1 }, { t: 115, dp: 2.5, ln: 6, fd: 5, nd: 2, bx: 5, hx: 0.8, hy: 0, z: 1 }, { t: 225 }], fx: lF(1, '#bfe6ff', 2.5, 0, '190,230,255', 1) },
  { n: 'TIGER CLAW', c: 1, e: [lE(0, [-10, 45], [72, 95], [90, 50, 30, 60]), lE(1, [-15, 40], [75, 90], [80, 55, 100, 130], 130)], mi: 1, k: [{ t: 90, dp: 5.5, ln: -2.5, hy: 2, hx: -1, bx: 5, fd: 2, nd: -3 }, { t: 140, dp: 2, jy: 0.8, ln: 5, hy: 0.5, hx: 1, bx: 3, fd: 3.5, nd: -2, z: 1 }, { t: 210, dp: 5.5, jy: 0, ln: -1.5, hy: 2, hx: -1, bx: 5, fd: 2.5, nd: -3 }, { t: 265, dp: 1.5, jy: 1.2, ln: 8, hy: 0, hx: 1.5, bx: 2, fd: 4.5, nd: -1.5, z: 1 }, { t: 365 }], fx: lF(6, '#ffb347', 2, 0, '255,180,80') },
  { n: 'HAYMAKER', c: 2, e: [lE(1, [-85, 110], [90, 10], [250, 110, 170, 250], 0, [40, 160])], k: [{ t: 120, ln: -3, bx: 4, nd: -2.5, nl: 0.8 }, { t: 250, ln: -5.5, dp: 0.5, bx: 6, hy: -1, hx: -2, fd: -1, nd: -3.5, nl: 0 }, { t: 360, ln: 10, dp: 3, hy: 2.5, hx: 2.5, bx: 5, fd: 5.5, nd: -1, z: 1 }, { t: 530 }], fx: lF(2, '#ffb060', 3, 2, '255,160,80', 2) },
  { n: 'DOUBLE SLAM', c: 2, e: [lE(0, [112, 58], [58, 5], [200, 80, 160, 220], 0, null, 1), lE(1, [117, 53], [55, 5], [200, 80, 160, 220])], mi: 1, k: [{ t: 100, ln: -1.5, jy: 1.5, bx: 3, hy: -0.5 }, { t: 200, ln: -3, jy: 3, hy: -1, fd: 1, nd: -1 }, { t: 280, jy: 0, dp: 5, ln: 8, hy: 2.5, hx: 1, fd: 4, nd: -4, z: 1 }, { t: 440 }], fx: lF(5, '#ffe3b0', 3, 0, '255,227,176', 2) },
  { n: 'GUT PUNCH', c: 2, e: [lE(1, [-20, 80], [58, 12], [150, 70, 130, 170])], k: [{ t: 150, dp: 2, ln: 3, hy: 2, hx: -1, bx: 2, fd: 0.5, nd: 0.6, na: -10, nl: 0.5 }, { t: 220, dp: 5, ln: 12.5, hy: 3.5, hx: -0.8, bx: 5, fd: 1.2, nd: 1, na: -25, nl: 1.2, z: 1 }, { t: 350 }], fx: lF(1, '#ff9f6a', 2, 0, '255,159,106', 1) },
  { n: 'DRILL PUNCH', c: 2, e: [lE(1, [45, 100], [100, 8], [80, 100, 150, 130])], k: [{ t: 80, ln: -1, dp: 1, bx: 2, hx: -0.5 }, { t: 130, ln: 3, dp: 2, bx: 3, nl: 2.6, na: -12, nd: 3.5, fd: -0.5 }, { t: 180, ln: 8, dp: 2.2, bx: 5, nl: 0, na: 0, nd: 7, fd: -1.2, hx: 1 }, { t: 330, ln: 9.5, dp: 2.5, bx: 6, nd: 7.4, fd: -1.6, hx: 1.6 }], fx: lF(0, '#9fd8ff', 2, 1, '170,220,255') },
  { n: 'SUPERMAN PUNCH', c: 2, e: [lE(1, [-30, 100], [104, -6], [160, 80, 150, 190])], k: [{ t: 160, ln: -3, jy: 3, dp: 1, hy: 1, bx: 3, nd: 3, nl: 1.2 }, { t: 240, ln: 10, jy: 7, dp: 0, hy: -0.5, hx: 1.5, bx: 4, fd: 2, fl: 1, nd: -7, nl: 0, na: -40, z: 1 }, { t: 390 }], fx: lF(2, '#fff2b0', 3, 2, '255,255,255', 1) },
  { n: 'GROUND POUND', c: 2, e: [lE(0, [105, 65], [30, 10], [230, 90, 170, 260], 0, null, 1), lE(1, [110, 60], [25, 10], [230, 90, 170, 260])], mi: 1, k: [{ t: 115, ln: -1, jy: 2, bx: 3 }, { t: 230, ln: -2, jy: 4, fd: 1, nd: 1 }, { t: 320, jy: 0, dp: 11.5, ln: 10, hy: 3, hx: 1, fd: 4, nd: -6, nl: 3, na: -35, z: 1 }, { t: 490 }], fx: lF(5, '#ffd9a8', 4, 0, '255,217,168', 2) },
];
for (const S of LABM1S) {      // (D: how long it lasts; a, t: the arm and the times of the main entry; K: the body rows, every value filled in, from 0 at the start to 0 at the end)
  S.mi = S.mi || 0; S.D = Math.max(...S.e.map(E => E.o + E.t[0] + E.t[1] + E.t[2] + E.t[3])); S.a = S.e[S.mi].a; S.t = S.e[S.mi].t;
  const z = { t: 0, z: 0 }; for (const f of LABM1F) z[f] = 0; let p = z; S.K = [z]; for (const r of S.k) { p = { ...p, z: 0, ...r }; S.K.push(p); } S.K.push({ ...z, t: S.D });
}
const LABM1G = [{ al: 22, el: 135 }, { al: 10, el: 150 }], LABM1UP = 120, LABM1DN = 160;      // (the guard: the far fist and the near fist up by his chin; the ms to raise it before the first punch and to lower it after the last)
const LABM1 = { t0: null, req: null, seq: [], ev: {}, pk: 1 };      // (t0: when the combo started (ms of the game clock), req: the punches asked by a button, seq: the punches that are playing, ev: the sounds already made (swing 1, hit 2) of each entry, pk: the step that the pick list is for)
const labLerp = (a, b, e) => a + (b - a) * e, labM1Len = q => LABM1UP + LABM1DN + q.reduce((n, k) => n + LABM1S[k].D, 0), labM1Ease = (ph, u) => ph === 1 ? 1 - (1 - u) * (1 - u) : labPwEz(u);      // (the strike is fast at the start and slows at the end; the other parts are smooth)
function labM1Arm(E, x) {      // the arm of one entry `x` ms after the punch began: { ph: 0 wind-up / 1 strike / 2 hold / 3 return, u: how far into it, arm: [upper arm, elbow] }, or null when the entry is not going on
  let m = x - E.o; if (m < 0 || m >= E.t[0] + E.t[1] + E.t[2] + E.t[3]) return null;
  let ph = 0; while (m >= E.t[ph]) { m -= E.t[ph]; ph++; }
  const u = m / E.t[ph], G = LABM1G[E.a], W = { al: E.w[0], el: E.w[1] }, H = { al: E.h[0], el: E.h[1] }; let a, b, e = labM1Ease(ph, u);
  if (ph === 0) { a = G; b = W; } else if (ph === 1) { if (E.p) { const P = { al: E.p[0], el: E.p[1] }; if (u < 0.5) { a = W; b = P; e = labPwEz(u * 2); } else { a = P; b = H; e = labM1Ease(1, (u - 0.5) * 2); } } else { a = W; b = H; } } else if (ph === 2) { a = b = H; } else { a = H; b = G; }
  return { ph, u, arm: [labLerp(a.al, b.al, e) + (ph === 2 ? 3 * u : 0), labLerp(a.el, b.el, e)] };
}
function labM1Key(K, S, x) {      // one of the five numbers of the body at `x` ms of the punch
  const E = S.e[S.mi], T = E.t, c = [0, T[0], T[0] + T[1], T[0] + T[1] + T[2], T[0] + T[1] + T[2] + T[3]], m = x - E.o; if (m <= 0) return K[0]; if (m >= c[4]) return K[4];
  let j = 0; while (m >= c[j + 1]) j++; return labLerp(K[j], K[j + 1], labM1Ease(j, (m - c[j]) / T[j]));
}
function labM1Body(S, x) {      // his body `x` ms into the punch: the numbers between the two body rows that he is between, and ox: where his hip is (forward from the middle: the hip goes with the feet)
  const R = S.K; let j = 0; while (j < R.length - 2 && x >= R[j + 1].t) j++;
  const a = R[j], b = R[j + 1], e = labM1Ease(b.z ? 1 : 0, labPwCl((x - a.t) / (b.t - a.t))), r = {}; for (const f of LABM1F) r[f] = labLerp(a[f], b[f], e);
  r.ox = 0.5 * (r.fd + r.nd) - r.bx; return r;
}
function labM1At(el, q) {      // the combo `el` ms after it started: { g: the guard (0 hanging - 1 up), k: the punch of the combo (-1: none), s: its style, a: the main arm, ph / x: the part and how far into it (of the main entry), arms: [far, near] the angles of the arms that hit (null: the guard), en: the entries that go on [{ i, a, ph, x, q }], amt: how far he leans (-0.35 - 1), b: the body (labM1Body) }
  let x = el - LABM1UP; if (x < 0) return { g: labPwEz(labPwCl(el / LABM1UP)), k: -1 };
  for (let k = 0; k < q.length; k++) {
    const S = LABM1S[q[k]]; if (x >= S.D) { x -= S.D; continue; }
    const arms = [null, null], en = []; S.e.forEach((E, i) => { const r = labM1Arm(E, x); if (!r) return; arms[E.a] = r.arm; en.push({ i, a: E.a, ph: r.ph, x: r.u, q: E.q }); });
    const M = en.find(z => z.i === S.mi) || { ph: x < S.e[S.mi].o ? 0 : 3, x: x < S.e[S.mi].o ? 0 : 1 };
    return { g: 1, k, s: q[k], a: S.a, ph: M.ph, x: M.x, arms, en, amt: labM1Key(LABM1P, S, x), b: labM1Body(S, x) };
  }
  return { g: 1 - labPwEz(labPwCl(x / LABM1DN)), k: -1 };
}
function labM1Apply(P, r) {      // his pose with the combo in it: the guard, the arms that hit, the lean, the step, the crouch and the jump
  const g = r.g, G = LABM1G, ar = P.arms, mx = (a, b) => ({ al: labLerp(a.al, b.al, g), el: labLerp(a.el, b.el, g) }), arms = [mx(ar[0], G[0]), mx(ar[1], G[1])]; let lean = P.lean + 2 * g, legs = P.legs, dy = 0, x, hd;
  if (r.k >= 0) { const b = r.b; for (let i = 0; i < 2; i++) arms[i] = r.arms[i] ? { al: r.arms[i][0], el: r.arms[i][1] } : { al: G[i].al - 8 * r.amt, el: G[i].el }; lean += b.ln; dy = b.dp - b.jy; x = LABH.cx + b.ox; legs = [{ ...legs[0], ax: legs[0].ax + b.fd - b.bx, ay: legs[0].ay - b.jy - b.fl, a: b.fa }, { ...legs[1], ax: legs[1].ax + b.nd - b.bx, ay: legs[1].ay - b.jy * 1.4 - b.nl, a: b.na }]; hd = { hdx: 1.2 + b.hx, hdy: P.hdy + b.hy }; }      // (bx: the whole of him goes back a little, so that the fist stays in the picture; the near foot goes up more when he jumps)
  return x === undefined ? { ...P, arms, lean, legs, dy } : { ...P, arms, lean, legs, dy, x, ...hd };
}
function labM1Step(now) {      // where the combo is at this frame: the ms since it started (-1: none); a press of a button starts it
  if (LABM1.req) { LABM1.seq = LABM1.req; LABM1.req = null; LABM1.t0 = now; LABM1.ev = {}; }
  let el = LABM1.t0 === null ? -1 : now - LABM1.t0; if (LABM1.t0 !== null && (el < 0 || el >= labM1Len(LABM1.seq))) { LABM1.t0 = null; el = -1; }
  return el;
}
function labM1Spark(g, k, x, y, n, u, c, GY) {      // the flash where a fist lands (it fades as u, how far into the hold, grows): 0 star, 1 ring, 2 burst, 3 slash, 5 shock on the floor, 6 claw
  const px = (X, Y, w, h) => g.fillRect(Math.round(X), Math.round(Y), w || 1, h || 1); g.globalAlpha = 1 - u; g.fillStyle = c;
  if (k === 0) { px(x - n, y, 2 * n + 1, 1); px(x, y - n, 1, 2 * n + 1); const d = Math.round(n * 0.7); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + i * d, y + j * d); }
  else if (k === 1) { for (let i = 0; i < 16; i++) { const t = i / 16 * 6.2832; px(x + Math.cos(t) * n * 1.5, y + Math.sin(t) * n * 1.5); } }
  else if (k === 2) { for (let i = 0; i < 8; i++) { const t = i * 0.7854, L = i % 2 ? n : n * 1.6; for (let d = 2; d <= L; d++) px(x + Math.cos(t) * d, y + Math.sin(t) * d); } }
  else if (k === 3) { for (let d = -n * 1.5; d <= n * 1.5; d++) { px(x + d, y - d); px(x + d + 2, y - d); } }
  else if (k === 6) { for (const o of [-3, 0, 3]) for (let d = -n; d <= n; d++) px(x + d + o, y + d); }
  else if (k === 5) { for (const f of [1, 0.6]) { const rx = (4 + 16 * u + n * 2) * f, ry = rx * 0.2; for (let i = 0; i < 28; i++) { const t = i / 28 * 6.2832; px(x + Math.cos(t) * rx, GY - 2 + Math.sin(t) * ry); } } for (let i = 0; i < 7; i++) px(x + (labPwFr(i + 7) - 0.5) * (8 + 28 * u), GY - 3 - u * 9 * (0.4 + labPwFr(i))); }
  if (k !== 5 && u < 0.5) { g.globalAlpha = 1 - u * 2; g.fillStyle = '#ffffff'; px(x - 1, y, 3, 1); px(x, y - 1, 1, 3); }
  g.globalAlpha = 1;
}
function labM1Fx(g, P0, r, m) {      // while he strikes: a swoosh behind the fist; when it lands: the flash of that punch
  const F = LABM1S[r.s].fx, GY = (LAB.sex ? LABW : LABH).GY, now = labRig(labM1Apply(P0, r));
  for (const e of r.en) {
    if (e.q || e.ph < 1 || e.ph > 2) continue;
    for (let j = 1; j <= 12; j++) {
      const rj = labM1At(m - j * 6, LABM1.seq); if (rj.k !== r.k || !rj.en.some(z => z.i === e.i && z.ph <= 2)) break;
      const w = labRig(labM1Apply(P0, rj)).arms[e.a].h, a = 0.8 * (1 - j / 13) * (e.ph === 1 ? 1 : 1 - e.x), X = Math.round(w[0]), Y = Math.round(w[1]); g.fillStyle = 'rgba(' + F.tc + ',' + a.toFixed(3) + ')';
      if (F.tr === 1) g.fillRect(X, Y - 1 + Math.round(Math.sin(j * 1.4) * 2.5), 2, 2); else if (F.tr === 2) { g.fillRect(X - 1, Y - 2, 3, 3); g.fillStyle = 'rgba(255,255,255,' + (a * 0.8).toFixed(3) + ')'; g.fillRect(X, Y - 1, 1, 1); } else g.fillRect(X, Y - 1, 2, 2);
    }
    if (e.ph === 2) { const q = now.arms[e.a].h; labM1Spark(g, F.k, Math.round(q[0] + 2), Math.round(q[1]), 1 + Math.round(labPwCl(e.x * 2) * (2 + 1.5 * F.n)), e.x, F.c, GY); }
  }
}
function labM1Btn() {      // the test button says what it does while the combo plays
  const b = $('labM1P'), on = LABM1.t0 !== null, txt = on ? 'PUNCHING...' : 'TEST M1 COMBO'; if (b.textContent !== txt) b.textContent = txt; if (b.disabled !== on) b.disabled = on;
}
function labM1Ui() {      // the card: the number buttons, the five steps (the ones after the chosen number are dimmed), the test button
  [...$('labM1N').children].forEach((b, i) => { b.classList.toggle('on', LAB.m1n === i + 1); b.setAttribute('aria-pressed', LAB.m1n === i + 1); });
  [...$('labM1L').children].forEach((r, k) => { const b = r.lastChild, t = LABM1S[LAB.m1s[k]].n + (k ? '' : ' - FIXED'); r.classList.toggle('off', k >= LAB.m1n); b.disabled = k === 0 || k >= LAB.m1n; if (b.textContent !== t) b.textContent = t; });
  $('labM1Tx').textContent = LAB.m1n + (LAB.m1n === 1 ? ' PUNCH' : ' PUNCHES') + ' IN YOUR M1 COMBO. TAP A STEP TO CHANGE ITS PUNCH.'; labM1Btn();
}
function labDraw(now) {      // every frame of the screen: he stands in his frame (and, after the buttons, punches and has his shadows)
  const cv = $('labPv'); if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
  const P0 = labPose(now, LAB.sex), m = labM1Step(now); let P = P0, r = null;
  if (m >= 0) { r = labM1At(m, LABM1.seq); P = labM1Apply(P0, r); if (r.k >= 0) for (const e of r.en) { if (e.q) continue; const id = r.k * 8 + e.i; if (e.ph >= 1 && !(LABM1.ev[id] & 1)) { LABM1.ev[id] |= 1; snd('swing', 0); } if (e.ph >= 2 && !(LABM1.ev[id] & 2)) { LABM1.ev[id] |= 2; snd('hit', 0); } } }      // (a sound for the swing and one for the hit of every entry, once)
  const human = labHuman(P), el = labPwStep(now); if (LAB.step === 1) labM1Btn();
  if (el >= 0) { labPwSil(human, labHeadPos(P)); labPwBack(g, el); if (!LABPW.dis && el > LABPW.D - 800) { LABPW.dis = true; snd('vanish'); } }
  const pn = r && r.k >= 0, sk = pn && r.ph === 2 ? Math.round(LABM1S[r.s].fx.sh * (1 - r.x)) * (Math.floor(m / 45) % 2 ? 1 : -1) : 0, up = pn ? r.b.jy : 0;      // (sk: the picture shakes a little when a heavy punch lands; up: how high he is off the floor)
  g.fillStyle = 'rgba(0,0,0,' + (0.38 - up * 0.02).toFixed(3) + ')'; g.beginPath(); g.ellipse(LABH.cx + 3 + (pn ? r.b.ox : 0), LABH.GY + 0.5, 19 - up * 0.8, 2.4, 0, 0, Math.PI * 2); g.fill();      // (his shadow on the floor: a little smaller and fainter when he jumps)
  g.save(); g.translate(sk, 0);
  if (el >= 0) labPwCopy(g, el, 0);
  g.drawImage(human, 0, 0);
  if (pn) labM1Fx(g, P0, r, m);
  if (el >= 0) labPwCopy(g, el, 1);
  g.restore();
}
const LABBX = 12, LABBY = 2, LABBW = 42, LABBH = 100;      // (the picture of a whole body in the CLOTHES and GEAR tabs: this part of his canvas, 42 x 100 pixels)
let labTok = 0, labQ = [];      // (the pictures of a body tab are made 4 at a time, one batch every frame; a new request cancels the old one; labQ: what is still to be made)
const labFlush = () => { while (labQ.length) labQ.shift()(); };      // (make all of them now: the test uses it)
function labItems() {      // what the tab shows: [the name, the number kept in data-i]: the 40 hairstyles; NONE and the 12 head extras; the 40 outfits; NONE and the gear
  const sx = LAB.sex, X = sx ? LABXW : LABXM, t = LAB.tab, sec = (n, L, c) => [[n]].concat(L.map((x, i) => [x, c * 16 + i]));      // (sec: a heading and its items, the number kept in data-i = 16 x the group + the item)
  return t === 0 ? (sx ? LABWS : LABMS).map((e, i) => [e[0], i]) : t === 1 ? [['NONE', -1]].concat(X.slice(0, LABNH).map((e, i) => [e[0], i])) : t === 2 ? (sx ? LABOW : LABOM).map((e, i) => [e[0], i]) : t === 4 ? [].concat(sec('EYES', LABFE, 0), sec('EYEBROWS', LABFB, 1), sec('MOUTH', LABFM, 2), sec('DETAILS', LABFD, 3), sec('MARKS AND TATTOOS', LABFK, 4)) : t === 5 ? [].concat(sec('BODY TYPE', (sx ? LABBTW : LABBTM).map(e => e[0]), 0), sec('HEIGHT', LABFH, 1), sec('AGE', LABFA, 2), sec(sx ? 'BUST' : 'CHEST', LABFS, 3), sec('SHOULDERS', LABFS, 4), sec('WAIST', LABFS, 5)) : [['NONE', -2]].concat(X.slice(LABNH).map((e, i) => [e[0], i + LABNH]));
}
function labThumbs() {      // every picture of the list, made again (the hair colour, the skin or the tab changed): HAIR: each style; EXTRAS: his style with each extra; CLOTHES: his whole body in each outfit; GEAR: his body in his outfit with each piece of gear
  const sx = LAB.sex, t = LAB.tab, tok = ++labTok, kids = [...$('labList').children].filter(b => b.classList.contains('labHd')), P = labPose(1000, sx), v = (a, i) => { const r = a.slice(); r[i >> 4] = i & 15; return r; };      // (v: the numbers with one group set to the item i)
  const draw = b => {
    const i = +b.dataset.i, g = b.firstChild.getContext('2d'); g.clearRect(0, 0, b.firstChild.width, b.firstChild.height);
    if (t < 2 || t === 4) g.drawImage(labThumb({ sx, hs: t === 0 ? i : LAB.hs[sx], hc: LAB.hc[sx], sk: LAB.sk[sx], cl: LAB.cl[sx], xm: t === 1 && i >= 0 ? 1 << i : 0, fc: t === 4 ? v(LAB.fc[sx], i) : LAB.fc[sx], bd: LAB.bd[sx] }), 0, 0);
    else g.drawImage(labHuman({ ...P, cl: t === 2 ? i : LAB.cl[sx], xm: t === 3 && i >= 0 ? 1 << i : 0, bd: t === 5 ? v(LAB.bd[sx], i) : LAB.bd[sx] }), LABBX, LABBY, LABBW, LABBH, 0, 0, LABBW, LABBH);
  };
  if (t < 2 || t === 4) { kids.forEach(draw); labQ = []; return; }
  labQ = kids.map(b => () => draw(b)); const step = () => { if (tok !== labTok) return; for (let n = 0; n < 4 && labQ.length; n++) labQ.shift()(); if (labQ.length) requestAnimationFrame(step); }; step();
}
function labBuild() {      // the list of the one in the frame: the tab HAIR, EXTRAS, CLOTHES or GEAR; made again when he changes to her or the tab changes
  const ls = $('labList'), bd = LAB.tab === 2 || LAB.tab === 3 || LAB.tab === 5; ls.textContent = ''; ls.classList.toggle('bd', bd);
  for (const [n, i] of labItems()) {
    if (i === undefined) { const h = document.createElement('div'); h.className = 'labSec'; h.textContent = n; ls.append(h); continue; }
    const b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span'); b.type = 'button'; b.className = 'labHd'; b.dataset.i = i; b.setAttribute('aria-label', n); c.width = bd ? LABBW : LABTW; c.height = bd ? LABBH : LABTH; t.textContent = n; b.append(c, t); ls.append(b); }
  labThumbs();
}
function labSync() {
  const sx = LAB.sex, S = sx ? LABWS : LABMS, X = sx ? LABXW : LABXM, hs = LAB.hs[sx], hc = LAB.hc[sx], sk = LAB.sk[sx], cl = LAB.cl[sx], fc = LAB.fc[sx], bdy = LAB.bd[sx], m = LAB.ex[sx], on = X.filter((e, i) => (m >> i) & 1), mark = (b, v) => { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }, fit = (sx ? LABOW : LABOM)[cl][0];
  $('labSex').textContent = sx ? 'SWITCH TO MAN' : 'SWITCH TO WOMAN'; $('labCap').textContent = fit; $('labCap2').textContent = S[hs][0] + ' / ' + LABHC[hc][0];
  $('labCap3').textContent = LABSK[sk][0] + ' SKIN' + (on.length ? ' / ' + (on.length === 1 ? on[0][0] : on.length + ' EXTRAS') : '');
  $('labPv').setAttribute('aria-label', (sx ? 'A young woman' : 'A young man') + ' in ' + fit.toLowerCase() + ' with ' + S[hs][0].toLowerCase() + ' hair, ' + LABSK[sk][0].toLowerCase() + ' skin' + (on.length ? ', wearing ' + on.map(e => e[0].toLowerCase()).join(', ') : ''));
  for (const b of $('labList').children) { if (!b.classList.contains('labHd')) continue; const i = +b.dataset.i, t = LAB.tab; mark(b, t === 0 ? i === hs : t === 2 ? i === cl : t === 4 ? fc[i >> 4] === (i & 15) : t === 5 ? bdy[i >> 4] === (i & 15) : i === -1 ? !(m & LABHM) : i === -2 ? !(m >> LABNH) : !!((m >> i) & 1)); }
  for (const b of $('labCh').children) mark(b, +b.dataset.i === hc);
  for (const b of $('labCs').children) mark(b, +b.dataset.i === sk);
  for (const b of $('labCe').children) mark(b, +b.dataset.i === fc[5]);
  const s2 = LAB.step === 1; [0, 1, 2, 3, 4, 5].forEach(v => mark($('labT' + v), LAB.tab === v)); $('lab').classList.toggle('s2', s2); $('labList').classList.toggle('hid', s2); $('labPow').classList.toggle('hid', !s2); if (s2) { labPwStats(); labM1Ui(); }
  if (!s2) $('labM1Pk').classList.add('hid'); $('labSex').style.display = s2 ? 'none' : ''; $('labGo').textContent = s2 ? 'DONE' : 'CONTINUE'; $('labBack').textContent = s2 ? 'BACK TO DESIGN' : 'BACK'; $('labH').textContent = s2 ? 'CURSED LAB: POWER' : 'CURSED LAB'; [0, 1, 2].forEach(v => mark($('labC' + v), LAB.ctab === v));
  $('labCh').classList.toggle('hid', LAB.ctab !== 0); $('labCs').classList.toggle('hid', LAB.ctab !== 1); $('labCe').classList.toggle('hid', LAB.ctab !== 2);
}
function labScroll() { const on = $('labList').querySelector('.on'); $('labList').scrollTop = on ? Math.max(0, on.offsetTop - 4) : 0; }      // (the list is scrolled to the one he has)
function labOpen() { audio(); labLoad(); LABPW.t0 = null; LABPW.req = false; LABM1.t0 = null; LABM1.req = null; $('labM1Pk').classList.add('hid'); LAB.step = 0; LAB.tab = 0; LAB.ctab = 0; labBuild(); labSync(); show('lab'); labScroll(); }
(function labIcon() {      // the little flask on the card, 16 x 16 pixels
  const g = $('labIc').getContext('2d'), r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, O = '#cfc8e8', L = '#3aff6a', D = '#1fa84a';
  r(O, 6, 1, 4, 1); r(O, 6, 2, 1, 4); r(O, 9, 2, 1, 4); r(O, 5, 6, 1, 1); r(O, 10, 6, 1, 1); r(O, 4, 7, 1, 2); r(O, 11, 7, 1, 2); r(O, 3, 9, 1, 2); r(O, 12, 9, 1, 2); r(O, 2, 11, 1, 3); r(O, 13, 11, 1, 3); r(O, 3, 14, 10, 1);
  r(L, 4, 10, 8, 4); r(L, 3, 11, 1, 3); r(L, 12, 11, 1, 3); r(D, 4, 13, 8, 1); r(L, 5, 9, 6, 1); r('#ffffff', 5, 11, 1, 1); r('#ffffff', 8, 10, 1, 1); r(L, 7, 6, 2, 1); r('#ffffff', 7, 4, 1, 1);
})();
for (const [id, A] of [['labCh', LABHC], ['labCs', LABSK], ['labCe', LABEC]]) A.forEach(([n, h], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'labSw'; b.dataset.i = i; b.style.background = h; b.setAttribute('aria-label', n); b.title = n; $(id).append(b); });      // (the 13 hair colours and the 14 skin tones)
$('labMode').addEventListener('click', labOpen);
$('labList').addEventListener('click', e => { const b = e.target.closest('.labHd'); if (!b) return; audio(); const sx = LAB.sex, i = +b.dataset.i; if (LAB.tab === 0) LAB.hs[sx] = i; else if (LAB.tab === 2) LAB.cl[sx] = i; else if (LAB.tab === 4) LAB.fc[sx][i >> 4] = i & 15; else if (LAB.tab === 5) LAB.bd[sx][i >> 4] = i & 15; else LAB.ex[sx] = labToggle(sx, LAB.ex[sx], i); labSave(); if (LAB.tab > 3) labThumbs(); labSync(); });      // (FACE and BODY: every picture shows the other choices too, so they are made again)
for (const [id, k] of [['labCh', 'hc'], ['labCs', 'sk'], ['labCe', 'ec']]) $(id).addEventListener('click', e => { const b = e.target.closest('.labSw'); if (!b) return; audio(); if (k === 'ec') LAB.fc[LAB.sex][5] = +b.dataset.i; else LAB[k][LAB.sex] = +b.dataset.i; labSave(); labThumbs(); labSync(); });
for (const [id, k, v] of [['labT0', 'tab', 0], ['labT1', 'tab', 1], ['labT2', 'tab', 2], ['labT3', 'tab', 3], ['labT4', 'tab', 4], ['labT5', 'tab', 5], ['labC0', 'ctab', 0], ['labC1', 'ctab', 1], ['labC2', 'ctab', 2]]) $(id).addEventListener('click', () => { audio(); if (LAB[k] === v) return; LAB[k] = v; if (k === 'tab') labBuild(); labSync(); if (k === 'tab') labScroll(); });
$('labSex').addEventListener('click', () => { audio(); LAB.sex = LAB.sex ? 0 : 1; labSave(); labBuild(); labSync(); labScroll(); });
$('labGo').addEventListener('click', () => { audio(); if (LAB.step === 0) { LAB.step = 1; labSync(); } else show('modes'); });      // (CONTINUE: from the design to the power and the M1 combo; DONE: back to the modes)
$('labBack').addEventListener('click', () => { if (LAB.step === 1) { audio(); LAB.step = 0; labSync(); labScroll(); } else show('modes'); });      // (BACK TO DESIGN from the power screen; BACK from the design leaves the lab)
for (let n = 1; n <= 5; n++) { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.textContent = n; b.setAttribute('aria-label', n + (n === 1 ? ' punch' : ' punches')); $('labM1N').append(b); }
for (let k = 0; k < 5; k++) { const r = document.createElement('div'), t = document.createElement('span'), b = document.createElement('button'); r.className = 'labM1R'; r.dataset.k = k; t.textContent = k + 1; b.type = 'button'; r.append(t, b); $('labM1L').append(r); }
$('labM1N').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; audio(); LAB.m1n = +b.dataset.n; labSave(); labM1Ui(); });
function labM1Mark() { [...$('labM1PkL').children].forEach(b => { if (b.classList.contains('labPk')) { const v = +b.dataset.i === LAB.m1s[LABM1.pk]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); } }); }
function labM1Thumbs() {      // the pictures of the pick list: him (or her) at the moment each punch lands
  const P0 = labPose(1000, LAB.sex); for (const b of $('labM1PkL').children) { if (!b.classList.contains('labPk')) continue; const i = +b.dataset.i, S = LABM1S[i], E = S.e[S.mi], r = labM1At(LABM1UP + E.o + E.t[0] + E.t[1] + 1, [i]), g = b.firstChild.getContext('2d'); g.clearRect(0, 0, 64, 64); g.drawImage(labHuman(labM1Apply(P0, r)), 6, 6, 64, 64, 0, 0, 64, 64); }
}
function labM1Pick(k) {      // the pick list for step k + 1 opens over the card
  LABM1.pk = k; $('labM1PkT').textContent = 'STEP ' + (k + 1) + ': PICK A PUNCH'; $('labM1Pk').classList.remove('hid'); labM1Thumbs(); labM1Mark(); const on = $('labM1PkL').querySelector('.on'); $('labM1PkL').scrollTop = on ? Math.max(0, on.offsetTop - 4) : 0;
}
LABM1C.forEach((cn, c) => { const h = document.createElement('div'); h.className = 'labSec'; h.textContent = cn; $('labM1PkL').append(h); LABM1S.forEach((S, i) => { if (S.c !== c) return; const b = document.createElement('button'), cv = document.createElement('canvas'), t = document.createElement('span'); b.type = 'button'; b.className = 'labPk'; b.dataset.i = i; b.setAttribute('aria-label', S.n); cv.width = cv.height = 64; t.textContent = S.n; b.append(cv, t); $('labM1PkL').append(b); }); });      // (the 25 punches in their three groups)
$('labM1L').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; audio(); labM1Pick(+b.parentNode.dataset.k); });      // (tap a step: the list of punches)
$('labM1PkL').addEventListener('click', e => { const b = e.target.closest('.labPk'); if (!b) return; audio(); LAB.m1s[LABM1.pk] = +b.dataset.i; labSave(); labM1Ui(); labM1Mark(); LABM1.req = [LAB.m1s[LABM1.pk]]; });      // (tap a punch: it is the punch of the step and it is shown at once)
$('labM1PkX').addEventListener('click', () => { audio(); $('labM1Pk').classList.add('hid'); });
$('labM1P').addEventListener('click', () => { audio(); LABM1.req = LAB.m1s.slice(0, LAB.m1n); });
$('labSub').textContent = 'PLAIN HUMAN';
try { localStorage.removeItem('js_lab'); } catch { /* the storage is blocked: nothing to erase */ }      // (the five fighters saved by the old lab: erased, as the user asked)
window.__lab = () => ({ sex: LAB.sex, hs: LAB.hs.slice(), hc: LAB.hc.slice(), sk: LAB.sk.slice(), ex: LAB.ex.slice(), cl: LAB.cl.slice(), fc: LAB.fc.map(a => a.slice()), bd: LAB.bd.map(a => a.slice()), pend: labQ.length, tab: LAB.tab, ctab: LAB.ctab, cap: $('labCap').textContent, cap2: $('labCap2').textContent, cap3: $('labCap3').textContent, btn: $('labSex').textContent, n: $('labList').children.length, sw: $(['labCh', 'labCs', 'labCe'][LAB.ctab]).children.length, nh: $('labCh').children.length, ns: $('labCs').children.length, ne: $('labCe').children.length, pw: LABPW.st, pwd: LABPW.D, step: LAB.step, m1n: LAB.m1n, m1s: LAB.m1s.slice(), m1on: LABM1.t0 !== null, pk: !$('labM1Pk').classList.contains('hid'), m1c: [...$('labM1L').children].map(r => r.lastChild.textContent), m1h: $('labH').textContent, go: $('labGo').textContent, back: $('labBack').textContent });      // (test hook)
window.__lab.flush = labFlush; window.__labM1 = { at: labM1At, apply: labM1Apply, rig: labRig, len: labM1Len, styles: LABM1S, pose: labPose, fx: labM1Fx, st: LABM1 };      // (test hooks)
$('labUse').addEventListener('click', () => { audio(); if (LABPW.st === 'ready') LABPW.req = true; });      // (the button of the power card: the next frame starts it)
(function labPwIcon() {      // the little picture of the card, 16 x 16 pixels: two shadows with glowing eyes, one behind the other, over a dark pool
  const g = $('labPwIc').getContext('2d'), r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, V = '#9a5cff', K = '#0a0414', E = '#ff3a6e';
  r('#2a1450', 1, 14, 14, 1); r(V, 1, 4, 5, 5); r(K, 2, 5, 3, 3); r(V, 0, 9, 7, 5); r(K, 1, 10, 5, 4); r(E, 4, 6, 1, 1);
  r(V, 8, 1, 6, 6); r(K, 9, 2, 4, 4); r(V, 7, 7, 8, 7); r(K, 8, 8, 6, 6); r(E, 12, 3, 2, 1);
})();
(function labM1Icon() {      // the little fist of the M1 card, 16 x 16 pixels
  const g = $('labM1Ic').getContext('2d'), c = { K: '#1a0f2e', S: '#f0b888', s: '#c08050', L: '#ffe2bc', W: '#9a5cff', w: '#5a2fb0' };
  ['................', '................', '..KKKKKKKKKKKK..', '.KSSKSSKSSKSSSK.', '.KSLKSLKSLKSLSK.', '.KSSKSSKSSKSSsK.', '.KKKKKKKKKKKKKK.', '.KSSSSSSSSSSSsK.', '.KSLSSSSSSSSssK.', '..KSSSSSSSSSssK.', '..KsSSSSSSSsssK.', '...KKKKKKKKKKK..', '...KWWWWWWWWWK..', '...KWWwWWwWWWK..', '...KKKKKKKKKKK..', '................'].forEach((row, y) => { for (let x = 0; x < 16; x++) if (row[x] !== '.') { g.fillStyle = c[row[x]]; g.fillRect(x, y, 1, 1); } });
})();