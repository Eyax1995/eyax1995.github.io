/* ==========================================================================
   EYAD AL-MUGHIRA · Interactive Portfolio Engine (eyax249.com)
   Pure Vanilla JS · Bilingual AR/EN · Motion Choreography & Micro-interactions
   ========================================================================== */
(function(){
'use strict';

var $  = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var clamp = function(v, lo, hi){ return Math.min(hi, Math.max(lo, v)); };

/* ==========================================================================
   VERIFIED CV & PORTFOLIO DATA
   ========================================================================== */
var DATA = {
  proof: [
    {
      num: 12, suffix: '+', display: '12+',
      label: { ar: 'سنة في قيادة التطوير والفرق التجارية', en: 'Years leading commercial teams & growth' },
      src: { ar: 'عشرة أدوار قيادية وتشغيلية في السوق السعودي', en: 'Ten leadership & commercial roles in Saudi Arabia' }
    },
    {
      num: 62, suffix: '%', display: '62%',
      label: { ar: 'نمو الحصة السوقية للمنتجات أمام المنافسين', en: 'Product market share growth vs. competitors' },
      src: { ar: 'حلول كير · عبر نون وأمازون وترينديول وسلة', en: 'Hulul Care · across Noon, Amazon, Trendyol & Salla' }
    },
    {
      num: 1500, suffix: '+', display: '1,500+',
      label: { ar: 'صنف ومنتج تحت الإدارة التجارية والتسويقية', en: 'SKUs managed across e-commerce marketplaces' },
      src: { ar: 'حلول كير · محفظة متعددة العلامات مع نمو 95%+ في الطلبات', en: 'Hulul Care · multi-brand portfolio with 95%+ order growth' }
    },
    {
      num: 4700, suffix: '+', display: '4,700+',
      label: { ar: 'جهة اتصال تجارية و900+ نشاط فعّال', en: 'Business contacts & 900+ active companies' },
      src: { ar: 'بُنيت في وكالة عقال وموثقة في شراكة EventX', en: 'Built at Aqaal Agency, documented in EventX partnership' }
    }
  ],

  pillars: [
    {
      idx: '01',
      img: 'assets/img/doing-1.jpg',
      alt: { ar: 'إياد المغيرة في بيئة العمل', en: 'Eyad Al-Mughira in workspace' },
      title: { ar: 'أفتح سوقًا.', en: 'Open a market.' },
      desc: { ar: 'دراسات جدوى استثمارية، نماذج مالية بأربعة سيناريوهات، واستراتيجيات دخول السوق (GTM) القابلة للتنفيذ.', en: 'Investment feasibility studies, four-scenario financial models, and executable go-to-market plans.' }
    },
    {
      idx: '02',
      img: 'assets/img/doing-2.jpg',
      alt: { ar: 'إياد المغيرة يقود فريق عمل', en: 'Eyad Al-Mughira leading a team' },
      title: { ar: 'أبني الشراكة.', en: 'Build the partnership.' },
      desc: { ar: 'هيكلة صفقات B2B وشراكات تكاملية يكسب فيها الطرفان، ثم إدارة مؤشرات أول تسعين يومًا على الأرض.', en: 'Structuring win-win B2B deals and referral frameworks, then executing the first ninety days on the ground.' }
    },
    {
      idx: '03',
      img: 'assets/img/doing-3.jpg',
      alt: { ar: 'إياد المغيرة في جلسة قيادية', en: 'Eyad Al-Mughira executive portrait' },
      title: { ar: 'أنمّي العلامة.', en: 'Grow the brand.' },
      desc: { ar: 'تأسيس العلامات من الهوية والتغليف حتى قنوات التوزيع ومحركات التجارة الإلكترونية التي تحولها إلى مبيعات.', en: 'Building brands end-to-end — identity, packaging, distribution, and e-commerce engines that drive orders.' }
    }
  ],

  caps: [
    {
      group: { ar: 'تطوير الأعمال والاستراتيجية', en: 'Business Development & Strategy' },
      items: [
        { ar: 'الشراكات الاستراتيجية وهيكلة الصفقات', en: 'Strategic partnerships & deal structuring' },
        { ar: 'دراسات الجدوى والنماذج المالية', en: 'Feasibility studies & financial modeling' },
        { ar: 'استراتيجية دخول السوق (GTM)', en: 'Go-to-market (GTM) strategy' },
        { ar: 'التوسع في القنوات والأسواق', en: 'Channel & market expansion' }
      ]
    },
    {
      group: { ar: 'التجارة الإلكترونية والنمو', en: 'Commercial & E-Commerce Growth' },
      items: [
        { ar: 'إدارة نون، أمازون، ترينديول وسلة', en: 'Noon, Amazon, Trendyol & Salla operations' },
        { ar: 'السلع الاستهلاكية (FMCG) والتجزئة', en: 'FMCG & retail expansion' },
        { ar: 'إدارة المبيعات وتمكين الفرق', en: 'Sales management & enablement' },
        { ar: 'جلب الوكالات والتوزيع الدولي', en: 'International agencies & distribution' }
      ]
    },
    {
      group: { ar: 'العلامة التجارية والتسويق', en: 'Brand & Performance Marketing' },
      items: [
        { ar: 'بناء العلامات التجارية من الصفر', en: 'Building brands from zero' },
        { ar: 'الحملات الرقمية والإعلانات الممولة', en: 'Digital campaigns & paid media' },
        { ar: 'إدارة المعارض والفعاليات الكبرى', en: 'Major expos & event leadership' },
        { ar: 'تطبيقات الذكاء الاصطناعي في التسويق', en: 'AI workflows in marketing' }
      ]
    },
    {
      group: { ar: 'القيادة والأدوات التحليلية', en: 'Leadership & Tooling' },
      items: [
        { ar: 'قيادة فرق متعددة التخصصات', en: 'Leading multidisciplinary teams' },
        { ar: 'فحوصات رقمية ومقارنات معيارية', en: 'Digital audits & sector benchmarking' },
        { ar: 'Adobe Creative Suite & Office المتقدم', en: 'Adobe Creative Suite & Advanced Office' },
        { ar: 'لوحات مؤشرات الأداء (KPI Dashboards)', en: 'KPI dashboards & board reporting' }
      ]
    }
  ],

  cases: [
    {
      id: 'rafidain',
      tab: { ar: 'ليالي الرافدين', en: 'Rafidain Nights' },
      org: { ar: 'وكالة عقال (Aqaal) · دراسة استثمارية', en: 'Aqaal Agency · Investment Study' },
      yr: '2026',
      title: { ar: 'ليالي الرافدين · تحويل فكرة حفل إلى قرار استثماري محسوب', en: 'Rafidain Nights · Turning a concert pitch into a bankable investment case' },
      beats: [
        {
          h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'مستثمر أراد إقامة حفل فني عراقي كبير في السعودية، لكن الخطة الأولية استهدفت الجالية العراقية وحدها — شريحة أصغر من أن تغطي التكلفة التشغيلية لحفل تجاري ضخم.', en: 'An investor wanted to stage a major Iraqi concert in Saudi Arabia, but the initial plan targeted only the Iraqi diaspora — too narrow a crowd to sustain commercial scale.' }
        },
        {
          h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'أعدتُ تموضع الحدث كإنتاج فني عربي/عراقي لجمهور عام. بنيتُ نموذجًا ماليًا بأربعة سيناريوهات مع تحليل حساسية، وتقييمًا موزونًا لاختيار الفنانين، وقمع تسويق متكامل بتكلفة استحواذ (CAC) محسوبة.', en: 'Repositioned it as mainstream entertainment for a broad Saudi audience. Authored a 4-scenario financial model with sensitivity analysis, weighted artist-investment ranking, and full-funnel GTM with computed CAC.' }
        },
        {
          h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'توصية استثمارية واضحة بالمضي، مشروطة بنموذج شراكة أعاد توزيع المخاطر وخفّض نقطة التعادل من 83% من التذاكر إلى 42% فقط.', en: 'Delivered a conditional-go board recommendation backed by a partnership structure that slashed break-even from 83% of tickets down to 42%.' }
        }
      ],
      hasStudy: true,
      studyFigs: [
        { v: '83% → 42%', badge: 'doc', p: { ar: 'انخفاض نقطة التعادل بعد إعادة هيكلة الشراكة', en: 'Break-even reduction after restructuring' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '4', badge: 'doc', p: { ar: 'سيناريوهات مالية متكاملة مع تحليل حساسية', en: 'Financial scenarios with sensitivity testing' }, b: { ar: 'موثّق', en: 'Documented' } },
        { v: '89M', badge: 'est', p: { ar: 'زائر فعاليات في السعودية 2025 (رقم القطاع المرجعي)', en: 'Saudi event visitors 2025 (sector benchmark)' }, b: { ar: 'مرجعي', en: 'Benchmark' } }
      ]
    },
    {
      id: 'eventx',
      tab: { ar: 'شراكة EventX', en: 'EventX B2B' },
      org: { ar: 'وكالة عقال · شراكة B2B استراتيجية', en: 'Aqaal Agency · B2B Partnership' },
      yr: '2026',
      title: { ar: 'شراكة EventX · فتح سوقين بلا تكلفة استحواذ إضافية', en: 'EventX · Opening two commercial pipelines at zero added CAC' },
      beats: [
        {
          h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'شركة فعاليات قوية جدًا في التنفيذ الميداني، لكن تسويقها وحضورها الرقمي متأخران عن قدراتها الفعلية على الأرض.', en: 'A strong events execution company whose digital presence and marketing capabilities lagged behind its on-ground delivery.' }
        },
        {
          h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'صممتُ شراكة تكاملية لا تنافسية: هم يتولون التنفيذ الميداني ونحن نقود التسويق والهوية والمنصات، مع إطار إحالات متبادل يستند إلى قاعدة 4,700+ جهة اتصال و900+ نشاط تجاري، وخطة تشغيل لأول 90 يومًا.', en: 'Engineered a complementary partnership: they lead field production while Aqaal leads brand, digital & marketing, powered by a mutual-referral engine across 4,700+ contacts & 900+ businesses with 90-day KPIs.' }
        },
        {
          h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'إطار عمل B2B جاهز للتنفيذ يتيح لكل طرف الوصول المباشر إلى عملاء الطرف الآخر بتكلفة استحواذ شبه صفرية.', en: 'An executable B2B alliance giving each partner direct commercial access to the other’s enterprise base.' }
        }
      ],
      hasStudy: false
    },
    {
      id: 'onopack',
      tab: { ar: 'أونو باك والوكالات', en: 'Ono Pack & Agencies' },
      org: { ar: 'شركة الحتال المحدودة · FMCG والتوزيع', en: 'Al-Hattal Co. Ltd. · FMCG & Distribution' },
      yr: '2024–2025',
      title: { ar: 'أونو باك · بناء علامة من الصفر وجلب وكالات دولية للسوق السعودي', en: 'Ono Pack · Launching a brand from zero & securing international agencies' },
      beats: [
        {
          h: { ar: 'التحدي التجاري', en: 'The Situation' },
          p: { ar: 'شركة توزيع تعمل بهوامش محدودة لعدم امتلاكها علامة تجارية خاصة بها ترفع القيمة السوقية وتثبّت الولاء في نقاط البيع.', en: 'A distribution company constrained by thin wholesale margins without an owned consumer brand to anchor shelf equity.' }
        },
        {
          h: { ar: 'الهيكلة والتنفيذ', en: 'What I Built' },
          p: { ar: 'قدتُ تأسيس علامة «أونو باك» بالكامل من الهوية البصرية وتصميم العبوات حتى قنوات التوزيع، وبالتوازي استقطبتُ وكالتي ويلز (الأردن) وبرودكس (تركيا) للسوق السعودي.', en: 'Built Ono Pack end-to-end from brand identity and packaging into retail distribution, while simultaneously securing Saudi distribution agencies for Wells (Jordan) and Prodex (Turkey).' }
        },
        {
          h: { ar: 'الأثر والنتيجة', en: 'The Outcome' },
          p: { ar: 'علامة استهلاكية قائمة ومنافسة في السوق، ومحفظة تجارية توسعت بثلاث وكالات دولية وقنوات توزيع جديدة عبر المعارض الكبرى.', en: 'A live consumer brand on Saudi shelves alongside a broadened portfolio anchored by international agency partnerships.' }
        }
      ],
      hasStudy: false
    }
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
    {
      when: { ar: '2026 – الآن', en: '2026 – Present' }, now: true, defaultOpen: true,
      role: { ar: 'تطوير الأعمال والقيادة التجارية', en: 'Business Development & Commercial Leadership' },
      org: { ar: 'نُبل وابتكار · جدة', en: 'Nubl & Ibtikar · Jeddah' },
      bullets: [
        { ar: 'قيادة تطوير الأعمال والشراكات الاستراتيجية وتوسيع المحفظة التجارية والعملاء ضمن منظومة نُبل وابتكار في جدة.', en: 'Driving business development, strategic partnerships, and commercial client expansion at Nubl & Ibtikar in Jeddah.' }
      ]
    },
    {
      when: { ar: '2026', en: '2026' }, defaultOpen: true,
      role: { ar: 'مدير المشاريع والتطوير', en: 'Projects & Development Manager' },
      org: { ar: 'وكالة عقال (3qal.sa) — تابعة لبولد براند · جدة', en: 'Aqaal Agency (3qal.sa) — a Bold Brand company · Jeddah' },
      bullets: [
        { ar: 'قيادة تطوير الأعمال والاستراتيجية التجارية لوكالة إبداع وتسويق سعودية.', en: 'Lead business development and commercial strategy for a Saudi creative & marketing agency.' },
        { ar: 'إعداد دراسة استثمارية متكاملة لمشروع ترفيهي كبير (4 سيناريوهات مالية، تحليل حساسية، قمع تسويق وCAC).', en: 'Authored a full investment feasibility study for a major live-entertainment project (4 scenarios, sensitivity analysis, full-funnel CAC).' },
        { ar: 'هيكلة شراكة استراتيجية B2B مع شركة فعاليات رائدة عبر قاعدة علاقات تضم 4,700+ جهة و900+ نشاط تجاري.', en: 'Structured a B2B strategic partnership with a leading events company leveraging a 4,700+ contact / 900+ business network.' }
      ]
    },
    {
      when: { ar: '2026', en: '2026' },
      role: { ar: 'مدير التطوير', en: 'Development Director' },
      org: { ar: 'بولد براند · السعودية', en: 'Bold Brand · Saudi Arabia' },
      bullets: [
        { ar: 'قيادة تطوير الشركة والمشاركة في تأسيس وكالة عقال كعلامة تابعة لبولد براند.', en: 'Leading company development and co-establishing Aqaal Agency as a Bold Brand subsidiary.' },
        { ar: 'تنفيذ فحص رقمي شامل (أمان سيبراني، أداء، SEO، تجربة مستخدم) ومقارنة معيارية مع 14 جهة في القطاع مع خطة من 3 مراحل رُفعت لمجلس إدارة عميل مؤسسي كبير.', en: 'Delivered a comprehensive digital audit (security, performance, SEO, UX), 14-organization sector benchmark, and 3-phase board roadmap for a major institutional client.' }
      ]
    },
    {
      when: { ar: 'حتى مايو 2026', en: 'Until May 2026' },
      role: { ar: 'مدير التسويق', en: 'Marketing Director' },
      org: { ar: 'شركة حلول كير · جدة', en: 'Hulul Care · Jeddah' },
      bullets: [
        { ar: 'قيادة فريق تسويق متكامل وإدارة أكثر من 1,500 صنف ومنتج على نون وترينديول وأمازون وسلة.', en: 'Led a full marketing team managing 1,500+ SKUs across Noon, Trendyol, Amazon, and Salla.' },
        { ar: 'بناء البنية التشغيلية للتجارة الإلكترونية وتحقيق نمو 95%+ في الطلبات والمبيعات ونمو 62% في الحصة السوقية مقابل المنافسين.', en: 'Built the e-commerce operating structure; delivered 95%+ growth in orders/sales and 62% product market share growth vs. competitors.' }
      ]
    },
    {
      when: { ar: 'خبرة قيادية', en: 'Leadership Role' },
      role: { ar: 'مدير التسويق', en: 'Marketing Manager' },
      org: { ar: 'شركة الحتال المحدودة · جدة', en: 'Al-Hattal Co. Ltd. · Jeddah' },
      bullets: [
        { ar: 'بناء علامة «أونو باك» الاستهلاكية من الصفر: هوية وتغليف وقنوات توزيع.', en: 'Built the Ono Pack consumer brand from scratch: identity, packaging, and distribution.' },
        { ar: 'جلب وكالات توزيع دولية للسوق السعودي: ويلز (الأردن) وبرودكس (تركيا)، وقيادة المشاركة في المعارض الكبرى.', en: 'Secured international distribution agencies (Wells Jordan & Prodex Turkey) and led major exhibition participations.' }
      ]
    },
    {
      when: { ar: 'ديسمبر 2023 – مايو 2024', en: 'Dec 2023 – May 2024' },
      role: { ar: 'مدير التسويق والمبيعات', en: 'Sales & Marketing Manager' },
      org: { ar: 'وكالة وسمة التميز للإعلان · جدة', en: 'Wasmat Al-Tamayuz Agency · Jeddah' },
      bullets: [
        { ar: 'إدارة شاملة للتسويق والمبيعات وتطوير استراتيجيات الحملات الرقمية وإدارة علاقات العملاء (CRM).', en: 'End-to-end sales and marketing management, digital campaign strategy, and CRM operations.' }
      ]
    },
    {
      when: { ar: 'يناير 2022 – ديسمبر 2023', en: 'Jan 2022 – Dec 2023' },
      role: { ar: 'مدير تنفيذي', en: 'Executive Manager' },
      org: { ar: 'مؤسسة المسار التقني · الطائف', en: 'Technical Path Est. · Taif' },
      bullets: [
        { ar: 'إدارة المؤسسة تشغيليًا وتسويقيًا وتمثيلها في معرض الشرق الأوسط للتعليم والتدريب 2022.', en: 'Managed operations and marketing; represented the establishment at the Middle East Education & Training Expo 2022.' }
      ]
    },
    {
      when: { ar: 'يناير 2020 – ديسمبر 2021', en: 'Jan 2020 – Dec 2021' },
      role: { ar: 'مدير التسويق والمبيعات', en: 'Sales & Marketing Manager' },
      org: { ar: 'Art Marketing Agency · الطائف', en: 'Art Marketing Agency · Taif' },
      bullets: [
        { ar: 'قيادة قسم التسويق وبناء الحملات الإعلانية والإشراف المباشر على فريق المندوبين.', en: 'Led the marketing department, campaign execution, and sales-representative supervision.' }
      ]
    },
    {
      when: { ar: 'نوفمبر 2018 – مايو 2021', en: 'Nov 2018 – May 2021' },
      role: { ar: 'مدير الخدمات الإلكترونية', en: 'E-Services Manager' },
      org: { ar: 'مؤسسة دفاتر (زاد) · الطائف', en: 'Dfatir Est. (Zad) · Taif' },
      bullets: [
        { ar: 'إدارة معالجة البيانات والأرشفة وتطوير مسارات الخدمات الإلكترونية.', en: 'Oversaw data processing, digital archiving, and e-services delivery.' }
      ]
    },
    {
      when: { ar: 'حتى نوفمبر 2018', en: 'Until Nov 2018' },
      role: { ar: 'مسؤول مشتريات', en: 'Procurement Officer' },
      org: { ar: 'مطاعم مودو · مجموعة الأحلام · جدة', en: 'Modo Restaurants · Al-Ahlam Group · Jeddah' },
      bullets: [
        { ar: 'إدارة أوامر الشراء وسلاسل التوريد والمستودعات والتفاوض مع الموردين.', en: 'Managed purchase orders, supplier negotiations, supply chain, and warehouse operations.' }
      ]
    },
    {
      when: { ar: 'أبريل 2017 – أكتوبر 2018', en: 'Apr 2017 – Oct 2018' },
      role: { ar: 'سكرتير تنفيذي', en: 'Executive Secretary' },
      org: { ar: 'مجموعة الأحلام القابضة · جدة', en: 'Al-Ahlam Holding Group · Jeddah' },
      bullets: [
        { ar: 'الخطابات الرسمية والدعم التنفيذي للقيادة العليا والمشاركة في مهرجان الورود بالطائف (الدورة الأولى).', en: 'Executive correspondence, leadership support, and participation in the 1st Taif Rose Festival.' }
      ]
    }
  ],

  creds: [
    {
      y: '2018',
      n: { ar: 'بكالوريوس إدارة أعمال', en: 'Bachelor of Business Administration' },
      by: { ar: 'جامعة السودان للعلوم والتكنولوجيا', en: 'Sudan University' },
      u: 'https://drive.google.com/file/d/1fkYdYW6YYHjCPB2zDwRNmzQgDq44FeIJ/view'
    },
    {
      y: '2023',
      n: { ar: 'مهارات التسويق الفعّال', en: 'Effective Marketing Skills' },
      by: { ar: 'Google Digital Garage', en: 'Google Digital Garage' }
    },
    {
      y: '2024',
      n: { ar: 'الذكاء الاصطناعي في التسويق', en: 'AI in Marketing Workshop' },
      by: { ar: 'برنامج تدريبي متقدم', en: 'Advanced Training Programme' }
    }
  ],

  brands: [
    { mark: 'ن', n: { ar: 'نُبل وابتكار', en: 'Nubl & Ibtikar' }, t: { ar: 'المقر الحالي · جدة', en: 'Current · Jeddah' } },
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
    { y: '2016–2025', n: { ar: 'معرض الموضة والجمال', en: 'Beauty World Expo' }, r: { ar: 'جدة · إدارة المشاركة الكاملة وتصميم منصات العرض', en: 'Jeddah · Full participation & booth design leadership' } },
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
    {
      q: { ar: 'هل هذه الأرقام حقيقية وقابلة للتحقق؟', en: 'Are these commercial numbers real and verifiable?' },
      a: { ar: 'نعم. كل رقم على هذه الصفحة يذكر مصدره المباشر، وأي رقم لم أستطع توثيقه لم أضعه. يمكنك طلب الدراسة أو الملف التنفيذي خلف أي رقم.', en: 'Yes. Every metric names its exact source, and unverified numbers are intentionally excluded. Ask me for the dossier behind any figure.' }
    },
    {
      q: { ar: 'عملتَ في الوكالات والسلع الاستهلاكية والتجارة الإلكترونية؛ ما هويتك المهنية الأساسية؟', en: 'You span agencies, FMCG, and e-commerce. What is your core discipline?' },
      a: { ar: 'قيادة تجارية وتطوير أعمال. القطاع يتغير، لكن الجوهر واحد: اكتشاف الفرصة، بناء الجدوى، إغلاق الشراكة، ثم تشغيل محرك النمو على الأرض.', en: 'Commercial leadership. Industries shift, the discipline stays constant: spot the opening, build the financial case, close the deal, and run execution.' }
    },
    {
      q: { ar: 'ما نوع الفرص التي ترحب بمناقشتها الآن؟', en: 'What roles or collaborations are you open to?' },
      a: { ar: 'أدوار قيادة تطوير الأعمال (Business Development)، القيادة التجارية، التوسع والشراكات الاستراتيجية، أو قيادة نمو العلامات في السوق السعودي والخليجي.', en: 'Business development leadership, commercial leadership, strategic partnerships, and brand expansion roles across Saudi Arabia and the GCC.' }
    },
    {
      q: { ar: 'هل تعمل وتقدم العروض بالعربية والإنجليزية؟', en: 'Do you operate in both Arabic and English?' },
      a: { ar: 'العربية لغتي الأم وإنجليزيتي متقدمة — سواء في صياغة الدراسات والعروض الاستثمارية أو التفاوض أمام مجالس الإدارة والشركاء الدوليين.', en: 'Arabic is my native language and my English is advanced — fluent across investment decks, boardrooms, and international negotiations.' }
    }
  ]
};

