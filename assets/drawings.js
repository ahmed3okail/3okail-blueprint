/* Blueprint drawings: every illustration on the site is drawn here as SVG, by a pen that wobbles slightly.
   Each drawing explains the text next to it. Use: BPD.scene(lang,i), sample, problem, step, flow, frame. */
(function(){
"use strict";
/* A small drafting pen: every line is drawn slightly by hand, as SVG strings.
   Used for all the drawings on the page (and for the large sheet in the hero image). */
function Pen(seed, font) {
  let s = seed || 7, out = [];
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647, J = a => (R() - .5) * 2 * a, f = n => n.toFixed(1);
  const P = {
    font: font || 'inherit',
    raw(x) { out.push(x); return P },
    path(d, w, o = {}) {
      const op = (o.o ?? 1) * (.86 + R() * .14);
      out.push(`<path d="${d}" fill="${o.fill || 'none'}" stroke-width="${w || 1.4}" opacity="${op.toFixed(2)}"${o.dash ? ` stroke-dasharray="${o.dash}" class="da"` : ' pathLength="1" class="ln"'}/>`);
      return P;
    },
    L(x1, y1, x2, y2, w, o = {}) {
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, ov = o.ov ?? Math.min(5, len * .04), ux = (x2 - x1) / len, uy = (y2 - y1) / len, a = Math.min(1.1, len * .006);
      x1 -= ux * ov * R(); y1 -= uy * ov * R(); x2 += ux * ov * R(); y2 += uy * ov * R();
      const mx = (x1 + x2) / 2 + J(a), my = (y1 + y2) / 2 + J(a);
      return P.path(`M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`, w, o);
    },
    poly(pts, w, o = {}) { for (let i = 0; i < pts.length - (o.open ? 1 : 0); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; P.L(a[0], a[1], b[0], b[1], w, o) } return P },
    rect(x, y, w, h, sw, o) { return P.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], sw, o) },
    arc(cx, cy, r, a0, a1, w, o) {
      const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], a = p(a0), b = p(a1);
      return P.path(`M${f(a[0])} ${f(a[1])}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f(b[0])} ${f(b[1])}`, w, o);
    },
    circ(cx, cy, r, w, o) { const k = J(r * .02); return P.path(`M${f(cx - r)} ${f(cy)}A${r} ${f(r + k)} 0 1 1 ${f(cx + r)} ${f(cy)}A${r} ${f(r - k)} 0 1 1 ${f(cx - r)} ${f(cy + J(1))}`, w, o) },
    T(x, y, str, size, o = {}) {
      out.push(`<text x="${x}" y="${y}" font-size="${size || 16}" text-anchor="${o.a || 'middle'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''} class="tx" ${o.ltr ? 'direction="ltr"' : /[\u0600-\u06ff]/.test(str) ? 'direction="rtl"' : ''} opacity="${o.o || .95}">${str}</text>`); return P
    },
    /* double line wall with end caps */
    wall(x1, y1, x2, y2, t = 9, w = 2) {
      const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * t / 2, ny = (x2 - x1) / l * t / 2;
      P.L(x1 + nx, y1 + ny, x2 + nx, y2 + ny, w, { ov: 3 }); P.L(x1 - nx, y1 - ny, x2 - nx, y2 - ny, w, { ov: 3 });
      P.L(x1 + nx, y1 + ny, x1 - nx, y1 - ny, w, { ov: 1 }); return P.L(x2 + nx, y2 + ny, x2 - nx, y2 - ny, w, { ov: 1 });
    },
    win(x1, y1, x2, y2, t = 9) { P.wall(x1, y1, x2, y2, t, 1.1); return P.L(x1, y1, x2, y2, 1, { ov: 0 }) },
    door(x, y, r, a0, dir = 1) { const a = a0 * Math.PI / 180; P.L(x, y, x + r * Math.cos(a), y + r * Math.sin(a), 1.8, { ov: 0 }); return P.arc(x, y, r, a0, a0 + 90 * dir, .9) },
    arrow(x, y, a, k = 9) { a = a * Math.PI / 180; const q = b => `${f(x - k * Math.cos(a + b))} ${f(y - k * Math.sin(a + b))}`; return P.path(`M${q(.3)}L${f(x)} ${f(y)}L${q(-.3)}`, 1.3) },
    dim(x1, y1, x2, y2, label, size = 15, o = {}) {
      const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, n = (a + 90) * Math.PI / 180, e = o.ext ?? 9;
      P.L(x1, y1, x2, y2, .9, { ov: 0 }); P.arrow(x1, y1, a + 180); P.arrow(x2, y2, a);
      for (const [x, y] of [[x1, y1], [x2, y2]]) P.L(x - Math.cos(n) * e, y - Math.sin(n) * e, x + Math.cos(n) * e, y + Math.sin(n) * e, .9, { ov: 0 });
      if (label) P.T((x1 + x2) / 2 - Math.cos(n) * -(-size * .45) , (y1 + y2) / 2 - Math.sin(n) * (size * .45), label, size, { rot: a, ltr: 1 });
      return P;
    },
    hatch(x, y, w, h, gap = 8, sw = .8, o) { for (let k = gap; k < w + h; k += gap) { const x1 = x + Math.min(k, w), y1 = y + Math.max(0, k - w), x2 = x + Math.max(0, k - h), y2 = y + Math.min(k, h); P.L(x1, y1, x2, y2, sw, { ov: 0, o: .7, ...o }) } return P },
    dots(x, y, w, h, n) { let d = ''; for (let i = 0; i < n; i++) { const a = x + R() * w, b = y + R() * h, r = .5 + R() * 1.3; d += R() > .75 ? `M${f(a)} ${f(b)}l${f(3 + r)} ${f(J(2))}l${f(-2)} ${f(3)}z` : `M${f(a)} ${f(b)}h${f(r)}` } out.push(`<path d="${d}" fill="none" stroke-width="1.5" stroke-linecap="round" class="da" opacity=".85"/>`); return P },
    stairs(x, y, w, h, n, vert) { P.rect(x, y, w, h, 1.3); for (let i = 1; i < n; i++) vert ? P.L(x, y + h * i / n, x + w, y + h * i / n, 1, { ov: 0 }) : P.L(x + w * i / n, y, x + w * i / n, y + h, 1, { ov: 0 }); return P },
    bubble(x, y, t, r = 17) { P.circ(x, y, r, 1.4); return P.T(x, y + r * .36, t, r * 1.05, { ltr: 1 }) },
    leader(pts, w = 1.1) { const [a, b, c] = pts; P.path(`M${a}Q${b} ${c}`, w); const A = Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI; return P.arrow(c[0], c[1], A, 10) },
    R, J,
    svg(w, h, attr = '') { return `<svg viewBox="0 0 ${w} ${h}" ${attr} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${out.join('')}</svg>` },
    str() { return out.join('') }
  };
  return P;
}

