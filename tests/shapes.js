// Shape checks: the geometry fixes of November 2026 stay fixed. Each check prints what it measured.
//   node tests/shapes.js index.html
const lib = require('./lib');
const { C, S, K } = lib.load(process.argv[2] || 'index.html'), G = S.grid;
let fails = 0;
function check(name, ok, got) { console.log((ok ? 'ok    ' : 'FAIL  ') + name + '  (' + got + ')'); if (!ok) fails++; }
const shp = (key, extra, n) => new S.Shape(lib.spec(S, key, extra, K), n || 400);

// 1. rim() lands on the top surface, even for steep waves with twist (it used to be up to 24 mm off)
let worst = 0;
for (const [key, ex] of [['TULIP', {}], ['TULIP', { wave_n: 8, wave_d: 30 }], ['TULIP', { wave_n: 8, wave_d: 30, twist: -180 }], ['ORNAMENT', { rim: 'TABS', twist: 60 }], ['POURING', {}]]) {
  const sh = shp(key, ex);
  for (let i = 0; i < sh.n; i++) { const z = sh.rim(i), p = sh._smooth(i, z); worst = Math.max(worst, Math.abs(z - Math.min(sh.H, sh.top_z(p[0], p[1])))); }
}
check('rim sits on the top surface', worst < 0.01, 'worst ' + worst.toFixed(4) + ' mm');

// 2. measured rim steepness agrees with the formula (dip/2 x waves / radius) on round outlines
{
  const sp = { outline: 'CIRCLE', twist: 0, wave_n: 6, wave_d: 20 }, sh = shp('TULIP', sp), q = sh.point(0, sh.rim(0), false), R = Math.hypot(q[0], q[1]);
  const want = Math.atan(10 * 6 / R) * 180 / Math.PI, got = sh.rim_tilt();
  check('rim tilt matches the formula', Math.abs(got - want) < 1.5, got.toFixed(1) + ' vs ' + want.toFixed(1) + ' deg');
  const top = sh.clay_top(K);
  check('rim tilt is passed to the engine', top && Math.abs(top.tilt - got) < 1e-9, 'tilt ' + (top && top.tilt.toFixed(1)));
  check('flat rims report 0', shp('TUMBLER', {}).rim_tilt() === 0, shp('TUMBLER', {}).rim_tilt());
}

// 3. the default hanger tabs and tulip stay under the 60 degree refusal
check('ornament default tabs under 60', shp('ORNAMENT', { rim: 'TABS' }).rim_tilt() < 60, shp('ORNAMENT', { rim: 'TABS' }).rim_tilt().toFixed(1) + ' deg');
check('tulip default under 60', shp('TULIP', {}).rim_tilt() < 60, shp('TULIP', {}).rim_tilt().toFixed(1) + ' deg');

// 4. cage rim lift lands on its dot on twisted pieces (it used to drift up to 15 degrees)
{
  let off = 0;
  for (const tw of [-180, -90, 0, 90, 180]) {
    const lift = Array(8).fill(0); lift[2] = -12;
    const sh = shp('VASE', { twist: tw, pattern: 'NONE', cage: { rings: 4, points: 8, scale: Array(32).fill(1), lift } }, 720);
    let best = -1, bi = 0; for (let i = 0; i < sh.n; i++) { const d = sh.Hb - sh.rim(i); if (d > best) { best = d; bi = i; } }
    let o = Math.abs(bi - sh.n / 4); o = Math.min(o, sh.n - o); off = Math.max(off, o / sh.n * 360);
  }
  check('cage rim dip lands on its dot', off <= 1, 'worst ' + off.toFixed(2) + ' deg');
}

