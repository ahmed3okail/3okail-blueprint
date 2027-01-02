#!/usr/bin/env node
/*
 Blueprint site build.

 The English pages in the repository root are the source. Text lives in the page scripts and in
 assets/site.js, and the browser fills it in. This script opens every page in a headless browser and
 writes the filled-in text back into the HTML, so search engines and link previews see the real content:

   - root *.html  English, rewritten in place (safe to run again and again)
   - ar/*.html    Arabic copy of each page, generated (do not edit by hand)
   - assets/og/   1200x630 share image for each page and language
   - sitemap.xml  every page in both languages, with hreflang alternates

 Run it after any change to page text:   node tools/build.cjs
 Needs Node 18+ and Playwright with Chromium (npm i -g playwright && npx playwright install chromium).
*/
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://blueprintegypt.com/';
const OG_V = 2;   /* raise it when the share images change, so LinkedIn and others fetch them again */

/* snap: also save the HTML that page scripts generate (cards, lists). Off for the interactive tools,
   whose markup is rebuilt from their own state. */
const CONTENT = ['index.html', 'about.html', 'app.html', 'articles.html', 'resources.html',
  'planning-scheduling.html', 'progress-reporting.html', 'cost-control.html', 'delay-claims.html',
  'dashboards.html', 'planning-training.html',
  'article-tender.html', 'article-boq.html', 'article-tia.html', 'article-evm.html', 'article-logic.html',
  'privacy.html', 'terms.html'];
const TOOLS = ['evm.html', 'delay.html', 'tender.html', 'logic.html'];
const PAGES = CONTENT.map(f => ({ file: f, snap: true }))
  .concat(TOOLS.map(f => ({ file: f, snap: false })))
  .concat([{ file: '404.html', snap: true, enOnly: true }]);

const KICK = {
  service: { en: 'Service', ar: 'خدمة' }, articles: { en: 'Insights', ar: 'مقالات' },
  evm: { en: 'Free tool', ar: 'أداة مجانية' }, delay: { en: 'Free tool', ar: 'أداة مجانية' },
  tender: { en: 'Free tool', ar: 'أداة مجانية' }, logic: { en: 'Free tool', ar: 'أداة مجانية' },
  resources: { en: 'Resources', ar: 'الموارد' }, about: { en: 'About us', ar: 'من نحن' },
  app: { en: 'Product', ar: 'منتج' }, legal: { en: 'Legal', ar: 'قانوني' },
  home: { en: 'Engineering Meets Technology', ar: 'الهندسة تلتقي بالتكنولوجيا' }
};

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.json': 'application/json' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      let f = path.join(ROOT, p);
      if (!path.extname(f) && fs.existsSync(f + '.html')) f += '.html';
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

/* clean addresses: GitHub Pages serves /about from about.html */
const urlFor = (file, lang) => SITE + (lang === 'ar' ? 'ar/' : '') + (file === 'index.html' ? '' : file.replace(/\.html$/, ''));
const ogName = (file, lang) => file.replace(/\.html$/, '') + '-' + lang + '.jpg';

