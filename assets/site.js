/* ==========================================================================
   EYAX249® · Mouse-Scrubbed 3D Character Hero + Executive Portfolio Engine
   Implements exact Mainframe/A.R.I.A. mechanics:
   - Horizontal mouse-scrub (SENSITIVITY = 0.8 + seek-queue gating for video + 3-angle 3D scrub)
   - Typewriter engine (38ms/char, 600ms delay, blinking 2px cursor that hides when done)
   - Action pills fade/slide reveal at 400ms (independent of typewriter)
   - Full bilingual AR (RTL) <-> EN (LTR) + verified CV portfolio sections
   ========================================================================== */
(function(){
'use strict';

var $  = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var clamp = function(v, lo, hi){ return Math.min(hi, Math.max(lo, v)); };

var GREETING = {
  ar: 'سعيد بزيارتك. اثنتا عشرة سنة أحوّل الاستراتيجية إلى أرقام يُبنى عليها قرار. والآن، ما الذي نبنيه معًا؟',
  en: 'Glad you stopped in. Good taste tends to find us. Now, what are we building?'
};

var DATA = {
  proof: [
    { num: 12, suffix: '+', display: '12+',
      label: { ar: 'سنة في قيادة التطوير والفرق التجارية', en: 'Years leading commercial teams & growth' },
      src: { ar: 'اثنا عشر دورًا قياديًا وتشغيليًا في السوق السعودي', en: 'Twelve leadership & commercial roles in Saudi Arabia' } },
    { num: 99, suffix: '%+', display: '99%+',
      label: { ar: 'نمو الحصة السوقية للمنتجات أمام المنافسين', en: 'Product market share growth vs. competitors' },
      src: { ar: 'حلول كير · عبر نون وأمازون وترينديول وسلة', en: 'Hulul Care · across Noon, Amazon, Trendyol & Salla' } },
    { num: 1500, suffix: '+', display: '1,500+',
      label: { ar: 'صنف ومنتج تحت الإدارة التجارية والتسويقية', en: 'SKUs managed across e-commerce marketplaces' },
      src: { ar: 'حلول كير · محفظة متعددة العلامات مع نمو 95%+ في الطلبات', en: 'Hulul Care · multi-brand portfolio with 95%+ order growth' } },
    { num: 4700, suffix: '+', display: '4,700+',
      label: { ar: 'جهة اتصال تجارية و900+ نشاط فعّال', en: 'Business contacts & 900+ active companies' },
      src: { ar: 'بُنيت في وكالة عقال وموثقة في شراكة EventX', en: 'Built at Aqaal Agency, documented in EventX partnership' } },
    { num: 620, suffix: '', display: '620',
      label: { ar: 'تعديلًا منشورًا على منصة تشغيل بنيتها في ثلاثة أشهر', en: 'Shipped changes to an operating platform I built in three months' },
      src: { ar: 'سجل المستودع · 16 سبتمبر حتى 12 ديسمبر 2026', en: 'Repository history · 16 Sep to 12 Dec 2026' } }
  ],

  pillars: [
    { idx: '01', img: 'assets/img/doing-1.jpg',
      alt: { ar: 'إياد المغيرة في بيئة العمل', en: 'Eyad Al-Mughira in workspace' },
      title: { ar: 'أفتح سوقًا.', en: 'Open a market.' },
      desc: { ar: 'دراسات جدوى استثمارية، نماذج مالية بأربعة سيناريوهات، واستراتيجيات دخول السوق (GTM) القابلة للتنفيذ.', en: 'Investment feasibility studies, four-scenario financial models, and executable go-to-market plans.' } },
    { idx: '02', img: 'assets/img/doing-2.jpg',
      alt: { ar: 'إياد المغيرة يقود فريق عمل', en: 'Eyad Al-Mughira leading a team' },
      title: { ar: 'أبني الشراكة.', en: 'Build the partnership.' },
      desc: { ar: 'هيكلة صفقات B2B وشراكات تكاملية يكسب فيها الطرفان، ثم إدارة مؤشرات أول تسعين يومًا على الأرض.', en: 'Structuring win-win B2B deals and referral frameworks, then executing the first ninety days on the ground.' } },
    { idx: '03', img: 'assets/img/doing-3.jpg',
      alt: { ar: 'إياد المغيرة في جلسة قيادية', en: 'Eyad Al-Mughira executive portrait' },
      title: { ar: 'أنمّي العلامة.', en: 'Grow the brand.' },
      desc: { ar: 'تأسيس العلامات من الهوية والتغليف حتى قنوات التوزيع ومحركات التجارة الإلكترونية التي تحولها إلى مبيعات.', en: 'Building brands end-to-end — identity, packaging, distribution, and e-commerce engines that drive orders.' } }
  ],

  caps: [
    { group: { ar: 'تطوير الأعمال والاستراتيجية', en: 'Business Development & Strategy' },
      items: [
        { ar: 'الشراكات الاستراتيجية وهيكلة الصفقات', en: 'Strategic partnerships & deal structuring' },
        { ar: 'دراسات الجدوى والنماذج المالية', en: 'Feasibility studies & financial modeling' },
        { ar: 'استراتيجية دخول السوق (GTM)', en: 'Go-to-market (GTM) strategy' },
        { ar: 'التوسع في القنوات والأسواق', en: 'Channel & market expansion' }
      ] },
    { group: { ar: 'التجارة الإلكترونية والنمو', en: 'Commercial & E-Commerce Growth' },
      items: [
        { ar: 'إدارة نون، أمازون، ترينديول وسلة', en: 'Noon, Amazon, Trendyol & Salla operations' },
        { ar: 'السلع الاستهلاكية (FMCG) والتجزئة', en: 'FMCG & retail expansion' },
        { ar: 'إدارة المبيعات وتمكين الفرق', en: 'Sales management & enablement' },
        { ar: 'جلب الوكالات والتوزيع الدولي', en: 'International agencies & distribution' }
      ] },
    { group: { ar: 'العلامة التجارية والتسويق', en: 'Brand & Performance Marketing' },
      items: [
        { ar: 'بناء العلامات التجارية من الصفر', en: 'Building brands from zero' },
        { ar: 'الحملات الرقمية والإعلانات الممولة', en: 'Digital campaigns & paid media' },
        { ar: 'إدارة المعارض والفعاليات الكبرى', en: 'Major expos & event leadership' },
        { ar: 'تطبيقات الذكاء الاصطناعي في التسويق', en: 'AI workflows in marketing' }
      ] },
    { group: { ar: 'القيادة والأدوات التحليلية', en: 'Leadership & Tooling' },
      items: [
        { ar: 'قيادة فرق متعددة التخصصات', en: 'Leading multidisciplinary teams' },
        { ar: 'فحوصات رقمية ومقارنات معيارية', en: 'Digital audits & sector benchmarking' },
        { ar: 'Adobe Creative Suite & Office المتقدم', en: 'Adobe Creative Suite & Advanced Office' },
        { ar: 'لوحات مؤشرات الأداء (KPI Dashboards)', en: 'KPI dashboards & board reporting' }
      ] },
    { group: { ar: 'الأنظمة والأتمتة', en: 'Systems & Automation' },
      items: [
        { ar: 'بناء منصات التشغيل بالذكاء الاصطناعي', en: 'Building operating platforms with AI' },
        { ar: 'أتمتة واتساب والمبيعات والتحصيل', en: 'WhatsApp, sales & collection automation' },
        { ar: 'سير الاعتمادات والصلاحيات والتدقيق', en: 'Approval flows, permissions & audit trails' },
        { ar: 'ربط المنصات ببعضها', en: 'Connecting platforms to each other' }
      ] }
  ],

  cases: [
    { id: 'platform', tab: { ar: 'منصة التشغيل', en: 'Operating Platform' },
      org: { ar: 'دراسة حالة · وكالة تسويق في جدة', en: 'Case study · A Jeddah marketing agency' }, yr: '2026',
      title: { ar: 'منصة تشغيل لوكالة تسويق في جدة · بُنيت من الصفر في ثلاثة أشهر', en: 'An operating platform for a Jeddah marketing agency · built from zero in three months' },
      beats: [
        { h: { ar: 'التحدي التشغيلي', en: 'The Situation' },
          p: { ar: 'وكالة تسويق ضمن مجموعة متعددة القطاعات، تعمل بين واتساب وجداول متفرقة وأدوات اشتراك لا تتحدث مع بعضها. لا مكان واحد يجيب: أين العميل الآن، ومن ينتظر قرار من، وكم حُصّل فعلًا.', en: 'A marketing agency inside a multi-sector group, running on WhatsApp, scattered spreadsheets and subscription tools that did not talk to each other. Nowhere answered: where is this client now, who is waiting on whose decision, and what has actually been collected.' } },
        { h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'قدتُ بناء منصة تشغيل كاملة بالذكاء الاصطناعي، وكتبتُ كل قاعدة عمل فيها بنفسي: من أول رسالة واتساب إلى عرض السعر الموقّع إلكترونيًا، والعقد، والفاتورة، والتحصيل، والمحتوى واعتماده ونشره على تسع منصات، وبوابات للعملاء والمناديب، ومحاسبة وموارد بشرية لكيانين، وجسور موقّعة مع منصات المجموعة الأخرى.', en: 'I led the build of a complete operating platform with AI and wrote every business rule in it myself: from the first WhatsApp message to an e-signed quote, contract, invoice and collection, through content approval and publishing to nine platforms, client and sales-rep portals, accounting and HR for two legal entities, and signed bridges to the group’s other platforms.' } },
        { h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'نظام واحد يشغّل القطاع يوميًا لفريق بثمانية أدوار وصلاحيات، بدل أكثر من أداة اشتراك. كل قرار مالي يمر بتوقيع وسجل تدقيق، وكل رقم في التقارير محسوب من المستند لا مكتوب باليد.', en: 'One system running the sector every day for a team with eight roles and permission levels, in place of several subscription tools. Every financial decision passes a signature and an audit log, and every report figure is computed from the source document, never typed in.' } }
      ],
      hasStudy: false,
      figs: [
        { v: '620', badge: 'doc', p: { ar: 'تعديلًا منشورًا في 88 يومًا', en: 'Changes shipped in 88 days' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '138', badge: 'doc', p: { ar: 'وحدة برمجية · 89 للخادم و49 للواجهة', en: 'Code modules · 89 server, 49 interface' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '49', badge: 'doc', p: { ar: 'ترقية لقاعدة البيانات بلا توقف للخدمة', en: 'Database upgrades with no downtime' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '24', badge: 'doc', p: { ar: 'حزمة اختبار آلي تتجاوز ألف فحص', en: 'Automated test suites, over a thousand checks' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '9', badge: 'doc', p: { ar: 'منصات تواصل تُنشر عليها مباشرة', en: 'Social platforms published to directly' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '84 / 110', badge: 'doc', p: { ar: 'من العملاء المحتملين وصلوا عبر واتساب وسُجّلوا آليًا', en: 'Leads arrived via WhatsApp and were logged automatically' }, b: { ar: 'موثّق', en: 'Documented' } }
      ] },
    { id: 'rafidain', tab: { ar: 'ليالي الرافدين', en: 'Rafidain Nights' },
      org: { ar: 'وكالة عقال (Aqaal) · دراسة استثمارية', en: 'Aqaal Agency · Investment Study' }, yr: '2026',
      title: { ar: 'ليالي الرافدين · تحويل فكرة حفل إلى قرار استثماري محسوب', en: 'Rafidain Nights · Turning a concert pitch into a bankable investment case' },
      beats: [
        { h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'مستثمر أراد إقامة حفل فني عراقي كبير في السعودية، لكن الخطة الأولية استهدفت الجالية العراقية وحدها — شريحة أصغر من أن تغطي التكلفة التشغيلية لحفل تجاري ضخم.', en: 'An investor wanted to stage a major Iraqi concert in Saudi Arabia, but the initial plan targeted only the Iraqi diaspora — too narrow to sustain commercial scale.' } },
        { h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'أعدتُ تموضع الحدث كإنتاج فني عربي/عراقي لجمهور عام. بنيتُ نموذجًا ماليًا بأربعة سيناريوهات مع تحليل حساسية، وتقييمًا موزونًا لاختيار الفنانين، وقمع تسويق متكامل بتكلفة استحواذ (CAC) محسوبة.', en: 'Repositioned it for a broad Saudi audience. Authored a 4-scenario financial model with sensitivity testing, weighted artist ranking, and full-funnel GTM with computed CAC.' } },
        { h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'توصية استثمارية واضحة بالمضي، مشروطة بنموذج شراكة أعاد توزيع المخاطر وخفّض نقطة التعادل من 83% من التذاكر إلى 42% فقط.', en: 'Delivered a conditional-go board recommendation backed by a partnership structure that slashed break-even from 83% down to 42%.' } }
      ],
      hasStudy: true,
      studyFigs: [
        { v: '83% → 42%', badge: 'doc', p: { ar: 'انخفاض نقطة التعادل بعد إعادة هيكلة الشراكة', en: 'Break-even reduction after restructuring' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '4', badge: 'doc', p: { ar: 'سيناريوهات مالية متكاملة مع تحليل حساسية', en: 'Financial scenarios with sensitivity testing' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '89M', badge: 'est', p: { ar: 'زائر فعاليات في السعودية 2025 (رقم القطاع المرجعي)', en: 'Saudi event visitors 2025 (sector benchmark)' }, b: { ar: 'مرجعي', en: 'Benchmark' } }
      ] },
    { id: 'eventx', tab: { ar: 'شراكة EventX', en: 'EventX B2B' },
      org: { ar: 'وكالة عقال · شراكة B2B استراتيجية', en: 'Aqaal Agency · B2B Partnership' }, yr: '2026',
      title: { ar: 'شراكة EventX · فتح سوقين بلا تكلفة استحواذ إضافية', en: 'EventX · Opening two commercial pipelines at zero added CAC' },
      beats: [
        { h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'شركة فعاليات قوية جدًا في التنفيذ الميداني، لكن تسويقها وحضورها الرقمي متأخران عن قدراتها الفعلية على الأرض.', en: 'A strong events execution company whose digital presence and marketing lagged behind its on-ground delivery.' } },
        { h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'صممتُ شراكة تكاملية لا تنافسية: هم يتولون التنفيذ الميداني ونحن نقود التسويق والهوية والمنصات، مع إطار إحالات متبادل عبر قاعدة 4,700+ جهة اتصال و900+ نشاط تجاري.', en: 'Engineered a complementary partnership with a mutual-referral engine across 4,700+ contacts & 900+ businesses and 90-day KPIs.' } },
        { h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'إطار عمل B2B جاهز للتنفيذ يتيح لكل طرف الوصول المباشر إلى عملاء الطرف الآخر بتكلفة استحواذ شبه صفرية.', en: 'An executable B2B alliance giving each partner direct access to the other’s enterprise base.' } }
      ], hasStudy: false },
    { id: 'onopack', tab: { ar: 'أونو باك والوكالات', en: 'Ono Pack & Agencies' },
      org: { ar: 'شركة الحتال المحدودة · FMCG والتوزيع', en: 'Al-Hattal Co. Ltd. · FMCG & Distribution' }, yr: '2024–2025',
      title: { ar: 'أونو باك · بناء علامة من الصفر وجلب وكالات دولية للسوق السعودي', en: 'Ono Pack · Launching a brand from zero & securing international agencies' },
      beats: [
        { h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'شركة توزيع تعمل بهوامش محدودة لعدم امتلاكها علامة تجارية خاصة بها ترفع القيمة السوقية وتثبّت الولاء في نقاط البيع.', en: 'A distribution firm constrained by wholesale margins without an owned consumer brand.' } },
        { h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'قدتُ تأسيس علامة «أونو باك» بالكامل من الهوية وتصميم العبوات حتى قنوات التوزيع، وبالتوازي استقطبتُ وكالتي ويلز (الأردن) وبرودكس (تركيا) للسوق السعودي.', en: 'Built Ono Pack end-to-end while securing Saudi distribution agencies for Wells (Jordan) and Prodex (Turkey).' } },
        { h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'علامة استهلاكية قائمة ومنافسة في السوق، ومحفظة تجارية توسعت بثلاث وكالات دولية وقنوات توزيع جديدة.', en: 'A live Saudi consumer brand alongside an expanded international agency portfolio.' } }
      ], hasStudy: false }
  ],

  archiveCats: [
    { id: 'all', label: { ar: 'الكل (14)', en: 'All (14)' } },
    { id: 'brand', label: { ar: 'الهوية والتصميم', en: 'Brand & Design' } },
    { id: 'campaigns', label: { ar: 'الحملات والمحتوى', en: 'Campaigns & Content' } },
    { id: 'ecom', label: { ar: 'التجارة والمنتجات', en: 'E-Commerce & Products' } },
    { id: 'corp', label: { ar: 'أعمال الشركات', en: 'Corporate Archives' } }
  ],

  archive: [
    { cat: 'brand', n: { ar: 'الهوية التجارية', en: 'Brand identity' }, u: 'https://drive.google.com/drive/folders/1NtgPX6dfMFnA5v1QcJarhz4iybyu5z0c' },
    { cat: 'campaigns', n: { ar: 'الحملات الإعلانية', en: 'Ad campaigns' }, u: 'https://drive.google.com/drive/folders/17SzHIVawDM9asnB89jkn0cenMN59DbpJ' },
    { cat: 'campaigns', n: { ar: 'بوستات السوشيال ميديا', en: 'Social media posts' }, u: 'https://drive.google.com/drive/folders/1VH0CA2kMCdKGlSbahsnIguw3B1mJojvY' },
    { cat: 'campaigns', n: { ar: 'أعمال المحتوى', en: 'Content work' }, u: 'https://drive.google.com/drive/folders/11t1bvbBIuG58LrZmKn8_Dx6y1pbhKIvA' },
    { cat: 'campaigns', n: { ar: 'الموشن جرافيك', en: 'Motion graphics' }, u: 'https://drive.google.com/drive/folders/1KjvJbxdtb2EVDFaydisryRX2wFFxBTMt' },
    { cat: 'brand', n: { ar: 'أعمال التصاميم', en: 'General design' }, u: 'https://drive.google.com/drive/folders/1K0Frls5Vy3XEaCM4uyOMj2borym4GbNe' },
    { cat: 'brand', n: { ar: 'تصاميم المنيو', en: 'Menu design' }, u: 'https://drive.google.com/drive/folders/1S_kMXX2zJqAexgyDnktVp73iB4pc4jmc' },
    { cat: 'campaigns', n: { ar: 'بوستات الذكاء الاصطناعي', en: 'AI marketing posts' }, u: 'https://drive.google.com/drive/folders/1yP5HqEwwPZCR5oCjx_Gqn2P18eIhFD5o' },
    { cat: 'ecom', n: { ar: 'قائمة الأصناف', en: 'Product catalogues' }, u: 'https://drive.google.com/drive/folders/1pJoiRb6C7qiFYc7FU1BsKx8DVBrDF_he' },
    { cat: 'ecom', n: { ar: 'تصوير المنتجات للمتاجر', en: 'Online product photography' }, u: 'https://drive.google.com/drive/folders/1hEb0D9Sog0hSA9NnB0OQrps0IgUP14dw' },
    { cat: 'ecom', n: { ar: 'شهادات الأصناف', en: 'Product certificates' }, u: 'https://drive.google.com/drive/folders/1SDRNow8wNQr6SpMBIGvRKH6rr5enEqgN' },
    { cat: 'corp', n: { ar: 'أعمال شركة الحتال', en: 'Al-Hattal portfolio' }, u: 'https://drive.google.com/drive/folders/1JPtpZPF18weRGTa-eetud6aek7AZvZ4c' },
    { cat: 'corp', n: { ar: 'مودو ومجموعة الأحلام', en: 'Modo & Al-Ahlam' }, u: 'https://drive.google.com/drive/folders/1jaGyez1zSLCBLWPL1u309bmf1MvaXrBW' },
    { cat: 'corp', n: { ar: 'مجلد دفاتر (زاد)', en: 'Dfatir (Zad) portfolio' }, u: 'https://drive.google.com/drive/folders/10WBOwJWSsIzHv_x1oyynBTNrDJl3gRlu' }
  ],

  roles: [
    { when: { ar: 'سبتمبر 2026 – الآن', en: 'Sep 2026 – Present' }, now: true, defaultOpen: true,
      role: { ar: 'مدير قطاع التسويق', en: 'Head of the Marketing Sector' },
      org: { ar: 'مجموعة تجارية متعددة القطاعات · جدة', en: 'A multi-sector business group · Jeddah' },
      bullets: [
        { ar: 'قيادة قطاع التسويق: المبيعات والعملاء والمحتوى والحملات والفريق.', en: 'Leading the marketing sector: sales, clients, content, campaigns and the team.' },
        { ar: 'تصميم وقيادة بناء منصة التشغيل الكاملة للقطاع بالذكاء الاصطناعي خلال ثلاثة أشهر (620 تعديلًا منشورًا، 138 وحدة، 24 حزمة اختبار).', en: 'Designed and led the AI-assisted build of the sector’s full operating platform in three months (620 shipped changes, 138 modules, 24 test suites).' }
      ] },
    { when: { ar: 'سبتمبر 2026 – الآن', en: 'Sep 2026 – Present' }, now: true,
      role: { ar: 'مدير التطوير للقطاعات والكيان الأم', en: 'Director of Development, all sectors & parent company' },
      org: { ar: 'مجموعة تجارية متعددة القطاعات · جدة', en: 'A multi-sector business group · Jeddah' },
      bullets: [
        { ar: 'تطوير الأعمال والأنظمة على مستوى قطاعات المجموعة والكيان الأم.', en: 'Business and systems development across the group’s sectors and the parent company.' },
        { ar: 'ربط منصات المجموعة بجسور موقّعة لاعتمادات الرئيس التنفيذي وطلبات الصرف وتوقيع العقود.', en: 'Connected the group’s platforms through signed bridges for CEO approvals, purchase requests and contract signing.' }
      ] },
    { when: { ar: '2026 – سبتمبر 2026', en: '2026 – Sep 2026' },
      role: { ar: 'مدير المشاريع والتطوير', en: 'Projects & Development Manager' },
      org: { ar: 'وكالة عقال (3qal.sa) — تابعة لبولد براند · جدة', en: 'Aqaal Agency (3qal.sa) — a Bold Brand company · Jeddah' },
      bullets: [
        { ar: 'قيادة تطوير الأعمال والاستراتيجية التجارية لوكالة إبداع وتسويق سعودية.', en: 'Lead business development and commercial strategy for a Saudi creative & marketing agency.' },
        { ar: 'إعداد دراسة استثمارية متكاملة لمشروع ترفيهي كبير (4 سيناريوهات مالية، تحليل حساسية، قمع تسويق وCAC).', en: 'Authored a full investment feasibility study (4 scenarios, sensitivity testing, full-funnel CAC).' },
        { ar: 'هيكلة شراكة استراتيجية B2B عبر قاعدة علاقات تضم 4,700+ جهة و900+ نشاط تجاري.', en: 'Structured a B2B strategic partnership leveraging a 4,700+ contact / 900+ business network.' }
      ] },
    { when: { ar: 'يونيو – سبتمبر 2026', en: 'Jun – Sep 2026' },
      role: { ar: 'مدير التطوير', en: 'Development Director' },
      org: { ar: 'بولد براند · السعودية', en: 'Bold Brand · Saudi Arabia' },
      bullets: [
        { ar: 'قيادة تطوير الشركة والمشاركة في تأسيس وكالة عقال كعلامة تابعة لبولد براند.', en: 'Leading company development and co-establishing Aqaal Agency as a Bold Brand subsidiary.' },
        { ar: 'تنفيذ فحص رقمي شامل ومقارنة معيارية مع 14 جهة وخطة من 3 مراحل لمجلس إدارة عميل مؤسسي كبير.', en: 'Delivered a 14-organization digital audit & benchmark and a 3-phase board roadmap.' }
      ] },
    { when: { ar: 'حتى مايو 2026', en: 'Until May 2026' },
      role: { ar: 'مدير التسويق', en: 'Marketing Director' },
      org: { ar: 'شركة حلول كير · جدة', en: 'Hulul Care · Jeddah' },
      bullets: [
        { ar: 'إدارة أكثر من 1,500 صنف ومنتج على نون وترينديول وأمازون وسلة.', en: 'Managed 1,500+ SKUs across Noon, Trendyol, Amazon, and Salla.' },
        { ar: 'نمو 95%+ في الطلبات والمبيعات ونمو تجاوز 99% في الحصة السوقية مقابل المنافسين.', en: 'Delivered 95%+ order/sales growth and 99%+ market share growth vs. competitors.' }
      ] },
    { when: { ar: 'خبرة قيادية', en: 'Leadership Role' },
      role: { ar: 'مدير التسويق', en: 'Marketing Manager' },
      org: { ar: 'شركة الحتال المحدودة · جدة', en: 'Al-Hattal Co. Ltd. · Jeddah' },
      bullets: [
        { ar: 'بناء علامة «أونو باك» الاستهلاكية من الصفر: هوية وتغليف وقنوات توزيع.', en: 'Built Ono Pack consumer brand from scratch: identity, packaging, and distribution.' },
        { ar: 'جلب وكالتي ويلز (الأردن) وبرودكس (تركيا) للسوق السعودي وقيادة المعارض الكبرى.', en: 'Secured international distribution agencies (Wells Jordan & Prodex Turkey).' }
      ] },
    { when: { ar: 'ديسمبر 2023 – مايو 2024', en: 'Dec 2023 – May 2024' },
      role: { ar: 'مدير التسويق والمبيعات', en: 'Sales & Marketing Manager' },
      org: { ar: 'وكالة وسمة التميز للإعلان · جدة', en: 'Wasmat Al-Tamayuz Agency · Jeddah' },
      bullets: [{ ar: 'إدارة شاملة للتسويق والمبيعات والحملات الرقمية وإدارة علاقات العملاء (CRM).', en: 'End-to-end sales, digital campaign strategy, and CRM management.' }] },
    { when: { ar: 'يناير 2022 – ديسمبر 2023', en: 'Jan 2022 – Dec 2023' },
      role: { ar: 'مدير تنفيذي', en: 'Executive Manager' },
      org: { ar: 'مؤسسة المسار التقني · الطائف', en: 'Technical Path Est. · Taif' },
      bullets: [{ ar: 'الإدارة التشغيلية والتسويقية وتمثيل المؤسسة في معرض الشرق الأوسط للتعليم 2022.', en: 'Operations & marketing leadership; represented at Middle East Education Expo 2022.' }] },
    { when: { ar: 'يناير 2020 – ديسمبر 2021', en: 'Jan 2020 – Dec 2021' },
      role: { ar: 'مدير التسويق والمبيعات', en: 'Sales & Marketing Manager' },
      org: { ar: 'Art Marketing Agency · الطائف', en: 'Art Marketing Agency · Taif' },
      bullets: [{ ar: 'قيادة قسم التسويق وبناء الحملات الإعلانية والإشراف على المندوبين.', en: 'Led marketing department, campaign execution, and sales supervision.' }] },
    { when: { ar: 'نوفمبر 2018 – مايو 2021', en: 'Nov 2018 – May 2021' },
      role: { ar: 'مدير الخدمات الإلكترونية', en: 'E-Services Manager' },
      org: { ar: 'مؤسسة دفاتر (زاد) · الطائف', en: 'Dfatir Est. (Zad) · Taif' },
      bullets: [{ ar: 'إدارة معالجة البيانات والأرشفة وتطوير مسارات الخدمات الإلكترونية.', en: 'Data processing, digital archiving, and e-services operations.' }] },
    { when: { ar: 'حتى نوفمبر 2018', en: 'Until Nov 2018' },
      role: { ar: 'مسؤول مشتريات', en: 'Procurement Officer' },
      org: { ar: 'مطاعم مودو · مجموعة الأحلام · جدة', en: 'Modo Restaurants · Al-Ahlam Group · Jeddah' },
      bullets: [{ ar: 'أوامر الشراء وإدارة سلاسل التوريد والمستودعات.', en: 'Purchase orders, supply chain, and warehouse operations.' }] },
    { when: { ar: 'أبريل 2017 – أكتوبر 2018', en: 'Apr 2017 – Oct 2018' },
      role: { ar: 'سكرتير تنفيذي', en: 'Executive Secretary' },
      org: { ar: 'مجموعة الأحلام القابضة · جدة', en: 'Al-Ahlam Holding Group · Jeddah' },
      bullets: [{ ar: 'الخطابات الرسمية والدعم التنفيذي والمشاركة في مهرجان الورود بالطائف (الدورة الأولى).', en: 'Executive support and 1st Taif Rose Festival participation.' }] }
  ],

  creds: [
    { y: '2018', n: { ar: 'بكالوريوس إدارة أعمال', en: 'Bachelor of Business Administration' }, by: { ar: 'جامعة السودان المفتوحة · نظم المعلومات الإدارية', en: 'Open University of Sudan · Management Information Systems' }, u: 'https://drive.google.com/file/d/1fkYdYW6YYHjCPB2zDwRNmzQgDq44FeIJ/view' },
    { y: '2023', n: { ar: 'مهارات التسويق الفعّال', en: 'Effective Marketing Skills' }, by: { ar: 'Google Digital Garage', en: 'Google Digital Garage' } },
    { y: '2024', n: { ar: 'الذكاء الاصطناعي في التسويق', en: 'AI in Marketing Workshop' }, by: { ar: 'برنامج تدريبي متقدم', en: 'Advanced Training Programme' } }
  ],

  brands: [
    { logo: 'assets/img/brands/aqaal.svg', mark: 'ع', n: { ar: 'وكالة عقال', en: 'Aqaal Agency' }, t: { ar: 'تطوير أعمال وقيادة مشاريع', en: 'Projects & BD leadership' } },
    { logo: 'assets/img/brands/boldbrand.png', mark: 'B', n: { ar: 'بولد براند', en: 'Bold Brand' }, t: { ar: 'إدارة التطوير والتأسيس', en: 'Development director' } },
    { logo: 'assets/img/brands/hululcare.png', mark: 'HC', n: { ar: 'حلول كير', en: 'Hulul Care' }, t: { ar: 'محفظة 1,500+ صنف', en: '1,500+ SKU portfolio' } },
    { mark: 'OP', n: { ar: 'أونو باك', en: 'Ono Pack' }, t: { ar: 'بنيتُها من الصفر', en: 'Built from zero' } },
    { mark: 'W', n: { ar: 'ويلز · الأردن', en: 'Wells · Jordan' }, t: { ar: 'وكالة أدخلتُها السوق', en: 'Agency secured for KSA' } },
    { mark: 'P', n: { ar: 'برودكس · تركيا', en: 'Prodex · Turkey' }, t: { ar: 'وكالة أدخلتُها السوق', en: 'Agency secured for KSA' } },
    { logo: 'assets/img/brands/aquasoft.png', mark: 'A', plate: true, n: { ar: 'أكواسوفت', en: 'Aquasoft' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/gracias.png', mark: 'G', n: { ar: 'قراسياس', en: 'Gracias' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/marigold.png', mark: 'M', n: { ar: 'ماريقولد', en: 'Marigold' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/mrm.png', mark: 'M', plate: true, n: { ar: 'Mr.M', en: 'Mr.M' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/biadalwaraq.png', mark: 'ب', plate: true, n: { ar: 'بياض الورق', en: 'Biad Alwaraq' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/cupak.png', mark: 'ك', n: { ar: 'كوبك', en: 'Cupak' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/predocare.png', mark: 'P', plate: true, n: { ar: 'بريدو كير', en: 'Predo Care' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } },
    { logo: 'assets/img/brands/unopack.png', mark: 'U', n: { ar: 'يونو باك', en: 'Uno Pack' }, t: { ar: 'إدارة ونمو تجاري', en: 'Commercial growth' } }
  ],

  expos: [
    { y: '2016–2025', n: { ar: 'معرض الموضة والجمال', en: 'Beauty World Expo' }, r: { ar: 'جدة · إدارة المشاركة الكاملة وتصميم منصات العرض', en: 'Jeddah · Full participation & booth design' } },
    { y: '2025', n: { ar: 'معرض لمسة ملكة بعيون حجازية', en: 'Lamsat Malika Expo' }, r: { ar: 'جدة · إدارة الحضور التسويقي', en: 'Jeddah · Marketing presence leadership' } },
    { y: '2024', n: { ar: 'معرض فابكس (FABEX)', en: 'FABEX Saudi Arabia' }, r: { ar: 'السعودية · تنظيم وإدارة مشاركة الشركة', en: 'KSA · Corporate exhibition management' } },
    { y: '2023–2025', n: { ar: 'معرض جدة الدولي للزراعة والغذاء', en: "Jeddah Int'l Agriculture & Food Expo" }, r: { ar: 'جدة · بناء شراكات مع الموردين والموزعين', en: 'Jeddah · Supplier & distributor partnerships' } },
    { y: '2024–2025', n: { ar: 'المعرض التجاري الدولي', en: 'International Trade Exhibition' }, r: { ar: 'السعودية · تمثيل الشركات وبناء علاقات تجارية', en: 'KSA · Representation & commercial relations' } },
    { y: '2023', n: { ar: 'ذي أرينا الرياض', en: 'The Arena Riyadh' }, r: { ar: 'الرياض · المشاركة التسويقية وعرض المنتجات', en: 'Riyadh · Commercial showcase & activation' } },
    { y: '2017 · 2023', n: { ar: 'معرض جدة الدولي للكتاب', en: "Jeddah Int'l Book Fair" }, r: { ar: 'جدة · المشاركة الإعلانية والخدمات التسويقية', en: 'Jeddah · Advertising & marketing operations' } },
    { y: '2022', n: { ar: 'معرض الشرق الأوسط للتعليم والتدريب', en: 'Middle East Education & Training Expo' }, r: { ar: 'الطائف · إدارة مشاركة المؤسسة', en: 'Taif · Institutional representation' } },
    { y: '2017', n: { ar: 'معرض فوديكس (FOODEX)', en: 'FOODEX Saudi' }, r: { ar: 'السعودية · إدارة وتنسيق المشاركة', en: 'KSA · Participation coordination' } },
    { y: '2016', n: { ar: 'مهرجان الورود بالطائف · الدورة الأولى', en: 'Taif Rose Festival · 1st Edition' }, r: { ar: 'الطائف · إدارة الفعاليات التسويقية المصاحبة', en: 'Taif · Accompanying marketing events' } }
  ],

  faq: [
    { q: { ar: 'هل هذه الأرقام حقيقية وقابلة للتحقق؟', en: 'Are these commercial numbers real and verifiable?' },
      a: { ar: 'نعم. كل رقم على هذه الصفحة يذكر مصدره المباشر، وأي رقم لم أستطع توثيقه لم أضعه. يمكنك طلب الدراسة أو الملف التنفيذي خلف أي رقم.', en: 'Yes. Every metric names its exact source, and unverified numbers are intentionally excluded.' } },
    { q: { ar: 'عملتَ في الوكالات والسلع الاستهلاكية والتجارة الإلكترونية؛ ما هويتك المهنية الأساسية؟', en: 'You span agencies, FMCG, and e-commerce. What is your core discipline?' },
      a: { ar: 'قيادة تجارية وتطوير أعمال. القطاع يتغير، لكن الجوهر واحد: اكتشاف الفرصة، بناء الجدوى، إغلاق الشراكة، ثم تشغيل محرك النمو على الأرض.', en: 'Commercial leadership. Industries shift, the discipline stays constant: spot the opening, build the financial case, close it, and run execution.' } },
    { q: { ar: 'هل بنيتَ المنصة بنفسك؟', en: 'Did you build the platform yourself?' },
      a: { ar: 'صممتُها وأدرتُ بناءها بالذكاء الاصطناعي، وكل قاعدة عمل فيها قراري. لستُ مبرمجًا تقليديًا، وهذا بالضبط ما تغيّر: من يفهم العمل يستطيع الآن أن يبني نظامه.', en: 'I designed it and directed its build with AI, and every business rule in it is my decision. I am not a traditional programmer, and that is exactly what changed: the person who understands the business can now build its system.' } },
    { q: { ar: 'ما نوع الفرص التي ترحب بمناقشتها الآن؟', en: 'What collaborations or roles are you open to?' },
      a: { ar: 'الشراكات الاستراتيجية، تطوير الأعمال، التوسع التجاري، وبناء العلامات في السوق السعودي والخليجي.', en: 'Strategic partnerships, business development, commercial expansion, and brand building across KSA & GCC.' } },
    { q: { ar: 'هل تعمل وتقدم العروض بالعربية والإنجليزية؟', en: 'Do you operate in both Arabic and English?' },
      a: { ar: 'العربية لغتي الأم وإنجليزيتي متقدمة — سواء في صياغة الدراسات والعروض الاستثمارية أو التفاوض أمام مجالس الإدارة والشركاء الدوليين.', en: 'Arabic is my native language and my English is advanced — fluent across investment decks, boardrooms, and international negotiations.' } }
  ]
};

var ICONS = {
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  wa:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5Z"/></svg>',
  in:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.6v.1M11.8 16.5v-6M16.2 16.5v-3.3a2.2 2.2 0 0 0-4.4 0"/></svg>',
  cv:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/></svg>',
  ig:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/></svg>',
  ext:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
};

var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';

function el(tag, cls, html){
  var n = document.createElement(tag);
  if(cls) n.className = cls;
  if(html != null) n.innerHTML = html;
  return n;
}
function bi(tag, cls, pair){
  var n = el(tag, cls);
  n.setAttribute('data-ar', pair.ar);
  n.setAttribute('data-en', pair.en);
  n.textContent = pair[lang];
  return n;
}

/* ==========================================================================
   1. EXACT MAINFRAME MOUSE-SCRUB ENGINE (SENSITIVITY = 0.8 + seek queue)
   Drives Eyad's 3-angle 3D cartoon character smoothly left <-> center <-> right
   AND also supports a drop-in <video id="bgVideo"> with exact onSeeked gating
   ========================================================================== */
function initMouseScrub(){
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = $('#bgStage');
  var rig = $('#bgScrubRig');
  var video = $('#bgVideo');
  if(!stage || !rig) return;

  var SENSITIVITY = 0.8;
  var prevX = null;
  var targetProgress = 0.5; /* 0 = turned left, 0.5 = center, 1 = turned right */
  var currentProgress = 0.5;
  var raf = null;

  /* Video seek queue state (exact Mainframe onSeeked pattern) */
  var seeking = false;
  var targetTime = 0;

  function seekVideo(){
    if(!video || !video.duration || !video.classList.contains('active')) return;
    if(seeking) return;
    if(Math.abs(video.currentTime - targetTime) < 0.01) return;
    seeking = true;
    video.currentTime = targetTime;
  }
  if(video){
    video.addEventListener('seeked', function(){
      seeking = false;
      if(Math.abs(video.currentTime - targetTime) >= 0.015){
        seekVideo();
      }
    });
  }

  function renderScrub(p){
    /* Cross-fade smoothly between 3 matched 3D angles (0..0.5: Left->Front, 0.5..1: Front->Right) */
    var opLeft = clamp((0.5 - p) * 2, 0, 1);
    var opRight = clamp((p - 0.5) * 2, 0, 1);
    var opFront = 1 - Math.abs(p - 0.5) * 2;
    stage.style.setProperty('--op-left', opLeft.toFixed(3));
    stage.style.setProperty('--op-front', opFront.toFixed(3));
    stage.style.setProperty('--op-right', opRight.toFixed(3));

    /* Subtle horizontal studio pan */
    var panX = (p - 0.5) * -28;
    rig.style.setProperty('--pan-x', panX.toFixed(1) + 'px');

    if(video && video.duration && video.classList.contains('active')){
      targetTime = clamp(p * video.duration, 0, video.duration);
      seekVideo();
    }
  }

  renderScrub(0.5);
  if(reduced) return;

  function tick(){
    var d = targetProgress - currentProgress;
    currentProgress += d * 0.14;
    renderScrub(currentProgress);
    if(Math.abs(d) > 0.001){
      raf = requestAnimationFrame(tick);
    } else {
      currentProgress = targetProgress;
      renderScrub(currentProgress);
      raf = null;
    }
  }

  window.addEventListener('mousemove', function(e){
    var currentX = e.clientX;
    if(prevX === null){
      prevX = currentX;
      return;
    }
    var delta = currentX - prevX;
    prevX = currentX;

    /* Exact formula: (delta / window.innerWidth) * SENSITIVITY */
    var dirSign = document.documentElement.dir === 'rtl' ? -1 : 1;
    targetProgress = clamp(targetProgress + (delta / Math.max(1, window.innerWidth)) * SENSITIVITY * dirSign, 0, 1);

    if(!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
}

/* ==========================================================================
   2. EXACT TYPEWRITER HOOK (speed = 38ms, startDelay = 600ms, blinking 2px cursor)
   ========================================================================== */
var twTimer = null, twInterval = null;
function startTypewriter(){
  var textNode = $('#typewriterText');
  var cursor = $('#typewriterCursor');
  if(!textNode || !cursor) return;

  clearTimeout(twTimer);
  clearInterval(twInterval);

  var fullText = GREETING[lang] || GREETING.ar;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    textNode.textContent = fullText;
    cursor.classList.add('done');
    return;
  }

  textNode.textContent = '';
  cursor.classList.remove('done');
  var idx = 0;

  twTimer = setTimeout(function(){
    twInterval = setInterval(function(){
      idx++;
      textNode.textContent = fullText.slice(0, idx);
      if(idx >= fullText.length){
        clearInterval(twInterval);
        cursor.classList.add('done');
      }
    }, 38);
  }, 600);
}

/* ==========================================================================
   3. RENDER PORTFOLIO SECTIONS
   ========================================================================== */
function renderAll(){
  /* Proof */
  var pg = $('#proofGrid');
  DATA.proof.forEach(function(item){
    var card = el('article', 'spot-card proof-card reveal');
    var top = el('div');
    var num = el('div', 'proof-num num', item.display);
    num.setAttribute('data-target', item.num);
    num.setAttribute('data-suffix', item.suffix);
    top.appendChild(num);
    top.appendChild(bi('p', 'proof-label', item.label));
    card.appendChild(top);
    var src = el('div', 'proof-src');
    src.appendChild(el('span', 'proof-diamond'));
    src.appendChild(bi('span', null, item.src));
    card.appendChild(src);
    pg.appendChild(card);
  });

  /* Pillars */
  var pl = $('#pillarsGrid');
  DATA.pillars.forEach(function(p){
    var card = el('article', 'spot-card pillar-card reveal');
    var media = el('div', 'pillar-media');
    media.appendChild(el('span', 'pillar-idx num', p.idx));
    var img = el('img');
    img.src = p.img; img.loading = 'lazy'; img.decoding = 'async';
    img.setAttribute('data-alt-ar', p.alt.ar); img.setAttribute('data-alt-en', p.alt.en);
    img.alt = p.alt[lang];
    media.appendChild(img);
    card.appendChild(media);
    var body = el('div', 'pillar-body');
    body.appendChild(bi('h3', null, p.title));
    body.appendChild(bi('p', null, p.desc));
    card.appendChild(body);
    pl.appendChild(card);
  });

  /* Capabilities */
  var cg = $('#capsGrid');
  DATA.caps.forEach(function(col){
    var box = el('div', 'cap-col');
    box.appendChild(bi('h4', null, col.group));
    var ul = el('ul');
    col.items.forEach(function(it){ ul.appendChild(bi('li', null, it)); });
    box.appendChild(ul);
    cg.appendChild(box);
  });

  /* Cases */
  var tabs = $('#caseTabs'), stage = $('#caseStage');
  DATA.cases.forEach(function(c, idx){
    var t = el('button', 'case-tab' + (idx === 0 ? ' active' : ''));
    t.type = 'button'; t.setAttribute('role', 'tab');
    t.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    t.setAttribute('data-case', c.id);
    t.appendChild(el('span', 'tab-num num', '0' + (idx + 1)));
    t.appendChild(bi('span', null, c.tab));
    tabs.appendChild(t);

    var panel = el('div', 'case-panel' + (idx === 0 ? ' active' : ''));
    panel.id = 'case-' + c.id;
    var meta = el('div', 'case-meta');
    meta.appendChild(bi('span', 'case-org', c.org));
    meta.appendChild(el('span', 'case-yr num', c.yr));
    panel.appendChild(meta);
    panel.appendChild(bi('h3', 'case-title', c.title));

    var beats = el('div', 'beats-grid');
    c.beats.forEach(function(b){
      var bt = el('div', 'beat');
      bt.appendChild(bi('h4', null, b.h));
      bt.appendChild(bi('p', null, b.p));
      beats.appendChild(bt);
    });
    panel.appendChild(beats);

    if(c.hasStudy){
      var drawer = el('div', 'study-drawer');
      var head = el('div', 'study-head');
      var btn = el('button', 'hold-btn');
      btn.type = 'button'; btn.id = 'holdBtn';
      var lbl = bi('span', null, { ar: 'اضغط مع الاستمرار لفتح أرقام الدراسة', en: 'Hold to reveal verified study figures' });
      lbl.setAttribute('data-ar-done', 'أرقام الدراسة مفتوحة');
      lbl.setAttribute('data-en-done', 'Study figures unlocked');
      btn.appendChild(lbl);
      head.appendChild(btn);
      head.appendChild(bi('span', 'study-hint', { ar: 'تفاعل مباشر لإظهار مؤشرات الجدوى الموثقة', en: 'Press & hold to unlock documented metrics' }));
      drawer.appendChild(head);

      var bev = el('div', 'be-visual');
      var r1 = el('div', 'be-row');
      r1.appendChild(bi('span', 'be-lbl', { ar: 'نقطة التعادل قبل الهيكلة', en: 'Break-even before' }));
      r1.appendChild(el('div', 'be-track', '<div class="be-bar before" style="width:83%"></div>'));
      r1.appendChild(el('strong', 'num', '83%'));
      var r2 = el('div', 'be-row');
      r2.appendChild(bi('span', 'be-lbl', { ar: 'نقطة التعادل بعد الشراكة', en: 'Break-even after' }));
      r2.appendChild(el('div', 'be-track', '<div class="be-bar after" style="width:42%"></div>'));
      r2.appendChild(el('strong', 'num', '42%'));
      bev.appendChild(r1); bev.appendChild(r2);
      drawer.appendChild(bev);

      var figs = el('div', 'study-figs'); figs.id = 'studyFigs';
      c.studyFigs.forEach(function(f){
        var fg = el('div', 'sfig');
        fg.appendChild(el('strong', 'num', f.v));
        fg.appendChild(bi('p', null, f.p));
        fg.appendChild(bi('span', 'sbadge ' + f.badge, f.b));
        figs.appendChild(fg);
      });
      drawer.appendChild(figs);
      panel.appendChild(drawer);
    } else if(c.figs){
      var sd = el('div', 'study-drawer');
      var sf = el('div', 'study-figs');
      sf.style.setProperty('--h', '1');
      c.figs.forEach(function(f){
        var fg = el('div', 'sfig');
        fg.appendChild(el('strong', 'num', f.v));
        fg.appendChild(bi('p', null, f.p));
        fg.appendChild(bi('span', 'sbadge ' + f.badge, f.b));
        sf.appendChild(fg);
      });
      sd.appendChild(sf);
      panel.appendChild(sd);
    }
    stage.appendChild(panel);
  });

  /* Archive */
  var af = $('#archiveFilters');
  DATA.archiveCats.forEach(function(cat, idx){
    var b = bi('button', 'af-btn' + (idx === 0 ? ' active' : ''), cat.label);
    b.type = 'button'; b.setAttribute('data-cat', cat.id);
    af.appendChild(b);
  });
  var ag = $('#archiveGrid');
  DATA.archive.forEach(function(a){
    var link = el('a', 'arc-link');
    link.href = a.u; link.target = '_blank'; link.rel = 'noopener';
    link.setAttribute('data-cat', a.cat);
    link.appendChild(bi('span', null, a.n));
    link.insertAdjacentHTML('beforeend', ICONS.ext);
    ag.appendChild(link);
  });

  /* Career */
  var cl = $('#careerList');
  DATA.roles.forEach(function(r, idx){
    var li = el('li', 'role-item' + (r.defaultOpen ? ' open' : ''));
    var trig = el('button', 'role-trigger');
    trig.type = 'button';
    trig.setAttribute('aria-expanded', r.defaultOpen ? 'true' : 'false');
    trig.setAttribute('aria-controls', 'role-det-' + idx);
    trig.appendChild(bi('span', 'role-when', r.when));
    var main = el('div', 'role-main');
    main.appendChild(bi('strong', null, r.role));
    main.appendChild(bi('span', null, r.org));
    trig.appendChild(main);
    trig.appendChild(r.now ? bi('span', 'role-now', { ar: 'حالي', en: 'Current' }) : el('span'));
    trig.appendChild(el('span', 'role-chevron', ICONS.chev));
    li.appendChild(trig);

    var det = el('div', 'role-details'); det.id = 'role-det-' + idx;
    var inner = el('div', 'role-details-in');
    var ul = el('ul');
    r.bullets.forEach(function(b){ ul.appendChild(bi('li', null, b)); });
    inner.appendChild(ul); det.appendChild(inner); li.appendChild(det);
    cl.appendChild(li);
  });

  /* Credentials */
  var crg = $('#credsGrid');
  DATA.creds.forEach(function(c){
    var card = el(c.u ? 'a' : 'article', 'spot-card cred-card');
    if(c.u){ card.href = c.u; card.target = '_blank'; card.rel = 'noopener'; }
    card.appendChild(el('span', 'cred-yr num', c.y));
    card.appendChild(bi('strong', null, c.n));
    card.appendChild(bi('span', 'cred-by', c.by));
    if(c.u){
      var lk = el('span', 'cred-link');
      lk.appendChild(bi('span', null, { ar: 'الاطلاع على الشهادة', en: 'View certificate' }));
      lk.insertAdjacentHTML('beforeend', ICONS.ext);
      card.appendChild(lk);
    }
    crg.appendChild(card);
  });

  /* Brands */
  var mq = $('#marqueeTrack');
  var logoBrands = DATA.brands.filter(function(b){ return !!b.logo; });
  logoBrands.concat(logoBrands).forEach(function(b){
    var pill = el('div', 'm-pill');
    var img = el('img');
    img.src = b.logo; img.alt = ''; img.loading = 'lazy';
    if(b.plate) img.className = 'plated';
    img.onerror = function(){ img.remove(); };
    pill.appendChild(img);
    pill.appendChild(bi('span', null, b.n));
    mq.appendChild(pill);
  });

  var bw = $('#brandWall');
  DATA.brands.forEach(function(b){
    var cell = el('div', 'spot-card bcell');
    if(b.logo){
      var im = el('img');
      im.src = b.logo; im.loading = 'lazy'; im.decoding = 'async'; im.alt = '';
      if(b.plate) im.className = 'plated';
      im.onerror = function(){ im.replaceWith(el('div', 'bmono', b.mark)); };
      cell.appendChild(im);
    } else {
      cell.appendChild(el('div', 'bmono', b.mark));
    }
    cell.appendChild(bi('b', null, b.n));
    cell.appendChild(bi('span', null, b.t));
    bw.appendChild(cell);
  });

  /* Expos */
  var ex = $('#exposList');
  DATA.expos.forEach(function(e){
    var li = el('li', 'spot-card expo-item');
    li.appendChild(el('span', 'expo-yr num', e.y));
    var d = el('div');
    d.appendChild(bi('b', null, e.n));
    d.appendChild(bi('span', null, e.r));
    li.appendChild(d);
    ex.appendChild(li);
  });

  /* FAQ */
  var fq = $('#faqList');
  DATA.faq.forEach(function(f, i){
    var item = el('div', 'qitem');
    var btn = el('button', 'qbtn');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'faq-ans-' + i);
    btn.appendChild(bi('span', null, f.q));
    btn.appendChild(el('span', 'qplus'));
    var ans = el('div', 'qans'); ans.id = 'faq-ans-' + i;
    ans.appendChild(bi('p', null, f.a));
    item.appendChild(btn); item.appendChild(ans);
    fq.appendChild(item);
  });

  /* Contact direct actions */
  var dg = $('#directGrid');
  [
    { kind: 'copy', icon: ICONS.copy, t: { ar: 'نسخ البريد الإلكتروني', en: 'Copy Email' } },
    { kind: 'link', href: 'https://wa.me/966592498289', icon: ICONS.wa, t: { ar: 'واتساب مباشر', en: 'WhatsApp Direct' } },
    { kind: 'link', href: 'https://www.linkedin.com/in/eyax249', icon: ICONS.in, t: { ar: 'لينكدإن · LinkedIn', en: 'LinkedIn Profile' } },
    { kind: 'link', href: 'https://www.instagram.com/eyax.249/', icon: ICONS.ig, t: { ar: 'انستغرام · eyax.249', en: 'Instagram · eyax.249' } },
    { kind: 'cv', hrefAr: 'assets/cv/Eyad_CV_AR.html', hrefEn: 'assets/cv/Eyad_CV_EN.html', icon: ICONS.cv, t: { ar: 'تحميل السيرة PDF', en: 'Download Resume' } }
  ].forEach(function(d){
    if(d.kind === 'copy'){
      var btn = el('button', 'dlink');
      btn.type = 'button'; btn.id = 'copyEmailBtn';
      btn.innerHTML = d.icon;
      btn.appendChild(bi('span', null, d.t));
      dg.appendChild(btn);
    } else {
      var a = el('a', 'dlink');
      a.href = d.kind === 'cv' ? (lang === 'ar' ? d.hrefAr : d.hrefEn) : d.href;
      if(d.kind === 'cv'){ a.setAttribute('data-href-ar', d.hrefAr); a.setAttribute('data-href-en', d.hrefEn); }
      a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = d.icon;
      a.appendChild(bi('span', null, d.t));
      dg.appendChild(a);
    }
  });

  var yr = $('#yr');
  if(yr) yr.textContent = new Date().getFullYear();
}

/* ==========================================================================
   4. LANGUAGE & INTERACTIONS
   ========================================================================== */
var holdApi = null;
function applyLang(restartTw){
  var root = document.documentElement;
  root.lang = lang;
  root.dir = (lang === 'ar') ? 'rtl' : 'ltr';

  $$('[data-ar]').forEach(function(n){
    var v = n.getAttribute('data-' + lang);
    if(v != null) n.textContent = v;
  });
  $$('[data-alt-ar]').forEach(function(n){ n.alt = n.getAttribute('data-alt-' + lang) || ''; });
  $$('[data-href-ar]').forEach(function(n){ n.href = n.getAttribute('data-href-' + lang); });

  document.title = (lang === 'ar')
    ? 'EYAX249® · إياد المغيرة — تطوير الأعمال والقيادة التجارية'
    : 'EYAX249® · Eyad Al-Mughira — Business Development & Commercial Leadership';

  if(holdApi) holdApi.repaint();
  if(window.eyad3D && window.eyad3D.updateLayout) window.eyad3D.updateLayout();
  recalcOpenHeights();
  if(restartTw) startTypewriter();
  try{ localStorage.setItem('eyad-lang', lang); }catch(e){}
}

function recalcOpenHeights(){
  $$('.role-item.open').forEach(function(it){ var d = $('.role-details', it); if(d) d.style.height = d.scrollHeight + 'px'; });
  $$('.qitem.open').forEach(function(it){ var a = $('.qans', it); if(a) a.style.height = a.scrollHeight + 'px'; });
}

var toastTimer = null;
function showToast(msg){
  var t = $('#toast'); if(!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2600);
}
window.eyadShowToast = showToast;

function copyEmail(){
  var email = 'eyax249@gmail.com';
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(email).then(function(){
      showToast(lang === 'ar' ? 'تم نسخ البريد: eyax249@gmail.com' : 'Copied: eyax249@gmail.com');
    }).catch(function(){
      showToast(email);
    });
  } else {
    showToast(email);
  }
}

function initInteractions(){
  /* Case tabs */
  $$('.case-tab').forEach(function(tab){
    tab.addEventListener('click', function(){
      var id = tab.getAttribute('data-case');
      $$('.case-tab').forEach(function(t){ t.classList.toggle('active', t === tab); t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
      $$('.case-panel').forEach(function(p){ p.classList.toggle('active', p.id === 'case-' + id); });
    });
  });

  /* Archive filter */
  $$('.af-btn').forEach(function(b){
    b.addEventListener('click', function(){
      var cat = b.getAttribute('data-cat');
      $$('.af-btn').forEach(function(x){ x.classList.toggle('active', x === b); });
      $$('.arc-link').forEach(function(l){ l.classList.toggle('hidden', cat !== 'all' && l.getAttribute('data-cat') !== cat); });
    });
  });

  /* Career accordion */
  $$('.role-item').forEach(function(item){
    var trig = $('.role-trigger', item), det = $('.role-details', item);
    if(item.classList.contains('open')) det.style.height = det.scrollHeight + 'px';
    trig.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      trig.setAttribute('aria-expanded', open ? 'true' : 'false');
      det.style.height = open ? (det.scrollHeight + 'px') : '0px';
    });
  });

  /* FAQ */
  $$('.qitem').forEach(function(item){
    var btn = $('.qbtn', item), ans = $('.qans', item);
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.height = open ? (ans.scrollHeight + 'px') : '0px';
    });
  });

  /* Hold-to-unlock study */
  var btn = $('#holdBtn'), figsBox = $('#studyFigs');
  if(btn && figsBox){
    var label = $('span', btn);
    var holdV = 0, holding = false, raf = null, last = 0, done = false;
    function paint(){
      btn.style.setProperty('--h', holdV.toFixed(3));
      figsBox.style.setProperty('--h', holdV.toFixed(3));
      btn.classList.toggle('done', done);
      var want = label.getAttribute('data-' + lang + (done ? '-done' : ''));
      if(want) label.textContent = want;
    }
    function loop(now){
      var dt = Math.min(64, now - (last || now)); last = now;
      holdV = clamp(holdV + (holding ? 1 : -1) * (holding ? 0.0011 : 0.0018) * dt, 0, 1);
      if(holdV >= 1) done = true;
      paint();
      if(!done && ((holding && holdV < 1) || (!holding && holdV > 0))) raf = requestAnimationFrame(loop);
      else { raf = null; last = 0; }
    }
    btn.addEventListener('pointerdown', function(e){ if(e.cancelable) e.preventDefault(); if(!done){ holding = true; if(!raf) raf = requestAnimationFrame(loop); } });
    window.addEventListener('pointerup', function(){ holding = false; if(!done && !raf && holdV > 0) raf = requestAnimationFrame(loop); });
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ holdV = 1; done = true; paint(); }
    holdApi = { repaint: paint };
  }

  /* Copy buttons (Hero outline pill + Contact button) */
  var hCopy = $('#heroCopyBtn'), cCopy = $('#copyEmailBtn');
  if(hCopy) hCopy.addEventListener('click', copyEmail);
  if(cCopy) cCopy.addEventListener('click', copyEmail);

  /* Contact form */
  function getForm(){
    var n = $('#f-name').value.trim(), co = $('#f-company').value.trim(), m = $('#f-msg').value.trim();
    if(!n || !m){ (!n ? $('#f-name') : $('#f-msg')).focus(); showToast(lang === 'ar' ? 'يرجى إدخال الاسم والرسالة' : 'Please enter your name & message'); return null; }
    return { n: n, co: co, m: m };
  }
  var waBtn = $('#sendWaBtn');
  if(waBtn) waBtn.addEventListener('click', function(){
    var v = getForm(); if(!v) return;
    var txt = (lang === 'ar' ? 'مرحبًا إياد،\nالاسم: ' : 'Hello Eyad,\nName: ') + v.n + (v.co ? '\n' + v.co : '') + '\n\n' + v.m;
    window.open('https://wa.me/966592498289?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    var st = $('#formStatus'); st.hidden = false;
    st.textContent = lang === 'ar' ? 'تم فتح واتساب برسالتك الجاهزة.' : 'WhatsApp opened with your message ready.';
  });
  var form = $('#contactForm');
  if(form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = getForm(); if(!v) return;
    window.location.href = 'mailto:eyax249@gmail.com?subject=' + encodeURIComponent('eyax249.com · ' + v.n) + '&body=' + encodeURIComponent(v.n + (v.co ? '\n' + v.co : '') + '\n\n' + v.m);
    var st = $('#formStatus'); st.hidden = false;
    st.textContent = lang === 'ar' ? 'تم فتح تطبيق البريد برسالتك الجاهزة.' : 'Email app opened with your message ready.';
  });

  /* Mobile Hamburger & Overlay */
  var burger = $('#menuBtn'), overlay = $('#mobileOverlay');
  if(burger && overlay){
    function setMenu(open){
      burger.classList.toggle('open', open);
      overlay.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function(){ setMenu(!overlay.classList.contains('open')); });
    $$('a', overlay).forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  }

  /* Scroll reveals + navbar solid + proof counter */
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = $$('.reveal');
  if(reduced){
    reveals.forEach(function(r){ r.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function(r){ io.observe(r); });
  }

  var topbar = $('#topbar');
  window.addEventListener('scroll', function(){
    topbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* Card hover spotlight */
  if(matchMedia('(pointer: fine)').matches && !reduced){
    document.addEventListener('pointermove', function(e){
      var card = e.target.closest ? e.target.closest('.spot-card') : null;
      if(!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
    }, { passive: true });
  }
}

/* ==========================================================================
   BOOT
   ========================================================================== */
function boot(){
  renderAll();
  initInteractions();
  initMouseScrub();
  applyLang(true);

  /* Action pills fade-in + slide-up 400ms after page load (independent of typewriter!) */
  var pills = $('#heroPills');
  if(pills){
    setTimeout(function(){ pills.classList.add('visible'); }, 400);
  }

  $('#langBtn').addEventListener('click', function(){
    lang = (lang === 'ar') ? 'en' : 'ar';
    applyLang(true);
  });

  window.addEventListener('resize', recalcOpenHeights);
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

})();
