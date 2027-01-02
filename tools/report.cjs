#!/usr/bin/env node
/*
 Sample weekly progress report (invented project, demo data only).
 Writes assets/report/blueprint-weekly-report-sample-{ar,en}.pdf and the page-one preview sample-{ar,en}.jpg.
 All figures come from the data below, so the two languages and the two pages always agree.

 Run:   node tools/report.cjs      (Node 18+, Playwright with Chromium, internet for Google Fonts)
*/
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'assets/report');

/* ---------- demo data ---------- */
const DAY = 864e5, D = s => Date.parse(s + 'T00:00Z');
const START = D('2026-03-01'), DATA = D('2026-12-31'), FINISH = D('2027-06-30');
/* weight, planned %, actual % last week, actual % now */
const TRADES = [
  [['الحفر والأساسات', 'Excavation and foundations'], 14, 100, 100, 100],
  [['الهيكل الخرساني', 'Concrete structure'], 28, 100, 92, 93],
  [['المباني والمحارة', 'Blockwork and plaster'], 14, 62, 49, 51],
  [['الأعمال الكهروميكانيكية', 'MEP works'], 22, 41, 32, 33],
  [['التشطيبات', 'Finishes'], 16, 12, 5, 6],
  [['الواجهات والأعمال الخارجية', 'Facade and external works'], 6, 10, 5, 5]];
/* floor: structure, blockwork and plaster, MEP (their averages match the table above) */
const FLOORS = [[['السادس', '6th'], 44, 0, 0], [['الخامس', '5th'], 100, 0, 0], [['الرابع', '4th'], 100, 26, 16], [['الثالث', '3rd'], 100, 45, 28],
  [['الثاني', '2nd'], 100, 62, 40], [['الأول', '1st'], 100, 80, 50], [['الأرضي', 'Ground'], 100, 95, 60], [['البدروم', 'Basement'], 100, 100, 70]];
const sum = k => TRADES.reduce((a, t) => a + t[1] * t[k] / 100, 0);
const PL = sum(2), PREV = sum(3), AC = sum(4), PLPREV = PL - 1.5;
const avg = k => Math.round(FLOORS.reduce((a, f) => a + f[k], 0) / FLOORS.length);
if (TRADES.reduce((a, t) => a + t[1], 0) !== 100 || avg(1) !== 93 || avg(2) !== 51 || avg(3) !== 33) throw new Error('demo data does not add up');
const PLAN = [0, 2, 5, 10, 16, 23, 31, 40, 48, 55.5, PL, 69, 76, 83, 90, 96, 100];
const ACT = [0, 2, 5, 9.5, 15, 22, 29.5, 37.5, 44.5, 50.5, AC];
/* delay event, owner, days late, days that moved the finish */
const DELAYS = [
  [['تأخر اعتماد رسومات حديد سقف الدور السادس', 'Late approval of 6th floor slab rebar drawings'], ['الاستشاري', 'Consultant'], 11, 11],
  [['توقف توريد الخرسانة الجاهزة', 'Ready-mix concrete supply stopped'], ['المقاول', 'Contractor'], 7, 7],
  [['تأخر توريد مجاري التكييف', 'Late delivery of air-conditioning ducts'], ['المقاول', 'Contractor'], 9, 0]];
const SLIP = DELAYS.reduce((a, d) => a + d[3], 0), FORE = FINISH + SLIP * DAY;
const LOOK = [
  [['حديد وصب سقف الدور السادس', '6th floor slab: rebar and pour'], '2027-01-05', '2027-01-12', 1],
  [['مباني الدور الخامس', '5th floor blockwork'], '2027-01-05', '2027-01-18', 0],
  [['محارة الدور الثاني', '2nd floor plaster'], '2027-01-02', '2027-01-14', 0],
  [['مجاري التكييف بالدور الثالث', '3rd floor ductwork'], '2027-01-06', '2027-01-20', 0],
  [['سيراميك حمامات الدور الأرضي', 'Ground floor bathroom tiling'], '2027-01-03', '2027-01-16', 0]];
const LA0 = D('2027-01-01'), LADAYS = 21;