let L = 'en';
const ar = () => L === 'ar';
/* services, in the order of the service pages: what each one does to a building */
const w2 = (a, e) => ar() ? a : e;
function tower(p, x, y, w, fl, h, done, cols = 3) {           // floors up to `done` are built, the rest dashed
  for (let k = 0; k < fl; k++) { const b = k < done, t = y - (k + 1) * h, o = b ? {} : { dash: '5 4' };
    p.L(x, t, x + w, t, b ? 2 : 1.1, o); for (let c = 0; c <= cols; c++) p.L(x + c * w / cols, t, x + c * w / cols, t + h, b ? 1.5 : 1, { ov: 0, ...o });
    if (b) for (let c = 0; c < cols; c++) p.hatch(x + c * w / cols + 4, t + 5, w / cols - 8, h - 9, 5, .8) }
  p.L(x - 8, y, x + w + 8, y, 2.2);
}
function coins(p, x, y, n) { for (let i = 0; i < n; i++) { p.path(`M${x - 13} ${y - i * 8}a13 4.5 0 0 0 26 0v-7a13 4.5 0 0 0 -26 0z`, 1.3); } p.path(`M${x - 13} ${y - n * 8 + 1}a13 4.5 0 0 0 26 0`, 1.3) }
function cal(p, x, y, day, w = 62) { p.rect(x, y, w, w * .92, 1.6); p.L(x, y + 14, x + w, y + 14, 1.4); [.25, .75].forEach(k => p.L(x + w * k, y - 5, x + w * k, y + 5, 2)); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, a = x + 9 + c * (w - 18) / 3, b = y + 24 + r * 12; i < day ? p.L(a - 3, b + 3, a + 3, b - 3, 1.2, { ov: 0 }) : i === day ? p.circ(a, b, 6, 2) : p.circ(a, b, 1, 1.2) } }
const FUR = [
  p => { for (let k = 0; k < 4; k++) { const y = 92 - k * 22; p.rect(8, y - 22, 54, 22, 1.5); p.L(64, y - 11, 196, y - 11, .8, { dash: '4 4' }); p.rect(74 + k * 27, y - 17, 38, 11, 1.8); if (k < 2) p.hatch(74 + k * 27, y - 17, 38, 11, 5, 1) } p.L(0, 92, 200, 92, 2.2) },
  p => { tower(p, 62, 94, 76, 5, 17, 3); p.L(20, 43, 160, 43, 2); p.arrow(146, 43, 180); p.T(178, 49, '60%', 18, { ltr: 1 }); p.dim(44, 94, 44, 43, '') },
  p => { [1, 3, 5, 8].forEach((n, i) => coins(p, 26 + i * 36, 90, n)); p.path('M6 78C60 66 110 34 160 6', 1.4, { dash: '6 5' }); p.L(0, 97, 196, 97, 2); p.T(180, 30, 'EGP', 15, { ltr: 1 }) },
  p => { cal(p, 4, 22, 4); cal(p, 134, 22, 10); p.L(74, 52, 124, 52, 2); p.arrow(126, 52, 0, 12); p.T(99, 42, '+21', 18, { ltr: 1 }) },
  p => { p.rect(38, 4, 124, 76, 2.2); p.L(100, 80, 100, 94, 2); p.L(74, 96, 126, 96, 2.4); p.arc(66, 38, 16, 180, 360, 2); p.L(66, 38, 75, 27, 2); p.path('M46 70C64 68 74 54 92 50', 2); [18, 30, 24, 42].forEach((h, i) => { p.rect(106 + i * 13, 70 - h, 8, h, 1.3) }); p.hatch(106, 52, 8, 18, 4, .8); p.hatch(119, 40, 8, 30, 4, .8) },
  p => { p.rect(52, 2, 104, 54, 2); [[60, 30], [78, 34], [102, 30], [120, 28]].forEach(([x, w], i) => p.rect(x, 9 + i * 11, w, 6, 1.3)); p.circ(26, 24, 8, 1.7); p.path('M14 64C14 42 20 36 26 36S38 42 38 64', 1.7); p.L(36, 44, 58, 34, 1.7); [70, 104, 138].forEach(x => { p.circ(x, 76, 7, 1.6); p.path(`M${x - 13} 100C${x - 12} 88 ${x - 6} 86 ${x} 86S${x + 12} 88 ${x + 13} 100`, 1.6) }) }];

