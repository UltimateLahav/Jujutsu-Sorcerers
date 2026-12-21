// ================================================================ v1.321 RYU'S OTHER MOVES AS THE ENEMY (this file is spliced into the page right after Flash's other moves; cuenSpecialTry, cuenSpecialAct, cuenActLook and cuenWorld of the shared enemy brain call it)
// The user: "Add everything that the enemies are missing that the user can do". The enemy Ryu had his M1 chain (hooks, hard punch, front kick, leg kick, kick up), the POWER PUNCH, the 5-HIT COMBO, the DASH KICK, the hair BLAST and JUST THIS ONCE. Here is the rest of what you can do when you play him:
//   DOWNSLAM (data: the blow k 5 of CU_GAME[4], played by the engine like the others: 8 and a hard fall), DIVE PUNCH (data too: he leaps over you and punches you down for 26, a 1.4 s stun) and the GRANITE BLAST mode (grade 3 and up, now and then, 9 - 12 s each, as when you play him: his attacks are blasts out of his hair): BLAST 1 and 2 (9, 11), the LOW BLAST at a crouching you (9), the AIR BLAST at a jumping you (10), the GRANITE BLAST (20 and a stun), the DOUBLE BLAST (12 + 13) and, from grade 4, the TRIPLE BLAST (10 + 10 + 16: a launch, and the last one throws you up).
// The beams are the player's own (RY_GBS: the picture each leaves on, its thickness and size, RY_GB: where the tip of his hair is in every picture); they leave the front tip of the hair on that picture and what is in the way is hit at once: a guard stops them, a crouch passes under the ones that fly straight, a jump over. The enemy faces left: the beams run to the left and the tip of the hair is mirrored the same way as his picture (drawDummy turns it over).
let ryenOk = false;
function ryenReg() {      // the numbers of the beams (cuenNum: damage, knock-back on you, { nb, heavy }); a number in KICKS.cu4 hits a crouching you
  if (ryenOk) return true; if (!RY_GBS || !CU_GAME[4] || !CU_GAME[4].atk) return false; ryenOk = true;
  for (const k in RY_GBS) RY_GBS[k].forEach((sp, i) => { const key = 'rg' + k + '_' + i; CUEN_X[key] = cuenK++; cuenNum(CUEN_X[key], sp.dmg, (sp.kn || 6) * 6, { heavy: !!(sp.launch || sp.up || sp.big) }); if (sp.low) KICKS.cu4.push(CUEN_X[key]); });
  return true;
}
function ryenTry(now, gap, ag, G, g) {      // which of his other moves starts now (true when one did)
  const d = dummy, S = d.sp = d.sp || {}, gi = vs.gi, ok = (k, c0) => now >= (S[k] === undefined ? d.born + (c0 || 0) : S[k]);
  if (d.rgbMode === undefined) { d.rgbMode = false; d.rgbAt = d.born + 7000 + Math.random() * 4000; d.rgbUntil = 0; }
  if (d.rgbMode && now >= d.rgbUntil) { d.rgbMode = false; d.rgbAt = now + 6000 + Math.random() * 4000; snd('ceoff'); }
  else if (!d.rgbMode && gi >= 3 && now >= d.rgbAt && Math.random() < 0.6) { d.rgbMode = true; d.rgbUntil = now + 9000 + Math.random() * 3000; snd('ceon'); flash(now, 140, 0.25); puff(d.x, 4); say('GRANITE!', d.x, '#17e3ff', 8, now); }
  const c = [];      // (the moves that can start now: [wait key, wait ms, type, blow])
  if (d.rgbMode) {
    const low = stance === 'crouch' || stance === 'down', air = (gojoLift || 0) > 6;
    if (ag >= 50 && ag <= 330) { if (air) { if (ok('b15')) c.push(['b15', 1400, 'rgb', 15]); } else if (low) { if (ok('b14')) c.push(['b14', 1400, 'rgb', 14]); } else { if (ok('b12')) c.push(['b12', 1200, 'rgb', 12]); if (ok('b13')) c.push(['b13', 1300, 'rgb', 13]); } }
    if (ag >= 60 && ag <= 330 && ok('b16', 1500)) c.push(['b16', 3500, 'rgb', 16]);
    if (ag >= 60 && ag <= 330 && ok('b17', 2500)) c.push(['b17', 5000, 'rgb', 17]);
    if (gi >= 4 && ag >= 60 && ag <= 330 && ok('b18', 4000)) c.push(['b18', 8000, 'rgb', 18]);
  } else {
    if (gi >= 1 && ag <= 44 && ok('dsl', 2500)) c.push(['dsl', 6000, 'cu', 5]);
    if (gi >= 1 && ag >= 60 && ag <= 170 && ok('dive', 3000)) c.push(['dive', 7000, 'cu', 9]);
  }
  if (!c.length || Math.random() > (d.rgbMode ? 0.8 : 0.35)) return false;
  const [k, cd, type, blow] = c[(Math.random() * c.length) | 0]; S[k] = now + cd;
  if (type === 'cu' && blow === 9) { const st = g.set[9], A = [0, 3, 7, 24, 30, 34, 34, 34, 31, 18, 8, 2, 0, 0, 0]; st.m = Math.max(0, Math.min(150, ag - 14)); g.al[9] = A; }      // (the dive: how far to fly is the way to just short of you; his height goes up over you and down to the floor)
  if (type === 'rgb' && blow === 18) g.al[18] = [0, 3, 20, 24, 26, 26, 25, 24, 23, 22, 21, 16, 12, 4, 0];      // (the triple blast: he hangs a little in the air for the three beams)
  cuenStart(blow, now, type); return true;
}
function ryenAct(now, dt, gap, ag, toward, G, g, a, t) {      // a beam move: the pictures of the blow at the speed of the blow, each beam leaves on its picture
  const d = dummy; if (a.init === undefined) { a.init = 1; a.side = d.x - wx >= 0 ? 1 : -1; a.ms = 1000 / (g.set[a.k].v * G.spd); snd('concgather'); }
  if (vs.ph !== 'fight') { cuenEnd(now); return; }
  const n = g.atk[a.k].length, fi = Math.min(n, Math.floor(t / a.ms) + 1), specs = RY_GBS[a.k]; a.fired = a.fired || [];
  specs.forEach((sp, i) => { if (!a.fired[i] && fi >= sp.f) { a.fired[i] = 1; ryenBeam(now, a, sp, i, g); } });
  if (t >= n * a.ms) cuenEnd(now);
}
function ryenBeam(now, a, sp, i, g) {      // one beam leaves the hair: it is hit at once, and kept to be drawn (d.rb)
  const d = dummy, row = RY_MV[a.k].r, T = RY_GB[row] && RY_GB[row][sp.f - 1]; if (!T) return;
  const dir = wx - d.x >= 0 ? 1 : -1, lift = (g.al && g.al[a.k] ? g.al[a.k][Math.min(14, sp.f - 1)] : 0) || 0, ox = d.x + dir * (T[0] - 32), oh = 61 + lift - T[1];
  let ang = sp.ang || 0; if (sp.aim) ang = Math.max(sp.aim[0], Math.min(sp.aim[1], Math.atan2(oh - (30 + (gojoLift || 0)), Math.max(14, Math.abs(wx - ox))) * 180 / Math.PI));
  const b = { born: now, dur: sp.dur || 380, th: sp.th, gray: sp.gray || 0, ang, ox, oh, dir, big: !!sp.big, hit: false };
  const dx = Math.abs(wx - ox), front = (wx - ox) * dir > -4, hb = oh - dx * Math.tan(ang * Math.PI / 180), cr = stance === 'crouch' || stance === 'down', ph = cr ? 14 : 30 + (gojoLift || 0), hh = cr ? 14 : 30;
  if (front && dx <= 330 && (Math.abs(hb - ph) <= hh + sp.th / 2 + 2 || sp.low && cr)) {
    if (gbenHit('rg' + a.k + '_' + i, now, { launch: sp.launch || (sp.up ? 18 : 0), stun: sp.st || 0 })) { b.hit = true; b.ix = wx; b.ih = hb; hitStop(sp.hs || 0); shakeAmp = Math.max(shakeAmp, sp.sh || 2); shakeUntil = Math.max(shakeUntil, now + 170); spark(wx, gy - Math.round(hb), sp.big ? 16 : 9, ['#ffffff', '#9ff3ff', '#17e3ff'], !!sp.big, -dir); }
  }
  snd('redfire'); if (sp.big) { snd('concboom'); flash(now, 120, 0.3); }
  (d.rb = d.rb || []).push(b);
}
function ryenLook(a, t, g, now) {      // the picture (and the height) of the beam move by the time
  const n = g.atk[a.k].length, ms = a.ms || 1000 / (g.set[a.k].v * GRADES[vs.gi].spd), fi = Math.min(n - 1, Math.floor(t / ms)), al = g.al && g.al[a.k];
  return { src: g.atk[a.k][fi], lift: a.k === 18 && al ? al[Math.min(al.length - 1, fi)] : 0 };
}
function ryenWorld(now, dt, d, g, cx) {      // after he is drawn: the beams, turned over (the enemy faces left); the glow of the mode on his hair
  if (d.rb) {
    d.rb = d.rb.filter(b => now - b.born < b.dur);
    for (const b of d.rb) {
      const u = (now - b.born) / b.dur, tf = u < 0.1 ? 0.35 + 0.65 * (u / 0.1) : u < 0.5 ? 1 : Math.max(0, 1 - Math.pow((u - 0.5) / 0.5, 1.4)), fl = (Math.floor(now / 35) % 3) - 1, th = Math.max(1, Math.round(b.th * tf + (u < 0.5 ? fl * 0.5 : 0)));
      const sx = Math.round(cx + b.ox - wx), sy = Math.round(gy - b.oh), co = ryCol(b.gray), sl = Math.tan(b.ang * Math.PI / 180), n = VW + 8, dir = b.dir;
      ctx.globalAlpha = u > 0.75 ? Math.max(0, (1 - u) / 0.25) : 1;
      for (const [tt, c] of [[th + 2, co.o], [th, co.m], [Math.max(1, Math.round(th * 0.45)), co.c]]) {      // (three layers: the outline, the beam, the white middle; the columns that share a row are drawn in one piece)
        ctx.fillStyle = c; let ry = null, r0 = 0;
        for (let i = 0; i <= n; i++) { const yy = i === n ? null : Math.round(sy + i * sl - tt / 2); if (yy !== ry) { if (ry !== null) { const L = i - r0; ctx.fillRect(dir > 0 ? sx + r0 : sx - r0 - L + 1, ry, L, tt); } ry = yy; r0 = i; } }
      }
      if (u < 0.28) { const R = Math.round((b.big ? 7 : 5) * (1 - u / 0.28)) + 1; ctx.fillStyle = co.m; for (let dy = -R; dy <= R; dy++) { const w = Math.round(Math.sqrt(R * R - dy * dy)); ctx.fillRect(sx - w, sy + dy, 2 * w + 1, 1); } ctx.fillStyle = co.c; const r2 = Math.max(1, R - 2); for (let dy = -r2; dy <= r2; dy++) { const w = Math.round(Math.sqrt(r2 * r2 - dy * dy)); ctx.fillRect(sx - w, sy + dy, 2 * w + 1, 1); } }
      if (b.hit && u < 0.4) { const ix = Math.round(cx + b.ix - wx), iy = Math.round(gy - b.ih), R = Math.round((b.big ? 9 : 6) * Math.min(1, u / 0.12) * (1 - u / 0.4)) + 1; ctx.strokeStyle = co.m; ctx.lineWidth = 1; ctx.strokeRect(ix - R + 0.5, iy - R + 0.5, 2 * R, 2 * R); ctx.fillStyle = co.c; ctx.fillRect(ix - 1, iy - 1, 3, 3); }
      ctx.globalAlpha = 1;
    }
  }
  if (d.rgbMode && vs.ph === 'fight' && d.ko < 0 && Math.random() < 0.35) { const sx = cx + Math.round(d.x - wx), face = wx - d.x >= 0 ? 1 : -1; ctx.fillStyle = Math.random() < 0.4 ? '#ffffff' : '#17e3ff'; ctx.fillRect(sx + face * 6 + Math.round(Math.random() * 6 - 3), gy - 62 - Math.round(Math.random() * 8), 1, 1); }      // (the sparks of the mode over his hair)
}
