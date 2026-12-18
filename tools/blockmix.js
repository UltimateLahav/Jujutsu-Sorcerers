// ================================================================ v1.309 BLOCK ON THE MOVE, BLOCK CROUCHED (this file is spliced into the page by the build)
// The user: "Add walking amimations to all blocks so when I move and add crouch animations when I block in any character" (asked: reuse each block picture, moved by code; half speed; every fighter that can block).
// No new drawings: a picture of the guard (his block) and a picture of the legs he moves with (the walk, or the crouch) are put together: the head, arms and chest of the BLOCK sit on the hips and legs of the other picture.
// bkMix(top, bot): `top` = the block picture, `bot` = the walk / crouch picture. Both are cut at the waist (54 % of the way down the figure); the upper part of `top` is stretched or squeezed to the height the upper part of `bot` has (a crouch is lower),
// and moved sideways so the two waists meet; the lower part of `bot` is kept as it is. Made once per pair, kept.
const BK_BB = new Map(), BK_MIX = new Map(), BK_FR = new Map(); let BK_N = 0;      // (BK_N: how many guard-on-legs pictures have been made)
function bkInfo(c) {      // a picture's figure: its top row, bottom row, waist row, the middle of the waist
  let o = BK_BB.get(c); if (o) return o;
  const W = c.width, H = c.height, t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d'); q.drawImage(c, 0, 0); const d = q.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const hip = y1 < 0 ? 0 : Math.round(y0 + 0.54 * (y1 - y0)); let sx = 0, n = 0; for (let y = Math.max(0, hip - 2); y <= hip; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { sx += x; n++; }
  o = { y0, y1, hip, cx: n ? sx / n : (x0 + x1) / 2, ok: y1 > y0 + 8 }; BK_BB.set(c, o); return o;
}
function bkMix(top, bot) {      // the guard of `top` on the legs of `bot` (a new canvas the size of `bot`)
  let m = BK_MIX.get(top); if (!m) BK_MIX.set(top, m = new Map()); let r = m.get(bot); if (r) return r;
  const A = bkInfo(top), B = bkInfo(bot), W = bot.width, H = bot.height; if (!A.ok || !B.ok || A.hip <= A.y0 || B.hip <= B.y0) { m.set(bot, top); return top; }
  r = document.createElement('canvas'); r.width = W; r.height = H; const q = r.getContext('2d'); q.imageSmoothingEnabled = false;
  q.drawImage(bot, 0, B.hip, W, H - B.hip, 0, B.hip, W, H - B.hip);
  q.drawImage(top, 0, A.y0, top.width, A.hip - A.y0, Math.round(B.cx - A.cx), B.y0, top.width, B.hip - B.y0);
  m.set(bot, r); BK_N++; return r;
}
function bkFrame(c, x0) {      // a picture that is a window of a 64 wide frame (Yuji's), put back in the frame (a new canvas, kept)
  let r = BK_FR.get(c); if (r) return r; r = document.createElement('canvas'); r.width = 64; r.height = c.height; r.getContext('2d').drawImage(c, x0, 0); BK_FR.set(c, r); return r;
}
function bkCu(g, now, dir, bpic) {      // a fighter of the custom engine blocking (Sukuna, Ryu, Iron Man, Gambit): walking = the walk pictures' legs, crouched = the crouch pictures' legs
  const crch = stance === 'crouch', ph = (n, k) => ((Math.floor(k * cuPh) % n) + n) % n;
  if (g.gb && gbRodOn()) return crch && g.ci.length ? g.ci[Math.floor(now / (1000 / IDLE_FPS)) % g.ci.length] : bpic;      // (Rod mode: the crouch with the rod planted is his guard crouched)
  if (!dir && !crch) return bpic;
  const legs = crch ? (dir && g.cwk && g.cwk.length ? g.cwk[ph(g.cwk.length, 1)] : g.ci.length ? g.ci[Math.floor(now / (1000 / IDLE_FPS)) % g.ci.length] : g.cr[g.cr.length - 1]) : g.wbk && g.wbk.length && dir < 0 ? g.wbk[ph(g.wbk.length, -1)] : g.walk[ph(g.walk.length, 1)];
  return legs ? bkMix(bpic, legs) : bpic;
}
function bkFlC(g, now, dir) {      // Flash blocks crouched: his own crouch (his guard is the idle pose, the arm only moves when a blow lands)
  return dir && g.cwk && g.cwk.length ? g.cwk[((Math.floor(cuPh) % g.cwk.length) + g.cwk.length) % g.cwk.length] : g.ci.length ? g.ci[Math.floor(now / (1000 / IDLE_FPS)) % g.ci.length] : g.cr[g.cr.length - 1];
}
function bkVer(top, dir, now, modeAt) {      // Verity blocking: on the move (half the walking pace) or crouched
  const crch = stance === 'crouch'; if (!dir && !crch) return top;
  const legs = crch ? vfr('crouch', 14, false) : vfr('walk', dir > 0 ? Math.floor(Math.max(0, now - modeAt) * WALK_FPS * 0.5 / 1000) % 15 : 14 - Math.floor(Math.max(0, now - modeAt) * WALK_FPS * 0.5 / 1000) % 15, false);
  return bkMix(top, legs);
}
function bkYuji(a, N, YY, FI, FW) {      // Yuji blocking crouched: the guard on his crouch (idle, forward or back)
  const bpic = N.blk[Math.max(0, Math.min(9, a.bf))], bi = YY.blk, set = a.dir > 0 && N.cfwd ? N.cfwd : a.dir < 0 && N.cback ? N.cback : N.cidle, info = a.dir > 0 && N.cfwd ? YY.cfwd : a.dir < 0 && N.cback ? YY.cback : YY.cidle, fi = set === N.cidle ? FI : FW;
  const leg = set[fi]; if (!bpic || !leg || !bi || !info) return { set: N.blk, info: YY.blk, fi: Math.max(0, Math.min(9, a.bf)), lift: 0 };
  return { set: [bkMix(bkFrame(bpic, bi.x0), bkFrame(leg, info.x0))], info: { ...info, x0: 0, w: 64 }, fi: 0, lift: 0 };
}