const SMP = [
  p => { const r = [[10, 90], [70, 110], [150, 120], [210, 130], [300, 100]]; for (let i = 0; i < 6; i++) p.L(10 + i * 80, 4, 10 + i * 80, 128, .7, { o: .5 }); r.forEach(([x, w], i) => { p.rect(x, 14 + i * 23, w, 11, 1.6); if (i < 3) p.hatch(x, 14 + i * 23, w, 11, 5, 1); if (i) { const a = r[i - 1]; p.L(a[0] + a[1], 20 + (i - 1) * 23, a[0] + a[1] + 5, 20 + (i - 1) * 23, 1); } }); p.L(232, 0, 232, 132, 1.6, { dash: '7 5' }) },
  p => { p.L(20, 126, 410, 126, 1.5); p.L(20, 126, 20, 4, 1.5); p.path('M20 124C130 118 160 30 400 14', 1.6, { dash: '8 6' }); p.path('M20 125C120 121 150 72 240 56', 3); p.circ(240, 56, 4, 2); p.L(240, 8, 240, 126, 1, { dash: '4 5' }); p.T(300, 62, ar() ? 'فعلي' : 'Actual', 16); p.T(330, 46 - 32, ar() ? 'مخطط' : 'Planned', 16) },
  p => { p.L(20, 126, 410, 126, 1.5);[30, 48, 74, 98, 84, 58, 34].forEach((h, i) => { p.rect(34 + i * 53, 126 - h, 30, h, 1.5); if (i < 4) p.hatch(34 + i * 53, 126 - h, 30, h, 7, 1) }); p.path('M34 118C150 108 200 40 400 12', 2.4) },
  p => { p.rect(10, 20, 150, 14, 1.6); p.rect(160, 20, 110, 14, 1.6); p.rect(10, 74, 150, 14, 1.6); p.rect(160, 74, 90, 14, 1.6); p.hatch(160, 74, 90, 14, 6, 1.1); p.rect(250, 74, 110, 14, 1.6); p.L(270, 8, 270, 122, 1, { dash: '5 5' }); p.L(360, 62, 360, 122, 1, { dash: '5 5' }); p.dim(270, 112, 360, 112, '+21 d', 17); p.T(205, 66, ar() ? 'حدث التأخير' : 'Delay event', 16) },
  p => { [0, 1, 2].forEach(i => p.rect(8 + i * 136, 4, 126, 44, 1.5)); p.T(71, 34, '52%', 24); p.T(207, 34, '48%', 24); p.T(343, 34, '-4%', 24); p.rect(8, 58, 262, 72, 1.5); p.path('M20 120C90 116 130 78 258 68', 2.4); p.rect(280, 58, 126, 72, 1.5);[50, 90, 70].forEach((w, i) => p.L(292, 76 + i * 18, 292 + w, 76 + i * 18, 5, { ov: 0 })) },
  p => { [0, 1, 2].forEach(i => { p.rect(14 + i * 138, 8, 100, 116, 1.5);[28, 44, 60, 76].forEach((y, j) => p.L(26 + i * 138, y, 26 + i * 138 + [70, 58, 74, 44][(i + j) % 4], y, 1.2)); p.rect(26 + i * 138, 92, 20, 20, 1.3); p.path(`M${30 + i * 138} 102l5 6 9-14`, 2); if (i < 2) { p.L(118 + i * 138, 66, 146 + i * 138, 66, 1.2); p.arrow(146 + i * 138, 66, 0) } }) }];