/* runs inside the page: copy the rendered text into a parsed copy of the source HTML */
function fill(a) {
  const doc = new DOMParser().parseFromString(a.raw, 'text/html');
  const live = document;
  const ar = a.lang === 'ar';
  doc.documentElement.lang = a.lang;
  doc.documentElement.dir = ar ? 'rtl' : 'ltr';
  doc.title = live.title;

  for (const attr of ['data-i', 'data-h']) {
    const seen = {};
    doc.querySelectorAll('[' + attr + ']').forEach(el => {
      const k = el.getAttribute(attr), n = seen[k] = (seen[k] || 0) + 1;
      const src = live.querySelectorAll('[' + attr + '="' + CSS.escape(k) + '"]')[n - 1];
      if (!src) return;
      if (attr === 'data-i') el.textContent = src.textContent; else el.innerHTML = src.innerHTML;
    });
  }
  doc.querySelectorAll('[id]').forEach(el => {
    const src = live.getElementById(el.id);
    if (!src) return;
    const always = el.id === 'nav' || el.id === 'foot' || el.id === 'langBtn';
    if (!always && !a.snap) return;
    if ((always || el.innerHTML.trim() === '' || el.hasAttribute('data-pre')) && src.innerHTML.trim() !== '') {
      el.innerHTML = src.innerHTML;
      if (!always) el.setAttribute('data-pre', '');
    }
    if (a.snap) {
      if (src.hidden !== el.hidden) el.hidden = src.hidden;
      if (el.tagName === 'A' && src.getAttribute('href')) el.setAttribute('href', src.getAttribute('href'));
    }
  });
  if (a.snap) {
    const l = live.querySelectorAll('a.s-book');
    const q = live.querySelectorAll('.s-rep');
    doc.querySelectorAll('.s-rep').forEach((el, i) => { if (q[i]) el.setAttribute('href', q[i].getAttribute('href')); });
    doc.querySelectorAll('img[id]').forEach(el => { const m = live.getElementById(el.id); if (m && m.getAttribute('src')) { el.setAttribute('src', m.getAttribute('src')); el.alt = m.alt; } });
    doc.querySelectorAll('a.s-book').forEach((el, i) => { if (l[i]) el.setAttribute('href', l[i].getAttribute('href')); });
  }
  /* drawing-style labels (.no) carry their English text in data-en */
  const nl = live.querySelectorAll('.no,.no-l'), nr = doc.querySelectorAll('.no,.no-l');
  if (nl.length === nr.length) nr.forEach((el, i) => { el.textContent = nl[i].textContent; if (nl[i].dataset.en) el.dataset.en = nl[i].dataset.en; });

  /* head: description, canonical, hreflang, Open Graph, Twitter */
  const H = doc.head;
  H.querySelectorAll('link[rel=canonical],link[rel=alternate][hreflang],meta[property^="og:"],meta[name^="twitter:"]').forEach(e => e.remove());
  let md = H.querySelector('meta[name=description]');
  if (!md) { md = doc.createElement('meta'); md.name = 'description'; H.querySelector('title').after(md); }
  let desc = md.getAttribute('content') || '';
  if (ar || !desc) {
    const p = [...live.querySelectorAll('main .h-lead, main .lead, main p, main .article')].map(e => e.textContent.trim().replace(/\s+/g, ' ')).find(t => t.length > 40) || '';
    desc = p.length > 160 ? p.slice(0, 157).replace(/\s+\S*$/, '') + '…' : p;
  }
  md.setAttribute('content', desc);
  const parts = live.title.split(' · ');
  const title = parts.length > 2 ? parts[0] + ' · Blueprint' : live.title;
  const tags = [];
  const add = (tag, at) => { const e = doc.createElement(tag); for (const k in at) e.setAttribute(k, at[k]); tags.push(e); };
  if (!a.enOnly) {
    add('link', { rel: 'canonical', href: a.url[a.lang] });
    add('link', { rel: 'alternate', hreflang: 'en', href: a.url.en });
    add('link', { rel: 'alternate', hreflang: 'ar', href: a.url.ar });
    add('link', { rel: 'alternate', hreflang: 'x-default', href: a.url.en });
    add('meta', { property: 'og:url', content: a.url[a.lang] });
  }
  add('meta', { property: 'og:type', content: a.file.startsWith('article-') ? 'article' : 'website' });
  add('meta', { property: 'og:site_name', content: 'Blueprint' });
  add('meta', { property: 'og:title', content: title });
  add('meta', { property: 'og:description', content: desc });
  add('meta', { property: 'og:image', content: a.ogImg });
  add('meta', { property: 'og:image:width', content: '1200' });
  add('meta', { property: 'og:image:height', content: '630' });
  add('meta', { property: 'og:locale', content: ar ? 'ar_EG' : 'en_US' });
  if (!a.enOnly) add('meta', { property: 'og:locale:alternate', content: ar ? 'en_US' : 'ar_EG' });
  add('meta', { name: 'twitter:card', content: 'summary_large_image' });
  add('meta', { name: 'twitter:title', content: title });
  add('meta', { name: 'twitter:description', content: desc });
  add('meta', { name: 'twitter:image', content: a.ogImg });
  let at = md;
  tags.forEach(e => { at.after(e); at = e; });
  /* one element per line in <head>, so repeated builds give identical files */
  [...H.childNodes].forEach(n => { if (n.nodeType === 3 && !n.textContent.trim()) n.remove(); });
  [...H.children].forEach(e => e.before(doc.createTextNode('\n')));
  H.append(doc.createTextNode('\n'));
  const B = doc.body;
  while (B.lastChild && B.lastChild.nodeType === 3 && !B.lastChild.textContent.trim()) B.lastChild.remove();
  B.append(doc.createTextNode('\n'));

  const page = live.body.getAttribute('data-page');
  const h1 = (live.querySelector('h1') || {}).textContent || '';
  return { html: '<!doctype html>\n' + doc.documentElement.outerHTML + '\n', title, h1: h1.trim(), page };
}

