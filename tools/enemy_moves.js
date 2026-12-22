// ================================================================ v1.324 EVERY ENEMY JUMPS, CROUCHES AND DASHES (this file is spliced into the page right before Freddy's spin; updateFighterVs, drawDummy and the hit functions call it)
// The user, asked whether the enemies should also jump, crouch and dash like you can: "Yes: jump, crouch and dash too". All the enemies of a fight (Gojo, Yuji, Verity, the Cat, Freddy, Sukuna, Ryu, Iron Man, Flash, Gambit), with their own pictures:
//   CROUCH: under a high swing of yours (your kicks and low blows still reach him, and an arrow or a beam that flies along the floor does too). JUMP: over a low blow, or forward to close the gap (while he is high your low blows miss him). DASH: forward to close the gap, or back out of your reach (the back dash also dodges for its first moment).
// How often: by the grade (Grade 4 rarely, Special Grade often), never while another move of his is going on, and there is a short wait after each one. d.mv = { t, at, dur, ... } is the move going on.
const EMV = { jump: { dur: 640, h: 30 }, crouch: { dur: 420 }, dash: { dur: 260, v: 320 }, bdash: { dur: 240, v: 270 }, p: [0.04, 0.12, 0.2, 0.3, 0.38, 0.46] };
const eMv = (d, t, now) => !!d && !!d.mv && d.mv.t === t && now - d.mv.at < d.mv.dur;
const eCrouching = (d, now) => eMv(d, 'crouch', now) && now - d.mv.at > 60;      // (folded down: your high blows pass over him)
const eJumpLift = (d, now) => { if (!eMv(d, 'jump', now)) return 0; const u = (now - d.mv.at) / d.mv.dur; return u < 0.12 || u > 0.92 ? 0 : Math.round(EMV.jump.h * 4 * ((u - 0.12) / 0.8) * (1 - (u - 0.12) / 0.8)); };
const eHigh = (d, now) => eJumpLift(d, now) > 12;      // (up in the air: your low blows pass under him)
function eMoveStart(d, t, now, dx) { d.mv = { t, at: now, dur: EMV[t].dur, dx: dx || 0 }; d.ai = 'think'; d.aiAt = now; d.held = null; if (t === 'jump') snd('jump'); else if (t === 'dash' || t === 'bdash') { snd('dash', t === 'dash' ? 0 : 1); puff(d.x, 4); } if (t === 'bdash') d.dodgeUntil = now + 130; }
function eMoveEnd(d, now) { if (d.mv && d.mv.t === 'jump') snd('land', 0); d.mv = null; const p = EMV.p[Math.max(0, Math.min(5, vs.gi))]; d.mvNext = now + 700 + Math.random() * 1500 * (1.4 - p); d.ai = 'think'; d.aiAt = now; }
function eMoveFree(d) { return !d.fa && !d.vact && !d.cact && !d.cap && !(d.vform && d.vform !== 'verity') && !d.pull && !d.air && !d.kneel; }
function eMoveBrain(now, dt, gap, ag, toward, G) {      // updateFighterVs, before the fighter's own brain: true while (or when) he jumps, crouches or dashes
  const d = dummy;
  if (vs.story || vs.k5 || vs.tn) return false;      // (the story's fights are scripted: they stay as they were)
  if (d.mv) {
    const m = d.mv, t = now - m.at;
    if (!eMoveFree(d) || now - d.rxAt < RX_DUR[d.rx] || t >= m.dur) { eMoveEnd(d, now); return false; }
    if (m.t === 'dash') { if (ag > 30) d.x += toward * Math.min(EMV.dash.v * dt, ag - 30); }
    else if (m.t === 'bdash') d.x -= toward * EMV.bdash.v * dt;
    else if (m.t === 'jump' && m.dx && ag > 28) d.x += toward * m.dx * dt;
    return true;
  }
  if (d.ai === 'attack' || d.ai === 'block' || d.ai === 'dodge' || !eMoveFree(d) || (dom && !(dom.rev && dom.ph === 'town')) || fd || ult || now < (d.mvNext || 0) || now - d.born < 1200 || gap < -4) return false;
  const gi = Math.max(0, Math.min(5, vs.gi)), p = EMV.p[gi];
  // 1. your swing is coming: once for each one he may duck it, hop it or dash out of it
  const swingAt = atkAt >= 0 ? atkAt : typeof cuAtkAt === 'number' && cuAtkAt >= 0 ? cuAtkAt : -1;
  if (swingAt >= 0 && d.mvSeen !== swingAt && ag <= 64 && now - swingAt >= Math.min(120, (G.react || 200) * 0.4)) {
    d.mvSeen = swingAt; if (Math.random() < p * 0.7) { if (stance === 'crouch' || stance === 'down') eMoveStart(d, 'jump', now); else if (Math.random() < 0.65) eMoveStart(d, 'crouch', now); else eMoveStart(d, 'bdash', now); return true; }
  }
  // 2. moving: dash in from far, jump in from the middle distance, dash back when you have just hit him up close
  if (ag > 100 && Math.random() < p * dt * 1.6) { eMoveStart(d, 'dash', now); return true; }
  if (ag >= 52 && ag <= 110 && Math.random() < p * dt * 0.7) { eMoveStart(d, 'jump', now, 90); return true; }
  if (ag < 34 && now - d.hitAt < 700 && Math.random() < p * dt * 3) { eMoveStart(d, 'bdash', now); return true; }
  return false;
}
function eMoveLook(now) {      // drawDummy: the picture of the move with the pictures of the enemy of this fight ({ src, info, lift }, or null: not one of these)
  const d = dummy, m = d.mv; if (!m || !vs) return null; const t = now - m.at, u = Math.max(0, Math.min(0.999, t / m.dur)), jk = m.t === 'jump', dk = m.t === 'dash' || m.t === 'bdash', lift = eJumpLift(d, now), F = (a, i) => a && a.length ? a[Math.max(0, Math.min(a.length - 1, Math.floor(i)))] : null, inv = src => src && vs.inv && src.width ? invOf(src) : src;
  const out = (src, info) => src && src !== EMPTY ? { src, info, lift } : null;
  if (vs.foe === 'yuji') { const q = erYu(d), ys = q.P, I = q.I, iv = s => s && q.inv ? invOf(s) : s; if (jk) return out(iv(F(ys.jump, u * ys.jump.length)), I.jump); if (dk) { const j = m.t === 'dash' ? 0 : 1; return out(iv(F(ys.dash[j], u * ys.dash[j].length)), I.dash ? I.dash[j] : YU['dash' + j]); } return out(iv(F(ys.cidle, (now / 90) % ys.cidle.length)), I.cidle); }
  if (vs.foe === 'verity') { const name = jk ? 'jump' : dk ? 'run' : 'crouch', fi = jk ? u * 14 : dk ? (now / 40) % 15 : Math.min(14, t / 12); return out(vfr(name, fi, dk, !!vs.inv), { w: 64, h: 64, cx: 32, x0: 0, top: 0 }); }
  if (vs.foe === 'cat') { const name = jk ? 'jump' : m.t === 'dash' ? 'dashf' : m.t === 'bdash' ? 'dashb' : 'flat', I = CAT_CELL[name]; if (!I) return null; const fi = jk || dk ? u * 14 : Math.min(14, t / 16); return out(cfr(name, fi, false, !!vs.inv), { w: I[0], h: I[1], cx: I[2], x0: 0, top: I[3] }); }
  if (vs.foe === 'freddy') { const src = jk ? fredJ(Math.floor(u * 39)) : dk ? fredD(Math.floor(u * 15) % 15) : fredC(0, Math.min(14, Math.floor(t / 10))); return out(inv(src), FRED_INFO); }
  if (cuFoeOn()) { const g = cuFoeG(); if (!g) return null; const src = jk ? F(g.jump, u * g.jump.length) : dk ? F(m.t === 'dash' ? (g.df && g.df.length ? g.df : g.walk) : (g.db && g.db.length ? g.db : g.walk), u * 8) : F(g.ci && g.ci.length ? g.ci : g.cr, (now / 90) % ((g.ci && g.ci.length) || 1)); return out(inv(src), CUEN_INFO); }
  const P = jk ? jumpF : dk ? jumpF : crF.idle, I = jk || dk ? D.jump : D.cidle, i = jk ? u * P.length : dk ? (m.t === 'dash' ? 2 : 11) : (now / 90) % P.length; let src = F(P, i); if (!src) return null; if (!vs || vs.inv) src = invOf(src); return out(src, I);
}