var ICONS = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  wa:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.7-5.5A8.4 8.4 0 1 1 21 11.5Z"/></svg>',
  in:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5v6M7.5 7.6v.1M11.8 16.5v-6M16.2 16.5v-3.3a2.2 2.2 0 0 0-4.4 0"/></svg>',
  cv:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/></svg>',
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
   RENDER SECTIONS
   ========================================================================== */
function renderAll(){
  /* 1. Proof cards */
  var pg = $('#proofGrid');
  DATA.proof.forEach(function(item, i){
    var card = el('article', 'spot-card proof-card reveal reveal-d' + (i + 1));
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

  /* 2. Pillars */
  var pl = $('#pillarsGrid');
  DATA.pillars.forEach(function(p, i){
    var card = el('article', 'spot-card pillar-card reveal reveal-d' + (i + 1));
    var media = el('div', 'pillar-media');
    media.appendChild(el('span', 'pillar-idx num', p.idx));
    var img = el('img');
    img.src = p.img; img.loading = 'lazy'; img.decoding = 'async';
    img.setAttribute('data-alt-ar', p.alt.ar);
    img.setAttribute('data-alt-en', p.alt.en);
    img.alt = p.alt[lang];
    media.appendChild(img);
    card.appendChild(media);

    var body = el('div', 'pillar-body');
    body.appendChild(bi('h3', null, p.title));
    body.appendChild(bi('p', null, p.desc));
    card.appendChild(body);
    pl.appendChild(card);
  });

  /* 3. Capabilities */
  var cg = $('#capsGrid');
  DATA.caps.forEach(function(col){
    var box = el('div', 'cap-col');
    box.appendChild(bi('h4', null, col.group));
    var ul = el('ul');
    col.items.forEach(function(it){ ul.appendChild(bi('li', null, it)); });
    box.appendChild(ul);
    cg.appendChild(box);
  });

  /* 4. Case Studies Dossier */
  var tabs = $('#caseTabs');
  var stage = $('#caseStage');
  DATA.cases.forEach(function(c, idx){
    var t = el('button', 'case-tab' + (idx === 0 ? ' active' : ''));
    t.type = 'button';
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    t.setAttribute('data-case', c.id);
    t.appendChild(el('span', 'tab-num num', '0' + (idx + 1)));
    t.appendChild(bi('span', null, c.tab));
    tabs.appendChild(t);

    var panel = el('div', 'case-panel' + (idx === 0 ? ' active' : ''));
    panel.setAttribute('role', 'tabpanel');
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
      btn.type = 'button';
      btn.id = 'holdBtn';
      var lbl = bi('span', null, { ar: 'اضغط مع الاستمرار لفتح أرقام الدراسة', en: 'Hold to reveal verified study figures' });
      lbl.setAttribute('data-ar-done', 'أرقام الدراسة مفتوحة');
      lbl.setAttribute('data-en-done', 'Study figures unlocked');
      btn.appendChild(lbl);
      head.appendChild(btn);
      head.appendChild(bi('span', 'study-hint', { ar: 'تفاعل مباشر لإظهار مؤشرات الجدوى الموثقة', en: 'Press & hold to unlock documented metrics' }));
      drawer.appendChild(head);

      /* Visual break-even reduction comparison */
      var bev = el('div', 'be-visual');
      var r1 = el('div', 'be-row');
      r1.appendChild(bi('span', 'be-lbl', { ar: 'نقطة التعادل قبل الهيكلة', en: 'Break-even before' }));
      r1.appendChild(el('div', 'be-track', '<div class="be-bar before" style="width:83%"></div>'));
      r1.appendChild(el('strong', 'num', '83%'));
      var r2 = el('div', 'be-row');
      r2.appendChild(bi('span', 'be-lbl', { ar: 'نقطة التعادل بعد الشراكة', en: 'Break-even after' }));
      r2.appendChild(el('div', 'be-track', '<div class="be-bar after" style="width:42%"></div>'));
      r2.appendChild(el('strong', 'num', '42%'));
      bev.appendChild(r1);
      bev.appendChild(r2);
      drawer.appendChild(bev);

      var figs = el('div', 'study-figs');
      figs.id = 'studyFigs';
      c.studyFigs.forEach(function(f){
        var fg = el('div', 'sfig');
        fg.appendChild(el('strong', 'num', f.v));
        fg.appendChild(bi('p', null, f.p));
        fg.appendChild(bi('span', 'sbadge ' + f.badge, f.b));
        figs.appendChild(fg);
      });
      drawer.appendChild(figs);
      panel.appendChild(drawer);
    }

    stage.appendChild(panel);
  });

  /* 5. Work Archive filters & 14 folders */
  var af = $('#archiveFilters');
  DATA.archiveCats.forEach(function(cat, idx){
    var b = bi('button', 'af-btn' + (idx === 0 ? ' active' : ''), cat.label);
    b.type = 'button';
    b.setAttribute('data-cat', cat.id);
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

  /* 6. Career Timeline (10 roles, expandable) */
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

    if(r.now) trig.appendChild(bi('span', 'role-now', { ar: 'حالي', en: 'Current' }));
    else trig.appendChild(el('span'));

    trig.appendChild(el('span', 'role-chevron', ICONS.chev));
    li.appendChild(trig);

    var det = el('div', 'role-details');
    det.id = 'role-det-' + idx;
    var inner = el('div', 'role-details-in');
    var ul = el('ul');
    r.bullets.forEach(function(b){ ul.appendChild(bi('li', null, b)); });
    inner.appendChild(ul);
    det.appendChild(inner);
    li.appendChild(det);
    cl.appendChild(li);
  });

  /* 7. Credentials */
  var crg = $('#credsGrid');
  DATA.creds.forEach(function(c){
    var tag = c.u ? 'a' : 'article';
    var card = el(tag, 'spot-card cred-card');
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

  /* 8. Brands Marquee + Wall */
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

  /* 9. Expos */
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

  /* 10. FAQ */
  var fq = $('#faqList');
  DATA.faq.forEach(function(f, i){
    var item = el('div', 'qitem');
    var btn = el('button', 'qbtn');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'faq-ans-' + i);
    btn.appendChild(bi('span', null, f.q));
    btn.appendChild(el('span', 'qplus'));

    var ans = el('div', 'qans');
    ans.id = 'faq-ans-' + i;
    ans.appendChild(bi('p', null, f.a));

    item.appendChild(btn);
    item.appendChild(ans);
    fq.appendChild(item);
  });

  /* 11. Contact Direct Actions */
  var dg = $('#directGrid');
  var directs = [
    { kind: 'copy', icon: ICONS.copy, t: { ar: 'نسخ البريد الإلكتروني', en: 'Copy Email' } },
    { kind: 'link', href: 'https://wa.me/966592498289', icon: ICONS.wa, t: { ar: 'واتساب مباشر', en: 'WhatsApp Direct' } },
    { kind: 'link', href: 'https://www.linkedin.com/in/eyax249', icon: ICONS.in, t: { ar: 'لينكدإن · LinkedIn', en: 'LinkedIn Profile' } },
    { kind: 'cv', hrefAr: 'assets/cv/Eyad_CV_AR.html', hrefEn: 'assets/cv/Eyad_CV_EN.html', icon: ICONS.cv, t: { ar: 'تحميل السيرة PDF', en: 'Download Resume' } }
  ];
  directs.forEach(function(d){
    if(d.kind === 'copy'){
      var btn = el('button', 'dlink');
      btn.type = 'button';
      btn.id = 'copyEmailBtn';
      btn.innerHTML = d.icon;
      btn.appendChild(bi('span', null, d.t));
      dg.appendChild(btn);
    } else {
      var a = el('a', 'dlink');
      a.href = d.kind === 'cv' ? (lang === 'ar' ? d.hrefAr : d.hrefEn) : d.href;
      if(d.kind === 'cv'){
        a.setAttribute('data-href-ar', d.hrefAr);
        a.setAttribute('data-href-en', d.hrefEn);
      }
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
   LANGUAGE SWITCHER (Full RTL <-> LTR)
   ========================================================================== */
function applyLang(){
  var root = document.documentElement;
  root.lang = lang;
  root.dir = (lang === 'ar') ? 'rtl' : 'ltr';

  $$('[data-ar]').forEach(function(n){
    var v = n.getAttribute('data-' + lang);
    if(v != null) n.textContent = v;
  });
  $$('[data-alt-ar]').forEach(function(n){
    n.alt = n.getAttribute('data-alt-' + lang) || '';
  });
  $$('[data-href-ar]').forEach(function(n){
    n.href = n.getAttribute('data-href-' + lang);
  });

  document.title = (lang === 'ar')
    ? 'إياد المغيرة · تطوير الأعمال والقيادة التجارية | Eyax249.com'
    : 'Eyad Al-Mughira · Business Development & Commercial Leadership | Eyax249.com';

  if(holdApi) holdApi.repaint();
  recalcOpenHeights();
  try{ localStorage.setItem('eyad-lang', lang); }catch(e){}
}

function recalcOpenHeights(){
  $$('.role-item.open').forEach(function(it){
    var d = $('.role-details', it);
    if(d) d.style.height = d.scrollHeight + 'px';
  });
  $$('.qitem.open').forEach(function(it){
    var a = $('.qans', it);
    if(a) a.style.height = a.scrollHeight + 'px';
  });
}

/* ==========================================================================
   INTERACTIONS & MOTION CHOREOGRAPHY
   ========================================================================== */
function initCaseSwitcher(){
  var tabs = $$('.case-tab');
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var id = tab.getAttribute('data-case');
      tabs.forEach(function(t){
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      $$('.case-panel').forEach(function(p){
        p.classList.toggle('active', p.id === 'case-' + id);
      });
    });
  });
}

function initArchiveFilter(){
  var btns = $$('.af-btn');
  var links = $$('.arc-link');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      var cat = b.getAttribute('data-cat');
      btns.forEach(function(x){ x.classList.toggle('active', x === b); });
      links.forEach(function(l){
        var show = (cat === 'all') || (l.getAttribute('data-cat') === cat);
        l.classList.toggle('hidden', !show);
      });
    });
  });
}