/* share image: the page title on a blueprint sheet, next to the drawing that explains that page.
   DRAW: page -> drawing in assets/drawings.js. Pages not listed (home, about, legal) show the site's main sheet. */
const DRAW = {
  'planning-scheduling': ['scene', 0], 'progress-reporting': ['scene', 1], 'cost-control': ['scene', 2], 'delay-claims': ['scene', 3], 'dashboards': ['scene', 4], 'planning-training': ['scene', 5],
  'evm': ['sample', 1], 'article-evm': ['sample', 1], 'delay': ['sample', 3], 'article-tia': ['sample', 3], 'tender': ['sample', 0], 'article-tender': ['scene', 0], 'article-boq': ['step', 2],
  'logic': ['sample', 0], 'article-logic': ['sample', 0], 'app': ['flow', 0], 'resources': ['scene', 4], 'articles': ['problem', 3]
};
/* fuller titles where the page title is a single word */
const OG_TITLE = {
  app: { en: 'Injaz: from site progress to management report', ar: 'إنجاز: من تقدم الموقع إلى تقرير الإدارة' },
  resources: { en: 'Free tools and guides for planning teams', ar: 'أدوات وأدلة مجانية لفرق التخطيط' },
  articles: { en: 'Practical notes on planning and project controls', ar: 'مقالات عملية في التخطيط ومراقبة المشروعات' }
};
const FLOW = { en: ['Site engineer', 'Construction manager', 'Planning', 'Report'], ar: ['مهندس الموقع', 'مدير الإنشاءات', 'التخطيط', 'التقرير'] };
function ogHtml(o) {
  const ar = o.lang === 'ar';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  o.title = (OG_TITLE[o.page] || {})[o.lang] || o.title;
  const d = DRAW[o.page], size = (o.title.length > 62 ? 46 : o.title.length > 38 ? 54 : 64) * (ar ? .94 : 1);
  return `<!doctype html><html lang="${o.lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><base href="${o.base}">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600&family=Montserrat:wght@800&family=IBM+Plex+Sans+Arabic:wght@500;600&family=Playpen+Sans+Arabic:wght@400&family=Architects+Daughter&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;color:#EDF3FF;background:#213E92 url(assets/print/paper.jpg);font-family:${ar ? "'IBM Plex Sans Arabic'," : ''}Inter,sans-serif}
.sheet{position:absolute;inset:0;background:url(assets/print/sheet-wide-${o.lang}.jpg) ${ar ? '0% 42%' : '12% 42%'}/1500px auto;-webkit-mask:linear-gradient(#000 26%,transparent 56%)}
.fr{position:absolute;inset:22px;border:2.5px solid #EDF3FF}.fr:before{content:"";position:absolute;inset:-9px;border:1px solid rgba(226,236,255,.55)}
.tx{position:absolute;inset-inline-start:72px;width:${d ? 590 : 1050}px;${d ? 'top:62px;bottom:118px;display:flex;align-items:center' : 'bottom:124px'}}
h1{font:400 ${d ? size : 60}px/1.34 ${ar ? "'Playpen Sans Arabic'" : "'Architects Daughter'"},cursive;text-wrap:balance}
.dr{position:absolute;inset-inline-end:72px;top:60px;bottom:118px;width:430px;display:flex;align-items:center}
.dr>*{width:100%}.dr svg{display:block;width:100%;overflow:visible;font-family:'Architects Daughter','Playpen Sans Arabic',cursive}${d && d[0] === 'step' ? '.dr svg{overflow:hidden!important}' : ''}.dr svg .tx{position:static;fill:currentColor;stroke:none}
.ti{position:absolute;inset-inline:22px;bottom:22px;height:78px;border-top:2.5px solid #EDF3FF;display:flex;align-items:center;justify-content:space-between;padding:0 32px;font-weight:600;font-size:23px}
.br{display:flex;align-items:center;gap:13px;direction:ltr;font:800 28px Montserrat,sans-serif;letter-spacing:.04em}.br img{height:48px}.br b{font-weight:800;color:#9CCBFF}
</style></head><body>${d ? '' : '<div class="sheet"></div>'}<div class="fr"></div><div class="tx"><h1>${esc(o.title)}</h1></div>${d ? '<div class="dr" id="dr"></div>' : ''}
<div class="ti"><div class="br"><img src="assets/print/logo.svg"><span>BLUE<b>PRINT</b></span></div><span>${esc(o.kick)}</span><span dir="ltr">blueprintegypt.com</span></div>
<script src="assets/drawings.js"></script><script>${d ? `document.getElementById('dr').innerHTML=BPD.${d[0]}('${o.lang}',${d[0] === 'flow' ? JSON.stringify(FLOW[o.lang]) + ',true' : d[1]})${d[0] === 'step' ? ".replace('0 0 300 212','0 0 300 172')" : ''}` : ''}</script></body></html>`;
}

