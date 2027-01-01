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
    if ((el.innerHTML.trim() === '' || el.hasAttribute('data-pre')) && src.innerHTML.trim() !== '') {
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

function ogHtml(o) {
  const ar = o.lang === 'ar';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const size = o.title.length > 70 ? 52 : o.title.length > 45 ? 60 : 68;
  return `<!doctype html><html lang="${o.lang}" dir="${ar ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700&family=Montserrat:wght@800&family=IBM+Plex+Sans+Arabic:wght@500;700&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
html{overflow:hidden}
.c{position:absolute;inset:0;overflow:hidden}
body{width:1200px;height:630px;background:#081426;color:#fff;font-family:${ar ? "'IBM Plex Sans Arabic'," : ''}Inter,sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(56,189,248,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.08) 1px,transparent 1px);background-size:40px 40px}
.glow{position:absolute;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(37,99,235,.35),transparent 65%);top:-260px;${ar ? 'left' : 'right'}:-240px}
.in{position:absolute;inset:72px 80px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:16px;direction:ltr;${ar ? 'align-self:flex-end' : ''}}
.brand img{width:64px;height:64px}
.bt{font-family:Montserrat,sans-serif;font-weight:800;font-size:34px;letter-spacing:.04em}.bt b{color:#3B9BFF}
.k{margin-top:auto;color:#38BDF8;font-weight:700;font-size:26px;letter-spacing:${ar ? '0' : '.02em'}}
h1{margin-top:18px;font-size:${size}px;line-height:1.12;font-weight:700;letter-spacing:${ar ? '0' : '-.02em'};max-width:960px}
.f{margin-top:40px;display:flex;justify-content:space-between;align-items:center;color:#8fa3bf;font-size:24px;border-top:2px solid #1d3357;padding-top:22px}
.f span:first-child{direction:ltr}
.bar{position:absolute;bottom:0;left:0;right:0;height:10px;background:linear-gradient(90deg,#2563EB,#38BDF8)}
</style></head><body><div class="c"><div class="grid"></div><div class="glow"></div>
<div class="in"><div class="brand"><img src="${o.logo}"><span class="bt">BLUE<b>PRINT</b></span></div>
<div class="k">${esc(o.kick)}</div><h1>${esc(o.title)}</h1>
<div class="f"><span>blueprintegypt.com</span><span>${ar ? 'الهندسة تلتقي بالتكنولوجيا' : 'Engineering Meets Technology'}</span></div></div>
<div class="bar"></div></div></body></html>`;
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
        ogImg: SITE + 'assets/og/' + ogName(pg.file, lang)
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
      og.push({ name: ogName(pg.file, lang), lang, title, kick: (KICK[out.page] || KICK.home)[lang] });
      console.log('built', (lang === 'ar' ? 'ar/' : '') + pg.file);
    }
  }

  /* share images */
  const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'assets/logo-mark.png')).toString('base64');
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 } });
  const p = await ctx.newPage();
  for (const o of og) {
    await p.setContent(ogHtml({ ...o, logo }), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, 'assets/og', o.name), type: 'jpeg', quality: 86 });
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