function html(l, img) {
  const ar = l === 'ar', x = p => p[ar ? 0 : 1], w = (a, e) => ar ? a : e, pc = v => '\u2066' + v + '%\u2069', n1 = v => pc(v.toFixed(1));
  const MA = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], ME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dt = (t, y = 1) => { const d = new Date(t); return d.getUTCDate() + ' ' + (ar ? MA : ME)[d.getUTCMonth()] + (y ? ' ' + d.getUTCFullYear() : '') };
  const week = Math.ceil(((DATA - START) / DAY + 1) / 7);
  const C = '#1C3A8C', G = '#7C8DB8', R = '#B3261E';

  /* S-curve: time runs left to right in both languages */
  const W = 700, H = 284, x0 = 40, x1 = 690, y0 = 248, y1 = 14, X = m => x0 + (x1 - x0) * m / 17, Y = v => y0 - (y0 - y1) * v / 100;
  const line = a => a.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const T = (a, b, s, o = '') => `<text x="${a}" y="${b}" ${o}>${s}</text>`;
  const XF = m => 16 + SLIP / 31;
  let curve = '';
  for (const v of [0, 25, 50, 75, 100]) curve += `<path d="M${x0} ${Y(v)}H${x1}" stroke="#D5DEF0"/>` + T(x0 - 6, Y(v) + 3.5, v + '%', 'text-anchor="end" class="s" direction="ltr"');
  for (let m = 1; m <= 17; m++) { const d = new Date(Date.UTC(2026, 1 + m, 1)); curve += T(X(m - .5), y0 + 15, (ar ? MA : ME)[d.getUTCMonth()], 'text-anchor="middle" class="s"' + (ar ? ' style="font-size:8px"' : '')); }
  curve += T(X(5), y0 + 30, '2026', 'text-anchor="middle" class="s"') + T(X(13.5), y0 + 30, '2027', 'text-anchor="middle" class="s"') + `<path d="M${X(10)} ${y0}V${y0 + 32}" stroke="#D5DEF0"/>`;
  const last = X(XF());
  curve += `<path d="${line(PLAN)}" fill="none" stroke="${G}" stroke-width="1.8" stroke-dasharray="6 4"/>` +
    `<path d="M${X(10)} ${Y(AC)}C${X(12.2)} ${Y(70)} ${X(15)} ${Y(97)} ${last} ${Y(100)}" fill="none" stroke="${C}" stroke-width="1.6" stroke-dasharray="1.5 4" stroke-linecap="round"/>` +
    `<path d="${line(ACT)}" fill="none" stroke="${C}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M${X(10)} ${y1 - 4}V${y0}" stroke="${C}"/>` +
    `<circle cx="${X(10)}" cy="${Y(AC)}" r="4.5" fill="${C}"/><circle cx="${X(10)}" cy="${Y(PL)}" r="4" fill="#fff" stroke="${G}" stroke-width="1.8"/>` +
    T(X(10) - 9, Y(PL) - 7, w('مخطط ', 'Planned ') + n1(PL), 'text-anchor="' + (ar ? 'start' : 'end') + '" class="m" fill="#56689A"') +
    T(X(10) + 10, Y(AC) + 15, w('فعلي ', 'Actual ') + n1(AC), 'text-anchor="' + (ar ? 'end' : 'start') + '" class="b"') +
    T(X(10) + 6, y1 + 3, w('تاريخ البيانات', 'Data date'), 'text-anchor="' + (ar ? 'end' : 'start') + '" class="s"') +
    T(X(13.1), Y(67), w('المتوقع', 'Forecast'), 'text-anchor="middle" class="m"') ;

  /* building: each floor split in three, filled by progress */
  const bw = 78, fh = 23, bx = ar ? 6 : 66, cols = [[1, w('الهيكل', 'Structure')], [2, w('المباني', 'Blockwork')], [3, w('كهروميكانيكا', 'MEP')]];
  let bld = '';
  cols.forEach((c, i) => { const k = ar ? 2 - i : i; bld += T(bx + k * bw + bw / 2, 12, c[1], 'text-anchor="middle" class="m"') });
  FLOORS.forEach((f, r) => { const y = 20 + r * fh;
    cols.forEach((c, i) => { const k = ar ? 2 - i : i, v = f[c[0]], q = (bw - 4) * v / 100, a = bx + k * bw + 2;
      bld += `<rect x="${a}" y="${y + 2}" width="${bw - 4}" height="${fh - 4}" fill="#fff" stroke="#B9C6E4"/><rect x="${ar ? a + bw - 4 - q : a}" y="${y + 2}" width="${q}" height="${fh - 4}" fill="${v === 100 ? '#1C3A8C' : '#9DB4E6'}"/>` +
        T(a + bw / 2 - 2, y + 15.5, v + '%', `text-anchor="middle" class="s" fill="${v === 100 ? '#fff' : '#1B2F6E'}" direction="ltr"`) });
    bld += T(ar ? bx + 3 * bw + 8 : bx - 8, y + 15.5, x(f[0]), 'text-anchor="end" class="m"') });
  bld += `<path d="M${bx - 4} ${20 + 7 * fh}H${bx + 3 * bw + 4}" stroke="${C}" stroke-width="2.4"/>`;

  /* three-week look-ahead */
  const gx = 4, gw = 440, gp = t => gx + gw * (t - LA0) / DAY / LADAYS;
  let la = '';
  for (let k = 0; k < 3; k++) { const a = LA0 + k * 7 * DAY; la += `<path d="M${gp(a)} 0V146" stroke="#D5DEF0"/>` + T(gp(a) + gw / 6, 11, dt(a, 0) + ' – ' + dt(a + 6 * DAY, 0), 'text-anchor="middle" class="s"') }
  la += `<path d="M${gx + gw} 0V146" stroke="#D5DEF0"/>`;
  LOOK.forEach((q, i) => { const a = gp(D(q[1])), b = gp(D(q[2]) + DAY), y = 20 + i * 25.4; la += `<rect x="${a}" y="${y + 4}" width="${b - a}" height="14" fill="${q[3] ? R : C}"/>` });

  const kpi = (k, v, s, bad) => `<div><span>${k}</span><b${bad ? ' class="bad"' : ''}>${v}</b><small>${s}</small></div>`;
  const head = `<header><div class="br"><img src="${img}"><i>BLUE<em>PRINT</em></i></div><div class="tag">${w('نموذج ببيانات تجريبية · مشروع غير حقيقي', 'Sample with demo data · not a real project')}</div></header>`;
  const foot = p => `<footer><span>${w('هذا نموذج يوضح شكل التقرير. كل الأسماء والأرقام والتواريخ فيه تجريبية.', 'This sample shows what the report looks like. Every name, figure and date in it is made up.')}</span><span dir="ltr">blueprintegypt.com</span><span>${w('صفحة ', 'Page ')}${p}${w(' من ', ' of ')}2</span></footer>`;
  const li = a => '<ul>' + a.map(s => `<li>${s}</li>`).join('') + '</ul>';

  return `<!doctype html><html lang="${l}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${w('نموذج تقرير التقدم الأسبوعي · Blueprint', 'Sample weekly progress report · Blueprint')}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Playpen+Sans+Arabic:wght@400&family=Architects+Daughter&display=block" rel="stylesheet">
<style>
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:${ar ? '400 11.6px/1.65' : '400 11px/1.55'} ${ar ? '"IBM Plex Sans Arabic",' : ''}Inter,sans-serif;color:#1B2F6E;-webkit-print-color-adjust:exact;width:210mm}
.p{width:210mm;height:297mm;padding:11mm 14mm 10mm;display:flex;flex-direction:column;position:relative;break-after:page;background:#fff;overflow:hidden}.p:last-child{break-after:auto}
.p:before{content:"";position:absolute;inset:5mm;border:1.2px solid #1C3A8C;pointer-events:none}
header{display:flex;justify-content:space-between;align-items:center;padding-bottom:9px;border-bottom:1.2px solid #1C3A8C}
.br{display:flex;align-items:center;gap:9px;direction:ltr}.br img{height:30px}.br i{font:800 16px Montserrat;letter-spacing:.04em}.br em{font-style:normal;color:#2563EB}
.tag{background:#1C3A8C;color:#fff;padding:5px 12px;font-weight:600;font-size:11.5px}
.ti{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:13px 0 9px}
h1{font:400 ${ar ? 25 : 26}px/1.3 ${ar ? '"Playpen Sans Arabic"' : '"Architects Daughter"'},cursive;color:#1C3A8C}
.me{font-size:11px;color:#3D4F80;text-align:end}
.say{background:#EEF3FC;padding:11px 15px;font-weight:600;font-size:${ar ? 15 : 14}px;line-height:1.6;color:#16286F}
.k{display:grid;grid-template-columns:repeat(4,1fr);border:1.2px solid #1C3A8C;margin:13px 0}.k div{padding:9px 13px;border-inline-start:1.2px solid #1C3A8C}.k div:first-child{border:0}
.k span,.k small{display:block;color:#3D4F80;font-size:10.8px}.k b{display:block;font:700 21px/1.45 Inter,"IBM Plex Sans Arabic"}.bad{color:${R}}
h2{font-size:13.5px;font-weight:700;color:#1C3A8C;margin:0 0 5px}
svg{display:block;width:100%;height:auto;font-family:"IBM Plex Sans Arabic",Inter,sans-serif;fill:#1B2F6E}svg path{fill:none}svg .s{font-size:9.5px}svg .m{font-size:11px;font-weight:500}svg .b{font-size:12.5px;font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:13px 0 14px}
li{list-style:none;position:relative;padding-inline-start:14px;margin-top:3px}li:before{content:"";position:absolute;inset-inline-start:0;top:.8em;width:8px;border-top:1.4px solid #1C3A8C}
table{width:100%;border-collapse:collapse}th{text-align:start;font-weight:600;font-size:10.6px;color:#3D4F80;border-bottom:1.2px solid #1C3A8C;padding:4px 8px 4px}td{padding:7.5px 8px;border-bottom:1px solid #D5DEF0;vertical-align:top}
td.n,th.n{text-align:center;white-space:nowrap}td.n{font-family:Inter,"IBM Plex Sans Arabic"}tr.t td{font-weight:700;border-bottom:0;background:#EEF3FC}
.dec{border:2px solid #1C3A8C;padding:11px 13px 6px}.dec td:first-child{font-weight:600}.dec tr:last-child td{border:0}
.r2{display:grid;grid-template-columns:318px 1fr;gap:24px;margin:18px 0 26px}
.la{display:grid;grid-template-columns:1fr 448px;gap:10px}.la ol{list-style:none;padding-top:19px}.la ol li{height:25.4px;margin:0;padding:0;line-height:24px}.la ol li:before{display:none}
.note{color:#3D4F80;font-size:10.8px;margin-top:6px}.cr{display:inline-block;width:18px;height:8px;background:${R};margin-inline-end:5px}
footer{margin-top:auto;display:flex;justify-content:space-between;gap:16px;border-top:1.2px solid #1C3A8C;padding-top:7px;font-size:9.8px;color:#3D4F80}
</style></head><body>
<section class="p">${head}
<div class="ti"><div><h1>${w('تقرير التقدم الأسبوعي', 'Weekly progress report')}</h1><div>${w('مشروع تجريبي: مبنى إداري (بدروم وأرضي و6 أدوار)', 'Demo project: office building (basement, ground and 6 floors)')}</div></div>
<div class="me">${w('الأسبوع ', 'Week ')}${week}<br>${w('تاريخ البيانات: ', 'Data date: ')}${dt(DATA)}</div></div>
<p class="say">${w(`التسليم المتوقع متأخر ${SLIP} يومًا عن موعد العقد، والسبب الأكبر اعتماد رسومات سقف الدور السادس. نحتاج إلى ثلاثة قرارات حتى لا يزيد التأخير.`, `Handover is forecast ${SLIP} days after the contract date, mainly because the 6th floor slab drawings are not approved. Three decisions are needed to stop the delay growing.`)}</p>
<div class="k">${kpi(w('التقدم الفعلي', 'Actual progress'), n1(AC), w('المخطط ', 'Planned ') + n1(PL))}${kpi(w('هذا الأسبوع', 'This week'), '<span dir="ltr" style="all:unset">+' + n1(AC - PREV) + '</span>', w('المخطط ', 'Planned ') + n1(PL - PLPREV), 1)}${kpi('SPI', (AC / PL).toFixed(2), w('الفعلي ÷ المخطط', 'Actual ÷ planned'), 1)}${kpi(w('التسليم المتوقع', 'Forecast handover'), dt(FORE), w('العقد: ', 'Contract: ') + dt(FINISH), 1)}</div>
<h2>${w('التقدم التراكمي: المخطط مقابل الفعلي', 'Cumulative progress: planned against actual')}</h2>
<svg viewBox="0 0 ${W} ${H}" direction="${ar ? 'rtl' : 'ltr'}">${curve}</svg>
<div class="two"><div><h2>${w('ما الذي تغيّر', 'What changed')}</h2>${li(ar ? ['اكتملت أعمدة الدور السادس، وبقي السقف.', 'انتهت محارة البدروم وتقدمت مباني الدور الرابع.', `تحرك التسليم المتوقع من ${dt(FORE - 3 * DAY, 0)} إلى ${dt(FORE, 0)} بعد توقف توريد الخرسانة 3 أيام.`] : ['6th floor columns are complete; the slab remains.', 'Basement plaster is finished and 4th floor blockwork moved on.', `Forecast handover moved from ${dt(FORE - 3 * DAY, 0)} to ${dt(FORE, 0)} after concrete supply stopped for 3 days.`])}</div>
<div><h2>${w('ما المتأخر', 'What is late')}</h2>${li(ar ? ['سقف الدور السادس، وهو على المسار الحرج: أي يوم تأخير فيه يؤخر التسليم يومًا.', `المباني والمحارة: ${pc(TRADES[2][4])} مقابل ${pc(TRADES[2][2])} مخطط.`, `الأعمال الكهروميكانيكية: ${pc(TRADES[3][4])} مقابل ${pc(TRADES[3][2])} مخطط.`] : ['6th floor slab, on the critical path: each day lost here moves handover by a day.', `Blockwork and plaster: ${pc(TRADES[2][4])} against ${pc(TRADES[2][2])} planned.`, `MEP works: ${pc(TRADES[3][4])} against ${pc(TRADES[3][2])} planned.`])}</div></div>
<div class="dec"><h2>${w('ما يحتاج قرارًا', 'What needs a decision')}</h2><table><tr><th>${w('القرار', 'Decision')}</th><th>${w('من يقرر', 'Who decides')}</th><th>${w('آخر موعد', 'By')}</th><th>${w('إذا تأخر القرار', 'If it is late')}</th></tr>
${(ar ? [['اعتماد رسومات حديد سقف الدور السادس', 'الاستشاري', D('2027-01-04'), 'يتأخر التسليم يومًا عن كل يوم.'], ['الموافقة على مورد خرسانة بديل', 'إدارة المشروع', D('2027-01-05'), 'قد يتكرر توقف الصب.'], ['اختيار رخام المدخل', 'المالك', D('2027-01-14'), 'مدة التوريد 8 أسابيع، وتتأخر تشطيبات المدخل.']] : [['Approve 6th floor slab rebar drawings', 'Consultant', D('2027-01-04'), 'Handover moves a day for every day lost.'], ['Agree a second concrete supplier', 'Project management', D('2027-01-05'), 'Pours may stop again.'], ['Choose the entrance marble', 'Owner', D('2027-01-14'), 'Delivery takes 8 weeks, so entrance finishes slip.']]).map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td style="white-space:nowrap">${dt(r[2])}</td><td>${r[3]}</td></tr>`).join('')}</table></div>
${foot(1)}</section>

