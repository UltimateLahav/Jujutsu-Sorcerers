// ================================================================ v1.316 THE DUEL TALK (this file is spliced into index.html right after the VS splash code, next to vsxGo; the strips of pictures, tools/duel_gojo.png and tools/duel_sukuna.png (drawn by tools/duel_art.py), go in as data URIs)
// The user: "Make Gojo appear first and then Sukuna, add under Gojo a caption saying "You're the challenger here" and then we cut to Sukuna saying "You're just a fish on a cutting board", make their mouths move" and "add this interaction to the game when I choose Gojo against Sukuna or Sukuna against Gojo".
// After the VS splash of a BATTLE between exactly these two (either side), a full-screen talk plays before ROUND 1: Gojo, a hard cut, Sukuna. A tap (or Enter, Space, Escape) skips it. REMATCH and NEXT do not play it (they call startMatch themselves).
// v1.317 every typed letter makes a soft blip (snd('dtype', undefined, who): Gojo higher, Sukuna lower; none for a space).
// Each strip is 24 hair-sway pictures wide (a loop of 0.8 s at 30 pictures a second) and 3 mouth states tall (0 shut, 1 half open, 2 wide open), every picture 64 x 64.
const DUEL = { on: false, W: 256, H: 176, PIC: 128, LOOP: 24, FPS: 30, LEAD: 8, PER: 2, HOLD: 34, FADE: 250 };      // (the canvas is 256 x 176: the picture 128 high with the bust drawn 2 x in the middle, then a 48 high bar for the caption; LEAD frames of silence, one typed letter every PER frames, HOLD frames with the finished line on screen)
const DUEL_LINES = [{ img: 0, text: "You're the challenger here", col: '#2fc3e6' }, { img: 1, text: "You're just a fish on a cutting board", col: '#c4121c' }];
const DUEL_IM = ['__DUELG__', '__DUELS__'].map(src => { const im = new Image(); im.src = src; return im; });
const DUEL_LEN = DUEL_LINES.map(l => DUEL.LEAD + DUEL.PER * l.text.length + DUEL.HOLD), DUEL_FRAMES = DUEL_LEN.reduce((a, b) => a + b, 0), DUEL_MS = Math.round(DUEL_FRAMES * 1000 / DUEL.FPS);
const duelPair = () => (vsPick.me === 'gojo' && vsPick.foe === 'cu3') || (vsPick.me === 'cu3' && vsPick.foe === 'gojo');      // (cu3 is Sukuna)
const duelWrap = (text, width) => { const out = []; let cur = ''; for (const w of text.split(' ')) { if (cur && cur.length + 1 + w.length > width) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } out.push(cur); return out; };
function duelMouth(text, f) {      // the mouth follows the typed letters: a vowel opens wide, another letter half, a space or an apostrophe shuts it; the second frame of every letter closes one step, so it flaps
  const k = f - DUEL.LEAD; if (k < 0) return 0;
  const i = Math.floor(k / DUEL.PER), ph = k % DUEL.PER;
  if (i >= text.length) return k - DUEL.PER * text.length < 2 ? 1 : 0;      // (the line is finished: shut again after a moment)
  const c = text[i].toLowerCase(), base = 'aeiouy'.indexOf(c) >= 0 ? 2 : (c === ' ' || c === "'" ? 0 : 1);
  return ph === 0 ? base : Math.max(0, base - 1);
}
const DUEL_DEB = (() => {      // the drifting dark chips of the GIF: 19 behind the fighter, 3 in front (a small seeded random, so every talk looks the same)
  let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)], cols = ['#2b2429', '#41383e', '#221b22', '#524850'], WX = DUEL.W + 24, WY = DUEL.PIC + 24, out = [];
  for (let i = 0; i < 22; i++) {
    const front = i >= 19, k = front ? pick([2, 3]) : pick([1, 1, 2]);
    out.push({ front, x: rnd() * WX, y: rnd() * WY, vx: k * WX / 210, vy: pick([0, 0, 1]) * WY / 210 * (front ? 1 : 0.5), size: (front ? 1.4 + rnd() : 1.6 + rnd() * 2.8) * 2, rot: rnd() * 6.28, rv: pick([-1, 0, 1, 1]) * 2 * Math.PI / 210, sh: Array.from({ length: 6 }, () => 0.55 + rnd() * 0.45), col: pick(cols) });
  }
  return out;
})();
function duelDebris(g, t, front) {
  const WX = DUEL.W + 24, WY = DUEL.PIC + 24;
  for (const p of DUEL_DEB) {
    if (p.front !== front) continue;
    const cx = (p.x + p.vx * t) % WX - 12, cy = (p.y + p.vy * t) % WY - 12, a = p.rot + p.rv * t; g.fillStyle = p.col; g.beginPath();
    p.sh.forEach((r, i) => { const px = cx + p.size * r * Math.cos(a + i * 1.047), py = cy + p.size * r * Math.sin(a + i * 1.047); if (i) g.lineTo(px, py); else g.moveTo(px, py); });
    g.closePath(); g.fill();
  }
}
function duelState(t) {      // t = pictures (30 a second) since the talk began: which line it is (shot), the picture number inside it (f) and how many letters are typed so far
  let shot = 0, local = t; for (let s = 0; s < DUEL_LINES.length; s++) { if (local < DUEL_LEN[s] || s === DUEL_LINES.length - 1) { shot = s; break; } local -= DUEL_LEN[s]; }
  const f = Math.floor(local); return { shot, f, typed: f < DUEL.LEAD ? 0 : Math.min(DUEL_LINES[shot].text.length, Math.floor((f - DUEL.LEAD) / DUEL.PER) + 1) };
}
function duelDraw(g, t, ms) {      // t = pictures (30 a second) since the talk began, ms = real milliseconds since it began
  const { shot, f, typed } = duelState(t), L = DUEL_LINES[shot], mo = duelMouth(L.text, f), col = Math.floor(t) % DUEL.LOOP;
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#e9e4da'; g.fillRect(0, 0, DUEL.W, DUEL.PIC); g.fillStyle = '#f1ece2'; g.beginPath(); g.arc(DUEL.W / 2 - 1, 56, 48, 0, 6.2832); g.fill();      // (the pale stage with a lighter spot behind him)
  duelDebris(g, t, false); g.drawImage(DUEL_IM[L.img], col * 64, mo * 64, 64, 64, (DUEL.W - DUEL.PIC) / 2, 0, DUEL.PIC, DUEL.PIC); duelDebris(g, t, true);
  g.fillStyle = '#0e0a1a'; g.fillRect(0, DUEL.PIC, DUEL.W, DUEL.H - DUEL.PIC); g.fillStyle = L.col; g.fillRect(0, DUEL.PIC, DUEL.W, 3);      // (the caption bar with a line of his colour: Gojo cyan, Sukuna red)
  g.font = '8px "Press Start 2P"'; g.textBaseline = 'top'; g.textAlign = 'left';
  const lines = duelWrap(L.text, 20), bw = Math.max(...lines.map(s => s.length)) * 8, x0 = (DUEL.W - bw) >> 1, y0 = DUEL.PIC + 3 + ((DUEL.H - DUEL.PIC - 3 - (lines.length * 8 + (lines.length - 1) * 6)) >> 1);
  let used = 0;
  lines.forEach((ln, i) => {      // (typed out letter by letter; the block is centred on its full width, so nothing shifts while it types)
    const vis = ln.slice(0, Math.max(0, Math.min(ln.length, typed - used))); used += ln.length + 1; if (!vis) return;
    g.fillStyle = '#120e22'; g.fillText(vis, x0 + 1, y0 + i * 14 + 1); g.fillStyle = '#ffffff'; g.fillText(vis, x0, y0 + i * 14);
  });
  const fade = Math.max(1 - ms / DUEL.FADE, (ms - (DUEL_MS - DUEL.FADE)) / DUEL.FADE);      // (fades in from black, and out to black at the end)
  if (fade > 0) { g.fillStyle = 'rgba(0,0,0,' + Math.min(1, fade) + ')'; g.fillRect(0, 0, DUEL.W, DUEL.H); }
}
function duelPlay(done) {      // plays the talk full screen, then calls done() once (at the end, or when it is skipped)
  if (DUEL.on) return;
  if (!DUEL_IM.every(im => im.complete && im.naturalWidth)) { done(); return; }      // (the pictures are not decoded yet: no talk, the fight just starts)
  DUEL.on = true;
  const el = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), t0 = performance.now(); let raf = 0, over = false;
  el.id = 'duel'; el.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;touch-action:manipulation;user-select:none;-webkit-user-select:none';
  cv.width = DUEL.W; cv.height = DUEL.H; cv.style.cssText = 'image-rendering:crisp-edges;image-rendering:pixelated'; el.appendChild(cv); document.body.appendChild(el);
  const fit = () => { const s = Math.min(innerWidth / DUEL.W, innerHeight / DUEL.H); cv.style.width = Math.floor(DUEL.W * s) + 'px'; cv.style.height = Math.floor(DUEL.H * s) + 'px'; };
  const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); skip(); } };
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('keydown', key, true); el.remove(); DUEL.on = false; done(); };
  const skip = () => { if (performance.now() - t0 > 400) end(); };      // (a tap in the first 0.4 s is ignored: it is the tap that left the VS splash)
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); skip(); });
  addEventListener('resize', fit); addEventListener('keydown', key, true); fit();
  let lastShot = 0, lastTyped = 0;      // (v1.317 the typing sound: a blip when a new letter appears, none for a space; Gojo's voice is the higher one)
  const tick = () => { if (over) return; const ms = performance.now() - t0; if (ms >= DUEL_MS) { end(); return; } const t = ms * DUEL.FPS / 1000, st = duelState(t); if (st.shot !== lastShot) { lastShot = st.shot; lastTyped = 0; } if (st.typed > lastTyped) { lastTyped = st.typed; if (DUEL_LINES[st.shot].text[st.typed - 1] !== ' ') snd('dtype', undefined, st.shot); } duelDraw(g, t, ms); raf = requestAnimationFrame(tick); };
  tick();
}
