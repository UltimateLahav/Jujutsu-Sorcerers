// ================================================================ v1.169 THE SCAN (SETTINGS > ERRORS > SCAN THE GAME)
// The game plays itself for about a minute, with the sound off, on a clock of its own (every frame is 50 ms on that clock, so it runs much faster than real life), and looks for: errors thrown by the code, numbers that are not
// numbers, effect lists that only grow, cutscenes that do not start or never end, screens whose text does not fit, and mistakes in the game's own tables (skills, settings, update log, element ids, sound names).
// DATA = the tables, MENUS = every screen, FIGHTERS = all 7 played at random (free play and versus), MOVES = every button x direction of every fighter, CUTSCENES = every FATALITY and DOMAIN, STORY = every chapter shot by shot (the SKIP button).
// Your saves are copied first (storage key jsscanbak) and put back when it is over, whatever happens (the top of the page also does it, if the scan was cut short); the page reloads at the end. The result is kept in jsscanres.
// How it takes the game over: tick() (tools/template.html) ignores the real animation frames while SCAN_ON is set, the scan calls tick() itself with its own time, performance.now() is its clock, and requestAnimationFrame does nothing.
const SC = { expect: null, peak: {}, budget: 62000, cancel: false, t: 0, frames: 0, res: [], seen: new Map(), ok: 0, sec: '', say: '', cap: 0, hard: 0, part: false, yAt: 0, t0: 0, secT0: 0, done: 0, plan: 1, got: {}, of: {} };
const scReal = performance.now.bind(performance), SC_STEP = 50, SC_MINUTE = 62000;      // (SC_MINUTE: how long a scan takes, the last part of it fills what is left)
const scYield = () => new Promise(r => setTimeout(r, 0));
const SC_WHO = ['gojo', 'yuji', 'verity', 'cat', 'freddy', 'cu3', 'cu4'], SC_NAME = { gojo: 'GOJO', yuji: 'YUJI', verity: 'VERITY', cat: 'CAT', freddy: 'FREDDY', cu3: 'SUKUNA', cu4: 'RYU', cu5: 'IRON MAN' };

// ---------------------------------------------------------------- the findings
function scNote(st, name, detail) {      // st = 'fail' (an error) or 'warn' (a note); the same finding again is counted, not listed
  const key = SC.sec + '|' + name + '|' + String(detail || '').slice(0, 80), o = SC.seen.get(key); if (o) { o.c++; return; }
  const r = { st, sec: SC.sec, n: String(name).slice(0, 120), d: String(detail || '').slice(0, 240), c: 1 }; SC.seen.set(key, r); if (SC.res.length < 80) SC.res.push(r);
}
const scPass = (n = 1) => { SC.ok += n; };
const scCov = (k, got, of) => { SC.got[k] = (SC.got[k] || 0) + got; SC.of[k] = (SC.of[k] || 0) + of; };      // what was covered: k = got of of
const scT = (cond, name, detail) => { if (cond) scPass(); else scNote('fail', name, detail); };
function scErr(e, what) {      // an exception: what it said and where the page threw it (line:column)
  const st = String(e && e.stack || ''), m = /\.html:(\d+):(\d+)/.exec(st);
  scNote('fail', (what ? what + ': ' : '') + String(e && e.message || e).slice(0, 100), m ? 'LINE ' + m[1] + ':' + m[2] : '');
}

// ---------------------------------------------------------------- the clock, the frames, the keys
function scTick(ms) {
  SC.t += ms || SC_STEP; if (paused) setPause(false);
  SCAN_STEP = true; try { tick(SC.t); } catch (e) { if (SC.expect === null) scErr(e, 'FRAME'); else SC.expect++; } SCAN_STEP = false; SC.frames++;      // (SC.expect: a number while a check makes frames throw on purpose, they are counted and not listed)
}
async function scFrames(n, per, ms) {      // n frames of the game; per(i) runs before each frame; false = the scan must stop (cancelled, or the time of this part is up)
  for (let i = 0; i < n; i++) {
    const now = scReal(); if (SC.cancel || now > SC.hard) return false; if (now > SC.cap) { SC.part = true; return false; }
    if (per) { try { per(i); } catch (e) { scErr(e, SC.say); } }
    scTick(ms); SC.done++;
    if (now - SC.yAt > 30) { SC.yAt = now; scUI(); await scYield(); }
  }
  return true;
}
async function scUntil(cond, max, ms) { for (let i = 0; i < max; i++) { if (cond()) return true; if (!(await scFrames(1, null, ms))) return false; } return cond(); }
const scIntro = () => scUntil(() => !vs || vs.ph !== 'intro', 40, 250);      // (the countdown before a fight: frames of 250 ms, nothing to find in it)
const SC_SWAP = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft', KeyA: 'KeyD', KeyD: 'KeyA' };      // (v1.225 in a fight that is turned over the keys are turned over too: the scan means "towards him" when it presses right)
const scKey = (c, down) => { if (mS < 0 && SC_SWAP[c]) c = SC_SWAP[c]; window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: c, key: c === 'Space' ? ' ' : c.slice(0, 3) === 'Key' ? c.slice(3).toLowerCase() : c, bubbles: true })); };
function scPlayer(seed) {      // a hand that plays at random: walks, jumps, crouches and presses every button
  let s = seed * 7919 + 13; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, up = [], KEYS = ['KeyJ', 'KeyJ', 'KeyJ', 'KeyJ', 'Space', 'KeyS', 'KeyK', 'KeyL', 'KeyL', 'KeyE', 'KeyV', 'KeyQ', 'KeyH', 'KeyC'], HOLDS = ['KeyD', 'KeyA', 'KeyB', 'KeyD']; let held = '', f = 0;
  return {
    step() {
      f++; for (let i = up.length - 1; i >= 0; i--) if (up[i][0] <= f) { scKey(up[i][1], false); up.splice(i, 1); }
      if (rnd() < 0.07) { if (held) scKey(held, false); held = rnd() < 0.2 ? '' : HOLDS[(rnd() * HOLDS.length) | 0]; if (held) scKey(held, true); }
      if (rnd() < 0.3) { const k = KEYS[(rnd() * KEYS.length) | 0]; scKey(k, true); up.push([f + 1 + ((rnd() * 4) | 0), k]); }
    },
    end() { if (held) scKey(held, false); held = ''; for (const u of up) scKey(u[1], false); up.length = 0; }
  };
}
const SC_LISTS = { sparks: () => sparks.length, smoke: () => smoke.length, popups: () => popups.length, deb: () => deb.length, lit: () => lit.length, cuVfx: () => cuVfx.length, cuShots: () => cuShots.length, tqFx: () => tqFx.length, gibs: () => gibs.length };      // (the effect lists of a fight; in 120000 frames the biggest was the sparks with 140, so 800 / 400 is far above anything normal, even with MANY particles)
function scCheck() {      // numbers that are not numbers, effect lists that only grow
  try {
    const bad = []; if (!Number.isFinite(wx)) bad.push('wx'); if (!Number.isFinite(wvx)) bad.push('wvx'); if (!Number.isFinite(ce)) bad.push('energy');
    if (vs && !Number.isFinite(vs.hp)) bad.push('his health'); if (dummy && !(Number.isFinite(dummy.x) && Number.isFinite(dummy.hp))) bad.push('the enemy');
    if (bad.length) scNote('fail', 'NOT A NUMBER: ' + bad.join(', '), SC.say); else scPass();
    if (vs && vs.tw) { if (vs.tw.fl && vs.tw.fl[0]) scNote('fail', 'THE STREET WAS MADE INTO A FLOOR OF THE BUILDING (FLOOR 0)', SC.say); if (vs.tw.on && (vs.map === 'tower') === !!vs.tw.out) scNote('fail', 'THE BUILDING AND THE MAP DISAGREE ABOUT WHERE HE IS', SC.say + ': MAP ' + vs.map + ', OUT ' + vs.tw.out); }      // (v1.198 the city: the street is never a floor, and the map says tower exactly when he is not out)
    for (const k in SC_LISTS) { let n = 0; try { n = SC_LISTS[k](); } catch { continue; } if (n > (SC.peak[k] || 0)) SC.peak[k] = n; if (n > (k === 'sparks' ? 800 : 400)) scNote('warn', 'THE LIST ' + k + ' HAS ' + n + ' ENTRIES', SC.say); }
  } catch (e) { scErr(e, 'CHECK'); }
}
const scBusy = () => !!(fat || yf || vf || cf || ff || ryf || irf || sr || ke || dom || ult || js || yu || fd || (typeof suFatOn === 'function' && suFatOn()) || (typeof suDom !== 'undefined' && !!suDom) || (typeof ryUl !== 'undefined' && !!ryUl) || (typeof CU_GAME !== 'undefined' && !!((CU_GAME[3] && CU_GAME[3].cs) || (CU_GAME[4] && CU_GAME[4].cs))));      // a cutscene of a fight is running

// ---------------------------------------------------------------- DATA: the game's own tables
function scData() {
  SC.say = 'THE SKILL TREES'; const ids = new Set();
  for (const [t, bt, rows] of SK_TABS) {
    const lay = SK_LAY[t]; scT(!!lay && Array.isArray(lay._root), 'SKILL TREE ' + t + ': NO LAYOUT TABLE', 'SK_LAY'); scT(!!$(bt), 'SKILL TAB BUTTON ' + bt, 'NOT IN THE PAGE'); if (!lay) continue;
    const cell = id => lay[id] || null, cells = [];
    for (const r of rows) {
      const [id, nm, ds, pr, need] = r;
      scT(typeof id === 'string' && !ids.has(id), 'SKILL ID USED TWICE: ' + id, ''); ids.add(id);
      scT(typeof nm === 'string' && nm.length > 0 && typeof ds === 'string' && ds.length > 10, 'SKILL TEXT: ' + id, 'NAME OR TEXT MISSING');
      scT(Number.isFinite(pr) && pr >= 0, 'SKILL PRICE: ' + id, String(pr)); scT(Array.isArray(need) && need.every(x => SKI[x]), 'SKILL NEEDS A SKILL THAT DOES NOT EXIST: ' + id, String(need));
      const c = cell(id); scT(Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]), 'SKILL HAS NO PLACE IN THE TREE (the page would crash): ' + id, 'ADD IT TO SK_LAY');
      if (c) cells.push({ id, c: c[0], r: c[1], need });
    }
    const at = Object.fromEntries(cells.map(x => [x.id, x]));      // a line runs from the right edge of what a node needs to its left edge: it must go right, and the cells between must be empty
    for (const a of cells) {
      for (const b of cells) if (a !== b && a.c === b.c && Math.abs(a.r - b.r) * 11 < 9.8) scNote('fail', 'TWO SKILLS ON THE SAME CELL: ' + a.id + ' / ' + b.id, 'TREE ' + t);
      for (const p of a.need.length ? a.need : []) {
        const pc = at[p]; if (!pc) continue; if (!(pc.c < a.c)) scNote('fail', 'A LINE GOES BACKWARDS: ' + p + ' > ' + a.id, 'TREE ' + t);
      }
    }
  }
  for (const tbl of [typeof GATE !== 'undefined' ? GATE : null, typeof SUK_GATE !== 'undefined' ? SUK_GATE : null]) if (tbl) for (const k in tbl) scT(!!SKI[tbl[k]] || typeof tbl[k] !== 'string', 'A BUTTON NEEDS A SKILL THAT DOES NOT EXIST: ' + k, String(tbl[k]));
  SC.say = 'THE SETTINGS TABLES';
  for (const p of MSP) for (const r of p.rows) if (r.k) { scT(r.k in MSD, 'SETTING WITHOUT A DEFAULT: ' + r.k, p.id); if (r.t === 't') scT(Array.isArray(r.a) && r.a.length > 1, 'SETTING WITHOUT CHOICES: ' + r.k, p.id); if (r.t === 'r') scT(r.a < r.b && r.c > 0, 'SETTING WITH A BAD RANGE: ' + r.k, p.id); }
  for (const [n, , o] of MS_PRE) for (const k in o) scT(k in MSD, 'PRESET ' + n + ' HAS AN UNKNOWN SETTING: ' + k, '');
  SC.say = 'THE UPDATE LOG'; scT(Array.isArray(LOG) && LOG.length > 0, 'UPDATE LOG', 'EMPTY');
  if (Array.isArray(LOG) && LOG.length) {
    scT('V' + LOG[0].v === (($('ver') || {}).textContent || ''), 'THE NEWEST UPDATE LOG ENTRY IS NOT THE VERSION ON THE TITLE SCREEN', 'LOG ' + LOG[0].v + ' / ' + (($('ver') || {}).textContent || ''));
    for (const e of LOG) { if (e && typeof e.h === 'string' && !e.v) continue; scT(!!e && typeof e.v === 'string' && typeof e.t === 'string' && Array.isArray(e.n) && e.n.every(x => typeof x === 'string'), 'UPDATE LOG ENTRY IS BROKEN: ' + (e && (e.v || e.h)), ''); }
    const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
    const era = LOG.filter(e => e && /^1\.\d+$/.test(e.v || '')); for (let i = 1; i < era.length; i++) scT(cmp(era[i - 1].v, era[i].v) > 0, 'UPDATE LOG ORDER: ' + era[i].v + ' AFTER ' + era[i - 1].v, '');
  }
  SC.say = 'THE SAVES';
  try { const c = bkMake(); scT(!!bkRead(c), 'THE SAVE CODE DOES NOT READ BACK', ''); } catch (e) { scErr(e, 'SAVE CODE'); }
  const sv = loadSaves(); scT(Array.isArray(sv) && sv.length === 3, 'SAVE SLOTS', ''); scT(Number.isFinite(PROG.m) && PROG.m >= 0, 'MONEY IS NOT A NUMBER', String(PROG.m));
  for (const w of SC_WHO.concat('cu5', 'cu6', 'cu7')) scT(!!document.querySelector('#fsGrid .fst[data-who="' + w + '"]'), 'NO FIGHTER FACE FOR ' + w, '');      // (v1.180 the faces of the fighter screen)
  SC.say = 'THE CODE AGAINST THE PAGE';      // the page's own text: every call that names a page element by its id is for a thing that is in the page, every call that plays a sound names one that exists
  try {
    const src = [...document.scripts].reduce((a, b) => b.textContent.length > a.textContent.length ? b : a).textContent, miss = new Set(), re = /\$\('([A-Za-z][\w-]*)'\)/g; let m, n = 0;
    while ((m = re.exec(src))) { n++; if (!document.getElementById(m[1])) miss.add(m[1]); }
    scT(miss.size === 0, 'THE CODE ASKS FOR A PAGE ELEMENT THAT IS NOT THERE: ' + [...miss].slice(0, 6).join(', '), n + ' CALLS CHECKED'); if (!miss.size) scPass(n);
    if (sfx) { const bad = new Set(), r2 = /\bsnd\('([A-Za-z0-9:_]+)'/g; while ((m = r2.exec(src))) if (typeof sfx[m[1].split(':').pop()] !== 'function') bad.add(m[1]); scT(bad.size === 0, 'THE CODE PLAYS A SOUND THAT DOES NOT EXIST: ' + [...bad].slice(0, 6).join(', '), ''); }
  } catch (e) { scErr(e, 'PAGE TEXT'); }
  scCov('TABLES', 1, 1);
}

// ---------------------------------------------------------------- MENUS: every screen opens and its text fits (the same check as the screen tests)
function scAudit(root) {
  const out = [], vw = innerWidth, vh = innerHeight;
  const vis = e => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const shown = e => { for (let n = e; n && n !== document.body; n = n.parentElement) if (!vis(n)) return false; return true; };
  const scrolls = e => { for (let n = e.parentElement; n; n = n.parentElement) { const o = getComputedStyle(n); if (/(auto|scroll)/.test(o.overflowX + o.overflowY)) return true; } return false; };
  const nm = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '')) + ':' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18);
  const els = [...root.querySelectorAll('*')].filter(e => !e.closest('#scan, canvas') && shown(e)), rc = e => e.getBoundingClientRect();
  for (const e of els) {
    const r = rc(e), cs = getComputedStyle(e), txt = (e.textContent || '').trim();
    if (!scrolls(e) && (r.right > vw + 2 || r.bottom > vh + 2 || r.left < -2 || r.top < -2) && /^(BUTTON|LABEL|INPUT|SPAN|B|I|P|H1|H2|DIV)$/.test(e.tagName) && e.children.length < 6 && txt) out.push('OUTSIDE THE WINDOW ' + nm(e));
    if (txt && e.clientWidth > 0 && ((e.scrollWidth > e.clientWidth + 2 && /(hidden|clip)/.test(cs.overflowX)) || (e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0 && /(hidden|clip)/.test(cs.overflowY)))) out.push('TEXT CUT OFF ' + nm(e));
    if (e.children.length === 0 && txt) {
      const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(), p = e.closest('button, .card, .nd, label'), q = p ? rc(p) : null;
      if (q && (t.right > q.right + 2 || t.left < q.left - 2 || t.bottom > q.bottom + 2 || t.top < q.top - 2)) out.push('TEXT OUT OF ITS BUTTON ' + nm(e));
    }
  }
  const bs = els.filter(e => (e.tagName === 'BUTTON' && !scrolls(e)) || e.matches('.card'));
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j]; if (a.contains(b) || b.contains(a)) continue; const x = rc(a), y = rc(b); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 3 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3) out.push('BUTTONS ON TOP OF EACH OTHER ' + nm(a) + ' / ' + nm(b)); }
  return out;
}
async function scMenus() {
  const click = (root, text) => { const b = [...document.querySelectorAll(root + ' button')].find(x => x.textContent.trim().toUpperCase().startsWith(text)); if (!b) throw new Error('NO BUTTON ' + text + ' IN ' + root); b.click(); };
  const look = async (name, root, open, wait) => {
    SC.say = name; scCov('SCREENS', 0, 1); try { open(); } catch (e) { scErr(e, name); return; }
    await scFrames(4); if (wait) await new Promise(r => setTimeout(r, wait));      // (wait: a screen with a slide-in is looked at once it has come to rest)
    const el = document.querySelector(root); if (!el || !vis0(el)) { scNote('fail', 'THE SCREEN DID NOT OPEN: ' + name, root); return; }
    const o = scAudit(el); for (const s of o.slice(0, 4)) scNote('warn', name + ': ' + s, innerWidth + 'X' + innerHeight); scPass(); scCov('SCREENS', 1, 0);
  };
  const vis0 = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).display !== 'none'; };
  SC.plan = 120; SC.done = 0; SC.sec = 'MENUS';
  await look('TITLE', '#title', () => show('title'));
  await look('MODES', '#modes', () => { show('title'); click('#title', 'TAP TO START'); });
  await look('STORY SAVES', '#saves', () => { show('modes'); $('story').click(); });
  await look('BATTLES', '#bsel', () => { show('modes'); $('battles').click(); });
  await look('TRAINING FIGHTERS', '#fsel', () => $('bsTrain').click());
  await look('TRAINING ENEMY', '#fsel', () => $('fsOk').click());
  await look('TRAINING MAP', '#msel', () => $('fsOk').click());
  await look('BATTLE FIGHTERS', '#fsel', () => { show('bsel'); $('bsBattle').click(); });
  await look('BATTLE ENEMY', '#fsel', () => $('fsOk').click());
  await look('BATTLE MAP', '#msel', () => $('fsOk').click());
  await look('VS SPLASH', '#vsplash', () => $('mpGo').click(), 800);
  await look('CHALLENGES', '#chal', () => { show('modes'); $('chalMode').click(); });
  await look('SKILLS', '#skills', () => { show('modes'); $('skillsMode').click(); });
  for (const [t, bt] of SK_TABS) await look('SKILLS ' + t.toUpperCase(), '#skills', () => $(bt).click());
  { const a0 = PROG.ach; PROG.ach = {}; await look('ACHIEVEMENTS', '#ach', () => { show('modes'); $('achMode').click(); }); PROG.ach = { jto: 1, cool: 1, jarvis: 1 }; await look('ACHIEVEMENTS, ALL EARNED', '#ach', () => { show('modes'); $('achMode').click(); }); PROG.ach = a0; }      // (v1.210)
  {      // (v1.262 - v1.265 THE CURSED LAB: one human, a young man or, with the switch, a young woman; he stands, breathes and blinks; a tall list with four tabs, HAIR (40 hairstyles for each), EXTRAS (beards, glasses, hats, earrings), CLOTHES (40 outfits for each, shown as whole bodies) and GEAR (capes and coats, neckwear, gloves, bags); on the right two sets of swatches, 13 hair colours and 14 skin tones; the choice is kept in js_lab2 and the five fighters of the old lab are erased)
    const lk = localStorage.getItem('js_lab2'), px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, cnt = () => { const d = px($('labPv')); let n = 0, pk = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; if (d[i] > 200 && d[i] - d[i + 1] > 30 && d[i + 2] > 140) pk++; } return [n, pk]; };
    const hash = c => { const d = px(c); let h = 7; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; }, heads = () => [...$('labList').children].map(b => hash(b.firstChild)), solid = c => { const d = px(c); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; };
    const lum = c => { const d = px(c); let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) n += d[i] + d[i + 1] + d[i + 2]; return n; }, blue = c => { const d = px(c); let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 2] > d[i] + 40) n++; return n; }, body = (sx, o) => labHuman({ ...labPose(1000, sx), xm: 0, ...o }), vis = id => getComputedStyle($(id)).display !== 'none', sv = () => JSON.parse(localStorage.getItem('js_lab2'));
    try { localStorage.setItem('js_lab2', '{"sex":0}'); } catch { /* the storage is blocked */ }      // (a save of v1.262, without hairstyle, colour, skin and extras: the plain ones)
    await look('CURSED LAB', '#lab', () => { show('modes'); $('labMode').click(); });
    let s = window.__lab(), c = cnt(); scT(s.sex === 0 && s.cap === 'TOKYO UNIFORM' && s.cl.join() === '0,0' && [...document.querySelectorAll('#labT .labTab')].map(b => b.textContent).join() === 'HAIR,EXTRAS,CLOTHES,GEAR,FACE,BODY' && s.cap2 === 'SIDE PART / DARK BROWN' && s.cap3 === 'LIGHT SKIN' && s.btn === 'SWITCH TO WOMAN' && s.tab === 0 && s.ctab === 0 && s.n === 40 && s.sw === 13 && s.nh === 13 && s.ns === 14 && vis('labCh') && !vis('labCs') && c[0] > 700 && c[1] < 5, 'THE CURSED LAB DOES NOT SHOW THE YOUNG MAN AND HIS LIST', JSON.stringify([c, s.n, s.sw, s.nh, s.ns, s.tab, s.ctab, s.cap, s.btn, [...document.querySelectorAll('#labT .labTab')].map(b => b.textContent).join()]));
    const hm = heads(); scT(LABMS.length === 40 && LABWS.length === 40 && new Set(hm).size === 40 && [...$('labList').children].every(b => solid(b.firstChild) > 500), 'THE 40 HEADS OF THE MEN ARE NOT 40 DIFFERENT PICTURES', JSON.stringify(hm));
    const bm = hash($('labPv')); $('labList').children[6].click(); await scFrames(2); s = window.__lab();
    scT(s.hs[0] === 6 && s.cap2 === 'POMPADOUR / DARK BROWN' && hash($('labPv')) !== bm && localStorage.getItem('js_lab2') === '{"sex":0,"hs":[6,5],"hc":[1,1],"sk":[2,2],"ex":[0,0],"cl":[0,0],"fc":[[0,0,0,0,0,0],[0,0,0,0,0,0]],"bd":[[1,1,1,2,2,2],[1,1,1,2,2,2]],"m1n":4,"m1s":[0,1,2,3,4]}', 'TAPPING A HEAD DOES NOT GIVE HIM THAT HAIRSTYLE', JSON.stringify([s, localStorage.getItem('js_lab2')]));
    const bm2 = hash($('labPv')); $('labCh').children[8].click(); await scFrames(2); s = window.__lab();
    scT(s.hc[0] === 8 && s.cap2 === 'POMPADOUR / BLUE' && hash($('labPv')) !== bm2 && heads().join() !== hm.join() && new Set(heads()).size === 40 && $('labList').children[6].classList.contains('on') && $('labCh').children[8].classList.contains('on'), 'TAPPING A COLOUR DOES NOT DYE THE HAIR OF HIM AND OF THE LIST', JSON.stringify(s));
    const lt0 = lum(body(0, { hs: 6, hc: 8, sk: 2 })), bl0 = blue(body(0, { hs: 6, hc: 8, sk: 2 })), hd1 = heads().join(); $('labC1').click(); await scFrames(2); s = window.__lab();
    scT(s.ctab === 1 && vis('labCs') && !vis('labCh') && s.sw === 14 && $('labCs').children[2].classList.contains('on') && $('labC1').classList.contains('on') && !$('labC0').classList.contains('on'), 'THE SKIN TAB DOES NOT SHOW THE 14 SKIN TONES', JSON.stringify(s));
    await look('CURSED LAB, SKIN TONES', '#lab', () => $('labCs').children[7].click()); await scFrames(2); s = window.__lab();
    scT(s.sk[0] === 7 && s.cap3 === 'DARK BROWN SKIN' && lum(body(0, { hs: 6, hc: 8, sk: 7 })) < lt0 && heads().join() !== hd1 && new Set(heads()).size === 40 && $('labCs').children[7].classList.contains('on') && sv().sk[0] === 7 && sv().hc[0] === 8, 'TAPPING A SKIN TONE DOES NOT DARKEN HIS SKIN, THE LIST AND THE SAVE', JSON.stringify(s));
    scT(blue(body(0, { hs: 6, hc: 8, sk: 10 })) > bl0 + 60 && lum(body(0, { hs: 6, hc: 8, sk: 0 })) > lt0, 'THE FUN AND THE PALE SKIN TONES DO NOT CHANGE HIS COLOUR', [blue(body(0, { hs: 6, hc: 8, sk: 10 })), bl0].join());
    const b0 = hash(body(0, { hs: 6, hc: 8, sk: 7 })); $('labT1').click(); await scFrames(2); s = window.__lab(); const xh = heads();
    scT(s.tab === 1 && s.n === 13 && $('labList').children[0].dataset.i === '-1' && $('labList').children[0].classList.contains('on') && new Set(xh).size === 13 && $('labT1').classList.contains('on') && ![...$('labList').children].slice(1).some(b => b.classList.contains('on')), 'THE EXTRAS TAB DOES NOT SHOW NONE AND THE 12 EXTRAS OF HIM', JSON.stringify([s, xh]));
    $('labList').children[3].click(); await scFrames(2); s = window.__lab(); const e1 = hash(body(0, { hs: 6, hc: 8, sk: 7, xm: 4 }));
    scT(s.ex[0] === 4 && s.cap3 === 'DARK BROWN SKIN / FULL BEARD' && e1 !== b0 && !$('labList').children[0].classList.contains('on') && $('labList').children[3].classList.contains('on') && sv().ex[0] === 4, 'TAPPING FULL BEARD DOES NOT GIVE HIM A BEARD', JSON.stringify(s));
    $('labList').children[4].click(); $('labList').children[8].click(); $('labList').children[11].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 8 + 128 + 1024 && s.cap3 === 'DARK BROWN SKIN / 3 EXTRAS' && !$('labList').children[3].classList.contains('on') && $('labList').children[4].classList.contains('on'), 'ONE EXTRA OF A GROUP AT A TIME DOES NOT WORK (TWO BEARDS AT ONCE)', JSON.stringify(s));
    await look('CURSED LAB, EXTRAS', '#lab', () => $('labList').children[12].click()); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 8 + 128 + 2048 && !$('labList').children[11].classList.contains('on') && $('labList').children[12].classList.contains('on'), 'TAPPING A BEANIE DOES NOT TAKE THE CAP OFF', JSON.stringify(s));
    $('labList').children[12].click(); await scFrames(2); s = window.__lab(); scT(s.ex[0] === 8 + 128 && s.cap3 === 'DARK BROWN SKIN / 2 EXTRAS', 'TAPPING AN ACTIVE EXTRA DOES NOT TAKE IT OFF', JSON.stringify(s));
    $('labList').children[0].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 0 && s.cap3 === 'DARK BROWN SKIN' && hash(body(0, { hs: 6, hc: 8, sk: 7, xm: s.ex[0] })) === b0 && $('labList').children[0].classList.contains('on') && sv().ex[0] === 0, 'NONE DOES NOT TAKE ALL HIS EXTRAS OFF', JSON.stringify(s));
    scT([[0, 0, 0, 1], [0, 1, 1, 2], [0, 2, 1, 0], [0, 2, 7, 130], [0, 130, -1, 0], [1, 0, 3, 8], [1, 8, 4, 16], [1, 16, 10, 1040], [1, 1040, 11, 2064], [0, 0, 12, 4096], [0, 4096, 13, 8192], [0, 4096, 12, 0], [0, 4096, 16, 4096 + 65536], [0, 4097, -2, 1], [0, 4097, -1, 4096], [1, 0, 24, 1 << 24], [1, 1 << 12, 14, 1 << 14]].every(([sx, m, i, r]) => labToggle(sx, m, i) === r) && labFixEx(0, 4095) === 1153 && labFixEx(1, 4095) === 1 + 8 + 1024 && labFixEx(0, -1) === 0 && labFixEx(1, 'x') === 0 && labFixEx(0, 5000) === 4232 && labFixEx(0, 4096 + 8192) === 4096 && labFixEx(0, 1 << 24) === 0 && labFixEx(1, 1 << 24) === 1 << 24 && labFixEx(1, 1 << 25) === 0, 'THE EXTRAS RULES (ONE OF A GROUP, NONE, A BROKEN MASK, THE GEAR BITS) ARE WRONG', [labFixEx(0, 4095), labFixEx(1, 4095), labFixEx(0, 5000)].join());
    await look('CURSED LAB, CLOTHES', '#lab', () => $('labT2').click()); window.__lab.flush(); s = window.__lab(); const cm = heads();
    scT(s.tab === 2 && s.n === 40 && new Set(cm).size === 40 && $('labList').classList.contains('bd') && [...$('labList').children].every(b => b.firstChild.width === 42 && b.firstChild.height === 100 && solid(b.firstChild) > 600) && $('labList').children[0].classList.contains('on') && $('labT2').classList.contains('on') && [...$('labList').children].map(b => b.textContent).join() === LABOM.map(e => e[0]).join(), 'THE CLOTHES TAB DOES NOT SHOW THE 40 OUTFITS OF HIM AS 40 WHOLE BODIES', JSON.stringify([s, cm]));
    const ob = hash($('labPv')); $('labList').children[20].click(); await scFrames(2); s = window.__lab();
    scT(s.cl[0] === 20 && s.cl[1] === 0 && s.cap === 'SCHOOL BLAZER' && hash($('labPv')) !== ob && $('labList').children[20].classList.contains('on') && !$('labList').children[0].classList.contains('on') && sv().cl.join() === '20,0', 'TAPPING AN OUTFIT DOES NOT DRESS HIM IN IT', JSON.stringify([s, localStorage.getItem('js_lab2')]));
    $('labCs').children[4].click(); window.__lab.flush(); const cm4 = heads(); $('labCs').children[7].click(); window.__lab.flush();
    scT(new Set(cm4).size === 40 && cm4.join() !== cm.join() && heads().join() === cm.join(), 'A NEW SKIN TONE DOES NOT CHANGE THE 40 BODIES OF THE CLOTHES TAB (OR THE SAME CHOICE DOES NOT DRAW THE SAME BODIES)', '');
    await look('CURSED LAB, GEAR', '#lab', () => $('labT3').click()); window.__lab.flush(); s = window.__lab(); const gm = heads();
    scT(s.tab === 3 && s.n === 13 && new Set(gm).size === 13 && $('labList').children[0].dataset.i === '-2' && $('labList').children[0].classList.contains('on') && [...$('labList').children].every(b => solid(b.firstChild) > 600) && [...$('labList').children].map(b => b.textContent).join() === 'NONE,' + LABXM.slice(LABNH).map(e => e[0]).join(), 'THE GEAR TAB DOES NOT SHOW NONE AND THE 12 PIECES OF GEAR OF HIM', JSON.stringify([s, gm]));
    $('labList').children[1].click(); await scFrames(2); s = window.__lab(); const g1 = hash($('labPv'));
    scT(s.ex[0] === 4096 && s.cap3 === 'DARK BROWN SKIN / CAPE' && $('labList').children[1].classList.contains('on') && !$('labList').children[0].classList.contains('on') && sv().ex[0] === 4096, 'TAPPING THE CAPE DOES NOT GIVE HIM A CAPE', JSON.stringify(s));
    $('labList').children[2].click(); $('labList').children[5].click(); $('labList').children[8].click(); $('labList').children[10].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 8192 + 65536 + 524288 + 2097152 && s.cap3 === 'DARK BROWN SKIN / 4 EXTRAS' && !$('labList').children[1].classList.contains('on') && $('labList').children[2].classList.contains('on') && hash($('labPv')) !== g1, 'ONE COAT, ONE NECKWEAR, ONE GLOVE AND ONE BAG AT A TIME DO NOT WORK', JSON.stringify(s));
    $('labT1').click(); $('labList').children[3].click(); $('labT3').click(); window.__lab.flush(); $('labList').children[0].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 4 && s.cap3 === 'DARK BROWN SKIN / FULL BEARD' && $('labList').children[0].classList.contains('on'), 'NONE IN THE GEAR TAB DOES NOT TAKE THE GEAR OFF AND KEEP THE BEARD', JSON.stringify(s));
    $('labList').children[2].click(); $('labT1').click(); $('labList').children[0].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[0] === 8192 && s.cap3 === 'DARK BROWN SKIN / LONG COAT' && $('labList').children[0].classList.contains('on'), 'NONE IN THE EXTRAS TAB DOES NOT TAKE THE BEARD OFF AND KEEP THE COAT', JSON.stringify(s));
    $('labT3').click(); $('labList').children[0].click(); await scFrames(2); s = window.__lab(); scT(s.ex[0] === 0 && s.cap3 === 'DARK BROWN SKIN', 'NONE IN THE GEAR TAB DOES NOT TAKE THE LAST GEAR OFF', JSON.stringify(s));
    const hd = () => [...$('labList').children].filter(b => b.classList.contains('labHd')), it = i => hd().find(b => b.dataset.i === String(i)), fcv = (sx, g, i) => { const f = [0, 0, 0, 0, 0, 0]; f[g] = i; return hash(labThumb({ sx, hs: 4, hc: 1, sk: 2, xm: 0, cl: 0, fc: f, bd: [1, 1, 1, 2, 2, 2] })); }, bdv = (sx, bd, o = {}) => hash(body(sx, { hs: 4, hc: 1, sk: 2, bd, fc: [0, 0, 0, 0, 0, 0], ...o }));      // (v1.266: the heads and bodies of the FACE and BODY tabs; fcv: one face group set to an item; bdv: a body)
    await look('CURSED LAB, FACE', '#lab', () => $('labT4').click()); window.__lab.flush(); await scFrames(2); s = window.__lab(); const fh = hd().map(b => hash(b.firstChild));
    scT(s.tab === 4 && s.n === 56 && hd().length === 51 && $('labList').querySelectorAll('.labSec').length === 5 && new Set(fh).size === 47 && hd().every(b => solid(b.firstChild) > 500) && [0, 16, 32, 48, 64].every(i => it(i).classList.contains('on')) && $('labT4').classList.contains('on') && !$('labList').classList.contains('bd'), 'THE FACE TAB DOES NOT SHOW THE 51 FACES (EYES, BROWS, MOUTH, DETAILS, MARKS)', JSON.stringify([s.tab, s.n, hd().length, new Set(fh).size]));
    const fp = hash($('labPv')); it(1).click(); it(19).click(); it(34).click(); it(53).click(); it(65).click(); await scFrames(2); s = window.__lab(); const fh2 = hd().map(b => hash(b.firstChild));
    scT(s.fc[0].join() === '1,3,2,5,1,0' && s.fc[1].join() === '0,0,0,0,0,0' && hash($('labPv')) !== fp && it(1).classList.contains('on') && !it(0).classList.contains('on') && it(65).classList.contains('on') && sv().fc[0].join() === '1,3,2,5,1,0' && fh2.join() !== fh.join(), 'TAPPING A FACE DOES NOT CHANGE HIS EYES, BROWS, MOUTH, DETAIL AND MARK (OR DOES NOT SAVE THEM)', JSON.stringify([s.fc, sv().fc]));
    const fe = hash($('labPv')); $('labC2').click(); await scFrames(2); s = window.__lab(); $('labCe').children[5].click(); await scFrames(2); const s2 = window.__lab();
    scT(s.ctab === 2 && s.ne === 10 && s.sw === 10 && vis('labCe') && !vis('labCh') && !vis('labCs') && $('labC2').classList.contains('on') && s2.fc[0][5] === 5 && $('labCe').children[5].classList.contains('on') && !$('labCe').children[0].classList.contains('on') && hash($('labPv')) !== fe && sv().fc[0][5] === 5 && hd().map(b => hash(b.firstChild)).join() !== fh2.join(), 'THE EYES TAB DOES NOT SHOW 10 EYE COLOURS OR DOES NOT COLOUR HIS EYES, THE LIST AND THE SAVE', JSON.stringify([s.ctab, s.ne, s2.fc]));
    $('labC0').click(); await scFrames(1);
    let bad = ''; for (const sx of [0, 1]) { const base = fcv(sx, 0, 0), seen = new Set([base]); for (let g = 0; g < 5; g++) for (let i = 1; i < LABFN[g]; i++) { const h = fcv(sx, g, i); seen.add(h); if (h === base) bad += ` ${sx}/${g}/${i} nothing`; } if (seen.size !== 47) bad += ` same faces ${sx}/${seen.size}`; const ce = new Set(); for (let i = 0; i < 10; i++) ce.add(fcv(sx, 5, i)); if (ce.size !== 10) bad += ` same eye colours ${sx}/${ce.size}`; }
    scT(bad === '', 'A FACE ITEM DRAWS NOTHING, LOOKS LIKE ANOTHER OR AN EYE COLOUR LOOKS LIKE ANOTHER', bad);
    await look('CURSED LAB, BODY', '#lab', () => $('labT5').click()); window.__lab.flush(); await scFrames(2); s = window.__lab(); const bh = hd().map(b => hash(b.firstChild));
    scT(s.tab === 5 && s.n === 33 && hd().length === 27 && $('labList').querySelectorAll('.labSec').length === 6 && $('labList').classList.contains('bd') && new Set(bh).size === 22 && hd().every(b => b.firstChild.width === 42 && b.firstChild.height === 100 && solid(b.firstChild) > 600) && [1, 17, 33, 50, 66, 82].every(i => it(i).classList.contains('on')) && $('labT5').classList.contains('on'), 'THE BODY TAB DOES NOT SHOW THE 27 BODIES (TYPE, HEIGHT, AGE, CHEST, SHOULDERS, WAIST)', JSON.stringify([s.tab, s.n, hd().length, new Set(bh).size]));
    const bp = hash($('labPv')); it(3).click(); it(18).click(); it(35).click(); it(52).click(); it(64).click(); it(84).click(); await scFrames(2); s = window.__lab();
    scT(s.bd[0].join() === '3,2,3,4,0,4' && s.bd[1].join() === '1,1,1,2,2,2' && hash($('labPv')) !== bp && it(3).classList.contains('on') && !it(1).classList.contains('on') && it(84).classList.contains('on') && sv().bd[0].join() === '3,2,3,4,0,4', 'TAPPING A BODY DOES NOT CHANGE HIS TYPE, HEIGHT, AGE, CHEST, SHOULDERS AND WAIST (OR DOES NOT SAVE THEM)', JSON.stringify([s.bd, sv().bd]));
    scT(labBody({ sx: 0, bd: [1, 1, 3, 2, 2, 2] }).gr > 0 && labBody({ sx: 0, bd: [1, 1, 1, 2, 2, 2] }).gr === 0 && labBody({ sx: 0, bd: [1, 0, 1, 2, 2, 2] }).hs < labBody({ sx: 0, bd: [1, 2, 1, 2, 2, 2] }).hs, 'AGE DOES NOT GREY THE HAIR OR HEIGHT DOES NOT CHANGE THE SIZE', '');
    bad = ''; for (const sx of [0, 1]) { const base = bdv(sx, [1, 1, 1, 2, 2, 2]), seen = new Set([base]); for (let g = 0; g < 6; g++) for (let i = 0; i < LABBN[g]; i++) { if (i === [1, 1, 1, 2, 2, 2][g]) continue; const bd = [1, 1, 1, 2, 2, 2]; bd[g] = i; const h = bdv(sx, bd); seen.add(h); if (h === base) bad += ` ${sx}/${g}/${i} nothing`; } if (seen.size !== 22) bad += ` same bodies ${sx}/${seen.size}`; }
    scT(bad === '', 'A BODY STEP DRAWS NOTHING OR LOOKS LIKE ANOTHER', bad);
    bad = ''; for (const sx of [0, 1]) for (const bd of [[0, 0, 0, 0, 0, 0], [3, 2, 1, 4, 4, 4], [4, 1, 3, 3, 3, 4], [4, 0, 2, 4, 0, 0]]) for (const fc of [[0, 0, 0, 0, 0, 0], [11, 7, 7, 10, 11, 9]]) { const seen = new Set(); for (let cl = 0; cl < 40; cl++) { const b = bdv(sx, bd, { cl, fc }); seen.add(b); if (solid(body(sx, { cl, bd, fc })) < 700) bad += ` ${sx}/${bd}/${cl} thin`; } if (seen.size !== 40) bad += ` same outfits ${sx}/${bd}/${seen.size}`; const g0 = bdv(sx, bd, { cl: 20, fc }), gs = new Set([g0]); for (let i = LABNH; i < (sx ? LABXW : LABXM).length; i++) { const h = bdv(sx, bd, { cl: 20, fc, xm: 1 << i }); gs.add(h); if (h === g0) bad += ` ${sx}/${bd}/gear ${i} nothing`; } if (gs.size !== (sx ? LABXW : LABXM).length - LABNH + 1) bad += ` same gear ${sx}/${bd}`; }
    scT(bad === '', 'AN OUTFIT OR A PIECE OF GEAR DOES NOT FIT AN EXTREME BODY OR FACE (DRAWS NOTHING OR LOOKS LIKE ANOTHER)', bad);

    const vio = () => { const d = px($('labPv')); let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 2] > 230 && d[i] > 110 && d[i] < 190 && d[i + 1] > 60 && d[i + 1] < 130) n++; return n; }, pwr = (sx, bd) => { const o = LAB.bd[sx]; LAB.bd[sx] = bd; const r = labPower(sx); LAB.bd[sx] = o; return r; };      // (v1.267: vio: the violet edge of a shadow on the picture; pwr: what a body gives)
    LAB.fc[0] = [0, 0, 0, 0, 0, 0]; LAB.bd[0] = [1, 1, 1, 2, 2, 2]; labSave();      // (his plain body: the BODY tests above left another one)
    await look('CURSED LAB, POWER', '#lab', () => $('labGo').click()); await scFrames(2); s = window.__lab(); const idle = hash($('labPv')), v0 = vio();
    scT(s.step === 1 && s.m1h === 'CURSED LAB: POWER' && s.go === 'DONE' && s.back === 'BACK TO DESIGN' && vis('labPow') && !vis('labList') && !vis('labT') && !vis('labCols') && !vis('labSex') && $('labPwSt').querySelectorAll('.pip.on').length === 9 && $('labPwSt').textContent.includes('15 S') && $('labUse').textContent === 'USE SHADOW SUMMON' && !$('labUse').disabled && s.pw === 'ready' && $('labPwBar').dataset.s === 'ready' && $('labPwNote').textContent === 'YOUR BODY: AN AVERAGE BODY, NO BONUS' && $('labPwHow').children.length === 3, 'THE SECOND SCREEN (CONTINUE) DOES NOT SHOW THE SHADOW SUMMON CARD (STATS, BUTTON, METER, NOTE) AND HIDE THE DESIGN TABS', JSON.stringify([s.step, s.pw, $('labUse').textContent, $('labPwNote').textContent, $('labPwSt').querySelectorAll('.pip.on').length]));
    const A = [1, 1, 1, 2, 2, 2], T = (i, v) => { const b = A.slice(); b[i] = v; return b; };
    scT(pwr(0, T(0, 0)).spd > pwr(0, A).spd && pwr(0, A).spd > pwr(0, T(0, 4)).spd && pwr(0, T(0, 3)).pow > pwr(0, A).pow && pwr(0, A).pow > pwr(0, T(0, 0)).pow && pwr(0, T(1, 2)).time === 9.5 && pwr(0, A).time === 8 && pwr(0, T(1, 0)).time === 7 && pwr(1, T(0, 0)).spd > pwr(1, A).spd && pwr(1, T(0, 4)).spd < pwr(1, A).spd && pwr(1, T(0, 3)).pow < pwr(1, T(0, 2)).pow && pwr(1, T(1, 2)).time === 9.5 && pwr(0, A).cd === 15, 'THE BODY DOES NOT CHANGE THE SHADOWS (SLIM FASTER, MUSCULAR HARDER, TALL LONGER)', JSON.stringify([pwr(0, T(0, 0)), pwr(0, T(0, 3)), pwr(0, T(1, 2))]));
    LAB.bd[0] = [3, 2, 1, 2, 2, 2]; labSync(); scT($('labPwNote').textContent === 'YOUR BODY: SLOW SHADOWS / HARD HITS / LONG TIME' && $('labPwSt').textContent.includes('9.5 S') && $('labPwSt').querySelectorAll('.pip.on').length === 4 + 3 + 5, 'THE CARD DOES NOT FOLLOW THE BODY OF HIM', $('labPwNote').textContent); LAB.bd[0] = A.slice(); labSync();
    $('labUse').click(); await scFrames(2, null, 100); s = window.__lab(); const ch = hash($('labPv'));
    scT(s.pw === 'active' && s.pwd === 8000 && $('labUse').disabled && $('labUse').textContent.startsWith('SHADOWS ') && $('labPwBar').dataset.s === 'active' && ch !== idle, 'THE BUTTON DOES NOT START SHADOW SUMMON (THE ROOM DOES NOT GO DARK)', JSON.stringify([s.pw, $('labUse').textContent, ch === idle]));
    await scFrames(20, null, 100); const v1 = vio(); $('labUse').click(); await scFrames(1, null, 100); s = window.__lab();
    scT(v1 >= 8 && v1 > v0 + 6 && s.pw === 'active' && hash($('labPv')) !== idle, 'THE TWO SHADOWS DO NOT STAND BESIDE HIM (NO VIOLET EDGES ON THE PICTURE)', JSON.stringify([v0, v1, s.pw]));
    await scFrames(40, null, 100); s = window.__lab(); scT(s.pw === 'active' && $('labUse').textContent.startsWith('SHADOWS '), 'THE SHADOWS DO NOT STAY FOR 8 SECONDS', JSON.stringify([s.pw, $('labUse').textContent]));
    await scFrames(30, null, 100); s = window.__lab(); scT(s.pw === 'cool' && $('labUse').disabled && $('labUse').textContent.startsWith('RECHARGING ') && $('labPwBar').dataset.s === 'cool' && vio() <= v0 + 2, 'THE SHADOWS DO NOT FADE AWAY AFTER 8 SECONDS OR THE POWER DOES NOT RECHARGE', JSON.stringify([s.pw, $('labUse').textContent, vio()]));
    $('labUse').click(); await scFrames(1, null, 100); scT(window.__lab().pw === 'cool', 'THE BUTTON WORKS WHILE THE POWER RECHARGES', '');
    await scFrames(70, null, 100); s = window.__lab(); scT(s.pw === 'ready' && !$('labUse').disabled && $('labUse').textContent === 'USE SHADOW SUMMON' && $('labPwBar').dataset.s === 'ready', 'THE POWER IS NOT READY AGAIN AFTER 15 SECONDS', JSON.stringify([s.pw, $('labUse').textContent]));
    LAB.bd[0] = [4, 0, 1, 2, 2, 2]; $('labUse').click(); await scFrames(2, null, 100); s = window.__lab(); scT(s.pwd === 7000, 'A SHORT BODY DOES NOT GET 7 SECONDS', JSON.stringify(s.pwd)); await scFrames(80, null, 100); LAB.bd[0] = A.slice(); labSync();
    scT(window.__lab().pw === 'cool' && localStorage.getItem('js_lab2').indexOf('pw') < 0, 'THE POWER IS SAVED OR DOES NOT END', '');

    // ---- v1.268: the M1 combo (1 - 5 punches, a punch for each step) on the second screen
    const M = window.__labM1, ml = () => window.__lab(), rw = k => $('labM1L').children[k];
    s = ml(); scT(s.m1n === 4 && s.m1s.join() === '0,1,2,3,4' && $('labM1N').children.length === 5 && $('labM1L').children.length === 5 && s.m1c.join() === 'RIGHT HOOK - FIXED,LEFT JAB,LEFT HOOK,UPPERCUT,HEAVY CROSS' && rw(0).lastChild.disabled && !rw(1).lastChild.disabled && rw(4).classList.contains('off') && rw(4).lastChild.disabled && !rw(3).classList.contains('off') && $('labM1N').children[3].classList.contains('on') && $('labM1Tx').textContent.startsWith('4 PUNCHES') && vis('labM1') && $('labM1P').textContent === 'TEST M1 COMBO' && vis('labPwA'), 'THE M1 CARD DOES NOT SHOW 4 PUNCHES WITH THE RIGHT HOOK FIRST (NEXT TO THE POWER CARD)', JSON.stringify([s.m1n, s.m1c]));
    $('labM1N').children[1].click(); await scFrames(2); s = ml();
    scT(s.m1n === 2 && rw(2).classList.contains('off') && rw(2).lastChild.disabled && !rw(1).classList.contains('off') && $('labM1Tx').textContent.startsWith('2 PUNCHES') && sv().m1n === 2 && !s.m1on, 'THE NUMBER BUTTONS DO NOT SET THE PUNCHES OF THE COMBO (OR IT IS NOT KEPT)', JSON.stringify([s.m1n, sv().m1n]));
    $('labM1N').children[0].click(); await scFrames(1); scT(window.__lab().m1n === 1 && $('labM1Tx').textContent.startsWith('1 PUNCH IN'), 'ONE PUNCH IS NOT POSSIBLE', $('labM1Tx').textContent);
    $('labM1N').children[1].click(); rw(1).lastChild.click(); await scFrames(2); s = ml(); const tl = [...$('labM1PkL').querySelectorAll('.labPk')];
    scT(s.pk && vis('labM1Pk') && $('labM1PkT').textContent === 'STEP 2: PICK A PUNCH' && tl.length === 25 && $('labM1PkL').querySelectorAll('.labSec').length === 3 && [...$('labM1PkL').querySelectorAll('.labSec')].map(b => b.textContent).join() === 'BOXING,MARTIAL ARTS,HEAVY' && new Set(tl.map(b => b.lastChild.textContent)).size === 25 && tl.every(b => solid(b.firstChild) > 150) && new Set(tl.map(b => hash(b.firstChild))).size === 25 && tl.filter(b => b.classList.contains('on')).length === 1 && $('labM1PkL').querySelector('.on').dataset.i === '1', 'TAPPING A STEP DOES NOT OPEN THE LIST OF 25 PUNCHES WITH THEIR PICTURES', JSON.stringify([s.pk, tl.length, tl.map(b => solid(b.firstChild)).join()]));
    $('labM1PkL').querySelector('[data-i="2"]').click(); await scFrames(2, null, 100); s = ml();
    scT(s.m1s.join() === '0,2,2,3,4' && s.m1c[1] === 'LEFT HOOK' && s.m1on && $('labM1P').disabled && $('labM1P').textContent === 'PUNCHING...' && sv().m1s.join() === '0,2,2,3,4' && s.pk && $('labM1PkL').querySelector('.on').dataset.i === '2', 'TAPPING A PUNCH OF THE LIST DOES NOT CHOOSE IT FOR THE STEP AND SHOW IT', JSON.stringify([s.m1s, s.m1on]));
    await scFrames(14, null, 100); s = ml(); scT(!s.m1on && $('labM1P').textContent === 'TEST M1 COMBO' && !$('labM1P').disabled, 'THE SINGLE PUNCH DOES NOT END', JSON.stringify(s.m1on));
    $('labM1PkX').click(); await scFrames(1); scT(!ml().pk && !vis('labM1Pk') && vis('labM1'), 'THE DONE BUTTON DOES NOT CLOSE THE LIST OF PUNCHES', ''); rw(0).lastChild.click(); await scFrames(1, null, 100); s = ml(); scT(s.m1s[0] === 0 && !s.m1on && !s.pk, 'THE FIRST PUNCH CAN BE CHANGED (IT MUST ALWAYS BE THE RIGHT HOOK)', JSON.stringify(s.m1s));
    for (let k = 1; k < 5; k++) { LAB.m1s[k] = k; } LAB.m1n = 5; labSave(); labSync(); await look('CURSED LAB, M1 COMBO', '#lab', () => $('labM1P').click()); await scFrames(1, null, 330); const hq = new Set([hash($('labPv'))]); s = ml();
    scT(s.m1on && $('labM1P').disabled, 'THE TEST BUTTON DOES NOT PLAY THE COMBO', JSON.stringify(s.m1on));
    for (let i = 0; i < 22; i++) { await scFrames(1, null, 70); hq.add(hash($('labPv'))); } await scFrames(8, null, 100); s = ml();
    scT(hq.size >= 12 && !s.m1on && M.len([0, 1, 2, 3, 4]) === 2430, 'THE M1 COMBO DOES NOT MOVE FRAME BY FRAME OR DOES NOT END', JSON.stringify([hq.size, s.m1on, M.len([0, 1, 2, 3, 4])]));
    bad = ''; const nm = new Set(), cats = [0, 0, 0]; for (const sx of [0, 1]) {
      const Q = M.pose(1000, sx), seen = new Set([hash(labHuman(Q))]);
      M.styles.forEach((S, st) => {
        const E = S.e[S.mi], q = [st], r = M.at(120 + E.o + E.t[0] + E.t[1] + 1, q), P = M.apply(Q, r), rg = M.rig(P), a = rg.arms[S.a]; if (sx === 0) { nm.add(S.n); cats[S.c]++; }
        if (r.k !== 0 || r.ph !== 2 || r.a !== S.a) bad += ` ${sx}/${st}/phase`; if (a.h[0] < rg.Sh[0] + 6 || a.h[0] > 70 || a.h[1] < 4 || a.h[1] > 99) bad += ` ${sx}/${st}/fist ${a.h.map(Math.round)}`;
        const h = hash(labHuman(P)); if (seen.has(h)) bad += ` ${sx}/${st}/same`; seen.add(h); const w = M.at(121, q); if (w.ph !== 0 || w.a !== S.a) bad += ` ${sx}/${st}/wind`;
        if (new Set(S.e.map(z => z.o + ':' + z.a)).size !== S.e.length || S.K.length < 4 || S.K[0].t !== 0 || S.K[S.K.length - 1].t !== S.D || S.K.some((z, i) => i && !(z.t > S.K[i - 1].t)) || S.K.some(z => Object.values(z).some(v => !isFinite(v)) || z.dp < 0 || z.dp > 14 || z.jy < 0 || z.jy > 8 || z.bx < 0) || S.e.some(z => z.t.length !== 4 || z.t.some(v => !(v > 0)))) bad += ` ${sx}/${st}/numbers`;
        for (let t = 0; t <= M.len(q); t += 70) { const d = px(labHuman(M.apply(Q, M.at(t, q)))); for (let x = 0; x < 72; x++) if (d[x * 4 + 3] > 40) { bad += ` ${sx}/${st}/top ${t}`; break; } for (let y = 0; y < 104; y++) if (d[(y * 72 + 71) * 4 + 3] > 40 || d[y * 72 * 4 + 3] > 40) { bad += ` ${sx}/${st}/side ${t}`; break; } }      // (the whole punch stays inside the picture)
      });
    }
    scT(bad === '' && M.styles.length === 25 && nm.size === 25 && cats.join() === '11,7,7' && M.styles[0].n === 'RIGHT HOOK', 'A PUNCH DOES NOT HAVE ITS OWN ANIMATION (25 PUNCHES: THE FIST DOES NOT REACH OUT, LOOKS LIKE ANOTHER PUNCH, OR LEAVES THE PICTURE)', bad + ' ' + cats.join());
    { const id = n => M.styles.findIndex(z => z.n === n), hh = (st, i) => { const E = M.styles[st].e[i]; return M.at(120 + E.o + E.t[0] + E.t[1] + 1, [st]); }, Q = M.pose(1000, 0), tc = document.createElement('canvas'); tc.width = 72; tc.height = 104; const tg = tc.getContext('2d'); let fb = '';
      const two = [id('ONE-TWO'), id('DOUBLE JAB')].every(st => { const a = hh(st, 0), b = hh(st, 1); return a.en.some(e => e.i === 0 && e.ph === 2) && !a.en.some(e => e.i === 1 && e.ph >= 2) && b.en.some(e => e.i === 1 && e.ph === 2) && !b.en.some(e => e.i === 0 && e.ph === 2); });
      const both = [id('DOUBLE PALM'), id('DOUBLE SLAM'), id('GROUND POUND')].every(st => { const r = hh(st, 1); return r.arms[0] && r.arms[1]; });
      const rd = hh(id('DRAGON FIST'), 0), pS = M.apply(Q, hh(id('SUPERMAN PUNCH'), 0)), pG = M.apply(Q, hh(id('GROUND POUND'), 1)), pD = M.apply(Q, hh(id('DOUBLE SLAM'), 1));
      scT(two && both && rd.b.jy > 4 && pS.dy < -5 && pS.legs[0].ay < Q.legs[0].ay - 5 && pG.dy > 9 && pD.dy > 2 && solid(labHuman(pG)) > 600 && solid(labHuman(pS)) > 600, 'A TWO-HIT PUNCH, A TWO-ARM PUNCH, A LEAP OR A CROUCH DOES NOT WORK (ONE-TWO, DOUBLE JAB, DOUBLE PALM, SLAM, SUPERMAN, GROUND POUND)', JSON.stringify([two, both, rd.b.jy, pS.dy, pG.dy, pD.dy]));
      M.styles.forEach((S, st) => { const E = S.e[S.mi]; M.st.seq = [st]; for (const [nn, t] of [['trail', 120 + E.o + E.t[0] + E.t[1] * 0.6], ['spark', 120 + E.o + E.t[0] + E.t[1] + 6]]) { tg.clearRect(0, 0, 72, 104); M.fx(tg, Q, M.at(t, [st]), t); const d = px(tc); let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; if (n < 4) fb += ` ${st}/${nn}`; } }); M.st.seq = [];
      scT(fb === '', 'A PUNCH HAS NO SWOOSH OR NO FLASH WHERE IT LANDS', fb); }
    { const Q = M.pose(1000, 0), N = 16, sg = M.styles.map((S, st) => { const v = []; for (let i = 1; i <= N; i++) { const g = M.rig(M.apply(Q, M.at(120 + S.D * i / (N + 1), [st]))); v.push([...g.arms[0].h, ...g.arms[1].h, ...g.hd, ...g.P, ...g.legs.flatMap(l => [l.ax, l.ay, ...l.K])]); } return v; }); let al = '';
      for (let a = 0; a < sg.length; a++) for (let b = a + 1; b < sg.length; b++) { let n = 0, m = 0; for (let i = 0; i < N; i++) { const d = Math.max(...sg[a][i].map((x, j) => Math.abs(x - sg[b][i][j]))); if (d > 1.5) n++; m += d; } if (n < 10 || m / N < 3) al += ` ${M.styles[a].n}/${M.styles[b].n}:${n}`; }      // (16 moments of each punch: the hands, the head, the hip, the feet and the knees; two punches must differ by more than 1.5 pixels at 10 of them)
      scT(al === '', 'TWO PUNCHES MOVE ALMOST THE SAME (EVERY PUNCH MUST HAVE ITS OWN ARMS, FEET, HEAD AND BODY)', al); }
    scT(bad === '' && M.at(0, [0]).k === -1 && M.at(M.len([0]) - 1, [0]).g < 0.1 && M.at(M.len([0]) - 1, [0]).k === -1, 'A PUNCH DOES NOT HAVE ITS OWN ANIMATION (THE FIST DOES NOT REACH OUT, LOOKS LIKE ANOTHER PUNCH, OR LEAVES THE PICTURE)', bad);
    { const keep = localStorage.getItem('js_lab2'); localStorage.setItem('js_lab2', JSON.stringify({ ...sv(), m1n: 9, m1s: [3, 99, 'x', 1] })); labLoad(); const a1 = LAB.m1n + '/' + LAB.m1s.join(); localStorage.setItem('js_lab2', JSON.stringify({ ...sv(), m1n: 3, m1s: [4, 4, 4, 4, 4] })); labLoad(); const a2 = LAB.m1n + '/' + LAB.m1s.join(); localStorage.setItem('js_lab2', keep); labLoad(); labSync(); scT(a1 === '4/0,1,2,1,4' && a2 === '3/0,4,4,4,4', 'A WRONG M1 CHOICE IN THE STORAGE IS NOT MADE RIGHT (THE FIRST PUNCH MUST BE THE RIGHT HOOK)', a1 + ' ' + a2); }
    LAB.m1n = 4; LAB.m1s = [0, 1, 2, 3, 4]; labSave(); $('labBack').click(); await scFrames(2); s = ml();
    scT(s.step === 0 && vis('labT') && vis('labList') && !vis('labPow') && vis('labSex') && vis('labCols') && s.go === 'CONTINUE' && s.back === 'BACK' && s.m1h === 'CURSED LAB' && !s.m1on, 'BACK TO DESIGN DOES NOT BRING THE DESIGN SCREEN BACK', JSON.stringify(s));
    LAB.fc[0] = [0, 0, 0, 0, 0, 0]; LAB.bd[0] = [1, 1, 1, 2, 2, 2]; labSave(); $('labT0').click(); await scFrames(2);      // (his plain face and body again for the rest of the test)
    await look('CURSED LAB, THE WOMAN', '#lab', () => $('labSex').click()); s = window.__lab(); $('labT0').click(); await scFrames(2); s = window.__lab(); c = cnt(); const hw = heads();
    scT(s.sex === 1 && s.cap === 'TOKYO UNIFORM' && s.cl.join() === '20,0' && s.cap2 === 'STRAIGHT LONG / DARK BROWN' && s.cap3 === 'LIGHT SKIN' && s.btn === 'SWITCH TO MAN' && s.n === 40 && c[0] > 700 && c[1] < 30 && new Set(hw).size === 40 && hw.every(h => !hm.includes(h)) && sv().sex === 1 && sv().hs.join() === '6,5' && sv().sk.join() === '7,2', 'THE SWITCH DOES NOT SHOW THE YOUNG WOMAN AND HER 40 HAIRSTYLES', JSON.stringify([s, c, localStorage.getItem('js_lab2')]));
    $('labList').children[12].click(); $('labCh').children[9].click(); $('labC1').click(); $('labCs').children[3].click(); $('labT1').click(); await scFrames(2);
    scT(window.__lab().n === 13 && [...$('labList').children].slice(1).map(b => b.firstChild).every(cv => solid(cv) > 500), 'THE EXTRAS OF HER ARE NOT 12 PICTURES', '');
    $('labList').children[1].click(); $('labList').children[12].click(); $('labList').children[7].click(); await scFrames(2); s = window.__lab();
    scT(s.ex[1] === 1 + 2048 + 64 && s.cap3 === 'OLIVE SKIN / 3 EXTRAS' && s.hs.join() === '6,12' && s.hc.join() === '8,9' && s.sk.join() === '7,3', 'HER HAIR, COLOUR, SKIN AND EXTRAS DO NOT STAY HERS (HIS ARE KEPT SEPARATE)', JSON.stringify(s));
    $('labT2').click(); window.__lab.flush(); s = window.__lab(); const cw = heads();
    scT(s.tab === 2 && s.n === 40 && new Set(cw).size === 40 && cw.every(h => !cm.includes(h)) && [...$('labList').children].map(b => b.textContent).join() === LABOW.map(e => e[0]).join() && $('labList').children[0].classList.contains('on'), 'THE CLOTHES TAB DOES NOT SHOW THE 40 OUTFITS OF HER', JSON.stringify([s, cw]));
    $('labList').children[10].click(); await scFrames(2); s = window.__lab(); c = cnt();
    scT(s.cl.join() === '20,10' && s.cap === 'PINK TOP' && c[1] > 30, 'THE PINK TOP OF HER OLD LOOK DOES NOT DRAW PINK', JSON.stringify([s, c]));
    $('labList').children[9].click(); await scFrames(2); s = window.__lab();
    scT(s.cl.join() === '20,9' && s.cap === 'SHRINE MAIDEN' && sv().cl.join() === '20,9', 'HER OUTFIT DOES NOT STAY HERS (HIS IS KEPT SEPARATE)', JSON.stringify([s, localStorage.getItem('js_lab2')]));
    $('labT4').click(); window.__lab.flush(); it(2).click(); it(21).click(); await scFrames(2); s = window.__lab();
    scT(s.tab === 4 && s.fc[1].join() === '2,5,0,0,0,0' && s.fc[0].join() === '0,0,0,0,0,0' && sv().fc[1].join() === '2,5,0,0,0,0', 'HER FACE DOES NOT STAY HERS (HIS IS KEPT SEPARATE)', JSON.stringify(s.fc));
    $('labT5').click(); window.__lab.flush(); it(4).click(); it(18).click(); await scFrames(2); s = window.__lab();
    scT(s.tab === 5 && s.n === 33 && s.bd[1].join() === '4,2,1,2,2,2' && s.bd[0].join() === '1,1,1,2,2,2' && sv().bd[1].join() === '4,2,1,2,2,2' && solid($('labPv')) > 700, 'HER BODY DOES NOT STAY HERS (HIS IS KEPT SEPARATE)', JSON.stringify(s.bd));
    $('labGo').click(); await scFrames(2, null, 100); LABPW.t0 = null; await scFrames(1, null, 100); $('labUse').click(); await scFrames(22, null, 100); s = window.__lab(); scT(s.sex === 1 && s.pw === 'active' && vio() >= 8 && solid($('labPv')) > 700, 'SHADOW SUMMON DOES NOT WORK FOR HER (NO SHADOWS ON THE PICTURE)', JSON.stringify([s.sex, s.pw, vio()]));
    $('labBack').click(); $('labBack').click(); await scFrames(2); scT(!$('lab').classList.contains('on'), 'BACK TWICE DOES NOT LEAVE THE LAB', ''); $('labMode').click(); await scFrames(2); s = window.__lab();
    scT($('lab').classList.contains('on') && s.sex === 1 && s.cl.join() === '20,9' && s.cap === 'SHRINE MAIDEN' && s.hs.join() === '6,12' && s.hc.join() === '8,9' && s.sk.join() === '7,3' && s.ex.join() === '0,2113' && s.tab === 0 && s.ctab === 0 && s.cap2 === 'LOW PONYTAIL / PINK' && s.cap3 === 'OLIVE SKIN / 3 EXTRAS' && $('labList').querySelector('.on').dataset.i === '12', 'THE CHOICE IS NOT KEPT WHEN HE LEAVES AND COMES BACK', JSON.stringify(s));
    scT(hash(labHuman(labPose(0, 1))) !== hash(labHuman(labPose(650, 1))) && hash(labHuman({ ...labPose(1000, 0), ex: 'blink' })) !== hash(labHuman(labPose(1000, 0))), 'THE HUMAN DOES NOT BREATHE OR BLINK', '');
    bad = ''; for (const sx of [0, 1]) for (const [hc, sk] of [[1, 2], [4, 7], [5, 0], [7, 10], [12, 13]]) { const seen = new Set(); for (let hs = 0; hs < 40; hs++) { const b = body(sx, { hs, hc, sk }), t = labThumb({ sx, hs, hc, sk, xm: 0 }); seen.add(hash(b)); if (solid(b) < 700 || solid(t) < 500) bad += ` ${sx}/${hs}/${hc}/${sk}`; } if (seen.size !== 40) bad += ` same bodies ${sx}/${hc}/${sk}`; }
    scT(bad === '', 'A HAIRSTYLE DRAWS NOTHING OR LOOKS LIKE ANOTHER ON HIS BODY', bad);
    bad = ''; for (const sx of [0, 1]) for (const [hs, sk] of [[4, 2], [9, 7], [25, 0]]) { const base = hash(body(sx, { hs, hc: 1, sk })), seen = new Set([base]); for (let i = 0; i < 12; i++) { const h = hash(body(sx, { hs, hc: 1, sk, xm: 1 << i })); seen.add(h); if (h === base) bad += ` ${sx}/${hs}/${sk}/${i} nothing`; } if (seen.size !== 13) bad += ` same extras ${sx}/${hs}/${sk}`; }
    scT(bad === '', 'AN EXTRA DRAWS NOTHING OR LOOKS LIKE ANOTHER ON HIS BODY', bad);
    bad = ''; for (const sx of [0, 1]) for (const [hs, hc, sk] of [[4, 1, 2], [9, 5, 7]]) { const seen = new Set(); for (let cl = 0; cl < 40; cl++) { const b = body(sx, { hs, hc, sk, cl }); seen.add(hash(b)); if (solid(b) < 700) bad += ` ${sx}/${cl}`; } if (seen.size !== 40) bad += ` same outfits ${sx}/${hs}/${sk}`; }
    scT(bad === '', 'AN OUTFIT DRAWS NOTHING OR LOOKS LIKE ANOTHER ON HIS BODY', bad);
    bad = ''; for (const sx of [0, 1]) for (const cl of [0, 20, 30]) { const X = sx ? LABXW : LABXM, base = hash(body(sx, { cl })), seen = new Set([base]); for (let i = LABNH; i < X.length; i++) { const h = hash(body(sx, { cl, xm: 1 << i })); seen.add(h); if (h === base) bad += ` ${sx}/${cl}/${i} nothing`; } if (seen.size !== X.length - LABNH + 1) bad += ` same gear ${sx}/${cl}`; }
    scT(bad === '' && [0, 1].every(sx => hash(labThumb({ sx, hs: 4, hc: 1, sk: 2, xm: 1 << 13 })) === hash(labThumb({ sx, hs: 4, hc: 1, sk: 2, xm: 0 }))), 'A PIECE OF GEAR DRAWS NOTHING, LOOKS LIKE ANOTHER ON HIS BODY OR IS DRAWN ON THE HEADS OF THE LIST', bad);
    try { localStorage.setItem('js_lab2', '{"sex":1,"hs":[99,"x"],"hc":[-1,5],"sk":[99,-3],"ex":[-1,"x"],"cl":[99,"x"]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.sex === 1 && s.hs.join() === '4,5' && s.hc.join() === '1,5' && s.sk.join() === '2,2' && s.ex.join() === '0,0' && s.cl.join() === '0,0', 'A BROKEN SAVE IS NOT REPLACED BY THE PLAIN CHOICES', JSON.stringify(s));
    try { localStorage.setItem('js_lab2', '{"sex":0,"hs":[39,39],"hc":[12,12],"sk":[13,13],"ex":[4095,12],"cl":[39,39]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.hs.join() === '39,39' && s.hc.join() === '12,12' && s.sk.join() === '13,13' && s.ex.join() === '1153,12' && s.cl.join() === '39,39', 'THE LAST HAIRSTYLE, COLOUR, SKIN AND OUTFIT OR TWO EXTRAS OF A GROUP IN A SAVE ARE NOT HANDLED', JSON.stringify(s));
    try { localStorage.setItem('js_lab2', '{"sex":0,"hs":[4,5],"hc":[1,1],"sk":[2,2],"ex":[12288,33554432],"cl":[-1,40]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.ex.join() === '4096,0' && s.cl.join() === '0,0', 'TWO COATS IN A SAVE, A MASK THAT IS TOO BIG OR AN OUTFIT THAT DOES NOT EXIST ARE NOT HANDLED', JSON.stringify(s));
    try { localStorage.setItem('js_lab2', '{"sex":1,"fc":[[99,0,-1,"x",5,50],[0,1,2,3,4,5]],"bd":[[9,9,9,9,9,9],[4,2,3,4,4,4]]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.fc[0].join() === '0,0,0,0,5,0' && s.fc[1].join() === '0,1,2,3,4,5' && s.bd[0].join() === '1,1,1,2,2,2' && s.bd[1].join() === '4,2,3,4,4,4', 'A BROKEN FACE OR BODY IN A SAVE IS NOT REPLACED NUMBER BY NUMBER BY THE PLAIN ONES', JSON.stringify([s.fc, s.bd]));
    try { localStorage.setItem('js_lab2', '{"sex":0,"fc":[[11,7,7,10,11,9],[11,7,7,10,11,9]],"bd":[[4,2,3,4,4,4],[4,2,3,4,4,4]]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.fc.every(a => a.join() === '11,7,7,10,11,9') && s.bd.every(a => a.join() === '4,2,3,4,4,4'), 'THE LAST FACE AND BODY STEPS IN A SAVE ARE NOT HANDLED', JSON.stringify([s.fc, s.bd]));
    try { localStorage.setItem('js_lab2', '{"sex":0,"fc":5,"bd":[[0,2],"x"]}'); } catch { /* the storage is blocked */ } labLoad(); s = window.__lab();
    scT(s.fc.every(a => a.join() === '0,0,0,0,0,0') && s.bd[0].join() === '0,2,1,2,2,2' && s.bd[1].join() === '1,1,1,2,2,2', 'A FACE OR BODY THAT IS NOT A LIST IN A SAVE IS NOT HANDLED', JSON.stringify([s.fc, s.bd]));
    $('labBack').click(); await scFrames(2); scT($('modes').classList.contains('on') && !$('lab').classList.contains('on'), 'BACK DOES NOT LEAVE THE CURSED LAB', '');
    scT(localStorage.getItem('js_lab') === null, 'THE FIGHTERS OF THE OLD LAB ARE STILL SAVED', '');
    try { if (lk === null) localStorage.removeItem('js_lab2'); else localStorage.setItem('js_lab2', lk); } catch { /* the storage is blocked */ } labLoad(); show('modes');
  }
  await look('WI-FI SETUP', '#lan', () => show('lan')); await look('WI-FI FIGHTER', '#lanSel', () => show('lansel'));
  await look('UPDATE LOG', '#ulog', () => { show('title'); $('logBtn').click(); }); await look('CODES', '#codes', () => { show('title'); $('codeBtn').click(); });
  await look('SETTINGS', '#mset', () => { show('title'); $('msBtn').click(); });
  for (let i = 0; i < MSP.length; i++) await look('SETTINGS PAGE ' + MSP[i].n, '#mset', () => { msPage = i; msBuild(); });
  for (let i = 0; i < 5; i++) await look('PAUSE SETTINGS TAB ' + (i + 1), '#settings', () => { show('modes'); $('settings').classList.add('on'); setTab(i); });
  $('settings').classList.remove('on'); show('title');
  await look('RESULT SCREEN', '#vsres', () => { show('modes'); $('vsres').classList.add('on'); }); $('vsres').classList.remove('on');
  await look('PAUSE SCREEN', '#pause', () => { show('modes'); $('pause').classList.add('on'); }); $('pause').classList.remove('on');
  show('title');
}

// ---------------------------------------------------------------- FIGHTERS: all 7, free play and versus, played at random
async function scSeg(label, start, frames, seed, hud) {      // one fight: start it, play it at random, check it, leave it; false = the scan must stop
  SC.say = label; const go = () => { try { start(); } catch (e) { scErr(e, label + ' START'); } }; go();
  if (state !== 'play') { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const p = scPlayer(seed); let over = 0, shot = false;
  const ok = await scFrames(frames, i => {
    p.step(); if (i % 6 === 0) scCheck();
    if (hud && !shot && i === 40) { shot = true; for (const s of scAudit(document.body).slice(0, 4)) scNote('warn', label + ': ' + s, innerWidth + 'X' + innerHeight); }
    if (state !== 'play') { scNote('warn', 'THE FIGHT LEFT THE FIGHT SCREEN BY ITSELF: ' + label, 'STATE ' + state); go(); }
    else if (vs && vs.ph === 'over' && ++over > 50) { over = 0; go(); }
  });
  p.end(); scCheck(); show('title'); return ok;
}
async function scRound(r) {      // one round of random fights: every fighter in free play and in a versus match; round 0 is the pass every scan makes, the later rounds use the time that is left (other enemies, behaviours, GRAPHIC DAMAGE settings, grades)
  const FOE = ['yuji', 'verity', 'cat', 'freddy', 'gojo', 'cu3', 'cu4', 'cu5'];      // (v1.189 Sukuna and Ryu fight on both sides; v1.208 Iron Man is an enemy too)
  for (let i = 0; i < SC_WHO.length; i++) {
    const w = SC_WHO[i], f1 = w === 'yuji' && !r ? 'cat' : FOE[(i + r) % FOE.length], f2 = FOE[(i + 2 * r + 1) % FOE.length], n = (i + r) % 3;
    if (!(await scSeg(SC_NAME[w] + ' IN FREE PLAY' + (r ? ' (ROUND ' + (r + 1) + ')' : ''), () => { SET.gore = n; Object.assign(TR, { beh: [1, 2, 4, 5, 3][(i + r) % 5], ehp: n, php: 0, pce: 0 }); startPractice(w, f1); }, r ? 220 : 100, i + 1 + r * 17, !r))) return false;
    if (!(await scSeg(SC_NAME[w] + ' AGAINST ' + (SC_NAME[f2] || f2.toUpperCase()) + (r ? ' (ROUND ' + (r + 1) + ')' : ''), () => { SET.gore = (n + 1) % 3; vsPick.me = w; vsPick.foe = f2; startMatch(r ? (i + r) % 4 : 2); }, r ? 300 : 160, i + 31 + r * 17))) return false;
    if (!r) scCov('FIGHTERS', 1, 0);
  }
  return true;
}
async function scShr() {      // v1.276 THE SHRINE ON VERITY: one cut of the shrine takes half of what it takes from the others (1% = 5 of 1000 for Verity) and tears two of his limbs off in the picture (the mask), which are whole again a few frames later
  const label = 'SHRINE ON VERITY'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice('cu3', 'verity'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 60; d.vx = 0; TR.xHold = d.x;
  if (!(await scFrames(4))) return false;
  const hp0 = d.hp; suDomTick(pnow()); scT(Math.abs(hp0 - d.hp - 5) < 0.01, label + ': A CUT DID NOT TAKE HALF OF THE USUAL 1% FROM VERITY', 'TOOK ' + (hp0 - d.hp));
  shrShred('f', pnow()); const m = goreMask(GB.f) & 15; scT(m !== 0 && GB.f.pend.length > 0, label + ': THE SHRINE DID NOT TEAR HIS LIMBS OFF', 'MASK ' + m + ', PIECES ' + GB.f.pend.length);
  if (!(await scFrames(6))) return false; scT((goreMask(GB.f) & 15) === 0 && GB.f.st.an === 0 && GB.f.st.lf === 0, label + ': HIS LIMBS DID NOT GROW BACK AT ONCE', 'MASK ' + (goreMask(GB.f) & 15));
  show('title'); return true;
}
async function scGb() {      // v1.274 GAMBIT: 83 pictures (16 idle, 10 walk, 12 jump, 5 crouch, 12 crouch idle, 5 crouch jump spring, 5 jump-to-crouch landing, 3 x 6 punches); the stick and the ATTACK button (his M1: RIGHT HOOK, LEFT JAB, BACKFIST) are on and every other button is hidden; he walks, jumps (purple burst on take-off and landing), crouches (S / C, and he cannot walk crouched), crouch-jumps and lands INTO a crouch; every other key (attack, dash, block, the powers) does nothing
  const label = 'GAMBIT WALKS, JUMPS, CROUCHES AND PUNCHES'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice('cu7', 'gojo'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const g = CU_GAME[7], d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 200; d.vx = 0; TR.xHold = d.x;
  scT(!!g && g.frames.length === 16 && g.walk.length === 10 && g.jump.length === 12 && g.cr.length === 5 && g.ci.length === 12 && g.cj.length === 5 && g.jc.length === 5 && [].concat(g.frames, g.walk, g.jump, g.cr, g.ci, g.cj, g.jc).every(c => c.width === 64 && c.height === 64) && g.atk.length === 3 && g.atk.every(a => a.length === 6) && g.rdy.join() === '0,1,2' && g.an.join() === 'RIGHT HOOK,LEFT JAB,BACKFIST' && g.ev.every(l => l.length === 1 && l[0].d > 0) && g.bl.length === 6 && g.df.length === 8 && g.db.length === 0 && !g.wbk && !g.cwk && g.st.cw === 0, label + ': HIS PICTURES ARE NOT THERE (OR HE HAS A WALK BACK OR A CROUCH WALK)', '');
  const vis = i => getComputedStyle($(i)).visibility;
  scT(vs.me === 'cu7' && NAMES.cu7 === 'GAMBIT' && document.body.classList.contains('gb') && vis('pad') === 'visible' && vis('joy') === 'visible' && vis('atk') === 'visible' && vis('blk') === 'visible' && vis('dash') === 'visible' && vis('lap') === 'visible' && vis('ce') === 'visible' && vis('dom') === 'visible' && vis('fat') === 'visible' && vis('sns') === 'hidden', label + ': THE STICK, ATTACK, BLOCK, DASH, BLUE, MODE, THE ULTIMATE (DOMAIN) AND THE FATALITY SHOULD BE ON AND EVERY OTHER BUTTON HIDDEN', '');
  const x0 = wx; let did = 0;
  const walkFrames = async (key, n) => { scKey(key, true); const ok = await scFrames(n, () => { if (cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand') did++; }); scKey(key, false); return ok; };
  if (!(await walkFrames('KeyD', 40))) return false; const x1 = wx; scT(x1 - x0 > 10, label + ': HE DID NOT WALK FORWARD', 'MOVED ' + (x1 - x0));
  if (!(await walkFrames('KeyA', 40))) return false; scT(x1 - wx > 10, label + ': HE DID NOT WALK BACK', 'MOVED ' + (x1 - wx));
  scT(did === 0, label + ': HE CROUCHED, BLOCKED, DASHED OR ATTACKED WHILE WALKING', 'FRAMES ' + did);
  const jump = async (cb) => { let high = 0, rings = 0, landed = false; const ran = await scFrames(80, i => { if (i === 0) jumpReq = true; if (cb) cb(i); if (gojoLift > high) high = gojoLift; if (gbRings.length > rings) rings = gbRings.length; if (i > 10 && cuJumpAt < 0) landed = true; }); return { ran, high, rings, landed }; };
  const J = await jump(); if (!J.ran) return false;
  scT(J.high >= 10 && J.landed, label + ': THE JUMP WAS NOT A JUMP', 'HIGH ' + J.high + ', LANDED ' + J.landed);
  scT(J.rings >= 1, label + ': NO PURPLE AURA WHEN HE JUMPED', 'RINGS ' + J.rings);
  scT(stance === 'stand', label + ': A PLAIN JUMP LEFT HIM CROUCHED', 'STANCE ' + stance);
  // CROUCH: S (a tap) goes down, he stays down on the crouch idle, he cannot walk crouched, a second tap stands him up
  const tap = async (key, n) => { scKey(key, true); const ok = await scFrames(2); scKey(key, false); return ok && await scFrames(n); };
  if (!(await tap('KeyS', 30))) return false; scT(stance === 'crouch', label + ': S DID NOT CROUCH HIM', 'STANCE ' + stance);
  const wc = wx, pic = new Set(); scKey('KeyD', true); const rc = await scFrames(30, () => { if (stance !== 'crouch') did++; }); scKey('KeyD', false); if (!rc) return false;
  scT(Math.abs(wx - wc) < 1 && stance === 'crouch', label + ': HE WALKED (OR STOOD UP) WHILE CROUCHED', 'MOVED ' + (wx - wc) + ', STANCE ' + stance);
  if (!(await tap('KeyS', 40))) return false; scT(stance === 'stand', label + ': A SECOND TAP DID NOT STAND HIM UP', 'STANCE ' + stance);
  // CROUCH JUMP: crouched, JUMP springs him up (the spring pictures) and he is standing in the air
  if (!(await tap('KeyS', 30))) return false; scT(stance === 'crouch', label + ': COULD NOT CROUCH FOR THE CROUCH JUMP', 'STANCE ' + stance);
  let spring = false; const CJ = await jump(() => { if (cuJumpC && cuJumpAt >= 0) spring = true; }); if (!CJ.ran) return false;
  scT(spring && CJ.high >= 10 && CJ.landed && stance === 'stand', label + ': THE CROUCH JUMP DID NOT SPRING UP', 'SPRING ' + spring + ', HIGH ' + CJ.high + ', LANDED ' + CJ.landed + ', STANCE ' + stance);
  // JUMP TO CROUCH: CROUCH pressed in the air makes the landing a crouch, with the landing pictures going
  let lc = false; const lc0 = gbLcAt; const JC = await jump(i => { if (i === 8) scKey('KeyS', true); if (i === 9) scKey('KeyS', false);      // (a scan frame is about 50 ms: the jump is over by frame 18)
     if (cuJumpAt < 0 && i > 10 && stance === 'crouch' && gbLcAt !== lc0) lc = true; }); if (!JC.ran) return false;
  scT(lc && stance === 'crouch', label + ': HE DID NOT LAND INTO A CROUCH', 'LANDING PICTURES ' + lc + ', STANCE ' + stance);
  if (!(await tap('KeyS', 40))) return false; scT(stance === 'stand', label + ': HE COULD NOT STAND UP AFTER THE CROUCH LANDING', 'STANCE ' + stance);
  // THE M1: three presses, one after the other: the RIGHT HOOK, the LEFT JAB, the BACKFIST, each one hurts the enemy next to him
  { d.x = wx + 24; d.vx = 0; TR.xHold = d.x; d.hp = d.max = 1000; const ks = []; let np = 0, was = -1, hits = 0, hp0 = d.hp;
    const ranP = await scFrames(60, i => { d.x = Math.max(d.x, wx + 22); TR.xHold = d.x; if (cuAtkAt >= 0 && was < 0 && ks[ks.length - 1] !== cuAtkK + ':' + np) ks.push(cuAtkK); was = cuAtkAt; if (cuAtkAt < 0 && np < 3 && i > 1) { atkReq = true; np++; } }); if (!ranP) return false;
    scT(ks.join() === '0,1,2' && d.hp < hp0 - 20, label + ': THE M1 COMBO DID NOT HIT WITH ITS THREE PUNCHES', 'PUNCHES ' + ks.join() + ', ENEMY ' + hp0 + ' > ' + d.hp);
    scT(stance === 'stand' && cuJumpAt < 0, label + ': HE WAS NOT STANDING AFTER THE COMBO', 'STANCE ' + stance); }
  // v1.302 CARDS MODE (the MODE button, key E): the buttons on the right give way to the arm stick, the pictures have no far arm, ten cards under the health bar; 2 s with the arm down charges them, lifting it grabs 3 (the tapped ones first), pull back and swerve forward throws one (6, 10 charged, 0.4 s between throws); E again puts everything back
  { d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.air = null; d.stunUntil = 0; TR.xHold = d.x; mvc.p = {}; hurtAt = -1; vs.hp = PHP; gbS = null; gbD = null; blkAt = blkEnd = -1; stance = 'stand'; if (!(await scFrames(20))) return false;
    const G7 = CU_GAME[7], visA = i => getComputedStyle($(i)).visibility, arm = (x, y) => { gbArm.id = 99; gbArm.x = x; gbArm.y = y; };
    scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); if (!(await scFrames(6))) return false;
    scT(gbCardsOn() && document.body.classList.contains('gbc') && G7.frames === G7.na.frames && G7.walk === G7.na.walk && getComputedStyle($('ajoy')).display === 'block' && visA('ce') === 'visible' && ['atk', 'blk', 'dash', 'lap'].every(i => visA(i) === 'hidden') && visA('joy') === 'visible' && gbCd.slots.join('') === '1111111111', label + ': CARDS MODE DID NOT PUT THE ARM STICK IN PLACE OF THE BUTTONS', 'ON ' + gbCardsOn() + ', DISPLAY ' + getComputedStyle($('ajoy')).display + ', SLOTS ' + gbCd.slots.join(''));
    scT(G7.na.frames.length === 16 && G7.na.walk.length === 10 && G7.na.jump.length === 12 && G7.na.cr.length === 5 && G7.na.ci.length === 12 && G7.na.cj.length === 5 && G7.na.jc.length === 5 && Object.values(G7.na).every(l => l.every(c => c.width === 64 && c.height === 64 && GB_SHM.has(c))), label + ': THE PICTURES WITHOUT THE FAR ARM ARE NOT ALL THERE', '');
    // the left stick still walks and jumps in Cards mode; attack, dash and block do nothing
    const w0 = wx; scKey('KeyD', true); if (!(await scFrames(20))) return false; scKey('KeyD', false); scT(wx - w0 > 8, label + ': HE DID NOT WALK IN CARDS MODE', 'MOVED ' + (wx - w0));
    let did2 = 0; for (const kk of ['KeyF', 'KeyB']) { scKey(kk, true); if (!(await scFrames(3, () => { if (cuAtkAt >= 0 || cuDash || blkAt >= 0 || gbS) did2++; }))) return false; scKey(kk, false); } scT(did2 === 0, label + ': A BUTTON MOVE WORKED IN CARDS MODE', 'FRAMES ' + did2);
    // 2 s with the arm down: charge (all ten cards charged)
    d.x = wx + 70; TR.xHold = d.x; arm(0, 1); if (!(await scFrames(20))) return false; scT(gbCd.chgP > 0.2 && gbCd.chgP < 1 && gbCd.slots.join('') === '1111111111', label + ': THE CHARGE DID NOT BUILD UP WHILE THE ARM WAS DOWN', 'P ' + gbCd.chgP); if (!(await scFrames(24))) return false;
    scT(gbCd.slots.join('') === '2222222222' && gbCd.hand.length === 0, label + ': TWO SECONDS WITH THE ARM DOWN DID NOT CHARGE THE TEN CARDS', 'SLOTS ' + gbCd.slots.join(''));
    // tap two cards (red outline), then lift the arm out: he grabs 3: the two tapped ones and one more
    const rc = $('game').getBoundingClientRect(), tapC = i => $('game').dispatchEvent(new PointerEvent('pointerdown', { clientX: rc.left + (6 + i * 9 + 3) * rc.width / VW, clientY: rc.top + 52 * rc.height / VH, bubbles: true }));
    tapC(4); tapC(7); scT(gbCd.sel.join() === '4,7', label + ': A TAP ON A CARD DID NOT GIVE IT A RED OUTLINE', 'SEL ' + gbCd.sel.join()); tapC(7); scT(gbCd.sel.join() === '4', label + ': A SECOND TAP DID NOT TAKE THE OUTLINE OFF', 'SEL ' + gbCd.sel.join()); tapC(7);
    arm(0.9, -0.3); if (!(await scFrames(5))) return false;
    scT(gbCd.hand.length === 3 && gbCd.hand.every(q => q === true) && gbCd.slots[4] === 0 && gbCd.slots[7] === 0 && gbCd.slots.filter(v => v).length === 7 && gbCd.sel.length === 0, label + ': LIFTING THE ARM DID NOT GRAB THREE CHARGED CARDS (THE TAPPED ONES FIRST)', 'HAND ' + gbCd.hand.length + ', SLOTS ' + gbCd.slots.join(''));
    // wind up (the stick back), swerve forward: one card flies and hits for 10 (charged); right away again: not yet (0.4 s)
    const hp0 = d.hp; arm(-1, 0); if (!(await scFrames(3))) return false; arm(1, -0.1); if (!(await scFrames(2))) return false; const n1 = gbCd.cards.length + (hp0 - d.hp > 0 ? 1 : 0);
    arm(-1, 0); if (!(await scFrames(1))) return false; arm(1, -0.1); await scFrames(1); const early = gbCd.hand.length;
    scT(n1 === 1 && gbCd.hand.length === 2 && early === 2, label + ': ONE WIND-UP AND SWERVE DID NOT THROW EXACTLY ONE CARD (OR THE 0.4 S WAIT FAILED)', 'CARDS ' + n1 + ', HAND ' + gbCd.hand.length);
    if (!(await scFrames(30))) return false; scT(hp0 - d.hp === 10, label + ': THE CHARGED CARD DID NOT HIT FOR 10', 'TOOK ' + (hp0 - d.hp));
    // an uncharged card does 6: a new set (mode off and on), grab, throw
    arm(0, 0); gbArm.id = null; if (!(await scFrames(3))) return false; for (let q = 0; q < 2; q++) { scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); await scFrames(3); } if (!(await scFrames(4))) return false;
    scT(!gbCardsOn() && !document.body.classList.contains('gbc') && G7.frames !== G7.na.frames && ['atk', 'blk', 'dash', 'lap'].every(i => visA(i) === 'visible') && getComputedStyle($('ajoy')).display === 'none', label + ': MODE AGAIN DID NOT PUT THE BUTTONS AND THE PICTURES BACK', 'ON ' + gbCardsOn());
    scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); if (!(await scFrames(4))) return false; d.hp = d.max = 1000; d.x = wx + 70; TR.xHold = d.x; arm(0.9, -0.2); if (!(await scFrames(6))) return false; const hp1 = d.hp;
    arm(-1, 0); if (!(await scFrames(3))) return false; arm(1, -0.1); if (!(await scFrames(40))) return false; scT(hp1 - d.hp === 6 && gbCd.hand.length === 2, label + ': AN UNCHARGED CARD DID NOT HIT FOR 6', 'TOOK ' + (hp1 - d.hp) + ', HAND ' + gbCd.hand.length);
    gbArm.id = null; gbArm.x = gbArm.y = 0; for (let q = 0; q < 2; q++) { scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); await scFrames(3); } if (!(await scFrames(6))) return false; scT(!gbCardsOn() && !gbRodOn(), label + ': CARDS MODE WAS STILL ON', ''); d.hp = d.max = 1000; d.x = wx + 200; TR.xHold = d.x; }
  // v1.304 CARDS: NOT AIMED (THEY GO WHERE THE STICK POINTS), STEERED AT ONCE BY THE ARM STICK (always 200 px/s), THEY CAN HIT HIM, AND A CARD THROWN IN THE AIR IS CAUGHT 0.12 S AFTER THE THROW AND RIDDEN
  { TR.php = 1; const G7 = CU_GAME[7], arm = (x, y) => { gbArm.id = 99; gbArm.x = x; gbArm.y = y; }, fresh = async (ex) => { gbArm.id = null; gbArm.x = gbArm.y = 0; gbS = null; hurtAt = -1; hurtEnd = -1e9; vs.hp = PHP; d.hp = d.max = 1000; d.x = wx + ex; d.vx = 0; d.air = null; d.stunUntil = 0; TR.xHold = d.x; return scFrames(20); };
    if (!(await fresh(110))) return false; scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); if (!(await scFrames(4))) return false;
    arm(0.9, -0.3); if (!(await scFrames(4))) return false; scT(gbCd.hand.length === 3, label + ': NO CARDS IN THE HAND FOR THE AIM TEST', 'HAND ' + gbCd.hand.length);
    arm(-1, 0); if (!(await scFrames(3))) return false; arm(1, -0.8); if (!(await scFrames(1))) return false; const c0 = gbCd.cards[0]; const hpA = d.hp;
    scT(!!c0 && c0.psi < -0.4 && c0.psi > -1.25, label + ': THE CARD DID NOT GO THE WAY THE STICK WAS FLICKED (UP), IT WAS AIMED AT THE ENEMY', 'PSI ' + (c0 && c0.psi.toFixed(3)));
    // steering at once: the stick pushed down turns it down, and the speed does not change
    arm(0, 1); const psi0 = c0.psi, sp = []; let lastP = null; const ranS = await scFrames(5, () => { const c = gbCd.cards[0]; if (!c) return; if (lastP) sp.push(Math.hypot(c.x - lastP[0], c.y - lastP[1]) / 0.05); lastP = [c.x, c.y]; }); if (!ranS) return false;
    scT(gbCd.cards.length === 0 || gbCd.cards[0].psi - psi0 > 0.8, label + ': THE ARM STICK DID NOT STEER THE CARD AT ONCE', 'PSI ' + psi0.toFixed(2) + ' > ' + (gbCd.cards[0] ? gbCd.cards[0].psi.toFixed(2) : 'hit'));
    scT(sp.length >= 2 && sp.every(v => v > 185 && v < 215), label + ': THE SPEED OF THE CARD CHANGED WHILE IT WAS STEERED (200 PX/S)', sp.map(v => v.toFixed(0)).join());
    // navigated: a card thrown up and forward and then steered down and forward comes down on the enemy and hits him (6 uncharged or 10 charged)
    arm(0, 0); if (!(await scFrames(30))) return false; arm(0.9, -0.3); if (!(await scFrames(3))) return false; const hpN = d.hp; arm(-1, 0); if (!(await scFrames(3))) return false; arm(1, -0.8); if (!(await scFrames(4))) return false; arm(1, 0.7); if (!(await scFrames(24))) return false;
    scT(hpN - d.hp === 6 || hpN - d.hp === 10, label + ': A CARD THROWN UP AND STEERED DOWN ONTO THE ENEMY DID NOT HIT HIM', 'TOOK ' + (hpN - d.hp) + ', HAND ' + gbCd.hand.length + ', CARDS ' + gbCd.cards.length);
    // a card that reaches him hurts him (6 uncharged) once it has been away 0.3 s (one is put next to him heading at him: steering a loop round to hit himself is a matter of skill)
    if (!(await scFrames(60))) return false; if (!(await fresh(320))) return false; gbCd.cards = []; gbCd.ctl = null; const hpS = vs.hp; let hurtSeen = false; gbCd.cards.push({ x: wx + 40, y: gy - 30, psi: Math.PI, chg: false, t0: pnow() - 500, air: false, armed: true, rx: 0, ry: 0 });
    if (!(await scFrames(12, () => { if (hurtAt >= 0) hurtSeen = true; }))) return false; scT(hurtSeen && vs.hp < hpS && hpS - vs.hp <= 20, label + ': A CARD THAT REACHED HIM DID NOT HURT HIM', 'HURT ' + hurtSeen + ', LOST ' + (hpS - vs.hp));
    gbCd.cards.push({ x: wx + 40, y: gy - 30, psi: Math.PI, chg: false, t0: pnow() - 100, air: false, armed: true, rx: 0, ry: 0 }); const hpT = vs.hp; hurtAt = -1; hurtEnd = -1e9; if (!(await scFrames(2))) return false; scT(vs.hp === hpT || gbCd.cards.length, label + ': A CARD HURT HIM IN ITS FIRST 0.3 S', '');
    // caught in the air: grab cards, jump, throw in the air, steer it back: he rides it, nothing hurts him, and he falls and lands when it is over
    arm(0, 0); gbArm.id = null; if (!(await fresh(320))) return false; gbCd.slots = Array(10).fill(1); gbCd.hand = []; gbCd.cards = []; gbCd.ctl = null; arm(0.9, -0.3); if (!(await scFrames(4))) return false; const x00 = wx;
    jumpReq = true; if (!(await scFrames(4))) return false; arm(-1, 0); if (!(await scFrames(2))) return false; arm(1, 0); if (!(await scFrames(1))) return false; const cA = gbCd.cards[gbCd.cards.length - 1]; scT(!!cA && cA.air === true, label + ': A CARD THROWN IN THE AIR WAS NOT MARKED AS CATCHABLE', 'AIR ' + (cA && cA.air) + ', LIFT ' + gojoLift);
    let rideAt = -1; let rode = false, hiR = 0, hpR = vs.hp, lost = 0, dMin = 99, dMax = 0, dn = 0, picOk = true, liftOk = true, cardUp = 0, cy0 = -1; if (!(await scFrames(150, i => { if (gbSOn() && gbS.kind === 'gbride') { rode = true; if (rideAt < 0) { rideAt = i; cy0 = gbS.y; } hiR = Math.max(hiR, gojoLift); arm(0, -1); picOk = picOk && (!gbS.fl || (gbS.fl.pic.width === 64 && gbS.fl.pic.height === 64)); if (i - rideAt >= 6 && !gbS.fl) picOk = false; liftOk = liftOk && gojoLift >= 0; cardUp = Math.max(cardUp, cy0 - gbS.y); if (i - rideAt >= 6) { dn++; const dd = Math.hypot(gbS.x - gbS.bx, gbS.y - gbS.by); dMin = Math.min(dMin, dd); dMax = Math.max(dMax, dd); } } lost = Math.max(lost, hpR - vs.hp); }))) return false;
    scT(rode && rideAt <= 6 && hiR >= 4 && lost === 0 && !gbS && gojoLift === 0 && Math.abs(wx - x00) > 10, label + ': HE DID NOT CATCH THE CARD RIGHT AFTER THROWING IT IN THE AIR, RIDE IT UNHURT AND LAND', 'RODE ' + rode + ' AFTER ' + rideAt + ' FRAMES, HIGH ' + hiR + ', LOST ' + lost + ', S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift);
    scT(dn >= 4 && dMin > 30 && dMax < 36 && picOk && liftOk, label + ': HE DID NOT HANG FROM THE CARD BY HIS ARM (33 PX BEHIND IT, TURNED PICTURE, NEVER BELOW THE FLOOR LINE)', 'FRAMES ' + dn + ', DIST ' + dMin.toFixed(1) + '-' + dMax.toFixed(1) + ', PIC ' + picOk + ', LIFT ' + liftOk);
    scT(cardUp > 12, label + ': THE ARM STICK DID NOT STEER THE CARD HE HOLDS', 'IT CLIMBED ' + cardUp.toFixed(1));
    // v1.306 the 3-card fan from below, the fallen card (physics, pick-up) and the circle: spin, toss, jump, kick
    { const rs = () => { gbCd.slots = Array(10).fill(1); gbCd.hand = []; gbCd.cards = []; gbCd.ctl = null; gbCd.fanAt = 0; gbCd.spinAt = 0; gbCd.nextAt = 0; gbCd.spin = null; gbCd.ca = gbCd.cum = 0; gbCd.cah = []; gbCd.cth = null; gbCd.wind = 0; gbCd.lowAt = -1e9; gbCd.pend = 0; };
      arm(0, 0); gbArm.id = null; if (!(await fresh(320))) return false; rs(); gbCd.hand = [false, false, false]; arm(-1, 0.5); if (!(await scFrames(4))) return false; arm(1, 0.5); if (!(await scFrames(2))) return false;
      const fc = gbCd.cards.slice(), g0 = fc[0] && fc[0].grp, p00 = fc.length ? fc[0].psi : 0; scT(fc.length === 3 && fc.every(c => c.grp === g0) && gbCd.hand.length === 0 && gbCd.fanAt > pnow() + 1500 && Math.abs((fc[2].psi - fc[0].psi) - 0.6) < 0.1, label + ': A THROW FROM BELOW DID NOT SEND THREE CARDS IN A FAN', 'CARDS ' + fc.length + ', HAND ' + gbCd.hand.length + ', SPREAD ' + (fc.length > 2 ? (fc[2].psi - fc[0].psi).toFixed(2) : '-'));
      arm(0, -1); if (!(await scFrames(10))) return false; const fc2 = gbCd.cards.filter(c => c.grp === g0); scT(fc2.length === 3 && fc2.every(c => c.psi < p00 - 0.3) && Math.abs((fc2[2].psi - fc2[0].psi) - 0.6) < 0.1, label + ': THE ARM STICK DID NOT STEER THE THREE CARDS OF THE FAN TOGETHER', 'N ' + fc2.length + ', PSI ' + fc2.map(c => c.psi.toFixed(2)).join('/'));
      rs(); gbCd.fanAt = pnow() + 3000; gbCd.hand = [false, false, false]; arm(-1, 0.5); if (!(await scFrames(4))) return false; arm(1, 0.5); if (!(await scFrames(2))) return false; scT(gbCd.cards.length === 1, label + ': A SECOND FAN CAME OUT BEFORE ITS 4 S WAIT WAS OVER (IT MUST BE A SINGLE CARD)', 'CARDS ' + gbCd.cards.length);
      // a card that missed falls: gravity, a bounce, it lies still; walking over it gives it back
      arm(0, 0); gbArm.id = null; if (!(await fresh(320))) return false; rs(); gbCd.slots[3] = 0; const fcd = { x: wx + 60, y: gy - 50, psi: 0, chg: false, t0: pnow() - 4100, air: false }; gbCd.cards.push(fcd);
      let bounced = false, vyMax = 0; if (!(await scFrames(70, () => { if (fcd.fall) { vyMax = Math.max(vyMax, fcd.vy); if (vyMax > 60 && fcd.vy < 0) bounced = true; } }))) return false;
      scT(fcd.fall && fcd.rest && bounced && Math.abs(fcd.y - (gy - 2)) < 1 && fcd.x > wx + 60 + 20, label + ': A MISSED CARD DID NOT FALL WITH PHYSICS (GRAVITY, BOUNCE, LIE STILL)', 'FALL ' + fcd.fall + ', REST ' + fcd.rest + ', BOUNCED ' + bounced + ', Y ' + (gy - fcd.y).toFixed(1) + ', DX ' + (fcd.x - wx).toFixed(0));
      const wx1 = wx; wx = fcd.x; if (!(await scFrames(3))) return false; wx = wx1 + 0; scT(!gbCd.cards.includes(fcd) && gbCd.slots[3] === 1, label + ': WALKING OVER A FALLEN CARD DID NOT GIVE IT BACK TO THE ROW', 'SLOT ' + gbCd.slots[3]);
      // the circle: a card is held out spinning, flicked up it is tossed, he jumps and kicks it forward
      arm(0, 0); gbArm.id = null; if (!(await fresh(150))) return false; rs(); gbCd.hand = [false]; arm(1, 0); if (!(await scFrames(1))) return false;
      for (let k = 1; k <= 8 && !gbCd.spin; k++) { const a = k * 0.9; arm(Math.cos(a), Math.sin(a)); if (!(await scFrames(1))) return false; }
      scT(!!gbCd.spin && gbCd.hand.length === 0 && gbCd.cards.length === 0 && gbCd.spinAt > pnow() + 3000, label + ': A FAST CIRCLE DID NOT HOLD OUT A SPINNING CARD (OR IT THREW ONE)', 'SPIN ' + !!gbCd.spin + ', HAND ' + gbCd.hand.length + ', CARDS ' + gbCd.cards.length);
      arm(0, 0); if (!(await scFrames(4))) return false; arm(0, -1); if (!(await scFrames(2))) return false; const tc = gbCd.cards.find(c => c.toss); scT(!!tc && !gbCd.spin, label + ': FLICKING THE STICK UP DID NOT TOSS THE SPINNING CARD', 'TOSS ' + !!tc);
      arm(0, 0); let kickAt = -1, hiK = 0, sawAk = false; const hpK = d.hp; if (!(await scFrames(60, i => { if (i === 2) jumpReq = true; hiK = Math.max(hiK, gojoLift); if (gbSOn() && gbS.kind === 'gbak') { sawAk = true; if (kickAt < 0) kickAt = i; } }))) return false;
      scT(sawAk && hiK > 6 && hpK - d.hp >= 12 && hpK - d.hp <= 20 && !gbS && gojoLift === 0, label + ': JUMPING TO THE TOSSED CARD DID NOT KICK IT FORWARD HARD (16 DAMAGE) AND LAND', 'KICK ' + sawAk + ' AT ' + kickAt + ', HIGH ' + hiK + ', DAMAGE ' + (hpK - d.hp) + ', S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift);
      // the same with the stick moving the way a finger moves it (a few frames per swing, arcs and straight lines): normal throw through the middle and over the top = 1 card; the swing from below (straight, low, or round the bottom) = the whole hand as a fan
      { const walk = async (pts, per = 2) => { let x0 = gbArm.x, y0 = gbArm.y; for (const [x1, y1] of pts) { for (let i = 1; i <= per; i++) { arm(x0 + (x1 - x0) * i / per, y0 + (y1 - y0) * i / per); if (!(await scFrames(1))) return false; } x0 = x1; y0 = y1; } return true; }, arcP = (a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * (i + 1) / n; return [Math.cos(a), Math.sin(a)]; });
        const tries = [['THROUGH THE MIDDLE', [0.9, 0], [[-1, 0]], [[1, 0]], 1], ['OVER THE TOP', [0.9, -0.2], arcP(-0.2, -Math.PI, 4), arcP(-Math.PI, -0.2, 4), 1], ['LOW AND STRAIGHT', [0.7, 0.3], [[-1, 0.45]], [[1, 0.45]], 3], ['ROUND THE BOTTOM', [-1, 0], [[-1, 0]], arcP(Math.PI, 0.2, 5), 3], ['FROM THE REST POSITION', [0, 1], [[-1, 0.4]], [[1, 0.5]], 3]];
        for (const [nm, st, wind, swing, want] of tries) {
          arm(0, 0); gbArm.id = null; if (!(await fresh(420))) return false; rs(); gbCd.hand = [false, false, false]; arm(st[0], st[1]); if (!(await scFrames(2))) return false;
          if (!(await walk(wind, 2))) return false; if (!(await scFrames(1))) return false; if (!(await walk(swing, 2))) return false; if (!(await scFrames(3))) return false;
          scT(gbCd.cards.length === want && gbCd.hand.length === 3 - want, label + ': A SWING ' + nm + ' DID NOT THROW ' + want + ' CARD(S)', 'CARDS ' + gbCd.cards.length + ', HAND ' + gbCd.hand.length);
        }
        // a circle (round the edge, about 1 s for a turn), then a flick up, then a jump = the kick
        arm(0, 0); gbArm.id = null; if (!(await fresh(150))) return false; rs(); gbCd.hand = [false, false]; arm(1, 0); if (!(await scFrames(2))) return false; if (!(await walk(arcP(0, Math.PI * 2.2, 14), 1))) return false;
        scT(!!gbCd.spin && gbCd.cards.length === 0, label + ': A CIRCLE OF THE FINGER (ROUND THE EDGE) DID NOT HOLD OUT A SPINNING CARD', 'SPIN ' + !!gbCd.spin + ', CARDS ' + gbCd.cards.length + ', CA ' + gbCd.ca.toFixed(2));
        arm(0, 0.3); if (!(await scFrames(4))) return false; await walk([[0, -1]], 2); const tc2 = gbCd.cards.find(c => c.toss); scT(!!tc2, label + ': A FLICK UP AFTER THE CIRCLE DID NOT TOSS THE CARD', 'TOSS ' + !!tc2);
        arm(0, 0); const hpQ = d.hp; let akQ = false, hiQ = 0, trQ = []; if (!(await scFrames(50, i => { if (i === 1) jumpReq = true; hiQ = Math.max(hiQ, gojoLift); if (gbSOn() && gbS.kind === 'gbak') akQ = true; if (i < 12) trQ.push(gbCd.cards.map(c => (c.toss ? 'T' : c.fall ? 'F' : c.spd ? 'K' : 'c') + Math.round(gy - c.y)).join('') + '/' + Math.round(gojoLift)); }))) return false; scT(hpQ - d.hp >= 12 && hpQ - d.hp <= 20, label + ': THE KICK AFTER A FINGER CIRCLE DID NOT HIT FOR 16', 'DAMAGE ' + (hpQ - d.hp) + ', KICK ' + akQ + ', HIGH ' + hiQ + ', ' + trQ.join(' '));
      }
    }
    gbArm.id = null; gbArm.x = gbArm.y = 0; for (let q = 0; q < 2; q++) { scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); await scFrames(3); } if (!(await scFrames(6))) return false; d.hp = d.max = 1000; d.x = wx + 200; TR.xHold = d.x; vs.hp = PHP; hurtAt = -1; TR.php = 0; }
    // v1.308 ROD MODE: MODE goes Normal -> Cards -> Rod -> Normal; in Rod mode only the jump (a vault), block, walk, crouch and idle are his
    { const G7 = CU_GAME[7], visA = i => getComputedStyle($(i)).visibility, key = async c => { scKey(c, true); await scFrames(2); scKey(c, false); await scFrames(4); }, bd = () => document.body.classList;
      TR.php = 0; gbS = null; gbD = null; gbArm.id = null; gbArm.x = gbArm.y = 0; stance = 'stand'; hurtAt = -1; vs.hp = PHP; blkAt = blkEnd = -1; d.hp = d.max = 1000; d.x = wx + 200; TR.xHold = d.x; if (!(await scFrames(12))) return false;
      await key('KeyE'); await key('KeyE'); if (!(await scFrames(4))) return false;
      scT(gbRodOn() && !gbCardsOn() && bd().contains('gbr') && !bd().contains('gbc') && G7.frames === G7.rd.frames && G7.walk === G7.rd.walk && G7.cr === G7.rd.cr && G7.ci === G7.rd.ci && G7.bl === G7.rd.bl && visA('lap') === 'hidden' && visA('dom') === 'hidden' && ['atk', 'dash', 'blk', 'ce'].every(i => visA(i) === 'visible') && getComputedStyle($('ajoy')).display === 'none', label + ': THE SECOND PRESS OF MODE DID NOT PUT HIM IN ROD MODE (PICTURES, BUTTONS)', 'ROD ' + gbRodOn() + ', CARDS ' + gbCardsOn() + ', ATK ' + visA('atk') + ', BLK ' + visA('blk'));
      scT(GB_RDM.size === 83 && [G7.frames[0], G7.frames[7], G7.walk[3], G7.bl[2], G7.cr[4], G7.ci[1], G7.rv[0], G7.rv[9], G7.rp[2]].every(c => GB_RDM.has(c) && c.width === 64 && c.height === 64) && G7.rv.length === 10 && G7.rp.length === 6, label + ': THE ROD PICTURES (OR THEIR ROD RECORDS) ARE NOT ALL THERE', 'RECORDS ' + GB_RDM.size);
      { const cv = document.createElement('canvas'); cv.width = cv.height = 64; let ok = true; for (const c of [G7.frames[0], G7.bl[3], G7.cr[4], G7.rv[4], G7.rp[0]]) { try { gbRodDraw(pnow(), 144, GB_RDM.get(c)); } catch (e) { ok = false; scErr(e, label + ' ROD DRAW'); } } scT(ok, label + ': DRAWING THE ROD FAILED', ''); }
      lpReq = true; domReq = true; if (!(await scFrames(4))) return false; scT(cuAtkAt < 0 && !cuDash && !gbS && !gbDOn() && !vs.gbUlt, label + ': BLUE OR THE ULTIMATE WORKED IN ROD MODE (THEY ARE OFF THERE)', 'ATK ' + cuAtkAt + ', S ' + (gbS && gbS.kind));
      blockHeld = true; if (!(await scFrames(3))) return false; const blk1 = blkAt >= 0; blockHeld = false; if (!(await scFrames(3))) return false; scT(blk1, label + ': BLOCK DID NOT WORK IN ROD MODE', '');
      crReq = true; if (!(await scFrames(9))) return false; const cr1 = stance; crReq = true; if (!(await scFrames(9))) return false; scT(cr1 === 'crouch' && stance === 'stand', label + ': CROUCH IN ROD MODE DID NOT GO DOWN AND UP', 'WENT ' + cr1 + ' THEN ' + stance);
      // v1.313 the rod's M1: a SLAM (10), then a LUNGE (12), then a slam again; the dash: smash the rod down, leap, slam (8 and a stun), 3.5 s wait
      { const near = () => { d.x = wx + 36; d.vx = 0; d.hp = d.max = 1000; TR.xHold = d.x; d.stunUntil = 0; }, seen = {}, hit = async () => { near(); if (!(await scFrames(3))) return null; atkReq = true; if (!(await scUntil(() => !gbS, 40, 100))) return null; return 1000 - d.hp; };
        near(); if (!(await scFrames(4))) return false; atkReq = true; if (!(await scFrames(3, () => { if (gbS) seen[gbS.kind + gbS.k] = 1; }))) return false; scT(seen.gbm10 && gbS && gbS.kind === 'gbm1', label + ': THE ATTACK IN ROD MODE DID NOT START A SLAM', 'S ' + (gbS && gbS.kind)); if (!(await scUntil(() => !gbS, 40, 100))) return false; const h1 = 1000 - d.hp; const n1 = gbM1.n;
        near(); atkReq = true; if (!(await scUntil(() => !!gbS, 12, 100))) return false; const k2 = gbS && gbS.k; if (!(await scUntil(() => !gbS, 40, 100))) return false; const h2 = 1000 - d.hp;
        scT(n1 === 0 && k2 === 1 && h1 >= 8 && h1 <= 12 && h2 >= 10 && h2 <= 14, label + ': THE ROD M1 WAS NOT A SLAM (10) AND THEN A LUNGE (12)', 'SLAM ' + h1 + ', NEXT ' + k2 + ', LUNGE ' + h2);
        if (!(await scFrames(30))) return false; near(); atkReq = true; if (!(await scUntil(() => !!gbS, 12, 100))) return false; scT(gbS.k === 0, label + ': THE ROD M1 DID NOT START OVER WITH A SLAM AFTER A PAUSE', 'K ' + gbS.k); if (!(await scUntil(() => !gbS, 40, 100))) return false;
        mvc.p = {}; if (!(await scFrames(4))) return false; d.x = wx + 90; d.vx = 0; d.hp = d.max = 1000; TR.xHold = d.x; d.stunUntil = 0; const w0 = wx; let hiD = 0; dashReq = true; if (!(await scFrames(3))) return false;
        for (let i = 0; i < 60 && gbS; i++) { if (!(await scFrames(1))) return false; hiD = Math.max(hiD, gojoLift); } const stunned = d.stunUntil > pnow(); scT(wx - w0 > 45 && wx - w0 < 80 && hiD >= 14 && gojoLift === 0 && 1000 - d.hp >= 6 && 1000 - d.hp <= 10 && stunned, label + ': THE ROD DASH DID NOT SMASH, LEAP FORWARD AND SLAM (8 DAMAGE AND A STUN)', 'MOVED ' + (wx - w0).toFixed(1) + ', HIGH ' + hiD + ', DAMAGE ' + (1000 - d.hp) + ', STUN ' + stunned);
        dashReq = true; if (!(await scFrames(4))) return false; scT(!gbS, label + ': THE ROD DASH CAME OUT AGAIN BEFORE ITS 3.5 S WAIT', 'S ' + (gbS && gbS.kind)); d.x = wx + 200; TR.xHold = d.x; d.hp = d.max = 1000; mvc.p = {}; }
      // the jump is a vault: plant, rise up the rod, perch crouched on its top (44 px), stay until the crouch
      const x0 = wx; let kinds = {}, hiV = 0; jumpReq = true; if (!(await scFrames(24, () => { if (gbS) kinds[gbS.kind] = 1; hiV = Math.max(hiV, gojoLift); }))) return false;
      scT(kinds.gbvault && gbS && gbS.kind === 'gbperch' && gojoLift === 44 && hiV >= 44 && hiV <= 46 && wx - x0 > 8 && wx - x0 < 16 && Math.abs(gbS.rx - (x0 + 15)) < 0.01, label + ': THE JUMP IN ROD MODE WAS NOT A VAULT UP TO THE TOP OF THE ROD', 'KINDS ' + Object.keys(kinds) + ', S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift + ', MOVED ' + (wx - x0).toFixed(1));
      if (!(await scFrames(64))) return false; scT(gbS && gbS.kind === 'gbperch' && gojoLift === 44, label + ': HE DID NOT STAY ON THE ROD FOR 4 SECONDS', 'S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift);
      crReq = true; if (!(await scFrames(30))) return false; scT(!gbS && gojoLift === 0 && stance === 'stand' && !!gbStub || (!gbS && gojoLift === 0 && stance === 'stand'), label + ': THE CROUCH DID NOT BRING HIM DOWN FROM THE ROD', 'S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift + ', STANCE ' + stance);
      jumpReq = true; if (!(await scFrames(24))) return false; stickDown = true; if (!(await scFrames(30))) return false; stickDown = false; scT(!gbS && gojoLift === 0, label + ': THE STICK DOWN DID NOT BRING HIM DOWN FROM THE ROD', 'S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift); if (!(await scFrames(10))) return false; if (stance !== 'stand') { crReq = true; if (!(await scFrames(9))) return false; }
      jumpReq = true; if (!(await scFrames(24))) return false; const hpP = vs.hp; hurtAt = pnow(); if (!(await scFrames(30))) return false; scT(!gbS && gojoLift === 0, label + ': A BLOW DID NOT KNOCK HIM OFF THE ROD', 'S ' + (gbS && gbS.kind) + ', LIFT ' + gojoLift);
      gbS = null; hurtAt = -1; vs.hp = PHP; await key('KeyE'); if (!(await scFrames(4))) return false;
      scT(!gbRodOn() && !gbCardsOn() && !bd().contains('gbr') && G7.frames === G7.std.frames && G7.bl === G7.std.bl && ['atk', 'blk', 'dash', 'lap'].every(i => visA(i) === 'visible'), label + ': THE THIRD PRESS OF MODE DID NOT PUT THE NORMAL MODE BACK', 'ROD ' + gbRodOn() + ', ATK ' + visA('atk'));
      // v1.313 THE ULTIMATE (DOMAIN, normal mode only): the rod comes out, the purple sun, the slam, the wave (70 damage, it can be jumped), once in each fight
      { d.x = wx + 150; d.vx = 0; d.hp = d.max = 1000; TR.xHold = d.x; d.stunUntil = 0; d.air = null; vs.gbUlt = false; if (!(await scFrames(4))) return false; const kinds = {}; let sun = false, waveSeen = false; domReq = true;
        if (!(await scFrames(60, () => { if (gbS) kinds[gbS.kind] = 1; if (gbWave) waveSeen = true; }))) return false; const loss = 1000 - d.hp;
        scT(kinds.gbult && waveSeen && vs.gbUlt === true && !gbS && loss >= 60 && loss <= 80, label + ': THE ULTIMATE DID NOT SEND A WAVE FOR 70 DAMAGE', 'KINDS ' + Object.keys(kinds) + ', WAVE ' + waveSeen + ', LOSS ' + loss + ', S ' + (gbS && gbS.kind));
        scT($('doml').innerHTML === 'ULTI<br>USED', label + ': THE ULTIMATE BUTTON DID NOT SAY IT WAS USED', $('doml').innerHTML);
        d.x = wx + 150; d.hp = d.max = 1000; d.stunUntil = 0; TR.xHold = d.x; domReq = true; if (!(await scFrames(8))) return false; scT(!gbS && d.hp === 1000, label + ': THE ULTIMATE WORKED A SECOND TIME IN ONE FIGHT', 'S ' + (gbS && gbS.kind));
        vs.gbUlt = false; d.x = wx + 150; d.vx = 0; d.hp = d.max = 1000; d.stunUntil = 0; TR.xHold = d.x; try { d.air = Object.assign(airMake(pnow(), 40, 0, AIR_G, 'up'), { hover: true }); } catch (e) { scErr(e, label + ' AIR'); } if (!(await scFrames(3))) return false; const ah = d.airH || 0; domReq = true;
        if (!(await scFrames(60, () => { if (d.air && d.air.hover) d.air.at = pnow(); }))) return false; scT(ah > 14 ? d.hp === 1000 : true, label + ': AN ENEMY IN THE AIR WAS HIT BY THE WAVE (HE CAN JUMP OVER IT)', 'AIRH ' + ah + ', HP ' + d.hp); d.air = null; vs.gbUlt = false; d.hp = d.max = 1000; d.x = wx + 200; TR.xHold = d.x; }
      d.hp = d.max = 1000; d.x = wx + 200; TR.xHold = d.x; TR.php = 0; }
  // v1.299 BLOCK = DODGE, HURT, KO, LEAP DASH
  { d.hp = d.max = 1000; d.x = wx + 120; d.vx = 0; TR.xHold = d.x; vs.hp = PHP; hurtAt = -1; const G7 = CU_GAME[7], rnd = Math.random, small = 5;
    scT(G7.bl.length === 6 && G7.hu.length === 5 && G7.ko.length === 7 && G7.df.length === 8 && G7.hus.length === 10 && [].concat(G7.bl, G7.hu, G7.ko, G7.df, ...G7.hus.map(h => h.f)).every(c => c.width === 64 && c.height === 64), label + ': THE BLOCK, HURT, KO OR DASH PICTURES ARE NOT THERE', 'BL ' + G7.bl.length + ', HU ' + G7.hu.length + ', KO ' + G7.ko.length + ', DF ' + G7.df.length);
    scT([10, 15, 16, 19, 20, 30, 31].map(gbDodgeP).join() === '1,1,0.5,0.5,0.25,0.25,0', label + ': THE DODGE CHANCES ARE NOT 100 % TO 15, 50 % TO 19, 25 % TO 30 AND 0 % ABOVE', [10, 15, 16, 19, 20, 30, 31].map(gbDodgeP).join());
    const pv0 = gbPreview; let fakeDm = 10; gbPreview = () => fakeDm; const k100 = 0, k0 = 0;      // (what the blow would take off him is set by hand: with the game's own numbers every blow of the enemy takes 15 or less in Training)
    const tryHit = async (k, r, blocking) => { vs.hp = PHP; hurtAt = -1; hurtEnd = -1e9; gDownUntil = 0; gbD = null; blkAt = blkEnd = -1; stance = 'stand'; if (blocking) { scKey('KeyB', true); if (!(await scFrames(6))) return null; } Math.random = () => r; const hp0 = vs.hp; gojoHit(k, pnow()); Math.random = rnd; const o = { dodged: gbDOn(), hurt: hurtAt >= 0, lost: hp0 - vs.hp }; if (blocking) scKey('KeyB', false); if (!(await scFrames(14))) return null; return o; };
    let o = await tryHit(k100, 0.99, true); if (!o) return false; scT(o.dodged && !o.hurt && o.lost === 0, label + ': A SMALL BLOW WAS NOT ALWAYS DODGED WITH THE GUARD UP', JSON.stringify(o));
    { const k50 = 0, k25 = 0; fakeDm = 17; o = await tryHit(k50, 0.4, true); if (!o) return false; scT(o.dodged && o.lost === 0, label + ': A 50 % BLOW WAS NOT DODGED WITH A LOW ROLL', JSON.stringify(o)); o = await tryHit(k50, 0.6, true); if (!o) return false; scT(!o.dodged && o.hurt && o.lost > 0, label + ': A 50 % BLOW WAS DODGED WITH A HIGH ROLL (OR DID NOT HURT)', JSON.stringify(o)); fakeDm = 25;
      o = await tryHit(k25, 0.2, true); if (!o) return false; scT(o.dodged && o.lost === 0, label + ': A 25 % BLOW WAS NOT DODGED WITH A ROLL OF 0.2', JSON.stringify(o)); o = await tryHit(k25, 0.3, true); if (!o) return false; scT(!o.dodged && o.hurt && o.lost > 0, label + ': A 25 % BLOW WAS DODGED WITH A ROLL OF 0.3 (OR DID NOT HURT)', JSON.stringify(o)); }
    fakeDm = 40; o = await tryHit(k0, 0, true); if (!o) return false; scT(!o.dodged && o.hurt && o.lost > 0, label + ': A HEAVY BLOW WAS DODGED OR BLOCKED (IT SHOULD GO THROUGH THE GUARD)', JSON.stringify(o));
    fakeDm = 10; o = await tryHit(k100, 0, false); if (!o) return false; scT(!o.dodged && o.hurt && o.lost > 0, label + ': WITHOUT THE GUARD A BLOW WAS DODGED (OR DID NOT HURT)', JSON.stringify(o));
    // the hop itself: back, up, nothing touches him, and the hurt pictures play after a hit
    vs.hp = PHP; hurtAt = -1; gbD = null; gbLastK = -1; scKey('KeyB', true); if (!(await scFrames(6))) return false; const x0 = wx; let hi = 0, safe = true; Math.random = () => 0.05; gojoHit(k100, pnow()); Math.random = rnd; const hp1 = vs.hp;
    const ranH = await scFrames(10, () => { hi = Math.max(hi, gojoLift); fakeDm = 40; gojoHit(k0, pnow()); if (vs.hp !== hp1 && gbDOn()) safe = false; }); scKey('KeyB', false); if (!ranH) return false;
    gbPreview = pv0; scT(x0 - wx > 8 && hi >= 8 && safe, label + ': THE DODGE WAS NOT A HOP BACK THAT NOTHING TOUCHES', 'BACK ' + (x0 - wx) + ', HIGH ' + hi + ', SAFE ' + safe);
    // TEN DODGES: each one starts, moves him (or not) and ends in under 0.7 s, nothing touches him, and the picture is always 64 x 64; the game picks one at random and never the same twice
    { const seenK = new Set(); gbLastK = -1; for (let q = 0; q < 40; q++) { gbD = null; const l0 = gbLastK; Math.random = () => (q * 0.37) % 1; gbDodgeStart(pnow()); Math.random = rnd; seenK.add(gbD.kind); if (gbD.kind === l0) { scT(false, label + ': THE SAME DODGE CAME TWICE IN A ROW', 'KIND ' + gbD.kind); break; } }
      scT(seenK.size >= 8 && GB_DK.length === 10, label + ': THE GAME DOES NOT PICK FROM TEN DIFFERENT DODGES', 'KINDS SEEN ' + seenK.size + ', DODGES ' + GB_DK.length); gbD = null; vs.hp = PHP; hurtAt = -1;
      for (let kd = 0; kd < 10; kd++) { await scFrames(4); gbD = null; blkAt = blkEnd = -1; stance = 'stand'; const xs = wx; let far = 0, hh = 0, bad = '', t0k = pnow(), endK = 0; gbDodgeStart(pnow(), kd); const hpk = vs.hp;
        if (!(await scFrames(16, () => { if (gbDOn()) { far = Math.max(far, Math.abs(wx - xs)); hh = Math.max(hh, gojoLift); gojoHit(0, pnow()); if (gbD && gbD.pic && !(gbD.pic.width === 64 && gbD.pic.height === 64)) bad = 'PICTURE ' + gbD.pic.width + 'x' + gbD.pic.height; } else if (!endK) endK = pnow(); }))) return false;
        const nm = GB_DK[kd].n, moves = kd !== 2; scT(endK > 0 && endK - t0k < 700 && vs.hp === hpk && bad === '' && (!moves || far > 6) && (GB_DK[kd].h < 10 || hh >= 8), label + ': THE DODGE ' + nm + ' DID NOT WORK (IT MUST END IN UNDER 0.7 S, MOVE HIM, GO UP IF IT IS A JUMP, AND NOTHING MAY TOUCH HIM)', 'ENDED ' + (endK ? Math.round(endK - t0k) : 'NEVER') + ' MS, MOVED ' + far.toFixed(1) + ', HIGH ' + hh + ', LOST ' + (hpk - vs.hp) + ' ' + bad); } }
    if (!(await scFrames(20))) return false; vs.hp = PHP; hurtAt = -1; blkAt = blkEnd = -1; const wx0 = wx; hurtAt = pnow(); hurtK = 4; let seen = new Set(); if (!(await scFrames(14, () => { const hs = G7.hus[hurtK], q = Math.floor((pnow() - hurtAt) / hs.ms); if (q >= 0 && q < hs.f.length) seen.add(q); }))) return false;
    scT(seen.size >= 6, label + ': THE FALL (THE FOURTH HURT REACTION) DID NOT PLAY ITS PICTURES', 'PICTURES SEEN ' + seen.size);
    // the DASH: a leap forward, up in the air and back down, 60 px or so
    hurtAt = -1; d.x = wx + 300; TR.xHold = d.x; if (!(await scFrames(20))) return false; const wd = wx; let hd = 0, dashed = false; if (!(await scFrames(30, i => { if (i === 0) dashReq = true; if (cuDash) dashed = true; hd = Math.max(hd, gojoLift); }))) return false;
    scT(dashed && wx - wd > 40 && hd >= 8 && gojoLift === 0, label + ': THE DASH WAS NOT A LEAP FORWARD', 'DASHED ' + dashed + ', MOVED ' + (wx - wd) + ', HIGH ' + hd + ', NOW ' + gojoLift); }
  // v1.301 THE SPECIAL (BLUE): RIP BLAST (neutral, 8 + 14), KICK + UPPERCUT (back, 8 + 12), CHARGE (forward, 7 + 7 + 20): each one costs the enemy exactly that, nothing touches him meanwhile, they have cooldowns, and the button names the move
  { const lab = () => $('lapl').textContent;
    const sp = async (dirKey, kind, want, name) => {
      d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.air = null; d.stunUntil = 0; d.down = 0; TR.xHold = d.x; mvc.p = {}; hurtAt = -1; hurtEnd = -1e9; vs.hp = PHP; gbS = null; gbD = null; blkAt = blkEnd = -1; stance = 'stand'; if (!(await scFrames(20))) return false;
      if (dirKey) scKey(dirKey, true); if (!(await scFrames(4))) return false; const lb = lab(); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); if (dirKey) scKey(dirKey, false);
      const k0 = gbS && gbS.kind, t0 = pnow(); let safe = true, high = 0, endAt = 0, bad = ''; const hpS = vs.hp;
      const ran = await scFrames(80, () => { if (gbSOn()) { gojoHit(0, pnow()); if (vs.hp !== hpS) safe = false; high = Math.max(high, gojoLift); if (!(Math.abs(wx) < 1e5)) bad = 'WX ' + wx; } else if (!endAt) endAt = pnow(); }); if (!ran) return false;
      const lost = 1000 - d.hp; scT(k0 === kind && lost === want && safe && endAt > 0 && endAt - t0 < 2200 && bad === '', label + ': THE SPECIAL ' + name + ' DID NOT WORK (KIND, ' + want + ' DAMAGE, UNTOUCHABLE, OVER IN UNDER 2.2 S)', 'KIND ' + k0 + ', LOST ' + lost + ', SAFE ' + safe + ', ENDED ' + (endAt ? Math.round(endAt - t0) : 'NEVER') + ' ' + bad);
      return { lb, high, lost };
    };
    let R = await sp(null, 'gbrip', 22, 'RIP BLAST'); if (!R) return false; scT(R.lb === 'RIPBLAST', label + ': THE BLUE BUTTON DID NOT SAY RIP BLAST', R.lb);
    R = await sp('KeyA', 'gbkick', 20, 'KICK + UPPERCUT'); if (!R) return false; scT(R.lb === 'KICKUPPER' && R.high >= 5, label + ': THE BLUE BUTTON DID NOT SAY KICK UPPER WITH THE STICK BACK, OR THE UPPERCUT HAD NO HOP', R.lb + ' HIGH ' + R.high);
    R = await sp('KeyD', 'gbcharge', 34, 'CHARGE'); if (!R) return false; scT(R.lb === 'CHARGE', label + ': THE BLUE BUTTON DID NOT SAY CHARGE WITH THE STICK FORWARD', R.lb);
    // the cooldown: right after a special the same one does not start (and WAIT), and with the enemy too far away nothing starts
    gbS = null; mvc.p = {}; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.air = null; d.stunUntil = 0; TR.xHold = d.x; if (!(await scFrames(20))) return false; scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); if (!(await scUntil(() => !gbS, 80))) return false;
    scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!gbS, label + ': A SPECIAL STARTED AGAIN IN ITS COOLDOWN', 'S ' + (gbS && gbS.kind));
    mvc.p = {}; d.x = wx + 300; d.vx = 0; TR.xHold = d.x; if (!(await scFrames(10))) return false; scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!gbS, label + ': A SPECIAL STARTED WITH THE ENEMY FAR AWAY', 'S ' + (gbS && gbS.kind));
    d.hp = d.max = 1000; d.x = wx + 70; TR.xHold = d.x; mvc.p = {}; if (!(await scFrames(20))) return false; }
  const keys = ['KeyV', 'KeyQ', 'KeyH']; let kp = null; did = 0;
  const ran2 = await scFrames(60, i => { if (kp) { scKey(kp, false); kp = null; } if (i % 3 === 0) { kp = keys[(i / 3) % keys.length]; scKey(kp, true); } if (cuAtkAt >= 0 || cuDash || blkAt >= 0) did++; });
  if (kp) scKey(kp, false);
  scT(did === 0, label + ': HE BLOCKED, DASHED OR ATTACKED WITH A BUTTON HE DOES NOT HAVE', 'FRAMES ' + did);
  // the K.O.: his health runs out: the K.O. pictures play and the last one stays
  vs.hp = 1; hurtAt = -1; gbD = null; vsHurt(50, pnow()); let koSeen = false; if (!(await scFrames(40, () => { if (vs.ph === 'ko' && vs.who === 'enemy') koSeen = true; }))) return false; scT(koSeen, label + ': HIS HEALTH RAN OUT AND THE K.O. DID NOT COME', 'PHASE ' + vs.ph + ', WHO ' + vs.who);
  show('title'); return ran2;
}
async function scFl() {      // v1.280 FLASH: 26 pictures (16 idle, 10 walk), Training only; the stick is on and every button is hidden; he walks at the normal speed (56 forward, 38 back) and does nothing else: no jump, crouch, attack, dash or block
  const label = 'FLASH STANDS AND WALKS'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice('cu8', 'gojo'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const g = CU_GAME[8], d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 200; d.vx = 0; TR.xHold = d.x;
  const all = g ? [].concat(g.frames, g.walk) : [], low = c => { const a = c.getContext('2d').getImageData(0, 0, 64, 64).data; for (let y = 63; y >= 0; y--) for (let x = 0; x < 64; x++) if (a[(y * 64 + x) * 4 + 3] > 0) return y; return -1; };
  scT(!!g && g.frames.length === 16 && g.walk.length === 10 && g.flb && g.flb.length === 8 && g.fl === true && [].concat(g.flb).every(c => c.width === 64 && c.height === 64 && low(c) === 62) && new Set(g.flb.map(c => c.toDataURL())).size === 8 && all.every(c => c.width === 64 && c.height === 64) && g.jump.length === 12 && g.cr.length === 5 && g.ci.length === 12 && g.cwk.length === 8 && g.cj.length === 5 && g.jc.length === 5 && [].concat(g.jump, g.cr, g.ci, g.cwk, g.cj, g.jc, g.df).every(c => c.width === 64 && c.height === 64) && g.bz && g.bz.run.length === 4 && g.bz.punch.length === 4 && g.bz.pass.length === 2 && g.bz.land.length === 3 && g.bz.bike.length === 8 && g.bz.flurry.length === 4 && g.bz.slide.length === 3 && g.bz.sk.length === 8 && g.bz.ak.length === 4 && [].concat(g.bz.run, g.bz.punch, g.bz.pass, g.bz.land, g.bz.bike, g.bz.flurry, g.bz.slide, g.bz.sk, g.bz.ak).every(c => c.width === 64 && c.height === 64) && new Set([].concat(g.bz.run, g.bz.punch, g.bz.pass, g.bz.land, g.bz.bike, g.bz.flurry, g.bz.slide, g.bz.sk, g.bz.ak).map(c => c.toDataURL())).size === 40 && g.st.cw === 18 && g.st.jh === 22 && g.st.jt === 713 && g.atk.length === 5 && g.atk[3].length === 20 && g.ev[3].length === 20 && g.rdy.length === 5 && g.an.join() === 'RIGHT HOOK,LEFT HOOK,KICK,BARRAGE,UPPERCUT' && 1000 / g.set[3].v * g.atk[3].length === 500 && g.hu.length === 6 && g.hus.length === 10 && g.hus.every(h => h.f.length >= 6 && h.ms > 0) && g.ko.length === 6 && [].concat(g.hu, g.ko, ...g.hus.map(h => h.f)).every(c => c.width === 64 && c.height === 64) && g.bl.length === 8 && g.df.length === 6 && g.db.length === 0 && new Set(g.df.map(c => c.toDataURL())).size === 6 && g.st.fw === 168 && g.st.bk === 114 && g.st.dfw === 150 && g.st.dtm === 250, label + ': HIS PICTURES OR HIS NUMBERS ARE WRONG', '');
  scT(all.every(c => low(c) === 62), label + ': A PICTURE OF HIS DOES NOT STAND ON ROW 62', all.map(low).join());
  scT(new Set(g.frames.map(c => c.toDataURL())).size === 16 && new Set(g.walk.map(c => c.toDataURL())).size === 10, label + ': HIS IDLE OR WALK PICTURES ARE NOT DIFFERENT FROM EACH OTHER', '');
  const vis = i => getComputedStyle($(i)).visibility;
  scT(vs.me === 'cu8' && NAMES.cu8 === 'FLASH' && document.body.classList.contains('fl') && vis('pad') === 'visible' && vis('joy') === 'visible' && vis('blk') === 'visible' && vis('atk') === 'visible' && vis('dash') === 'visible' && vis('lap') === 'visible' && vis('ce') === 'visible' && vis('dom') === 'visible' && vis('fat') === 'visible' && vis('sns') === 'hidden', label + ': THE STICK AND THE BLOCK, ATTACK, DASH, BLUE (BLITZ), MODE, ULTIMATE AND FATALITY BUTTONS SHOULD BE ON AND EVERY OTHER BUTTON HIDDEN', '');
  scT(SEL.cu8 && FS_ORDER.includes('cu8') && fsWhy('train', 0, 'cu8') === '' && fsWhy('train', 1, 'cu8') === '' && fsWhy('battle', 0, 'cu8') === 'TRAINING ONLY' && fsWhy('wifi', 0, 'cu8') === 'NOT ONLINE', label + ': THE FIGHTER SCREEN DOES NOT SAY WHERE HE CAN BE PICKED', '');
  let did = 0; const x0 = wx;
  const walkFrames = async (key, n) => { scKey(key, true); const ok = await scFrames(n, () => { if (cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' || cuJumpAt >= 0 || gojoLift > 0) did++; }); scKey(key, false); return ok; };
  if (!(await walkFrames('KeyD', 10))) return false; const fwd = wx - x0; scT(fwd > 20, label + ': HE DID NOT WALK FORWARD', 'MOVED ' + fwd);
  const x1 = wx; if (!(await walkFrames('KeyA', 10))) return false; const bck = x1 - wx; scT(bck > 14, label + ': HE DID NOT WALK BACK', 'MOVED ' + bck);
  scT(fwd / bck > 1.3 && fwd / bck < 1.7, label + ': HIS RUNNING SPEEDS ARE NOT 168 FORWARD AND 114 BACK (A RATIO OF ABOUT 1.5)', 'FORWARD ' + fwd.toFixed(1) + ', BACK ' + bck.toFixed(1));
  scT(did === 0, label + ': HE JUMPED, CROUCHED, BLOCKED, DASHED OR ATTACKED WHILE WALKING', 'FRAMES ' + did);
  // v1.285 HIS BLOCK IS THE GAME'S OWN BLOCK (hold the BLOCK button; no cooldown; slow walk; a blow nothing blocks lands) with his own pictures (a hand with yellow lightning): a blow without the button hurts him; with it held the blows from the front do 0 damage and show the burst; releasing drops it at once and it can go up again at once
  const front = () => { d.x = wx + 40; d.vx = 0; TR.xHold = d.x; }, clear = async () => { hurtAt = -1; return await scFrames(25); };
  front(); hurtAt = -1; const b0 = flBlocked; gojoHit(0, pnow());
  scT(hurtAt >= 0 && flBlocked === b0 && blkAt < 0, label + ': A BLOW WITHOUT THE BLOCK BUTTON WAS BLOCKED', 'HURT ' + hurtAt + ', BLOCKED ' + (flBlocked - b0));
  if (!(await clear())) return false; front(); blockHeld = true; if (!(await scUntil(() => guardUp(pnow()), 80))) return false; front(); hurtAt = -1;
  scT(blkAt >= 0 && g.bl.length === 8 && flBlPic(g, blkAt + 500, 0, 0) === g.frames[0] && g.walk.includes(flBlPic(g, blkAt + 500, 0, 1)), label + ': WITH THE BLOCK UP HE DID NOT KEEP HIS NORMAL IDLE (OR WALK)', 'BLKAT ' + blkAt);
  gojoHit(0, pnow()); scT(hurtAt < 0 && flBlocked === b0 + 1, label + ': THE FIRST BLOW WITH THE BLOCK UP WAS NOT BLOCKED', 'HURT ' + hurtAt + ', BLOCKED ' + (flBlocked - b0));
  scT(flBlPic(g, flHitAt + 10, 0, 0) === g.flb[0] && flBlPic(g, flHitAt + 80, 0, 0) === g.flb[2] && flBlPic(g, flHitAt + 270, 0, 0) === g.flb[7] && flBlPic(g, flHitAt + 300, 0, 0) === g.frames[0], label + ': HE DID NOT REACT TO THE BLOW (THE ARM COMES FORWARD AND GOES BACK TO THE IDLE)', '');
  if (!(await scFrames(30))) return false; front(); gojoHit(1, pnow()); scT(hurtAt < 0 && flBlocked === b0 + 2 && blkAt >= 0, label + ': THE SECOND BLOW WITH THE BLOCK UP WAS NOT BLOCKED (NO TIME LIMIT, NO COOLDOWN)', 'HURT ' + hurtAt + ', BLOCKED ' + (flBlocked - b0));
  { const w0 = wx; scKey('KeyD', true); const okw = await scFrames(10); scKey('KeyD', false); if (!okw) return false; const mv = wx - w0; scT(mv > 0.3 * fwd && mv < 0.7 * fwd && blkAt >= 0, label + ': HE DID NOT WALK AT HALF HIS SPEED WHILE BLOCKING', 'MOVED ' + mv.toFixed(1) + ' OF ' + fwd.toFixed(1)); }
  front(); hurtAt = -1; gojoHit(42, pnow()); scT(hurtAt >= 0, label + ': A BLOW NOTHING BLOCKS DID NOT LAND ON HIS BLOCK', 'HURT ' + hurtAt);
  blockHeld = false; if (!(await clear())) return false; scT(blkAt < 0, label + ': HIS BLOCK STAYED UP WITHOUT THE BUTTON', 'BLKAT ' + blkAt);
  front(); hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt >= 0, label + ': A BLOW AFTER LETTING GO OF THE BLOCK DID NOT HURT', 'HURT ' + hurtAt);
  if (!(await clear())) return false; blockHeld = true; if (!(await scUntil(() => guardUp(pnow()), 80))) return false; blockHeld = false; front(); hurtAt = -1;
  if (!(await scFrames(2))) return false; blockHeld = true; if (!(await scUntil(() => guardUp(pnow()), 80))) return false; front(); hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt < 0, label + ': HIS BLOCK DID NOT GO UP AGAIN AT ONCE (THERE IS A COOLDOWN)', 'HURT ' + hurtAt);
  blockHeld = false; if (!(await clear())) return false; d.x = wx + 200; TR.xHold = d.x; hurtAt = -1;
  // v1.287 THE M1 (a tap per blow): the RIGHT HOOK, the LEFT HOOK, the KICK, the BARRAGE (20 punches in 0.5 s, the enemy pinned) and the UPPERCUT (the enemy flies back); 15 HP in all; then the M1 rests for a second; after the rest it starts again at the right hook
  { if (!(await clear())) return false; d.hp = d.max = 1000; d.x = wx + 28; d.vx = 0; d.stunUntil = 0; TR.xHold = d.x; hits.n = 0; hits.until = 0;
    const ks = [], hp0 = d.hp; let np = 0, was = -1, h3 = 0, h20 = -1, up0 = 0, minX = 1e9, maxX = -1e9, prevN = 0;
    const ranP = await scFrames(160, i => {
      if (cuAtkAt >= 0 && cuAtkAt !== was) { ks.push(cuAtkK); if (cuAtkK === 3) h3 = prevN; if (cuAtkK === 4) { h20 = prevN - h3; up0 = d.x - wx; } }
      was = cuAtkAt; if (cuAtkK === 3 && cuAtkAt >= 0) { minX = Math.min(minX, d.x); maxX = Math.max(maxX, d.x); }
      if (cuAtkAt < 0 && np < 5 && i > 1) { atkReq = true; np++; } prevN = hits.n; });
    if (!ranP) return false;
    scT(ks.join() === '0,1,2,3,4', label + ': THE M1 DID NOT THROW HIS FIVE BLOWS IN ORDER (RIGHT HOOK, LEFT HOOK, KICK, BARRAGE, UPPERCUT)', 'BLOWS ' + ks.join());
    scT(hp0 - d.hp === 15, label + ': THE WHOLE M1 DID NOT TAKE 15 HP', 'TOOK ' + (hp0 - d.hp));
    scT(h20 === 20, label + ': THE BARRAGE DID NOT LAND 20 PUNCHES', 'PUNCHES ' + h20);
    scT(maxX - minX <= 2, label + ': THE BARRAGE DID NOT HOLD THE ENEMY IN PLACE', 'MOVED ' + (maxX - minX));
    scT(d.x - wx - up0 >= 30, label + ': THE UPPERCUT DID NOT SEND THE ENEMY BACK', 'PUSHED ' + (d.x - wx - up0).toFixed(1));
    atkReq = true; if (!(await scFrames(3))) return false; scT(cuAtkAt < 0, label + ': THE M1 STARTED AGAIN RIGHT AFTER THE FIFTH BLOW (IT SHOULD REST FOR A SECOND)', 'AT ' + cuAtkAt);
    d.x = wx + 30; d.vx = 0; if (!(await scFrames(45))) return false; ks.length = 0; was = -1; atkReq = true; if (!(await scFrames(3, () => { if (cuAtkAt >= 0 && cuAtkAt !== was) { ks.push(cuAtkK); was = cuAtkAt; } }))) return false;
    scT(ks.join() === '0', label + ': AFTER THE REST THE M1 DID NOT START AT THE RIGHT HOOK AGAIN', 'BLOWS ' + ks.join()); if (!(await scFrames(10))) return false; d.x = wx + 200; d.vx = 0; TR.xHold = d.x; }
  // v1.288 THE DASH (the DASH button, key K): 150 px forward in 0.25 s with lightning rods behind him; then the game's dash cooldown (1 s) and it works again
  { if (!(await clear())) return false; d.x = wx + 600; d.vx = 0; TR.xHold = d.x; const w0 = wx; let dashed = false, rods = 0; scKey('KeyK', true);
    const ranD = await scFrames(10, () => { if (cuDash) dashed = true; rods = Math.max(rods, flRods.length); }); scKey('KeyK', false); if (!ranD) return false;
    scT(dashed && wx - w0 >= 130 && wx - w0 <= 175, label + ': THE DASH DID NOT TAKE HIM ABOUT 150 PX FORWARD', 'MOVED ' + (wx - w0).toFixed(1));
    scT(rods >= 6, label + ': NO LIGHTNING RODS APPEARED BEHIND HIM IN THE DASH', 'RODS ' + rods);
    const w1 = wx; scKey('KeyK', true); const ranC = await scFrames(4, () => { if (cuDash) dashed = 'again'; }); scKey('KeyK', false); if (!ranC) return false;
    scT(dashed !== 'again' && Math.abs(wx - w1) < 2, label + ': HE DASHED AGAIN IN THE COOLDOWN', 'MOVED ' + (wx - w1).toFixed(1));
    if (!(await scFrames(30))) return false; const w2 = wx; scKey('KeyK', true); const ranA = await scFrames(8); scKey('KeyK', false); if (!ranA) return false;
    scT(wx - w2 >= 130, label + ': THE DASH DID NOT WORK AGAIN AFTER THE COOLDOWN', 'MOVED ' + (wx - w2).toFixed(1));
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; if (!(await scFrames(8))) return false; }
  // v1.289 JUMP, CROUCH, CROUCH WALK, CROUCH JUMP and JUMP TO CROUCH
  { if (!(await clear())) return false; d.x = wx + 900; d.vx = 0; TR.xHold = d.x;
    const jump = async cb => { let high = 0, landed = false; const ran = await scFrames(40, i => { if (i === 0) jumpReq = true; if (cb) cb(i); if (gojoLift > high) high = gojoLift; if (i > 6 && cuJumpAt < 0) landed = true; }); return { ran, high, landed }; };
    const tap = async (key, n) => { scKey(key, true); const ok = await scFrames(2); scKey(key, false); return ok && await scFrames(n); };
    const J = await jump(); if (!J.ran) return false; scT(J.high >= 10 && J.high <= 30 && J.landed && stance === 'stand', label + ': THE JUMP WAS NOT A JUMP (22 PX HIGH)', 'HIGH ' + J.high + ', LANDED ' + J.landed + ', STANCE ' + stance);
    if (!(await tap('KeyS', 30))) return false; scT(stance === 'crouch', label + ': S DID NOT CROUCH HIM', 'STANCE ' + stance);
    const wc = wx; scKey('KeyD', true); const rc = await scFrames(20, () => { if (stance !== 'crouch') did++; }); scKey('KeyD', false); if (!rc) return false;
    scT(wx - wc > 3 && wx - wc < 0.5 * fwd * 2 && stance === 'crouch', label + ': HE DID NOT CREEP SLOWLY FORWARD WHILE CROUCHED', 'MOVED ' + (wx - wc).toFixed(1) + ' (RUN: ' + (fwd * 2).toFixed(1) + '), STANCE ' + stance);
    if (!(await tap('KeyS', 30))) return false; scT(stance === 'stand', label + ': A SECOND TAP DID NOT STAND HIM UP', 'STANCE ' + stance);
    if (!(await tap('KeyS', 30))) return false; scT(stance === 'crouch', label + ': COULD NOT CROUCH FOR THE CROUCH JUMP', 'STANCE ' + stance);
    let spring = false; const CJ = await jump(() => { if (cuJumpC && cuJumpAt >= 0) spring = true; }); if (!CJ.ran) return false;
    scT(spring && CJ.high >= 10 && CJ.landed && stance === 'stand', label + ': THE CROUCH JUMP DID NOT SPRING UP', 'SPRING ' + spring + ', HIGH ' + CJ.high + ', LANDED ' + CJ.landed + ', STANCE ' + stance);
    let lc = false; const lc0 = gbLcAt; const JC = await jump(i => { if (i === 8) scKey('KeyS', true); if (i === 9) scKey('KeyS', false); if (cuJumpAt < 0 && i > 10 && stance === 'crouch' && gbLcAt !== lc0) lc = true; }); if (!JC.ran) return false;
    scT(lc && stance === 'crouch', label + ': HE DID NOT LAND INTO A CROUCH', 'LANDING PICTURES ' + lc + ', STANCE ' + stance);
    if (!(await tap('KeyS', 40))) return false; scT(stance === 'stand', label + ': HE COULD NOT STAND UP AFTER THE CROUCH LANDING', 'STANCE ' + stance);
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; }
  // v1.290 BLITZ (the BLUE button, key L): 0.4 s to the enemy, the punch at 0.4 - 0.5 s (12 HP), 0.5 - 0.6 s to behind him, then (v1.291) he slides back to where he started; nothing touches him meanwhile; a 3 s cooldown
  { if (!(await clear())) return false; d.hp = d.max = 1000; d.x = wx + 150; d.vx = 0; d.stunUntil = 0; TR.xHold = d.x; hurtAt = -1; hits.n = 0;
    scT($('lapl').textContent === 'BLITZ', label + ': THE BLUE BUTTON DOES NOT SAY BLITZ', $('lapl').textContent);
    const hp0 = d.hp, w0 = wx, mir0 = __mir().n; let t0 = -1, tHit = -1, tEnd = -1, rodsMax = 0, behind = null, safe = true, gapAt400 = null, hitSafe = false; const es = [];
    scKey('KeyL', true);
    const ranB = await scFrames(40, i => { if (i === 1) scKey('KeyL', false); const now = pnow();
      if (flB && t0 < 0) t0 = flB.t0; if (t0 >= 0 && tHit < 0 && d.hp < hp0) tHit = now - t0;
      if (flB) { const e = now - t0; es.push(Math.round(e)); if (e > 150 && e < 350 && !hitSafe) { hitSafe = true; hurtAt = -1; gojoHit(0, now); if (hurtAt >= 0) safe = false; } if (e >= 405 && e < 500 && gapAt400 === null) gapAt400 = d.x - wx; if (e >= 500 && e < 700) behind = Math.max(behind === null ? -1e9 : behind, wx - d.x); }
      rodsMax = Math.max(rodsMax, flRods.length); if (t0 >= 0 && !flB && tEnd < 0) tEnd = now - t0; });
    scKey('KeyL', false); if (!ranB) return false;
    scT(t0 >= 0, label + ': THE BLUE BUTTON DID NOT START THE BLITZ', 'T0 ' + t0);
    scT(hp0 - d.hp === 12, label + ': THE BLITZ PUNCH DID NOT TAKE 12 HP', 'TOOK ' + (hp0 - d.hp));
    scT(tHit >= 400 && tHit <= 500, label + ': THE PUNCH LANDED OUTSIDE 0.4 - 0.5 S OF THE MOVE', 'AT ' + tHit);
    scT(gapAt400 !== null && gapAt400 > 15 && gapAt400 < 38, label + ': HE WAS NOT STANDING AT THE ENEMY FOR THE PUNCH (AFTER 0.4 S)', 'GAP ' + gapAt400 + ', E ' + es.join());
    scT(behind !== null && behind >= 20, label + ': HE WAS NOT BEHIND THE ENEMY AT THE END OF THE 0.6 S', 'BEHIND BY ' + behind + ', E ' + es.join());
    scT(tEnd >= 850 && tEnd <= 1100, label + ': THE SLIDE BACK DID NOT END ABOUT 0.25 - 0.45 S AFTER THE 0.6 S', 'ENDED AT ' + tEnd);
    scT(Math.abs(wx - w0) <= 8 && d.x - wx > 100 && __mir().n === mir0, label + ': HE DID NOT SLIDE BACK TO WHERE HE STARTED (FACING THE ENEMY)', 'AT ' + (wx - w0).toFixed(1) + ' FROM THE START, GAP ' + (d.x - wx).toFixed(1) + ', TURNS ' + (__mir().n - mir0));
    scT(safe, label + ': A BLOW OF THE ENEMY TOUCHED HIM DURING THE BLITZ', '');
    scT(rodsMax >= 20, label + ': THE BLITZ DID NOT FILL THE AIR WITH LIGHTNING RODS', 'RODS ' + rodsMax);
    // the cooldown: a press 1 s after the start does nothing, one after 3 s starts it again
    d.x = wx + 150; d.vx = 0; d.stunUntil = 0; TR.xHold = d.x; scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!flB, label + ': THE BLITZ STARTED AGAIN IN ITS COOLDOWN', '');
    if (!(await scFrames(60))) return false; d.x = wx + 150; d.vx = 0; d.stunUntil = 0; TR.xHold = d.x; hurtAt = -1; const hp1 = d.hp; scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!!flB && flB.kind === 'blitz', label + ': THE BLITZ DID NOT WORK AGAIN AFTER THE COOLDOWN', '');
    if (!(await scFrames(40))) return false; scT(hp1 - d.hp === 12 && !flB, label + ': THE SECOND BLITZ DID NOT HIT (OR DID NOT END)', 'TOOK ' + (hp1 - d.hp));
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; d.stunUntil = 0; if (!(await scFrames(10))) return false; }
  // v1.291 THE BICYCLE KICK (walking back + BLUE): a backflip kick, 6 HP, the enemy is thrown back; 2 s cooldown
  { if (!(await scFrames(60))) return false; d.hp = d.max = 1000; d.x = wx + 30; d.vx = 0; d.stunUntil = 0; d.air = null; TR.xHold = d.x; hurtAt = -1; hits.n = 0;
    const hp0 = d.hp, w0 = wx, g0 = d.x - wx; let t0 = -1, tHit = -1, tEnd = -1, high = 0, safe = true, hitSafe = false; scKey('KeyA', true); await scFrames(1);
    scT($('lapl').innerHTML === 'BICYCLE<br>KICK', label + ': HOLDING BACK THE BLUE BUTTON DOES NOT SAY BICYCLE KICK', $('lapl').innerHTML);
    scKey('KeyL', true);
    const ranK = await scFrames(16, i => { if (i === 1) { scKey('KeyL', false); scKey('KeyA', false); } const now = pnow(); if (flB && t0 < 0) t0 = flB.t0; if (t0 >= 0 && tHit < 0 && d.hp < hp0) tHit = now - t0; high = Math.max(high, gojoLift);
      if (flB && !hitSafe && now - t0 > 150) { hitSafe = true; hurtAt = -1; gojoHit(0, now); if (hurtAt >= 0) safe = false; } if (t0 >= 0 && !flB && tEnd < 0) tEnd = now - t0; });
    scKey('KeyL', false); scKey('KeyA', false); if (!ranK) return false;
    scT(t0 >= 0, label + ': WALKING BACK AND PRESSING BLUE DID NOT START THE BICYCLE KICK', 'T0 ' + t0);
    scT(hp0 - d.hp === 6, label + ': THE BICYCLE KICK DID NOT TAKE 6 HP', 'TOOK ' + (hp0 - d.hp));
    scT(tHit >= 150 && tHit <= 400, label + ': THE KICK LANDED AT THE WRONG TIME OF THE FLIP', 'AT ' + tHit);
    scT(high >= 25 && high <= 45, label + ': THE BACKFLIP WAS NOT ABOUT 38 PX HIGH', 'HIGH ' + high);
    scT(tEnd >= 650 && tEnd <= 800, label + ': THE BICYCLE KICK DID NOT TAKE ABOUT 0.7 S', 'ENDED AT ' + tEnd);
    scT(wx - w0 <= -25 && wx - w0 >= -42 && gojoLift === 0 && stance === 'stand', label + ': HE DID NOT LAND ABOUT 34 PX BACK, STANDING', 'MOVED ' + (wx - w0).toFixed(1) + ', LIFT ' + gojoLift + ', STANCE ' + stance);
    scT(safe, label + ': A BLOW OF THE ENEMY TOUCHED HIM DURING THE BICYCLE KICK', '');
    // the cooldown (2 s): right after it does nothing, after 2 s it works; an enemy out of reach is missed but the move is played
    const ge = d.x; scKey('KeyA', true); await scFrames(1); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scKey('KeyA', false); scT(!flB, label + ': THE BICYCLE KICK STARTED AGAIN IN ITS COOLDOWN', '');
    if (!(await scFrames(10))) return false; scT(d.x - wx - g0 >= 40, label + ': THE KICK DID NOT THROW THE ENEMY BACK', 'GAP ' + (d.x - wx).toFixed(1) + ' FROM ' + g0.toFixed(1));
    if (!(await scFrames(40))) return false; d.x = wx + 200; d.vx = 0; d.stunUntil = 0; d.air = null; TR.xHold = d.x; const hp2 = d.hp; scKey('KeyA', true); await scFrames(1); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scKey('KeyA', false);
    scT(!!flB && flB.kind === 'bike', label + ': THE BICYCLE KICK DID NOT WORK AGAIN AFTER THE COOLDOWN', ''); if (!(await scFrames(30))) return false; scT(d.hp === hp2 && !flB, label + ': A KICK AT AN ENEMY OUT OF REACH HURT HIM (OR DID NOT END)', 'TOOK ' + (hp2 - d.hp));
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; if (!(await scFrames(10))) return false; }
  // v1.291 THE AIR FLURRY (in the air + BLUE): 200 punches in 0.4 s, 0.1 HP each, 20 HP in all, the enemy held in place; he hangs where he is; 5 s cooldown
  { if (!(await scFrames(40))) return false; d.hp = d.max = 1000; d.x = wx + 30; d.vx = 0; d.stunUntil = 0; d.air = null; TR.xHold = d.x; hurtAt = -1; hits.n = 0; hits.until = 0;
    const hp0 = d.hp; let t0 = -1, tEnd = -1, minL = 1e9, maxL = -1e9, minX = 1e9, maxX = -1e9, safe = true, hitSafe = false; jumpReq = true; if (!(await scFrames(4))) return false;
    scT(cuJumpAt >= 0 && $('lapl').innerHTML === 'AIR<br>FLURRY', label + ': IN THE AIR THE BLUE BUTTON DOES NOT SAY AIR FLURRY', 'JUMP ' + cuJumpAt + ', ' + $('lapl').innerHTML);
    const j0 = cuJumpAt; scKey('KeyL', true);
    const ranF = await scFrames(24, i => { if (i === 1) scKey('KeyL', false); const now = pnow(); if (flB && t0 < 0) t0 = flB.t0;
      if (flB) { minL = Math.min(minL, gojoLift); maxL = Math.max(maxL, gojoLift); minX = Math.min(minX, d.x); maxX = Math.max(maxX, d.x); if (!hitSafe && now - t0 > 150) { hitSafe = true; hurtAt = -1; gojoHit(0, now); if (hurtAt >= 0) safe = false; } }
      if (t0 >= 0 && !flB && tEnd < 0) tEnd = now - t0; });
    scKey('KeyL', false); if (!ranF) return false;
    scT(t0 >= 0, label + ': IN THE AIR THE BLUE BUTTON DID NOT START THE AIR FLURRY', 'T0 ' + t0);
    scT(Math.abs((hp0 - d.hp) - 20) < 0.05, label + ': THE 200 PUNCHES DID NOT TAKE 20 HP IN ALL', 'TOOK ' + (hp0 - d.hp));
    scT(hits.n === 200, label + ': THE FLURRY DID NOT COUNT 200 HITS', 'HITS ' + hits.n);
    scT(tEnd >= 395 && tEnd <= 520, label + ': THE FLURRY DID NOT TAKE ABOUT 0.4 S', 'ENDED AT ' + tEnd);
    scT(maxL - minL <= 1 && minL >= 5, label + ': HE DID NOT HANG STILL IN THE AIR DURING THE FLURRY', 'HEIGHTS ' + minL + ' - ' + maxL);
    scT(maxX - minX <= 3, label + ': THE FLURRY DID NOT HOLD THE ENEMY IN PLACE', 'MOVED ' + (maxX - minX));
    scT(safe, label + ': A BLOW OF THE ENEMY TOUCHED HIM DURING THE FLURRY', '');
    scT(cuJumpAt >= 0 || stance === 'stand', label + ': THE JUMP WAS LOST AFTER THE FLURRY', 'JUMP ' + cuJumpAt);
    if (!(await scUntil(() => cuJumpAt < 0, 30))) return false; scT(gojoLift === 0 && stance === 'stand', label + ': HE DID NOT LAND AFTER THE FLURRY', 'LIFT ' + gojoLift + ', STANCE ' + stance);
    // the cooldown (5 s): a second flurry right after does nothing, after 5 s it works
    d.x = wx + 30; d.vx = 0; d.stunUntil = 0; d.air = null; jumpReq = true; await scFrames(4); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!flB, label + ': THE AIR FLURRY STARTED AGAIN IN ITS COOLDOWN', '');
    if (!(await scUntil(() => cuJumpAt < 0, 30))) return false; if (!(await scFrames(70))) return false; d.x = wx + 30; d.vx = 0; d.stunUntil = 0; d.air = null; TR.xHold = d.x; jumpReq = true; await scFrames(4); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false);
    scT(!!flB && flB.kind === 'flurry', label + ': THE AIR FLURRY DID NOT WORK AGAIN AFTER THE COOLDOWN', ''); if (!(await scFrames(14))) return false;
    if (!(await scUntil(() => cuJumpAt < 0, 40))) return false; d.x = wx + 200; d.vx = 0; TR.xHold = d.x; d.stunUntil = 0; if (!(await scFrames(10))) return false; }
  // v1.293 HURT: a blow that lands makes him react with his own pictures (one of the ten reactions; a heavy blow the knock-down), he cannot act while he reacts, and afterwards he can again
  { if (!(await clear())) return false; blockHeld = false; hurtAt = -1; front(); gojoHit(0, pnow());
    scT(hurtAt >= 0 && !!g.hus[hurtK] && g.hus[hurtK].f.length >= 6, label + ': A BLOW THAT LANDED DID NOT START HIS HURT REACTION', 'HURT ' + hurtAt + ', K ' + hurtK);
    if (!(await scFrames(1))) return false; atkReq = true; if (!(await scFrames(1))) return false; scT(cuAtkAt < 0, label + ': HE ATTACKED WHILE HE WAS REACTING TO A BLOW', 'AT ' + cuAtkAt);
    scT(await scUntil(() => hurtAt < 0, 40), label + ': HIS HURT REACTION NEVER ENDED', 'HURT ' + hurtAt);
    if (!(await scFrames(10))) return false; hurtAt = -1; front(); gojoHit(42, pnow()); scT(hurtAt >= 0 && hurtK === 4 && g.hus[4].f === g.hus[7].f, label + ': A HEAVY BLOW DID NOT KNOCK HIM DOWN (THE FOURTH REACTION)', 'K ' + hurtK);
    scT(await scUntil(() => hurtAt < 0, 40), label + ': HIS KNOCK-DOWN NEVER ENDED', 'HURT ' + hurtAt); if (!(await scFrames(10))) return false;
    atkReq = true; if (!(await scFrames(2))) return false; scT(cuAtkAt >= 0, label + ': HE COULD NOT ATTACK AFTER THE REACTION WAS OVER', 'AT ' + cuAtkAt); if (!(await scFrames(20))) return false; d.x = wx + 200; d.vx = 0; TR.xHold = d.x; hurtAt = -1; }
  // v1.294 THE LAST RESORT MODE (the MODE button, key E): only at 10 % health or less (or with unlimited health in Training), once per fight, 10 s, grey screen, half damage, no cooldowns, untouchable; BLUE = BARRAGE (15 HP, 1000 hits), back = TORNADO (20 HP), forward = BACK BLITZ (6 HP, the enemy frozen in the air later), ATTACK in the air = SLAM (8 HP)
  { if (!(await scFrames(60))) return false; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; hurtAt = -1; hits.n = 0; hits.until = 0; TR.php = 1; vs.hp = PHP; vs.sh = PHP;
    const tap = async (key, n) => { scKey(key, true); const ok = await scFrames(2); scKey(key, false); return ok && await scFrames(n || 1); };
    if (!(await tap('KeyE', 2))) return false; scT(!flMOn() && !vs.flmUsed, label + ': THE MODE STARTED WITH FULL HEALTH', '');
    vs.hp = PHP * 0.09; if (!(await tap('KeyE', 3))) return false;
    scT(flMOn() && CU_GAME[8].st.dm === 50 && document.body.classList.contains('flm') && /LIMIT/.test($('cel').textContent), label + ': THE MODE DID NOT START AT 9 % HEALTH', 'ON ' + flMOn() + ', DM ' + CU_GAME[8].st.dm);
    const t0m = flM ? flM.t0 : 0; const sat = () => { const im = ctx.getImageData(0, 0, VW, VH).data; let c = 0; for (let i = 0; i < im.length; i += 4) if (Math.max(im[i], im[i + 1], im[i + 2]) - Math.min(im[i], im[i + 1], im[i + 2]) > 24) c++; return c * 100 / (im.length / 4); };
    if (!(await scFrames(3))) return false; const sp = sat(); scT(sp < 8, label + ': THE SCREEN IS NOT GREY IN THE MODE', 'COLOURED PIXELS ' + sp.toFixed(1) + ' %');
    hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt < 0, label + ': THE ENEMY HURT HIM IN THE MODE', '');
    // the BARRAGE
    d.hp = d.max = 1000; d.x = wx + 40; d.vx = 0; d.stunUntil = 0; hits.n = 0; hits.until = 0; const hpB = d.hp, xB = d.x; let frz = true, tB0 = -1, tB1 = -1; scKey('KeyL', true);
    if (!(await scFrames(22, i => { if (i === 1) scKey('KeyL', false); if (flB && tB0 < 0) tB0 = flB.t0; if (flB && flB.t1 !== undefined && !d.flFrozen) frz = false; if (flB && flB.t1 !== undefined && Math.abs(d.x - xB) > 2) frz = false; if (tB0 >= 0 && !flB && tB1 < 0) tB1 = pnow() - tB0; }))) return false; scKey('KeyL', false);
    scT(hpB - d.hp === 15 && hits.n === 1000, label + ': THE BARRAGE DID NOT TAKE 15 HP IN 1000 HITS', 'TOOK ' + (hpB - d.hp) + ', HITS ' + hits.n);
    scT(frz && tB1 >= 950 && tB1 <= 1300, label + ': THE ENEMY WAS NOT FROZEN FOR THE BARRAGE (OR IT DID NOT TAKE ABOUT 1 S)', 'FROZEN ' + frz + ', TOOK ' + tB1);
    // no cooldown: again at once
    d.x = wx + 40; d.vx = 0; d.stunUntil = 0; d.air = null; scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!!flB && flB.kind === 'mbar', label + ': THE BARRAGE HAD A COOLDOWN IN THE MODE', ''); if (!(await scUntil(() => !flB, 40))) return false;
    // the TORNADO
    if (!(await scFrames(8))) return false; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; const hpT = d.hp; let up = false, tfz = false; scKey('KeyA', true); await scFrames(1); scKey('KeyL', true); await scFrames(1); scKey('KeyL', false); scKey('KeyA', false);
    if (!(await scFrames(20, () => { if (flB && flB.kind === 'mtor' && d.air && d.airH > 5) up = true; if (flB && flB.kind === 'mtor' && d.flFrozen) tfz = true; }))) return false;
    scT(hpT - d.hp === 20 && up && tfz, label + ': THE TORNADO DID NOT LIFT AND FREEZE THE ENEMY AND TAKE 20 HP', 'TOOK ' + (hpT - d.hp) + ', UP ' + up + ', FROZEN ' + tfz);
    // the BACK BLITZ
    if (!(await scUntil(() => !flB && !d.air, 60))) return false; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; const hpF = d.hp; let fzAir = false; scKey('KeyD', true); await scFrames(1); scKey('KeyL', true); await scFrames(1); scKey('KeyL', false); scKey('KeyD', false);
    if (!(await scFrames(30, () => { if (flM && flM.frz && d.air && d.flFrozen) fzAir = true; }))) return false;
    scT(hpF - d.hp === 6 && fzAir, label + ': THE BACK BLITZ DID NOT TAKE 6 HP AND FREEZE THE ENEMY IN THE AIR', 'TOOK ' + (hpF - d.hp) + ', FROZEN IN THE AIR ' + fzAir);
    // the SLAM (in the air, ATTACK): any enemy is slammed down, he stays in the air
    if (!(await scUntil(() => !d.flFrozen && !d.air, 60))) return false; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; const hpS = d.hp; jumpReq = true; if (!(await scFrames(3))) return false; scT(cuJumpAt >= 0, label + ': THE JUMP DID NOT START (SLAM TEST)', '');
    atkReq = true; let slammed = false; if (!(await scFrames(8, () => { if (d.down > pnow()) slammed = true; }))) return false;
    scT(hpS - d.hp === 8 && slammed && cuJumpAt >= 0, label + ': THE SLAM DID NOT TAKE 8 HP, PUT THE ENEMY ON THE FLOOR AND LEAVE HIM IN THE AIR', 'TOOK ' + (hpS - d.hp) + ', DOWN ' + slammed + ', JUMP ' + cuJumpAt);
    // after 10 s it is over, and it cannot be used twice
    if (!(await scUntil(() => !flMOn(), 200))) return false; scT(CU_GAME[8].st.dm === 100 && !document.body.classList.contains('flm') && pnow() - t0m >= 9800 && pnow() - t0m <= 11000, label + ': THE MODE DID NOT END AFTER ABOUT 10 S', 'TOOK ' + (pnow() - t0m));
    if (!(await scUntil(() => !flB && cuJumpAt < 0, 60))) return false; vs.hp = PHP * 0.05; if (!(await tap('KeyE', 3))) return false; scT(!flMOn() && vs.flmUsed, label + ': THE MODE COULD BE USED TWICE IN ONE FIGHT', '');
    TR.php = 0; vs.hp = PHP; d.hp = d.max = 1000; d.x = wx + 200; d.vx = 0; d.air = null; d.down = 0; d.stunUntil = 0; TR.xHold = d.x; if (!(await scFrames(10))) return false; }
  // v1.292 THE SLIDE KICK (walking forward + BLUE): he slides along the floor and sweeps the enemy off his feet (8 HP); 3 s cooldown; an enemy too far away is missed
  { if (!(await scFrames(60))) return false; d.hp = d.max = 1000; d.x = wx + 90; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; hurtAt = -1; hits.n = 0; hits.until = 0;
    const hp0 = d.hp, w0 = wx; let t0 = -1, tHit = -1, tEnd = -1, safe = true, hitSafe = false, down = false, slid = 0; scKey('KeyD', true); await scFrames(1);
    scT($('lapl').innerHTML === 'SLIDE<br>KICK', label + ': HOLDING FORWARD THE BLUE BUTTON DOES NOT SAY SLIDE KICK', $('lapl').innerHTML);
    scKey('KeyL', true); const wp = wx;
    const ranS = await scFrames(16, i => { if (i === 1) { scKey('KeyL', false); scKey('KeyD', false); } const now = pnow();  if (flB && t0 < 0) t0 = flB.t0; if (t0 >= 0 && tHit < 0 && d.hp < hp0) tHit = now - t0; if (d.down > now) down = true; slid = Math.max(slid, wx - wp);
      if (flB && !hitSafe && now - t0 > 100) { hitSafe = true; hurtAt = -1; gojoHit(0, now); if (hurtAt >= 0) safe = false; } if (t0 >= 0 && !flB && tEnd < 0) tEnd = now - t0; });
    scKey('KeyL', false); scKey('KeyD', false); if (!ranS) return false;
    scT(t0 >= 0, label + ': WALKING FORWARD AND PRESSING BLUE DID NOT START THE SLIDE KICK', 'T0 ' + t0);
    scT(hp0 - d.hp === 8, label + ': THE SLIDE KICK DID NOT TAKE 8 HP', 'TOOK ' + (hp0 - d.hp));
    scT(tHit >= 70 && tHit <= 400, label + ': THE SLIDE KICK LANDED AT THE WRONG TIME OF THE SLIDE', 'AT ' + tHit);
    scT(down, label + ': THE SLIDE KICK DID NOT SWEEP THE ENEMY OFF HIS FEET', '');
    scT(slid >= 40 && d.x - wx >= 8 && d.x - wx <= 45 && stance === 'stand' && gojoLift === 0, label + ': HE DID NOT SLIDE UP TO THE ENEMY AND STAND UP AGAIN', 'SLID ' + slid.toFixed(1) + ', GAP ' + (d.x - wx).toFixed(1) + ', STANCE ' + stance);
    scT(tEnd >= 540 && tEnd <= 720, label + ': THE SLIDE KICK DID NOT TAKE ABOUT 0.6 S', 'ENDED AT ' + tEnd);
    scT(safe, label + ': A BLOW OF THE ENEMY TOUCHED HIM DURING THE SLIDE KICK', '');
    // the cooldown (3 s) and a kick at an enemy that is too far away (he slides 150 px and nothing is hit)
    scKey('KeyD', true); await scFrames(1); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scKey('KeyD', false); scT(!flB, label + ': THE SLIDE KICK STARTED AGAIN IN ITS COOLDOWN', '');
    if (!(await scFrames(50))) return false; d.x = wx + 400; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; const hp1 = d.hp, w1 = wx; scKey('KeyD', true); await scFrames(1); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scKey('KeyD', false);
    scT(!!flB && flB.kind === 'slide', label + ': THE SLIDE KICK DID NOT WORK AGAIN AFTER THE COOLDOWN', ''); if (!(await scFrames(14))) return false; scT(d.hp === hp1 && !flB && wx - w1 >= 120 && wx - w1 <= 175, label + ': A SLIDE KICK AT AN ENEMY OUT OF REACH WENT WRONG (IT SHOULD SLIDE 150 PX AND HIT NOTHING)', 'TOOK ' + (hp1 - d.hp) + ', SLID ' + (wx - w1).toFixed(1));
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; d.down = 0; if (!(await scFrames(10))) return false; }
  // v1.292 THE AIR KICK (in the air + forward + BLUE, or with the stick in the middle when the enemy is farther than the punches reach): he shoots at the enemy and kicks him hard (14 HP, thrown far back), flips off him and lands; 4 s cooldown
  { if (!(await scFrames(60))) return false; d.hp = d.max = 1000; d.x = wx + 120; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; hurtAt = -1; hits.n = 0; hits.until = 0;
    const hp0 = d.hp; let t0 = -1, tHit = -1, tEnd = -1, high = 0, safe = true, hitSafe = false; jumpReq = true; if (!(await scFrames(3))) return false;
    scT(cuJumpAt >= 0 && $('lapl').innerHTML === 'AIR<br>KICK', label + ': IN THE AIR WITH THE ENEMY FAR THE BLUE BUTTON DOES NOT SAY AIR KICK', 'JUMP ' + cuJumpAt + ', ' + $('lapl').innerHTML);
    d.x = wx + 30; await scFrames(1); scT($('lapl').innerHTML === 'AIR<br>FLURRY', label + ': IN THE AIR WITH THE ENEMY CLOSE THE BLUE BUTTON DOES NOT SAY AIR FLURRY', $('lapl').innerHTML);
    scKey('KeyD', true); await scFrames(1); scT($('lapl').innerHTML === 'AIR<br>KICK', label + ': IN THE AIR HOLDING FORWARD THE BLUE BUTTON DOES NOT SAY AIR KICK', $('lapl').innerHTML); scKey('KeyD', false); scKey('KeyA', true); await scFrames(1); scT($('lapl').innerHTML === 'AIR<br>FLURRY', label + ': IN THE AIR HOLDING BACK THE BLUE BUTTON DOES NOT SAY AIR FLURRY', $('lapl').innerHTML); scKey('KeyA', false);
    if (!(await scUntil(() => cuJumpAt < 0, 40))) return false; if (!(await scFrames(20))) return false;
    d.hp = d.max = 1000; d.x = wx + 120; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; hits.n = 0; hits.until = 0; hurtAt = -1; jumpReq = true; if (!(await scFrames(3))) return false; const dx0 = d.x; scKey('KeyL', true);
    const ranA = await scFrames(16, i => { if (i === 1) scKey('KeyL', false); const now = pnow(); if (flB && t0 < 0) t0 = flB.t0; if (t0 >= 0 && tHit < 0 && d.hp < hp0) tHit = now - t0; high = Math.max(high, gojoLift);
      if (flB && !hitSafe && now - t0 > 60) { hitSafe = true; hurtAt = -1; gojoHit(0, now); if (hurtAt >= 0) safe = false; } if (t0 >= 0 && !flB && tEnd < 0) tEnd = now - t0; });
    scKey('KeyL', false); if (!ranA) return false;
    scT(t0 >= 0 && hp0 - d.hp === 14, label + ': THE AIR KICK DID NOT TAKE 14 HP', 'STARTED ' + t0 + ', TOOK ' + (hp0 - d.hp));
    scT(tHit >= 130 && tHit <= 400, label + ': THE AIR KICK LANDED AT THE WRONG TIME', 'AT ' + tHit);
    scT(tEnd >= 560 && tEnd <= 800, label + ': THE AIR KICK DID NOT TAKE ABOUT 0.65 S', 'ENDED AT ' + tEnd);
    scT(high >= 14 && gojoLift === 0 && cuJumpAt < 0 && stance === 'stand', label + ': HE DID NOT FLY AT THE ENEMY AND LAND', 'HIGH ' + high + ', LIFT ' + gojoLift + ', JUMP ' + cuJumpAt + ', STANCE ' + stance);
    scT(safe, label + ': A BLOW OF THE ENEMY TOUCHED HIM DURING THE AIR KICK', '');
    if (!(await scFrames(12))) return false; scT(d.x - dx0 >= 50, label + ': THE AIR KICK DID NOT THROW THE ENEMY FAR BACK', 'MOVED ' + (d.x - dx0).toFixed(1));
    // the cooldown (4 s) and an air kick at nobody: no damage, he just lands
    d.x = wx + 120; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; jumpReq = true; await scFrames(3); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); scT(!flB, label + ': THE AIR KICK STARTED AGAIN IN ITS COOLDOWN', '');
    if (!(await scUntil(() => cuJumpAt < 0, 40))) return false; if (!(await scFrames(50))) return false; d.x = wx + 500; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; const hp2 = d.hp; jumpReq = true; await scFrames(3); scKey('KeyL', true); await scFrames(2); scKey('KeyL', false);
    scT(!!flB && flB.kind === 'airkick', label + ': THE AIR KICK DID NOT WORK AGAIN AFTER THE COOLDOWN', ''); if (!(await scFrames(14))) return false; scT(d.hp === hp2 && !flB && cuJumpAt < 0 && gojoLift === 0, label + ': AN AIR KICK AT AN ENEMY OUT OF REACH WENT WRONG (NO DAMAGE, THEN LAND)', 'TOOK ' + (hp2 - d.hp) + ', LIFT ' + gojoLift);
    d.x = wx + 200; d.vx = 0; TR.xHold = d.x; d.down = 0; if (!(await scFrames(10))) return false; }
  // v1.295 THE ULTIMATE (the DOMAIN button, key V): a 3.5 s cutscene, exactly 60 HP in six blows (17 hits), the enemy is thrown away and up and falls at the end with no fall damage, nothing touches him, 30 s wait; an enemy who dies in it is a K.O.
  { d.ko = -1; d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; domReadyAt = 0; hits.n = 0; hits.dmg = 0; hits.until = 0; hurtAt = -1; if (!(await scFrames(30))) return false;
    const hpU = d.hp, x0u = d.x, t0u = pnow(); let maxH = 0, farL = 0, farR = 0, bad = '', endAir = null, endFz = null;
    scKey('KeyV', true); await scFrames(2); scKey('KeyV', false); scT(!!flB && flB.kind === 'ult' && domReadyAt - pnow() > 25000, label + ': THE ULTIMATE DID NOT START (OR HAD NO 30 S WAIT)', 'FLB ' + (flB && flB.kind) + ', WAIT ' + (domReadyAt - pnow()));
    if (!(await scFrames(20))) return false; hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt < 0, label + ': THE ENEMY HURT HIM IN THE ULTIMATE', '');
    if (!(await scFrames(70, () => { if (!flB) { if (endAir === null) { endAir = !!(d.air && d.air.hover); endFz = d.flFrozen; } return; } maxH = Math.max(maxH, d.airH || 0); farL = Math.min(farL, d.x - x0u); farR = Math.max(farR, d.x - x0u); if (!d.flFrozen) bad = 'NOT HELD'; if (!(Math.abs(wx) < 1e5)) bad = 'CAMERA ' + wx; }))) return false;
    scT(!flB && pnow() - t0u >= 3300 && pnow() - t0u < 6000, label + ': THE ULTIMATE DID NOT END', 'FLB ' + (flB && flB.kind) + ', TOOK ' + (pnow() - t0u));
    scT(hpU - d.hp === 60 && hits.n >= 17, label + ': THE ULTIMATE DID NOT TAKE EXACTLY 60 HP IN 17 OR MORE HITS', 'TOOK ' + (hpU - d.hp) + ', HITS ' + hits.n);
    scT(maxH >= 45 && farR - farL >= 150 && bad === '', label + ': THE ENEMY WAS NOT THROWN AWAY AND UP AND HELD', 'HEIGHT ' + maxH + ', LEFT ' + farL + ', RIGHT ' + farR + ' ' + bad);
    scT(endAir === true && endFz === false, label + ': THE ENEMY WAS NOT LET GO IN THE AIR AT THE END', 'AIR ' + endAir + ', FROZEN ' + endFz);
    if (!(await scUntil(() => !d.air, 80))) return false; scT(hpU - d.hp === 60, label + ': THE ENEMY TOOK FALL DAMAGE AFTER THE ULTIMATE', 'TOOK ' + (hpU - d.hp));
    scKey('KeyV', true); await scFrames(2); scKey('KeyV', false); scT(!flB, label + ': THE ULTIMATE STARTED AGAIN DURING ITS WAIT', '');
    d.hp = d.max = 1000; d.x = wx + 70; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; TR.xHold = d.x; domReadyAt = 0; d.hp = 30; if (!(await scFrames(3))) return false;
    scKey('KeyV', true); await scFrames(2); scKey('KeyV', false); if (!(await scUntil(() => d.ko >= 0 || !flB, 90))) return false; await scFrames(6);
    scT(d.ko >= 0 && !flB && d.hp <= 0 && Math.abs(wx) < 1e5 && !d.flFrozen, label + ': AN ENEMY WHO DIES IN THE ULTIMATE WAS NOT KNOCKED OUT PROPERLY', 'KO ' + d.ko + ', HP ' + d.hp + ', FLB ' + (flB && flB.kind) + ', WX ' + wx);
    d.ko = -1; d.hp = d.max = 1000; d.x = wx + 200; d.vx = 0; d.air = null; d.down = 0; d.stunUntil = 0; TR.xHold = d.x; domReadyAt = 0; if (!(await scFrames(20))) return false; }
  // v1.296 THE FATALITY (the FATALITY button, key H): only with the enemy at 20 % health or less and close; a cutscene of about 9 s (its own clock: slow motion, zoom, cinema bars, the pad hidden): a grab and punches, two dodges, a kick, fast punches from both sides, then the neck snap: the enemy is killed (34 HP before, never the last HP early), nothing touches him
  { if (!(await scUntil(() => vs.ph === 'fight', 400))) return false; dummy.ko = -1; dummy.hp = dummy.max = 1000; dummy.x = wx + 40; dummy.vx = 0; dummy.stunUntil = 0; dummy.air = null; dummy.down = 0; TR.xHold = dummy.x; hits.n = 0; hits.dmg = 0; hits.until = 0; hurtAt = -1; if (!(await scFrames(30))) return false;
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false); if (!(await scFrames(14))) return false; scT(!flB && flFatState(pnow()) === 1, label + ': THE FATALITY STARTED WITH THE ENEMY AT FULL HEALTH', 'FLB ' + (flB && flB.kind) + ', STATE ' + flFatState(pnow()));
    dummy.hp = 200; dummy.x = wx + 100; dummy.vx = 0; TR.xHold = dummy.x; if (!(await scFrames(3))) return false; scKey('KeyH', true); await scFrames(2); scKey('KeyH', false); if (!(await scFrames(14))) return false; scT(!flB && flFatState(pnow()) === 2, label + ': THE FATALITY STARTED WITH THE ENEMY TOO FAR AWAY', 'FLB ' + (flB && flB.kind) + ', STATE ' + flFatState(pnow()));
    dummy.x = wx + 40; dummy.vx = 0; TR.xHold = dummy.x; if (!(await scFrames(3))) return false; scT(flFatState(pnow()) === 0 && $('fat').classList.contains('rdy'), label + ': THE FATALITY BUTTON IS NOT READY WITH THE ENEMY AT 20 % AND CLOSE', 'STATE ' + flFatState(pnow()) + ', RDY ' + $('fat').classList.contains('rdy'));
    const t0u = pnow(); let preMin = 1e9, hpPre = -1, bad = '', sl = 0, sr = 0, hitsMax = 0, killed = false, endAt = 0, splits = 0, koAge = 0, lag = 0, maxZ = 1, barsOk = false, padOk = false, liveLate = false;
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false); scT(!!flB && flB.kind === 'fat', label + ': THE FATALITY DID NOT START', 'FLB ' + (flB && flB.kind));
    if (!(await scFrames(20))) return false; hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt < 0, label + ': THE ENEMY HURT HIM IN THE FATALITY', '');
    if (!(await scFrames(230, () => { if (dummy.ko >= 0 && dummy.hp <= 0) { killed = true; if (!koAge) koAge = pnow() - (dummy.koAt || dummy.ko); } if (!flB) { if (!endAt && hitsMax > 0) endAt = pnow(); return; } const e = flB.te; splits = Math.max(splits, flB.splits || 0); if (e >= 3400 && !lag) lag = (pnow() - flB.t0) - e; maxZ = Math.max(maxZ, flB.zZ || 1); if (e > 900 && e < 1300) { padOk = $('pad').classList.contains('cine'); const px = ctx.getImageData(Math.floor(VW / 2), 3, 1, 1).data; barsOk = px[0] + px[1] + px[2] < 40; } if (e > 4000 && dummy.ko < 0) liveLate = true; hitsMax = Math.max(hitsMax, hits.n); if (dummy.ko < 0) preMin = Math.min(preMin, dummy.hp); if (e >= 3300 && e < 3340 && hpPre < 0) hpPre = dummy.hp; if (!flB.dead && !dummy.flFrozen) bad = 'NOT HELD'; if (!(Math.abs(wx) < 1e5)) bad = 'CAMERA ' + wx; if (flB.fx < flB.ex - 10) sl++; if (flB.fx > flB.ex + 10) sr++; }))) return false;
    scT(!flB && endAt - t0u >= 8000 && endAt - t0u < 13500, label + ': THE FATALITY DID NOT END (OR IT IS NOT ABOUT 9 S WITH THE SLOW MOTION)', 'FLB ' + (flB && flB.kind) + ', TOOK ' + (endAt - t0u));
    scT(splits > 20 && koAge > 10000 && dummy.rx !== 4, label + ': THE ENEMY HEAD WAS NOT TWISTED (DRAWN IN TWO PIECES) OR THE K.O. DID NOT START WITH HIM ALREADY ON THE FLOOR', 'SPLIT DRAWS ' + splits + ', K.O. AGE ' + Math.round(koAge));
    scT(padOk && barsOk && !$('pad').classList.contains('cine') && lag > 1000 && maxZ >= 2.4 && liveLate, label + ': THE FATALITY IS NOT A CUTSCENE (PAD HIDDEN, CINEMA BARS, SLOW MOTION, ZOOM, THE KNOCK-OUT ONLY AT THE END, THE PAD BACK AFTER)', 'PAD ' + padOk + ', BARS ' + barsOk + ', PAD BACK ' + !$('pad').classList.contains('cine') + ', LAG ' + Math.round(lag) + ', ZOOM ' + maxZ.toFixed(2) + ', ALIVE LATE ' + liveLate);
    scT(killed, label + ': THE NECK SNAP DID NOT KILL THE ENEMY', 'KO ' + dummy.ko + ', HP ' + dummy.hp);
    scT(hpPre <= 166 && hpPre >= 100 && preMin >= 1 && hitsMax >= 13, label + ': THE BLOWS BEFORE THE NECK SNAP SHOULD TAKE 34 HP (13 HITS, A LITTLE MORE WITH BLEEDING) AND LEAVE HIM ALIVE', 'HP BEFORE ' + hpPre + ', LOWEST ' + preMin + ', HITS ' + hitsMax);
    scT(sl > 8 && sr > 8 && bad === '', label + ': FLASH WAS NOT IN FRONT OF AND BEHIND THE ENEMY, OR THE ENEMY WAS NOT HELD', 'FRONT ' + sl + ', BEHIND ' + sr + ' ' + bad);
    if (!(await scUntil(() => vs.ph === 'fight', 400))) return false; dummy.ko = -1; dummy.hp = dummy.max = 1000; dummy.x = wx + 40; dummy.vx = 0; dummy.stunUntil = 0; dummy.air = null; dummy.down = 0; TR.xHold = dummy.x; if (!(await scFrames(10))) return false;
    // an enemy with 10 HP is still alive until the neck snap, and then dead
    dummy.hp = 10; dummy.x = wx + 40; dummy.vx = 0; TR.xHold = dummy.x; if (!(await scFrames(3))) return false; let low = 1e9, alive3 = false, died = false, lastE = -1, deadE = -1;
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false); if (!(await scFrames(230, () => { if (dummy.ko >= 0) { died = true; if (deadE < 0 && flB) deadE = flB.te; } if (!flB) return; const e = flB.te; lastE = e; if (dummy.ko < 0) low = Math.min(low, dummy.hp); if (e >= 3000 && dummy.ko < 0) alive3 = true; }))) return false;
    scT(alive3 && low >= 1 && died && !flB && Math.abs(wx) < 1e5 && !dummy.flFrozen, label + ': AN ENEMY WITH 10 HP DID NOT LIVE UNTIL THE NECK SNAP AND THEN DIE', 'ALIVE ' + alive3 + ' (LAST E ' + lastE + ', DEAD AT ' + deadE + '), LOWEST ' + low + ', DIED ' + died + ', KO ' + dummy.ko + ', HP ' + dummy.hp + ', FLB ' + (flB && flB.kind) + ', WX ' + wx);
    if (!(await scUntil(() => vs.ph === 'fight', 400))) return false; dummy.ko = -1; dummy.hp = dummy.max = 1000; dummy.x = wx + 200; dummy.vx = 0; dummy.air = null; dummy.down = 0; dummy.stunUntil = 0; TR.xHold = dummy.x; if (!(await scFrames(20))) return false; }
  // every other button does nothing: the stick up, down, attack, dash, block, the powers
  const keys = ['KeyE', 'KeyQ']; let kp = null; did = 0;      // (every key but the ones he has (B block, J attack, K dash, L blitz, Space jump, S / C crouch): tested above and below)
  const ran2 = await scFrames(60, i => { if (kp) { scKey(kp, false); kp = null; } if (i % 3 === 0) { kp = keys[(i / 3) % keys.length]; scKey(kp, true); } if (cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' || cuJumpAt >= 0 || gojoLift > 0) did++; });
  if (kp) scKey(kp, false);
  scT(did === 0, label + ': HE DID SOMETHING WITH A BUTTON HE DOES NOT HAVE (JUMP, CROUCH, ATTACK, DASH, BLOCK)', 'FRAMES ' + did);
  show('title'); return ran2;
}
async function scFlFoe() {      // v1.294 FLASH AS THE ENEMY (Training): his blows hurt you, his BLITZ is a hit and run (you are hurt, he is back where he started), his SLIDE KICK hurts you
  const label = 'FLASH AS THE ENEMY'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 });
  try { startPractice('gojo', 'cu8'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  scT(vs.foe === 'cu8' && fsWhy('train', 1, 'cu8') === '' && TRF.includes('cu8') && !!CU_GAME[8].bz, label + ': FLASH CANNOT BE PICKED AS THE ENEMY', '');
  const d = dummy; d.mode = 'fighter'; if (!(await scUntil(() => pnow() - d.born > 1700, 80))) return false;
  const hit = async (kind, gapx, frames) => { d.ai = 'rest'; d.aiAt = pnow(); d.restFor = 5000; d.fa = null; d.x = wx + gapx; d.vx = 0; d.stunUntil = 0; vs.hp = PHP; hurtAt = -1; hurtEnd = -1e9; const x0 = d.x; cuenStart(0, pnow(), kind); const ran = await scFrames(frames, () => { vs.hp = Math.min(vs.hp, PHP); }); return { ran, x0, hp: vs.hp, fa: d.fa }; };
  let R = await hit('cu', 20, 14); for (let tr = 0; tr < 3 && R.ran && R.hp >= PHP; tr++) { await scFrames(20); R = await hit('cu', 20, 14); } if (!R.ran) return false;      // (the first try may find him between two of his own states: three tries) scT(R.hp < PHP, label + ': HIS RIGHT HOOK DID NOT HURT YOU', 'HEALTH ' + R.hp);
  R = await hit('flblitz', 150, 24); if (!R.ran) return false; scT(R.hp < PHP && !R.fa && Math.abs(d.x - R.x0) <= 12, label + ': HIS BLITZ DID NOT HURT YOU AND END WHERE HE STARTED', 'HEALTH ' + R.hp + ', AT ' + (d.x - R.x0).toFixed(1) + ', ACTION ' + (R.fa && R.fa.type));
  R = await hit('flslide', 100, 16); if (!R.ran) return false; scT(R.hp < PHP && !R.fa, label + ': HIS SLIDE KICK DID NOT HURT YOU', 'HEALTH ' + R.hp + ', ACTION ' + (R.fa && R.fa.type));
  d.ai = 'think'; d.fa = null; d.restFor = 0; vs.hp = PHP; show('title'); return true;
}
async function scBm() {      // v1.309 BLOCK ON THE MOVE AND CROUCHED: Yuji, Verity, Sukuna, Ryu, Iron Man, Gambit, Flash and Heian Sukuna: blocking and walking (half speed, the guard on the legs of the walk), crouching and then blocking (the guard on the crouch), crouch-walking with the guard up
  const label0 = 'BLOCKING ON THE MOVE AND CROUCHED'; SC.say = label0; SET.gore = 0;
  for (const [w, nm, mixW, mixC] of [['yuji', 'YUJI', false, true], ['verity', 'VERITY', true, true], ['cu3', 'SUKUNA', true, true], ['cu4', 'RYU', true, true], ['cu5', 'IRON MAN', true, true], ['cu7', 'GAMBIT', true, true], ['cu8', 'FLASH', false, false], ['cu6', 'HEIAN SUKUNA', false, false]]) {
    const L = nm + ': ' + label0; SC.say = L;
    try { Object.assign(TR, { beh: 0, ehp: 0, php: 1, pce: 0 }); startPractice(w, 'gojo'); } catch (e) { scErr(e, L + ' START'); continue; }
    if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + L, 'STATE ' + state); show('title'); return true; }
    if (!(await scIntro())) { show('title'); return false; }
    const d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 400; d.vx = 0; TR.xHold = d.x; hurtAt = -1; vs.hp = PHP; if (!(await scFrames(8))) return false;
    const walk = async (blk, n) => { blockHeld = blk; if (blk && !(await scFrames(4))) return null; const w0 = wx; scKey('KeyD', true); const ok = await scFrames(n); scKey('KeyD', false); blockHeld = false; if (!ok) return null; return wx - w0; };
    const free = await walk(false, 12); if (free === null) return false; if (!(await scFrames(10))) return false;
    const m0 = BK_N; const mv = await walk(true, 12); if (mv === null) return false; const mx1 = BK_N - m0;
    scT(mv > 0.3 * free && mv < 0.7 * free, L + ': HE DID NOT WALK AT HALF HIS SPEED WHILE BLOCKING', 'MOVED ' + mv.toFixed(1) + ' OF ' + free.toFixed(1));
    scT(!mixW || mx1 > 0, L + ': WALKING WITH THE BLOCK UP DID NOT USE THE GUARD ON THE LEGS OF THE WALK', 'NEW MIXES ' + mx1);
    if (!(await scFrames(14))) return false; blockHeld = false; blkAt = blkEnd = -1; crReq = true; if (!(await scUntil(() => stance === 'crouch', 40, 100))) { scNote('fail', L + ': HE DID NOT CROUCH', 'STANCE ' + stance); continue; }
    if (!(await scFrames(4))) return false; const m1 = BK_N; blockHeld = true; if (!(await scFrames(6))) return false; const okc = blkAt >= 0 && stance === 'crouch'; const mx2 = BK_N - m1;
    scT(okc || !mixC && w === 'cu6', L + ': HE COULD NOT BLOCK CROUCHED', 'BLKAT ' + blkAt + ', STANCE ' + stance);
    scT(!mixC || mx2 > 0, L + ': BLOCKING CROUCHED DID NOT USE THE GUARD ON THE CROUCH', 'NEW MIXES ' + mx2 + ', TOTAL ' + BK_N + ', MODE ' + mode);
    const w1 = wx; scKey('KeyD', true); const okk = await scFrames(8); scKey('KeyD', false); if (!okk) return false; scT(wx - w1 > 0.5 || w === 'cu7' || w === 'verity', L + ': HE DID NOT CROUCH-WALK WITH THE BLOCK UP', 'MOVED ' + (wx - w1).toFixed(1));
    blockHeld = false; if (!(await scFrames(6))) return false; crReq = true; if (!(await scUntil(() => stance === 'stand', 40, 100))) { scNote('fail', L + ': HE DID NOT STAND UP', 'STANCE ' + stance); continue; }
  }
  show('title'); return true;
}
async function scGf() {      // v1.314 GAMBIT'S FATALITY (the FATALITY button, key H): the rules of Flash's (the enemy at 20 % or less and close), any mode (it puts Rod and Cards away); a cutscene of about 10 s: the punch, the rod slam that lifts him, the cards (6 cuts), the sharpened rod, the stab, the brain, FATALITY, K.O.
  const label = 'GAMBIT FATALITY'; SC.say = label; SET.gore = 0; const nog = window.__noGore; window.__noGore = false; Object.assign(TR, { beh: 0, ehp: 0, php: 1, pce: 0 });
  try { startPractice('cu7', 'gojo'); } catch (e) { scErr(e, label + ' START'); window.__noGore = nog; return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); window.__noGore = nog; return true; }
  if (!(await scIntro())) { show('title'); window.__noGore = nog; return false; }
  const d = dummy, G7 = CU_GAME[7], prep = (hp, ex) => { const d = dummy; d.ko = -1; d.max = 1000; d.hp = hp; d.x = wx + ex; d.vx = 0; d.stunUntil = 0; d.air = null; d.down = 0; d.flFrozen = false; TR.xHold = d.x; hurtAt = -1; hits.n = 0; hits.dmg = 0; hits.until = 0; };
  const tap = async k => { scKey(k, true); await scFrames(2); scKey(k, false); };
  scT(getComputedStyle($('fat')).visibility === 'visible', label + ': THE FATALITY BUTTON SHOULD SHOW FOR GAMBIT', ''); prep(1000, 40); if (!(await scFrames(4))) return false; await tap('KeyH'); if (!(await scFrames(10))) return false; scT(!gbS && gbFatState(pnow()) === 1, label + ': THE FATALITY STARTED WITH THE ENEMY AT FULL HEALTH', 'S ' + (gbS && gbS.kind) + ', STATE ' + gbFatState(pnow()));
  prep(200, 100); if (!(await scFrames(4))) return false; await tap('KeyH'); if (!(await scFrames(10))) return false; scT(!gbS && gbFatState(pnow()) === 2, label + ': THE FATALITY STARTED WITH THE ENEMY TOO FAR AWAY', 'S ' + (gbS && gbS.kind));
  await tap('KeyE'); await tap('KeyE'); if (!(await scFrames(6))) return false; const wasRod = gbRodOn();      // (Rod mode on: the fatality puts it away)
  prep(200, 40); if (!(await scFrames(4))) return false; scT(wasRod && gbFatState(pnow()) === 0, label + ': THE FATALITY BUTTON IS NOT READY WITH THE ENEMY AT 20 % AND CLOSE (IN ROD MODE)', 'ROD ' + wasRod + ', STATE ' + gbFatState(pnow()));
  const t0 = pnow(); let hitsN = 0, koSeen = false, maxZ = 1, padOk = false, liveLate = false, minHp = 1e9, maxAir = 0, rodSeen = 0, cardsMax = 0, cutsMax = 0, brain = false, sharp = false, hiTe = 0, hurtDuring = false; const S0 = {};
  await tap('KeyH'); scT(!!gbS && gbS.kind === 'gbfat' && !gbRodOn() && G7.frames === G7.std.frames, label + ': THE FATALITY DID NOT START (OR DID NOT PUT THE ROD MODE AWAY)', 'S ' + (gbS && gbS.kind) + ', ROD ' + gbRodOn());
  if (!(await scFrames(20))) return false; hurtAt = -1; gojoHit(0, pnow()); scT(hurtAt < 0, label + ': THE ENEMY HURT HIM IN THE FATALITY', '');
  let endAt = 0; if (!(await scFrames(260, () => { hitsN = Math.max(hitsN, hits.n); if (d.ko >= 0 && d.hp <= 0) koSeen = true; if (!gbS) { if (!endAt) endAt = pnow(); return; } const S = gbS, te = S.te; hiTe = Math.max(hiTe, te); maxZ = Math.max(maxZ, S.zZ || 1); if (te > 900 && te < 1300) padOk = $('pad').classList.contains('cine'); if (d.ko < 0) minHp = Math.min(minHp, d.hp); if (te > 5000 && te < 6600 && d.ko < 0) liveLate = true; maxAir = Math.max(maxAir, d.airH || 0); cardsMax = Math.max(cardsMax, S.cards.length); cutsMax = Math.max(cutsMax, S.cuts.length); if (S.brain) brain = true; if (S.hit.sp) sharp = true; hitsN = Math.max(hitsN, hits.n); if (te > 3990 && te < 4600 && gbFatRod(pnow(), 144)) rodSeen++; }))) return false;
  scT(!gbS && endAt - t0 >= 8000 && endAt - t0 < 14500 && hiTe >= GF_END - 100, label + ': THE FATALITY DID NOT END (OR IT IS NOT ABOUT 10 S WITH THE SLOW MOTION)', 'S ' + (gbS && gbS.kind) + ', TOOK ' + (endAt - t0) + ', TE ' + hiTe);
  scT(padOk && !$('pad').classList.contains('cine') && maxZ >= 2.4 && liveLate && koSeen && !d.flFrozen && hitsN === 1, label + ': THE FATALITY IS NOT A CUTSCENE (PAD HIDDEN, ZOOM, THE KNOCK-OUT ONLY AT THE END, THE PAD BACK AFTER)', 'PAD ' + padOk + ', PAD BACK ' + !$('pad').classList.contains('cine') + ', ZOOM ' + maxZ.toFixed(2) + ', ALIVE LATE ' + liveLate + ', KO ' + koSeen + ', HP ' + d.hp + ', HITS ' + hitsN);
  scT(maxAir >= 25 && cardsMax === 6 && cutsMax >= 7 && brain && minHp >= 1 && rodSeen > 0, label + ': THE SCENE DID NOT LIFT HIM, CUT HIM WITH SIX CARDS, STAB HIM WITH THE ROD AND DROP THE BRAIN (OR HE DIED TOO SOON)', 'AIR ' + maxAir.toFixed(1) + ', CARDS ' + cardsMax + ', CUTS ' + cutsMax + ', BRAIN ' + brain + ', LOWEST HP ' + minHp + ', ROD FRAMES ' + rodSeen);
  scT(sharp, label + ': THE ROD WAS NOT CUT TO A POINT', '');
  window.__noGore = true; { if (!(await scUntil(() => vs.ph === 'fight', 400))) { window.__noGore = nog; return false; } prep(200, 40); if (!(await scFrames(24))) return false; await tap('KeyH'); let br = false, cuts = 0, died = false; if (!(await scFrames(260, () => { if (dummy.ko >= 0) died = true; if (gbS) { if (gbS.brain) br = true; cuts = Math.max(cuts, gbS.cuts.length); } }))) return false; scT(!br && !gbS && died, label + ': WITH THE GORE OFF THE FATALITY SHOWED A BRAIN (OR DID NOT END)', 'BRAIN ' + br + ', S ' + (gbS && gbS.kind) + ', KO ' + died + ', STATE ' + gbFatState(pnow()) + ', HP ' + d.hp + ', DX ' + (d.x - wx).toFixed(0) + ', PH ' + vs.ph + ', CE ' + ce); }
  window.__noGore = nog; show('title'); return true;
}
async function scMg() {      // v1.315 MAGNETO: 22 pictures (12 idle, 10 walk), Training only: the stick is the only button, he walks forward and back (46 and 40 px/s), every other key does nothing
  const label = 'MAGNETO STANDS AND WALKS'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice('cu9', 'gojo'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const g = CU_GAME[9], d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 300; d.vx = 0; TR.xHold = d.x; const vis = i => getComputedStyle($(i)).visibility;
  scT(!!g && g.name === 'MAGNETO' && g.frames.length === 12 && g.walk.length === 10 && [].concat(g.frames, g.walk).every(c => c.width === 64 && c.height === 64) && g.jump.length === 0 && g.atk.length === 0 && !g.wbk && !g.cwk && g.st.fw === 46 && g.st.bk === 40, label + ': HIS PICTURES (12 IDLE, 10 WALK) OR HIS SPEEDS ARE NOT THERE', '');
  scT(vs.me === 'cu9' && NAMES.cu9 === 'MAGNETO' && document.body.classList.contains('mg') && vis('pad') === 'visible' && vis('joy') === 'visible' && ['atk', 'blk', 'dash', 'lap', 'ce', 'dom', 'fat', 'sns'].every(i => vis(i) === 'hidden'), label + ': THE STICK SHOULD BE THE ONLY BUTTON FOR MAGNETO', '');
  scT(fsWhy('battle', 0, 'cu9') === 'TRAINING ONLY' && fsWhy('train', 0, 'cu9') === '' && fsWhy('train', 1, 'cu9') === 'NOT AS ENEMY', label + ': MAGNETO SHOULD BE PLAYABLE IN TRAINING ONLY (NOT IN BATTLE, NOT AS THE TRAINING ENEMY)', fsWhy('battle', 0, 'cu9') + ' / ' + fsWhy('train', 0, 'cu9') + ' / ' + fsWhy('train', 1, 'cu9'));
  let w0 = wx; scKey('KeyD', true); let ok = await scFrames(12); scKey('KeyD', false); if (!ok) return false; const fwd = wx - w0;
  if (!(await scFrames(8))) return false; w0 = wx; scKey('KeyA', true); ok = await scFrames(12); scKey('KeyA', false); if (!ok) return false; const back = w0 - wx;
  scT(fwd > 20 && fwd < 70 && back > 15 && back < 65 && fwd > back * 0.9, label + ': HE DID NOT WALK FORWARD AND BACK AT ABOUT 46 AND 40 PX/S', 'FORWARD ' + fwd.toFixed(1) + ', BACK ' + back.toFixed(1));
  const keys = ['Space', 'KeyS', 'KeyJ', 'KeyK', 'KeyB', 'KeyL', 'KeyE', 'KeyV', 'KeyH', 'KeyQ', 'KeyC']; let kp = null, did = 0;
  const ran = await scFrames(66, i => { if (kp) { scKey(kp, false); kp = null; } if (i % 3 === 0) { kp = keys[(i / 3) % keys.length]; scKey(kp, true); } if (cuAtkAt >= 0 || cuDash || blkAt >= 0 || stance !== 'stand' || cuJumpAt >= 0 || gojoLift > 0) did++; });
  if (kp) scKey(kp, false); if (!ran) return false; scT(did === 0, label + ': HE DID SOMETHING WITH A BUTTON HE DOES NOT HAVE', 'FRAMES ' + did);
  show('title'); return true;
}
async function scFighters() {
  SC.sec = 'FIGHTERS'; scCov('FIGHTERS', 0, SC_WHO.length + 7); SC.plan = (SC_WHO.length + 7) * 280; SC.done = 0; if (!(await scRound(0))) return;
  if (!(await scSeg('IRON MAN IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('cu5', 'gojo'); }, 100, 77))) return;      // (v1.190 Iron Man: walks and jumps in Training, nothing else; the enemy fights back and his health is normal, so he is hit and knocked out too)
  scCov('FIGHTERS', 1, 0);
  if (!(await scSeg('HEIAN SUKUNA IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('cu6', 'gojo'); }, 100, 80))) return;      // (v1.223 Heian Sukuna: stands and walks in Training, nothing else; the enemy fights back and his health is normal, so he is hit and knocked out too)
  scCov('FIGHTERS', 1, 0);
  if (!(await scSeg('GAMBIT IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('cu7', 'gojo'); }, 100, 81))) return;      // (v1.271 Gambit, v1.272 he walks and jumps in Training; the enemy fights back and his health is normal, so he is hit too)
  scCov('FIGHTERS', 1, 0);
  if (!(await scGb())) return;
  if (!(await scSeg('MAGNETO IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('cu9', 'gojo'); }, 100, 84))) return;      // (v1.315 Magneto stands and walks in Training; the enemy fights back and his health bar goes down)
  scCov('FIGHTERS', 1, 0);
  if (!(await scBm())) return;
  if (!(await scGf())) return;
  if (!(await scMg())) return;
  if (!(await scSeg('FLASH IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('cu8', 'gojo'); }, 100, 82))) return;      // (v1.280 Flash stands and walks in Training; the enemy fights back and his health is normal, so he is hit too)
  scCov('FIGHTERS', 1, 0);
  if (!(await scFl())) return;
  if (!(await scFlFoe())) return;
  if (!(await scSeg('FLASH AS THE ENEMY IN FREE PLAY', () => { SET.gore = 0; Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0 }); startPractice('yuji', 'cu8'); }, 100, 83))) return;      // (v1.294 the enemy Flash fights on his own)
  if (!(await scShr())) return;
  if (!(await scSeg('IRON MAN AS THE ENEMY IN FREE PLAY', () => { SET.gore = 1; Object.assign(TR, { beh: 1, ehp: 0, php: 0, pce: 0 }); startPractice('gojo', 'cu5'); }, 100, 78))) return;      // (v1.208 the enemy Iron Man fights back: his chain, his bolts, his uppercut, his UNIBEAM)
  scCov('FIGHTERS', 1, 0);
  if (!(await scSeg('RYU AGAINST IRON MAN', () => { SET.gore = 2; vsPick.me = 'cu4'; vsPick.foe = 'cu5'; startMatch(2); }, 160, 79))) return;
  scCov('FIGHTERS', 1, 0);
}
async function scMore() {      // the time that is left of the minute: more random fights
  SC.sec = 'MORE FIGHTS'; SC.plan = 1e9; let r = 1; while (await scRound(r)) { r++; scCov('ROUNDS', 1, 0); }
}

// ---------------------------------------------------------------- MOVES: every button in every direction, one at a time, against an enemy who stands still
async function scMoves() {
  SC.sec = 'MOVES'; const DIRS = [['', 'STANDING'], ['KeyD', 'FORWARD'], ['KeyA', 'BACK'], ['KeyS', 'CROUCHING'], ['Space', 'JUMPING']], BTN = [['KeyJ', 'ATTACK'], ['KeyL', 'BLUE'], ['KeyK', 'DASH']];
  const V = []; for (const [d, dn] of DIRS) for (const [k, kn] of BTN) V.push([d, k, 0, dn + ' ' + kn]); V.push(['', 'KeyJ', 1, 'HOLD ATTACK'], ['KeyD', 'KeyJ', 1, 'FORWARD HOLD ATTACK'], ['', 'KeyE', 0, 'CURSED ENERGY'], ['', 'KeyQ', 0, 'SENSE'], ['', 'KeyB', 1, 'BLOCK']);
  scCov('MOVES', 0, SC_WHO.length * V.length + V.length - 1 + SC_IR_N + SC_RY_N); SC.plan = SC_WHO.length * (V.length * 20 + 30) + (SC_IR_N + SC_RY_N) * 40; SC.done = 0;
  for (let i = 0; i < SC_WHO.length; i++) {
    const w = SC_WHO[i]; SC.say = SC_NAME[w] + ' START'; SET.gore = 0;
    try { Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0, put: 2 }); startPractice(w, 'gojo'); } catch (e) { scErr(e, SC_NAME[w] + ' START'); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; scNote('fail', 'THE FIGHT NEVER BEGAN: ' + SC_NAME[w], 'FREE PLAY'); continue; }
    await scFrames(2, null, 600);
    for (const gbm of (w === 'cu4' ? [false, true] : [false])) {      // (Ryu twice: the second time with his GRANITE BLAST mode on, v1.170)
      if (gbm) { scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); await scFrames(4); }
      for (const [d, k, hold, nm] of (gbm ? V.filter(v => v[1] !== 'KeyE') : V)) {
        SC.say = SC_NAME[w] + (gbm ? ' (GRANITE MODE)' : '') + ': ' + nm;
        try { trainReset(); TR.put = 2; trainPut(); if (d) scKey(d, true); } catch (e) { scErr(e, SC.say); }
        if (d === 'Space') { await scFrames(5); scKey(d, false); await scFrames(2); }
        scKey(k, true); const a = await scFrames(hold ? 18 : 2); scKey(k, false); const b = a && await scFrames(hold ? 6 : 10);
        if (d && d !== 'Space') scKey(d, false); const c = b && await scFrames(3); scCheck();
        if (!c) { for (const x of ['KeyD', 'KeyA', 'KeyS', 'Space', 'KeyJ', 'KeyL', 'KeyK', 'KeyE', 'KeyQ', 'KeyB']) scKey(x, false); show('title'); return; }
        scCov('MOVES', 1, 0);
      }

    }
    show('title');
  }
  await scIronMoves(); await scRyuTurned();
}
// v1.205 RYU IS DRAWN TURNED OVER (tools/ryu_parts.py: the whole figure, not a flipped picture): he looks as in the updated image, face, chest and long front leg towards the enemy on his right, his guard on his back side, and every blow swings at the enemy; the numbers of his body and of his blows are measured on these pictures. Nine checks: every row of his sheet is complete (15 pictures, each with a figure in it); his guard is on his back side at the height of his chest; the tip of every punch is the rows of the arm (his long front foot is no part of a punch: with it in the tip the foot touched the enemy first and the fist stopped 10 - 25 px short, a punch at the air); every blow still reaches an enemy 60 px away with its step in; a blow of his hits an enemy 50 px in front of him; the beam of every blast of the hair cannon starts in front of him; the hair cannon of JUST THIS ONCE is in front of him; the pictures of JUST THIS ONCE keep his body where the stance has it (no jump sideways when it starts); and a live blast leaves the hair on his right.
const SC_RY_N = 9;
async function scRyuTurned() {
  const ok = (c, what, d) => { scT(c, 'RYU: ' + what, d || ''); scCov('MOVES', 1, 0); };
  const set = (me, foe) => { try { Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0, put: 2 }); startPractice(me, foe); return true; } catch (e) { scErr(e, 'RYU TURNED START'); return false; } };
  const alpha = c => { const d = c.getContext('2d').getImageData(0, 0, 64, 64).data, cols = [], mid = []; let n = 0; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (d[(y * 64 + x) * 4 + 3] > 127) { n++; cols.push(x); if (y >= 24 && y < 44) mid.push(x); } const s = mid.length >= 40 ? mid : cols; return { n, torso: s.length ? s.sort((p, q) => p - q)[s.length >> 1] : -1 }; };      // (how many pixels a picture has, and the middle column of his torso: the middle of what is there in rows 24 - 43, or of the whole picture when little is there)
  if (!set('cu4', 'gojo') || !(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) return; await scFrames(2, null, 600);
  SC.say = 'RYU: TURNED OVER'; const g = CU_GAME[4], rows = [];
  for (const k of ['frames', 'walk', 'wbk', 'jump', 'hu', 'ko', 'bl', 'df', 'db', 'cr', 'ci', 'cwk']) if ((g[k] || []).length) rows.push([k, g[k]]);
  Object.keys(g.hus || {}).forEach(k => g.hus[k] && g.hus[k].f && rows.push(['hus.' + k, g.hus[k].f])); g.atk.forEach((a, k) => rows.push(['atk' + k, a])); Object.keys(g.ulr).forEach(k => rows.push(['ulr.' + k, g.ulr[k]]));
  const bad = []; let pics = 0; for (const [k, a] of rows) { if (a.length < 15) bad.push(k + ' HAS ' + a.length); for (const c of a) { pics++; if (c.width !== 64 || c.height !== 64 || alpha(c).n < 150) { bad.push(k + ' EMPTY OR NOT 64 x 64'); break; } } }
  ok(RYU_ROWS.length === 40 && rows.length >= 40 && pics >= 600 && !bad.length, 'A ROW OF HIS SHEET IS NOT COMPLETE: ' + rows.length + ' ROWS, ' + pics + ' PICTURES', bad.slice(0, 4).join(', '));
  { const b = [20, 24, 28].map(k => g.body[k]).filter(Boolean); ok(b.length === 3 && b.every(q => -q[0] >= q[1] + 8), 'HIS GUARD IS NOT ON HIS BACK SIDE AT THE HEIGHT OF HIS CHEST (BODY ROWS 20 / 24 / 28: ' + JSON.stringify(b) + ')'); }      // (turned over, his arms in front of his face are on the side he has his back to: his body reaches 8 px or more further to his back than to his front there)
  { const w = [], P = new Set([0, 1, 3, 6, 8]); g.ev.forEach((l, k) => { let n = 0; l.forEach(e => { if (e.k !== 'i' || !e.tip) return; const punch = k === 10 ? n !== 3 : P.has(k); n++; const low = Math.max(...Object.keys(e.tip).map(Number)); if (punch && low > 46) w.push(RY_MV[k].n + (k === 10 ? ' ' + n : '') + ' reaches row ' + low); }); }); ok(w.length === 0, 'A PUNCH OF HIS COUNTS HIS PLANTED FOOT AS PART OF THE BLOW, SO THE MAGNET STOPS WHEN THE FOOT TOUCHES THE ENEMY AND THE FIST STAYS SHORT OF HIM: ' + w.join(', ')); }      // (the tip of a punch is the rows of the arm: above row 47; his long front foot is not a weapon)
  { const w = [], B = hbBody('gojo'); g.ev.forEach((l, k) => { if (g.set[k].nm) return; let n = 0; l.forEach(e => { if (e.k !== 'i' || !e.tip) return; n++; const r = hbGap(e.tip, B, 0) + (e.cl || RY_CLOSE); if (!(r >= 60)) w.push(RY_MV[k].n + (k === 10 ? ' ' + n : '') + ' ' + r); }); }); ok(w.length === 0, 'A BLOW OF HIS REACHES AN ENEMY LESS THAN 60 PX AWAY EVEN WITH ITS STEP IN (HIPS APART, PX): ' + w.join(', ')); }      // (where the limb touches Gojo, hbGap, plus how far he steps in for it: every blow reached 62 - 69 px before v1.205, and still does)
  trainReset(); TR.put = 2; trainPut(); await scFrames(10); dummy.x = wx + 50; hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; scKey('KeyJ', true); await scFrames(2); scKey('KeyJ', false); await scFrames(16);
  ok(hits.n > 0, 'HIS BLOW DID NOT HIT THE ENEMY STANDING 50 PX IN FRONT OF HIM: HITS ' + hits.n + ', DAMAGE ' + hits.dmg);
  { const w = []; for (const k of Object.keys(RY_GBS)) { const r = RY_MV[k].r; RY_GBS[k].forEach(sp => { if (sp.aim && sp.aim[1] < 0) return; const T = RY_GB[r] && RY_GB[r][sp.f - 1]; if (!T || !(T[0] - 32 >= 8)) w.push(r + '/' + sp.f + ': ' + (T ? T[0] - 32 : '-')); }); } ok(w.length === 0, 'THE BEAM OF A BLAST STARTS BEHIND OR AT HIS BODY, NOT IN FRONT OF HIM (HAIR TIP MINUS HIS MIDDLE, PX): ' + w.join(', ')); }      // (the third beam of the TRIPLE BLAST goes up from his head, tipped back: it is left out)
  { const w = []; for (const r of ['u2', 'u3']) (RY_GB[r] || []).forEach((T, i) => { const x = T[0] - 32 - ((RY_JU[r] || [])[i] || 0); if (!(x >= 12)) w.push(r + '/' + (i + 1) + ': ' + x); }); ok(w.length === 0 && (RY_GB.u2 || []).length === 15, 'THE HAIR CANNON OF JUST THIS ONCE IS NOT IN FRONT OF HIM (HAIR TIP MINUS HIS MIDDLE, PX): ' + w.join(', ')); }
  { const idle = g.frames.map(c => alpha(c).torso).sort((p, q) => p - q)[7], w = []; for (const r of Object.keys(g.ulr)) g.ulr[r].forEach((c, i) => { const d = alpha(c).torso - ((RY_JU[r] || [])[i] || 0) - idle; if (Math.abs(d) > 5) w.push(r + '/' + (i + 1) + ': ' + d); }); ok(w.length === 0, 'A PICTURE OF JUST THIS ONCE PUTS HIS TORSO MORE THAN 5 PX FROM WHERE THE STANCE HAS IT (PX): ' + w.join(', ')); }
  trainReset(); TR.put = 2; trainPut(); await scFrames(10); dummy.x = wx + 50; if (!ryGb) ryToggle(pnow()); window.__ryLog = []; scKey('KeyJ', true); await scFrames(2); scKey('KeyJ', false);
  let ox = null, hx = null; for (let i = 0; i < 60 && (ox === null || hx === null); i++) { await scFrames(1); const b = window.__ryGb().beams[0]; if (b && ox === null) ox = b.ox; if (window.__ryLog.length && hx === null) hx = window.__ryLog[0].ox; }
  delete window.__ryLog; ok(ox !== null && hx !== null && ox >= 8 && hx >= 8, 'A LIVE BLAST DID NOT LEAVE THE HAIR ON HIS RIGHT (BEAM ORIGIN MINUS HIS MIDDLE, PX): DRAWN ' + ox + ', WHERE IT HITS ' + hx); ryReset(); await scFrames(30);      // (the beam is drawn from the hair as it moves, and hits from where it started: both are on his right)
  show('title');
}
// ---------------------------------------------------------------- ADMIN: the box of the training (v1.206, tools/admin.js)
// The ADMIN button of the top bar opens a small box with the moves of the enemy who is there. Checks: the button shows and the box opens; each of the 8 enemies has the list he should have (AD_EXP); a click on a move that is no cutscene starts it, it ends by itself, and nothing else starts after it while FREEZE is on (the first version let the Cat go on from SMASH into his whole chain: the frame in which the clicked move ends was open to his own brain); the big ones (FINISHER, ULTIMATE, JUMPSCARE, NIGHTMARE, SHRINE, JUST THIS ONCE, UNIBEAM) start, end, and the training goes on with the box open; FREEZE holds his own brain still and lets it go; the TOOLS (HEAL, INF HP, CLOSE / MID / FAR, ENEMY) do what they say; the X closes the box; and a Battle has neither the button nor the box. The enemy is a Special Grade one, so that a stray move after the clicked one is as likely as it gets.
const AD_EXP = {
  gojo: 'R.HOOK,L.HOOK,ELBOW,KICK,BLOCK,DODGE,FINISHER',
  yuji: 'R.HOOK,L.HOOK,KNEE,3 KICKS,DIVERGENT,R.KICK,ELBOW,DOWNSLAM,PUSH KICK,CONC.FIST,SWEEP,RUSH FIST,UPPERCUT,FACE KICK,SPIN ELBOW,POWER UP,POWER OFF,BLOCK,DODGE,FINISHER',
  verity: 'R.HOOK,L.HOOK,ELBOW,KICK,BITE,LOW CLAW,JUMPSCARE,BLOCK,DODGE,FINISHER',
  cat: 'GRAB,PUNCH,GRAB 2,KICK,SMASH,PUSH DASH,CARTOON,ULTIMATE,BLOCK,DODGE,FINISHER',
  freddy: 'R.SLASH,L.SLASH,FAR L.PUNCH,FAR R.PUNCH,BOILING WATER,PIERCE,GROUND SLAM,NIGHTMARE,BLOCK,DODGE,FINISHER',
  cu3: 'R.JAB,L.JAB,FACE KICK,COUNTER,R.JAB 2,L.UPPR,R.SLASH,L.SLASH,X SLASH,R.HOOK,L.HOOK,ELBOW,AIR CUT,FIRE ARROW,SHRINE,FINISHER,BLOCK,DODGE',
  cu4: 'L.HOOK,R.HOOK,KICK UP,JUMP PUNCH,LEG KICK,DOWNSLAM,HARD PUNCH,FRONT KICK,POWER PUNCH,DIVE PUNCH,5-HIT COMBO,DASH KICK,KI BLAST,JUST ONCE,FINISHER,BLOCK,DODGE',
  cu5: 'R.HOOK,L.HOOK,R.KICK,PUNCH,UPPERCUT,DOWNSLAM,LOW JABS,BACKFLIP,R.BLAST,L.BLAST,CHARGE,BLAST,LASER,SPIN BLAST,GROUND PUNCH,BEAR HUG,UNIBEAM,FINISHER,BLOCK,DODGE'
};
const AD_BIG = ['FINISHER', 'ULTIMATE', 'JUMPSCARE', 'NIGHTMARE', 'SHRINE', 'JUST ONCE', 'UNIBEAM'], SC_AD_N = 48, AD_WHO = SC_WHO.concat('cu5');      // (1 button + 8 x 3 lists and moves + 14 big moves (v1.212: the enemy Ryu's FINISHER is one; v1.213 the enemy Iron Man's too; v1.214 the enemy Yuji's and Sukuna's) + 2 FREEZE + 4 tools + 1 X + 1 closed box + 1 Battle; v1.208 Iron Man is the eighth enemy)
async function scAdmin() {      // (every enemy decides at once when he can: GRADES.aggr is 1 for the length of the checks, so that a stray move after a clicked one is certain, not a matter of luck)
  const aggr0 = GRADES.map(g => g.aggr), tr0 = {}, gore0 = SET.gore; for (const k of ['beh', 'ehp', 'php', 'pce', 'grade', 'foe', 'arm', 'spd', 'meter', 'info', 'put']) tr0[k] = TR[k]; GRADES.forEach(g => { g.aggr = 1; });
  try { await scAdmin1(); } finally { GRADES.forEach((g, i) => { g.aggr = aggr0[i]; }); Object.assign(TR, tr0); SET.gore = gore0; ADM.open = false; ADM.freeze = true; ADM.ceBack = 0; }      // (everything the checks changed is put back: the Special Grade and the enemy of the TRAIN page, the graphic damage, the aggression of the grades, and the box is closed again: in a game the frames of the menus close it, here the next section starts a room at once, and an open box would hold its enemy still)
}
async function scAdmin1() {
  SC.sec = 'ADMIN'; scCov('ADMIN', 0, SC_AD_N); SC.plan = 2600; SC.done = 0; SET.gore = 2;
  const ok = (c, what, d) => { scT(c, 'ADMIN: ' + what, d || ''); scCov('ADMIN', 1, 0); }, A = () => window.__adm(), busy = () => admBusy(dummy, pnow()) || scBusy(), stop = () => SC.cancel || scReal() > SC.cap;
  const act = () => !!dummy && (['attack', 'walk', 'block', 'dodge', 'power'].includes(dummy.ai) || !!dummy.fa || !!dummy.cact || !!dummy.vact), click = id => { try { $(id).click(); } catch (e) { scErr(e, 'ADMIN ' + id); } };
  const room = async (f, w) => {      // a fresh training room against enemy f, the box open, FREEZE on, his list built
    try { Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0, put: 2, grade: 5, foe: w }); startPractice('gojo', f); } catch (e) { scErr(e, 'ADMIN START ' + f); return false; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) return false; await scFrames(2, null, 600);
    if (!A().open) click('admBtn'); if (!A().freeze) click('admF');
    return scUntil(() => A().key === f && A().moves.length > 0 && A().open && A().freeze, 40, 250);
  };
  for (let w = 0; w < AD_WHO.length; w++) {
    const f = AD_WHO[w], nm = SC_NAME[f]; SC.say = nm + ': THE LIST';
    if (!(await room(f, w))) { if (stop()) return; scNote('fail', 'ADMIN: THE BOX DID NOT OPEN IN THE TRAINING AGAINST ' + nm, 'KEY ' + A().key + ', MOVES ' + A().moves.length + ', ON ' + A().on); continue; }
    if (w === 0) ok($('admBtn').style.display !== 'none' && A().open && getComputedStyle($('adm')).display !== 'none', 'THE ADMIN BUTTON DID NOT SHOW OR THE BOX DID NOT OPEN IN THE TRAINING');
    const L = A().moves, lost = [], stray = []; ok(L.join(',') === AD_EXP[f], nm + ': HIS LIST OF MOVES IS NOT THE ONE IT SHOULD BE', L.join(','));
    for (let i = 0; i < L.length; i++) {
      const n = L[i]; if (AD_BIG.includes(n)) continue; SC.say = nm + ': ' + n;
      try { trainReset(); dummy.x = wx + 20; if (f === 'yuji') { dummy.ceNext = 0; if (n !== 'POWER OFF') dummy.ce = false; } } catch (e) { scErr(e, SC.say); }      // (Yuji's own wish to power up is due: it shows if his brain runs for a frame after the clicked move)
      if (!(await scFrames(1, null, 100))) return;
      try { $('admL').children[i].click(); } catch (e) { scErr(e, SC.say); }
      const res = A().res; if (res !== 'OK' || !(n === 'POWER OFF' ? !dummy.ce : busy())) { lost.push(n + (res !== 'OK' ? ' (' + res + ')' : ' NOT STARTED')); continue; }
      const seen = new Set(), look = () => { const d = dummy; for (const o of [d.fa, d.cact, d.vact]) if (o) seen.add(o); if (['attack', 'power', 'block', 'dodge'].includes(d.ai)) seen.add(d.ai + d.aiAt); }; look();      // (every move he starts leaves its own mark: a swing its start time, a special its own object; a move that is clicked leaves one, and a second one is a move that nobody asked for. His UPPERCUT goes on into the FACE KICK and his SWEEP into the 3 KICKS, as they do in a fight: two)
      let k = 0; while (busy() && k++ < 40) { if (!(await scFrames(1, null, 100))) return; look(); } if (busy()) { lost.push(n + ' NEVER ENDS'); continue; }
      if (!(await scFrames(6, null, 100))) return; look(); if (busy() || seen.size > (n === 'UPPERCUT' || n === 'SWEEP' ? 2 : 1)) stray.push(n + ' x' + seen.size);
    }
    ok(!lost.length, nm + ': A MOVE OF THE BOX DID NOT START OR DID NOT END', lost.join(', ')); ok(!stray.length, nm + ': ANOTHER MOVE STARTED AFTER THE ONE THAT WAS CLICKED (FREEZE IS ON)', stray.join(', ')); scCheck();
    for (const n of L.filter(q => AD_BIG.includes(q))) {
      SC.say = nm + ': ' + n; if (!(await room(f, w))) { if (stop()) return; continue; }
      try { dummy.x = wx + 20; $('admL').children[A().moves.indexOf(n)].click(); } catch (e) { scErr(e, SC.say); }
      const started = A().res === 'OK' && (busy() || await scUntil(busy, 12, 100)), ended = started && await scUntil(() => !busy(), 700, 250);      // (the longest is Gojo's finisher: 15 s, 60 frames of 250 ms)
      if (started && !ended && stop()) return; const goes = ended && await scUntil(() => !!vs && vs.ph === 'fight' && dummy.ko < 0 && state === 'play', 80, 250);
      ok(started && ended && goes && A().open, nm + ' ' + n + ': ' + (!started ? 'THE BIG MOVE DID NOT START (' + A().res + ')' : !ended ? 'IT DID NOT END IN 175 SECONDS' : 'THE TRAINING DID NOT GO ON AFTER IT, OR THE BOX CLOSED'), 'PHASE ' + (vs && vs.ph)); scCheck();
    }
    show('title');
  }
  SC.say = 'FREEZE AND THE TOOLS'; if (await room('yuji', 1)) {      // FIGHTS BACK, so that only FREEZE keeps him still
    TR.beh = 1; trainUI(); dummy.x = wx + 20; let n = 0; for (let i = 0; i < 40; i++) { if (!(await scFrames(1, null, 100))) return; if (act()) n++; }
    ok(n === 0, 'YUJI MOVED OR STRUCK WITH THE BOX OPEN AND FREEZE ON (HIS BEHAVIOUR IS FIGHTS BACK)', n + ' OF 40 FRAMES'); click('admF'); n = 0;
    for (let i = 0; i < 100 && !n; i++) { if (!(await scFrames(1, null, 100))) return; if (act()) n++; } ok(n > 0, 'YUJI DID NOT FIGHT BACK IN 10 SECONDS WITH FREEZE OFF', ''); click('admF'); TR.beh = 0; trainUI();
    click('admT1'); await scFrames(2, null, 100); const gaps = []; for (const id of ['admP2', 'admP0', 'admP1']) { click(id); gaps.push(Math.round(dummy.x - wx)); }      // (read at once: after a frame you may have moved yourself, he may have slid)
    ok(gaps.join() === '130,28,70', 'THE DISTANCE BUTTONS DID NOT PUT HIM 130, 28 AND 70 PX AWAY', gaps.join());
    TR.ehp = 0; trainUI(); dummy.hp = dummy.shown = 40; click('admHeal'); await scFrames(1, null, 100); ok(dummy.hp === (dummy.max || DUMMY_HP), 'HEAL DID NOT GIVE HIM HIS FULL HEALTH', 'HEALTH ' + dummy.hp);
    TR.ehp = 0; trainUI(); dummy.hp = dummy.shown = 40; click('admInf'); const full = dummy.hp === (dummy.max || DUMMY_HP); dummy.hp = dummy.shown = 40; await scFrames(2, null, 100); const inf = full && TR.ehp === 1 && dummy.hp === (dummy.max || DUMMY_HP); click('admInf'); ok(inf && TR.ehp === 0, 'INF HP DID NOT FILL HIM AT ONCE, KEEP HIM AT FULL HEALTH, OR SWITCH OFF AGAIN', 'EHP ' + TR.ehp);      // (turned on he is full at once, and a hit that follows is healed again)
    click('admFoe'); ok(await scUntil(() => A().key === 'verity' && A().moves.length > 0, 60, 250) && $('admTt').textContent === 'ADMIN: VERITY', 'THE ENEMY BUTTON DID NOT SWITCH THE BOX TO VERITY', 'KEY ' + A().key + ', TITLE ' + $('admTt').textContent);
    click('admX'); await scFrames(2, null, 100); ok(!A().open && getComputedStyle($('adm')).display === 'none', 'THE X DID NOT CLOSE THE BOX', '');
    await scUntil(() => !!vs && vs.ph === 'fight', 40, 250); dummy.x = wx + 20; dummy.ai = 'attack'; dummy.k = 0; dummy.aiAt = pnow(); await scFrames(2, null, 100); ok(dummy.ai === 'rest', 'WITH THE BOX CLOSED A DUMMY ENEMY IN THE MIDDLE OF A SWING WAS NOT STOOD STILL (THE BEHAVIOUR OF THE ROOM MUST RULE AS BEFORE THE BOX WAS THERE)', 'STATE ' + dummy.ai);
  } else if (stop()) return;
  show('title'); SC.say = 'A BATTLE';
  try { const sv = { ...vsPick }; vsPick.me = 'gojo'; vsPick.foe = 'yuji'; startMatch(1); Object.assign(vsPick, sv); } catch (e) { scErr(e, 'ADMIN BATTLE'); }
  if (await scUntil(() => !!vs && vs.ph === 'fight', 40, 250)) { await scFrames(2, null, 100); ok(!vs.practice && !A().on && $('admBtn').style.display === 'none' && !$('adm').classList.contains('on'), 'A BATTLE HAS THE ADMIN BUTTON OR THE BOX', 'ON ' + A().on); } else if (stop()) return;
  show('title');
}
// ---------------------------------------------------------------- CANVAS: what a frame that throws leaves behind (v1.207)
// A picture that was missing threw in the middle of the fighter's clipped picture (tools/template.html, paintMe): the clip and the shake offset it had set stayed on the canvas, so the picture froze outside a small rectangle and the camera looked broken for good. Now a missing picture (undefined or null) is skipped and written down (gfxMissing), and a frame that throws anyway puts the canvas back (gfxRecover, called by tick). Checks: gfxRecover puts back the transform, the alpha and every clip; a missing picture does not throw and is written down once; and a frame that really throws in a fight (every frame of his standing animation is a canvas of no size, which the browser refuses) leaves a canvas that can be painted all over again.
const SC_CV_N = 5;
async function scCanvas() {
  SC.sec = 'CANVAS'; scCov('CANVAS', 0, SC_CV_N); SC.plan = 80; SC.done = 0;
  const ok = (c, what, d) => { scT(c, 'CANVAS: ' + what, d || ''); scCov('CANVAS', 1, 0); };
  const probe = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#ff00ff'; ctx.fillRect(0, 0, VW, VH); const a = ctx.getImageData(2, 2, 1, 1).data, b = ctx.getImageData(VW - 3, VH - 3, 1, 1).data; ctx.restore(); return a[0] + ',' + a[1] + ',' + a[2] + '|' + b[0] + ',' + b[1] + ',' + b[2]; };      // (paints the whole canvas and reads two corners: a clip that stays would leave them as they were)
  try {
    ctx.save(); ctx.beginPath(); ctx.rect(20, 20, 4, 4); ctx.clip(); ctx.translate(7, 9); ctx.globalAlpha = 0.3; ctx.save(); ctx.scale(2, 2); gfxRecover();      // (a frame that threw in the middle of two pictures)
    const m = ctx.getTransform(); ok(m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && m.e === 0 && m.f === 0 && ctx.globalAlpha === 1, 'A FRAME THAT THREW LEFT THE TRANSFORM OR THE ALPHA OF THE CANVAS AS IT WAS', [m.a, m.d, m.e, m.f, ctx.globalAlpha].join());
    const pr = probe(); ok(pr === '255,0,255|255,0,255', 'A FRAME THAT THREW LEFT A CLIP ON THE CANVAS: THE PICTURE WOULD FREEZE OUTSIDE IT', pr);
    const hook = SCAN_HOOK, n = ERRS.length; SCAN_HOOK = null; gMissAt = -1e9; let threw = ''; try { ctx.drawImage(undefined, 0, 0); ctx.drawImage(null, 1, 1, 8, 8); } catch (e) { threw = String(e && e.message || e).slice(0, 80); } SCAN_HOOK = hook;
    ok(!threw, 'A PICTURE THAT IS MISSING MADE THE FRAME THROW INSTEAD OF BEING SKIPPED', threw);
    ok(ERRS.length === n + 1 && /MISSING/.test(ERRS[ERRS.length - 1].m), 'A MISSING PICTURE WAS NOT WRITTEN DOWN ONCE IN THE ERROR LIST', 'LIST ' + n + ' -> ' + ERRS.length); while (ERRS.length > n) ERRS.pop(); gMissAt = -1e9;      // (the note of the test is taken out again)
  } catch (e) { scErr(e, 'CANVAS'); }
  Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0, put: 2 });
  try { startPractice('gojo', 'yuji'); } catch (e) { scErr(e, 'CANVAS START'); return; }
  if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (!SC.cancel && scReal() <= SC.cap) scNote('fail', 'CANVAS: THE FIGHT NEVER BEGAN', ''); show('title'); return; } await scFrames(2, null, 600);
  const bad = document.createElement('canvas'); bad.width = 0; bad.height = 0; const keep = idleF.slice(); let thrown = 0; SC.expect = 0;      // (a real exception, in the middle of the clipped picture of the fighter: the browser refuses a canvas of no size, and every frame of his standing animation is one)
  try { idleF.fill(bad); await scFrames(12, null, 100); } finally { keep.forEach((c, i) => { idleF[i] = c; }); thrown = SC.expect; SC.expect = null; }
  await scFrames(2, null, 100); const pr2 = probe(); ok(thrown >= 1 && pr2 === '255,0,255|255,0,255', 'A FRAME THAT THREW IN A FIGHT LEFT THE CANVAS BROKEN (A CLIP OR AN OFFSET STAYED)', 'FRAMES THAT THREW ' + thrown + ', CORNERS ' + pr2);
  show('title');
}
// ---------------------------------------------------------------- CLASH: the beam clash of Iron Man's UNIBEAM and Ryu's JUST THIS ONCE (v1.209, tools/clash.js)
// Checks: only Iron Man against Ryu clashes (not Gojo against Ryu, not Ryu against Ryu); the eight scenes (Iron Man or Ryu yours; who fires first; who wins; a finisher or not) start from the real ultimates, with the right one firing first, end by themselves, take exactly 45% of the loser's whole health, or kill him when that is more than he has (the enemy: K.O. and nothing left of him; you: your health is 0, nothing of you is drawn, the round is over), leave the winner's health alone, put the buttons and the tap area away, and let the fight go on (a finisher ends the round); and the same in the skyscraper. The outcome is forced (bcl.force) so that it does not depend on the taps; the taps themselves are counted from the keyboard.
const SC_BC_N = 30;
async function scClash() {
  SC.sec = 'CLASH'; scCov('CLASH', 0, SC_BC_N); SC.plan = 3600; SC.done = 0;
  const ok = (c, what, d) => { scT(c, 'CLASH: ' + what, d || ''); scCov('CLASH', 1, 0); }, stop = () => SC.cancel || scReal() > SC.cap, tr0 = {}, tw0 = twPick, gore0 = SET.gore; for (const k of ['beh', 'ehp', 'php', 'pce', 'grade', 'foe', 'put']) tr0[k] = TR[k];
  const room = async (me, foe, label) => { try { Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0, put: 2 }); startPractice(me, foe); } catch (e) { scErr(e, label + ' START'); return false; } if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) return false; await scFrames(2, null, 600); try { trainPut(); dummy.x = wx + 70; dummy.stunUntil = 0; } catch (e) { scErr(e, label); } return true; };
  const scenes = [['cu5', 'me', 'me', 0], ['cu5', 'foe', 'me', 1], ['cu5', 'me', 'foe', 0], ['cu5', 'foe', 'foe', 1], ['cu4', 'me', 'me', 0], ['cu4', 'foe', 'me', 1], ['cu4', 'me', 'foe', 0], ['cu4', 'foe', 'foe', 1]];
  try {
    SET.gore = 0; twPick = 0;
    if (!(await room('gojo', 'cu4', 'GOJO AGAINST RYU'))) { if (stop()) return; } else { ok(!bclPair(), 'GOJO AGAINST RYU WOULD CLASH: ONLY IRON MAN AGAINST RYU DOES', ''); show('title'); }
    if (!(await room('cu4', 'cu4', 'RYU AGAINST RYU'))) { if (stop()) return; } else { ok(!bclPair(), 'RYU AGAINST RYU WOULD CLASH', ''); show('title'); }
    for (let i = 0; i < scenes.length; i++) {
      const [me, first, win, kill] = scenes[i], foe = me === 'cu5' ? 'cu4' : 'cu5', label = (me === 'cu5' ? 'IRON MAN YOURS' : 'RYU YOURS') + ', ' + (first === 'me' ? 'YOU' : 'THE ENEMY') + ' FIRE FIRST, ' + (win === 'me' ? 'YOU' : 'THE ENEMY') + ' WIN' + (kill ? ', A FINISHER' : '');
      SC.say = label; if (!(await room(me, foe, label))) { if (stop()) return; continue; }
      if (i === 0) ok(bclPair(), 'IRON MAN AGAINST RYU WOULD NOT CLASH', '');
      try { if (kill) { if (win === 'me') dummy.hp = dummy.shown = 40; else vs.hp = vs.sh = 40; } } catch (e) { scErr(e, label); }
      const foeUlt = () => { dummy.chain = 99; if (me === 'cu5') cuenStart(16, pnow(), 'beam'); else cuenStart(0, pnow(), 'uni'); }, meUlt = () => { if (me === 'cu5') irUlTry(pnow()); else ryUlTry(pnow()); };
      try { (first === 'me' ? meUlt : foeUlt)(); } catch (e) { scErr(e, label); } if (!(await scFrames(14, null, 50))) return;
      const before = bcl; try { (first === 'me' ? foeUlt : meUlt)(); } catch (e) { scErr(e, label); }
      const started = !!bcl && !before && bcl.first === first && bcl.ir === (me === 'cu5' ? 'me' : 'foe');
      ok(started, label + ': THE SECOND ULTIMATE DID NOT START THE CLASH, OR THE WRONG ONE FIRED FIRST', bcl ? 'FIRST ' + bcl.first : 'NO CLASH');
      if (!bcl) { show('title'); continue; }
      const hp0 = [vs.hp, dummy.hp], mx = dummy.max || DUMMY_HP, dmgE = Math.round(mx * 0.45 * SET.pdm / 100), dmgP = Math.round(PHP * 0.45 * SET.edm / 100); bcl.force = { win };      // (only the winner is forced: whether it kills the loser is the rule of the game, his health against the 45%)
      let tapped = false, shown = false, hid = false; const ended = await scUntil(() => { if (bcl && bcl.ph === 'mash') { shown = shown || getComputedStyle(bclTapEl).display !== 'none'; if (!tapped) { tapped = true; const t0 = bcl.taps[0]; scKey('KeyJ', true); scKey('KeyJ', false); if (bcl.taps[0] !== t0 + 1) scNote('fail', label + ': A KEY DID NOT COUNT AS A TAP', 'TAPS ' + t0 + ' -> ' + bcl.taps[0]); } } if (bcl && bcl.ph === 'end') hid = hid || getComputedStyle(bclTapEl).display === 'none'; return !bcl; }, 700, 50);
      if (!ended && stop()) return;
      ok(ended && shown && hid && getComputedStyle(bclTapEl).display === 'none' && !$('hud').classList.contains('cine') && !$('pad').classList.contains('cine'), label + ': THE CLASH DID NOT END BY ITSELF, THE TAP AREA WAS NOT THERE DURING THE MASH OR WAS NOT AWAY WHEN IT WAS OVER, OR THE HIDDEN BUTTONS STAYED', 'ENDED ' + ended + ', SHOWN ' + shown + ', AWAY ' + hid);
      const loser = win === 'me' ? 'foe' : 'me', hpNow = [vs.hp, dummy.hp];
      if (!kill) {
        const lost = loser === 'foe' ? hp0[1] - hpNow[1] : hp0[0] - hpNow[0], want = loser === 'foe' ? dmgE : dmgP;
        ok(Math.abs(lost - want) <= 2 && vs.ph === 'fight' && (loser === 'foe' ? hpNow[0] >= hp0[0] - 1 : hpNow[1] >= hp0[1] - 1), label + ': THE LOSER DID NOT LOSE 45% OF HIS WHOLE HEALTH, THE WINNER LOST SOME, OR THE FIGHT DID NOT GO ON', 'LOST ' + lost + ' OF ' + want + ', PHASE ' + (vs && vs.ph));
      } else if (loser === 'foe') ok(dummy.ko >= 0 && !!dummy.del && dummy.hp === 0 && vs.ph !== 'fight' && !bclGone, label + ': THE FINISHER DID NOT KILL THE ENEMY AND LEAVE NOTHING OF HIM, OR THE ROUND DID NOT END', 'KO ' + dummy.ko + ', PHASE ' + (vs && vs.ph));
      else ok(vs.hp === 0 && bclGone && vs.ph !== 'fight', label + ': THE FINISHER DID NOT KILL YOU AND LEAVE NOTHING OF YOU, OR THE ROUND DID NOT END', 'HEALTH ' + Math.round(vs.hp) + ', PHASE ' + (vs && vs.ph));
      scCheck(); show('title'); if (stop()) return;
    }
    twPick = 1; if (await room('cu5', 'cu4', 'IN THE SKYSCRAPER')) {
      try { dummy.chain = 99; irUlTry(pnow()); } catch (e) { scErr(e, 'SKYSCRAPER'); } await scFrames(14, null, 50); try { dummy.chain = 99; cuenStart(16, pnow(), 'beam'); } catch (e) { scErr(e, 'SKYSCRAPER'); }
      ok(!!bcl, 'THE CLASH DID NOT START IN THE SKYSCRAPER', ''); if (bcl) bcl.force = { win: 'foe', kill: false };
      const ended = bcl ? await scUntil(() => !bcl, 700, 50) : false; if (!ended && stop()) { show('title'); return; }      // (v1.223 the section's time is up in the middle of the last clash: that is no failure of the game; it had 4 seconds, which a slower phone, or the settings of the V1.207 report, used up: now 6)
      ok(ended, 'THE CLASH IN THE SKYSCRAPER DID NOT END', ''); ok(state === 'play' && vs.ph === 'fight', 'THE FIGHT DID NOT GO ON AFTER THE CLASH IN THE SKYSCRAPER', 'PHASE ' + (vs && vs.ph)); scCheck(); show('title');
    } else if (stop()) return;
  } finally { Object.assign(TR, tr0); twPick = tw0; SET.gore = gore0; bcl = null; bclGone = false; bclTapOff(); }
}

// ---------------------------------------------------------------- ACHIEVEMENTS (v1.210): the card and the screen, the save, the rectangle that slides in, and the three ways to earn one (tools/ach.js)
const SC_K5_N = 85;
async function scK5() {      // v1.211 the chapter 5 fight: Yuji against Iron Man in the huge room (the picture turned over, Black Flash mode, no ending) and Iron Man's other moves as the enemy
  SC.sec = 'CH 5 FIGHT'; scCov('CH 5 FIGHT', 0, SC_K5_N); SC.plan = 5400; SC.done = 0;
  const ok = (c, what, d) => { scT(c, 'CH 5 FIGHT: ' + what, d || ''); scCov('CH 5 FIGHT', 1, 0); }, stop = () => SC.cancel || scReal() > SC.cap, gore0 = SET.gore, sv0 = localStorage.getItem(SAVE_KEY), GG = GRADES[3], gg0 = { dodge: GG.dodge, blk: GG.blk }, tr0 = {}; for (const k of ['beh', 'ehp', 'php', 'pce', 'grade', 'foe', 'put']) tr0[k] = TR[k];
  const start = async label => { try { show('title'); story = { slot: -1, t0: pnow(), battle: false, T: 0, ev: {}, c16: true }; k5FightGo(); } catch (e) { scErr(e, label + ' START'); return false; } return scUntil(() => !!vs && !!vs.k5 && vs.ph === 'fight', 120, 50); };
  const calm = () => { dummy.ai = 'rest'; dummy.aiAt = pnow(); dummy.restFor = 1e9; dummy.fa = null; dummy.stunUntil = 0; dummy.spNext = pnow() + 1e9; dummy.cs = dummy.cb = dummy.ca = null; vs.fburn = null; };      // (what he threw before is gone too: a bolt in the air would hurt Yuji in the middle of a blow)
  try {
    SET.gore = 0; if (!(await start('THE FIGHT'))) { if (!stop()) scNote('fail', 'CH 5 FIGHT: THE FIGHT DID NOT START', state + ' ' + (vs ? vs.ph : 'NO VS')); return; }
    vs.k5.noEnd = true;      // (v1.216 his health at its floor starts the end scene: this fight takes him to 1 health many times, the scene is looked at in a fight of its own below)
    GG.dodge = 0; GG.blk = 0;      // (the grade of this fight: its dodges and blocks would make a blow miss in the checks that count damage; put back at the end)
    calm(); await scUntil(() => hurtAt < 0 && pnow() - hurtEnd > 300, 80, 50);      // (the enemy may have struck once before the scan got hold of him: Yuji has to be on his feet)
    // the start
    ok(vs.me === 'yuji' && vs.foe === 'cu5' && !!vs.story && vs.k5 && state === 'play' && !vs.tn && !vs.c3 && vs.tl > 1e8, 'THE FIGHT IS NOT YUJI AGAINST IRON MAN WITH NO TIMER', vs.me + ' / ' + vs.foe + ' / ' + vs.tl);
    ok(document.body.classList.contains('c4') && $('atkl').textContent === 'FLASH' && $('hud').classList.contains('vs'), 'THE BUTTONS ARE NOT THE FIGHT\'S (THE BODY CLASS c4 AND ATTACK SAYING FLASH)', document.body.className + ' / ' + $('atkl').textContent);
    ok(owns('y_crouch') && owns('y_dash') && owns('y_block') && !owns('y_ce') && !owns('y_ult') && !owns('y_fatal') && !owns('y_heavy') && !owns('y_div'), 'THE SKILLS OF THE FIGHT ARE NOT CROUCH, DASH AND BLOCK ONLY', ['y_crouch', 'y_dash', 'y_block', 'y_ce', 'y_ult', 'y_fatal', 'y_heavy', 'y_div'].map(k => k + '=' + owns(k)).join(' '));
    ok(dummy.x - wx > 20 && dummy.x - wx < 120 && Math.round(wx) === 0, 'THE TWO OF THEM DO NOT STAND IN THE MIDDLE OF THE HALL', 'GAP ' + Math.round(dummy.x - wx));
    // turned over: left and right swap, for the keys and for the stick
    ok(k5In('L') === 'R' && k5In('R') === 'L' && k5In('A') === 'A' && k5In('U') === 'U', 'LEFT AND RIGHT DO NOT SWAP (OR SOMETHING ELSE DOES)', k5In('L') + k5In('R') + k5In('A'));
    { setStick(-1, 0); const a = padR && !padL; setStick(1, 0); const b = padL && !padR; setStick(0, 0); ok(a && b && !padL && !padR, 'THE STICK DOES NOT SWAP LEFT AND RIGHT', a + ' / ' + b); }
    scKey('ArrowLeft', true); await scFrames(2, null, 50); const kr = keyR && !keyL; scKey('ArrowLeft', false); await scFrames(1, null, 50); scKey('ArrowRight', true); await scFrames(2, null, 50); const kl = keyL && !keyR; scKey('ArrowRight', false); await scFrames(2, null, 50);
    ok(kr && kl && !keyL && !keyR, 'THE LEFT KEY DOES NOT WALK TOWARDS IRON MAN (ON THE LEFT OF THE SCREEN) AND THE RIGHT KEY AWAY FROM HIM', kr + ' / ' + kl);
    { const p0 = popups.length; say('X', dummy.x, '#fff', 8, pnow()); const p = popups[popups.length - 1], cxx = popSx(p); ok(popups.length === p0 + 1 && cxx < Math.round(VW / 2) && cxx > 0, 'A NUMBER OVER IRON MAN IS NOT ON HIS SIDE OF THE PICTURE (THE LEFT)', '' + cxx); }
    { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#ff00ff'; ctx.fillRect(0, 0, 10, cv.height); ctx.fillStyle = '#00ffff'; ctx.fillRect(cv.width - 10, 0, 10, cv.height); k5Flip(); const l = ctx.getImageData(1, 5, 1, 1).data, r = ctx.getImageData(cv.width - 2, 5, 1, 1).data; ctx.restore(); ok(l[0] === 0 && l[1] === 255 && r[0] === 255 && r[1] === 0, 'k5Flip DID NOT TURN THE PICTURE OVER', Array.from(l).join() + ' / ' + Array.from(r).join()); }
    // the one blow: the Black Flash
    ok(atkAt < 0, 'A BLOW IS GOING ON AT THE START', '' + atkAt); { stance = 'crouch'; const a = pickAtk0(); stance = 'stand'; const b = pickAtk0(), c = pickAtk0(); ok(a === 22 && b === 20 && c === 20 && lastM1() === 20, 'ATTACK IS NOT THE BLACK FLASH (20 STANDING, 22 CROUCHED)', a + ' ' + b + ' ' + c + ' ' + lastM1()); }
    calm(); wx = 0; wxv = 0; dummy.x = 38; dummy.vx = 0; await scUntil(() => hurtAt < 0, 40, 50); await scFrames(2, null, 50);
    const bf0 = vs.k5.bf, wk0 = vs.k5.weak, eh0 = dummy.hp; scKey('KeyJ', true); await scFrames(2, null, 50); scKey('KeyJ', false);
    ok(await scUntil(() => !!vs.k5.ring, 30, 50), 'THE BLACK FLASH GOT NO RING', ''); vs.rolled = true;      // (the enemy's brain dodges or blocks a swing it has read now and then: not in this check)
    ok(atkK === 20 && !!vs.k5.ring && vs.k5.ring.k === 20 && Math.abs(vs.k5.ring.x - dummy.x) <= 14, 'THE RING IS NOT ON THE ENEMY', JSON.stringify(vs.k5.ring));
    await scUntil(() => atkAt < 0, 40, 50); await scFrames(2, null, 50); calm();
    ok(vs.k5.bf === bf0 + 1 && vs.k5.weak === wk0 && eh0 - dummy.hp === Math.round(BF_DMG[0] * INH_DMG), 'A BLACK FLASH ON THE RING WAS NOT PERFECT, OR IT DID NOT DO HALF OF 60', (eh0 - dummy.hp) + ' / ' + vs.k5.bf + ' ' + vs.k5.weak);
    ok(dummy.ko < 0 && !vs.k5.ring, 'THE RING STAYED AFTER THE BLOW, OR THE ENEMY FELL', '');
    // a weak one: the enemy is not where the ring was when the fist lands
    await scUntil(() => pnow() - dummy.rxAt > 900 && hurtAt < 0, 60, 50); calm(); wx = 0; wxv = 0; dummy.x = 38; dummy.vx = 0; dummy.airH = 0; dummy.air = null; await scFrames(3, null, 50);
    { const wk1 = vs.k5.weak, bf1 = vs.k5.bf, h1 = dummy.hp; scKey('KeyJ', true); await scFrames(2, null, 50); scKey('KeyJ', false); await scUntil(() => !!vs.k5.ring, 20, 50); vs.rolled = true; vs.k5.ring.x += 30; 
      await scUntil(() => atkAt < 0, 40, 50); await scFrames(2, null, 50);
      ok(vs.k5.weak === wk1 + 1 && vs.k5.bf === bf1 && h1 - dummy.hp === Math.max(1, Math.round(Math.round(BF_DMG[0] * INH_DMG) * 0.25)), 'A BLACK FLASH OFF THE RING WAS NOT WEAK (A QUARTER OF THE DAMAGE)', (h1 - dummy.hp) + ' / ' + vs.k5.weak + ' ' + vs.k5.bf); calm(); }
    // the threat rule
    dummy.hp = dummy.max; vs.k5.dm = []; vs.k5.pf = []; ok(!k5Threat(pnow()), 'HE FEELS THREATENED AT FULL HEALTH', '');
    dummy.hp = Math.round(dummy.max * 0.59); ok(k5Threat(pnow()), 'HE DOES NOT FEEL THREATENED AT 59% HEALTH', '');
    dummy.hp = dummy.max; k5Hurt(Math.round(dummy.max * 0.23), pnow()); ok(k5Threat(pnow()), 'HE DOES NOT FEEL THREATENED AFTER LOSING 23% IN 7 S', ''); vs.k5.dm = []; ok(!k5Threat(pnow()), 'HE STILL FEELS THREATENED AFTER NOTHING WAS LOST', '');
    vs.k5.pf = [pnow() - 3000, pnow() - 500]; ok(k5Threat(pnow()), 'HE DOES NOT FEEL THREATENED AFTER TWO PERFECT BLACK FLASHES IN 10 S', ''); vs.k5.pf = [pnow() - 11000, pnow() - 500]; ok(!k5Threat(pnow()), 'AN OLD PERFECT BLACK FLASH (11 S) STILL COUNTS', ''); vs.k5.pf = [];
    // the UNIBEAM only when he feels threatened
    { const g = CU_GAME[5], G = GRADES[vs.gi], tryN = n => { let u = 0; for (let i = 0; i < n; i++) { dummy.fa = null; dummy.born = pnow() - 20000; dummy.spNext = 0; dummy.sp = {}; if (cuenSpecialTry(pnow(), 100, 100, G, g, 5) && dummy.fa && dummy.fa.type === 'uni') u++; } dummy.fa = null; return u; };
      const u0 = tryN(400); dummy.hp = Math.round(dummy.max * 0.4); const u1 = tryN(400); dummy.hp = dummy.max; ok(u0 === 0 && u1 > 20, 'THE UNIBEAM IS NOT USED ONLY WHEN HE FEELS THREATENED', u0 + ' / ' + u1); }
    // the end: nothing happens
    calm(); { const hp0 = vs.hp; vsHurt(1e6, pnow()); ok(vs.hp === 1 && vs.ph === 'fight' && !$('vsres').classList.contains('on') && state === 'play', 'YUJI CAN LOSE OR THE FIGHT ENDS WHEN HIS HEALTH RUNS OUT', hp0 + ' -> ' + vs.hp + ' ' + vs.ph); }
    dummy.hp = 1; dummy.ko = -1; koDummy(pnow()); ok(dummy.ko < 0 && dummy.hp >= 1 && vs.ph === 'fight', 'THE ENEMY CAN BE KNOCKED OUT (KODUMMY)', dummy.ko + ' ' + dummy.hp);
    { await scUntil(() => pnow() - dummy.rxAt > 900 && hurtAt < 0, 60, 50); calm(); wx = 0; wxv = 0; dummy.x = 38; dummy.hp = 2; dummy.vx = 0; dummy.hitAt = 0; await scFrames(2, null, 50); scKey('KeyJ', true); await scFrames(2, null, 50); scKey('KeyJ', false); await scUntil(() => !!vs.k5.ring, 20, 50); vs.rolled = true; await scUntil(() => atkAt < 0, 40, 50); await scFrames(2, null, 50); ok(dummy.hp === 1 && dummy.ko < 0 && vs.ph === 'fight' && !$('vsres').classList.contains('on'), 'A BLACK FLASH ON AN ENEMY AT 2 HEALTH ENDED THE FIGHT', dummy.hp + ' ' + dummy.ko + ' ' + vs.ph); dummy.hp = dummy.max; }
    // the walls of the hall
    wx = 900; dummy.x = 950; await scFrames(3, null, 50); ok(Math.round(wx) === 300 && dummy.x <= 312, 'THE RIGHT WALL OF THE HALL DID NOT STOP THE TWO OF THEM', Math.round(wx) + ' ' + Math.round(dummy.x));
    wx = -900; dummy.x = -950; await scFrames(3, null, 50); ok(Math.round(wx) === -300 && dummy.x >= -312, 'THE LEFT WALL OF THE HALL DID NOT STOP THE TWO OF THEM', Math.round(wx) + ' ' + Math.round(dummy.x));
    wx = 0; dummy.x = 70; dummy.vx = 0; calm();
    // the picture is drawn without an error and in the hall (a frame of it, the middle column of the floor row is the hall's)
    await scFrames(4, null, 50);      // (a frame that throws is a finding of the scan by itself)
    { calm(); wx = 0; dummy.x = 70; dummy.vx = 0; await scFrames(5, null, 50); const W2 = cv.width, H2 = cv.height, px = ctx.getImageData(0, Math.round(H2 * 0.25), W2, Math.round(H2 * 0.6)).data; let rl = 0, rr = 0; for (let i = 0; i < px.length; i += 4) { if (px[i] > 140 && px[i + 1] < 90 && px[i + 2] < 90) { if (((i / 4) % W2) < W2 / 2) rl++; else rr++; } } ok(rl > rr * 3 + 50, 'IRON MAN (THE RED SUIT) IS NOT ON THE LEFT OF THE PICTURE', 'LEFT ' + rl + ' / RIGHT ' + rr); }
    // Iron Man's other moves, each one started and played to its end
    const moves = ['slam', 'flip', 'icharge', 'iblast', 'ilaser', 'ispin', 'igp', 'ihug'], dmgd = { icharge: 1, iblast: 1, ilaser: 1, igp: 1, ihug: 1 }; let hugLift = 0;
    for (const m of moves) {
      if (stop()) return; calm(); vs.hp = 300; wx = 0; wxv = 0; dummy.x = m === 'slam' ? 34 : m === 'flip' ? 40 : m === 'ihug' ? 60 : m === 'igp' ? 90 : m === 'ispin' ? 110 : 150; dummy.vx = 0; gAir = null; hurtAt = -1; hurtEnd = pnow() - 500; stance = 'stand'; pStun = 0; await scFrames(3, null, 50);
      let started = false; try { started = window.__cuir(m); } catch (e) { scErr(e, 'THE MOVE ' + m); } const t0 = pnow(); let maxLift = 0; const ended = await scUntil(() => { maxLift = Math.max(maxLift, gojoLift || 0); return !dummy.fa; }, 500, 30); if (m === 'ihug') hugLift = maxLift;
      ok(started && ended && pnow() - t0 < 6000 && vs.ph === 'fight' && vs.hp >= 1, 'THE MOVE ' + m.toUpperCase() + ' DID NOT START, OR DID NOT END BY ITSELF', started + ' ' + ended + ' ' + Math.round(pnow() - t0));
      if (dmgd[m]) ok(vs.hp < 300, 'THE MOVE ' + m.toUpperCase() + ' DID NOT HURT YUJI WHO STOOD IN FRONT OF IT', '' + vs.hp);
      await scFrames(4, null, 50); ok(!(gAir && gAir.hover) && (!dummy.fa), 'AFTER THE MOVE ' + m.toUpperCase() + ' YUJI IS STILL HELD, OR HE IS STILL AT IT', '');
    }
    ok(hugLift > 30, 'THE BEAR HUG DID NOT CARRY YUJI UP', '' + hugLift);
    // the brain uses every one of them
    { calm(); const g = CU_GAME[5], G = GRADES[vs.gi], seen = {}; for (let i = 0; i < 3000; i++) { dummy.fa = null; dummy.born = pnow() - 20000; dummy.sp = {}; dummy.spNext = 0; dummy.hitAt = pnow() - 300; const ag = 14 + Math.random() * 316; dummy.x = wx + ag; if (cuenSpecialTry(pnow(), ag, ag, G, g, 5)) { const t = dummy.fa.type + (dummy.fa.type === 'cu' ? dummy.fa.k : ''); seen[t] = 1; } } dummy.fa = null;
      ok(['cu5', 'cu8', 'icharge', 'iblast', 'ilaser', 'ispin', 'igp', 'ihug'].every(k => seen[k]), 'THE BRAIN DOES NOT USE EVERY MOVE (DOWNSLAM, BACKFLIP, CHARGE, BLAST, LASER, SPIN BLAST, GROUND PUNCH, BEAR HUG)', Object.keys(seen).join(',')); }
    // the ADMIN box lists them (training): the names
    { const hold = vs; const names = []; try { show('title'); Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0, put: 2 }); startPractice('yuji', 'cu5'); await scUntil(() => !!vs && vs.ph === 'fight', 40, 250); const L = admMoves().map(m => m.n); names.push(...L); } catch (e) { scErr(e, 'ADMIN LIST'); } ok(['DOWNSLAM', 'BACKFLIP', 'CHARGE', 'BLAST', 'LASER', 'SPIN BLAST', 'GROUND PUNCH', 'BEAR HUG', 'UNIBEAM'].every(n => names.includes(n)), 'THE ADMIN BOX DOES NOT LIST THE NEW MOVES OF THE ENEMY IRON MAN', names.join('|') + (hold ? '' : '')); }
    // a normal fight against Iron Man has none of the story fight's rules, and can use his moves too
    ok(!!vs && !vs.k5 && !vs.story && !document.body.classList.contains('c4') && $('atkl').textContent !== 'FLASH' && owns('y_ce') === !!PROG.own.y_ce, 'A TRAINING FIGHT AFTER THE STORY FIGHT STILL HAS ITS RULES (BUTTONS, SKILLS)', document.body.className);
    { calm(); const ok2 = window.__cuir('iblast'); await scFrames(30, null, 50); ok(ok2 && !!dummy.fa && dummy.fa.type === 'iblast', 'IRON MAN DOES NOT USE HIS BLAST IN A TRAINING FIGHT', '' + ok2); dummy.fa = null; }
    // leaving: the pause screen's MENU
    ok(await start('LEAVING'), 'THE FIGHT DID NOT START AGAIN', ''); await scFrames(3, null, 50); leavePlay(); await scFrames(3, null, 50);
    ok(state === 'saves' && !vs && !document.body.classList.contains('c4'), 'MENU DID NOT LEAVE THE FIGHT TO THE CHAPTER LIST WITH THE BUTTONS BACK', state + ' / ' + document.body.className);
    // the end (v1.216, tools/westcity.js; v1.217 tools/gokuscene.js): his health at its floor starts the scene: no controls, no bars, his palm goes up and stays in its charge (the beam never fires), the violet circle, West City, Goku on his hill, instant transmission, WHO ARE YOU?, Goku jumps back and charges, the tap (v1.218: a miss bursts Yuji's head, YUJI DIED and again; a dodge breaks the wall behind him), TO BE CONTINUED, the chapter list
    if (stop()) return;
    if (await start('THE END')) {
      calm(); await scUntil(() => hurtAt < 0 && pnow() - hurtEnd > 300, 80, 50); dummy.hp = 1; await scFrames(3, null, 33);
      ok(!!vs.k5.end && !!dummy && dummy.hp === 1, 'HIS HEALTH AT ITS FLOOR DID NOT START THE END OF THE FIGHT', JSON.stringify(vs.k5.end ? 1 : 0));
      ok(cutsceneOn(), 'THE BARS AND BUTTONS ARE STILL THERE IN THE END SCENE', '');
      { const w0 = wx; scKey('KeyA', true); scKey('KeyJ', true); await scFrames(12, null, 33); scKey('KeyA', false); scKey('KeyJ', false); ok(Math.abs(wx - w0) < 1 && atkAt < 0 && vs.hp >= 1, 'YUJI COULD MOVE OR STRIKE IN THE END SCENE', Math.round(wx - w0) + ' ' + atkAt); }
      const up = await scUntil(() => !!dummy.fa && dummy.fa.type === 'iblast', 200, 33); let viol = 0; const hp0 = vs.hp;
      for (let i = 0; i < 70 && up; i++) { await scFrames(1, null, 33); if (vs.k5.end.wc) break; const a = dummy.fa; if (!a || a.type !== 'iblast' || pnow() - a.at >= IRB.raise + IRB.charge || vs.hp < hp0) viol++; }
      ok(up && viol === 0, 'HIS PALM DID NOT GO UP, OR IT FIRED, OR HE LET IT GO, OR YUJI WAS HURT', up + ' ' + viol);
      ok(await scUntil(() => vs.k5.end.wc, 300, 33) && dummy.x > wx + 1000, 'THE CUT TO WEST CITY DID NOT COME, OR IRON MAN IS STILL THERE', '' + Math.round(dummy.x - wx));
      await scFrames(45, null, 33); { const W2 = cv.width, H2 = cv.height, sky = [0.9, 0.7, 0.5, 0.3, 0.1].map(f => ctx.getImageData(Math.round(W2 * f), Math.round(H2 * 0.05), 1, 1).data), nb = sky.filter(a => a[2] > a[0] + 40 && a[2] > 150).length, b = ctx.getImageData(Math.round(W2 * 0.12), Math.round(H2 * 0.96), 1, 1).data; ok(nb >= 3 && b[0] < 110 && b[2] < 120, 'WEST CITY IS NOT ON THE SCREEN (A BLUE SKY ABOVE AND A DARK ROAD BELOW)', sky.map(a => a[0] + ',' + a[1] + ',' + a[2]).join(' ') + ' / ' + b[0] + ',' + b[1] + ',' + b[2]); }      // (a white cloud drifts over one probe now and then: three of five blue points are enough)
      { const g = () => window.__gk(), orange = (x0, y0, w, h) => { const d = ctx.getImageData(x0, y0, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i] > d[i + 1] * 1.4 && d[i + 1] > d[i + 2] * 1.6) n++; return n; }, xg = Math.round(VW * 0.58), gsx = Math.round(VW / 2 + GKP.gx);
        ok(await scUntil(() => { const k = g(); return !!k && k.live && k.T >= 1.0; }, 400, 33) && orange(xg - 14, gy - 52, 28, 44) >= 25, 'THE GOKU SCENE DID NOT START AFTER WEST CITY, OR HE IS NOT STANDING ON THE HILL', JSON.stringify(g()));
        ok(await scUntil(() => g().T >= 4.9, 400, 33) && orange(xg - 14, gy - 52, 28, 44) < 5, 'GOKU IS STILL ON THE HILL AFTER HIS INSTANT TRANSMISSION', '');
        ok(await scUntil(() => g().T >= 7.5, 400, 33) && orange(gsx - 14, gy - 52, 28, 44) >= 25 && g().said === 12, 'GOKU IS NOT NEXT TO YUJI, OR WHO ARE YOU? IS NOT TYPED OUT', JSON.stringify(g()));
        const cnt = (x0, y0, w, h, f) => { const d = ctx.getImageData(Math.max(0, x0), Math.max(0, y0), w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (f(d[i], d[i + 1], d[i + 2])) n++; return n; }, hx = Math.round(VW / 2 + GKP.yx) + 3, hy = gy - 45, hxw = Math.round(VW / 2 + GKP.wx);
        window.__gkQ = 'miss';      // (nobody taps: the first time Yuji dies; then the tap is made to succeed)
        ok(await scUntil(() => g().T >= GKT.ring + 0.3, 700, 33) && g().q === null && cnt(hx - 10, hy - 10, 21, 21, (r, gg, b) => r > 150 && gg < 60 && b < 70) >= 60, 'THE RING OF THE TAP IS NOT ON YUJI\'S HEAD (NO RED CORE THERE)', JSON.stringify(g()));
        ok(await scUntil(() => g().q === 'miss' && g().T >= GKT.hit + 0.2, 300, 33) && g().parts >= 30, 'THE BLOW ON YUJI\'S HEAD DID NOT BURST IT (NO BLOOD IN THE AIR)', JSON.stringify(g()));
        ok(await scUntil(() => g().T >= GKT.hit + 1.9, 300, 33) && cnt(Math.round(VW * 0.2), Math.round(VH * 0.35), Math.round(VW * 0.6), Math.round(VH * 0.2), (r, gg, b) => r > 200 && gg < 110 && b < 130) >= 30, 'THE WORDS YUJI DIED ARE NOT ON THE SCREEN', JSON.stringify(g()));
        window.__gkQ = 'hit';
        ok(await scUntil(() => g().tries === 1 && g().T < GKT.ring, 300, 33) && g().q === null, 'THE SCENE DID NOT START AGAIN FROM JUST BEFORE THE CHARGE AFTER YUJI DIED', JSON.stringify(g()));
        ok(await scUntil(() => g().wallU > 10 && g().T >= GKT.wall + 1.8, 700, 33) && g().tries === 1 && cnt(hxw - 14, gy - GKP.wy - 10, 28, 20, (r, gg, b) => r + gg + b < 170) >= 150, 'THE WALL BEHIND YUJI DID NOT BREAK (NO DARK HOLE IN IT)', JSON.stringify(g()));
        const A = () => window.__gkA(), orgM = () => orange(Math.round(VW / 2 + GKA.gx) - 20, gy - 60, 40, 60), gold = () => cnt(Math.round(VW / 2 + GKA.fx - 10) - 40, gy - 76, 80, 76, (r, gg, b) => r > 225 && gg > 180 && gg < 232 && b < 80), violet = () => cnt(Math.round(VW / 2 + GKA.px) - 22, gy - 76, 44, 66, (r, gg, b) => b > gg * 1.8 && r > gg * 1.05 && r + gg + b < 420 && b > 70), cloak = () => cnt(Math.round(VW / 2 + GKA.ux) - 16, gy - 72, 34, 72, (r, gg, b) => r < 70 && gg > r + 8 && gg < 100 && b < gg + 6 && r + gg + b < 220);      // (v1.261 after the wall: the colours of the parts of the new end: Goku's orange next to Yuji, the violet portal, the dark green cloak of the being, the golden hair left of Yuji)
        ok(await scUntil(() => g().T >= GKT.pn[1] + 0.05, 700, 33) && orgM() >= 60, 'GOKU DID NOT TAKE HOLD OF YUJI AND PUNCH HIM (NO ORANGE NEXT TO HIM)', JSON.stringify(g()) + ' ' + orgM());
        ok(await scUntil(() => g().T >= GKT.burst - 0.1, 200, 33) && violet() >= 150, 'THE PORTAL DID NOT OPEN BEHIND GOKU (NO VIOLET)', JSON.stringify(g()) + ' ' + violet());
        ok(await scUntil(() => g().T >= GKT.blow + 1.0, 200, 33) && cloak() >= 80 && orgM() < 10 && A().Go.x < -60, 'THE UNKNOWN BEING DID NOT COME OUT AND THROW GOKU AWAY (NO CLOAK, OR GOKU IS STILL NEXT TO YUJI)', cloak() + ' ' + orgM() + ' ' + A().Go.x);
        ok(await scUntil(() => g().said2 === 14, 200, 33), 'WHAT ARE YOU?! IS NOT TYPED OUT', JSON.stringify(g()));
        ok(await scUntil(() => g().T >= GKT.pw + 0.3, 100, 33) && gold() < 60 && A().Go.pose.ssj === 0, 'GOKU HAS GOLDEN HAIR BEFORE HE POWERS UP', gold() + ' ' + A().Go.pose.ssj);
        ok(await scUntil(() => g().T >= GKT.s2 + 0.2, 100, 33) && A().Go.pose.ssj === 2 && gold() >= 100, 'GOKU DID NOT BECOME SUPER SAIYAN 2 (NO GOLDEN HAIR)', gold() + ' ' + A().Go.pose.ssj);
        ok(await scUntil(() => g().T >= GKT.s3 + 0.4, 100, 33) && A().Go.pose.ssj === 3 && gold() >= 100, 'GOKU DID NOT BECOME SUPER SAIYAN 3', gold() + ' ' + A().Go.pose.ssj);
        ok(await scUntil(() => g().T >= GKT.flick + 0.6, 200, 33) && A().Go.lift > gy + 8 && cloak() >= 80, 'THE BEING DID NOT FLICK GOKU OUT OF THE PICTURE', '' + A().Go.lift);
        ok(await scUntil(() => g().T >= GKT.look + 0.3, 300, 33) && A().Go.pose.ssj === 0 && A().Go.rot < -1 && gold() < 20, 'GOKU DID NOT FALL BACK BLACK-HAIRED AND LIE IN THE STREET', JSON.stringify(A().Go));
        ok(await scUntil(() => g().T >= GKT.card + 1.2, 500, 33), 'THE SCENE DID NOT REACH THE CARD', JSON.stringify(g()));
        { const d = ctx.getImageData(0, 0, VW, VH).data; let b = 0, w = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] + d[i + 1] + d[i + 2] < 60) b++; else if (d[i] > 150 && d[i + 1] > 150 && d[i + 2] > 150) w++; } ok(b / (VW * VH) > 0.9 && w > 100, 'THE TO BE CONTINUED CARD IS NOT ON THE SCREEN (BLACK WITH WHITE LETTERS)', Math.round(100 * b / (VW * VH)) + '% ' + w); } }
      ok(await scUntil(() => state === 'saves', 500, 33) && !vs && !document.body.classList.contains('c4'), 'THE END SCENE DID NOT GO BACK TO THE CHAPTER LIST', state);
    } else if (!stop()) scNote('fail', 'CH 5 FIGHT: THE FIGHT OF THE END SCENE DID NOT START', state);
    // the story: after the second tap Tony lands, the black, and the fight (the dodge and the punch)
    for (const res2 of ['hit', 'miss']) {
      if (stop()) return; show('title'); try { story = null; startStory(0, 5); await scFrames(20); window.__k5At(80.6, 'hit', undefined, res2); } catch (e) { scErr(e, 'CH 5 HAND-OFF'); }
      const began = await scUntil(() => !!vs && !!vs.k5, 700, 50); ok(began && !c4x && state === 'play' && vs.foe === 'cu5', 'AFTER THE LANDING (' + res2.toUpperCase() + ') THE FIGHT DID NOT BEGIN', 'C4X ' + !!c4x + ' ' + state); await scFrames(4, null, 50);
    }
    show('title');
  } catch (e) { scErr(e, 'CH 5 FIGHT'); }
  finally { window.__gkQ = undefined; SET.gore = gore0; Object.assign(TR, tr0); GG.dodge = gg0.dodge; GG.blk = gg0.blk; if (sv0 !== null) { try { localStorage.setItem(SAVE_KEY, sv0); } catch { /* storage blocked */ } } try { show('title'); } catch { /* nothing to leave */ } }
}
const SC_AC_N = 33;
async function scAch() {
  SC.sec = 'ACHIEVEMENTS'; scCov('ACHIEVEMENTS', 0, SC_AC_N); SC.plan = 3000; SC.done = 0;
  const ok = (c, what, d) => { scT(c, 'ACHIEVEMENTS: ' + what, d || ''); scCov('ACHIEVEMENTS', 1, 0); }, stop = () => SC.cancel || scReal() > SC.cap, tr0 = {}, tw0 = twPick, gore0 = SET.gore, ach0 = PROG.ach, t0 = { ...ACHT }; for (const k of ['beh', 'ehp', 'php', 'pce', 'grade', 'foe', 'put']) tr0[k] = TR[k];
  const wait = ms => new Promise(r => setTimeout(r, ms)), idle = async () => { for (let i = 0; i < 200 && (achBusy || achQ.length); i++) await wait(10); }, fresh = () => { PROG.ach = {}; achQ.length = 0; achSub(); };
  const room = async (me, foe, label, tower, beh) => { try { twPick = tower ? 1 : 0; Object.assign(TR, { beh: beh || 0, ehp: 0, php: beh ? 1 : 0, pce: 0, put: 2 }); startPractice(me, foe); } catch (e) { scErr(e, label + ' START'); return false; } if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) return false; await scFrames(2, null, 600); try { trainPut(); dummy.x = wx + 70; dummy.stunUntil = 0; } catch (e) { scErr(e, label); } return true; };
  const clash = async (me, win, label) => {      // one clash (the enemy fires first, you answer), the winner forced: true when it started and ended
    const foeUlt = () => { dummy.chain = 99; if (me === 'cu5') cuenStart(16, pnow(), 'beam'); else cuenStart(0, pnow(), 'uni'); };
    try { domReadyAt = 0; foeUlt(); } catch (e) { scErr(e, label); } if (!(await scFrames(14, null, 50))) return false;
    try { if (me === 'cu5') irUlTry(pnow()); else ryUlTry(pnow()); } catch (e) { scErr(e, label); } if (!bcl) return false; bcl.force = { win };
    const ended = await scUntil(() => !bcl, 700, 50); await scFrames(30, null, 50); return ended;
  };
  try {
    SET.gore = 0; twPick = 0; fresh(); Object.assign(ACHT, { hold: 40, out: 25 });
    // the table and the save
    ok(ACH.length === 3 && ACH_IMG.length === 3 && ACH.every((a, i) => a.id && a.nm && a.tx && /^data:image\/png;base64,/.test(ACH_IMG[i])), 'THE TABLE HAS NOT THREE ACHIEVEMENTS WITH A NAME, A TEXT AND A PICTURE', ACH.length + ' / ' + ACH_IMG.length);
    ok(ACH[0].nm === 'JUST THIS ONCE' && ACH[1].nm === 'WANNA SEE SOMETHING COOL?' && ACH[2].nm === 'CLIP THIS JARVIS' && ACH[0].tx === 'CLASH AGAINST RYU AT LEAST TWICE IN THE SAME GAME' && ACH[1].tx === "FINISH AN ENEMY OFF WITH SUKUNA'S FUGA WHILE HIS DOMAIN IS ACTIVE" && ACH[2].tx === 'ACTIVATE UNIBEAM AND THROW THE ENEMY OFF THE SKYSCRAPER MAP', 'A NAME OR A TEXT IS NOT WHAT WAS ASKED FOR', '');
    ok(achGive('nope') === false && achQ.length === 0 && !achBusy, 'AN UNKNOWN ACHIEVEMENT WAS GIVEN', '');
    ACHT.hold = 900; ACHT.out = 25; const first = achGive('jto'), again = achGive('jto');
    ok(first === true && again === false && PROG.ach.jto === 1 && achQ.length === 0, 'THE FIRST GIVE DID NOT SAY NEW, OR THE SECOND ONE DID', first + ' / ' + again);
    let sv = null; try { sv = JSON.parse(localStorage.getItem('js_prog')).ach; } catch { /* storage blocked */ } ok(!!sv && sv.jto === 1 && !sv.cool, 'THE ACHIEVEMENT WAS NOT SAVED WITH THE REST OF THE PROGRESS', JSON.stringify(sv));
    ok($('achSub').textContent === '1 OF 3', 'THE CARD DOES NOT SAY 1 OF 3', $('achSub').textContent);
    await wait(750); { const t = $('achT'), r = t.getBoundingClientRect();
      ok(t.classList.contains('on') && t.classList.contains('show') && $('achTn').textContent === 'JUST THIS ONCE' && $('achTi').getAttribute('src') === ACH_IMG[0], 'THE RECTANGLE IS NOT ON THE SCREEN WITH THE NAME AND THE PICTURE', t.className + ' / ' + $('achTn').textContent);
      ok(r.top >= -1 && r.top < innerHeight * 0.12 && r.bottom < innerHeight * 0.4 && r.left >= 0 && r.right <= innerWidth + 1 && Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 3, 'THE RECTANGLE IS NOT AT THE TOP OF THE SCREEN, IN THE MIDDLE', Math.round(r.left) + ',' + Math.round(r.top) + ' - ' + Math.round(r.right) + ',' + Math.round(r.bottom) + ' IN ' + innerWidth + 'X' + innerHeight); }
    await idle(); ok(!$('achT').classList.contains('on') && !$('achT').classList.contains('show') && !achBusy, 'THE RECTANGLE DID NOT SLIDE OUT AGAIN', $('achT').className);
    // two at once wait for each other
    Object.assign(ACHT, { hold: 45, out: 25 }); const seen = [], pt = setInterval(() => { if ($('achT').classList.contains('on')) { const n = $('achTn').textContent; if (seen[seen.length - 1] !== n) seen.push(n); } }, 6);
    achGive('cool'); achGive('jarvis'); const waiting = achQ.length; await idle(); clearInterval(pt);
    ok(waiting === 1 && seen.join('|') === 'WANNA SEE SOMETHING COOL?|CLIP THIS JARVIS' && !achBusy && !achQ.length, 'TWO ACHIEVEMENTS AT ONCE DID NOT SLIDE IN ONE AFTER THE OTHER', waiting + ' WAITING, SAW ' + seen.join(' | '));
    // the card, the screen
    PROG.ach = { jto: 1 }; achQ.length = 0; achSub(); show('modes'); const st = $('story').getBoundingClientRect(), am = $('achMode').getBoundingClientRect();
    ok(am.left >= st.right - 1 && Math.abs(am.top - st.top) < 3 && $('achMode').previousElementSibling === $('story'), 'THE ACHIEVEMENTS CARD IS NOT NEXT TO THE STORY CARD', Math.round(st.right) + ' / ' + Math.round(am.left));
    $('achMode').click(); await scFrames(3); const cs = [...document.querySelectorAll('#achList .achC')];
    ok(state === 'ach' && getComputedStyle($('ach')).display !== 'none' && cs.length === 3 && $('achCnt').textContent === '1 OF 3 EARNED', 'THE CARD DID NOT OPEN THE ACHIEVEMENTS SCREEN WITH THREE CARDS', state + ' / ' + cs.length + ' / ' + $('achCnt').textContent);
    ok(cs.every((c, i) => c.dataset.id === ACH[i].id && c.querySelector('b').textContent === ACH[i].nm && c.querySelector('i').textContent === ACH[i].tx && c.querySelector('img').getAttribute('src') === ACH_IMG[i]), 'A CARD HAS NOT ITS NAME, ITS TEXT AND ITS PICTURE', '');
    ok(cs[0].classList.contains('on') && cs[0].querySelector('em').textContent === 'EARNED' && cs[1].classList.contains('off') && cs[1].querySelector('em').textContent === 'LOCKED' && cs[2].classList.contains('off'), 'THE CARDS DO NOT SAY WHICH ONE IS EARNED AND WHICH IS LOCKED', cs.map(c => c.className).join(' | '));
    ok(getComputedStyle(cs[1].querySelector('img')).filter.includes('grayscale') && !getComputedStyle(cs[0].querySelector('img')).filter.includes('grayscale'), 'THE PICTURE OF A LOCKED ONE IS NOT DARK, OR THE EARNED ONE IS', '');
    const bad = scAudit($('ach')); ok(bad.length === 0, 'THE SCREEN HAS A TEXT THAT DOES NOT FIT: ' + bad.slice(0, 2).join(' / '), '');
    achGive('cool'); await scFrames(2); ok(cs.length === 3 && document.querySelectorAll('#achList .achC.on').length === 2 && $('achCnt').textContent === '2 OF 3 EARNED', 'EARNING ONE ON THE SCREEN DID NOT UPDATE ITS CARDS', $('achCnt').textContent); await idle();
    $('achBack').click(); await scFrames(2); ok(state === 'modes', 'BACK DID NOT GO BACK TO THE MODE SCREEN', state); show('title');
    // JUST THIS ONCE: the second clash against the enemy Ryu in one fight
    fresh(); Object.assign(ACHT, { hold: 40, out: 25 });
    if (await room('cu5', 'cu4', 'JUST THIS ONCE', false, 1)) {
      const e1 = await clash('cu5', 'me', 'JUST THIS ONCE 1'); if (!e1 && stop()) return;
      ok(e1 && vs.jto === 1 && !PROG.ach.jto, 'THE FIRST CLASH AGAINST RYU ALREADY GAVE THE ACHIEVEMENT, OR WAS NOT COUNTED', 'ENDED ' + e1 + ' COUNT ' + (vs && vs.jto));
      const e2 = await clash('cu5', 'foe', 'JUST THIS ONCE 2'); if (!e2 && stop()) return;
      ok(e2 && vs.jto === 2 && PROG.ach.jto === 1, 'THE SECOND CLASH AGAINST RYU DID NOT GIVE THE ACHIEVEMENT (WON OR LOST)', 'ENDED ' + e2 + ' COUNT ' + (vs && vs.jto)); await idle(); show('title');
    } else if (stop()) return;
    fresh(); if (await room('cu5', 'cu4', 'JUST THIS ONCE, A NEW FIGHT', false, 1)) { ok(!(vs.jto > 0), 'A NEW FIGHT STARTED WITH THE CLASHES OF THE LAST ONE', 'COUNT ' + vs.jto); const e1 = await clash('cu5', 'me', 'NEW FIGHT 1'); ok(e1 && vs.jto === 1 && !PROG.ach.jto, 'THE FIRST CLASH OF A NEW FIGHT GAVE THE ACHIEVEMENT', 'COUNT ' + vs.jto); show('title'); } else if (stop()) return;
    fresh(); if (await room('cu4', 'cu5', 'RYU YOURS', false, 1)) { const a = await clash('cu4', 'me', 'RYU YOURS 1'), b = a ? await clash('cu4', 'me', 'RYU YOURS 2') : false; ok(a && b && !(vs.jto > 0) && !PROG.ach.jto, 'CLASHES AS RYU, AGAINST IRON MAN, GAVE THE ACHIEVEMENT: ONLY IRON MAN AGAINST THE ENEMY RYU COUNTS', 'COUNT ' + vs.jto + ' ' + a + ' ' + b); show('title'); } else if (stop()) return;
    // WANNA SEE SOMETHING COOL?: FUGA, the arrow itself takes the last of his health
    window.__suAll = true;
    const fuga = async (hp, label) => {
      if (!(await room('cu3', 'gojo', label))) return null;
      try { scKey('KeyV', true); await scFrames(2); scKey('KeyV', false); } catch (e) { scErr(e, label); } if (!(await scUntil(() => !!(suDom && suDom.sink < 0), 90, 100))) return null;
      for (let i = 0; i < 2; i++) { scKey('KeyE', true); await scFrames(2); scKey('KeyE', false); await scFrames(3); }
      if (!suFl) return null; try { dummy.hp = dummy.shown = hp === 'low' ? 10 : dummy.max; } catch (e) { scErr(e, label); }
      scKey('KeyL', true); await scFrames(2); scKey('KeyL', false); if (!(await scUntil(() => !!suFg, 40, 100))) return null;
      await scUntil(() => !suFg, 400, 100); return { ko: dummy.ko >= 0 };
    };
    fresh(); const f1 = await fuga('low', 'FUGA ON A WEAK ENEMY'); if (f1 === null && stop()) return;
    ok(!!f1 && f1.ko && PROG.ach.cool === 1, 'FUGA THAT KILLED THE ENEMY IN THE DOMAIN DID NOT GIVE THE ACHIEVEMENT', JSON.stringify(f1) + ' ' + JSON.stringify(PROG.ach)); await idle(); show('title');
    fresh(); const f2 = await fuga('full', 'FUGA ON A STRONG ENEMY'); if (f2 === null && stop()) return;
    ok(!!f2 && !f2.ko && !PROG.ach.cool, 'FUGA THAT DID NOT KILL THE ENEMY GAVE THE ACHIEVEMENT', JSON.stringify(f2) + ' ' + JSON.stringify(PROG.ach)); show('title');
    // CLIP THIS JARVIS: the enemy goes out through the glass of the skyscraper within 4 s of a burst of YOUR UNIBEAM
    fresh(); achU = -1e9; if (await room('cu5', 'cu4', 'UNIBEAM BURSTS')) { try { domReadyAt = 0; irUlTry(pnow()); } catch (e) { scErr(e, 'UNIBEAM'); } const got = await scUntil(() => achU > 0, 200, 50); ok(got && Math.abs(achU - pnow()) < 4000, 'A BURST OF THE UNIBEAM ON THE ENEMY DID NOT SET THE TIME THE ACHIEVEMENT LOOKS AT', 'ACHU ' + achU); await scUntil(() => !CU_GAME[5].bh, 200, 50); show('title'); } else if (stop()) return;
    const out = async (me, foe, ago, label, who) => { fresh(); if (!(await room(me, foe, label, true))) return null; try { achU = ago === null ? -1e9 : pnow() - ago; twFallOut(who || 'foe', pnow(), 1); } catch (e) { scErr(e, label); } await scFrames(2); const r = !!PROG.ach.jarvis; show('title'); return r; };
    const j1 = await out('cu5', 'cu4', 500, 'OUT 0.5 S AFTER A BURST'); if (j1 === null && stop()) return; ok(j1 === true, 'THE ENEMY WENT OUT THROUGH THE GLASS 0.5 S AFTER A BURST AND THERE WAS NO ACHIEVEMENT', '' + j1);
    const j2 = await out('cu5', 'cu4', 5000, 'OUT 5 S AFTER A BURST'); if (j2 === null && stop()) return; ok(j2 === false, 'THE ENEMY WENT OUT 5 S AFTER THE LAST BURST AND IT WAS GIVEN', '' + j2);
    const j3 = await out('cu5', 'cu4', null, 'OUT WITH NO BURST'); if (j3 === null && stop()) return; ok(j3 === false, 'THE ENEMY WENT OUT WITHOUT ANY UNIBEAM AND IT WAS GIVEN', '' + j3);
    const beam = async (where, label) => {      // the real thing: the UNIBEAM in the skyscraper with the enemy 6.5 m (near) or in the middle of the floor (far) from the right end
      fresh(); achU = -1e9; if (!(await room('cu5', 'cu4', label, true))) return null; let F = null;
      try { F = twFloorData(vs.tw.fMe); wx = where === 'near' ? F.W - 140 : F.W / 2; dummy.x = wx + 75; dummy.vx = 0; const x0 = wx - 80, x1 = where === 'near' ? F.W + 60 : wx + 420; F.doors = F.doors.filter(d => d.x < x0 || d.x > x1); F.walls = F.walls.filter(w => w.x < x0 || w.x > x1); domReadyAt = 0; irUlTry(pnow()); } catch (e) { scErr(e, label); }      // (no door and no wall where the two of them stand and the beam goes: an elevator shaft that the beam opens in front of him would drop him down the shaft, not out of the window)
      await scFrames(3); await scUntil(() => !CU_GAME[5].bh, 240, 50); const r = { ach: !!PROG.ach.jarvis, glass: !!(F && F.outer[1].broken), lower: vs.tw.fFoe < vs.tw.fMe || !!vs.tw.away, holes: F ? F.holes.length : -1, ko: dummy.ko >= 0, hp: Math.round(dummy.hp), ff: vs.tw.fFoe, fm: vs.tw.fMe }; show('title'); return r;
    };
    const b1 = await beam('near', 'UNIBEAM NEAR THE END'); if (b1 === null && stop()) return; ok(!!b1 && b1.ach && b1.glass && b1.holes === 0, 'THE LAST BURST OF THE UNIBEAM DID NOT THROW AN ENEMY NEAR THE END OF THE FLOOR OUT OF THE WINDOW, OR IT BROKE THE FLOOR UNDER HIM TOO', JSON.stringify(b1));
    const b2 = await beam('far', 'UNIBEAM IN THE MIDDLE'); if (b2 === null && stop()) return; ok(!!b2 && !b2.ach && !b2.glass && b2.lower && b2.holes > 0, 'THE LAST BURST OF THE UNIBEAM IN THE MIDDLE OF THE FLOOR BROKE A WINDOW, GAVE THE ACHIEVEMENT, OR DID NOT BREAK THE FLOOR UNDER HIM AS BEFORE', JSON.stringify(b2));
    const j4 = await out('cu4', 'cu5', 500, 'OUT, RYU YOURS'); if (j4 === null && stop()) return; ok(j4 === false, 'IT WAS GIVEN TO A PLAYER THAT IS NOT IRON MAN', '' + j4);
    const j5 = await out('cu5', 'cu4', 500, 'YOU GO OUT', 'me'); if (j5 === null && stop()) return; ok(j5 === false, 'YOU WENT OUT THROUGH THE GLASS AND THE ACHIEVEMENT WAS GIVEN: ONLY THE ENEMY GOING OUT COUNTS', '' + j5);
  } finally { PROG.ach = ach0; Object.assign(ACHT, t0); achQ.length = 0; achSub(); achU = -1e9; Object.assign(TR, tr0); twPick = tw0; SET.gore = gore0; bcl = null; bclGone = false; bclTapOff(); $('achT').className = ''; achBusy = false; }
}
// v1.191 IRON MAN's moves: the chain (R.HOOK, L.HOOK, R.KICK, PUNCH), the ROCKET UPPERCUT (JUMP and ATTACK together, either one first), the DOWNSLAM (ATTACK 0.2 s after the jump, and an earlier one waits for it), crouch, block and dash; each is a check that the move that should come out did (cuAtkK: 0 - 3 the chain, 4 the uppercut, 5 the downslam), played against a standing enemy in front of him; v1.192 the LOW JABS (6: crouched, ATTACK), the CHARGE (7: ATTACK during a dash or just after it; a late one is a plain hook) and the BACKFLIP (8: DASH BACK twice, never two dashes forward); v1.193 the REPULSOR MODE (the MODE button: ATTACK is R.BLAST (9) and then L.BLAST (10), both hurt the enemy, the other moves stay, off again it is the chain); v1.194 the BEAR HUG (BLUE: he charges, grabs, hugs, flies up with the enemy hanging in his arms, turns over, dives and slams: 4 hits, it ends by itself, and it has a cooldown); in the skyscraper he is also one of the fighters of scTower
const SC_IR_N = 50;
async function scIronMoves() {
  const place = () => { TR.put = 2; trainPut(); };
  try { Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0, put: 2 }); startPractice('cu5', 'gojo'); } catch (e) { scErr(e, 'IRON MAN START'); return; }
  if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) return; await scFrames(2, null, 600);
  const press = async (k, hold) => { scKey(k, true); const a = await scFrames(hold || 1); scKey(k, false); return a; }, ok = (c, what) => { scT(c, 'IRON MAN: ' + what, 'BLOW ' + cuAtkK + ' JUMP ' + (cuJumpAt >= 0) + ' STANCE ' + stance); scCov('MOVES', 1, 0); }, reset = async () => { trainReset(); place(); await scFrames(14); };
  SC.say = 'IRON MAN: THE CHAIN'; const seq = [];      // (a frame is 50 ms, a blow takes 6 to 8 of them)
  const tr = []; await reset(); for (let f = 0; f < 50; f++) { if (f % 9 === 0 && f < 28) scKey('KeyJ', true); else scKey('KeyJ', false); await scFrames(1); tr.push(cuAtkAt >= 0 ? cuAtkK : '-'); if (cuAtkAt >= 0 && seq[seq.length - 1] !== cuAtkK) seq.push(cuAtkK); } scKey('KeyJ', false);      // (four presses, 0.45 s apart: each comes within the 0.7 s after the blow before, or while it is going and is kept)
  ok(seq.join() === '0,1,2,3', 'THE CHAIN WAS ' + seq.join() + ' AND NOT R.HOOK, L.HOOK, R.KICK, PUNCH ' + tr.join(''));
  SC.say = 'IRON MAN: UPPERCUT'; await reset(); scKey('Space', true); scKey('KeyJ', true); await scFrames(1); scKey('Space', false); scKey('KeyJ', false); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 4, 'JUMP AND ATTACK TOGETHER DID NOT THROW THE UPPERCUT'); await scFrames(14);
  SC.say = 'IRON MAN: UPPERCUT, ATTACK FIRST'; await reset(); await press('KeyJ'); await press('Space'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 4, 'ATTACK AND THEN JUMP A FRAME LATER DID NOT THROW THE UPPERCUT'); await scFrames(14);
  SC.say = 'IRON MAN: UPPERCUT, JUMP FIRST'; await reset(); await press('Space'); await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 4, 'JUMP AND THEN ATTACK A FRAME LATER DID NOT THROW THE UPPERCUT'); await scFrames(14);
  SC.say = 'IRON MAN: DOWNSLAM'; await reset(); await press('Space'); await scFrames(6); await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 5, 'ATTACK 0.3 S AFTER THE JUMP DID NOT THROW THE DOWNSLAM'); await scFrames(14);
  SC.say = 'IRON MAN: CROUCH'; await reset(); await press('KeyS'); await scFrames(10); const cr1 = stance; await press('KeyS'); await scFrames(10); ok(cr1 === 'crouch' && stance === 'stand', 'CROUCH DOWN AND UP: ' + cr1 + ' THEN ' + stance);
  SC.say = 'IRON MAN: BLOCK'; await reset(); scKey('KeyB', true); await scFrames(8); const bl = blkAt >= 0; scKey('KeyB', false); await scFrames(4); ok(bl && blkAt < 0, 'BLOCK DID NOT GO UP AND DOWN');
  SC.say = 'IRON MAN: DASH'; await reset(); scKey('KeyD', true); await press('KeyK'); await scFrames(1); const dh = !!cuDash; scKey('KeyD', false); await scFrames(8); ok(dh, 'DASH DID NOT START');
  SC.say = 'IRON MAN: LOW JABS'; await reset(); await press('KeyS'); await scFrames(10); await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 6 && stance === 'crouch', 'CROUCHED, ATTACK DID NOT THROW THE LOW JABS'); await scFrames(16); ok(cuAtkAt < 0 && stance === 'crouch', 'THE LOW JABS DID NOT END, STANCE ' + stance); await press('KeyS'); await scFrames(10);
  SC.say = 'IRON MAN: CHARGE'; await reset(); const hc = dummy.hp, wc = wx; scKey('KeyD', true); await press('KeyK'); await scFrames(2); await press('KeyJ'); await scFrames(1); scKey('KeyD', false); ok(cuAtkAt >= 0 && cuAtkK === 7 && !cuDash, 'ATTACK JUST AFTER A DASH DID NOT THROW THE CHARGE'); await scFrames(20); ok(cuAtkAt < 0 && (dummy.hp < hc || wx - wc > 90), 'THE CHARGE NEITHER HIT NOR FLEW: HP ' + hc + ' TO ' + dummy.hp + ', MOVED ' + Math.round(wx - wc));
  SC.say = 'IRON MAN: A LATE ATTACK IS NO CHARGE'; await reset(); scKey('KeyD', true); await press('KeyK'); scKey('KeyD', false); await scFrames(16); await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 0, 'ATTACK 0.8 S AFTER THE DASH WAS BLOW ' + cuAtkK + ' AND NOT THE R.HOOK'); await scFrames(14);
  SC.say = 'IRON MAN: BACKFLIP'; await reset(); wx = 150; dummy.x = wx + 120; await scFrames(2); const wb = wx; await press('KeyK'); await scFrames(2); await press('KeyK'); await scFrames(1); const bf = cuAtkAt >= 0 && cuAtkK === 8; let top = 0; for (let f = 0; f < 16; f++) { await scFrames(1); top = Math.max(top, gojoLift); } ok(bf && top > 12 && wb - wx > 60, 'DASH BACK TWICE: BLOW ' + (bf ? 8 : 'NONE') + ', HEIGHT ' + Math.round(top) + ', WENT BACK ' + Math.round(wb - wx));
  SC.say = 'IRON MAN: TWO DASHES FORWARD'; await reset(); scKey('KeyD', true); await press('KeyK'); await scFrames(2); await press('KeyK'); await scFrames(1); scKey('KeyD', false); ok(!(cuAtkAt >= 0 && cuAtkK === 8), 'TWO DASHES FORWARD MADE A BACKFLIP'); await scFrames(8);
  SC.say = 'IRON MAN: REPULSOR MODE'; await reset(); CU_GAME[5].rp = false; await press('KeyE'); await scFrames(2); ok(!!CU_GAME[5].rp && $('cel').innerHTML.indexOf('REPULSOR') >= 0, 'THE MODE BUTTON DID NOT SWITCH THE REPULSOR MODE ON: ' + $('cel').innerHTML);
  hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; dummy.x = wx + 33; await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 9, 'IN THE REPULSOR MODE THE FIRST ATTACK WAS BLOW ' + cuAtkK + ' AND NOT THE R.BLAST'); await scFrames(12); dummy.x = wx + 33; await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 10, 'THE SECOND ATTACK WAS BLOW ' + cuAtkK + ' AND NOT THE L.BLAST'); await scFrames(8); ok(hits.n >= 2, 'THE BLASTS HURT NOBODY: THE COMBO COUNTER SAYS ' + hits.n);      // (the enemy's health is not looked at: the Training setting of the scan refills it; the combo counter counts every hit)
  await press('KeyS'); await scFrames(10); await press('KeyJ'); await scFrames(1); ok(cuAtkAt >= 0 && cuAtkK === 6, 'CROUCHED IN THE MODE, ATTACK WAS BLOW ' + cuAtkK + ' AND NOT THE LOW JABS'); await scFrames(16); await press('KeyS'); await scFrames(10);
  await press('KeyE'); await scFrames(2); await press('KeyJ'); await scFrames(1); ok(!CU_GAME[5].rp && cuAtkAt >= 0 && cuAtkK === 0, 'WITH THE MODE OFF AGAIN ATTACK WAS BLOW ' + cuAtkK + ' AND NOT THE R.HOOK'); await scFrames(14); CU_GAME[5].rp = false;
  SC.say = 'IRON MAN: BEAR HUG'; await reset(); CU_GAME[5].bhCd = 0; dummy.x = wx + 70; await press('KeyL'); await scFrames(1); ok(!!CU_GAME[5].bh, 'BLUE DID NOT START THE BEAR HUG');
  let topH = 0, held = false, mh = 0; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); if (CU_GAME[5].bh) { topH = Math.max(topH, gojoLift); mh = Math.max(mh, hits.n); if (CU_GAME[5].bh.ph === 'up' && (dummy.airH || 0) > 10) held = true; } }
  ok(!CU_GAME[5].bh, 'THE BEAR HUG WAS STILL GOING 3.5 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(held && topH > 20 && mh >= 4, 'THE BEAR HUG DID NOT GRAB, RAISE AND SLAM: HELD ' + held + ', HEIGHT ' + Math.round(topH) + ', HITS ' + mh);
  await press('KeyL'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE BEAR HUG STARTED AGAIN DURING ITS COOLDOWN'); CU_GAME[5].bhCd = 0;
  SC.say = 'IRON MAN: BLAST'; await reset(); CU_GAME[5].rp = true; CU_GAME[5].bmCd = 0; dummy.x = wx + 70; await press('KeyL'); await scFrames(1); ok(!!CU_GAME[5].bh && CU_GAME[5].bh.kind === 'beam', 'BLUE IN THE REPULSOR MODE DID NOT START THE BLAST');
  let fired = false, burn = 0; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); if (CU_GAME[5].bh) { if (CU_GAME[5].bh.ph === 'fire') fired = true; burn = Math.max(burn, hits.dmg); } }
  ok(!CU_GAME[5].bh, 'THE BLAST WAS STILL GOING 3.5 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(fired && burn >= 30, 'THE BLAST DID NOT BURN THE ENEMY: FIRED ' + fired + ', DAMAGE ' + burn);
  await press('KeyL'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE BLAST STARTED AGAIN DURING ITS COOLDOWN'); CU_GAME[5].bmCd = 0; CU_GAME[5].rp = false;
  SC.say = 'IRON MAN: GROUND PUNCH'; await reset(); CU_GAME[5].rp = false; CU_GAME[5].bhCd = 0; dummy.x = wx + 70; stance = 'crouch'; await press('KeyL'); await scFrames(1); ok(!!CU_GAME[5].bh && CU_GAME[5].bh.kind === 'gp', 'BLUE WHILE CROUCHED DID NOT START THE GROUND PUNCH');
  let gdm = 0; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); gdm = Math.max(gdm, hits.dmg); }
  ok(!CU_GAME[5].bh, 'THE GROUND PUNCH WAS STILL GOING 3.5 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(gdm >= 8, 'THE SHOCK OF THE GROUND PUNCH DID NOT REACH THE ENEMY: DAMAGE ' + gdm);
  stance = 'crouch'; await press('KeyL'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE GROUND PUNCH STARTED AGAIN DURING ITS COOLDOWN'); CU_GAME[5].bhCd = 0; stance = 'stand';
  SC.say = 'IRON MAN: LASER'; await reset(); CU_GAME[5].rp = true; CU_GAME[5].bmCd = 0; dummy.x = wx + 70; scKey('ArrowLeft', true); await scFrames(2); await press('KeyL'); scKey('ArrowLeft', false); await scFrames(1); ok(!!CU_GAME[5].bh && CU_GAME[5].bh.kind === 'laser', 'BLUE WALKING BACK IN THE REPULSOR MODE DID NOT START THE LASER');
  let prc = 0, bled = false; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); prc = Math.max(prc, hits.dmg); if (dummy.bleed) bled = true; } for (let f = 0; f < 6; f++) { await scFrames(1); if (dummy.bleed) bled = true; }
  ok(!CU_GAME[5].bh, 'THE LASER WAS STILL GOING 3.5 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(prc >= 20, 'THE LASER DID NOT PIERCE THE ENEMY: DAMAGE ' + prc); ok(bled, 'THE ENEMY DID NOT BLEED AFTER THE LASER');
  await press('KeyL'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE LASER STARTED AGAIN DURING ITS COOLDOWN'); CU_GAME[5].bmCd = 0; CU_GAME[5].rp = false;
  SC.say = 'IRON MAN: SPIN BLAST'; await reset(); hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; CU_GAME[5].rp = true; CU_GAME[5].bmCd = 0; dummy.x = wx + 70; await press('Space'); await scFrames(5); await press('KeyL'); await scFrames(1); ok(!!CU_GAME[5].bh && CU_GAME[5].bh.kind === 'spin', 'BLUE IN THE AIR IN THE REPULSOR MODE DID NOT START THE SPIN BLAST');      // (v1.202 jump, then BLUE: he hovers in a T pose, turns and fires a beam from each hand)
  let spun = false, sdm = 0; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); if (CU_GAME[5].bh) { if (CU_GAME[5].bh.ph === 'spin') spun = true; sdm = Math.max(sdm, hits.dmg); } }
  ok(!CU_GAME[5].bh, 'THE SPIN BLAST WAS STILL GOING 3.5 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(spun && sdm >= 15, 'THE SPIN BLAST DID NOT BURN THE ENEMY ON HIS RIGHT: SPUN ' + spun + ', DAMAGE ' + sdm);
  await reset(); hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; CU_GAME[5].rp = true; CU_GAME[5].bmCd = 0; dummy.x = wx - 70; await press('Space'); await scFrames(5); await press('KeyL'); await scFrames(1); let ldm = 0; for (let f = 0; f < 70 && CU_GAME[5].bh; f++) { await scFrames(1); ldm = Math.max(ldm, hits.dmg); }
  ok(ldm >= 15, 'THE SPIN BLAST DID NOT BURN THE ENEMY ON HIS LEFT: DAMAGE ' + ldm);
  await press('Space'); await scFrames(5); await press('KeyL'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE SPIN BLAST STARTED AGAIN DURING ITS COOLDOWN'); CU_GAME[5].bmCd = 0; CU_GAME[5].rp = false; await scFrames(20);
  SC.say = 'IRON MAN: ULTIMATE'; await reset(); hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; domReadyAt = 0; dummy.x = wx + 70; await press('KeyV'); await scFrames(1); ok(!!CU_GAME[5].bh && CU_GAME[5].bh.kind === 'uni', 'DOMAIN DID NOT START THE ULTIMATE');      // (v1.203 DOMAIN: he charges from his chest, braces and fires a beam of orange, yellow and white; nothing touches him meanwhile, the 12 bursts take 45% of the enemy's health)
  const ulPh = []; let ulDm = 0, ulTk = 0, ulInv = true; for (let f = 0; f < 140 && CU_GAME[5].bh; f++) { await scFrames(1); const b = CU_GAME[5].bh; if (b) { if (ulPh[ulPh.length - 1] !== b.ph) ulPh.push(b.ph); ulDm = Math.max(ulDm, hits.dmg); ulTk = Math.max(ulTk, b.tk); if (!irUlHit()) ulInv = false; } }
  ok(!CU_GAME[5].bh, 'THE ULTIMATE WAS STILL GOING 7 S AFTER IT BEGAN: ' + (CU_GAME[5].bh && CU_GAME[5].bh.ph)); ok(ulPh.join('>') === 'charge>brace>fire>rel', 'THE ULTIMATE WENT THROUGH ' + ulPh.join('>') + ' AND NOT CHARGE, BRACE, FIRE, RELEASE'); ok(ulTk === 12 && Math.abs(ulDm - Math.round(dummy.max * 0.45)) <= 1, 'THE ULTIMATE DID NOT TAKE 45% OF THE ENEMY HEALTH IN 12 BURSTS: BURSTS ' + ulTk + ', DAMAGE ' + ulDm + ' OF ' + dummy.max); ok(ulInv, 'HE WAS TOUCHABLE DURING THE ULTIMATE');
  await press('KeyV'); await scFrames(2); ok(!CU_GAME[5].bh, 'THE ULTIMATE STARTED AGAIN DURING ITS WAIT'); domReadyAt = 0;
  await reset(); hits.n = 0; hits.dmg = 0; hits.seq = 0; hits.until = 0; dummy.x = wx - 70; await press('KeyV'); await scFrames(1); let ulBd = 0; for (let f = 0; f < 140 && CU_GAME[5].bh; f++) { await scFrames(1); ulBd = Math.max(ulBd, hits.dmg); } ok(ulBd > 0, 'THE ULTIMATE DID NOT HURT AN ENEMY WHO WAS BEHIND HIM (HE TURNS ROUND FIRST, v1.225): DAMAGE ' + ulBd); domReadyAt = 0;
  show('title');
}

// ---------------------------------------------------------------- CUTSCENES: the FATALITY and the DOMAIN of every fighter, played to the end
async function scCuts() {
  SC.sec = 'CUTSCENES'; const FATAL = { gojo: 1, yuji: 1, verity: 1, cat: 1, freddy: 1, cu3: 1, cu4: 1 };
  scCov('CUTSCENES', 0, SC_WHO.length * 2 + 3 + 13 + 19 + 5 + 7 + 7 + 22); SC.plan = (SC_WHO.length * 2 + 3 + 13 + 19 + 5 + 7 + 7 + 22) * 220; SC.done = 0;      // (v1.208 + 5: two fatalities and three moves of the enemy Iron Man; v1.212 + 7: Ryu's fatality in the three GRAPHIC DAMAGE settings and the enemy Ryu's on four fighters; v1.213 + 7: Iron Man's fatality in the three GRAPHIC DAMAGE settings and the enemy Iron Man's on four fighters; v1.214 + 22: Verity's and Freddy's fatality on the enemy Sukuna, Ryu and Iron Man (6), the enemy Verity's and Freddy's on you as the three (6), the enemy Yuji's on five fighters, the enemy Sukuna's on five)
  for (let i = 0; i < SC_WHO.length; i++) {
    const w = SC_WHO[i];
    for (const [key, nm, low, max] of [['KeyH', 'FATALITY', 2, 700], ['KeyV', 'DOMAIN', 1, 520]]) {
      const label = SC_NAME[w] + ' ' + nm; SC.say = label; SET.gore = i % 3;
      try { Object.assign(TR, { beh: 2, ehp: low, php: 0, pce: 0, put: 2 }); startPractice(w, w === 'gojo' ? 'yuji' : 'gojo'); } catch (e) { scErr(e, label); continue; }
      if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
      await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
      scKey(key, true); await scFrames(2); scKey(key, false);
      let started = false, calm = 0, ended = false, n = 0, uiLeft = 0;
      while (n < max) {
        if (!(await scFrames(1))) { show('title'); return; } n++;
        if (n % 8 === 0) { scCheck(); if (typeof cutsceneOn === 'function' && cutsceneOn() && (getComputedStyle($('pad')).visibility !== 'hidden' || getComputedStyle($('hud')).visibility !== 'hidden')) uiLeft++; }      // (v1.181 the buttons are gone while a cutscene is on)
        if (scBusy()) { started = true; calm = 0; } else if (started && ++calm > 20) { ended = true; break; }
        if (!started && n > 90) break;
      }
      if (uiLeft > 1) scNote('warn', label + ': THE BUTTONS STAYED ON THE SCREEN DURING THE CUTSCENE', uiLeft + ' CHECKS');      // (one check can fall on the very first frame of the cutscene, before the page class is set)
      scCov('CUTSCENES', 1, 0); if (started) scPass(); else if ((key === 'KeyH' ? FATAL[w] : 1)) scNote('warn', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH, ' + (dummy ? Math.round(Math.abs(dummy.x - wx)) : '?') + ' PX AWAY');
      if (started && !ended) scNote('warn', label + ' DID NOT END IN ' + Math.round(max * SC_STEP / 1000) + ' SECONDS', '');
      show('title');
    }
  }
  for (const gm of [0, 1, 2]) {      // v1.185 Freddy's FATALITY in all three GRAPHIC DAMAGE settings, each on another victim (the main loop above plays it in one of them)
    const vic = ['gojo', 'yuji', 'cat'][gm], label = 'FREDDY FATALITY ON ' + SC_NAME[vic] + ' (GRAPHIC DAMAGE ' + ['FULL', 'CLEAN', 'OFF'][gm] + ')'; SC.say = label; SET.gore = gm;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice('freddy', vic); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false);
    if (await scUntil(() => !!ff, 40, 250)) { if (await scUntil(() => !ff, 700, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 35 SECONDS', ''); } else scNote('fail', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH');
    show('title');
  }
  for (const gm of [0, 1, 2]) {      // v1.212 Ryu's FATALITY in all three GRAPHIC DAMAGE settings, each on another victim, and the words it puts on the screen (exactly SWEET and the enemy's two lines, the second one cut off after the N and the dash)
    const vic = ['gojo', 'cat', 'cu5'][gm], label = 'RYU FATALITY ON ' + SC_NAME[vic] + ' (GRAPHIC DAMAGE ' + ['FULL', 'CLEAN', 'OFF'][gm] + ')'; SC.say = label; SET.gore = gm;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice('cu4', vic); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false);
    if (await scUntil(() => !!ryf, 40, 250)) {
      let said = []; const ended = await scUntil(() => { if (ryf) said = ryf.said.slice(); return !ryf; }, 700, 250);
      if (!ended) scNote('warn', label + ' DID NOT END IN 35 SECONDS', '');
      else {
        const want = ['SWEET', 'I THOUGHT YOU HAD ABANDONED THAT PRIDE', 'YOU DISGUSTING ASS N-'], bad = said.filter(x => !want.includes(x) && !want[2].startsWith(x));
        if (!(want.every(x => said.includes(x)) && !bad.length)) scNote('fail', label + ': THE WORDS ARE NOT RIGHT', 'SAID: ' + said.join(' | '));
        else if (typeof goreAft !== 'undefined' && goreAft) scNote('fail', label + ': HIS HEAD CAME OFF AFTER IT (HE WAS BURNT ALREADY)', '');
        else { scPass(); scCov('CUTSCENES', 1, 0); }
      }
    } else scNote('fail', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH');
    show('title');
  }
  for (const gm of [0, 1, 2]) {      // v1.213 Iron Man's FATALITY in all three GRAPHIC DAMAGE settings, each on another victim: it has no words at all (only the title and the sounds) and the head does not come off after it (he is ash)
    const vic = ['gojo', 'cat', 'cu4'][gm], label = 'IRON MAN FATALITY ON ' + SC_NAME[vic] + ' (GRAPHIC DAMAGE ' + ['FULL', 'CLEAN', 'OFF'][gm] + ')'; SC.say = label; SET.gore = gm;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice('cu5', vic); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false);
    if (await scUntil(() => !!irf, 40, 250)) {
      let said = 1; const ended = await scUntil(() => { if (irf) said = irf.said.length; return !irf; }, 700, 250);
      if (!ended) scNote('warn', label + ' DID NOT END IN 35 SECONDS', '');
      else if (said) scNote('fail', label + ': IT SAID SOMETHING (NO WORDS WERE ASKED FOR)', '' + said);
      else if (typeof goreAft !== 'undefined' && goreAft) scNote('fail', label + ': HIS HEAD CAME OFF AFTER IT (HE WAS ASH ALREADY)', '');
      else { scPass(); scCov('CUTSCENES', 1, 0); }
    } else scNote('fail', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH');
    show('title');
  }
  // v1.188 FREDDY AS AN ENEMY: the FATALITY of every fighter on him, his nightmare and his fatality on you, and his three specials (in the street)
  for (const w of ['gojo', 'yuji', 'verity', 'cat', 'freddy']) {
    const label = SC_NAME[w] + ' FATALITY ON THE ENEMY FREDDY'; SC.say = label; SET.gore = SC_WHO.indexOf(w) % 3;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice(w, 'freddy'); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false);
    if (await scUntil(() => scBusy(), 40, 250)) { if (await scUntil(() => !scBusy(), 800, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 40 SECONDS', ''); } else scNote('fail', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH');
    show('title');
  }
  for (const [w, what] of [['gojo', 'NIGHTMARE'], ['verity', 'NIGHTMARE'], ['cat', 'FATALITY'], ['yuji', 'FATALITY'], ['freddy', 'FATALITY']]) {      // (his ULTIMATE and his FATALITY on you, on different fighters and in different GRAPHIC DAMAGE settings)
    const label = 'THE ENEMY FREDDY: HIS ' + what + ' ON ' + SC_NAME[w]; SC.say = label; SET.gore = SC_WHO.indexOf(w) % 3;
    try { Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0, put: 2, grade: 4 }); startPractice(w, 'freddy'); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    try { if (what === 'NIGHTMARE') { dummy.x = wx + 90; fdStartRev(pnow()); } else { vs.hp = vs.sh = 40; dummy.x = wx + 30; } } catch (e) { scErr(e, label); }
    const sw = what === 'NIGHTMARE' ? () => !!fd : () => !!ff;
    if (await scUntil(sw, 80, 250)) { if (await scUntil(() => !sw(), 800, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 40 SECONDS', ''); } else scNote('fail', label + ' DID NOT START', 'YOUR HEALTH ' + (vs ? Math.round(vs.hp) : '?') + ', THE ENEMY ' + (dummy ? Math.round(Math.abs(dummy.x - wx)) : '?') + ' PX AWAY');
    show('title');
  }
  for (const sp of ['water', 'pierce', 'slam']) {
    const label = 'THE ENEMY FREDDY: HIS ' + sp.toUpperCase() + ' MOVE'; SC.say = label; SET.gore = 0;
    try { Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0, put: 2, grade: 4 }); startPractice('gojo', 'freddy'); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); dummy.x = wx + (sp === 'pierce' ? 40 : 110); freStart(sp, pnow()); } catch (e) { scErr(e, label); }
    if (await scUntil(() => !dummy || !dummy.fa, 100, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 25 SECONDS', '');
    show('title');
  }
  // v1.189 SUKUNA AND RYU AS ENEMIES: the fatality of three fighters on them, the enemy fatalities and nightmare on them as the player, and every special move of theirs (in the street)
  for (const [w, foe] of [['gojo', 'cu3'], ['yuji', 'cu4'], ['cat', 'cu3'], ['gojo', 'cu4'], ['gojo', 'cu5'], ['yuji', 'cu5'], ['verity', 'cu3'], ['verity', 'cu4'], ['verity', 'cu5'], ['freddy', 'cu3'], ['freddy', 'cu4'], ['freddy', 'cu5']]) {
    const label = SC_NAME[w] + ' FATALITY ON THE ENEMY ' + SC_NAME[foe]; SC.say = label; SET.gore = SC_WHO.indexOf(w) % 3; window.__suAll = true;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice(w, foe); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    scKey('KeyH', true); await scFrames(2); scKey('KeyH', false);
    if (await scUntil(() => scBusy(), 40, 250)) { if (await scUntil(() => !scBusy(), 800, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 40 SECONDS', ''); } else scNote('fail', label + ' DID NOT START', 'THE ENEMY WAS AT ' + (dummy ? Math.round(dummy.hp / (dummy.max || 1) * 100) : '?') + '% HEALTH');
    show('title');
  }
  for (const [w, foe, what] of [['cu3', 'gojo', 'FATALITY'], ['cu4', 'cat', 'FATALITY'], ['cu3', 'freddy', 'NIGHTMARE'], ['cu4', 'freddy', 'NIGHTMARE'], ['cu5', 'gojo', 'FATALITY'], ['cu5', 'cat', 'FATALITY'], ['cu5', 'freddy', 'NIGHTMARE'], ['gojo', 'cu4', 'FATALITY'], ['cat', 'cu4', 'FATALITY'], ['cu3', 'cu4', 'FATALITY'], ['cu5', 'cu4', 'FATALITY'], ['gojo', 'cu5', 'FATALITY'], ['cat', 'cu5', 'FATALITY'], ['cu4', 'cu5', 'FATALITY'], ['yuji', 'cu5', 'FATALITY'], ['cu3', 'verity', 'FATALITY'], ['cu4', 'verity', 'FATALITY'], ['cu5', 'verity', 'FATALITY'], ['cu3', 'freddy', 'FATALITY'], ['cu4', 'freddy', 'FATALITY'], ['cu5', 'freddy', 'FATALITY'], ['gojo', 'yuji', 'FATALITY'], ['cat', 'yuji', 'FATALITY'], ['cu3', 'yuji', 'FATALITY'], ['cu5', 'yuji', 'FATALITY'], ['yuji', 'yuji', 'FATALITY'], ['gojo', 'cu3', 'FATALITY'], ['verity', 'cu3', 'FATALITY'], ['cu4', 'cu3', 'FATALITY'], ['cu5', 'cu3', 'FATALITY'], ['cu3', 'cu3', 'FATALITY']]) {      // (the enemy's own fatality or nightmare on Sukuna, Ryu or Iron Man; v1.212 the enemy Ryu's fatality on four fighters; v1.213 the enemy Iron Man's on four)
    const label = 'THE ENEMY ' + SC_NAME[foe] + ': HIS ' + what + ' ON ' + SC_NAME[w]; SC.say = label; SET.gore = 0; window.__suAll = true;
    try { Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0, put: 2, grade: 4 }); startPractice(w, foe); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
    try { if (what === 'NIGHTMARE') { dummy.x = wx + 90; fdStartRev(pnow()); } else { dummy.fa = null; dummy.cact = null; dummy.vact = null; dummy.stunUntil = 0; dummy.rxAt = -1e9; dummy.ai = 'rest'; dummy.aiAt = pnow(); dummy.restFor = 1e9; vs.hp = vs.sh = 40; dummy.x = wx + 30; } } catch (e) { scErr(e, label); }      // (v1.212 he stands still while you are at 40: the finisher must not depend on what his brain does in that moment, and the training gives you your health back soon)
    const sw = what === 'NIGHTMARE' ? () => !!fd : () => scBusy();
    if (await scUntil(sw, 80, 250)) { if (await scUntil(() => !sw(), 800, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 40 SECONDS', ''); } else scNote('fail', label + ' DID NOT START', 'YOUR HEALTH ' + (vs ? Math.round(vs.hp) : '?') + ', THE ENEMY ' + (dummy ? Math.round(Math.abs(dummy.x - wx)) : '?') + ' PX AWAY');
    show('title');
  }
  for (const [foe, sp, k] of [['cu3', 'cu', 6], ['cu3', 'aircut', 9], ['cu3', 'arrow', 22], ['cu3', 'dom', 0], ['cu4', 'cu', 10], ['cu4', 'cu', 11], ['cu4', 'blast', 12], ['cu4', 'beam', 16], ['cu5', 'uni', 0], ['cu5', 'cu', 4], ['cu5', 'cu', 9]]) {
    const label = 'THE ENEMY ' + SC_NAME[foe] + ': ' + sp.toUpperCase() + ' ' + k; SC.say = label; SET.gore = 0; window.__suAll = true;
    try { Object.assign(TR, { beh: 1, ehp: 0, php: 1, pce: 0, put: 2, grade: 4 }); startPractice('gojo', foe); } catch (e) { scErr(e, label); continue; }
    if (!(await scUntil(() => !!vs && vs.ph === 'fight', 40, 250))) { if (SC.cancel || scReal() > SC.cap) return; continue; }
    await scFrames(2, null, 600); try { trainPut(); dummy.x = wx + (foe === 'cu4' && k === 10 || foe === 'cu5' && k === 4 ? 30 : 120); cuenStart(k, pnow(), sp); } catch (e) { scErr(e, label); }
    if (await scUntil(() => !dummy || !dummy.fa, 100, 250)) { scPass(); scCov('CUTSCENES', 1, 0); } else scNote('warn', label + ' DID NOT END IN 25 SECONDS', '');
    show('title');
  }
  {      // v1.181 the FATALITY inside a DOMAIN: Gojo opens the void (10 seconds), the enemy is at 10 percent and close, FATAL must start the cutscene
    const label = 'GOJO FATALITY IN HIS DOMAIN'; SC.say = label;
    try { Object.assign(TR, { beh: 2, ehp: 2, php: 0, pce: 0, put: 2 }); startPractice('gojo', 'yuji'); } catch (e) { scErr(e, label); return; }
    if (await scUntil(() => !!vs && vs.ph === 'fight', 40, 250)) {
      await scFrames(2, null, 600); try { trainPut(); } catch (e) { scErr(e, label); }
      scKey('KeyV', true); await scFrames(2); scKey('KeyV', false);
      if (await scUntil(() => !!dom && dom.ph === 'void', 900, 250)) { scKey('KeyH', true); await scFrames(2); scKey('KeyH', false); if (await scUntil(() => !!fat, 40, 250)) scPass(); else scNote('fail', label + ' DID NOT START', 'THE VOID WAS OPEN'); }
      else if (!SC.cancel) scNote('warn', label + ': THE VOID NEVER OPENED', '');
    }
    show('title');
  }
}

// ---------------------------------------------------------------- STORY: every scene shot by shot, with the SKIP button
function scSkipTap() {      // a tap on the SKIP button in the top right corner
  const r = cv.getBoundingClientRect(), o = { clientX: r.left + r.width * (VW - 21) / VW, clientY: r.top + r.height * 8 / VH, pointerId: 1, bubbles: true };
  window.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointerup', o));
}
async function scStory() {
  SC.sec = 'STORY'; const SCENES = [['CH 1 THE ALLEY', () => startStory(0, 1)], ['CH 1 PART 2 THE HALL', () => startChapter2(0)], ['THE TRAINING', () => startTraining(0)], ['THE MASTER', () => { startStory(0, 1); startMaster(pnow()); }], ['THE REPORT', () => { startStory(0, 1); startOutro(pnow()); }], ['CH 2 THE PORTAL', () => startStory(0, 2)], ['CH 3 THE GENERAL', () => startStory(0, 3)], ['CH 4 THE VESSEL', () => startStory(0, 4)], ['CH 5 THE IRON MAN', () => startStory(0, 5)]];
  scCov('SCENES', 0, SCENES.length); SC.plan = SCENES.length * 200; SC.done = 0; const T = () => (typeof c4x !== 'undefined' && c4x ? c4x.T : story ? story.T : -1), inScene = () => state === 'story' || (typeof c4x !== 'undefined' && !!c4x);
  for (const [name, start] of SCENES) {
    if (SC_ONLY.scenes && !SC_ONLY.scenes.some(x => name.includes(x))) continue;
    SC.say = name; show('title'); try { SET.gore = 0; start(); } catch (e) { scErr(e, name + ' START'); continue; }
    if (!(await scFrames(16))) { show('title'); return; }
    let stuck = 0, p = null, pre = 4;      // (pre: frames of a shot before its SKIP; a run of short shots gets fewer)
    for (let k = 0; k < 150 && inScene(); k++) {
      const C = typeof c4x !== 'undefined' ? c4x : null;
      if (C && C.F && C.F.ph === 'go') {      // chapter 4's fight: played for a moment, then won (there is no SKIP in it)
        if (!p) p = scPlayer(77); const a = await scFrames(90, () => p.step()); p.end(); if (!a) { show('title'); return; } try { c4xWin(pnow()); } catch (e) { scErr(e, name + ' THE FIGHT'); } await scFrames(10); continue;
      }
      if (!(await scFrames(pre))) { show('title'); return; }
      if (C && !['cut', 'ranos', 'ny', 'k5'].includes(C.ph)) continue;      // (a part with no SKIP: it goes on by itself)
      if (story && state === 'story' && !storySkipOn()) { scSkipTap(); if (!(await scFrames(40))) { show('title'); return; } continue; }      // (a card that uses the taps itself, e.g. the how-to-play card of chapter 3: a tap after its first 1.8 s closes it)
      const t0 = T(), s0 = C ? C.ph : ''; scSkipTap(); if (!(await scFrames(2))) { show('title'); return; }
      const C2 = typeof c4x !== 'undefined' ? c4x : null; pre = T() - t0 < 1.2 ? 2 : 4;
      if (inScene() && (C2 ? C2.ph : '') === s0 && !(T() > t0 + 0.25)) { if (++stuck === 2 && !(await scFrames(60))) { show('title'); return; } if (stuck >= 4) { scNote('warn', name + ': THE SKIP BUTTON DOES NOTHING', 'AT ' + T().toFixed(1) + ' S'); break; } } else stuck = 0;      // (the last shot has nothing to skip to: it ends by itself, so two taps in a row that did nothing are followed by a wait)
      if (k % 6 === 5) scCheck();
    }
    if (state === 'play' && story && story.battle) { const q = scPlayer(5), ok = await scFrames(100, () => q.step()); q.end(); scCheck(); if (!ok) { show('title'); return; } }
    scCov('SCENES', 1, 0); scPass();
  }
  if (!SC_ONLY.scenes || SC_ONLY.scenes.some(x => 'CH 5 THE STAB'.includes(x))) {      // (v1.177 chapter 5's lost tap: the stab, the black, the words YUJI DIED, and the scene starts again by itself)
    SC.say = 'CH 5 THE STAB'; show('title'); try { SET.gore = 0; startStory(0, 5); await scFrames(20); window.__k5At(7.7, 'miss'); let q = null; for (let k = 0; k < 14; k++) { if (!(await scFrames(60))) { show('title'); return; } q = window.__k5(); if (q && q.res === null && q.T < 6) break; } if (!q || q.res !== null || q.T > 6) scNote('fail', 'CHAPTER 5 DID NOT START AGAIN AFTER THE STAB', q ? 'T ' + q.T : 'NO SCENE'); scCheck(); } catch (e) { scErr(e, 'CH 5 THE STAB'); }
  }
  if (!SC_ONLY.scenes || SC_ONLY.scenes.some(x => 'CH 5 THE WALL'.includes(x))) {      // (v1.178 chapter 5, part 2: a lost second tap: the punch, the flight into the wall, the black, the cards and the end)
    SC.say = 'CH 5 THE WALL'; show('title'); try { SET.gore = 0; startStory(0, 5); await scFrames(20); window.__k5At(80.6, 'hit', undefined, 'miss'); let q = null; for (let k = 0; k < 24; k++) { if (!(await scFrames(60))) { show('title'); return; } q = window.__k5(); if (!q) break; } if (q) scNote('fail', 'CHAPTER 5 DID NOT END AFTER THE WALL', 'T ' + q.T); scCheck(); } catch (e) { scErr(e, 'CH 5 THE WALL'); }
  }
  show('title');
}

// ---------------------------------------------------------------- the run
let SC_ONLY = {};      // (for the tests: { sec: ['STORY'], scenes: ['CH 4'] })
// ---------------------------------------------------------------- SKYSCRAPER (v1.173): three fighters fight in the 50-floor building and the scan makes its things happen: a slam through the floors, a fall, a blast, a ceiling broken, glass broken and a fall to the street
function scSigns() {      // (v1.225b the signs are laid out on the floor the way it is: a turned-over fight is turned back for the check) v1.182 the floor signs: a few floors (the lobby, the penthouse, others) have at least 3 each, none hangs on a door or on an inner wall, and none is behind a piece of furniture tall enough to stand in front of it
  if (mS < 0) mirRestore(pnow()); const bad = []; for (const f of [1, 2, 9, 17, 30, 44, 50]) { const F = twFloorData(f), s = twLayout(F).sign; if (s.length < 3) bad.push('FLOOR ' + f + ' HAS ONLY ' + s.length + ' SIGNS');
    for (const x of s) { if (F.doors.some(d => x - d.x > -33 && x - d.x < 40) || (F.front && Math.abs(x - F.front.x) < 46)) bad.push('FLOOR ' + f + ': A SIGN HANGS ON A DOOR AT ' + x); if (F.xs.some((q, i) => i > 0 && i < F.nr && Math.abs(q - x) < 36)) bad.push('FLOOR ' + f + ': A SIGN HANGS ON AN INNER WALL AT ' + x); if (F.objs.some(o => { const K = TW_K[o.k]; return Math.abs(o.x - x) < K.w / 2 + 15 && 98 - K.h - (o.on ? TW_K[o.on.k].h : 0) < 68; })) bad.push('FLOOR ' + f + ': A SIGN IS BEHIND TALL FURNITURE AT ' + x); } }
  if (bad.length) scNote('fail', 'FLOOR SIGNS: ' + bad[0], bad.length + ' PROBLEMS');
}
function scPanel() {      // v1.184 the elevator panel in the cab: no text of a button may stick out of its button (the floor numbers were 16 px in circles of 24 - 37 px, cut at the edge; checked here at the real size of the screen)
  if (typeof cutsceneOn === 'function' && cutsceneOn()) return;      // (the panel is hidden on purpose while a cutscene is on, e.g. a nightmare or an ultimate the random player started in the cab: v1.188)
  const p = twpEl, bad = []; if (!p || !p.classList.contains('on')) { scNote('fail', 'THE ELEVATOR PANEL IS NOT ON THE SCREEN IN THE CAB', 'FIGHTER ' + (vs ? vs.me : '?') + ', STATE ' + state + ', CUTSCENE ' + (typeof cutsceneOn === 'function' && cutsceneOn()) + ', PAUSED ' + !!paused + ', CAB ' + !!(vs && vs.tw && vs.tw.cab) + ', CLASS ' + (p ? p.className : 'NONE')); return; }
  const rg = document.createRange(), tr = el => { rg.selectNodeContents(el); return rg.getBoundingClientRect(); }, gr = p.querySelector('#twpg').getBoundingClientRect();
  for (const b of p.querySelectorAll('.twf')) { const r = b.getBoundingClientRect(); if (!r.width || r.bottom < gr.top || r.top > gr.bottom) continue; const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = Math.min(r.width, r.height) / 2 - (parseFloat(getComputedStyle(b).borderTopWidth) || 0);
    for (const el of b.querySelectorAll('b,i')) { if (!el.textContent) continue; const t = tr(el); for (const [x, y] of [[t.left, t.top], [t.right, t.top], [t.left, t.bottom], [t.right, t.bottom]]) if (Math.hypot(x - cx, y - cy) - rad > 0.3) { bad.push('FLOOR ' + b.dataset.f + ' (' + el.textContent + ')'); break; } } }
  for (const b of p.querySelectorAll('#twpq button,#twpf button')) { const r = b.getBoundingClientRect(); if (!r.width) continue; for (const el of b.querySelectorAll('span,b')) { const t = tr(el); if (t.left < r.left - 0.3 || t.right > r.right + 0.3) { bad.push((b.dataset.q || b.dataset.a || '?').toUpperCase() + ' BUTTON'); break; } } if (!b.querySelector('span,b')) { const t = tr(b); if (t.left < r.left - 0.3 || t.right > r.right + 0.3) bad.push((b.dataset.a || '?').toUpperCase() + ' BUTTON'); } }
  if (bad.length) scNote('fail', 'ELEVATOR PANEL: THE TEXT OF A BUTTON STICKS OUT OF IT: ' + bad[0], bad.length + ' BUTTONS');
}
function scFredSlam() {      // v1.185 Freddy in the skyscraper: whatever the random player was doing, he crouches and presses BLUE (the ground slam: the floor breaks under both, both fall, he throws what is around him); tried three times
  if (!fredMe() || !dummy || fg || fgCd) return; twFoeHere(pnow()); dummy.x = wx + 70; atkAt = -1; atkQ = false; jumpAt = -1; dgAt = -1; blkAt = blkEnd = -1; blockHeld = false; hurtAt = -1; pStun = 0; fredCrQ = fredUpQ = -1; stickCr = false; fwPh = ''; stance = 'crouch'; lpReq = true;      // (v1.215 a blow of the enemy that landed in these frames is not what is looked at: he flinches for 10 frames and the three tries were gone)
}
function scIronHug() {      // v1.194 Iron Man in the skyscraper: whatever the random player was doing, he presses BLUE with the enemy 60 px in front of him (the bear hug: up through the ceilings, over, down through the floors); scIronHugEnd looks at it 5 s later
  const g = CU_GAME[5]; if (!vs || vs.me !== 'cu5' || !g || !dummy || g.bh || !irhOk(pnow())) return; g.bhCd = 0; twFoeHere(pnow()); dummy.x = twPlace(twFloorData(vs.tw.fMe), wx + 60); cuAtkAt = -1; cuDash = null; blkAt = blkEnd = -1; blockHeld = false; stance = 'stand'; stickCr = false; lpReq = true; SC.ih = { f: vs.tw.fMe, at: pnow() };
}
function scIronBeam() {      // v1.195 Iron Man in the skyscraper: whatever the random player was doing, the move he is in is cut, the repulsor mode goes on and the BLAST begins with the enemy 60 px in front of him (the beam breaks what is in its way); scIronBeamEnd looks at it 6 s later
  const g = CU_GAME[5]; if (!vs || vs.me !== 'cu5' || !g || !dummy || vs.ph !== 'fight') return; const n = pnow(); if (g.bh) irBhEnd(g, n); g.rp = true; g.bmCd = 0; twFoeHere(n); if (!irhOk(n)) return; dummy.x = twPlace(twFloorData(vs.tw.fMe), wx + 60); cuAtkAt = -1; cuJumpAt = -1; cuDash = null; blkAt = blkEnd = -1; blockHeld = false; stance = 'stand'; stickCr = false;
  if (irBhStart(g, n)) SC.ib = { f: vs.tw.fMe, at: n };
}
function scIronForm(kind) {      // v1.196 Iron Man in the skyscraper: whatever the random player was doing, the move he is in is cut and one of the new forms of BLUE begins with the enemy 60 px in front of him: 'punch' (crouched, the repulsor mode off: the floor breaks under both, the face punch) or 'laser' (the mode on, walking back); scIronFormEnd looks at it 4 - 6 s later
  const g = CU_GAME[5]; if (!vs || vs.me !== 'cu5' || !g || !dummy || vs.ph !== 'fight') return; const n = pnow(); if (g.bh) irBhEnd(g, n); twFoeHere(n); if (!irhOk(n)) return; dummy.x = twPlace(twFloorData(vs.tw.fMe), wx + 60); cuAtkAt = -1; cuJumpAt = -1; cuDash = null; blkAt = blkEnd = -1; blockHeld = false; stickCr = false;
  const kl = keyL, kr = keyR; g.rp = kind === 'laser'; g.bhCd = g.bmCd = 0; stance = kind === 'punch' ? 'crouch' : 'stand'; if (kind === 'laser') { keyL = true; keyR = false; } const started = irBhStart(g, n); keyL = kl; keyR = kr; if (started) SC.ix = { kind, f: vs.tw.fMe, at: n };
}
function scIronFormEnd() {
  const g = CU_GAME[5]; if (!SC.ix || !vs || vs.me !== 'cu5') { SC.ix = null; return; } const k = g && g.bh && g.bh.kind; if (k && (SC.ix.kind === 'laser' ? k === 'laser' : k === 'gp' || k === 'gt')) scNote('fail', 'IRON MAN: THE ' + (SC.ix.kind === 'laser' ? 'LASER' : 'GROUND PUNCH') + ' IN THE SKYSCRAPER WAS STILL GOING 4 S AFTER IT BEGAN', 'PHASE ' + g.bh.ph + ', FLOOR ' + vs.tw.fMe + ' FROM ' + SC.ix.f); SC.ix = null;
}
function scIronSpin() {      // v1.202 Iron Man in the skyscraper: whatever the random player was doing, the move he is in is cut, the repulsor mode goes on and the SPIN BLAST begins with the enemy 60 px in front of him (both beams cut what is in their way); scIronSpinEnd looks at it 3 s later
  const g = CU_GAME[5]; if (!vs || vs.me !== 'cu5' || !g || !dummy || vs.ph !== 'fight') return; const n = pnow(); if (g.bh) irBhEnd(g, n); g.rp = true; g.bmCd = 0; twFoeHere(n); dummy.x = twPlace(twFloorData(vs.tw.fMe), wx + 60); cuAtkAt = -1; cuJumpAt = -1; cuDash = null; blkAt = blkEnd = -1; blockHeld = false; stance = 'stand'; stickCr = false;
  if (irsStart(g, n)) SC.is = { f: vs.tw.fMe, at: n };
}
function scIronSpinEnd() {
  const g = CU_GAME[5]; if (!SC.is || !vs || vs.me !== 'cu5') { SC.is = null; return; } if (g && g.bh && g.bh.kind === 'spin') scNote('fail', 'IRON MAN: THE SPIN BLAST IN THE SKYSCRAPER WAS STILL GOING 3 S AFTER IT BEGAN', 'PHASE ' + g.bh.ph + ', FLOOR ' + vs.tw.fMe + ', CAB ' + !!vs.tw.cab); SC.is = null;
}
function scIronUlt() {      // v1.203 Iron Man in the skyscraper: whatever the random player was doing, the move he is in is cut and his ULTIMATE begins with the enemy 60 px in front of him (the beam cuts what is in its way, the last burst breaks 3 floors under the enemy); scIronUltEnd looks at it 6 s later
  const g = CU_GAME[5]; if (!vs || vs.me !== 'cu5' || !g || !dummy || vs.ph !== 'fight') return; const n = pnow(); if (g.bh) irBhEnd(g, n); domReadyAt = 0; twFoeHere(n); dummy.x = twPlace(twFloorData(vs.tw.fMe), wx + 60); cuAtkAt = -1; cuJumpAt = -1; cuDash = null; blkAt = blkEnd = -1; blockHeld = false; stance = 'stand'; stickCr = false;
  if (irhOk(n)) { iruStart(g, n); SC.iu = { f: vs.tw.fMe, at: n }; }      // (iruStart, not the button: the energy and the wait are not what is looked at here)
}
function scIronUltEnd() {
  const g = CU_GAME[5]; if (!SC.iu || !vs || vs.me !== 'cu5') { SC.iu = null; return; } if (g && g.bh && g.bh.kind === 'uni') scNote('fail', 'IRON MAN: THE ULTIMATE IN THE SKYSCRAPER WAS STILL GOING 6 S AFTER IT BEGAN', 'PHASE ' + g.bh.ph + ', FLOOR ' + vs.tw.fMe + ', CAB ' + !!vs.tw.cab); SC.iu = null;
}
function scIronBeamEnd() {
  const g = CU_GAME[5]; if (!SC.ib || !vs || vs.me !== 'cu5') { SC.ib = null; return; } if (g && g.bh && g.bh.kind === 'beam') scNote('fail', 'IRON MAN: THE BLAST IN THE SKYSCRAPER WAS STILL GOING 6 S AFTER IT BEGAN', 'PHASE ' + g.bh.ph + ', FLOOR ' + vs.tw.fMe); SC.ib = null;
}
function scIronHugEnd() {
  const g = CU_GAME[5]; if (!SC.ih || !vs || vs.me !== 'cu5') { SC.ih = null; return; } if (g && g.bh && !g.bh.kind) scNote('fail', 'IRON MAN: THE BEAR HUG IN THE SKYSCRAPER WAS STILL GOING 5 S AFTER IT BEGAN', 'PHASE ' + g.bh.ph + ', FLOOR ' + vs.tw.fMe + ' FROM ' + SC.ih.f); SC.ih = null;
}
async function scTower() {
  SC.sec = 'SKYSCRAPER'; scCov('TOWER', 0, 5); SC.plan = 4 * 470 + 600; SC.done = 0; const keep = twPick; twPick = 1;
  try {
    for (const [w, seed] of [['cu4', 11], ['gojo', 12], ['yuji', 13], ['freddy', 14], ['cu5', 15]]) {
      const label = SC_NAME[w] + ' IN THE SKYSCRAPER'; SC.say = label;
      try { Object.assign(TR, { beh: 1, ehp: 0, php: 0, pce: 0 }); startPractice(w, 'cat'); } catch (e) { scErr(e, label + ' START'); continue; }
      if (state !== 'play' || !twOn()) { scNote('fail', 'THE SKYSCRAPER DID NOT START: ' + label, 'STATE ' + state); show('title'); continue; }
      if (!(await scIntro())) { show('title'); return; }
      const p = scPlayer(seed), ev = [[6, scIronHug], [100, scIronHugEnd], [64, () => scIronForm('punch')], [148, scIronFormEnd], [112, scIronBeam], [166, () => scIronForm('laser')], [232, scIronBeamEnd], [240, scIronFormEnd], [244, scIronSpin], [306, scIronSpinEnd], [8, scFredSlam], [10, scFredSlam], [12, scFredSlam], [16, () => { if (fredMe() && !fg && !fgCd) scNote('warn', 'FREDDY: THE GROUND SLAM DID NOT START IN THE SKYSCRAPER', 'STANCE ' + stance + ', PHASE ' + vs.ph + ', SPAWN ' + Math.round(pnow() - spawnAt) + ' MS, HURT ' + hurtAt + ', STUN ' + Math.round(pStun - pnow()) + ', FLOOR ' + vs.tw.fMe + ', AWAY ' + vs.tw.away + ', CAB ' + !!vs.tw.cab + ', WATER ' + fwPh); }], [20, scSigns], [30, () => twSlam('foe', 2, pnow(), dummy.x)], [90, () => { if (twOn() && dummy) twFoeHere(pnow()); }], [110, () => twMeFall(1, pnow(), wx)], [150, () => { const F = twFloorData(vs.tw.fMe); const o = { k: 'gas', x: Math.round(wx + 40), hp: 18, mx: 18, wob: 0, hitAt: -9999 }; F.objs.push(o); twDamageObj(F, o, 99, pnow()); }], [190, () => twCeiling('foe', 1, pnow(), dummy.x)], [235, () => { if (twOn() && dummy) twFoeHere(pnow()); }], [250, () => twFallOut('foe', pnow(), 1)],
        [60, () => { const F = twFloorData(vs.tw.fMe), d = F.doors.find(q => q.k === 'elev'); if (d) twDoorHit(F, d, 45, pnow()); }],      // (v1.175 the elevator: a hard hit jams a door (OUT OF ORDER) ...)
        [270, () => { const T = vs.tw; if (T.cab) return; const F = twFloorData(T.fMe), d = twElevOf(F), L = T.lift; if (!d) return; d.st = 0; d.hp = 70; L.f = L.curF = L.dest = T.fMe; L.ph = 'park'; L.inFoe = false; L.job = null; L.pend = null; wx = d.x; T.px = wx; twCabEnter(F, d, pnow()); }],      // (v1.176 ... you step into the one cab of the building: the cut inside, the panel, a floor button (0.6 s, then it goes), an emergency stop, another floor,
        [274, () => { if (vs.tw.cab) scPanel(); }],
        [276, () => { const T = vs.tw; if (T.cab) twCabPick(T.fMe > 20 ? T.fMe - 9 : T.fMe + 11, pnow()); }],
        [352, () => { const T = vs.tw; if (T.cab && T.lift.ph === 'ride') twCabStop(pnow()); }],
        [368, () => { const T = vs.tw; if (T.cab) twCabPick(T.fMe > 30 ? T.fMe - 4 : T.fMe + 6, pnow()); }],
        [440, () => { const T = vs.tw; if (T.cab) { if (T.lift.ph === 'park') twCabLeave(pnow()); } }],      // (... you step out (JUMP on the doors), call the cab down from the door, and a blast tears the door out: the shaft is open)
        [448, () => { const T = vs.tw; if (T.cab) return; const F = twFloorData(T.fMe), d = twElevOf(F); if (d) { d.st = 0; d.hp = 70; twLiftUse(F, d, pnow()); } }],
        [462, () => { const T = vs.tw; if (!T.cab) { const F = twFloorData(T.fMe), d = twElevOf(F); if (d) twDoorHit(F, d, 200, pnow()); } }],
        [476, scIronUlt], [590, scIronUltEnd]];      // (v1.203 Iron Man's scene is 130 frames longer than the others': after the cab, his ULTIMATE, and a look at it 6 s later)
      const ok = await scFrames(w === 'cu5' ? 600 : 470, i => {
        p.step(); if (i % 6 === 0) scCheck(); if (i % 40 === 39 && !twOn() && vs && vs.tw && vs.ph === 'fight' && state === 'play') ctGoIn(pnow());      // (v1.198 he walked out of the front door or through the glass: back in, so that the building is fought in)
        for (const [at, fn] of ev) if (i === at) { try { if (twOn() && vs.ph === 'fight') fn(); } catch (e) { scErr(e, label + ' EVENT ' + at); } }
        if (state !== 'play') { scNote('warn', 'THE FIGHT LEFT THE FIGHT SCREEN BY ITSELF: ' + label, 'STATE ' + state); }
      });
      p.end(); scCheck(); scCov('TOWER', 1, 0); show('title'); if (!ok) return;
    }
  } finally { twPick = keep; }
}

// ---------------------------------------------------------------- CITY (v1.198): the street and the skyscraper are one place: you walk into the front door of the building in the street and into the front door of its lobby, the enemy follows a moment later, a fall out of a window ends in the street (him or you), every round begins where the match began
async function scCityDoors(who) {      // a match that begins in the street: in through the front door of the building, the enemy follows, out through the front door of the lobby, the enemy follows; a door is walked into, not away from; a new round is in the street again
  const label = SC_NAME[who] + ' IN THE CITY'; SC.say = label; twPick = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice(who, 'cat'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || twOn() || vs.tw) { scNote('fail', 'A STREET FIGHT DID NOT BEGIN IN THE STREET WITHOUT A BUILDING: ' + label, 'STATE ' + state + ', MAP ' + (vs && vs.map)); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const walk = async (k, cond, n) => { scKey(k, true); const r = await scUntil(cond, n); scKey(k, false); return r; };
  wx = CITY.door + 90; dummy.x = wx + 90; ctS.px = wx; ctS.arm = true; ctS.lock = 0;
  scT(await walk('ArrowLeft', () => twOn(), 160), label + ': WALKING INTO THE FRONT DOOR OF THE BUILDING DID NOT TAKE HIM IN', 'WX ' + Math.round(wx) + ', DOOR ' + CITY.door);
  if (!twOn()) { show('title'); return true; }
  const T = vs.tw; scT(T.fMe === 1 && !T.out && vs.map === 'tower', label + ': HE IS NOT IN THE LOBBY AFTER THE FRONT DOOR', 'FLOOR ' + T.fMe);
  scT(await scUntil(() => !T.away, 120), label + ': THE ENEMY DID NOT FOLLOW HIM IN THROUGH THE FRONT DOOR', 'AWAY ' + T.away + ', VIA ' + T.via);
  const F = twFloorData(1); wx = twPlace(F, F.front.x + 90); dummy.x = twPlace(F, wx + 90); T.px = wx; T.dx = dummy.x; ctS.px = wx; ctS.arm = true; ctS.lock = 0;
  scT(await walk('ArrowLeft', () => !twOn(), 160), label + ': WALKING INTO THE FRONT DOOR OF THE LOBBY DID NOT TAKE HIM OUT', 'WX ' + Math.round(wx) + ', FRONT ' + F.front.x);
  if (twOn()) { show('title'); return true; }
  scT(vs.map === 'street' && T.out && T.fMe === 0, label + ': HE IS NOT IN THE STREET AFTER THE FRONT DOOR OF THE LOBBY', 'MAP ' + vs.map);
  scT((await scUntil(() => !T.away && dummy.ko < 0, 150)) && Number.isFinite(dummy.x) && Math.abs(dummy.x - wx) < 600, label + ': THE ENEMY DID NOT FOLLOW HIM OUT INTO THE STREET', 'AWAY ' + T.away + ', FOE FLOOR ' + T.fFoe);
  wx = CITY.door + 8; ctS.px = wx; ctS.arm = true; ctS.lock = 0; await scFrames(2);
  scKey('ArrowRight', true); await scFrames(40); scKey('ArrowRight', false); scT(!twOn(), label + ': WALKING AWAY FROM THE FRONT DOOR TOOK HIM IN', 'MAP ' + vs.map);
  beginRound(pnow()); await scFrames(4); scT(!twOn() && vs.map === 'street' && !!vs.tw && vs.tw.out && wx === 0, label + ': A NEW ROUND DID NOT BEGIN IN THE STREET', 'MAP ' + vs.map + ', WX ' + wx);
  scCheck(); show('title'); return true;
}
async function scCityWindow(who, side) {      // a match that begins in the skyscraper: side 'me' = he is thrown out of the glass at the end of the floor, the camera falls and he lands in the street, the enemy comes after him; side 'foe' = the enemy is thrown out and he jumps out after him
  const label = SC_NAME[who] + (side === 'me' ? ' OUT OF A WINDOW' : ' AFTER THE ENEMY OUT OF A WINDOW'); SC.say = label; twPick = 1; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
  try { startPractice(who, 'cat'); } catch (e) { scErr(e, label + ' START'); return true; }
  if (state !== 'play' || !twOn()) { scNote('fail', 'THE SKYSCRAPER DID NOT START: ' + label, 'STATE ' + state); show('title'); return true; }
  if (!(await scIntro())) { show('title'); return false; }
  const T = vs.tw, F = twFloorData(T.fMe), s = side === 'me' ? 1 : 0; F.outer[s].broken = true;
  if (side === 'me') wx = s ? F.W + 12 : -12; else { dummy.x = s ? F.W + 12 : -12; T.dx = wx; }
  scT(await scUntil(() => !twOn() && !rof, 330), label + ': THE FALL DID NOT END IN THE STREET', 'FLOOR ' + T.fMe + ', SLIDE ' + !!T.slide + ', AWAY ' + T.away);
  if (twOn()) { show('title'); return true; }
  scT(vs.map === 'street' && Math.abs(wx - ctLand(s)) < 6, label + ': HE LANDED IN THE WRONG PLACE', 'WX ' + Math.round(wx) + ', WANTED ' + ctLand(s));
  scT((await scUntil(() => !T.away && dummy.ko < 0, 220)) && Number.isFinite(dummy.x) && Math.abs(dummy.x - wx) < 600, label + ': THE ENEMY IS NOT IN THE STREET WITH HIM', 'AWAY ' + T.away + ', VIA ' + T.via + ', FOE FLOOR ' + T.fFoe);
  scCheck(); show('title'); return true;
}
async function scCity() {
  SC.sec = 'CITY'; scCov('CITY', 0, 6); SC.plan = 6 * 330; SC.done = 0; const keep = twPick;
  try {
    for (const who of ['gojo', 'cu5']) {
      if (!(await scCityDoors(who))) return; scCov('CITY', 1, 0);
      if (!(await scCityWindow(who, 'me'))) return; scCov('CITY', 1, 0);
      if (!(await scCityWindow(who, 'foe'))) return; scCov('CITY', 1, 0);
    }
  } finally { twPick = keep; scKey('ArrowLeft', false); scKey('ArrowRight', false); }
}

// ---------------------------------------------------------------- THE ROOF (v1.220, tools/roof.js): the stairs up from the top floor, the jump over the wall at the end of the roof, 50 floors in about 10 s with the enemy next to him, a slab that is caught, the climb, the glass that must be broken, the way back in; and a throw that knocks him off: the fall ends in the street with a crater and a health that is never gone
async function scRoof() {
  SC.sec = 'ROOF'; scCov('ROOF', 0, 4); SC.plan = 4 * 500; SC.done = 0; const keep = twPick, rnd0 = Math.random; twPick = 1;
  try {
    for (const mode of ['FALL', 'CLING', 'AMBUSH', 'WINDOW']) {
      const label = 'THE ROOF, ' + mode; SC.say = label; Object.assign(TR, { beh: 0, ehp: 0, php: 1, pce: 0 }); Math.random = () => mode === 'FALL' || mode === 'WINDOW' ? 0.1 : 0.99;
      try { startPractice('gojo', 'cat'); } catch (e) { scErr(e, label + ' START'); continue; }
      if (state !== 'play' || !twOn()) { scNote('fail', 'THE SKYSCRAPER DID NOT START: ' + label, 'STATE ' + state); show('title'); continue; }
      if (!(await scIntro())) { show('title'); return; }
      if (mode === 'WINDOW') {      // (v1.221 out of a window = the same long fall: the left glass of floor 50 breaks and he is outside; the enemy jumps after him; the crater at the left landing place)
        const F = twFloorData(vs.tw.fMe), hw0 = vs.hp; F.outer[0].broken = true; wx = -12; dummy.x = F.W - 60; await scUntil(() => !!rof, 30);
        scT(!!rof && rof.ph === 'fall' && rof.side === 0 && !vs.tw.slide, label + ': OUT OF A WINDOW DID NOT BEGIN THE LONG FALL', 'ROOF ' + (rof ? rof.ph + ' ' + rof.side : 'NONE') + ', SLIDE ' + !!vs.tw.slide);
        if (!rof || rof.ph !== 'fall') { show('title'); continue; }
        await scFrames(16); scT(!!rof && rof.fs === 'with' && Math.abs(dummy.x - wx) < 120, label + ': THE ENEMY DID NOT JUMP AFTER HIM OUT OF THE WINDOW', 'FS ' + (rof ? rof.fs : 'NONE'));
        let ft = 0; await scUntil(() => { if (rof) ft = rof.ft; return !rof; }, 300); scT(ft > 9.2 && ft < 10.4, label + ': THE FALL FROM FLOOR 50 DID NOT TAKE ABOUT 10 SECONDS', ft.toFixed(2) + ' S');
        scT(vs.map === 'street' && !!vs.crater && Math.abs(wx - ctLand(0)) < 6 && hw0 - vs.hp === Math.round(PHP * 0.3), label + ': THE WINDOW FALL DID NOT END AT THE LEFT LANDING PLACE WITH A CRATER AND 30%', 'MAP ' + vs.map + ', WX ' + Math.round(wx) + ', HP ' + hw0 + ' -> ' + vs.hp);
        scCheck(); scCov('ROOF', 1, 0); show('title'); continue;
      }
      const T = vs.tw, st = twFloorData(TW_N).doors.find(q => q.k === 'stairs'); wx = st.x; dummy.x = wx + 90; T.px = wx; T.dx = dummy.x; twTravel(1, st, pnow());
      scT(!!rof && rof.ph === 'roof' && !twOn(), label + ': THE STAIRS UP FROM THE TOP FLOOR DID NOT LEAD TO THE ROOF', 'ROOF ' + (rof ? rof.ph : 'NONE'));
      if (!rof) { show('title'); continue; }
      await scFrames(26); wx = ROF.RW - 8; wxv = 0; jumpReq = true; await scFrames(3); const hp0 = vs.hp;
      scT(!!rof && rof.ph === 'fall', label + ': A JUMP AT THE END OF THE ROOF DID NOT BEGIN THE FALL', 'ROOF ' + (rof ? rof.ph : 'NONE'));
      if (!rof || rof.ph !== 'fall') { show('title'); continue; }
      if (mode === 'FALL') {
        await scFrames(16); scT(!!rof && rof.fs === 'with' && Math.abs(dummy.x - wx) < 120, label + ': THE ENEMY DID NOT JUMP AFTER HIM AND LAND NEXT TO HIM WITHIN 2 SECONDS', 'FS ' + (rof ? rof.fs : 'NONE'));
        scT(rofWind() > 0, label + ': THE WIND DID NOT BLOW UP PAST HIM WHILE HE FELL', 'WIND ' + rofWind().toFixed(2));
        const hf0 = dummy.hp; let ft = 0, lk = 0; await scUntil(() => { if (rof) ft = rof.ft; if (rofCap) lk++; return !rof; }, 260);
        scT(lk === 0, label + ': A FIGHTER WAS LEFT HALF DRAWN (CAPTURED FOR HIS POSE) AFTER A FRAME OF THE FALL', 'FRAMES ' + lk);
        scT(ft > 9.3 && ft < 10.7, label + ': THE FALL DID NOT TAKE ABOUT 10 SECONDS', ft.toFixed(2) + ' S');
        scT(vs.map === 'street' && !!vs.crater && !rof, label + ': THE FALL DID NOT END IN THE STREET WITH A CRATER', 'MAP ' + vs.map);
        scT(vs.hp >= 1 && Math.abs(hp0 - vs.hp - Math.round(PHP * 0.3)) <= 1 && dummy.hp >= 1 && dummy.hp < hf0, label + ': THE LANDING DID NOT TAKE 30% OF THE HEALTH OF BOTH, OR KNOCKED ONE OUT', 'ME ' + hp0 + ' -> ' + vs.hp + ', HE ' + hf0 + ' -> ' + dummy.hp);
        await scFrames(6); scT(!vs.tw.away && Math.abs(dummy.x - wx) < 120, label + ': THE ENEMY IS NOT IN THE STREET NEXT TO HIM', 'AWAY ' + vs.tw.away + ', DX ' + Math.round(dummy.x - wx));
      } else {
        await scUntil(() => !rof || rof.s < 40, 200); wx = ROF.RW + 20; jumpReq = true; await scFrames(3);
        scT(!!rof && rof.ph === 'cling' && rof.slab >= 3, label + ': A JUMP AT THE BUILDING DID NOT CATCH A SLAB', 'ROOF ' + (rof ? rof.ph : 'NONE'));
        if (!rof || rof.ph !== 'cling') { show('title'); continue; }
        const slab = rof.slab; await scFrames(24); scT(rof.ph === 'cling' && Math.abs(rof.s - (rof.L - ROF_HL)) < 0.02 && rof.v === 0, label + ': HE DOES NOT HANG STILL UNDER THE SLAB', 'S ' + rof.s.toFixed(2) + ', L ' + rof.L);
        scKey('ArrowRight', true); await scFrames(6); scKey('ArrowRight', false); scT(rof.ph === 'cling' && wvx === 0, label + ': HE CAN WALK WHILE HE HANGS', 'WVX ' + wvx);
        if (mode === 'CLING') {
          jumpReq = true; await scFrames(14); scT(rof.ph === 'balcony' && Math.abs(rof.s - rof.L) < 0.02, label + ': A SECOND JUMP DID NOT CLIMB ONTO THE BALCONY', 'PH ' + rof.ph);
          scKey('ArrowLeft', true); await scFrames(10); scKey('ArrowLeft', false); scT(rof.ph === 'balcony', label + ': AN UNBROKEN WINDOW LET HIM IN', 'PH ' + rof.ph);
          for (let i = 0; i < 14 && !twFloorData(slab).outer[1].broken; i++) { atkReq = true; await scFrames(8); }
          scT(twFloorData(slab).outer[1].broken, label + ': BLOWS DID NOT BREAK THE GLASS', 'HP ' + twFloorData(slab).outer[1].hp);
          scKey('ArrowLeft', true); await scUntil(() => !rof, 80); scKey('ArrowLeft', false);
          scT(!rof && twOn() && vs.tw.fMe === slab, label + ': WALKING INTO THE OPENING DID NOT PUT HIM ON THAT FLOOR', 'FLOOR ' + vs.tw.fMe + ', WANTED ' + slab);
        } else {
          Math.random = () => 0.5; rof.inAt = pnow() + 50; await scUntil(() => !rof || rof.ph === 'fall', 140);
          scT(!!rof && rof.ph === 'fall' && twFloorData(slab).outer[1].broken && vs.hp < hp0, label + ': THE THROW DID NOT KNOCK HIM OFF AND BREAK THE GLASS', 'PH ' + (rof ? rof.ph : 'NONE') + ', HP ' + hp0 + ' -> ' + vs.hp);
          vs.hp = 10; await scUntil(() => !rof, 300);
          scT(!rof && vs.ph === 'fight' && vs.hp >= 1 && vs.map === 'street' && !!vs.crater, label + ': A FALL THAT BEGAN ON A BALCONY DID NOT END IN THE STREET WITH A CRATER AND HIM STILL ALIVE', 'PH ' + vs.ph + ', HP ' + vs.hp + ', MAP ' + vs.map);
        }
      }
      scCheck(); scCov('ROOF', 1, 0); show('title');
    }
  } finally { Math.random = rnd0; twPick = keep; scKey('ArrowLeft', false); scKey('ArrowRight', false); rof = null; }
}

async function scM1() {      // v1.231 M1 COOLDOWN: every fighter presses ATTACK all the time for 5 seconds: strings of 4 blows with a second of no blow after each, the button dimmed in it, and the dash still works while M1 is dead
  SC.sec = 'M1 COOLDOWN'; const WHO = ['gojo', 'yuji', 'verity', 'cat', 'freddy', 'cu3', 'cu4', 'cu5']; scCov('M1 COOLDOWN', 0, WHO.length); SC.plan = WHO.length * 300; SC.done = 0; const keep = twPick; twPick = 0;
  try {
    for (const who of WHO) {
      const label = SC_NAME[who] + ' M1 COOLDOWN'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
      try { startPractice(who, 'gojo'); } catch (e) { scErr(e, label + ' START'); continue; }
      if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); continue; }
      if (!(await scIntro())) { show('title'); return; }
      dummy.x = wx + 40; TR.xHold = dummy.x; const st = [], en = [], pr = []; let last = -2, dim = 0;
      const ran = await scFrames(300, i => { if (i % 5 === 0) atkReq = true; const sa = atkAt >= 0 ? atkAt : cuAtkAt; if (sa !== last) { if (sa >= 0) { st.push(pnow()); pr.push(m1c.p.pend ? 1 : 0); } else en.push(pnow()); last = sa; } if ($('atk').classList.contains('cd')) dim++; });      // (pr: the blow began with a press of ATTACK waiting for it; the second part of a blow that starts again by itself does not count as a blow of the string)
      if (!ran) { show('title'); return; }
      const holes = [], runs = []; let cnt = 0; for (let i = 0; i < st.length; i++) { if (i > 0) { const e = en.filter(x => x >= st[i - 1] && x <= st[i]).pop(), g = e === undefined ? 0 : st[i] - e; if (g >= 900) { holes.push(g); runs.push(cnt); cnt = 0; } } cnt += pr[i]; } runs.push(cnt);
      scT(st.length >= 5 && holes.length >= 1, label + ': IT DID NOT SWING IN STRINGS (FIVE BLOWS AND A PAUSE WERE EXPECTED)', 'BLOWS ' + st.length + ', PAUSES ' + holes.length);
      scT(runs.slice(0, -1).every(n => n === 4), label + ': A STRING WAS NOT 4 BLOWS LONG', 'STRINGS ' + runs.join(','));
      scT(holes.every(g => g >= 950 && g < 1600), label + ': THE PAUSE AFTER A STRING WAS NOT ABOUT ONE SECOND', 'PAUSES ' + holes.map(g => Math.round(g)).join(','));
      scT(dim >= 40, label + ': THE ATTACK BUTTON WAS NOT DIMMED WHILE M1 WAS DEAD', 'DIMMED FRAMES ' + dim);
      scCheck(); show('title'); scCov('M1 COOLDOWN', 1, 0);
    }
  } finally { twPick = keep; }
}
async function scMv() {      // v1.232 MOVE COOLDOWNS: a BLUE move and the dash of five fighters: it starts and is dead for its time (the press is dropped, the button is dimmed), and it works again when the time is over
  SC.sec = 'MOVE COOLDOWNS'; const CS = [['gojo', 'blue', 'dash'], ['yuji', 'y_div', 'dash'], ['verity', 'v_bite', 'v_tele'], ['cat', 'k_toon', 'dash'], ['cu3', 's_air', 'dash']]; scCov('MOVE COOLDOWNS', 0, CS.length); SC.plan = CS.length * 700; SC.done = 0; const keep = twPick; twPick = 0; window.__suAll = true;
  try {
    for (const [who, key, dkey] of CS) {
      const label = SC_NAME[who] + ' MOVE COOLDOWNS'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 1, php: 0, pce: 0 });
      try { startPractice(who, 'gojo'); } catch (e) { scErr(e, label + ' START'); continue; }
      if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); continue; }
      if (!(await scIntro())) { show('title'); return; }
      dummy.x = wx + 60; TR.xHold = dummy.x; const cd = MV_CD[key], dcd = MV_CD[dkey]; let dimmed = false;
      const stepTo = t => scUntil(() => pnow() >= t, 600);      // (the scan's frames are 50 ms)
      const press = async (flag, k) => { const r0 = mvc.p[k] || 0; if (!(await scFrames(3, i => { if (i === 0) { if (flag === 'lp') lpReq = true; else dashReq = true; } if ($('lap').classList.contains('mv')) dimmed = true; }))) return null; return [r0, mvc.p[k] || 0]; };
      const t0 = pnow(); let a = await press('lp', key); if (!a) { show('title'); return; }
      scT(a[1] > a[0] && a[1] - pnow() > cd - 700, label + ': THE MOVE DID NOT START OR WAS NOT DEAD FOR ITS TIME', 'KEY ' + key + ', READY IN ' + Math.round(a[1] - pnow()) + ' OF ' + cd);
      const ready1 = a[1]; await stepTo(t0 + Math.min(cd * 0.5, 1400)); a = await press('lp', key); if (!a) { show('title'); return; }
      scT(a[1] === ready1, label + ': A PRESS WHILE THE MOVE WAS DEAD STARTED IT AGAIN', 'KEY ' + key);
      scT(dimmed, label + ': THE BLUE BUTTON WAS NOT DIMMED WHILE ITS MOVE WAS DEAD', 'KEY ' + key);
      await stepTo(ready1 + 200); a = await press('lp', key); if (!a) { show('title'); return; }
      scT(a[1] > ready1, label + ': THE MOVE DID NOT WORK AGAIN WHEN ITS TIME WAS OVER', 'KEY ' + key);
      await stepTo(pnow() + 2500); const t1 = pnow(); a = await press('dash', dkey); if (!a) { show('title'); return; }
      const d1 = a[1]; await stepTo(t1 + dcd * 0.5); a = await press('dash', dkey); if (!a) { show('title'); return; }
      scT(d1 > 0 && a[1] === d1, label + ': THE DASH STARTED AGAIN WHILE IT WAS DEAD', 'KEY ' + dkey);
      scCheck(); show('title'); scCov('MOVE COOLDOWNS', 1, 0);
    }
  } finally { twPick = keep; window.__suAll = false; }
}
async function scHe() {      // v1.233 HEIAN SUKUNA'S M1 CHAIN: ATTACK is the only button on; three presses (one during each blow: the press is kept) play the GUT PUNCH, the GRAB and the KICK in order for 8 + 3 + 12 damage; the grab pulls the enemy in and holds him, the kick sends him about 60 px (6 m) back, and after the kick M1 is dead for a second (the string is three blows long)
  SC.sec = 'HEIAN CHAIN'; scCov('HEIAN CHAIN', 0, 1); SC.plan = 110; SC.done = 0; const keep = twPick; twPick = 0;
  try {
    const label = 'HEIAN SUKUNA CHAIN'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
    try { startPractice('cu6', 'gojo'); } catch (e) { scErr(e, label + ' START'); return; }
    if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return; }
    if (!(await scIntro())) { show('title'); return; }
    const d = dummy; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 36; d.vx = 0; TR.xHold = d.x;
    scT(['atk', 'dash', 'blk', 'lap', 'ce'].every(i => getComputedStyle($(i)).visibility === 'visible') && ['dom', 'fat', 'sns'].every(i => getComputedStyle($(i)).visibility === 'hidden'), label + ': ONLY ATTACK, DASH, BLOCK, BLUE AND MODE SHOULD BE ON', '');
    const hp0 = d.hp, seq = []; let lastAt = -1, x0 = 0, heldGap = null, dead = null, dim = null;
    const ran = await scFrames(70, i => {      // (presses at 0, 0.25 s and 0.65 s)
      if (i === 0 || i === 5 || i === 13) atkReq = true;
      if (cuAtkAt >= 0 && cuAtkAt !== lastAt) { seq.push(cuAtkK); lastAt = cuAtkAt; if (cuAtkK === 2) x0 = d.x; }
      if (cuAtkK === 1 && d.heHeld > pnow() && heldGap === null) heldGap = Math.round(d.x - wx);      // (the grab has landed: he is held)
      if (seq.length === 3 && cuAtkAt < 0 && dead === null) { dead = !!(m1c.p.until > pnow() || m1c.p.cap); dim = $('atk').classList.contains('cd'); }
    });
    if (!ran) { show('title'); return; }
    scT(JSON.stringify(seq) === '[0,1,2]', label + ': THE THREE PRESSES DID NOT PLAY GUT PUNCH, GRAB, KICK IN ORDER', 'BLOWS ' + seq.join(','));
    scT(hp0 - d.hp === 23, label + ': THE CHAIN DID NOT DEAL 8 + 3 + 12', 'DAMAGE ' + (hp0 - d.hp));
    scT(heldGap !== null && Math.abs(heldGap - HE_HOLD.gap) <= 6, label + ': THE GRAB DID NOT PULL THE ENEMY IN AND HOLD HIM', 'GAP ' + heldGap);
    const fly = Math.round(d.x - x0); scT(fly >= 50 && fly <= 70, label + ': THE KICK DID NOT SEND THE ENEMY ABOUT 60 PX BACK', 'FLEW ' + fly);
    scT(dead === true && dim === true, label + ': M1 WAS NOT DEAD (BUTTON DIMMED) WHEN THE KICK WAS OVER', 'DEAD ' + dead + ', DIMMED ' + dim);
    scCheck(); show('title'); scCov('HEIAN CHAIN', 1, 0);
  } finally { twPick = keep; }
}
async function scHeB() {      // v1.234 HEIAN SUKUNA'S DASH, BLOCK AND CATCH: the dash carries him 70 px (7 m) forward and back; the block raises his guard; with the guard up a melee blow is CAUGHT (no damage to anyone, v1.235: the game's clock stands still while one of his four straight arms swings out to the attacker's limb, closes on it and lifts him, then the attacker is thrown 40 px (4 m) back), a blow that is not melee is blocked as usual and caught never, without the guard a melee blow hurts him, and v1.235 a blow that breaks a guard or lands too low or too high for his arms hurts him through the guard
  SC.sec = 'HEIAN BLOCK'; scCov('HEIAN BLOCK', 0, 1); SC.plan = 230; SC.done = 0; const keep = twPick; twPick = 0;
  try {
    const label = 'HEIAN SUKUNA BLOCK'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 1, pce: 0 });
    try { startPractice('cu6', 'gojo'); } catch (e) { scErr(e, label + ' START'); return; }
    if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return; }
    if (!(await scIntro())) { show('title'); return; }
    const d = dummy, stand = () => { d.ko = -1; d.hp = d.max = 1000; d.x = wx + 36; d.vx = 0; d.pull = null; d.air = null; d.airH = 0; TR.xHold = d.x; d.heHeld = 0; };
    d.ko = -1; d.hp = d.max = 1000; d.x = wx + 400; TR.xHold = d.x;
    let w0 = wx; if (!(await scFrames(14, i => { if (i === 0) { keyR = true; dashReq = true; } if (i === 1) keyR = false; }))) { show('title'); return; }      // (v1.240 his dash takes 0.6 s: 14 frames to see all of it)
    const fw = wx - w0; scT(Math.abs(fw - 70) <= 10, label + ': THE DASH FORWARD DID NOT CARRY HIM ABOUT 70 PX', 'MOVED ' + Math.round(fw));
    await scUntil(() => !cuDash && pnow() >= (mvc.p.dash || 0) && pnow() > cuDashReady, 60); w0 = wx; if (!(await scFrames(14, i => { if (i === 0) dashReq = true; }))) { show('title'); return; }
    const bk = wx - w0; scT(Math.abs(bk + 70) <= 10, label + ': THE DASH BACK DID NOT CARRY HIM ABOUT 70 PX BACK', 'MOVED ' + Math.round(bk));
    stand(); let up = false; if (!(await scFrames(8, () => { blockHeld = true; if (guardUp(pnow())) up = true; }))) { show('title'); return; }
    scT(up, label + ': HOLDING BLOCK DID NOT RAISE THE GUARD', '');
    const n0 = heCatchN, t0 = heThrowN, hp0 = vs.hp, ehp0 = d.hp; stand(); meleeHit(0, pnow()); let off = null, still = false, arm = -1, lift = 0; arm = heCt ? heCt.a : -1;
    if (!(await scFrames(14, () => { blockHeld = true; if (heCt && !heCt.rel) { if (stopMs > 0) still = true; if (heCt.cl && off === null) off = Math.abs(d.x - (heCt.hx + HE_CT.tg + heCt.ext)); lift = Math.max(lift, d.airH || 0); } }))) { show('title'); return; }
    scT(heCatchN === n0 + 1 && cuAtkK === 3, label + ': A MELEE BLOW WITH THE GUARD UP WAS NOT CAUGHT', 'CATCHES ' + (heCatchN - n0));
    scT(vs.hp === hp0 && d.hp === ehp0, label + ': THE CATCH HURT SOMEBODY', 'HIM ' + (hp0 - vs.hp) + ', THE ATTACKER ' + (ehp0 - d.hp));
    scT(still, label + ': THE CATCH DID NOT HOLD THE GAME\'S CLOCK WHILE THE ARM SWUNG OUT', '');
    scT(arm >= 0 && arm <= 3, label + ': NO ARM TOOK THE BLOW', 'ARM ' + arm);
    scT(off !== null && off < 1.5, label + ': THE ATTACKER\'S LIMB WAS NOT IN THE HAND THAT CLOSED ON IT', 'OFF BY ' + off);
    scT(lift >= 6, label + ': THE HAND DID NOT LIFT THE ATTACKER', 'LIFT ' + lift);
    if (!(await scFrames(30, () => { blockHeld = true; }))) { show('title'); return; }
    const thrown = Math.round(d.x - heThrowX);
    scT(heThrowN === t0 + 1, label + ': THE ATTACKER WAS NOT LET GO AND THROWN', 'THROWS ' + (heThrowN - t0));
    scT(thrown >= 34 && thrown <= 46, label + ': THE THROW DID NOT CARRY THE ATTACKER ABOUT 40 PX BACK', 'THROWN ' + thrown);
    scT(blkAt >= 0 && guardUp(pnow()), label + ': THE GUARD WAS NOT UP AGAIN AT ONCE AFTER THE CATCH', 'BLKAT ' + blkAt);
    stand(); const g1 = heGrip(0, { 20: 20, 21: 20, 22: 20 }), g2 = heGrip(0, { 0: 20, 1: 20, 2: 20 }), g3 = heGrip(0, { 52: 20, 53: 20 }), g4 = heGrip(0, { '-30': 20, '-29': 20 });      // (a blow at the height of a chest: a lower arm (1 or 3); at the head (60 px up): an upper arm (0 or 2); at the feet and far above his reach: no arm)
    scT(g1 && (g1.a === 1 || g1.a === 3), label + ': A CHEST-HIGH BLOW WAS NOT TAKEN BY A LOWER ARM', JSON.stringify(g1 && g1.a));
    scT(g2 && (g2.a === 0 || g2.a === 2), label + ': A HEAD-HIGH BLOW WAS NOT TAKEN BY AN UPPER ARM', JSON.stringify(g2 && g2.a));
    scT(!g3 && !g4, label + ': A BLOW AT HIS FEET OR FAR ABOVE HIS HEAD WAS CAUGHT', JSON.stringify([g3 && g3.a, g4 && g4.a]));
    await scUntil(() => cuAtkAt < 0, 40); stand(); const n1 = heCatchN, h1 = vs.hp; gojoHit(0, pnow()); if (!(await scFrames(3, () => { blockHeld = true; }))) { show('title'); return; }
    scT(heCatchN === n1 && vs.hp === h1, label + ': A BLOW THAT IS NOT MELEE WAS CAUGHT OR HURT HIM THROUGH THE GUARD', 'CATCHES ' + (heCatchN - n1) + ', DAMAGE ' + (h1 - vs.hp));
    const rest = async () => { blockHeld = true; if (!(await scUntil(() => hurtAt < 0 && cuAtkAt < 0 && pnow() - hurtEnd > 300, 80))) return false; stand(); return await scFrames(8, () => { blockHeld = true; }); };      // (his guard is up, he is not reeling and nothing is playing)
    if (!(await rest())) { show('title'); return; }
    { const n3 = heCatchN, h3 = vs.hp, tp = HB_TIP.gojo[0]; HB_TIP.gojo[0] = { 48: 20, 49: 20, 50: 20 }; try { meleeHit(0, pnow()); } finally { HB_TIP.gojo[0] = tp; } if (!(await scFrames(3, () => { blockHeld = true; }))) { show('title'); return; }      // (a blow that lands at his feet: the guard is no guard against it)
      scT(heCatchN === n3 && vs.hp < h3, label + ': A LOW BLOW SHOULD HURT HIM THROUGH THE GUARD AND NOT BE CAUGHT', 'CATCHES ' + (heCatchN - n3) + ', DAMAGE ' + (h3 - vs.hp)); }
    if (!(await rest())) { show('title'); return; }
    { const n4 = heCatchN, h4 = vs.hp; meleeHit(42, pnow()); if (!(await scFrames(3, () => { blockHeld = true; }))) { show('title'); return; }      // (CONCENTRATED FIST breaks a guard: it is not caught)
      scT(heCatchN === n4 && vs.hp < h4, label + ': A GUARD-BREAKING BLOW SHOULD HURT HIM AND NOT BE CAUGHT', 'CATCHES ' + (heCatchN - n4) + ', DAMAGE ' + (h4 - vs.hp)); }
    blockHeld = false; if (!(await scUntil(() => hurtAt < 0 && pnow() - hurtEnd > 300, 80))) { show('title'); return; }
    if (!(await scFrames(6, () => { blockHeld = false; }))) { show('title'); return; }
    stand(); const n2 = heCatchN, h2 = vs.hp; meleeHit(0, pnow()); if (!(await scFrames(3))) { show('title'); return; }
    scT(heCatchN === n2 && vs.hp < h2, label + ': WITHOUT THE GUARD A MELEE BLOW SHOULD HURT HIM AND NOT BE CAUGHT', 'CATCHES ' + (heCatchN - n2) + ', DAMAGE ' + (h2 - vs.hp));
    blockHeld = false; scCheck(); show('title'); scCov('HEIAN BLOCK', 1, 0);
  } finally { twPick = keep; blockHeld = false; }
}
async function scHeSp() {      // v1.277 HEIAN SUKUNA'S AIR SPIN: BLUE in the air of his jump (DISMANTLE off) with the enemy in reach: he drops, grabs him (1), rises with him, turns round once with him in his hands (his picture is squeezed and turned round, the enemy goes round him) and throws him away (9); DASH while he holds him makes it a kick (12) instead; with nobody in reach or DISMANTLE on nothing starts and nothing is spent
  SC.sec = 'HEIAN SPIN'; scCov('HEIAN SPIN', 0, 1); SC.plan = 200; SC.done = 0; const keep = twPick; twPick = 0;
  try {
    const label = 'HEIAN SUKUNA AIR SPIN'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
    try { startPractice('cu6', 'gojo'); } catch (e) { scErr(e, label + ' START'); return; }
    if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return; }
    if (!(await scIntro())) { show('title'); return; }
    const d = dummy, reset = x => { d.ko = -1; d.hp = d.max = 1000; d.x = wx + x; d.vx = 0; d.pull = null; d.air = null; d.airH = 0; d.heHeld = 0; TR.xHold = d.x; mvc.p = {}; };
    const land = async () => scUntil(() => cuJumpAt < 0 && cuAtkAt < 0 && !heSp && !cuDash, 80);
    const run = async (x, mode, dis) => {      // (jump, BLUE in the flight; mode 'kick' presses DASH in the turn; dis: DISMANTLE is on)
      reset(x); heDis = !!dis; const o = { hp0: d.hp, ph: [], sxMax: -9, sxMin: 9, dxMin: 999, dxMax: -999, ahMax: 0, hMax: 0, ks: [], label: '', rel: false }; let blued = false;
      const ran = await scFrames(60, i => {
        if (i === 0) jumpReq = true;
        if (i === 8 && !blued) { blued = true; o.label = $('lapl').innerHTML; lpReq = true; }
        if (heSp) { if (o.ph[o.ph.length - 1] !== heSp.ph) o.ph.push(heSp.ph); o.hMax = Math.max(o.hMax, heSp.h); if (heSp.ph === 'spin') { o.sxMax = Math.max(o.sxMax, heSpSx); o.sxMin = Math.min(o.sxMin, heSpSx); o.dxMin = Math.min(o.dxMin, d.x - wx); o.dxMax = Math.max(o.dxMax, d.x - wx); if (mode === 'kick') dashReq = true; } o.ahMax = Math.max(o.ahMax, d.airH || 0); }
        if (cuAtkK >= 17 && cuAtkAt >= 0 && o.ks[o.ks.length - 1] !== cuAtkK) o.ks.push(cuAtkK);
      }); if (!ran) return null;
      if (!(await land())) return null; o.hp = o.hp0 - d.hp; o.fly = Math.round(d.x - wx); o.lift = Math.round(gojoLift || 0); return o;
    };
    const A = await run(36, 'throw'); if (!A) { show('title'); return; }
    scT(A.label === 'HEIAN<br>SPIN', label + ': THE BLUE BUTTON DID NOT SAY HEIAN SPIN IN THE AIR', 'LABEL ' + A.label);
    scT(A.ph.join() === 'carry,spin,swing', label + ': THE MOVE DID NOT GO CARRY, SPIN, SWING', 'PHASES ' + A.ph.join());
    scT(A.hp === 10, label + ': THE GRAB AND THE THROW DID NOT DEAL 1 + 9', 'DAMAGE ' + A.hp);
    scT(A.hMax >= HE_SP.hov - 1 && A.ahMax >= HE_SP.hov - 3, label + ': HE DID NOT RISE WITH THE ENEMY IN HIS HANDS', 'HE ' + A.hMax + ', THE ENEMY ' + Math.round(A.ahMax));
    scT(A.sxMax >= 0.95 && A.sxMin <= -0.8, label + ': HIS PICTURE DID NOT TURN ROUND ONCE', 'WIDTH ' + A.sxMin.toFixed(2) + ' TO ' + A.sxMax.toFixed(2));
    scT(A.dxMin <= -HE_SP.gap + 3 && A.dxMax >= HE_SP.gap - 3, label + ': THE ENEMY DID NOT GO ROUND HIM', 'FROM ' + Math.round(A.dxMin) + ' TO ' + Math.round(A.dxMax));
    scT(A.fly >= 50 && !heSp && cuJumpAt < 0, label + ': THE THROW DID NOT SEND THE ENEMY AWAY OR HE DID NOT LAND', 'FLEW ' + A.fly);
    const B = await run(36, 'kick'); if (!B) { show('title'); return; }
    scT(B.ks.join() === '17,18' && B.ph.indexOf('kick') >= 0, label + ': DASH IN THE TURN DID NOT BECOME THE KICK', 'BLOWS ' + B.ks.join() + ', PHASES ' + B.ph.join());
    scT(B.hp === 13, label + ': THE GRAB AND THE KICK DID NOT DEAL 1 + 12', 'DAMAGE ' + B.hp);
    scT(B.fly >= 50 && !heSp, label + ': THE KICK DID NOT SEND THE ENEMY BACK', 'FLEW ' + B.fly);
    const C = await run(300, 'throw'); if (!C) { show('title'); return; }
    scT(C.ph.length === 0 && C.hp === 0 && !(mvc.p.h_spin > 0), label + ': WITH NOBODY IN REACH SOMETHING STARTED OR SOMETHING WAS SPENT', 'PHASES ' + C.ph.join() + ', COOLDOWN ' + mvc.p.h_spin);
    const D = await run(36, 'throw', true); heDis = false; if (!D) { show('title'); return; }
    scT(D.ph.length === 0 && D.hp === 0, label + ': DISMANTLE ON STILL STARTED THE AIR SPIN', 'PHASES ' + D.ph.join());
    scCheck(); show('title'); scCov('HEIAN SPIN', 1, 0);
  } finally { twPick = keep; heDis = false; }
}
async function scAi() {      // v1.278 THE RANDOM ENEMY (7th grade, tools/enemy_ai.js): he starts TACTICAL, goes round DEFENSIVE, AGGRESSIVE, TACTICAL, PATIENT while he cannot read you, answers an aggressive player with DEFENSIVE or PATIENT and a passive one with AGGRESSIVE, HUNTER only under 25% of YOUR health, GAMBLER only under 25% of HIS; against Sukuna HUNTER uses the air cut and the arrow (never the shrine) and GAMBLER opens the shrine; the six older grades have none of it
  SC.sec = 'RANDOM ENEMY'; scCov('RANDOM ENEMY', 0, 1); SC.plan = 2100; SC.done = 0; const keep = twPick, ihp0 = SET.ihp; twPick = 0;
  try {
    const label = 'RANDOM ENEMY'; SC.say = label; SET.gore = 0; SET.ihp = 1;
    scT(GRADES.length === 7 && GRADES[6].name === 'RANDOM' && GRADES[6].hp > GRADES[5].hp && GRADES[6].dmg > GRADES[5].dmg, label + ': THE 7TH GRADE IS NOT THERE OR NOT THE HARDEST', 'GRADES ' + GRADES.length);
    const sv0 = vsLoad(); scT(sv0.st.length === 7 && sv0.un <= 6, label + ': THE SAVED STARS DO NOT HAVE 7 PLACES', 'STARS ' + sv0.st.length);
    const go = (me, foe, gi) => { vsPick.me = me; vsPick.foe = foe; startMatch(gi); };
    go('gojo', 'gojo', 6); if (state !== 'play' || !vs) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); return; }
    if (!(await scIntro())) { show('title'); return; }
    const seq = [], seen = {}, note = () => { if (vs.ar && vs.ar.p) { if (seq[seq.length - 1] !== vs.ar.p) seq.push(vs.ar.p); seen[vs.ar.p] = 1; } };
    if (!(await scFrames(320, note))) { show('title'); return; }
    scT(seq.slice(0, 4).join() === 'tactical,patient,defensive,aggressive', label + ': WITHOUT A READ HE DID NOT GO ROUND TACTICAL, PATIENT, DEFENSIVE, AGGRESSIVE', 'SEQUENCE ' + seq.join());
    scT(!seen.hunter && !seen.gambler, label + ': HUNTER OR GAMBLER SWITCHED ON WITH BOTH FIGHTERS HEALTHY', 'SEEN ' + Object.keys(seen).join());
    const feed = (a, b) => { vs.ar.ag = a; vs.ar.ps = b; };
    await scUntil(() => { feed(12, 0); return vs.ar.p === 'defensive' || vs.ar.p === 'patient'; }, 150);
    scT(vs.ar.p === 'defensive' || vs.ar.p === 'patient', label + ': AN AGGRESSIVE PLAYER WAS NOT ANSWERED WITH DEFENSIVE OR PATIENT', 'HE IS ' + vs.ar.p);
    await scUntil(() => { feed(0, 12); return vs.ar.p === 'aggressive'; }, 150);
    scT(vs.ar.p === 'aggressive', label + ': A PASSIVE PLAYER WAS NOT ANSWERED WITH AGGRESSIVE', 'HE IS ' + vs.ar.p);
    scT(!!vs.ar.G && vs.ar.G.rush === 1 && vs.ar.G.aggr > 2, label + ': AGGRESSIVE DID NOT CHARGE (NUMBERS)', JSON.stringify(vs.ar.G));
    vs.hp = Math.round(PHP * 0.23); await scFrames(4, () => feed(0, 0)); scT(vs.ar.p === 'hunter', label + ': HUNTER DID NOT SWITCH ON UNDER 25% OF YOUR HEALTH', 'HE IS ' + vs.ar.p);
    vs.hp = PHP; await scFrames(4, () => feed(0, 0)); scT(vs.ar.p !== 'hunter', label + ': HUNTER STAYED ON AFTER YOU HEALED', 'HE IS ' + vs.ar.p);
    dummy.hp = Math.round(dummy.max * 0.1); await scFrames(4); scT(vs.ar.p === 'gambler' && GRADES[6].dmg > 1.7, label + ': GAMBLER DID NOT SWITCH ON UNDER 25% OF HIS HEALTH OR DID NOT HIT HARDER', 'HE IS ' + vs.ar.p + ', DAMAGE ' + GRADES[6].dmg);
    vs.hp = Math.round(PHP * 0.23); await scFrames(4); scT(vs.ar.p === 'gambler', label + ': HUNTER TOOK THE PLACE OF GAMBLER', 'HE IS ' + vs.ar.p);
    for (const [pm, foe, want, never] of [['hunter', 'cu3', ['aircut', 'arrow'], 'dom'], ['gambler', 'cu3', ['dom'], ''], ['hunter', 'cu4', ['blast', 'beam'], ''], ['gambler', 'cu5', ['uni'], '']]) {
      go('gojo', foe, 6); if (!(await scIntro())) { show('title'); return; }
      const fa = {}; dummy.born = pnow() - 20000; dummy.sp = {}; dummy.hp = dummy.max; vs.hp = PHP;
      if (pm === 'hunter') vs.hp = Math.round(PHP * 0.23); else dummy.hp = Math.round(dummy.max * 0.1);
      if (!(await scFrames(pm === 'hunter' ? 260 : 140, () => { if (dummy.fa) fa[dummy.fa.type] = 1; }))) { show('title'); return; }
      scT(vs.ar.p === pm, label + ': ' + foe.toUpperCase() + ' WAS NOT ' + pm.toUpperCase(), 'HE IS ' + vs.ar.p);
      scT(want.some(k => fa[k]), label + ': ' + pm.toUpperCase() + ' ' + foe.toUpperCase() + ' DID NOT USE ' + want.join(' OR '), 'USED ' + Object.keys(fa).join());
      if (never) scT(!fa[never], label + ': ' + pm.toUpperCase() + ' USED HIS ' + never.toUpperCase(), 'USED ' + Object.keys(fa).join());
    }
    go('gojo', 'gojo', 5); if (!(await scIntro())) { show('title'); return; }
    await scFrames(20); scT(!vs.ar, label + ': SPECIAL GRADE GOT A PERSONALITY', 'AR ' + (vs.ar ? vs.ar.p : '-'));
    { const wd0 = aiWallDist; go('gojo', 'gojo', 6); if (!(await scIntro())) { show('title'); return; }      // BULLY: a wall 20 px behind you (the street has none, so the test puts one in), he is on you, AGGRESSIVE: he pins you for at most 2.2 s, a jump ends it, 7.5 s before the next
      try {
        aiWallDist = () => 20; vs.ar.p = ''; await scFrames(3); dummy.x = wx + 24; dummy.vx = 0; vs.ar.p = 'aggressive'; vs.ar.at = pnow(); vs.ar.pinAt = 0; aiSet(vs.ar, 'aggressive', pnow());
        let on = 0, max = 0, t0 = 0; await scFrames(60, () => { dummy.x = wx + 24; if (vs.ar.pin) { if (!on) t0 = pnow(); on++; max = Math.max(max, pnow() - t0); } });
        scT(on > 0, label + ': BULLY DID NOT START WITH HIM ON YOU AND A WALL BEHIND YOU', 'FRAMES ' + on);
        scT(max <= AI_PIN + 150 && !vs.ar.pin, label + ': BULLY DID NOT END AFTER 2.2 SECONDS', 'LASTED ' + Math.round(max));
        scT(vs.ar.pinAt > pnow() - 100, label + ': NO COOLDOWN AFTER BULLY', 'NEXT ' + Math.round(vs.ar.pinAt - pnow()));
        const was = on; await scFrames(40, () => { dummy.x = wx + 24; }); scT(!vs.ar.pin, label + ': BULLY CAME BACK DURING ITS COOLDOWN', '');
        aiSet(vs.ar, 'aggressive', pnow()); vs.ar.pinAt = 0; dummy.x = wx + 24; await scFrames(3, () => { dummy.x = wx + 24; }); scT(!!vs.ar.pin, label + ': BULLY DID NOT START AFTER THE COOLDOWN', ''); await scUntil(() => { dummy.x = wx + 24; jumpReq = true; return !vs.ar.pin; }, 30);
        scT(!vs.ar.pin, label + ': A JUMP DID NOT BREAK THE PIN', ''); aiWallDist = () => Infinity; aiSet(vs.ar, 'aggressive', pnow()); vs.ar.pinAt = 0; await scFrames(10, () => { dummy.x = wx + 24; }); scT(!vs.ar.pin, label + ': BULLY STARTED WITH NO WALL', '');
      } finally { aiWallDist = wd0; }
    }
    SET.ihp = ihp0;      // (and now whole fights against RANDOM, the player at random: his own brain, a custom fighter's swings (cuAtkAt), Freddy's and the three custom enemies')
    for (const [i, [me, foe]] of [['cu4', 'cu3'], ['gojo', 'cu5'], ['yuji', 'freddy'], ['cu3', 'cu4'], ['verity', 'cat']].entries()) {
      if (!(await scSeg('RANDOM ENEMY: ' + (SC_NAME[me] || me.toUpperCase()) + ' AGAINST ' + (SC_NAME[foe] || foe.toUpperCase()), () => { SET.gore = 1; vsPick.me = me; vsPick.foe = foe; startMatch(6); }, 160, 90 + i))) { show('title'); return; }
    }
    scCheck(); show('title'); scCov('RANDOM ENEMY', 1, 0);
  } finally { twPick = keep; SET.ihp = ihp0; }
}
async function scTicks() {      // v1.201 ONE TICK EFFECT AT A TIME (a bleed, a burn, a scald): while one runs on a fighter every other one that would start is ignored, it deals the same amount at every tick until it is over and when it has faded the next blow starts it again; on the enemy and on you, with Sukuna's slashes (they used to add up), his fire arrow and the bleeding of lost limbs
  SC.sec = 'TICKS'; scCov('TICKS', 0, 2); SC.plan = 2 * 220; SC.done = 0; const keep = twPick; twPick = 0;
  try {
    for (const who of ['cu3', 'gojo']) {
      const label = SC_NAME[who] + ' TICK EFFECTS'; SC.say = label; SET.gore = 0; Object.assign(TR, { beh: 0, ehp: 0, php: 0, pce: 0 });
      try { startPractice(who, 'gojo'); } catch (e) { scErr(e, label + ' START'); continue; }
      if (state !== 'play' || !dummy) { scNote('fail', 'THE FIGHT DID NOT START: ' + label, 'STATE ' + state); show('title'); continue; }
      if (!(await scIntro())) { show('title'); return; }
      const n = pnow(), d = dummy; d.bleed = d.sburn = null; vs.bleed = vs.fburn = vs.fscald = null; d.ko = -1; d.hp = d.max = 1000; d.x = wx + 60;
      const A = { until: n + 4000, next: n + 100 }, a = dotStart('f', 'bleed', A, n), b = dotStart('f', 'bleed', { until: n + 8000, next: n + 100 }, n + 10), c = dotStart('f', 'sburn', { until: n + 8000, next: n + 500 }, n + 20);
      scT(a && !b && !c && d.bleed === A && !d.sburn, label + ': A SECOND BLEED OR A BURN STARTED ON THE ENEMY WHILE A BLEED WAS RUNNING', 'STARTED ' + a + ' ' + b + ' ' + c + ', SAME ' + (d.bleed === A) + ', BURN ' + !!d.sburn);
      const gone = !dotOnF(n + 4001), again = dotStart('f', 'sburn', { until: n + 12000, next: n + 4500 }, n + 4100);
      scT(gone && again && !!d.sburn, label + ': NOTHING STARTED ON THE ENEMY AFTER THE BLEED HAD FADED', 'GONE ' + gone + ', STARTED ' + again); d.bleed = d.sburn = null;
      const f1 = dotStart('p', 'fburn', { until: n + 8000, next: n + 500 }, n), f2 = dotStart('p', 'fburn', { until: n + 8000, next: n + 500 }, n + 5), f3 = dotStart('p', 'bleed', { until: n + 2000, next: n + 100 }, n + 6), f4 = dotStart('p', 'fscald', { until: n + 6000, next: n + 450 }, n + 7), f5 = dotStart('p', 'fscald', { until: n + 14000, next: n + 8500 }, n + 8001);
      scT(f1 && !f2 && !f3 && !f4 && f5, label + ': A SECOND TICK EFFECT STARTED ON HIM WHILE ONE WAS RUNNING, OR NONE AFTER IT HAD FADED', 'STARTED ' + [f1, f2, f3, f4, f5].join(' ')); vs.bleed = vs.fburn = vs.fscald = null;
      if (who === 'cu3') {      // the CUT STORM and what comes after it: one plain bleed, 13.3 of health in all; the later cuts add nothing; a cut after it has faded starts the longer one
        suCast = { hits: 0 }; const hp0 = d.hp; let all = true; for (let i = 0; i < 8; i++) { suCutAt(n + i * 40, i, 8); all = all && !!d.bleed; }
        const b1 = d.bleed, plain = !!b1 && b1.st === undefined && b1.dm === SU_BLEED.dm && b1.gap === SU_BLEED.gap; suBleed(d, n + 500, SU_DIS.bleed); suBleed(d, n + 600, SU_DASH.bleed); const same = d.bleed === b1;
        vpBleed(n + 4500); const lost = hp0 - d.hp, ended = !d.bleed, long = suBleed(d, n + 5000, SU_DIS.bleed); vpBleed(n + 14000);
        scT(all && plain && same, label + ': THE CUT STORM, DISMANTLE AND THE DASH SLASH DID NOT LEAVE ONE PLAIN BLEED', 'ALL ' + all + ', PLAIN ' + plain + ', SAME ' + same);
        scT(Math.abs(lost - SU_BLEED.dm * SU_BLEED.ms / SU_BLEED.gap) < 0.6 && ended, label + ': THE BLEED DID NOT TAKE THE SAME AMOUNT OF HEALTH AS ONE BLEED', 'LOST ' + lost.toFixed(2) + ', ONE BLEED ' + (SU_BLEED.dm * SU_BLEED.ms / SU_BLEED.gap).toFixed(2));
        scT(long && !d.bleed, label + ': A CUT AFTER THE BLEED HAD FADED DID NOT START ANOTHER ONE', 'STARTED ' + long); suCast = null; d.bleed = null;
        d.hp = d.max; dotStart('f', 'bleed', { until: n + 4000, next: n + 30, gap: 30, dm: 0.1, quiet: true }, n); const burned = suFlHit(n + 100, {}) && !!d.sburn; d.bleed = null; suFlHit(n + 200, {}); const s1 = d.sburn; suFlHit(n + 3000, {}); const until = s1 ? s1.until - (n + 200) : 0;
        scT(!burned && !!s1 && d.sburn === s1 && until === SU_FL.burn.ms, label + ': A FIRE ARROW BURNED HIM WHILE HE BLED, OR A SECOND ARROW STARTED THE BURN AGAIN', 'BURNED ' + burned + ', SAME ' + (d.sburn === s1) + ', UNTIL ' + until); d.sburn = null;
        const nog = window.__noGore, B = GB.p; window.__noGore = false; SET.gore = 0;
        if (gdActive('p')) {      // the bleeding of lost limbs: the same amount for one limb and for three, none while a bleed runs on him
          B.st.an = 2; B.st.af = 2; B.st.lf = 2; B.last = vs.hp = PHP; B.bleedAt = n - 1; goreTick(n, 16); const three = PHP - vs.hp;
          B.st.af = 0; B.st.lf = 0; vs.hp = B.last = PHP; B.bleedAt = n + 100; goreTick(n + 101, 16); const one = PHP - vs.hp;
          vs.hp = B.last = PHP; B.bleedAt = n + 700; vs.bleed = { until: n + 5000, next: n + 5000 }; goreTick(n + 701, 16); const during = PHP - vs.hp; vs.bleed = null;
          scT(three > 0 && Math.abs(three - one) < 1e-9 && during === 0, label + ': THE BLEEDING OF LOST LIMBS ADDS UP WITH THE NUMBER OF LIMBS, OR WENT ON WHILE A BLEED RAN', 'THREE ' + three.toFixed(2) + ', ONE ' + one.toFixed(2) + ', DURING ' + during.toFixed(2));
        } else scNote('warn', label + ': THE BLEEDING OF LOST LIMBS WAS NOT TESTED', 'GORE IS NOT ACTIVE FOR HIM');
        Object.assign(GB.p, goreBody()); window.__noGore = nog; vs.hp = PHP;
      }
      scCheck(); show('title'); scCov('TICKS', 1, 0);
    }
  } finally { twPick = keep; }
}

const SC_SEC = [['DATA', 3, async () => { SC.sec = 'DATA'; scData(); await scFrames(1); }], ['MENUS', 15, scMenus], ['FIGHTERS', 30, scFighters], ['MOVES', 40, scMoves], ['ADMIN', 16, scAdmin], ['CANVAS', 6, scCanvas], ['CLASH', 6, scClash], ['ACHIEVEMENTS', 12, scAch], ['CH 5 FIGHT', 14, scK5], ['CUTSCENES', 40, scCuts], ['STORY', 45, scStory], ['SKYSCRAPER', 14, scTower], ['CITY', 10, scCity], ['ROOF', 8, scRoof], ['TICKS', 6, scTicks], ['M1 COOLDOWN', 8, scM1], ['MOVE COOLDOWNS', 10, scMv], ['HEIAN CHAIN', 6, scHe], ['HEIAN BLOCK', 8, scHeB], ['HEIAN SPIN', 10, scHeSp], ['RANDOM ENEMY', 30, scAi], ['MORE FIGHTS', 0, scMore]];      // [name, seconds it may take at most (the last one takes what is left of the minute)]
const scEl = document.createElement('section'); scEl.id = 'scan'; scEl.className = 'screen';
scEl.innerHTML = '<h2>SCANNING THE GAME</h2><div id="scBar"><i id="scFill"></i></div><small id="scTxt"></small><small id="scLive"></small><small>YOUR SAVES ARE SAFE: THEY WERE COPIED FIRST AND ARE PUT BACK WHEN THE SCAN IS OVER.</small><button id="scCancel">CANCEL</button>';
document.body.appendChild(scEl);
const scCss = document.createElement('style');
scCss.textContent = '#scan.screen{z-index:40;background:#0d0a17;gap:2.2vh}#scBar{width:min(80vw,140vh);height:3.4vh;border:3px solid var(--line);background:#120d22;padding:2px}#scFill{display:block;height:100%;width:0;background:var(--acc)}#scTxt{font-size:clamp(8px,2.3vh,13px);color:var(--ink)}#scLive{font-size:clamp(6px,1.8vh,10px);color:var(--dim);line-height:1.7;white-space:pre-line}#scan small{max-width:90vw}';
document.head.appendChild(scCss);
$('scCancel').addEventListener('click', () => { SC.cancel = true; $('scCancel').textContent = 'STOPPING...'; });
function scUI() {
  const n = k => SC.res.filter(r => r.st === k).length;
  $('scFill').style.width = Math.min(99, (scReal() - SC.t0) / SC.budget * 100).toFixed(1) + '%';      // (the bar is the minute: the parts that take longer than planned just make it wait at the end) $('scTxt').textContent = SC.sec + ': ' + SC.say;
  $('scLive').textContent = 'TIME ' + Math.round((scReal() - SC.t0) / 1000) + ' S   FRAMES ' + SC.frames + '\nERRORS ' + n('fail') + '   NOTES ' + n('warn');
}
async function scRun(opts) {      // opts.noReload = for the tests: no reload at the end, the result is returned
  if (SCAN_ON) return null; opts = opts || {}; SC_ONLY = opts.only || {}; SC.budget = opts.budget || SC_MINUTE;
  try { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== 'jsscanbak' && k !== 'jsscanres') o[k] = localStorage.getItem(k); } localStorage.setItem('jsscanbak', JSON.stringify(o)); } catch { return { fail: 1, msg: 'COULD NOT COPY YOUR SAVES: THE SCAN WAS NOT STARTED' }; }
  Object.assign(SC, { cancel: false, frames: 0, res: [], seen: new Map(), ok: 0, got: {}, of: {}, t0: scReal(), t: scReal(), part: false, yAt: 0 }); SC.hard = SC.t0 + SC.budget * 2.1;
  const raf = window.requestAnimationFrame, play = window.HTMLMediaElement.prototype.play, vib = navigator.vibrate, snd0 = soundOn, ap = SET.ap, hap = SET.hap, partial = [], times = [];
  SCAN_ON = true; SCAN_HOOK = (m, w) => scNote('fail', 'ERROR: ' + m, w); window.requestAnimationFrame = () => 0; window.HTMLMediaElement.prototype.play = () => Promise.resolve(); try { navigator.vibrate = () => false; } catch { /* cannot be replaced */ }
  let clock = true; try { performance.now = () => SC.t; } catch { clock = false; }
  try { window.__suAll = true; for (const k of Object.keys(SKN)) PROG.own[k] = true; for (const k in SKI) PROG.own[k] = true; } catch (e) { scErr(e, 'SKILLS'); }
  soundOn = false; if (sfx) sfx.setOn(false); SET.ap = 0; SET.hap = 0; releaseAll(); $('scan').classList.add('on'); $('scCancel').textContent = 'CANCEL'; $('scCancel').style.display = '';
  try {
    if (!clock) throw new Error('THIS BROWSER WILL NOT LET THE SCAN SET ITS OWN CLOCK');
    for (const [name, secs, fn] of SC_SEC) {
      if (SC_ONLY.sec && !SC_ONLY.sec.includes(name)) continue;
      if (SC.cancel || scReal() > SC.hard) { partial.push(name + ' (NOT RUN)'); continue; }
      if (name === 'MORE FIGHTS' && scReal() > SC.t0 + SC.budget - 3000) continue;
      window.__m1Off = !['M1 COOLDOWN', 'HEIAN CHAIN', 'FIGHTERS', 'MORE FIGHTS'].includes(name);      window.__mvOff = !['MOVE COOLDOWNS', 'FIGHTERS', 'MORE FIGHTS'].includes(name);      // (v1.232 the same for the move cooldowns: the parts that use a move over and over leave the dead time out)      // (v1.231 the parts that press ATTACK over and over to break a wall or to land a blow leave the dead second out; its own part and the random fights have it on)
      window.__mirOff = !!window.__mirForce && (window.__mirOffSec || ['CITY', 'ROOF', 'ACHIEVEMENTS']).includes(name);      // (v1.225 the turned-over test mode leaves the parts alone that check the street / the floors in the frame of the real place: the front door and the landings of the city, the roof, the glass of the achievement of the UNIBEAM)
      Object.assign(SC, { sec: name, say: '', secT0: scReal(), cap: secs ? scReal() + secs * 1000 : SC.t0 + SC.budget, part: false, done: 0, plan: 1 }); scUI();
      const f0 = SC.frames; try { await fn(); } catch (e) { scErr(e, name); }
      times.push(name + ' ' + Math.round((scReal() - SC.secT0) / 100) / 10 + 'S/' + (SC.frames - f0) + 'F');
      if (SC.part && secs) partial.push(name);
    }
  } catch (e) { scErr(e, 'SCAN'); }
  finally {
    try { show('title'); } catch (e) { scErr(e, 'END'); }
    SCAN_ON = false; SCAN_HOOK = null; SCAN_STEP = false; window.requestAnimationFrame = raf; window.HTMLMediaElement.prototype.play = play; try { navigator.vibrate = vib; } catch { /* not replaced */ } try { delete performance.now; } catch { /* kept */ }
    soundOn = snd0; SET.ap = ap; SET.hap = hap; $('scan').classList.remove('on');
  }
  const rep = { at: new Date().toISOString().slice(0, 16).replace('T', ' '), v: ($('ver') || {}).textContent || '', s: Math.round((scReal() - SC.t0) / 1000), frames: SC.frames, ok: SC.ok, fail: SC.res.filter(r => r.st === 'fail').length, warn: SC.res.filter(r => r.st === 'warn').length, cancelled: SC.cancel, partial, times, peak: SC.peak, cov: scCovText(), win: innerWidth + 'X' + innerHeight, res: SC.res, fresh: true };
  scRestoreSaves(); try { localStorage.setItem('jsscanres', JSON.stringify(rep)); } catch { /* storage blocked */ }
  if (opts.noReload) { requestAnimationFrame(tick); return rep; }
  location.reload(); return rep;
}
window.__scanRun = scRun;

// ---------------------------------------------------------------- what the ERRORS page shows
const SC_COVN = { TABLES: 'THE TABLES', SCREENS: 'SCREENS', FIGHTERS: 'FIGHTERS', MOVES: 'MOVES', ADMIN: 'ADMIN BOX OF THE TRAINING', CANVAS: 'CANVAS AFTER AN ERROR', CLASH: 'BEAM CLASH', ACHIEVEMENTS: 'ACHIEVEMENTS', 'CH 5 FIGHT': 'CHAPTER 5 FIGHT AND IRON MAN\'S MOVES', CUTSCENES: 'FATALITIES AND DOMAINS', TOWER: 'SKYSCRAPER FIGHTS', CITY: 'CITY DOORS AND FALLS', ROOF: 'THE ROOF AND THE LONG FALL', TICKS: 'TICK EFFECTS, ONE AT A TIME', SCENES: 'STORY SCENES', ROUNDS: 'EXTRA ROUNDS OF 14 FIGHTS' };
const scCovText = () => Object.keys(SC.got).concat(Object.keys(SC.of)).filter((k, i, a) => a.indexOf(k) === i).map(k => k === 'ROUNDS' ? 'EXTRA ROUNDS OF 14 FIGHTS ' + SC.got[k] : (SC_COVN[k] || k) + ' ' + (SC.got[k] || 0) + '/' + SC.of[k]);      // (what was covered, of what there is)
const scLast = () => { try { const r = JSON.parse(localStorage.getItem('jsscanres') || 'null'); return r && Array.isArray(r.res) ? r : null; } catch { return null; } };
function scReport(r) {      // the text of COPY SCAN REPORT
  const L = ['JUJUTSU SORCERERS SCAN REPORT', r.v + '  ' + r.at + ' UTC  WINDOW ' + r.win, 'TOOK ' + r.s + ' S, ' + r.frames + ' FRAMES, ' + r.ok + ' CHECKS PASSED, ' + r.fail + ' ERRORS, ' + r.warn + ' NOTES' + (r.cancelled ? ', CANCELLED' : '')];
  if (r.partial.length) L.push('NOT FINISHED (TIME): ' + r.partial.join(', ')); L.push('COVERED: ' + r.cov.join('; '));
  for (const f of r.res) L.push((f.st === 'fail' ? 'ERROR ' : 'NOTE ') + '[' + f.sec + '] ' + f.n + (f.d ? ' (' + f.d + ')' : '') + (f.c > 1 ? ' X' + f.c : '')); return L.join('\n');
}
function scPage(box) {      // the top of the ERRORS page
  box.appendChild(msEl('div', 'mhd', 'SCAN THE GAME'));
  box.appendChild(msEl('small', 'mh', 'THE GAME PLAYS ITSELF FOR ABOUT A MINUTE, WITH THE SOUND OFF, AND LOOKS FOR ERRORS: EVERY SCREEN, ALL 7 FIGHTERS, EVERY BUTTON, EVERY FATALITY AND DOMAIN, EVERY STORY SCENE, AND THE GAME\'S OWN TABLES. YOUR SAVES ARE COPIED FIRST AND PUT BACK. IT CAN FIND ERRORS AND BROKEN NUMBERS, IT CANNOT SEE IF SOMETHING JUST LOOKS WRONG, AND IT CANNOT PROVE THAT THERE IS NO BUG.'));
  const row = msEl('div', 'mrow'), go = msEl('button', '', 'START THE SCAN'), say = msEl('small', 'mh', ''); go.addEventListener('click', () => { if (!SC_OK) { say.textContent = 'THE SCAN CANNOT RUN IN THIS BROWSER.'; return; } scRun().then(r => { if (r && r.msg) say.textContent = r.msg; }); }); row.appendChild(go);
  const r = scLast(); if (r) { const cp = msEl('button', '', 'COPY SCAN REPORT'); cp.addEventListener('click', () => { say.textContent = msCopyText(scReport(r)) ? 'COPIED' : 'COULD NOT COPY: THE LIST IS BELOW'; }); row.appendChild(cp); }
  box.appendChild(row); box.appendChild(say);
  if (!r) return;
  const st = msEl('div', 'mst'); [['LAST SCAN', r.at + ' UTC'], ['VERSION', r.v], ['TOOK', r.s + ' SECONDS'], ['CHECKS PASSED', r.ok], ['ERRORS FOUND', r.fail], ['NOTES', r.warn]].forEach(([a, b]) => { const e = msEl('div', 'ms'); e.appendChild(msEl('span', '', a)); const v = msEl('b', '', String(b)); if (a === 'ERRORS FOUND') v.style.color = b ? '#ff6a7a' : '#8dff9a'; e.appendChild(v); st.appendChild(e); }); box.appendChild(st);
  box.appendChild(msEl('small', 'mh', (r.cancelled ? 'THE SCAN WAS CANCELLED. ' : '') + (r.partial.length ? 'NOT FINISHED, THE TIME OF THESE PARTS RAN OUT: ' + r.partial.join(', ') + '. ' : '') + 'COVERED: ' + r.cov.join(', ') + '.'));
  if (!r.res.length && !r.cancelled) box.appendChild(msEl('small', 'mh', 'NO ERRORS AND NO NOTES. EVERYTHING THE SCAN PLAYED WORKED.'));
  for (const f of r.res) { const e = msEl('div', 'mr'); e.appendChild(msEl('span', 'mn', (f.st === 'fail' ? 'ERROR: ' : 'NOTE: ') + f.n.toUpperCase())); e.appendChild(msEl('small', 'mh', f.sec + (f.d ? '  ' + f.d.toUpperCase() : '') + (f.c > 1 ? '  X' + f.c : ''))); if (f.st === 'fail') e.style.borderLeftColor = '#ff3347'; box.appendChild(e); }
}
const SC_OK = (() => { try { const d = Object.getOwnPropertyDescriptor(window.Performance.prototype, 'now'); return !!d && (d.writable || d.configurable); } catch { return false; } })();
// after the reload that ends a scan: the result is shown (once)
{ const r = scLast(); if (r && r.fresh) { r.fresh = false; try { localStorage.setItem('jsscanres', JSON.stringify(r)); } catch { /* storage blocked */ } setTimeout(() => { msPage = MSP.findIndex(p => p.id === 'err'); msFrom = 'title'; msQ = ''; msBuild(); show('mset'); }, 500); } }
