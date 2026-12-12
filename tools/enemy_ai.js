// ---------------------------------------------------------------- v1.278 THE RANDOM ENEMY (the 7th and hardest grade, GRADES[6]). He READS how you play and changes PERSONALITY (spliced in front of updateFighterVs by build78.py).
// Every personality is a small change of the grade's numbers (the copy ar.G is handed to every brain: the Gojo / Yuji / Verity / Cat brain, Freddy's and the custom fighters' in place of GRADES[vs.gi]) plus a few rules in aiLayer.
// READ: aggressive points = your swings, orbs and the ground you walk towards him; passive points = the ground you give up, and every second of your guard. Both fade with a 5 s memory. Not enough points, or no clear winner = no good read.
// DEFENSIVE (you are aggressive): backs away, baits, guard up a lot. AGGRESSIVE (you are passive): charges, no rest, never waits for your swing. TACTICAL: careful, punishes, hands over as soon as the read is clear.
// PATIENT (you are aggressive): stays close, does not back away, blocks your swing and answers with one counter. HUNTER (you are under 25% health): ranged moves whenever one is ready, close blows only when none is; no ranged moves = charges.
// GAMBLER (he is under 25% health): all in, his ULTIMATE as soon as it is ready, more damage, almost no guard. No good read = they follow each other: DEFENSIVE, AGGRESSIVE, TACTICAL, PATIENT.
const AI_GI = 6, AI_DMG = 1.7, AI_LOW = 0.25, AI_MIN = 3000, AI_CYCLE = 4500, AI_CYC = ['defensive', 'aggressive', 'tactical', 'patient'];
const AI_P = {      // n: the word that pops up when he changes, c: its colour, m: the numbers that change (rush = he does not wait for your swing to end and does not stop chaining when you swing)
  defensive: { n: 'DEFENSIVE', c: '#7fc8ff', m: { aggr: 0.3, blk: 0.94, dodge: 0.35, combo: 2, smart: 3, react: 80 } },
  aggressive: { n: 'AGGRESSIVE', c: '#ff6a5a', m: { aggr: 3, blk: 0.12, dodge: 0.1, combo: 5, smart: 2, react: 140, rush: 1 } },
  tactical: { n: 'TACTICAL', c: '#ffe27a', m: { aggr: 0.8, blk: 0.88, dodge: 0.6, combo: 3, smart: 3, react: 70 } },
  patient: { n: 'PATIENT', c: '#9affb0', m: { aggr: 0.1, blk: 0.95, dodge: 0.2, combo: 1, smart: 2, react: 80 } },
  hunter: { n: 'HUNTER', c: '#c58aff', m: { aggr: 3, blk: 0.5, dodge: 0.4, combo: 4, smart: 2, react: 90, rush: 1 } },
  gambler: { n: 'GAMBLER', c: '#ff3a3a', m: { aggr: 3, blk: 0.08, dodge: 0.05, combo: 5, smart: 2, react: 160, rush: 1 } } };