function initCareerAccordion(){
  $$('.role-item').forEach(function(item){
    var trig = $('.role-trigger', item);
    var det = $('.role-details', item);
    if(item.classList.contains('open')) det.style.height = det.scrollHeight + 'px';
    trig.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      trig.setAttribute('aria-expanded', open ? 'true' : 'false');
      det.style.height = open ? (det.scrollHeight + 'px') : '0px';
    });
  });
}

function initFaq(){
  $$('.qitem').forEach(function(item){
    var btn = $('.qbtn', item);
    var ans = $('.qans', item);
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.height = open ? (ans.scrollHeight + 'px') : '0px';
    });
  });
}

/* Hold-to-unlock interactive study figures */
var holdApi = null;
function initHoldStudy(){
  var btn = $('#holdBtn'), figsBox = $('#studyFigs');
  if(!btn || !figsBox) return;
  var figs = $$('.sfig', figsBox);
  var label = $('span', btn);
  var holdV = 0, holding = false, raf = null, last = 0, done = false;

  function paint(){
    btn.style.setProperty('--h', holdV.toFixed(3));
    figsBox.style.setProperty('--h', holdV.toFixed(3));
    figs.forEach(function(f, i){ f.classList.toggle('lit', holdV >= 0.3 + i * 0.22); });
    btn.classList.toggle('done', done);
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    var want = label.getAttribute('data-' + lang + (done ? '-done' : ''));
    if(want) label.textContent = want;
  }

  function loop(now){
    var dt = Math.min(64, now - (last || now));
    last = now;
    holdV = clamp(holdV + (holding ? 1 : -1) * (holding ? 0.00105 : 0.0018) * dt, 0, 1);
    if(holdV >= 1) done = true;
    paint();
    if(!done && ((holding && holdV < 1) || (!holding && holdV > 0))){
      raf = requestAnimationFrame(loop);
    } else { raf = null; last = 0; }
  }
  function start(e){
    if(e.cancelable) e.preventDefault();
    if(done) return;
    holding = true;
    if(!raf) raf = requestAnimationFrame(loop);
  }
  function end(){
    holding = false;
    if(!done && !raf && holdV > 0) raf = requestAnimationFrame(loop);
  }

  btn.addEventListener('pointerdown', start);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  btn.addEventListener('keydown', function(e){ if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); start(e); } });
  btn.addEventListener('keyup', function(e){ if(e.key === ' ' || e.key === 'Enter') end(); });

  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    holdV = 1; done = true; paint();
  }
  holdApi = { repaint: paint };
}

