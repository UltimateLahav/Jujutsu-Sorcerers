// v1.277 HEIAN AIR SPIN (this file is spliced into the page by w/build77.py, in front of `const HE_BK`; the pictures are his existing THROW row 'th' and KICK row 'a2', nothing new is drawn)
// The user: "Add to heian sukuna if i jump and use his special in normal mode or melee mode which is the base mode then sukuna will grab the enemy and then spin 360 with the enemy while holding him and then he will throw the enemy away and if the user uses dash then he will kick the enemy back". I asked 6 questions, he sent the request again without answering, so my suggestions stand: the special is the BLUE button; it works with DISMANTLE off, in the air of his jump, with the enemy on the floor up to 40 px in front; he drops to the grab, lifts the enemy and hovers, turns 360 degrees in 0.7 s with him in his hands, then the throw (the 'th' row's last pictures) sends the enemy away; DASH pressed while he is held turns it into a KICK (row a2) that sends him back.
const HE_SP = { v: 24, g: 6, fr: 10, rel: 14, grabH: 0, hov: 30, ms: 700, gap: 26, hold: 3.5, dm: { thr: 9 }, tv: 390, tl: 14, stun: 1, cost: 20, reach: 40, m: 12, lt: 0.2, fall: 380, rise: 170 };      // (pictures a second, the picture the grab lands on, the picture the turn waits on (the enemy is up in his hands), the picture the throw lets go on, how high he is at the grab (px: on the floor, the grab only reaches him there, like the ground throw), how high he hovers with the enemy, the turn (ms), where the enemy is held (px in front of his hips), how long he is held at most (s), the throw's damage (the grab 1 + 9 = 10), its speed (px/s) and hop (px), the stun after it (s), the energy (%), the reach of the start (px: the hands reach 31 px, he steps in 12 more while he drops, m / lt: the step and the part of the move it takes), the way down after the throw (ms), the way up with the enemy (ms))
let heSp = null, heSpSx = 1;      // (the Air Spin that is on: { d: the enemy once the grab has landed, ph: carry / spin / swing / kick, h: his height now, L0: his height when BLUE was pressed, gAt: the grab, sAt: the turn's start, fAt: the way down's start, hF: the height it starts from, rel: thrown, hk: kicked }; heSpSx: the width of his picture while he turns, 1 = side on, negative = turned round)
const heSpE = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function heSpStart(g, now) {      // BLUE in the air of his jump (DISMANTLE off): the enemy must be on the floor, in front and near; otherwise TOO FAR / NO TARGET and nothing is spent
  const d = dummy, gap = d ? d.x - wx : 1e9;
  if (!d || d.ko >= 0 || d.cap || (d.airH || 0) > 2 || now < (d.down || 0) || gap < -4 || gap > HE_SP.reach) { say(d && gap > HE_SP.reach ? 'TOO FAR' : 'NO TARGET', wx, '#9a9aa8', 8, now); return; }
  if (!ceSpend(HE_SP.cost * 100 / cuS.em, now, 'h_spin')) return;
  const J = g.hj, u = (now - cuJumpAt - J.po) / J.fl, L0 = Math.max(0, Math.round((cuJumpC ? J.cjh : J.jh) * 4 * u * (1 - u)));
  heSp = { d: null, ph: 'carry', t0: now, L0, h: L0, gAt: 0, sAt: 0, fAt: 0, hF: 0, rel: false, hk: false, h0: undefined };
  cuJumpAt = -1; cuHjTd = cuHjLC = cuLC = cuJumpC = false;      // (the jump is over: the move has his height from here, see heSpLift)
  cuAtkK = 17; cuAtkAt = now; cuFired = []; cuRes = []; cuLunged = 0; cuMs = 1000 / g.set[17].v; cuCmb = cuSn = cuCp = 0; cuCmbBy = now + 1e9; snd('swing', 3);
}
function heSpLift(now) {      // his height: down to the grab, up with the enemy once it has landed, down again after the throw or the kick
  const S = heSp;
  if (S.fAt) return Math.round(S.hF * (1 - heSpE((now - S.fAt) / HE_SP.fall)));
  if (!S.d) return Math.round(S.L0 + (HE_SP.grabH - S.L0) * heSpE((now - S.t0) / ((HE_SP.g - 2) * 1000 / HE_SP.v)));
  return Math.round(HE_SP.grabH + (HE_SP.hov - HE_SP.grabH) * heSpE((now - S.gAt) / HE_SP.rise));
}
function heSpGrab(now) {      // the grab landed (the callback of its 6th picture, only if it hit): the enemy is pulled in to his hands and held, quietly, and cannot block
  const d = dummy, S = heSp; if (!S || !d || d.ko >= 0 || !vs || vs.ph !== 'fight') return;
  S.d = d; S.gAt = now; cuStun(HE_SP.hold, now, true); d.heHeld = now + HE_SP.hold * 1000; d.pull = { from: d.x, to: wx + HE_SP.gap, at: now, ms: 140 }; d.vx = 0; snd('cloth');
}
function heSpRel(now) {      // the throw lets go (the callback of the 14th picture): the last hit, and the enemy flies away over the floor
  const S = heSp; if (!S || !S.d || S.rel || S.hk) return; const d = S.d; S.rel = true; S.fAt = now; S.hF = S.h; heSpSx = 1; if (d.ko >= 0 || d.cap) return;
  cuHit(HE_SP.dm.thr, now, { knock: 0.01, gb: true, rx: 1, sy: (d.airH || 0) + 30 }, undefined, 140); d.pull = null; if (d.ko >= 0) { d.air = null; d.airH = 0; return; }
  hitStop(70); snd('swing', 3);
  d.x = wx + HE_SP.gap; d.vx = HE_SP.tv / (physOn() ? mScale(massOf(d)) : 1); d.air = airMake(now, d.airH || 0, Math.sqrt(2 * AIR_G * HE_SP.tl), AIR_G, 'up'); d.rx = AIR_RX; d.rxAt = now;
  foeSwap(d, () => cuStun(HE_SP.stun, now, true)); d.heHeld = now + HE_SP.stun * 1000; shakeUntil = now + 140; shakeAmp = 2; puff(d.x, 3);
}
function heSpKickHit(now) {      // the kick landed (the callback of its 6th picture, only if it hit): he flies back like the chain's kick does, and falls from where he was held
  const S = heSp; heKick(now); if (!S || !S.d) return; const d = S.d; S.fAt = now; S.hF = S.h; d.pull = null; if (d.ko >= 0 || d.cap) return;
  d.air = airMake(now, d.airH || 0, 0, AIR_G, 'up'); d.rx = AIR_RX; d.rxAt = now; d.heHeld = now + 600;
}
function heSpEnd() {      // the move is over or was cut (a K.O., the round): whoever is still held in the air is let down
  const S = heSp; heSp = null; heSpSx = 1; if (!S || !S.d) return; const d = S.d; d.pull = null;
  if (!S.rel && !S.hk) { if (d.air && d.air.kind === 'hold') { d.air = null; d.airH = 0; } d.heHeld = 0; }
}
function heSpDown(now) { const S = heSp; if (S.fAt) return; S.fAt = now; S.hF = S.h; heSpSx = 1; }      // (start the way down)
function heSpStep(now) {      // every frame of his scene: his height, the enemy's place and the turn by the picture the move is on; a grab or a kick that missed ends it
  const S = heSp; if (!S) return; const k = cuAtkK, d = S.d;
  if (!heMe() || !vs || vs.ph !== 'fight' || (d && (d.ko >= 0 || (d.cap && !S.rel && !S.hk)))) { heSpEnd(); return; }
  if (!S.fAt) {
    if (cuAtkAt < 0 || (k !== 17 && k !== 18)) heSpDown(now);      // (the row ran out)
    else if (!d && cuRes[0] === false) { cuAtkAt = -1; cuCmbBy = now + 700; cuFired = []; heSpDown(now); }      // (the grab missed)
    else if (S.hk && cuRes[0] === false) { cuAtkAt = -1; cuCmbBy = now + 700; cuFired = []; heSpDown(now); if (d) { d.heHeld = 0; d.pull = null; d.air = airMake(now, d.airH || 0, 0, AIR_G, 'up'); } S.hk = false; S.rel = true; }      // (the kick missed)
  }
  S.h = heSpLift(now);
  if (S.fAt && now - S.fAt >= HE_SP.fall) { snd('land', 1); puff(wx, 4); heSpEnd(); return; }
  if (!d || S.rel || S.hk || S.fAt || cuAtkAt < 0) return;
  const J = HE_ARMJ.rows.th, u = (now - cuAtkAt) / cuMs, i = Math.min(J.length - 1, Math.max(HE_TH.lift, Math.min(Math.floor(u), HE_SP.fr))), f = J[i], lh = HE_ARMJ.lh; let sh = 0; for (const a of [1, 3]) { const r = f.an[a] * Math.PI / 180; sh += 97 - f.sh[a][1] - lh[a] * Math.cos(r); }
  const hh = sh / 2; if (S.h0 === undefined) S.h0 = hh;
  const up = Math.max(0, S.h - HE_SP.grabH) + Math.max(0, hh - S.h0); d.air = { at: now, h0: up, v0: 0, g: 0, kind: 'hold', T: 1e9 }; d.airH = up;      // (the enemy rides his hands up: the way he rises plus the way the hands rise on the pictures)
  if (S.ph === 'carry' && u >= HE_SP.fr) { S.ph = 'spin'; S.sAt = now; }
  if (S.ph === 'spin') {
    const e = (now - S.sAt) / HE_SP.ms;
    if (e >= 1) { S.ph = 'swing'; heSpSx = 1; d.pull = null; d.x = wx + HE_SP.gap; }
    else { cuAtkAt = now - HE_SP.fr * cuMs; const c = Math.cos(Math.PI * 2 * heSpE(e)); d.pull = null; d.x = wx + HE_SP.gap * c; heSpSx = Math.abs(c) < 0.4 ? (c < 0 ? -0.4 : 0.4) : c; }      // (the pictures wait on the 10th while the two of them turn: the enemy goes round him, he turns about his middle: the picture is squeezed to the turn's width, and reversed on the far half)
  } else if (S.ph === 'swing') { d.pull = null; d.x = wx + HE_SP.gap; }
}
function heSpKey(g, now, dsh) {      // DASH while he holds the enemy: the throw becomes a KICK
  const S = heSp; if (!dsh || !S || !S.d || S.rel || S.hk || S.fAt) return; const d = S.d;
  S.hk = true; S.ph = 'kick'; heSpSx = 1; d.pull = null; d.x = wx + HE_SP.gap; d.vx = 0; d.air = { at: now, h0: S.h, v0: 0, g: 0, kind: 'hold', T: 1e9 }; d.airH = S.h; d.heHeld = now + 1500;
  cuAtkK = 18; cuAtkAt = now; cuFired = []; cuRes = []; cuLunged = 0; cuMs = 1000 / g.set[18].v; cuCmb = cuSn = cuCp = 0; cuCmbBy = now + 1e9; snd('swing', 3);
}