const AI_AGG = ['aggressive', 'hunter', 'gambler'], AI_PIN = 2200, AI_PIN_CD = 7500, AI_PIN_NEAR = 46;      // the AGGRESSIVE category (it may BULLY you: pin you against a wall of the map and hit you without a pause, at most 2.2 s, then 7.5 s before the next pin)
function aiWallDist(gap, now) {      // how far the wall is BEHIND you (on the side away from him), Infinity when there is none within 90 px: only the maps with borders have one (the SKYSCRAPER's rooms and glass, the roof); the street goes on for ever
  const back = gap > 0 ? -1 : 1;
  if (twOn() && vs.tw) { const T = vs.tw, F = T.cab ? T.cabF : twFloorData(T.fMe); if (!F) return Infinity; const r = twRoomClamp(F, wx + back * 90, wx, 0, 'me', now); return Math.abs(r.x - (wx + back * 90)) > 0.01 ? Math.abs(r.x - wx) : Infinity; }
  if (rof && rof.ph === 'roof' && rofFight()) { const w = back < 0 ? wx - 16 : ROF.RW - 4 - wx; return w < 90 ? Math.max(0, w) : Infinity; }
  return Infinity;
}
const AI_HU = { 3: ['aircut', 'arrow'], 4: ['blast', 'beam'], 5: ['uni', 'laser', 'blast'] };      // the ranged moves of the custom fighters (3 Sukuna, 4 Ryu, 5 Iron Man): Hunter uses only these
const AI_FAR = { aircut: 30, arrow: 80, blast: 90, beam: 0, uni: 0, laser: 100 };      // the nearest you may stand for each (Iron Man's BLAST works from 70 px)
const aiPm = () => vs && vs.gi === AI_GI && vs.ar ? vs.ar.p : '';
const aiN = () => cuFoeOn() ? +vs.foe.slice(2) : 0;
function aiReadyAt(n, k) { const d = dummy, s = d.sp && d.sp[k]; return s !== undefined ? s : d.born + (k === 'beam' || k === 'uni' ? 15000 : n === 5 ? 3000 : 0); }      // when a move may start (the same waits as cuenSpecialTry and cuirTry)
function aiWait(n, now) {      // the ranged move that will be ready first: { t: ms to wait (0 or less = ready now), min: the nearest distance it works from }; null when the foe has none
  const L = AI_HU[n]; if (!L) return null; let b = null;
  for (const k of L) { const t = aiReadyAt(n, k) - now, m = k === 'blast' && n === 5 ? 70 : AI_FAR[k]; if (!b) b = { t, min: m }; else if (t <= 0 && b.t <= 0) { b.min = Math.min(b.min, m); b.t = Math.min(b.t, t); } else if (t < b.t) b = { t, min: m }; }      // (when several are ready, the nearest one decides how close he may stand)
  return b;
}
function aiHuntIr(now, ag) {      // Hunter against Iron Man: only his two ranged moves (the LASER and the BLAST; the UNIBEAM is tried in cuenSpecialTry)
  const d = dummy, S = d.sp = d.sp || {}, can = k => now >= (S[k] === undefined ? d.born + 3000 : S[k]);
  if (ag >= 100 && ag <= 330 && can('laser')) { S.laser = now + 14000; cuenStart(0, now, 'ilaser'); return true; }
  if (ag >= 70 && ag <= 330 && can('blast')) { S.blast = now + 8000; cuenStart(0, now, 'iblast'); return true; }
  return false;
}
function aiSet(ar, p, now) {      // he becomes `p`: his numbers (GAMBLER hits 25% harder), the time, what he had then, and the word
  const d = dummy, P = AI_P[p]; ar.p = p; ar.at = now; ar.hp0 = d.hp; ar.vp0 = vs.hp; ar.kite = 0; if (ar.pin) ar.pinAt = now + AI_PIN_CD; ar.pin = 0;
  GRADES[AI_GI].dmg = AI_DMG * (p === 'gambler' ? 1.25 : 1); ar.G = Object.assign({}, GRADES[AI_GI], P.m); ar.GB = Object.assign({}, ar.G, { aggr: 3, blk: 0, dodge: 0, combo: 6, react: 300, rush: 1 });      // (GB: the numbers while he bullies you)
}
function aiRand(now, dt) {      // every frame of a RANDOM fight: reads you, picks his personality, returns the grade numbers to use
  const d = dummy, G0 = GRADES[AI_GI];
  if (!vs.ar) { G0.dmg = AI_DMG; vs.ar = { p: '', at: now, ag: 0, ps: 0, px: wx, sa: -1, sc: -1, so: false, hp0: 0, vp0: 0, kite: 0, noKite: 0, cuAt: 0, cuSeen: -1, cuRoll: true, G: null, GB: null, pin: 0, pinAt: 0 }; }
  const ar = vs.ar;
  if (vs.ph !== 'fight' || !d || d.ko >= 0) { ar.px = wx; return ar.G || G0; }
  if (dt > 0.1) dt = 0.1;
  const gap = d.x - wx, ag = Math.abs(gap), fade = Math.exp(-dt / 5), mv = wx - ar.px, tw = gap > 0 ? mv : -mv;      // tw > 0: you walked towards him
  ar.px = wx; ar.ag *= fade; ar.ps *= fade;
  if (keyL || keyR || padL || padR) { if (tw > 0) ar.ag += tw / 28; else if (tw < 0 && ag < 200) ar.ps -= tw / 28; }      // (only the ground you walk yourself: a push from his blow is not a retreat)
  if (blockHeld) ar.ps += dt;
  if (atkAt >= 0 && atkAt !== ar.sa) { ar.sa = atkAt; ar.ag += 1.2; }
  if (cuMe() && cuAtkAt >= 0 && cuAtkAt !== ar.sc) { ar.sc = cuAtkAt; ar.ag += 1.2; }
  const orbs = !!(rdOrb || orb || purple); if (orbs && !ar.so) ar.ag += 1.2; ar.so = orbs;
  const lowE = d.max > 0 && d.hp <= d.max * AI_LOW, lowP = vs.hp <= PHP * AI_LOW, read = ar.ag + ar.ps < 2.5 ? '' : ar.ag > ar.ps * 1.7 ? 'agg' : ar.ps > ar.ag * 1.7 ? 'pas' : '';
  const dw = now - ar.at, lost = ar.hp0 - d.hp > d.max * 0.15 && vs.hp >= ar.vp0 - PHP * 0.03;      // lost: since he changed he has lost 15% of his health and taken less than 1% of yours (what he does is not working)
  let np = ar.p;
  if (lowE) np = 'gambler'; else if (lowP) np = 'hunter';
  else if (!np || np === 'gambler' || np === 'hunter') np = 'tactical';      // the first one of the round, or the one after GAMBLER / HUNTER: he looks first
  else if (dw >= AI_MIN) {
    if (read === 'agg') np = np === 'defensive' || np === 'patient' ? (lost && dw >= 5000 ? (np === 'defensive' ? 'patient' : 'defensive') : np) : 'defensive';
    else if (read === 'pas') np = np === 'aggressive' ? (lost && dw >= 5000 ? 'tactical' : np) : 'aggressive';
    else if (dw >= AI_CYCLE) np = AI_CYC[(AI_CYC.indexOf(np) + 1) % AI_CYC.length];      // no good read: the next personality
  }
  if (np !== ar.p) aiSet(ar, np, now);
  if (ar.pin) { if (now >= ar.pin || blockHeld || jumpAt >= 0 || cuJumpAt >= 0 || dgAt >= 0 || cuDash || ag > 70 || aiWallDist(gap, now) > 70) { ar.pin = 0; ar.pinAt = now + AI_PIN_CD; } }      // BULLY ends: the time is up, or you blocked, jumped or dashed, or he or the wall is no longer close
  else if (AI_AGG.includes(ar.p) && now >= ar.pinAt && ag <= 36 && gojoLift <= 12 && jumpAt < 0 && cuJumpAt < 0 && !d.fa && !d.cact && d.ai !== 'hurt' && aiWallDist(gap, now) <= AI_PIN_NEAR) ar.pin = now + AI_PIN;      // BULLY starts: he is on you, the wall is right behind you
  return ar.pin ? ar.GB : ar.G;
}
function aiLayer(now, dt, gap, ag, toward, G) {      // the rules that numbers cannot do; true = he has used this frame
  const d = dummy, ar = vs.ar; if (!ar || !ar.p || d.fa || d.cact || d.ai === 'attack' || d.ai === 'rest' || d.ai === 'power') return false;
  const guard = ms => { d.ai = 'block'; d.aiAt = now; d.until = now + ms; return true; };
  if (cuMe() && cuAtkAt >= 0 && cuAtkAt !== ar.cuSeen) { ar.cuSeen = cuAtkAt; ar.cuAt = now; ar.cuRoll = false; }      // (a custom fighter's swing is not in atkAt: he reads it here, after his reaction time, and guards)
  if (!ar.cuRoll && cuAtkAt >= 0 && now - ar.cuAt >= G.react * (0.8 + Math.random() * 0.4)) { ar.cuRoll = true; if (ag <= 70 && gap > -4 && Math.random() < G.blk) return guard(520); }
  if (ar.p === 'defensive' && ag < 64 && gap > -4 && Math.random() < dt * 1.4) return guard(450);      // you are close: his guard is up again and again
  if (ar.p === 'hunter' && !ar.pin) {      // kites: a ranged move that is ready needs room; one that is nearly ready is waited for
    const w = aiWait(aiN(), now);
    if (w && now >= ar.noKite) {
      if (w.t <= 0 && ag < w.min) { ar.kite += dt; if (ar.kite > 1.8) { ar.kite = 0; ar.noKite = now + 2200; return false; } d.walkDir = toward; d.x += -toward * FOE_WALK * G.spd * dt; d.ai = 'walk'; return true; }      // (cornered for 1.8 s: he fights for 2.2 s)
      if (w.t > 0 && w.t < 1500 && ag > 36) { d.walkDir = toward; d.ai = 'think'; return true; }
    }
  }
  return false;
}