const PROB = [
  p => { // schedule frozen at tender while the site moved on
    for (let i = 0; i < 7; i++) p.L(18 + i * 44, 30, 18 + i * 44, 138, .8, { o: .55, ov: 0 });
    [[18, 62], [52, 70], [92, 66], [136, 74], [188, 82]].forEach(([x, w], i) => p.rect(x, 38 + i * 20, w, 11, 1.7));
    p.L(40, 26, 40, 150, 1.6, { dash: '7 5' }); p.L(246, 26, 246, 150, 3); p.T(46, 18, w2('المناقصة', 'Tender'), 17); p.T(246, 18, w2('اليوم', 'Today'), 17);
    p.dim(40, 160, 246, 160, ''); p.T(143, 184, w2('بلا أي تحديث', 'No update since'), 17) },
  p => { // one building, two progress figures
    const y = 176, h = 15, x = 102, w = 96; for (let k = 0; k < 10; k++) { const b = k < 4, t = y - (k + 1) * h; const o = k < 6 ? {} : { dash: '5 4' }; p.L(x, t, x + w, t, k < 6 ? 1.8 : 1, o);[0, 1, 2, 3].forEach(c => p.L(x + c * 32, t, x + c * 32, t + h, k < 6 ? 1.3 : 1, { ov: 0, ...o })); if (b) p.hatch(x, t, w, h, 7, .9) }
    p.hatch(x, y - 4.5 * h, w, h / 2, 7, .9); p.L(40, y, 260, y, 2.6);
    p.L(20, y - 90, x + w, y - 90, 2.6); p.T(50, y - 126, w2('الموقع', 'Site'), 17); p.T(50, y - 99, '60%', 22, { ltr: 1 });
    p.L(x, y - 67, 282, y - 67, 2.6); p.T(258, y - 103, w2('التقرير', 'Report'), 17); p.T(258, y - 76, '45%', 22, { ltr: 1 });
    p.dim(214, y - 67, 214, y - 90, '', 12, { ext: 6 }); p.T(258, y - 32, w2('؟', '?'), 30) },
  p => { // late drawings push the work
    const sh = (x, y, d) => { const o = d ? { dash: '5 4' } : {}; p.rect(x, y, 38, 28, 1.6, o); if (!d) { p.rect(x + 6, y + 6, 16, 12, 1.1); p.L(x + 14, y + 6, x + 14, y + 18, 1); p.L(x + 24, y + 22, x + 34, y + 22, 1.4) } };
    sh(12, 30, 1); p.T(31, 20, w2('الموعد', 'Due'), 16); sh(112, 30); p.T(131, 20, w2('وصلت', 'Received'), 16); p.L(54, 44, 106, 44, 1.6); p.arrow(108, 44, 0);
    p.rect(50, 84, 104, 15, 1.5, { dash: '6 4' }); p.T(88, 77, w2('المخطط', 'Planned'), 16); p.T(222, 104, w2('الفعلي', 'Actual'), 16); p.L(131, 60, 131, 118, 1.4); p.arrow(131, 120, 90);
    p.rect(150, 114, 104, 15, 2.2); p.hatch(150, 114, 104, 15, 7, 1); p.L(131, 121, 148, 121, 1.4);
    p.L(154, 102, 154, 158, 1, { dash: '4 4' }); p.L(254, 132, 254, 158, 1); p.dim(154, 152, 254, 152, ''); p.T(204, 178, w2('تأخير بلا دليل', 'Delay, no evidence'), 17) },
  p => { // a thick report against one page
    for (let k = 0; k < 13; k++) { const y = 150 - k * 7, d = p.J(3); p.path(`M${24 + d} ${y}L${84 + d} ${y + 16}L${140 + d} ${y - 4}`, 1.4) } p.path('M24 66L84 82L140 62L82 48Z', 1.8); p.L(24, 66, 24, 150, 1.5); p.L(140, 62, 140, 146, 1.5); p.L(84, 82, 84, 166, 1.5);
    p.T(82, 34, w2('40 صفحة', '40 pages'), 18); p.L(156, 104, 190, 104, 2); p.arrow(193, 104, 0, 12);
    p.rect(206, 50, 82, 110, 2.2); p.T(247, 34, w2('صفحة واحدة', 'One page'), 17); p.rect(213, 58, 30, 20, 1.3); p.rect(251, 58, 30, 20, 1.3); p.path('M214 118C236 116 246 94 280 90', 2.2); p.L(213, 122, 281, 122, 1.2); [132, 142, 151].forEach((y, i) => { p.circ(217, y, 2.5, 1.5); p.L(226, y, 226 + [50, 38, 46][i], y, 1.4) }) }];