function lastmod(files) {
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: ROOT }).toString().trim();
    if (d) return d;
  } catch (e) { /* not a git checkout */ }
  return new Date().toISOString().slice(0, 10);
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();
  fs.mkdirSync(path.join(ROOT, 'ar'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'assets/og'), { recursive: true });
  const og = [];

  for (const pg of PAGES) {
    const raw = fs.readFileSync(path.join(ROOT, pg.file), 'utf8');
    for (const lang of pg.enOnly ? ['en'] : ['en', 'ar']) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(l => { window.__BP_LANG = l; try { localStorage.clear(); } catch (e) {} }, lang);
      await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(base + pg.file, { waitUntil: 'load' });
      await page.waitForTimeout(250);
      if (errs.length) throw new Error(pg.file + ' [' + lang + ']: ' + errs.join('; '));
      const out = await page.evaluate(fill, {
        raw, lang, snap: pg.snap, file: pg.file, enOnly: !!pg.enOnly,
        url: { en: urlFor(pg.file, 'en'), ar: urlFor(pg.file, 'ar') },
        ogImg: SITE + 'assets/og/' + ogName(pg.file, lang) + '?v=' + OG_V
      });
      await ctx.close();
      let html = out.html;
      if (lang === 'ar') {
        /* the Arabic copy lives one folder down */
        html = html.replace(/(\s(?:src|srcset|href|poster|data-src)=")(assets\/|favicon\.ico)/g, '$1../$2');
        fs.writeFileSync(path.join(ROOT, 'ar', pg.file), html);
      } else {
        fs.writeFileSync(path.join(ROOT, pg.file), html);
      }
      const title = pg.file === 'index.html' ? out.h1 : out.title.split(' · ')[0];
      og.push({ name: ogName(pg.file, lang), page: pg.file.replace(/\.html$/, ''), lang, title, kick: (KICK[out.page] || KICK.home)[lang] });
      console.log('built', (lang === 'ar' ? 'ar/' : '') + pg.file);
    }
  }

  /* share images */
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 } });
  const p = await ctx.newPage();
  for (const o of og) {
    await p.goto(base + '404.html');                    /* same origin, so the sheet and drawings load */
    await p.setContent(ogHtml({ ...o, base }), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, 'assets/og', o.name), type: 'jpeg', quality: 86 });
    if (o.name === 'index-en.jpg') fs.copyFileSync(path.join(ROOT, 'assets/og', o.name), path.join(ROOT, 'assets/og.jpg'));
  }
  await ctx.close();
  console.log('share images:', og.length);

  /* sitemap */
  const rows = PAGES.filter(p => !p.enOnly).map(p => {
    const lm = lastmod([p.file]);
    const alt = ['en', 'ar'].map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(p.file, l)}"/>`).join('\n') +
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(p.file, 'en')}"/>`;
    return ['en', 'ar'].map(l => `  <url>\n    <loc>${urlFor(p.file, l)}</loc>\n    <lastmod>${lm}</lastmod>\n${alt}\n  </url>`).join('\n');
  }).join('\n');
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + rows + '\n</urlset>\n');
  console.log('sitemap: ' + PAGES.filter(p => !p.enOnly).length * 2 + ' urls');

  await browser.close();
  srv.close();
})().catch(e => { console.error(e); process.exit(1); });