<section class="p">${head}
<div class="r2"><div><h2>${w('أين وصل المبنى', 'Where the building stands')}</h2><svg viewBox="0 0 ${ar ? 306 : 306} 208" direction="${ar ? 'rtl' : 'ltr'}">${bld}</svg><p class="note">${w('الأزرق الداكن: عمل مكتمل.', 'Dark blue: work complete.')}</p></div>
<div><h2>${w('التقدم حسب البند', 'Progress by trade')}</h2><table><tr><th>${w('البند', 'Trade')}</th><th class="n">${w('الوزن', 'Weight')}</th><th class="n">${w('مخطط', 'Planned')}</th><th class="n">${w('فعلي', 'Actual')}</th><th class="n">${w('الفرق', 'Gap')}</th></tr>
${TRADES.map(t => `<tr><td>${x(t[0])}</td><td class="n">${t[1]}%</td><td class="n">${t[2]}%</td><td class="n">${t[4]}%</td><td class="n${t[4] < t[2] ? ' bad' : ''}" dir="ltr">${t[4] - t[2] || 0}%</td></tr>`).join('')}
<tr class="t"><td>${w('الإجمالي الموزون', 'Weighted total')}</td><td class="n">100%</td><td class="n">${n1(PL)}</td><td class="n">${n1(AC)}</td><td class="n bad" dir="ltr">${n1(AC - PL)}</td></tr></table></div></div>
<h2>${w('سجل التأخيرات', 'Delay register')}</h2>
<table><tr><th>${w('الحدث', 'Event')}</th><th>${w('المسؤولية', 'Responsibility')}</th><th class="n">${w('مدة التأخير', 'Days late')}</th><th class="n">${w('الأثر على التسليم', 'Effect on handover')}</th></tr>
${DELAYS.map(d => `<tr><td>${x(d[0])}</td><td>${x(d[1])}</td><td class="n">${d[2]}</td><td class="n">${d[3] || w('لا أثر: فائض 14 يومًا', 'None: 14 days of float')}</td></tr>`).join('')}
<tr class="t"><td colspan="3">${w('إجمالي الأثر على موعد التسليم (بالأيام)', 'Total effect on handover (days)')}</td><td class="n bad">${SLIP}</td></tr></table>
<p class="note" style="margin-bottom:28px">${w('يُرسل إخطار بالتأخير الأول إلى الاستشاري وفق شروط العقد، ويُحفظ مع سجلات الموقع.', 'Notice of the first delay goes to the consultant under the contract terms and is filed with the site records.')}</p>
<h2>${w('خطة الأسابيع الثلاثة القادمة', 'Three-week look-ahead')}</h2>
<div class="la"><ol>${LOOK.map(q => `<li>${x(q[0])}</li>`).join('')}</ol><svg viewBox="0 0 448 148" direction="${ar ? 'rtl' : 'ltr'}">${la}</svg></div>
<p class="note"><i class="cr"></i>${w('على المسار الحرج. يبدأ العمل في السقف بعد اعتماد الرسومات في 4 يناير.', 'On the critical path. Slab work starts once the drawings are approved on 4 January.')}</p>
<div class="dec" style="margin-top:24px;padding-bottom:12px"><h2>${w('كيف نقيس التقدم', 'How progress is measured')}</h2><p>${w('لكل بند وزن متفق عليه قبل البدء. يسجل مهندس الموقع الكميات المنفذة، ويراجعها مدير الإنشاءات، ثم يعتمدها التخطيط. الرقم المعتمد وحده يدخل التقرير.', 'Each trade has a weight agreed at the start. The site engineer records installed quantities, the construction manager reviews them, then planning approves them. Only approved figures enter the report.')}</p></div>
${foot(2)}</section></body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const img = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'assets/logo-mark.png')).toString('base64');
  const b = await chromium.launch();
  for (const l of ['ar', 'en']) {
    const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    await p.setContent(html(l, img), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.p')].map(s => { const f = s.querySelector('footer'), q = f.previousElementSibling; return Math.round(f.getBoundingClientRect().top - q.getBoundingClientRect().bottom) }));
    console.log(l, 'space left above the footer, px:', over.join(', '));
    if (over.some(v => v < 6)) throw new Error('content does not fit the page');
    await p.pdf({ path: path.join(OUT, `blueprint-weekly-report-sample-${l}.pdf`), preferCSSPageSize: true, printBackground: true });
    await p.locator('.p').first().screenshot({ path: path.join(OUT, `sample-${l}.jpg`), type: 'jpeg', quality: 82 });
    if (process.env.PAGE2) await p.locator('.p').nth(1).screenshot({ path: process.env.PAGE2 + l + '.png' });
    await p.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