const STEP = [
  p => { p.rect(40, 50, 62, 112, 2.2); p.rect(47, 62, 48, 80, 1.2); p.circ(71, 152, 4, 1.5); p.circ(71, 88, 10, 1.6); p.path('M54 126C54 108 62 104 71 104S88 108 88 126', 1.6);
    p.path('M132 24H262V112H168L140 134L146 112H132Z', 2); tower(p, 158, 98, 46, 4, 15, 2, 2); p.T(234, 84, w2('؟', '?'), 42) },
  p => { p.rect(86, 16, 128, 150, 2.2); p.T(150, 42, w2('عرض السعر', 'Quote'), 19); p.L(104, 52, 196, 52, 1.4); p.T(166, 74, w2('نطاق العمل', 'Scope'), 15); [84, 94, 104].forEach((y, i) => p.L(102, y, 196 - i * 16, y, 1.2)); p.rect(100, 114, 100, 20, 1.5); p.T(150, 129, w2('السعر', 'Price'), 15); p.path('M112 154C120 140 124 160 130 148S142 158 152 147', 1.8); p.L(106, 158, 164, 158, 1); p.L(232, 138, 190, 156, 2.4); p.L(238, 146, 194, 160, 2.4); p.L(232, 138, 238, 146, 2); p.path('M190 156L182 161L194 160', 1.8) },
  p => { const d = [[w2('رسومات', 'Drawings'), 8], [w2('كميات', 'BOQ'), 80], [w2('العقد', 'Contract'), 152], [w2('البرنامج', 'Schedule'), 224]];
    d.forEach(([t, x], i) => { p.rect(x, 30, 62, 50, 1.8); p.T(x + 31, 20, t, 15); if (i === 0) { p.rect(x + 9, 38, 44, 32, 1.3); p.L(x + 31, 38, x + 31, 58, 1.2); p.L(x + 9, 58, x + 42, 58, 1.2) } if (i === 1) { [42, 54, 66].forEach(y => p.L(x, y, x + 62, y, 1)); p.L(x + 34, 30, x + 34, 80, 1) } if (i === 2) { [40, 49, 58].forEach(y => p.L(x + 9, y, x + 52, y, 1.2)); p.path(`M${x + 12} 72c6-9 9 5 14-3s8 4 14-2`, 1.5) } if (i === 3) [[8, 22], [20, 22], [34, 22]].forEach(([a, w], k) => p.rect(x + a, 38 + k * 12, w, 7, 1.3)); p.L(x + 31, 84, 150 + (x + 31 - 150) * .45, 108, 1.4) ; });
    p.arrow(150, 114, 90, 12); p.rect(84, 118, 132, 46, 2.4); p.T(150, 148, w2('برنامجك الجديد', 'New schedule'), w2(17, 15)) },
  p => { [2, 1, 0].forEach(k => p.poly([[46 + k * 9, 20 - k * 5 + 8], [150 + k * 9, 28 - k * 5], [150 + k * 9, 160 - k * 5], [46 + k * 9, 160 - k * 5]], k ? 1.1 : 2.2, k ? { o: .6 } : {})); p.rect(56, 40, 38, 24, 1.3); p.T(75, 58, '48%', 15, { ltr: 1 }); p.rect(102, 40, 38, 24, 1.3); p.T(121, 58, '52%', 15, { ltr: 1 }); p.path('M58 116C84 114 96 82 138 76', 2.4); p.L(56, 120, 140, 120, 1.3); [[56, 40], [76, 36], [98, 40]].forEach(([x, w], i) => p.rect(x, 128 + i * 9, w, 5, 1.2));
    [0, 1, 2].forEach(i => { const y = 44 + i * 40; p.rect(196, y - 12, 22, 22, 1.7); p.path(`M200 ${y - 2}l6 7 12-18`, 2.4); p.T(254, y + 5, w2('أسبوع ', 'Week ') + (i + 1), 16) }) }];

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('b-on'); io.unobserve(e.target) } }), { threshold: .2 });
const wrap = (p, w, h) => '<div class="b-draw">' + p.svg(w, h, 'direction="ltr" aria-hidden="true"') + '</div>';
window.BPD = {
  scene(l, i) { L = l; const p = Pen(20 + i); FUR[i](p); return p.svg(200, 104, 'direction="ltr" aria-hidden="true"') },
  sceneBig(l, i) { L = l; const p = Pen(20 + i); FUR[i](p); return wrap(p, 200, 104) },
  sample(l, i) { L = l; const p = Pen(60 + i); SMP[i](p); return wrap(p, 420, 134) },
  problem(l, i) { L = l; const p = Pen(80 + i); PROB[i](p); return wrap(p, 300, 192) },
  step(l, i) { L = l; const p = Pen(120 + i); STEP[i](p); p.dim(0, 196, 300, 196, '', 15, { ext: 7 }); p.circ(150, 196, 14, 1.4, { fill: '#213E92' }); p.T(150, 202, i + 1, 17); return wrap(p, 300, 212) },
  flow(l, names, tall) {
    L = l; const p = Pen(5), n = 4, W = tall ? 340 : 1000, H = tall ? 300 : 96;
    names.forEach((t, i) => {
      if (tall) { const y = 6 + i * 76; p.rect(50, y, 240, 46, i === 3 ? 3 : 1.7); p.T(170, y + 30, t, 21); if (i < 3) { p.L(170, y + 48, 170, y + 72, 1.5); p.arrow(170, y + 74, 90) } }
      else { const k = ar() ? n - 1 - i : i, x = 4 + k * 258; p.rect(x, 20, 214, 54, i === 3 ? 3 : 1.7); p.T(x + 107, 54, t, ar() ? 22 : 18); if (i < 3) { const a = ar() ? x - 4 : x + 218, b = ar() ? x - 38 : x + 252; p.L(a, 47, b, 47, 1.5); p.arrow(b, 47, ar() ? 180 : 0) } }
    });
    return wrap(p, W, H);
  },
  /* ruled sheet with cols x rows boxes */
  frame(W, H, m, cols, rows) {
    const p = Pen(11), rw = (W - 2 * m) / cols, rh = (H - 2 * m) / rows;
    p.rect(3, 3, W - 6, H - 6, 1.2); p.rect(m, m, W - 2 * m, H - 2 * m, 2.4);
    for (let c = 1; c < cols; c++) p.L(m + c * rw, m, m + c * rw, H - m, 1.5);
    for (let r = 1; r < rows; r++) p.L(m, m + r * rh, W - m, m + r * rh, 1.5);
    return p.svg(W, H, 'aria-hidden="true"');
  },
  /* lines draw themselves once, when the drawing comes into view */
  watch(el) { el.querySelectorAll('.b-draw').forEach(d => { if (calm || !io) return d.classList.remove('b-draw'); d.querySelectorAll('.ln').forEach((l, i) => l.style.setProperty('--d', Math.min(1.2, i * .012) + 's')); io.observe(d) }) }
};
})();