/* Pointer Spotlight, 60fps 3D Jack Bust Cursor-Follow & Parallax Engine, Live Jeddah Clock */
function initMotionPhysics(){
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Live Jeddah KSA Clock */
  var clk = $('#jedClock');
  if(clk){
    function updateClock(){
      try {
        var t = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date());
        clk.textContent = 'JED · ' + t + ' KSA';
      } catch(e) {
        clk.textContent = 'JED · KSA';
      }
    }
    updateClock();
    setInterval(updateClock, 30000);
  }

  /* 60fps Spring-Interpolated 3D Jack Bust Physics (cursor follow + drag orbit) */
  var hero = $('#hero');
  var center = $('#jackCenter');
  var rig = $('#jackRig');
  var bust = $('#jackBust');
  var wBack = $('#jackWordBack');
  var wFront = $('#jackWordFront');
  var spot = $('#heroSpotlight');
  var bg = $('#heroBackdrop');

  if(hero && rig && !reduced){
    var target = { rx: 0, ry: 0, bx: 0, by: 0, tx: 0, ty: 0, lx: 50, ly: 44 };
    var cur    = { rx: 0, ry: 0, bx: 0, by: 0, tx: 0, ty: 0, lx: 50, ly: 44 };
    var raf = null;
    var dragging = false, dragX = 0, dragY = 0;

    function tick(){
      var k = 0.12;
      var diff = 0;
      for(var key in cur){
        var d = target[key] - cur[key];
        cur[key] += d * k;
        diff += Math.abs(d);
      }

      rig.style.setProperty('--rx', cur.rx.toFixed(2) + 'deg');
      rig.style.setProperty('--ry', cur.ry.toFixed(2) + 'deg');
      rig.style.setProperty('--bx', cur.bx.toFixed(1) + 'px');
      rig.style.setProperty('--by', cur.by.toFixed(1) + 'px');

      if(bust){
        bust.style.setProperty('--sx', (-cur.ry * 1.1).toFixed(1) + 'px');
        bust.style.setProperty('--sy', (26 + cur.rx * 0.9).toFixed(1) + 'px');
      }
      if(wBack){
        wBack.style.setProperty('--tx', cur.tx.toFixed(1) + 'px');
        wBack.style.setProperty('--ty', cur.ty.toFixed(1) + 'px');
      }
      if(wFront){
        wFront.style.setProperty('--tx', (cur.tx * 0.72).toFixed(1) + 'px');
        wFront.style.setProperty('--ty', (cur.ty * 0.72).toFixed(1) + 'px');
      }
      if(spot){
        spot.style.setProperty('--lx', cur.lx.toFixed(1) + '%');
        spot.style.setProperty('--ly', cur.ly.toFixed(1) + '%');
      }
      if(bg){
        bg.style.setProperty('--px', (cur.tx * 0.45).toFixed(1) + 'px');
        bg.style.setProperty('--py', (cur.ty * 0.45).toFixed(1) + 'px');
      }

      if(diff > 0.04){
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    function wake(){ if(!raf) raf = requestAnimationFrame(tick); }

    /* Drag-to-orbit on 3D bust (desktop + touch) */
    if(center){
      center.addEventListener('pointerdown', function(e){
        dragging = true;
        dragX = e.clientX;
        dragY = e.clientY;
        center.setPointerCapture(e.pointerId);
      });
      center.addEventListener('pointermove', function(e){
        if(!dragging) return;
        var dx = clamp((e.clientX - dragX) / 5.5, -30, 30);
        var dy = clamp((e.clientY - dragY) / 7, -18, 18);
        target.ry = dx;
        target.rx = -dy;
        target.bx = dx * 0.7;
        target.by = dy * 0.5;
        target.tx = -dx * 1.1;
        target.ty = -dy * 0.6;
        wake();
      });
      function releaseDrag(){
        if(!dragging) return;
        dragging = false;
        target.rx = 0; target.ry = 0; target.bx = 0; target.by = 0; target.tx = 0; target.ty = 0;
        wake();
      }
      center.addEventListener('pointerup', releaseDrag);
      center.addEventListener('pointercancel', releaseDrag);
    }

    /* Smooth cursor-follow across entire Hero (pointer fine) */
    if(matchMedia('(pointer: fine)').matches){
      hero.addEventListener('pointermove', function(e){
        if(dragging) return;
        var r = hero.getBoundingClientRect();
        var nx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        var ny = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
        target.ry = nx * 28;      /* head turns left/right toward cursor */
        target.rx = -ny * 18;     /* head tilts up/down toward cursor */
        target.bx = nx * 22;      /* foreground bust glides subtly with cursor */
        target.by = ny * 14;
        target.tx = -nx * 36;     /* colossal letters shift opposite for deep 3D parallax */
        target.ty = -ny * 18;
        target.lx = 50 + nx * 36;
        target.ly = 44 + ny * 28;
        wake();
      }, { passive: true });

      hero.addEventListener('pointerleave', function(){
        if(dragging) return;
        target.rx = 0; target.ry = 0; target.bx = 0; target.by = 0;
        target.tx = 0; target.ty = 0; target.lx = 50; target.ly = 44;
        wake();
      });
    }
  }

  if(!matchMedia('(pointer: fine)').matches || reduced) return;

  /* Spotlight across cards */
  document.addEventListener('pointermove', function(e){
    var card = e.target.closest ? e.target.closest('.spot-card') : null;
    if(!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
  }, { passive: true });

  /* Magnetic buttons */
  $$('.magnetic').forEach(function(btn){
    btn.addEventListener('pointermove', function(e){
      var r = btn.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
      btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
    });
    btn.addEventListener('pointerleave', function(){
      btn.style.transform = '';
    });
  });
}

/* Scroll Reveal & Animated Proof Counters */
function initScrollChoreography(){
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = $$('.reveal');
  if(reduced){
    reveals.forEach(function(r){ r.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function(r){ io.observe(r); });
  }

  /* Proof metric count-up */
  var proofSec = $('#proof');
  if(proofSec && !reduced){
    var counted = false;
    var pio = new IntersectionObserver(function(entries){
      if(!entries[0].isIntersecting || counted) return;
      counted = true;
      pio.disconnect();
      $$('.proof-num').forEach(function(node){
        var target = parseInt(node.getAttribute('data-target'), 10);
        var suffix = node.getAttribute('data-suffix') || '';
        var dur = 1100;
        var t0 = performance.now();
        function step(now){
          var p = clamp((now - t0) / dur, 0, 1);
          var ease = 1 - Math.pow(1 - p, 4);
          var val = Math.round(target * ease);
          node.textContent = val.toLocaleString('en-US') + suffix;
          if(p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.25 });
    pio.observe(proofSec);
  }

  /* Scroll progress bar + sticky nav + active link */
  var topbar = $('#topbar'), fill = $('#scrollFill');
  var navLinks = $$('.nav-links a');
  var sections = navLinks.map(function(a){ return $(a.getAttribute('href')); }).filter(Boolean);

  function onScroll(){
    var y = window.scrollY;
    topbar.classList.toggle('scrolled', y > 32);
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if(fill) fill.style.transform = 'scaleX(' + clamp(y / maxScroll, 0, 1).toFixed(4) + ')';

    var current = null;
    for(var i = sections.length - 1; i >= 0; i--){
      if(sections[i].getBoundingClientRect().top <= 180){ current = sections[i].id; break; }
    }
    navLinks.forEach(function(a){
      a.classList.toggle('active', current && a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Contact & Toast */
var toastTimer = null;
function showToast(msg){
  var t = $('#toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2800);
}

function initContact(){
  var copyBtn = $('#copyEmailBtn');
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      var email = 'eyax249@gmail.com';
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(email).then(function(){
          showToast(lang === 'ar' ? 'تم نسخ البريد: eyax249@gmail.com' : 'Copied: eyax249@gmail.com');
        });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  function getFormValues(){
    var name = $('#f-name').value.trim();
    var co = $('#f-company').value.trim();
    var msg = $('#f-msg').value.trim();
    if(!name || !msg){
      (!name ? $('#f-name') : $('#f-msg')).focus();
      showToast(lang === 'ar' ? 'يرجى إدخال الاسم والرسالة أولًا' : 'Please enter your name and message first');
      return null;
    }
    return { name: name, co: co, msg: msg };
  }

  var waBtn = $('#sendWaBtn');
  if(waBtn){
    waBtn.addEventListener('click', function(){
      var v = getFormValues();
      if(!v) return;
      var text = (lang === 'ar')
        ? ('مرحبًا إياد،\nالاسم: ' + v.name + (v.co ? '\nالشركة: ' + v.co : '') + '\n\n' + v.msg)
        : ('Hello Eyad,\nName: ' + v.name + (v.co ? '\nCompany: ' + v.co : '') + '\n\n' + v.msg);
      window.open('https://wa.me/966592498289?text=' + encodeURIComponent(text), '_blank', 'noopener');
      var st = $('#formStatus');
      st.hidden = false;
      st.textContent = (lang === 'ar')
        ? 'تم تجهيز رسالتك وفتح واتساب مباشرة.'
        : 'WhatsApp opened with your message ready.';
    });
  }

  var form = $('#contactForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var v = getFormValues();
      if(!v) return;
      var subject = (lang === 'ar' ? 'تواصل من eyax249.com · ' : 'Inquiry from eyax249.com · ') + v.name + (v.co ? ' · ' + v.co : '');
      var body = (lang === 'ar')
        ? ('الاسم: ' + v.name + '\nالشركة: ' + (v.co || '—') + '\n\n' + v.msg)
        : ('Name: ' + v.name + '\nCompany: ' + (v.co || '—') + '\n\n' + v.msg);
      var st = $('#formStatus');
      st.hidden = false;
      st.textContent = (lang === 'ar')
        ? 'تم فتح تطبيق البريد برسالتك الجاهزة. يمكنك أيضًا مراسلتي على eyax249@gmail.com'
        : 'Your email client is open with the message ready (eyax249@gmail.com).';
      window.location.href = 'mailto:eyax249@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
}

function initMobileDrawer(){
  var btn = $('#menuBtn'), drawer = $('#drawer'), closeBtn = $('#drawerClose');
  if(!btn || !drawer) return;
  function setOpen(open){
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', function(){ setOpen(true); });
  if(closeBtn) closeBtn.addEventListener('click', function(){ setOpen(false); });
  $$('a', drawer).forEach(function(a){ a.addEventListener('click', function(){ setOpen(false); }); });
}

/* ==========================================================================
   BOOT
   ========================================================================== */
function boot(){
  renderAll();
  initCaseSwitcher();
  initArchiveFilter();
  initCareerAccordion();
  initFaq();
  initHoldStudy();
  initMotionPhysics();
  initScrollChoreography();
  initContact();
  initMobileDrawer();
  applyLang();

  $('#langBtn').addEventListener('click', function(){
    lang = (lang === 'ar') ? 'en' : 'ar';
    applyLang();
  });

  window.addEventListener('resize', function(){
    recalcOpenHeights();
  });

  /* Lift cinematic intro curtain smoothly */
  var curtain = $('#curtain');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced || !curtain){
    if(curtain) curtain.remove();
    document.body.classList.add('ready');
  } else {
    setTimeout(function(){
      curtain.classList.add('lift');
      document.body.classList.add('ready');
      setTimeout(function(){ curtain.remove(); }, 900);
    }, 680);
  }
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

})();
