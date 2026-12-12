# Blueprint

Company website of **Blueprint** (Engineering Meets Technology), an engineering technology firm in Cairo founded by Ahmed Abd El-Basset AbuOkail. Live at https://blueprintegypt.com.

A static, bilingual (English / Arabic RTL) site with light/dark mode. No build step.

| Page | What it has |
|---|---|
| `about.html` | About: who we are, vision, mission, promise, identity, 7 values, strategy, markets |
| `index.html` | Company homepage: hero schedule, capabilities, services, Injaz, process, project experience, free tools, insights, contact form. Home styles in `assets/home.css` |
| `evm.html` | Earned value lab: sliders drive an S-curve, SPI/CPI/EAC |
| `delay.html` | Delay analysis lab: insert a delay, see the critical path and EOT entitlement |
| `tender.html` | Tender schedule lab: BOQ to schedule, critical path, S-curve and monthly cash flow |
| `logic.html` | Activity relationships library: pick an activity, see its predecessors, successors, relationship types and lags (fast / medium / relaxed), and its workflow. Build a fragnet, run a DCMA-style logic check, and download CSV or a P6 XER. Data is in the `A` (activities, with typical durations) and `R` (relationships) arrays |
| `interview.html` | Planning interview assessment (EN/AR): questions with model answers for Engineer, Senior and Section Head levels. Two modes: self-assessment (1 to 5 self-rating, score by topic, questions to study) and interview mode (candidate details, notes per answer, recommendation, printable report; open with `?mode=interview`). Questions are in the `Q` object; ratings are saved in the browser only |
| `app.html` | Injaz (إنجاز): the progress tracking app, with screenshots from its demo data |
| `articles.html`, `article-*.html` | Articles (EN/AR): Time Impact Analysis, SPI/CPI, BOQ to tender schedule, preparing a tender schedule (with live figures), activity relationships |

Shared styles and behaviour live in `assets/site.css` and `assets/site.js`.

## Preview locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.
Add `?lang=ar` to the URL to open in Arabic.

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
Each page keeps its text in a `T` object (English `en`, Arabic `ar`) in the script at the bottom of the page. Homepage services, experience rows and tools are in the `T` object of `index.html`. Menu labels are in `assets/site.js`.