// 5. sculpting and the cage never go past what was actually set
{
  const g = G.make(); G.brush(g, 0.25, 0.5, 0.03, 0.08, 9, 'ADD', -5, 5); G.brush(g, 0.31, 0.5, 0.03, 0.08, -9, 'ADD', -5, 5);
  const a = shp('TUMBLER', { pattern: 'NONE', sculpt: G.encode(g, true) }), b = shp('TUMBLER', { pattern: 'NONE' });
  let lo = 0, hi = 0;
  for (let i = 0; i < 400; i++) for (let z = 20; z < 75; z += 0.5) { const p = a.point(i, z, false), q = b.point(i, z, false); const d = Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]); lo = Math.min(lo, d); hi = Math.max(hi, d); }
  check('sculpting stays within the brushed range', lo >= -5.0001 && hi <= 5.0001, lo.toFixed(3) + ' / ' + hi.toFixed(3) + ' mm');
  const NP = 8, sc = []; for (let r = 0; r < 4; r++) for (let p = 0; p < NP; p++) sc.push(r === 2 ? (p % 2 ? 0.8 : 1.25) : 1);
  const c = shp('TUMBLER', { pattern: 'NONE', cage: { rings: 4, points: NP, scale: sc, lift: [8, -12, 8, -12, 8, -12, 8, -12] } });
  let mn = 9, mx = 0; for (let i = 0; i < 400; i++) { const v = c._cage_scale(i, 2 / 3); mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const L = c._liftI; check('cage stays within its dots', mn >= 0.8 - 1e-9 && mx <= 1.25 + 1e-9 && Math.min(...L) >= -12 - 1e-9 && Math.max(...L) <= 8 + 1e-9,
    'scale ' + mn.toFixed(3) + '-' + mx.toFixed(3) + ', lift ' + Math.min(...L).toFixed(1) + '/' + Math.max(...L).toFixed(1));
}

// ---- G-code readers for checks 7-10 ----
function moves(gcode) {          // print and travel moves with layer, section, start and end
  const out = []; let x = 0, y = 0, z = 0, e = 0, layer = -1, typ = '';
  for (const l of gcode) {
    if (l.startsWith(';LAYER:')) { layer = +l.slice(7); continue; }
    if (l.startsWith(';TYPE:')) { typ = l.slice(6).trim(); continue; }
    if (l.startsWith('G92')) { const m = /E(-?[\d.]+)/.exec(l); if (m) e = +m[1]; continue; }
    if (!l.startsWith('G0') && !l.startsWith('G1')) continue;
    const g = k => { const m = new RegExp(k + '(-?[\\d.]+)').exec(l.split(';')[0]); return m ? +m[1] : null; };
    const nx = g('X') ?? x, ny = g('Y') ?? y, nz = g('Z') ?? z, ne = g('E') ?? e;
    out.push({ layer, typ, x0: x, y0: y, z0: z, x: nx, y: ny, z: nz, de: ne - e, g0: l.startsWith('G0') });
    x = nx; y = ny; z = nz; e = ne;
  }
  return out;
}
// Clay thickness map of one base layer: each move's clay spread over the 3 mm line width (0.25 mm grid).
// (gap limit: 70 mm2 in all on a cup-sized base, 0.75% of the base on a big plate - pinholes of about 1 mm2 close as the clay spreads)
function baseMap(mv, layer, ePerMm, w = 3.0, H = 1.0, g = 0.25) {
  const S = [];
  for (const m of mv) {
    if (m.layer !== layer || m.typ !== 'PIECE' || m.de <= 0) continue;
    const d = Math.hypot(m.x - m.x0, m.y - m.y0); if (d < 1e-6) continue;
    const n = Math.max(1, Math.floor(d / g)), v = w * H * (m.de / d) / ePerMm;
    for (let k = 0; k < n; k++) S.push([m.x0 + (m.x - m.x0) * (k + 0.5) / n, m.y0 + (m.y - m.y0) * (k + 0.5) / n, v * d / n]);
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [a, b] of S) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  x0 -= 4; y0 -= 4; const W = Math.ceil((x1 + 4 - x0) / g) + 1, Hh = Math.ceil((y1 + 4 - y0) / g) + 1;
  const T = new Float32Array(W * Hh), r = w / 2, R = Math.ceil(r / g) + 1, area = Math.PI * r * r;
  for (const [sx, sy, v] of S) {
    const ci = Math.floor((sx - x0) / g), cj = Math.floor((sy - y0) / g);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if ((i * g) ** 2 + (j * g) ** 2 <= r * r) T[(cj + j) * W + ci + i] += v / area;
  }
  // inside = everything not reachable from the edge through empty cells; gaps = inside cells with almost no clay
  const out = new Uint8Array(W * Hh), st = [0]; out[0] = 1;
  while (st.length) { const c = st.pop(), i = c % W, j = (c - i) / W;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= Hh) continue;
      const q = jj * W + ii; if (!out[q] && T[q] <= 0.3) { out[q] = 1; st.push(q); } } }
  const gap = new Uint8Array(W * Hh); let thick = 0, over25 = 0, inside = 0;
  for (let q = 0; q < W * Hh; q++) if (!out[q]) { inside++; if (T[q] < 0.5) gap[q] = 1; if (T[q] > 0.3) { thick = Math.max(thick, T[q]); if (T[q] > 2.5) over25++; } }
  const seen = new Uint8Array(W * Hh); let total = 0, largest = 0;
  for (let q = 0; q < W * Hh; q++) if (gap[q] && !seen[q]) {
    let cnt = 0; const s2 = [q]; seen[q] = 1;
    while (s2.length) { const c = s2.pop(), i = c % W, j = (c - i) / W; cnt++;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= Hh) continue;
        const p = jj * W + ii; if (gap[p] && !seen[p]) { seen[p] = 1; s2.push(p); } } }
    total += cnt; largest = Math.max(largest, cnt);
  }
  const at = (x, y) => { const i = Math.floor((x - x0) / g), j = Math.floor((y - y0) / g); return i < 0 || j < 0 || i >= W || j >= Hh ? 0 : T[j * W + i]; };
  return { thick, over25: over25 * g * g, area: inside * g * g, gaps: total * g * g, largest: largest * g * g, at };
}
const ePerMm = 1.2473;          // E per mm of path at 1 mm layers and a 3 mm line (the engine's own figure)
function sliced(key, extra, opts) {
  const sh = shp(key, extra), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, lib.settings(C), Object.assign({ top: sh.clay_top(K) }, opts || {}));
  return { r, mv: moves(r.gcode) };
}

