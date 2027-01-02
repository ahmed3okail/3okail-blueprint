/* Blueprint · service pages. Each page sets <body data-svc="id">; the copy for every service lives here. */
(function(){
"use strict";
var S=window.Site, $=S.$, esc=S.esc, t=S.t;
var id=document.body.getAttribute('data-svc');

var COMMON={
en:{kick:'Service',ctaMain:'Book a consultation',ctaMail:'Email sales',getT:'What you get',whenT:'When teams call us',howT:'How it works',faqT:'Questions we get',relT:'Other services',repGo:'See a sample weekly report with demo data (PDF)',toolGo:'Try the free tool',
    endT:'Tell us about your project',endP:'Send us the project type, its stage and what you need. We reply within one working day.'},
ar:{kick:'خدمة',ctaMain:'احجز استشارة',ctaMail:'راسل المبيعات',getT:'ما الذي تحصل عليه',whenT:'متى يتواصل معنا العملاء',howT:'طريقة العمل',faqT:'أسئلة شائعة',relT:'خدمات أخرى',repGo:'شاهد نموذج تقرير أسبوعي ببيانات تجريبية (PDF)',toolGo:'جرّب الأداة المجانية',
    endT:'حدثنا عن مشروعك',endP:'أرسل لنا نوع المشروع ومرحلته وما تحتاجه. نرد خلال يوم عمل واحد.'}
};

/* need: index of the matching option in the homepage request form */
var SV={
planning:{need:0,tool:['tender',{en:'Tender schedule lab',ar:'أداة برنامج المناقصة'}],
 en:{h1:'Planning and scheduling',
  lead:'Tender schedules built from the BOQ and drawings, and Primavera P6 baselines that the engineer can approve and your site team can actually follow.',
  get:['Tender schedule with method statement, key dates and histograms','Primavera P6 baseline: WBS, activities, logic, calendars and constraints','Resource and cost loading tied to the BOQ','Cash-flow and S-curve forecasts for the contract period','Narrative report that explains assumptions and the critical path','Schedule submittal ready for the consultant review cycle'],
  when:['You are tendering and the client asks for a programme with the technical offer.','The contract was awarded and the baseline is due to the engineer within weeks.','The consultant rejected the baseline and you need a revision that will pass.','Your schedule exists in Excel or as a bar chart and needs to move to P6.'],
  steps:[['Review','We read the contract, scope, BOQ, drawings and milestone dates.'],['Structure','We agree the WBS, calendars, coding and the level of detail with your team.'],['Build','We build logic, durations, resources and costs, then check the critical path.'],['Submit','We prepare the narrative and the submittal, and handle the engineer’s comments.']],
  faq:[['Do you work on Primavera P6 only?','P6 is our main tool because most consultants in Egypt and the GCC ask for it. We can also deliver in Microsoft Project or export to Excel for internal use.'],
       ['How long does a baseline take?','It depends on the size of the project and the drawings available. A typical building project baseline takes two to four weeks, including one review round.'],
       ['Can you work with our planning team instead of replacing it?','Yes. We often build the structure and the logic with your planners so they can keep the schedule updated afterwards.']]},
 ar:{h1:'التخطيط والجدولة',
  lead:'برامج مناقصات مبنية من جداول الكميات والرسومات، وبرامج أساسية على Primavera P6 يعتمدها الاستشاري ويستطيع فريق الموقع الالتزام بها فعلًا.',
  get:['برنامج مناقصة مع منهجية التنفيذ والتواريخ الرئيسية والهيستوجرامات','برنامج أساسي على Primavera P6: هيكل WBS والأنشطة والعلاقات والتقويمات والقيود','تحميل الموارد والتكاليف مرتبطًا بجدول الكميات','توقعات التدفق النقدي ومنحنى S لمدة العقد','تقرير سردي يشرح الافتراضات والمسار الحرج','ملف تقديم جاهز لدورة مراجعة الاستشاري'],
  when:['تتقدم لمناقصة ويطلب العميل برنامجًا زمنيًا مع العرض الفني.','تمت الترسية والبرنامج الأساسي مطلوب للاستشاري خلال أسابيع.','رفض الاستشاري البرنامج الأساسي وتحتاج إلى نسخة معدلة تُعتمد.','برنامجك موجود على Excel أو كـ Bar chart ويحتاج إلى الانتقال إلى P6.'],
  steps:[['المراجعة','نقرأ العقد ونطاق العمل وجدول الكميات والرسومات وتواريخ المراحل.'],['الهيكلة','نتفق مع فريقك على هيكل WBS والتقويمات والأكواد ومستوى التفصيل.'],['البناء','نبني العلاقات والمدد والموارد والتكاليف، ثم نراجع المسار الحرج.'],['التقديم','نُعد التقرير السردي وملف التقديم، ونتابع ملاحظات الاستشاري.']],
  faq:[['هل تعملون على Primavera P6 فقط؟','P6 هو أداتنا الأساسية لأن أغلب الاستشاريين في مصر والخليج يطلبونه. ويمكننا التسليم على Microsoft Project أو التصدير إلى Excel للاستخدام الداخلي.'],
       ['كم يستغرق إعداد البرنامج الأساسي؟','يعتمد ذلك على حجم المشروع والرسومات المتاحة. البرنامج الأساسي لمشروع مبانٍ معتاد يستغرق من أسبوعين إلى أربعة أسابيع، شاملًا دورة مراجعة واحدة.'],
       ['هل يمكنكم العمل مع فريق التخطيط لدينا بدلًا من استبداله؟','نعم. كثيرًا ما نبني الهيكل والعلاقات مع مهندسي التخطيط لديكم حتى يستطيعوا تحديث البرنامج بعد ذلك.']]}},

progress:{need:1,tool:null,
 en:{h1:'Progress monitoring and reporting',
  lead:'Weekly and monthly updates that measure real progress on site and give management one set of figures they can trust.',
  get:['Weekly and monthly schedule updates against the approved baseline','Progress measurement rules agreed per trade and activity type','Planned versus actual S-curves and productivity tracking','Three-week look-ahead plans for the site team','Milestone and critical path reports with early warnings','Monthly progress report in Arabic or English, ready for the client'],
  when:['Progress figures change depending on who you ask.','The monthly report takes the planning team a week to prepare.','The client or lender asks for a progress report format you do not have.','Delays are noticed only when a milestone is already missed.'],
  steps:[['Set the rules','We agree how progress is measured for each activity type, so figures are consistent.'],['Collect','Site data comes in on a fixed cycle, on paper, in Excel or directly in Injaz.'],['Update','We update the schedule, check the critical path and flag slippage.'],['Report','You receive the report and a short list of actions for the coming period.']],
  faq:[['Do we need to use Injaz for this?','No. We can work with your current site reports. Injaz makes the collection faster and adds an approval step, so we recommend it, but it is optional.'],
       ['Can you take over updates for an ongoing project?','Yes. We start by reviewing the current schedule and the last updates, fix what is needed, then continue the monthly cycle.'],
       ['Which formats can the report follow?','We can follow the client’s or the lender’s template, or use our standard report with an executive summary, S-curves, milestones and risks.']]},
 ar:{h1:'متابعة التقدم والتقارير',
  lead:'تحديثات أسبوعية وشهرية تقيس التقدم الفعلي في الموقع وتعطي الإدارة مجموعة أرقام واحدة يمكن الوثوق بها.',
  get:['تحديثات أسبوعية وشهرية للبرنامج الزمني مقابل البرنامج الأساسي المعتمد','قواعد قياس تقدم متفق عليها لكل بند ونوع نشاط','منحنيات S للمخطط مقابل الفعلي ومتابعة الإنتاجية','برامج قصيرة المدى لثلاثة أسابيع لفريق الموقع','تقارير المراحل الرئيسية والمسار الحرج مع إنذار مبكر','تقرير تقدم شهري بالعربية أو الإنجليزية جاهز للعميل'],
  when:['أرقام التقدم تختلف حسب الشخص الذي تسأله.','إعداد التقرير الشهري يستغرق من فريق التخطيط أسبوعًا كاملًا.','يطلب العميل أو جهة التمويل صيغة تقرير ليست لديك.','لا يُكتشف التأخير إلا بعد فوات موعد المرحلة.'],
  steps:[['وضع القواعد','نتفق على طريقة قياس التقدم لكل نوع نشاط حتى تكون الأرقام متسقة.'],['جمع البيانات','تصل بيانات الموقع في دورة ثابتة، ورقيًا أو على Excel أو مباشرة على إنجاز.'],['التحديث','نحدّث البرنامج الزمني ونراجع المسار الحرج ونرصد التأخر.'],['التقرير','تستلم التقرير وقائمة مختصرة بالإجراءات المطلوبة للفترة القادمة.']],
  faq:[['هل يجب أن نستخدم إنجاز لهذه الخدمة؟','لا. يمكننا العمل بتقارير الموقع الحالية لديكم. إنجاز يجعل جمع البيانات أسرع ويضيف خطوة اعتماد، لذلك ننصح به، لكنه اختياري.'],
       ['هل يمكنكم استلام التحديثات لمشروع قائم؟','نعم. نبدأ بمراجعة البرنامج الحالي وآخر التحديثات، ونصلح ما يلزم، ثم نستكمل الدورة الشهرية.'],
       ['ما الصيغ التي يمكن أن يتبعها التقرير؟','يمكننا اتباع نموذج العميل أو جهة التمويل، أو استخدام تقريرنا القياسي بملخص تنفيذي ومنحنيات S والمراحل الرئيسية والمخاطر.']]}},

cost:{need:1,tool:['evm',{en:'Earned value calculator',ar:'حاسبة القيمة المكتسبة'}],
 en:{h1:'Cost control and earned value',
  lead:'Cost loading, earned value and cash-flow forecasts that show where the money is going and what the project will cost at completion.',
  get:['Cost-loaded schedule linked to the BOQ and the budget','Earned value reporting: PV, EV, AC, SPI, CPI and variances','Estimate at completion and cost-to-complete forecasts','Monthly cash-flow forecast for the contractor or the developer','Purchase order and subcontract review against the BOQ','Cost report with the main drivers of overrun explained'],
  when:['The project looks on time but the budget is running out.','Management asks for a cost-to-complete figure and nobody can defend one.','The cash-flow forecast does not match the invoices and payments.','You need earned value reporting for a client, a lender or an internal audit.'],
  steps:[['Baseline the budget','We map the BOQ and the budget to the schedule activities.'],['Measure','Each period we capture earned value from progress and actual cost from accounts.'],['Analyse','We calculate the indices and forecasts and find the activities that drive the variance.'],['Act','We report the findings with corrective actions for management to approve.']],
  faq:[['Do we need a cost-loaded P6 schedule first?','It helps, but it is not required. We can build the cost loading as part of the service, or run earned value from Excel if the schedule is not ready.'],
       ['Where does the actual cost come from?','From your accounts or ERP. We agree a simple monthly extract with your finance team so the figures are consistent.'],
       ['Is this useful for developers as well as contractors?','Yes. Developers use it to follow contractor progress against payments and to forecast the funding they need.']]},
 ar:{h1:'مراقبة التكاليف والقيمة المكتسبة',
  lead:'تحميل التكاليف والقيمة المكتسبة وتوقعات التدفق النقدي التي توضح أين تذهب الأموال وكم ستكون تكلفة المشروع عند الانتهاء.',
  get:['برنامج زمني محمّل بالتكاليف ومرتبط بجدول الكميات والميزانية','تقارير القيمة المكتسبة: PV و EV و AC و SPI و CPI والانحرافات','توقعات التكلفة عند الانتهاء وتكلفة استكمال الأعمال','توقع تدفق نقدي شهري للمقاول أو المطور','مراجعة أوامر الشراء ومقاولي الباطن مقابل جدول الكميات','تقرير تكاليف يشرح أهم أسباب التجاوز'],
  when:['المشروع يبدو في موعده لكن الميزانية تنفد.','تطلب الإدارة رقم تكلفة الاستكمال ولا يستطيع أحد الدفاع عن رقم.','توقعات التدفق النقدي لا تتطابق مع المستخلصات والمدفوعات.','تحتاج إلى تقارير القيمة المكتسبة لعميل أو جهة تمويل أو مراجعة داخلية.'],
  steps:[['تأسيس الميزانية','نربط جدول الكميات والميزانية بأنشطة البرنامج الزمني.'],['القياس','في كل فترة نحسب القيمة المكتسبة من التقدم والتكلفة الفعلية من الحسابات.'],['التحليل','نحسب المؤشرات والتوقعات ونحدد الأنشطة المسببة للانحراف.'],['الإجراء','نقدم النتائج مع إجراءات تصحيحية لتعتمدها الإدارة.']],
  faq:[['هل نحتاج أولًا إلى برنامج P6 محمّل بالتكاليف؟','يساعد ذلك لكنه ليس شرطًا. يمكننا بناء تحميل التكاليف ضمن الخدمة، أو حساب القيمة المكتسبة من Excel إذا لم يكن البرنامج جاهزًا.'],
       ['من أين تأتي التكلفة الفعلية؟','من الحسابات أو نظام ERP لديكم. نتفق مع الإدارة المالية على مستخرج شهري بسيط حتى تكون الأرقام متسقة.'],
       ['هل الخدمة مفيدة للمطورين كما للمقاولين؟','نعم. يستخدمها المطورون لمتابعة تقدم المقاول مقابل المدفوعات وتوقع التمويل الذي يحتاجونه.']]}},

delay:{need:2,tool:['delay',{en:'Delay analysis lab',ar:'أداة تحليل التأخير'}],
 en:{h1:'Delay analysis and EOT claims',
  lead:'Delay registers, fragnets and Time Impact Analysis prepared under FIDIC and backed by site records, so an extension of time request can stand up to review.',
  get:['Delay register with events, dates, causes and responsibility','Notices and supporting letters in line with the contract clauses','Fragnets and Time Impact Analysis on the approved schedule','Concurrent delay review and entitlement assessment','EOT claim report with the records that support each event','Support in meetings with the engineer and in responses to comments'],
  when:['A delay event happened and the notice period under the contract is running.','The engineer rejected an EOT request for lack of analysis or records.','The project is late and you need to know which delays are excusable.','You are a developer or consultant reviewing a contractor’s claim.'],
  steps:[['Collect records','We gather the contract, schedules, correspondence, minutes and site records.'],['Build the register','Each event is described with dates, cause, responsibility and evidence.'],['Analyse','We model the events as fragnets and measure their effect on the critical path.'],['Present','We write the claim report and support you through the review.']],
  faq:[['Which analysis method do you use?','Time Impact Analysis is our default for prospective claims. For completed projects we may use windows or as-planned versus as-built analysis, depending on the records available.'],
       ['Do you prepare claims for contractors only?','No. We also review claims for developers and consultants, which helps them respond with a clear and fair position.'],
       ['Can you help if the notices were not sent on time?','We will review the contract and the records and tell you honestly where the claim stands before any work starts.']]},
 ar:{h1:'تحليل التأخير ومطالبات تمديد المدة',
  lead:'سجلات التأخير و Fragnets وتحليل الأثر الزمني وفق FIDIC، مدعومة بسجلات الموقع، حتى يصمد طلب تمديد المدة أمام المراجعة.',
  get:['سجل تأخيرات بالأحداث والتواريخ والأسباب والمسؤولية','إخطارات وخطابات داعمة متوافقة مع بنود العقد','Fragnets وتحليل الأثر الزمني على البرنامج المعتمد','مراجعة التأخير المتزامن وتقييم الاستحقاق','تقرير مطالبة تمديد المدة مع السجلات الداعمة لكل حدث','دعم في الاجتماعات مع الاستشاري والرد على الملاحظات'],
  when:['وقع حدث تأخير ومهلة الإخطار في العقد تسري.','رفض الاستشاري طلب تمديد مدة لعدم وجود تحليل أو سجلات.','المشروع متأخر وتحتاج إلى معرفة التأخيرات المبررة.','أنت مطور أو استشاري تراجع مطالبة مقدمة من مقاول.'],
  steps:[['جمع السجلات','نجمع العقد والبرامج الزمنية والمراسلات والمحاضر وسجلات الموقع.'],['بناء السجل','نصف كل حدث بالتواريخ والسبب والمسؤولية والأدلة.'],['التحليل','ننمذج الأحداث كـ Fragnets ونقيس أثرها على المسار الحرج.'],['التقديم','نكتب تقرير المطالبة وندعمك خلال المراجعة.']],
  faq:[['ما طريقة التحليل التي تستخدمونها؟','تحليل الأثر الزمني هو الأساس للمطالبات أثناء التنفيذ. وللمشروعات المنتهية قد نستخدم تحليل النوافذ أو المخطط مقابل المنفذ، حسب السجلات المتاحة.'],
       ['هل تعدّون المطالبات للمقاولين فقط؟','لا. نراجع المطالبات أيضًا للمطورين والاستشاريين، مما يساعدهم على الرد بموقف واضح وعادل.'],
       ['هل يمكنكم المساعدة إذا لم تُرسل الإخطارات في موعدها؟','نراجع العقد والسجلات ونخبرك بصراحة بموقف المطالبة قبل بدء أي عمل.']]}},

dash:{need:1,tool:null,
 en:{h1:'Dashboards and management reporting',
  lead:'Power BI and Excel dashboards that bring schedule, progress and cost together, so management sees the whole portfolio on one page.',
  get:['Portfolio dashboard across projects in Power BI or Excel','Project pages with progress, milestones, cost and risks','KPI definitions agreed with management and the planning team','Annual operating plan targets tracked against actuals','Data model fed from P6, Excel or Injaz','Monthly management pack generated from the same data'],
  when:['Each project reports in a different format.','Management asks for one view of all projects and it takes days to build.','You have the data in P6 and Excel but no clear KPIs.','The board or investors need regular, consistent reporting.'],
  steps:[['Define','We agree the questions management needs answered and the KPIs behind them.'],['Connect','We map the data sources and set a simple, repeatable update routine.'],['Design','We build the dashboard and review it with the people who will use it.'],['Hand over','We document it and train your team to update and extend it.']],
  faq:[['Do we need Power BI licences?','Power BI viewers in your organisation usually need a licence. If that is not an option, we build the dashboard in Excel instead.'],
       ['Where is our data stored?','In your own environment: your Power BI workspace, SharePoint or file server. We do not keep copies after the handover.'],
       ['Can the dashboard read from Injaz?','Yes. For clients on Injaz, we connect the dashboard to its approved progress data.']]},
 ar:{h1:'لوحات المتابعة وتقارير الإدارة',
  lead:'لوحات متابعة على Power BI و Excel تجمع البرنامج الزمني والتقدم والتكلفة، فترى الإدارة محفظة المشروعات كاملة في صفحة واحدة.',
  get:['لوحة متابعة لمحفظة المشروعات على Power BI أو Excel','صفحات لكل مشروع بالتقدم والمراحل والتكلفة والمخاطر','تعريفات مؤشرات أداء متفق عليها مع الإدارة وفريق التخطيط','متابعة مستهدفات خطة التشغيل السنوية مقابل الفعلي','نموذج بيانات يُغذّى من P6 أو Excel أو إنجاز','ملف تقارير شهري للإدارة من البيانات نفسها'],
  when:['كل مشروع يقدم تقاريره بصيغة مختلفة.','تطلب الإدارة رؤية واحدة لكل المشروعات ويستغرق إعدادها أيامًا.','البيانات موجودة على P6 و Excel لكن بلا مؤشرات أداء واضحة.','يحتاج مجلس الإدارة أو المستثمرون إلى تقارير منتظمة ومتسقة.'],
  steps:[['التحديد','نتفق على الأسئلة التي تحتاج الإدارة إلى إجابتها والمؤشرات التي تجيب عنها.'],['الربط','نحدد مصادر البيانات ونضع روتين تحديث بسيطًا قابلًا للتكرار.'],['التصميم','نبني لوحة المتابعة ونراجعها مع من سيستخدمونها.'],['التسليم','نوثقها وندرب فريقك على تحديثها وتطويرها.']],
  faq:[['هل نحتاج إلى تراخيص Power BI؟','عادة يحتاج مستخدمو Power BI في مؤسستك إلى ترخيص. وإن لم يكن ذلك متاحًا نبني لوحة المتابعة على Excel.'],
       ['أين تُحفظ بياناتنا؟','في بيئتكم: مساحة Power BI أو SharePoint أو خادم الملفات لديكم. لا نحتفظ بنسخ بعد التسليم.'],
       ['هل يمكن أن تقرأ لوحة المتابعة من إنجاز؟','نعم. لعملاء إنجاز نربط لوحة المتابعة ببيانات التقدم المعتمدة فيه.']]}},

training:{need:0,tool:['logic',{en:'Activity relationships library',ar:'مكتبة العلاقات بين الأنشطة'}],
 en:{h1:'Planning procedures and training',
  lead:'P6 standards, planning procedures and hands-on training that help your planning team produce consistent schedules on every project.',
  get:['Planning procedure: baseline, updates, revisions and reporting','P6 standards for WBS, coding, calendars and activity naming','Templates for schedules, reports and delay registers','Recovery schedule approach for projects behind programme','Hands-on P6 training on your own projects','Schedule quality reviews against the agreed standards'],
  when:['Every planner builds schedules in a different way.','New planners join and there is no written procedure to follow.','Consultants keep returning schedules with the same comments.','A project is behind and needs a credible recovery plan.'],
  steps:[['Assess','We review sample schedules and reports and interview the planning team.'],['Standardise','We write the procedure, the P6 standards and the templates with your team.'],['Train','We run practical sessions on your own projects, not generic examples.'],['Review','We check the next schedules against the standards and close the gaps.']],
  faq:[['Is the training online or on site?','Both. Practical sessions work best in person in Cairo, and we run online sessions for teams in the GCC.'],
       ['Which levels do you train?','Site engineers who report progress, junior and senior planners, and planning managers who review schedules.'],
       ['Do you provide certificates?','We provide a Blueprint attendance certificate. Our training is practical and is not a substitute for official Oracle certification.']]},
 ar:{h1:'إجراءات التخطيط والتدريب',
  lead:'معايير P6 وإجراءات التخطيط وتدريب عملي يساعد فريق التخطيط لديك على إنتاج برامج زمنية متسقة في كل مشروع.',
  get:['إجراء تخطيط: البرنامج الأساسي والتحديثات والمراجعات والتقارير','معايير P6 لهيكل WBS والأكواد والتقويمات وتسمية الأنشطة','نماذج للبرامج الزمنية والتقارير وسجلات التأخير','منهجية برامج تعويض التأخير للمشروعات المتأخرة','تدريب عملي على P6 على مشروعاتكم الفعلية','مراجعات جودة البرامج الزمنية مقابل المعايير المتفق عليها'],
  when:['كل مهندس تخطيط يبني البرنامج بطريقة مختلفة.','ينضم مهندسو تخطيط جدد ولا يوجد إجراء مكتوب يتبعونه.','يعيد الاستشاريون البرامج بالملاحظات نفسها في كل مرة.','مشروع متأخر ويحتاج إلى خطة تعويض مقنعة.'],
  steps:[['التقييم','نراجع عينات من البرامج والتقارير ونجري مقابلات مع فريق التخطيط.'],['التوحيد','نكتب الإجراء ومعايير P6 والنماذج مع فريقك.'],['التدريب','نقدم جلسات عملية على مشروعاتكم الفعلية وليس أمثلة عامة.'],['المراجعة','نراجع البرامج التالية مقابل المعايير ونسد الفجوات.']],
  faq:[['هل التدريب أونلاين أم في الموقع؟','الاثنان. الجلسات العملية تكون أفضل حضوريًا في القاهرة، ونقدم جلسات أونلاين لفرق الخليج.'],
       ['ما المستويات التي تدربونها؟','مهندسو الموقع الذين يرفعون التقدم، ومهندسو التخطيط المبتدئون والأقدم، ومديرو التخطيط الذين يراجعون البرامج.'],
       ['هل تقدمون شهادات؟','نقدم شهادة حضور من Blueprint. تدريبنا عملي ولا يغني عن شهادات Oracle الرسمية.']]}}
};
var ORDER=['planning','progress','cost','delay','dash','training'];

var D=SV[id], T={en:{},ar:{}};
['en','ar'].forEach(function(l){var k;for(k in COMMON[l])T[l][k]=COMMON[l][k];for(k in D[l])T[l][k]=D[l][k]});

function render(l){
  var ar=l==='ar';
  $('sGet').innerHTML=t('get').map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
  $('sWhen').innerHTML=t('when').map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
  $('sSteps').innerHTML=t('steps').map(function(s){return '<li><h3>'+esc(s[0])+'</h3><p>'+esc(s[1])+'</p></li>'}).join('');
  $('sFaq').innerHTML=t('faq').map(function(q){return '<details><summary>'+esc(q[0])+'</summary><p>'+esc(q[1])+'</p></details>'}).join('');
  var me=ORDER.indexOf(id);
  art(l,me);
  $('sRel').innerHTML=S.svcs.filter(function(s,i){return i!==me}).slice(0,6).map(function(s){return '<a href="'+s[0]+'">'+esc(ar?s[2]:s[1])+'</a>'}).join('');
  var tl=$('sTool');
  if(D.tool){tl.hidden=false;tl.href=D.tool[0];tl.textContent=t('toolGo')+': '+D.tool[1][l]}else tl.hidden=true;
  document.querySelectorAll('.s-rep').forEach(function(a){a.href=S.base+'assets/report/blueprint-weekly-report-sample-'+l+'.pdf'});
  document.querySelectorAll('.s-book').forEach(function(a){a.href='./?need='+D.need+'#contact'});
}
/* drawings come from drawings.js and stay out of the prerendered HTML */
function art(l,me){if(window.__BP_LANG)return;var a=document.querySelector('.p-scene'),b=document.querySelector('.p-smp');a.innerHTML=BPD.sceneBig(l,me);b.innerHTML=BPD.sample(l,me);BPD.watch(a.parentNode);BPD.watch(b)}
S.init({T:T,title:{en:D.en.h1,ar:D.ar.h1},render:render});
})();
