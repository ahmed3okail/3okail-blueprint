# Blueprint

Company website of **Blueprint** (Engineering Meets Technology), an engineering technology firm in Cairo founded by Ahmed Abd El-Basset AbuOkail. Live at https://blueprintegypt.com.

A static, bilingual site with light/dark mode. English pages are in the root, Arabic copies (RTL) in `ar/`. A small build script writes the page text into the HTML so search engines and link previews see it (see *Build* below).

| Page | What it has |
|---|---|
| `about.html` | About: who we are, vision, mission, promise, identity, 7 values, strategy, markets |
| `index.html` | Company homepage: hero schedule, capabilities, services, Injaz, process, free tools, insights, contact form. Home styles in `assets/home.css` |
| `evm.html` | Earned value lab: sliders drive an S-curve, SPI/CPI/EAC |
| `delay.html` | Delay analysis lab: insert a delay, see the critical path and EOT entitlement |
| `tender.html` | Tender schedule lab: BOQ to schedule, critical path, S-curve and monthly cash flow |
| `logic.html` | Activity relationships library: pick an activity, see its predecessors, successors, relationship types and lags (fast / medium / relaxed), and its workflow. Build a fragnet, run a DCMA-style logic check, and download CSV or a P6 XER. Data is in the `A` (activities, with typical durations) and `R` (relationships) arrays |
| `interview.html` | Not linked from the site and set to `noindex`. Planning interview assessment (EN/AR): questions with model answers for Engineer, Senior and Section Head levels. Two modes: self-assessment (1 to 5 self-rating, score by topic, questions to study) and interview mode (candidate details, notes per answer, recommendation, printable report; open with `?mode=interview`). Questions are in the `Q` object; ratings are saved in the browser only |
| `planning-scheduling.html`, `progress-reporting.html`, `cost-control.html`, `delay-claims.html`, `dashboards.html`, `planning-training.html` | One page per service: deliverables, when to call us, process, FAQ. Copy for all six is in `assets/service.js` |
| `resources.html` | Free tools and articles |
| `privacy.html`, `terms.html` | Privacy policy and terms of use |
| `app.html` | Injaz (إنجاز): the progress tracking app, with screenshots from its demo data |
| `articles.html`, `article-*.html` | Articles (EN/AR): Time Impact Analysis, SPI/CPI, BOQ to tender schedule, preparing a tender schedule (with live figures), activity relationships |

Shared styles and behaviour live in `assets/site.css` and `assets/site.js`.

## Preview locally
Run `python3 -m http.server` and visit http://localhost:8000 (English) or http://localhost:8000/ar/ (Arabic).

Internal links use clean addresses (`about`, not `about.html`). GitHub Pages serves them from the `.html` files; `python3 -m http.server` does not, so open pages by their full file name there. Old `.html` addresses still work and switch to the clean form in the address bar.

## Publish on GitHub Pages
Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)`.

Custom domain: the `CNAME` file holds `blueprintegypt.com`. In Settings → Pages, the custom domain must read `blueprintegypt.com` and *Enforce HTTPS* must be on. DNS at the registrar (Zoho):

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | ahmed3okail.github.io |

The old address `https://ahmed3okail.github.io/3okail-blueprint/` redirects to the domain automatically.

## Editing content
Each page keeps its text in a `T` object (English `en`, Arabic `ar`) in the script at the bottom of the page. Homepage services are in the `T` object of `index.html`. Menu, footer, the list of free tools and the service page list are in `assets/site.js`. Company phone, commercial registration and tax ID go in the `CO` object at the top of `assets/site.js`; empty values stay hidden.

Edit the English pages in the root only. Files in `ar/` are generated.

## Build
After changing any text, run:

```
node tools/build.cjs
```

It needs Node 18+ and Playwright with Chromium. It rewrites the root pages with their English text filled in, regenerates `ar/`, the share images in `assets/og/` and `sitemap.xml` (with hreflang links). Running it twice gives the same files. Commit everything it changes.

Share images use the drawings in `assets/drawings.js`. After changing their look, raise `OG_V` in the script so LinkedIn and others fetch them again.

The sample weekly report (`assets/report/`, two A4 pages in English and Arabic, demo data only) is made by:

```
node tools/report.cjs
```

Its text and figures are at the top of that script.

The contact form posts to Web3Forms (key in `index.html`), which forwards requests to the company mailbox. Visits are counted with GoatCounter (no cookies).
