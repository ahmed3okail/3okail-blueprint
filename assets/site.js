/* Blueprint · shared behaviour: language, theme, header, footer, reveal */
(function(){
"use strict";
var root=document.documentElement;
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function $(id){return document.getElementById(id)}
/* Language comes from the URL: /ar/... is Arabic, everything else English. The build script (tools/build.mjs)
   sets window.__BP_LANG to render either language from the English source page. */
var AR_PATH=/\/ar\//.test(location.pathname);
var NF=document.body&&document.body.getAttribute('data-page')==='nf';
var BASE=AR_PATH&&!NF?'../':'';
/* page name without .html; '' for the homepage */
function file(){var f=location.pathname.split('/').pop().replace(/\.html$/,'');return f==='index'?'':f}
/* Company details shown in the footer and contact block. Leave a value empty to hide it. */
var CO={phone:'',addr:{en:'Cairo, Egypt',ar:'القاهرة، مصر'},cr:'',tax:''};
/* Service pages: [file, English name, Arabic name] */
var SVCS=[['planning-scheduling','Planning and scheduling','التخطيط والجدولة'],
 ['progress-reporting','Progress monitoring and reporting','متابعة التقدم والتقارير'],
 ['cost-control','Cost control and earned value','مراقبة التكاليف والقيمة المكتسبة'],
 ['delay-claims','Delay analysis and EOT claims','تحليل التأخير ومطالبات تمديد المدة'],
 ['dashboards','Dashboards and management reporting','لوحات المتابعة وتقارير الإدارة'],
 ['planning-training','Planning procedures and training','إجراءات التخطيط والتدريب']];

var C={
 en:{coT:'Where our founder has worked',toolT:'Tools we use',langBtn:'العربية',nav:['Services','Injaz','Pricing','About us','Resources','Insights','Contact'],fullName:'Ahmed Abd El-Basset AbuOkail',tagline:'Engineering Meets Technology',titleSfx:'Engineering Meets Technology',home:'← Home',
   ftTag:'Planning, project controls and construction software for Egypt and the GCC.',skip:'Skip to content',ftCo:'Company',ftAbout:'About us',ftSvc:'Services',ftCon:'Contact',ftProd:'Products',ftApp:'Injaz',ftPrice:'Injaz plans and pricing',ftTools:'Resources and free tools',ftIns:'Insights',ftReach:'Get in touch',ftLoc:'Cairo, Egypt',ftPriv:'Privacy policy',ftTerms:'Terms of use',ftSvcs:'Services',ftPhone:'Phone',ftCR:'Commercial registration',ftTax:'Tax ID'},
 ar:{coT:'شركات عمل بها المؤسس',toolT:'الأدوات التي نستخدمها',langBtn:'English',nav:['الخدمات','إنجاز','الأسعار','من نحن','الموارد','مقالات','تواصل'],fullName:'أحمد عبد الباسط أبوعقيل',tagline:'الهندسة تلتقي بالتكنولوجيا',titleSfx:'الهندسة تلتقي بالتكنولوجيا',home:'→ الرئيسية',
   ftTag:'تخطيط ومراقبة مشروعات وبرمجيات إنشاءات لمصر والخليج.',skip:'تخطَّ إلى المحتوى',ftCo:'الشركة',ftAbout:'من نحن',ftSvc:'الخدمات',ftCon:'تواصل',ftProd:'المنتجات',ftApp:'إنجاز',ftPrice:'باقات وأسعار إنجاز',ftTools:'الموارد والأدوات المجانية',ftIns:'مقالات',ftReach:'تواصل معنا',ftLoc:'القاهرة، مصر',ftPriv:'سياسة الخصوصية',ftTerms:'شروط الاستخدام',ftSvcs:'الخدمات',ftPhone:'الهاتف',ftCR:'السجل التجاري',ftTax:'الرقم الضريبي'}
};
var NO_AR={PROFILE:'الملف الشخصي',ABOUT:'من نحن',FOUNDER:'المؤسس',PRODUCTS:'المنتجات','TRACK RECORD':'سابقة الأعمال',SERVICES:'الخدمات',PROJECTS:'المشروعات',TOOLS:'الأدوات',CONTACT:'تواصل',PROBLEM:'المشكلة',FEATURES:'المميزات',SCREENS:'الشاشات',STACK:'التقنيات',SCHEDULE:'الجدول الزمني',WBS:'هيكل تجزئة العمل',TRAINING:'التدريب',NOTES:'ملاحظات','NOT FOUND':'غير موجودة','END OF DRAWING SET':'نهاية الصفحة',DWG:'لوحة',REV:'إصدار'};
var NAV=[['./#services','service'],['app','app'],['https://injaz.blueprintegypt.com/pricing',''],['about','about'],['resources','resources evm delay tender logic'],['articles','articles'],['./#contact','']];
var page=null, lang='en';

var TOOLS=[['p6','Primavera P6'],['excel','Excel'],['powerbi','Power BI'],['autocad','AutoCAD'],['word','Word'],['powerpoint','PowerPoint'],['ai',{en:'AI tools',ar:'أدوات AI'}]];
var COS=[{id:'edu',n:{en:'Sohag University · Faculty of Engineering',ar:'جامعة سوهاج · كلية الهندسة'},m:'SU',hide:1},{id:'dmc',n:'DMC-CURVE',m:'DMC',hide:1},{id:'eco',n:'Ecologi',m:'EC'},{id:'tab',n:{en:'Tabarak',ar:'تبارك'},m:'TB'},{id:'acc',n:{en:'Alexandria Construction · TMG',ar:'الإسكندرية للإنشاءات · TMG'},m:'TMG'}];
/* company ids that have a real logo file at assets/logos/<id>.png; others show a monogram */
var LOGOS={edu:1,dmc:1,eco:1,tab:1,acc:1};
function tr(v){return typeof v==='string'?v:(v[lang]||v.en)}
var Site={
 esc:esc, $:$, store:store,
 coLogo:function(id,cls){var c=COS.filter(function(x){return x.id===id})[0];if(!c)return '';
   return '<span class="co-logo'+(LOGOS[id]?' img':'')+(cls?' '+cls:'')+'">'+(LOGOS[id]?'<img src="'+BASE+'assets/logos/'+id+'.png" alt="'+esc(tr(c.n))+'">':'<b>'+c.m+'</b>')+'</span>'},
 toolIcon:function(id){return '<img class="tool-ic" src="'+BASE+'assets/tools/'+id+'.svg" alt="" width="22" height="22">'},
 brands:function(){
   var co=$('coRow'),tl=$('toolRow');
   if(co)co.innerHTML=COS.filter(function(c){return !c.hide}).map(function(c){return '<div class="co'+(LOGOS[c.id]?' only':'')+'" title="'+esc(tr(c.n))+'">'+Site.coLogo(c.id)+(LOGOS[c.id]?'':'<span>'+esc(tr(c.n))+'</span>')+'</div>'}).join('');
   if(tl)tl.innerHTML=TOOLS.map(function(x){return '<div class="tool">'+Site.toolIcon(x[0])+'<span>'+esc(tr(x[1]))+'</span></div>'}).join('');
 },
 get lang(){return lang},
 base:BASE, svcs:SVCS, co:CO,
 /* free planning tools, shown on the homepage and the resources page */
 tools:function(){var ar=lang==='ar';return [
   ['evm',ar?'حاسبة القيمة المكتسبة':'Earned value calculator',ar?'أدخل الميزانية والقيم المخططة والمكتسبة والفعلية واحصل على SPI و CPI والانحرافات والتوقعات.':'Enter budget, planned, earned and actual values and get SPI, CPI, variances and forecasts.'],
   ['delay',ar?'أداة تحليل التأخير':'Delay analysis lab',ar?'أضف تأخيرًا كـ Fragnet وشاهد هل يحرك المسار الحرج ويستحق تمديد مدة.':'Insert a delay as a fragnet and see whether it moves the critical path and earns an EOT.'],
   ['tender',ar?'أداة برنامج المناقصة':'Tender schedule lab',ar?'حوّل جدول كميات بسيطًا إلى برنامج زمني بمسار حرج ومنحنى S وتدفق نقدي شهري.':'Turn a simple BOQ into a schedule with critical path, S-curve and monthly cash flow.'],
   ['logic',ar?'مكتبة العلاقات بين الأنشطة':'Activity relationships library',ar?'الأنشطة السابقة واللاحقة ونوع العلاقة والـ Lag للأنشطة الشائعة، مع تصدير إلى P6.':'Predecessors, successors, relationship types and lags for common activities, with a P6 export.']]},
 foot:function(){
   var f=$('foot'); if(!f)return; var t=Site.t, ar=lang==='ar';
   function a(h,k,ext){return '<a href="'+h+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(k)+'</a>'}
   var reach=a('mailto:info@blueprintegypt.com','info@blueprintegypt.com')+a('mailto:sales@blueprintegypt.com','sales@blueprintegypt.com')+
     (CO.phone?'<a href="tel:'+CO.phone.replace(/[^+0-9]/g,'')+'" dir="ltr">'+esc(CO.phone)+'</a>':'')+
     a('https://www.linkedin.com/company/blueprint-eg/','LinkedIn',1)+'<span>'+esc(tr(CO.addr))+'</span>';
   var legal=[CO.cr?t('ftCR')+' '+CO.cr:'',CO.tax?t('ftTax')+' '+CO.tax:''].filter(Boolean).map(function(x){return '<span>'+esc(x)+'</span>'}).join('');
   f.innerHTML='<div class="wrap ft-grid">'+
     '<div class="ft-brand"><a class="brand" href="./"><img class="logo-img" src="'+BASE+'assets/logo-mark.png" alt="" width="34" height="34"><span class="bt">BLUE<span class="bt-b">PRINT</span></span></a><p>'+esc(t('ftTag'))+'</p></div>'+
     '<nav><h4>'+esc(t('ftSvcs'))+'</h4>'+SVCS.map(function(s){return a(s[0],ar?s[2]:s[1])}).join('')+'</nav>'+
     '<nav><h4>'+esc(t('ftCo'))+'</h4>'+a('about',t('ftAbout'))+a('app',t('ftApp'))+a('https://injaz.blueprintegypt.com/pricing',t('ftPrice'))+a('resources',t('ftTools'))+a('articles',t('ftIns'))+'</nav>'+
     '<nav><h4>'+esc(t('ftReach'))+'</h4>'+reach+'</nav>'+
     '</div><div class="wrap ft-base"><span>© '+new Date().getFullYear()+' Blueprint</span>'+legal+'<span class="ft-legal">'+a('privacy',t('ftPriv'))+a('terms',t('ftTerms'))+'</span><span>'+esc(t('tagline'))+'</span></div>';
 },
 t:function(k){var P=page&&page.T||{};
   if(P[lang]&&P[lang][k]!==undefined)return P[lang][k];
   if(C[lang][k]!==undefined)return C[lang][k];
   if(P.en&&P.en[k]!==undefined)return P.en[k];
   return C.en[k];},
 setLang:function(l){
   lang=l; root.lang=l; root.dir=l==='ar'?'rtl':'ltr'; store('lang',l);
   var t=Site.t;
   document.title=(page.title?page.title[l]+' · ':'')+'Blueprint · '+t('titleSfx');
   document.querySelectorAll('[data-i]').forEach(function(el){el.textContent=t(el.getAttribute('data-i'))});
   document.querySelectorAll('[data-h]').forEach(function(el){el.innerHTML=t(el.getAttribute('data-h'))});
   /* drawing-style section labels: keep numbers, translate the words in Arabic */
   document.querySelectorAll('.no,.no-l').forEach(function(el){var en=el.getAttribute('data-en');if(!en){en=el.textContent;el.setAttribute('data-en',en)}el.textContent=l==='ar'?en.replace(/[A-Z]{2,}(?: [A-Z]{2,})*/g,function(w){return NO_AR[w]||w}):en});
   $('langBtn').textContent=t('langBtn');
   var cur=document.body.getAttribute('data-page');
   $('nav').innerHTML=NAV.map(function(n,i){return '<a href="'+n[0]+'"'+(cur!=='home'&&n[1]&&n[1].split(' ').indexOf(cur)>=0?' class="cur" aria-current="page"':'')+'>'+esc(t('nav')[i])+'</a>'}).join('');
   Site.brands();
   Site.foot();
   if(page.render)page.render(l);
 },
 init:function(p){
   page=p||{};
   var th=store('theme'); if(th==='dark'||th==='light')root.setAttribute('data-theme',th);
   $('themeBtn').onclick=function(){var c=root.getAttribute('data-theme'),dark=c?c==='dark':matchMedia('(prefers-color-scheme: dark)').matches,n=dark?'light':'dark';root.setAttribute('data-theme',n);store('theme',n)};
   var mb=$('menuBtn'),nv=$('nav');mb.onclick=function(){var o=nv.classList.toggle('open');mb.setAttribute('aria-expanded',o)};nv.addEventListener('click',function(e){if(e.target.closest('a')){nv.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
   /* show the clean address (/about, not /about.html) */
   if(!NF&&/\.html$/.test(location.pathname)&&history.replaceState){var cp=location.pathname.replace(/(index)?\.html$/,'');history.replaceState(null,'',cp+location.search+location.hash)}
   var forced=window.__BP_LANG, q=new URLSearchParams(location.search).get('lang');
   /* old links used ?lang=ar: send them to the Arabic page */
   if(!forced&&!NF&&!AR_PATH&&q==='ar'){location.replace('ar/'+file()+location.hash);return}
   $('langBtn').onclick=function(){var n=lang==='ar'?'en':'ar';store('lang',n);
     if(forced||NF){Site.setLang(n);return}
     location.href=(AR_PATH?'../':'ar/')+file()+location.hash};
   Site.setLang(forced||(AR_PATH?'ar':(NF&&store('lang')==='ar'?'ar':'en')));
   Site.reveal();
 },
 countUp:function(el){var to=+el.getAttribute('data-to'),st=null;function f(ts){if(!st)st=ts;var p=Math.min((ts-st)/1200,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)},
 reveal:function(){
   var els=document.querySelectorAll('.reveal');
   function show(el){el.classList.add('in');el.querySelectorAll('.count').forEach(Site.countUp);if(page.onReveal)page.onReveal(el)}
   if(!('IntersectionObserver' in window)){els.forEach(show);return}
   var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.1});
   els.forEach(function(el){io.observe(el)});
 }
};
window.Site=Site;
})();

/* Colour letters on big headings + faint torch. Mouse only; off for reduced motion.
   Latin text is split per letter, Arabic per word so letters stay joined. */
(function(){
 if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var PAL=['#3B9BFF','#38BDF8','#60A5FA','#7DD3FC','#2563EB','#93C5FD'];
 function split(h){
  if(h.dataset.lt)return;h.dataset.lt='1';
  var w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),ns=[],n;while((n=w.nextNode()))ns.push(n);
  ns.forEach(function(t){
   var ar=/[\u0600-\u06FF]/.test(t.data),parts=ar?t.data.split(/(\s+)/):Array.from(t.data),f=document.createDocumentFragment();
   parts.forEach(function(c){if(!c.trim()){f.appendChild(document.createTextNode(c));return}var s=document.createElement('span');s.className='lt';s.setAttribute('aria-hidden','true');s.textContent=c;f.appendChild(s)});
   t.parentNode.replaceChild(f,t)});
  if(!h.getAttribute('aria-label'))h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
 }
 function init(){
  var t=document.createElement('div');t.id='torch';t.setAttribute('aria-hidden','true');document.body.appendChild(t);
  var raf=0,x=0,y=0;
  addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;if(!raf)raf=requestAnimationFrame(function(){raf=0;t.style.setProperty('--tx',x+'px');t.style.setProperty('--ty',y+'px');t.classList.add('on')})},{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){t.classList.remove('on')});
  // split on first hover, so text set later by the page scripts is picked up too
  document.addEventListener('pointerover',function(e){
   var h=e.target.closest&&e.target.closest('h1,h2');
   if(h&&!h.dataset.lt&&parseFloat(getComputedStyle(h).fontSize)>=26&&!h.querySelector('img,svg,input,button'))split(h);
   var s=e.target.closest&&e.target.closest('.lt');if(!s)return;
   s.style.transition='none';s.style.color=PAL[Math.random()*PAL.length|0];s.getBoundingClientRect();
   clearTimeout(s._t);s._t=setTimeout(function(){s.style.transition='';s.style.color=''},350)});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* Drawing sheet: frame with zone marks, and a title block at the end of each section with a heading */
(function(){
 function init(){
  var ar=document.documentElement.lang==='ar',f=document.createElement('div');f.id='sheet';f.setAttribute('aria-hidden','true');
  var h='',n=8,L='ABCDEF';
  for(var i=1;i<n;i++)h+='<i class="zt" style="left:'+(i*100/n)+'%"><b>'+(i)+'</b></i>';
  for(var j=1;j<L.length;j++)h+='<i class="zs" style="top:'+(j*100/L.length)+'%"><b>'+L[j-1]+'</b></i>';
  f.innerHTML=h;document.body.appendChild(f);
  var page=(document.body.getAttribute('data-page')||'page').toUpperCase().slice(0,3),k=0;
  [].forEach.call(document.querySelectorAll('main section'),function(s){
   var hd=s.querySelector('h2');if(!hd||s.querySelector('.tb'))return;k++;
   var w=document.createElement('div'),tb=document.createElement('div');w.className='wrap tbw';tb.className='tb';tb.setAttribute('aria-hidden','true');
   var name=(hd.getAttribute('aria-label')||hd.textContent).trim();if(name.length>34)name=name.slice(0,33)+'…';
   tb.innerHTML='<span><small>'+(ar?'المشروع':'Project')+'</small>Blueprint</span><span><small>'+(ar?'العنوان':'Title')+'</small>'+S2(name)+'</span><span><small>'+(ar?'لوحة':'Sheet')+'</small>'+page+'-'+(k<10?'0':'')+k+'</span><span><small>'+(ar?'المقياس':'Scale')+'</small>'+(ar?'بدون':'NTS')+'</span>';
   w.appendChild(tb);s.appendChild(w)});
 }
 function S2(x){return x.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