// 7. bases hold together: every layer of every starting shape's base is solid, with no heaps (2.5 left holes of
//    120-960 mm2 and heaps up to 4 mm thick on the pouring cup)
{
  let worst = { gap: 0, total: 0, over: 0, where: '' }, bad = [];
  for (const key of Object.keys(S.PRESETS)) {
    const { mv } = sliced(key, {});
    for (let L = 0; L < 3; L++) {
      const b = baseMap(mv, L, ePerMm);
      if (b.largest > worst.gap) worst = Object.assign(worst, { gap: b.largest, where: key + ' layer ' + (L + 1) });
      worst.total = Math.max(worst.total, b.gaps); worst.over = Math.max(worst.over, b.over25);
      if (b.largest > 15 || b.gaps > Math.max(70, 0.0075 * b.area) || b.over25 > 10) bad.push(key + ' layer ' + (L + 1));
    }
  }
  check('every base is solid, without gaps or heaps', bad.length === 0,
    'largest gap ' + worst.gap.toFixed(0) + ' mm2 (' + worst.where + '), most gaps in a layer ' + worst.total.toFixed(0) +
    ' mm2, most clay over 2.5 mm ' + worst.over.toFixed(0) + ' mm2' + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7b. the woven base option (T24) holds together the same way, and its middle layer really crosses the rings
{
  let worst = { gap: 0, total: 0, over: 0, where: '' }, bad = [], straight = 0;
  for (const key of Object.keys(S.PRESETS)) {
    const sh = shp(key, {}), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, C.settings(Object.assign({}, lib.settings(C), { BaseWeave: true })), { top: sh.clay_top(K) });
    const mv = moves(r.gcode);
    for (let L = 0; L < 3; L++) {
      const b = baseMap(mv, L, ePerMm);
      if (b.largest > worst.gap) worst = Object.assign(worst, { gap: b.largest, where: key + ' layer ' + (L + 1) });
      worst.total = Math.max(worst.total, b.gaps); worst.over = Math.max(worst.over, b.over25);
      if (b.largest > 15 || b.gaps > Math.max(70, 0.0075 * b.area) || b.over25 > 10) bad.push(key + ' layer ' + (L + 1));
    }
    if (String(r.info).indexOf('woven base') >= 0) straight++;
  }
  check('woven bases are solid too, and say so in the report', bad.length === 0 && straight === Object.keys(S.PRESETS).length,
    'largest gap ' + worst.gap.toFixed(0) + ' mm2 (' + worst.where + '), most gaps in a layer ' + worst.total.toFixed(0) +
    ' mm2, most clay over 2.5 mm ' + worst.over.toFixed(0) + ' mm2' + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7c. two-line walls (T26, option): every starting shape slices, the wall path roughly doubles, and no long travels are added
{
  const bad = [], ratios = [];
  const longT = g => moves(g).filter(m => m.g0 && m.layer >= 1 && Math.hypot(m.x - m.x0, m.y - m.y0) > 20).length;
  // wall path only (layer 3 up): on a low dish the base is most of the clay path and that stays one line
  const pathLen = r => moves(r.gcode).filter(m => !m.g0 && m.de > 0 && m.layer >= 3).reduce((a, m) => a + Math.hypot(m.x - m.x0, m.y - m.y0), 0);
  for (const key of Object.keys(S.PRESETS)) {
    const sh = shp(key, {}), go = two => C.generate(sh.clay_slicer(K), 0, sh.H * K, C.settings(Object.assign({}, lib.settings(C), { TwoLines: two })), { top: sh.clay_top(K) });
    const a = go(false), b = go(true), ratio = pathLen(b) / pathLen(a);
    ratios.push(key + ' ' + ratio.toFixed(2));
    if (!b.ok || ratio < 1.5 || ratio > 2.0 || longT(b.gcode) > longT(a.gcode) || String(b.info).indexOf('walls: 2 lines') < 0) bad.push(key);
  }
  check('two-line walls: path about doubles, no new long travels', bad.length === 0, ratios.join(', ') + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7d. smooth inner line (T26b): every shape slices, and the inner line is far smoother than the patterned outer line
{
  const bad = []; let wob = '';
  for (const key of Object.keys(S.PRESETS)) {
    const sh = shp(key, {});
    const r = C.generate(sh.clay_slicer(K), 0, sh.H * K, C.settings(Object.assign({}, lib.settings(C), { TwoLines: true })), { top: sh.clay_top(K), inner_slicer: sh.clay_slicer(K, true) });
    if (!r.ok) bad.push(key);
    if (key === 'TUMBLER' && r.ok) {
      // one mid-height layer: radius wobble (max - min distance from the layer's centre) of each line
      const mv = moves(r.gcode).filter(m => m.layer === 40 && !m.g0 && m.de > 0), cut = mv.reduce((b, m, i) => (Math.hypot(m.x - m.x0, m.y - m.y0) > Math.hypot(mv[b].x - mv[b].x0, mv[b].y - mv[b].y0) ? i : b), 0);
      const A = mv.slice(0, cut), B = mv.slice(cut + 1), cx = mv.reduce((a, m) => a + m.x, 0) / mv.length, cy = mv.reduce((a, m) => a + m.y, 0) / mv.length;
      const w = L => { const r2 = L.map(m => Math.hypot(m.x - cx, m.y - cy)); return Math.max(...r2) - Math.min(...r2); };
      const wa = w(A), wb = w(B), outer = Math.max(wa, wb), inner = Math.min(wa, wb);
      wob = 'tumbler layer 40 wobble: outer ' + outer.toFixed(2) + ' mm, inner ' + inner.toFixed(2) + ' mm';
      if (!(inner < outer * 0.5)) bad.push('TUMBLER inner line not smooth');
    }
  }
  check('smooth inner line: every shape slices, inner line smooth', bad.length === 0, wob + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7e. coral sharpened where it fits (Dec 2026): the app's coralFit() never makes the slicer's largest layer step go over
//     the student overhang limit, or over the soft coral's own step on a piece that was already over it
{
  const html = require('fs').readFileSync(process.argv[2] || 'index.html', 'utf8');
  const src = html.slice(html.indexOf('  var CORAL_FIT_N'), html.indexOf('  function clayS()'));
  const state = { LineW: 3, LayerH: 1, MaxStep: 35 }, stroke = null, cageDrag = null;
  const coralFit = new Function('S', 'state', 'k', 'stroke', 'cageDrag', src + '\nreturn coralFit;')(S, state, () => K, stroke, cageDrag);
  const pct = sp => { const sh = new S.Shape(sp, 240), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, lib.settings(C), { top: sh.clay_top(K) });
    const m = String(r.info).match(/Largest layer step: [\d.]+ mm \((\d+)%/); return m ? +m[1] : NaN; };
  const bad = [], got = [];
  for (const key of Object.keys(S.PRESETS)) {
    const sp = lib.spec(S, key, { pattern: 'CORAL', repeats: 9, pitch: 26, depth: 1 }, K), f = coralFit(sp);
    sp.coral_sharp = f.sharp; const after = pct(sp); sp.coral_sharp = 0; const before = pct(sp);
    got.push(key + ' ' + Math.round(f.mean * 100) + '% ' + before + '->' + after);
    if (!(after <= Math.max(35, before) + 1)) bad.push(key);
  }
  if (!(coralFit(lib.spec(S, 'TUMBLER', { pattern: 'CORAL', repeats: 9, pitch: 26, depth: 1 }, K)).mean > 0.5)) bad.push('TUMBLER not sharpened');
  check('coral sharpened only where it fits (sharpness, step % soft->fitted)', bad.length === 0, got.join(', ') + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7e2. thicker wall behind a handle (Dec 2026, Matt: the wall deformed when a handle was pressed on): at mid height
//     the wall across the flat strip is two lines (about 5 mm) and one line (about 3 mm) everywhere else
{
  const sp = lib.spec(S, 'MUG', { handle: true }, K); sp.handle_lw = 3 / K;
  const sh = new S.Shape(sp, 400), pad = sh.handle_pad(K);
  const r = C.generate(sh.clay_slicer(K), 0, sh.H * K, lib.settings(C), { top: sh.clay_top(K), pad }), mv = moves(r.gcode);
  const zmid = (pad.z0 + pad.z1) / 2, L = mv.find(m => m.typ === 'PIECE' && m.de > 0 && Math.abs(m.z - zmid) < 0.6).layer;
  const pts = mv.filter(m => m.layer === L && m.de > 0), cx = pts.reduce((a, m) => a + m.x, 0) / pts.length, cy = pts.reduce((a, m) => a + m.y, 0) / pts.length;
  const b = baseMap(mv, L, ePerMm);
  const across = (ux, uy) => { let n = 0; for (let t = 0; t < 120; t += 0.1) if (b.at(cx + ux * t, cy + uy * t) >= 0.5) n++; return n * 0.1; };
  const strip = across(1, 0), back = across(-1, 0), side = across(0, 1);
  check('a handle gets a thicker wall behind its flat strip', /wall doubled behind it/.test(r.info) && strip >= 4.6 && strip <= 6 && back < 3.6 && side < 3.6,
    'wall ' + strip.toFixed(1) + ' mm thick across the strip, ' + back.toFixed(1) + ' mm at the back, ' + side.toFixed(1) + ' mm at the side; strip ' + (2 * pad.half).toFixed(0) + ' mm wide');
}

// 7f. no nozzle drag on the base (Dec 2026, Matt: drag marks on the bases): every travel inside a base layer lifts the
//     nozzle first, including ring-to-ring steps, woven turns and crossings of the initials' grooves
{
  let slid = 0, lifted = 0, where = '';
  for (const key of Object.keys(S.PRESETS)) for (const w of [false, true]) {
    const sh = shp(key, {}), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, C.settings(Object.assign({}, lib.settings(C), { BaseWeave: w })), { top: sh.clay_top(K), initials: 'AB' });
    let lay = -1; const g = r.gcode;
    for (let i = 0; i < g.length; i++) {
      const l = g[i]; if (l.startsWith(';LAYER:')) { lay = +l.slice(7); continue; }
      if (lay < 0 || lay > 3 || !/^G0 /.test(l) || !/X/.test(l) || /Z/.test(l)) continue;
      const m0 = /X(-?[\d.]+) Y(-?[\d.]+)/.exec(g[i - 1]), m1 = /X(-?[\d.]+) Y(-?[\d.]+)/.exec(l);
      if (m0 && m1 && Math.hypot(m1[1] - m0[1], m1[2] - m0[2]) <= 1.0 + 1e-6) continue;   // under LIFT_MIN: a hop, not a slide
      if (/^G1 F\d+ Z/.test(g[i - 1])) lifted++; else { slid++; where = where || key + (w ? ' woven' : '') + ' layer ' + lay; }
    }
  }
  check('no travel slides through the base at layer height', slid === 0, lifted + ' base travels lift first, ' + slid + ' slide' + (where ? ' (first: ' + where + ')' : ''));
}

// 7g. wavy layers (Dec 2026, the isocurve technique): the layers really tilt and pass through the guide rings, stay
//     between 0.4 mm and the layer height, never cross (each point above the one under it), and a piece with no rise
//     and no bulge prints exactly as before
{
  const bad = []; let got = '';
  const sh = shp('WAVY', {}), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, lib.settings(C), { top: sh.clay_top(K) });
  const m = /WAVY LAYERS: 2 guide rings, (\d+) wall layers, ([\d.]+)-([\d.]+) mm thick.*layers tilt up to (\d+) deg/.exec(String(r.info));
  if (!r.ok || !m) bad.push('WAVY did not print with 2 guide rings');
  else {
    if (+m[2] < 0.4 || +m[3] > 1.0 + 1e-9) bad.push('layer thickness ' + m[2] + '-' + m[3]);
    if (+m[4] > 38) bad.push('tilt ' + m[4]);
    // per layer: the z range (tilted layers rise and fall) and, column by column, each layer above the last
    const mv = moves(r.gcode).filter(x => !x.g0 && x.de > 0 && x.layer >= 4), byL = {};
    mv.forEach(x => (byL[x.layer] = byL[x.layer] || []).push(x));
    const Ls = Object.keys(byL).map(Number).sort((a, b) => a - b);
    // the most tilted layer (at a ring; halfway between two rings that wave opposite ways the layers come out level)
    let zr = [0, 0]; for (const L of Ls) { const q = byL[L].reduce((a, x) => [Math.min(a[0], x.z), Math.max(a[1], x.z)], [1e9, -1e9]); if (q[1] - q[0] > zr[1] - zr[0]) zr = q; }
    let cross = 0;
    for (let i = 1; i < Ls.length; i++) {
      const A = byL[Ls[i - 1]], B = byL[Ls[i]];
      for (let q = 0; q < B.length; q += 7) {
        let best = null, bd = 1e9;
        for (const a of A) { const d = (a.x - B[q].x) ** 2 + (a.y - B[q].y) ** 2; if (d < bd) { bd = d; best = a; } }
        if (best && B[q].z < best.z - 1e-6) cross++;
      }
    }
    got = m[1] + ' wall layers ' + m[2] + '-' + m[3] + ' mm, tilt ' + m[4] + ' deg, most tilted layer rises and falls ' + (zr[1] - zr[0]).toFixed(1) + ' mm, ' + cross + ' points below the layer under them';
    if (zr[1] - zr[0] < 8) bad.push('layers nearly flat');      // rings rise and fall 5 mm fired: about 11 mm printed
    if (cross) bad.push('layers cross');
  }
  const plain = C.generate(shp('TUMBLER', {}).clay_slicer(K), 0, shp('TUMBLER', {}).H * K, lib.settings(C), { top: shp('TUMBLER', {}).clay_top(K) });
  const zero = shp('TUMBLER', { wl_on: true, wl_rise: 0, wl_bulge: 0 }), rz = C.generate(zero.clay_slicer(K), 0, zero.H * K, lib.settings(C), { top: zero.clay_top(K) });
  if (plain.gcode.join('\n') !== rz.gcode.join('\n')) bad.push('wavy layers with no rise changed the print');
  const cg = shp('ESPRESSO', { cage: { rings: 4, points: 6, scale: Array(24).fill(1), lift: Array(6).fill(0), rlift: [0, 0, 0, 0, 0, 0, 3, 0, -3, 0, 3, 0, 0, -3, 0, 3, 0, -3, 0, 0, 0, 0, 0, 0] } });
  const rc = C.generate(cg.clay_slicer(K), 0, cg.H * K, lib.settings(C), { top: cg.clay_top(K) });
  if (!/WAVY LAYERS: 2 guide rings/.test(String(rc.info))) bad.push('lifted cage dots did not make guide rings');
  check('wavy layers tilt, stay 0.4-1 mm, never cross', bad.length === 0, got + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 7h. layer height up the piece (Dec 2026): thin where asked, never thicker than the layer height, all 100% prints
//     exactly as before; and wavy rings lined up with a wavy rim put the top ring's high points on the rim's
{
  const bad = []; let got = '';
  const sh = shp('BOWL', { lh_on: true, lh: [0.5, 0.5, 0.7, 1, 1] }), r = C.generate(sh.clay_slicer(K), 0, sh.H * K, lib.settings(C), { top: sh.clay_top(K) });
  const m = /LAYER HEIGHT SET UP THE PIECE: (\d+) wall layers, ([\d.]+)-([\d.]+) mm thick/.exec(String(r.info));
  if (!r.ok || !m) bad.push('bowl with a layer height did not print with it');
  else {
    if (Math.abs(+m[2] - 0.5) > 0.03 || +m[3] > 1.0 + 1e-9) bad.push('thickness ' + m[2] + '-' + m[3]);
    const zs = {}; moves(r.gcode).filter(x => !x.g0 && x.de > 0 && x.layer >= 4).forEach(x => { zs[x.layer] = x.z; });
    const Z = Object.values(zs), top = Math.max(...Z), lowHalf = Z.filter(z => z < top / 2).length, hiHalf = Z.length - lowHalf;
    got = m[1] + ' wall layers ' + m[2] + '-' + m[3] + ' mm; ' + lowHalf + ' in the lower half, ' + hiHalf + ' in the upper';
    if (!(lowHalf > hiHalf * 1.3)) bad.push('lower half not finer');
  }
  const a1 = shp('TUMBLER', {}), b1 = shp('TUMBLER', { lh_on: true, lh: [1, 1, 1, 1, 1] });
  const ra = C.generate(a1.clay_slicer(K), 0, a1.H * K, lib.settings(C), { top: a1.clay_top(K) }), rb = C.generate(b1.clay_slicer(K), 0, b1.H * K, lib.settings(C), { top: b1.clay_top(K) });
  if (ra.gcode.join('\n') !== rb.gcode.join('\n')) bad.push('all 100% changed the print');
  const tm = shp('TULIP', { wl_on: true, wl_rings: 2, wl_waves: 3, wl_rise: 3, wl_alt: true, wl_match: true }), G = tm.guides();
  const hiTop = G[G.length - 1].dz(tm.wavePhase), hiLow = G[0].dz(tm.wavePhase);
  got += '; tulip lined up: top ring ' + hiTop.toFixed(1) + ' mm at the rim high point, lower ring ' + hiLow.toFixed(1);
  if (!(Math.abs(hiTop - 3) < 1e-6 && Math.abs(hiLow + 3) < 1e-6 && tm.wl.n === tm.waveN)) bad.push('wavy rings not lined up with the rim');
  check('layer height up the piece; wavy rings lined up with the rim', bad.length === 0, got + (bad.length ? '; failing: ' + bad.join(', ') : ''));
}

// 8. initials: grooves, not a window, and one more solid layer above them
{
  const { r, mv } = sliced('ESPRESSO', {}, { initials: 'AZ' }), plain = sliced('ESPRESSO', {});
  const solid = res => +((/\((\d+) solid/.exec(String(res.info)) || [0, 0])[1]);     // "Layers: N (k solid concentric base)"
  const nb = solid(r) - solid(plain.r);
  const b1 = baseMap(mv, 0, ePerMm), b2 = baseMap(mv, 1, ePerMm);
  // Dec 2026: the groove must be open all along every letter stroke (before, the next line covered most of it), with
  // an edge line around each letter, and no heaps where the edge lines meet the rings
  let n = 0, open = 0;
  for (const pl of r.initials.strokes) for (let j = 1; j < pl.length; j++) {
    const L = Math.hypot(pl[j][0] - pl[j - 1][0], pl[j][1] - pl[j - 1][1]), k = Math.max(1, Math.round(L / 0.5));
    const ux = (pl[j][0] - pl[j - 1][0]) / (L || 1), uy = (pl[j][1] - pl[j - 1][1]) / (L || 1);   // open 0.6 mm either side too
    for (let q = 0; q <= k; q++) {
      const px = pl[j - 1][0] + (pl[j][0] - pl[j - 1][0]) * q / k, py = pl[j - 1][1] + (pl[j][1] - pl[j - 1][1]) * q / k;
      n++; if ([-0.6, 0, 0.6].every(o => b1.at(px - uy * o, py + ux * o) < 0.5)) open++;
    }
  }
  check('initials are open grooves, not a window, with a solid layer above', nb === 1 && open / n >= 0.97 && b1.gaps < 520 && b1.thick < 2.5 && b2.largest <= 15,
    'extra layers ' + nb + ', groove open 1.2 mm wide along ' + (100 * open / n).toFixed(0) + '% of the strokes, cut ' + b1.gaps.toFixed(0) + ' mm2 in layer 1 (2.5 cut a ~650 mm2 window), thickest ' + b1.thick.toFixed(1) + ' mm, layer 2 largest gap ' + b2.largest.toFixed(0) + ' mm2');
}

// 9. tilted (non-planar) layers are never thicker than the layer setting
{
  let worst = 0;
  for (const key of ['TULIP', 'POURING']) {
    const info = String(sliced(key, {}).r.info), m = /NON-PLANAR TOP: \d+ wall layers, ([\d.]+)-([\d.]+) mm thick/.exec(info);
    if (m) worst = Math.max(worst, +m[2]);
  }
  check('tilted layers no thicker than the layer setting', worst > 0 && worst <= 1.0 + 1e-9, 'thickest ' + worst.toFixed(2) + ' mm at 1 mm layers (2.5 went to 1.25)');
}

// 10. long travels lift clear of the clay
{
  const { mv } = sliced('POURING', { width: 76, length: 87 }, { initials: 'MZ' });
  let low = 0, n = 0;
  for (const m of mv) if (m.g0 && m.typ === 'PIECE' && m.layer >= 1 && Math.hypot(m.x - m.x0, m.y - m.y0) > 20) { n++; if (m.z - m.layer < 3 - 1e-6) low++; }
  check('long travels lift at least 3 mm', n > 0 && low === 0, n + ' long travels, ' + low + ' lower than 3 mm above the layer');
}

// 6. everything still slices
{
  const set = lib.settings(C); let bad = 0;
  for (const key of Object.keys(S.PRESETS)) { const sh = shp(key, {}); const r = C.generate(sh.clay_slicer(K), 0, sh.H * K, set, { top: sh.clay_top(K) }); if (!r.ok) bad++; }
  check('every starting shape slices', bad === 0, bad + ' failed');
}
console.log(fails ? fails + ' check(s) failed' : 'all shape checks passed');
process.exit(fails ? 1 : 0);
