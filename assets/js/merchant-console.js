/* كفو — نواة الواجهة: التوجيه، الهيكل، البيانات التجريبية، أدوات الواجهة */
(function () {
  'use strict';

  var K = window.KAFU = window.KAFU || {};

  /* ---------------- بيانات تجريبية (بدون داتابيز) ---------------- */
  K.data = {
    store: { name: 'محل النخبة لقطع الغيار', rep: 'مندوب قطع جديدة · فرع الرياض', scrap: 'تشليح النخبة — صناعية الدائري' },
    parts: [
      { id: 'p1', name: 'فحمات فرامل أمامية', pn: '04465-33480', car: 'تويوتا', model: 'كامري 2021–2023', pos: 'الفرامل — أمامي يمين', qty: 12, alts: ['04465-06140', '04466-33170'], price: 320, rival: 355, shown: true, img: 'part_brake_pads.jpg', sale: 'auto' },
      { id: 'p2', name: 'دينامو (مولد كهرباء)', pn: '27060-0T110', car: 'تويوتا', model: 'كورولا 2019–2022', pos: 'الكهرباء — يمين المحرك', qty: 4, alts: ['27060-37070'], price: 1450, rival: 1520, shown: true, img: 'part_alternator.jpg', sale: 'auto' },
      { id: 'p3', name: 'بطارية 70 أمبير', pn: '28800-YZZNB', car: 'نيسان', model: 'صني 2018–2023', pos: 'الكهرباء — حجرة المحرك', qty: 21, alts: [], price: 410, rival: 395, shown: true, img: 'part_battery.jpg', sale: 'manual' },
      { id: 'p4', name: 'ممتص صدمات خلفي', pn: '48530-06420', car: 'تويوتا', model: 'كامري 2018–2021', pos: 'التعليق — خلفي يسار', qty: 6, alts: ['48530-06421'], price: 560, rival: 610, shown: false, img: 'car_springs.jpg', sale: 'manual' },
      { id: 'p5', name: 'جنط ألمنيوم 17 إنش', pn: '42611-06A10', car: 'لكزس', model: 'ES 2019–2022', pos: 'الإطارات — طقم', qty: 2, alts: [], price: 980, rival: 1050, shown: true, img: 'alloy_wheel.jpg', sale: 'auto' }
    ],
    scrapParts: [
      { id: 's1', name: 'دينامو مستعمل', car: 'تويوتا', model: 'كامري 2014', qty: 3, price: 480, shown: true, img: 'part_alternator.jpg' },
      { id: 's2', name: 'باب خلفي يمين', car: 'هيونداي', model: 'إلنترا 2016', qty: 1, price: 750, shown: true, img: 'carbon_spoiler.jpg' },
      { id: 's3', name: 'كمبروسر مكيف', car: 'نيسان', model: 'التيما 2015', qty: 2, price: 620, shown: false, img: 'part_battery.jpg' }
    ],
    orders: [
      { id: 'KAFU-849201', customer: 'عبدالله الحربي', part: 'فحمات فرامل أمامية', total: 336, stage: 2, chassis: '4T1B21HK5MU', mode: 'تلقائي', when: 'اليوم ٦:٤٠ م' },
      { id: 'KAFU-849188', customer: 'نورة العتيبي', part: 'دينامو (مولد كهرباء)', total: 1522, stage: 1, chassis: 'JTDBR32E30', mode: 'يدوي', when: 'اليوم ٥:٠٥ م' },
      { id: 'KAFU-849150', customer: 'ماجد الشمري', part: 'بطارية 70 أمبير', total: 431, stage: 4, chassis: '3N1AB7AP4K', mode: 'تلقائي', when: 'اليوم ٢:١٥ م' }
    ],
    scrapOrders: [
      { id: 'KAFU-849210', customer: 'سعد القحطاني', part: 'دينامو مستعمل — كامري 2014', total: 504, stage: 2, match: 'مطابقة ٩٦٪' },
      { id: 'KAFU-849176', customer: 'ريم الدوسري', part: 'باب خلفي يمين — إلنترا 2016', total: 787, stage: 1, match: 'بانتظار صورة المندوب' }
    ]
  };

  K.STAGES = ['جهّز الطلب', 'العلامة المائية', 'جاهز للتسليم', 'تم التسليم'];

  /* ---------------- أدوات ---------------- */
  K.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var esc = K.esc;
  K.money = function (n) { return Number(n).toLocaleString('en-US'); };

  K.ic = function (name, size) {
    var s = size || 18;
    var p = {
      home: '<path d="M3 10.5 12 3l9 7.5V21H3z"/>',
      box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5"/>',
      tag: '<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
      truck: '<path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
      bell: '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 3H4z"/><path d="M10 21h4"/>',
      cam: '<path d="M3 8h4l2-2h6l2 2h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>',
      scan: '<path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3"/><path d="M4 12h16"/>',
      upload: '<path d="M12 17V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>',
      money: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/>',
      chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
      wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12h4"/><path d="M3 9h13"/>',
      gift: '<path d="M3 11h18v9H3z"/><path d="M12 11V20"/><path d="M8 11c-2.5 0-3.5-3.5 0-3.5S12 11 12 11s1.5-3.5 4-3.5 2.5 3.5 0 3.5"/>',
      flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
      pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
      check: '<path d="M4 12.5 9 18 20 6"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/>',
      spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
      back: '<path d="M9 6l6 6-6 6"/>',
      lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
      clip: '<path d="M8 12V7a4 4 0 0 1 8 0v9a5 5 0 0 1-10 0V9"/>'
    }[name] || '';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  };
  var ic = K.ic;

  K.toast = function (msg) {
    var t = document.getElementById('kafuToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(K._tt);
    K._tt = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  K.openSheet = function (html) {
    var bg = document.getElementById('kafuSheet');
    if (!bg) return;
    bg.querySelector('.sheet').innerHTML = '<div class="grab"></div>' + html;
    bg.classList.add('open');
  };
  K.closeSheet = function () {
    var bg = document.getElementById('kafuSheet');
    if (bg) bg.classList.remove('open');
  };

  /* ---------------- التنقل ---------------- */
  K.nav = {
    new: [
      { id: 'new/dash', label: 'الرئيسية', ic: 'home' },
      { id: 'new/parts', label: 'المخزون', ic: 'box' },
      { id: 'new/pricing', label: 'التسعير', ic: 'tag' },
      { id: 'new/orders', label: 'الطلبات', ic: 'truck' },
      { id: 'new/account', label: 'الحساب', ic: 'user' }
    ],
    scrap: [
      { id: 'scrap/dash', label: 'الرئيسية', ic: 'home' },
      { id: 'scrap/parts', label: 'المخزون', ic: 'box' },
      { id: 'scrap/orders', label: 'الطلبات', ic: 'truck' },
      { id: 'scrap/wallet', label: 'المحفظة', ic: 'wallet' },
      { id: 'scrap/account', label: 'الحساب', ic: 'user' }
    ]
  };

  /* ---------------- الهيكل ---------------- */
  K.sideNav = function (role, activeNav) {
    var nav = K.nav[role] || [];
    var who = role === 'scrap' ? K.data.store.scrap : K.data.store.name;
    return '<aside class="sidenav">' +
      '<div class="side-brand"><img src="assets/images/kafu-brand-logo.png" alt="كفو">' +
        '<div><div class="t">كفو</div><div class="s">' + esc(role === 'scrap' ? 'تاجر تشليح' : 'تاجر قطع جديدة') + '</div></div></div>' +
      nav.map(function (n) {
        return '<a class="side-link ' + (n.id === activeNav ? 'on' : '') + '" href="#/' + n.id + '">' + ic(n.ic, 17) + esc(n.label) + '</a>';
      }).join('') +
      '<div class="side-foot">' + esc(who) + '<br>فرونت إند تجريبي · بدون داتابيز</div>' +
      '</aside>';
  };

  K.shell = function (route, title, sub, body, opts) {
    opts = opts || {};
    var role = route.indexOf('scrap/') === 0 ? 'scrap' : 'new';
    var nav = K.nav[role] || [];
    var activeNav = opts.activeNav || route;
    var navHtml = nav.map(function (n) {
      return '<a href="#/' + n.id + '" class="' + (n.id === activeNav ? 'on' : '') + '">' +
        '<span class="tb-ic">' + ic(n.ic, 17) + '</span>' + esc(n.label) + '</a>';
    }).join('');

    var who = role === 'scrap' ? K.data.store.scrap : K.data.store.name;
    var chip = role === 'scrap'
      ? '<span class="role-chip scrap">تاجر تشليح</span>'
      : '<span class="role-chip">تاجر قطع جديدة</span>';

    return K.sideNav(role, activeNav) +
      '<div class="app">' +
      '<header class="topbar">' +
        '<div class="logo"><img src="assets/images/kafu-brand-logo.png" alt="كفو"></div>' +
        '<div class="who"><h1>' + esc(title) + '</h1><p>' + esc(sub || who) + '</p></div>' +
        chip +
        '<button class="icon-btn" onclick="KAFU.toast(\'لا توجد إشعارات جديدة\')">' + ic('bell', 17) + '</button>' +
      '</header>' +
      '<div class="screen">' + body + '</div>' +
      '<nav class="tabbar">' + navHtml + '</nav>' +
      '</div>';
  };

  /* ---------------- التوجيه ---------------- */
  K.routes = {};

  K.render = function () {
    var hash = (location.hash || '#/').replace(/^#\/?/, '');
    if (!hash) { document.getElementById('root').innerHTML = K.landing(); return; }
    var fn = K.routes[hash];
    var root = document.getElementById('root');
    if (!fn) { root.innerHTML = K.landing(); return; }
    root.innerHTML = fn.html();
    window.scrollTo(0, 0);
    if (fn.mount) fn.mount();
  };

  K.go = function (route) { location.hash = '#/' + route; };

  /* ---------------- الوضع: معاينة كل الشاشات (للـPDF) ---------------- */
  K.deck = function (wide) {
    var st = document.createElement('style');
    st.textContent = '@media print { @page { size: ' + (wide ? '1440px 1120px' : '420px 1500px') + '; margin: 6px; } }';
    document.head.appendChild(st);
    document.body.classList.add(wide ? 'deck-wide' : 'deck-phone');
    var ids = Object.keys(K.routes);
    var html = ids.map(function (id, i) {
      var f = K.routes[id];
      var role = id.indexOf('scrap/') === 0 ? 'scrap' : 'new';
      var label = (f.title || id) + (id === 'home' ? '' : '');
      var inner = f.html();
      return '<section class="deck-screen" style="page-break-after:always;break-after:page;padding:0 0 18px;">' +
        '<div style="display:flex;align-items:center;gap:8px;padding:10px 16px;border-bottom:2px solid #0A6CFF;margin-bottom:10px;">' +
          '<span style="font-weight:900;font-size:12px;color:#0A6CFF;">كفو · واجهة التاجر</span>' +
          '<span style="font-size:11px;color:#6B7280;">' + esc(role === 'scrap' ? 'تاجر تشليح' : (id === 'home' ? 'البداية' : 'تاجر قطع جديدة')) + '</span>' +
          '<span style="margin-inline-start:auto;font-weight:800;font-size:13px;color:#111418;">' + esc(label) + '</span>' +
          '<span style="font-size:11px;color:#9CA3AF;">' + (i + 1) + '/' + ids.length + '</span>' +
        '</div>' + inner + '</section>';
    }).join('');
    document.body.innerHTML = '<div class="deck">' + html + '</div>';
  };
})();

/* كفو — شاشات تاجر قطع الغيار الجديدة (الجزء الأول) */
(function () {
  'use strict';
  var K = window.KAFU, D = K.data, esc = K.esc, money = K.money, ic = K.ic;

  function stepper(stage) {
    return '<div class="steps">' + K.STAGES.map(function (s, i) {
      var cls = (i + 1) < stage ? 'done' : ((i + 1) === stage ? 'now' : '');
      var mark = (i + 1) < stage ? '✓' : (i + 1);
      return '<div class="step ' + cls + '"><div class="dot">' + mark + '</div><div class="lb">' + esc(s) + '</div></div>';
    }).join('') + '</div>';
  }

  function partRow(p, i) {
    return '<div class="part-row" data-pid="' + p.id + '">' +
      '<div class="top">' +
        '<img class="thumb" src="assets/images/products/' + p.img + '" alt="">' +
        '<div style="flex:1;min-width:0;">' +
          '<div class="nm">' + esc(p.name) + '</div>' +
          '<div class="pn ltr">' + esc(p.pn) + '</div>' +
        '</div>' +
        '<label class="switch"><input type="checkbox" ' + (p.shown ? 'checked' : '') + ' onchange="KAFU.toggleShown(\'' + p.id + '\',this.checked)">' +
        '<span class="track"></span></label>' +
      '</div>' +
      '<div class="meta"><span>' + esc(p.car) + '</span><span>' + esc(p.model) + '</span><span>' + esc(p.pos) + '</span>' +
        '<span>الكمية: ' + p.qty + '</span></div>' +
      (p.alts.length ? '<div class="meta"><span style="background:#EFF6FF;color:#0A57C7;">أرقام بديلة: <span class="ltr">' + p.alts.map(function (a) { return esc(a); }).join(' · ') + '</span></span></div>' : '') +
      '<div class="foot">' +
        '<div><span class="price-tag">' + money(p.price) + ' <small>ر.س</small></span>' +
        (p.rival ? '<div class="xs muted" style="margin-top:2px;">المنافس: <span class="ltr">' + money(p.rival) + '</span></div>' : '') + '</div>' +
        '<div class="row">' +
          '<span class="pill ' + (p.shown ? 'ok' : '') + '">' + (p.shown ? 'معروض' : 'مخفي') + '</span>' +
          '<button class="btn sm ghost" onclick="KAFU.go(\'new/pricing\')">تعديل السعر</button>' +
        '</div>' +
      '</div></div>';
  }
  K.partRow = partRow;

  /* ================= 1) لوحة التاجر ================= */
  K.routes['new/dash'] = {
    title: 'لوحة التاجر',
    html: function () {
      var o = D.orders;
      return K.shell('new/dash', 'لوحة التاجر', D.store.name + ' · ' + D.store.rep,
        '<div class="px stack" style="margin-top:12px;">' +

        '<div class="card w-full" style="background:linear-gradient(135deg,#094CA7,#0A6CFF 60%,#2D7DF7);border:none;color:#fff;box-shadow:0 14px 30px rgba(10,108,255,0.25);">' +
          '<div class="between"><div><div class="xs" style="opacity:.85;">مبيعات اليوم</div>' +
            '<div style="font-size:1.7rem;font-weight:900;margin-top:2px;">4,280 <span style="font-size:.8rem;font-weight:700;">ر.س</span></div></div>' +
            '<span class="pill" style="background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.35);color:#fff;">▲ 12٪ عن أمس</span></div>' +
          '<div class="between" style="margin-top:14px;font-size:.72rem;font-weight:700;opacity:.95;">' +
            '<span>عمليات البيع: 12</span><span>عمولة كفو: 428 ر.س</span><span>خصومات: 96 ر.س</span></div>' +
          '<div style="margin-top:14px;background:rgba(255,255,255,.14);border-radius:14px;padding:10px;">' +
            '<div class="between xs" style="font-weight:800;"><span>نطاق السوق — سعرك مقابل المنافسين</span><span>أقل من ٦٨٪ من العروض</span></div>' +
            '<div class="gauge" style="background:rgba(255,255,255,.25);"><div class="mark" style="left:32%;background:#fff;"></div></div>' +
            '<div class="between xs" style="opacity:.85;font-weight:700;"><span>الأعلى</span><span>المتوسط</span><span>الأرخص</span></div>' +
          '</div>' +
        '</div>' +

        '<div class="stat-grid w-full">' +
          '<div class="stat"><div class="v">5</div><div class="l">قطع معروضة</div></div>' +
          '<div class="stat green"><div class="v">' + o.filter(function (x) { return x.stage === 4; }).length + '</div><div class="l">تم تسليمها</div></div>' +
          '<div class="stat amber"><div class="v">' + o.filter(function (x) { return x.stage < 4; }).length + '</div><div class="l">قيد التنفيذ</div></div>' +
        '</div>' +

        '<div class="chips w-full" style="padding-inline:0;">' +
          '<button class="chip on" onclick="KAFU.dashFilter(this,\'all\')">الكل (' + o.length + ')</button>' +
          '<button class="chip" onclick="KAFU.dashFilter(this,\'auto\')">بيع تلقائي (' + o.filter(function (x) { return x.mode === 'تلقائي'; }).length + ')</button>' +
          '<button class="chip" onclick="KAFU.dashFilter(this,\'manual\')">بيع يدوي (' + o.filter(function (x) { return x.mode === 'يدوي'; }).length + ')</button>' +
        '</div>' +

        '<div id="dashOrders" class="stack">' + o.map(function (x) {
          return '<div class="card" data-mode="' + (x.mode === 'تلقائي' ? 'auto' : 'manual') + '">' +
            '<div class="between"><div><div class="b sm">' + esc(x.part) + '</div>' +
            '<div class="xs muted" style="margin-top:2px;">' + esc(x.customer) + ' · ' + esc(x.id) + ' · ' + esc(x.when) + '</div></div>' +
            '<span class="price-tag">' + money(x.total) + ' <small>ر.س</small></span></div>' +
            '<div class="between" style="margin-top:10px;">' +
              '<div class="row"><span class="pill ' + (x.mode === 'تلقائي' ? 'info' : 'warn') + '">بيع ' + esc(x.mode) + '</span>' +
              '<span class="pill">هيكل: <span class="ltr">' + esc(x.chassis) + '</span></span></div>' +
              '<button class="btn sm ghost" onclick="KAFU.openCatalogue(\'' + esc(x.chassis) + '\')">فتح الكتالوج</button>' +
            '</div></div>';
        }).join('') + '</div>' +

        '<div class="sec-title w-full" style="padding-inline:0;">إجراءات سريعة</div>' +
        '<div class="actions">' +
          '<a class="action" href="#/new/scan"><span class="ic">' + ic('cam') + '</span><span class="t">تصوير القطعة</span><span class="d">صوّر رقم القطعة بالجوال وتعرف عليها فوراً</span></a>' +
          '<a class="action" href="#/new/bulk"><span class="ic">' + ic('upload') + '</span><span class="t">رفع قطع كثيرة</span><span class="d">ملف كامل أو إدخال يدوي دفعة واحدة</span></a>' +
          '<a class="action" href="#/new/parts"><span class="ic">' + ic('box') + '</span><span class="t">قائمة القطع</span><span class="d">عرض وإخفاء كل قطعة وتعديل الكميات</span></a>' +
          '<a class="action" href="#/new/competitor"><span class="ic">' + ic('tag') + '</span><span class="t">السعر المنافس</span><span class="d">قارن بسعر السوق واظهر أسرع</span></a>' +
          '<a class="action" href="#/new/promos"><span class="ic">' + ic('gift') + '</span><span class="t">ترويج السلعة</span><span class="d">خصم مؤقت يظهر للعميل</span></a>' +
          '<a class="action" href="#/new/reports"><span class="ic">' + ic('flag') + '</span><span class="t">بلاغ ومساعدة</span><span class="d">تواصل مع إدارة كفو</span></a>' +
        '</div>' +

        '<div class="card" style="margin-bottom:10px;"><div class="between">' +
          '<div><div class="b sm">التسعير التلقائي</div><div class="xs muted" style="margin-top:2px;">كفو يسعّر القطع الجديدة تلقائياً حسب السوق</div></div>' +
          '<label class="switch"><input type="checkbox" checked onchange="KAFU.toast(this.checked?\'التسعير التلقائي مفعّل\':\'التسعير اليدوي مفعّل\')"><span class="track"></span></label>' +
        '</div></div>' +

        '</div>', { activeNav: 'new/dash' });
    }
  };

  K.dashFilter = function (btn, mode) {
    [].forEach.call(btn.parentNode.children, function (c) { c.classList.remove('on'); });
    btn.classList.add('on');
    [].forEach.call(document.querySelectorAll('#dashOrders [data-mode]'), function (el) {
      el.style.display = (mode === 'all' || el.getAttribute('data-mode') === mode) ? '' : 'none';
    });
  };

  K.openCatalogue = function (vin) {
    K.openSheet('<div class="b" style="font-size:.95rem;margin-bottom:4px;">كتالوج المصنع</div>' +
      '<div class="xs muted" style="margin-bottom:12px;">رقم الهيكل <span class="ltr b">' + esc(vin) + '</span> — مطابقة قطع الوكالة</div>' +
      '<div class="stack">' +
      '<div class="kv"><span class="k">الماركة</span><span class="v">تويوتا</span></div>' +
      '<div class="kv"><span class="k">الموديل</span><span class="v">كامري 2021–2023</span></div>' +
      '<div class="kv"><span class="k">المحرك</span><span class="v">2.5 لتر</span></div>' +
      '<div class="kv"><span class="k">القطع المطابقة</span><span class="v">فحمات أمامية · فلتر زيت · دينامو</span></div>' +
      '</div><div style="height:14px"></div>' +
      '<button class="btn" onclick="KAFU.closeSheet();KAFU.toast(\'فتح كتالوج المصنع\')">فتح الكتالوج الكامل</button>' +
      '<div style="height:8px"></div><button class="btn ghost" onclick="KAFU.closeSheet()">إغلاق</button>');
  };

  /* ================= 2) التصوير ================= */
  var scanState = 'idle';
  K.routes['new/scan'] = {
    title: 'إضافة قطعة بالتصوير',
    html: function () {
      return K.shell('new/scan', 'إضافة قطعة بالتصوير', 'صوّر رقم القطعة — كفو يتعرف عليها ويكمل البيانات',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div id="scanBox">' + scanBody() + '</div>' +
        '</div>', { activeNav: 'new/parts' });
    }
  };

  function scanBody() {
    if (scanState === 'idle') {
      return '<div class="camera"><div class="frame"></div><div class="beam"></div>' +
        '<div class="cam-txt">وجّه الكاميرا على رقم القطعة<span>مثال: 04465-33480</span></div></div>' +
        '<div style="height:12px"></div>' +
        '<button class="btn" onclick="KAFU.startScan()">' + ic('scan', 18) + ' تصوير وقراءة الرقم</button>' +
        '<div style="height:8px"></div>' +
        '<button class="btn ghost" onclick="KAFU.toast(\'اختيار صورة من المعرض\')">رفع صورة من المعرض</button>' +
        '<div style="height:14px"></div>' +
        '<div class="hint-grey">التعرف على رقم القطعة يشتغل أثناء التصوير، وتقدر تحط السعر والسعر المنافس قبل الحفظ. كل قطعة تصورها تنضاف لنفس الجلسة.</div>';
    }
    if (scanState === 'scanning') {
      return '<div class="camera"><div class="frame"></div><div class="beam"></div>' +
        '<div class="cam-txt">جارٍ التعرف على رقم القطعة…<span>فحص الصلاحية بالذكاء الاصطناعي</span></div></div>' +
        '<div style="height:12px"></div>' +
        '<div class="card"><div class="row"><span class="pill ai">' + ic('spark', 14) + ' AI</span><span class="sm b">تحليل الصورة…</span></div>' +
        '<div style="height:10px"></div><div class="gauge" style="background:#EEF0F6;"><div class="mark" style="right:62%;background:#0A6CFF;width:60%;border-radius:99px;"></div></div></div>';
    }
    if (scanState === 'rejected') {
      return '<div class="card" style="border-color:#F7C3BF;background:#FFF8F7;">' +
        '<div class="row"><span class="pill bad">' + ic('x', 14) + ' رفض البيع</span><span class="b sm">القطعة تالفة</span></div>' +
        '<p class="sm" style="margin-top:8px;line-height:1.8;color:#7A271A;">اكتشف فحص الصلاحية أن القطعة عطلانة، فرفض البرنامج بيعها ولم تُضف للمخزون.</p>' +
        '<div class="kv" style="margin-top:6px;"><span class="k">سبب الرفض</span><span class="v">تشقق في الهيكل + تآكل غير مطابق</span></div>' +
        '<div class="kv"><span class="k">نسبة الثقة</span><span class="v">94٪</span></div>' +
        '<div style="height:12px"></div><button class="btn ghost" onclick="KAFU.resetScan()">تصوير قطعة أخرى</button></div>';
    }
    return '<div class="card">' +
        '<div class="between"><span class="pill ok">' + ic('check', 14) + ' تم التعرف</span><span class="pill ai">' + ic('spark', 14) + ' صلاحية: سليمة</span></div>' +
        '<div style="height:10px"></div>' +
        '<div class="kv"><span class="k">اسم القطعة</span><span class="v">فحمات فرامل أمامية</span></div>' +
        '<div class="kv"><span class="k">رقم القطعة</span><span class="v ltr">04465-33480</span></div>' +
        '<div class="kv"><span class="k">السيارة</span><span class="v">تويوتا كامري 2021–2023</span></div>' +
        '<div class="kv"><span class="k">الموقع في الكتالوج</span><span class="v">الفرامل — أمامي يمين</span></div>' +
        '<div class="kv"><span class="k">أرقام بديلة</span><span class="v ltr">04465-06140 · 04466-33170</span></div>' +
      '</div>' +
      '<div class="card"><div class="b sm" style="margin-bottom:10px;">السعر والكمية</div>' +
        '<div class="two">' +
          '<div class="field"><label>سعرك (ر.س)</label><input type="number" value="320"></div>' +
          '<div class="field"><label>السعر المنافس</label><input type="number" value="355"></div>' +
        '</div><div style="height:10px"></div>' +
        '<div class="two">' +
          '<div class="field"><label>الكمية</label><input type="number" value="1"></div>' +
          '<div class="field"><label>طريقة البيع</label><select><option>تلقائي</option><option>يدوي</option></select></div>' +
        '</div>' +
        '<div style="height:10px"></div>' +
        '<div class="hint-grey">عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت.</div>' +
      '</div>' +
      '<button class="btn" onclick="KAFU.toast(\'تم حفظ القطعة — الجلسة فيها ٣ قطع\');KAFU.resetScan()">حفظ القطعة</button>' +
      '<div class="row" style="gap:8px;"><button class="btn ghost" onclick="KAFU.resetScan()">تصوير قطعة أخرى</button>' +
      '<button class="btn ghost" style="color:#B42318;border-color:#F7C3BF;" onclick="KAFU.simulateFaulty()">محاكاة قطعة تالفة</button></div>';
  }

  function refreshScan() {
    var box = document.getElementById('scanBox');
    if (box) box.innerHTML = scanBody();
  }
  K.startScan = function () {
    scanState = 'scanning'; refreshScan();
    setTimeout(function () { scanState = 'done'; refreshScan(); }, 1400);
  };
  K.resetScan = function () { scanState = 'idle'; refreshScan(); };
  K.simulateFaulty = function () { scanState = 'rejected'; refreshScan(); };

  /* ================= 3) رفع قطع كثيرة ================= */
  var bulkTab = 'excel';
  K.routes['new/bulk'] = {
    title: 'رفع قطع كثيرة',
    html: function () {
      return K.shell('new/bulk', 'رفع قطع كثيرة', 'أضف دفعة كاملة: ملف أو إدخال يدوي',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="chips w-full" style="padding-inline:0;">' +
          '<button class="chip ' + (bulkTab === 'excel' ? 'on' : '') + '" onclick="KAFU.bulkTab(\'excel\')">رفع ملف Excel</button>' +
          '<button class="chip ' + (bulkTab === 'manual' ? 'on' : '') + '" onclick="KAFU.bulkTab(\'manual\')">إدخال يدوي</button>' +
        '</div>' +
        '<div id="bulkBox">' + bulkBody() + '</div></div>', { activeNav: 'new/parts' });
    }
  };

  function bulkBody() {
    if (bulkTab === 'excel') {
      return '<div class="card" style="border-style:dashed;text-align:center;padding:22px 14px;">' +
        '<div style="width:54px;height:54px;border-radius:16px;background:#EBF2FF;color:#0A6CFF;display:grid;place-items:center;margin:0 auto 10px;">' + ic('upload', 26) + '</div>' +
        '<div class="b sm">ارفع كتالوج/ملف القطع</div>' +
        '<div class="xs muted" style="margin-top:6px;line-height:1.8;">ملف Excel أو CSV فيه أسماء القطع وأرقامها والسيارة والموديل<br>قطع جديدة أو قديمة — وتعدل الأسماء بعد الرفع</div>' +
        '<div style="height:12px"></div>' +
        '<button class="btn sm" onclick="KAFU.uploadSim()">اختيار ملف</button></div>' +
        '<div class="card"><div class="between"><span class="b sm">آخر رفع</span><span class="pill ok">تم</span></div>' +
        '<div class="kv" style="margin-top:8px;"><span class="k">الملف</span><span class="v ltr">parts-batch-12.xlsx</span></div>' +
        '<div class="kv"><span class="k">عدد الصفوف</span><span class="v">148 قطعة</span></div>' +
        '<div class="kv"><span class="k">تم استيرادها</span><span class="v">145 · 3 صفوف فيها نقص</span></div>' +
        '</div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">مراجعة الأسماء قبل النشر</div>' +
        D.parts.slice(0, 3).map(function (p) {
          return '<div class="between" style="padding:8px 0;border-bottom:1px dashed #EEF0F6;">' +
            '<div><div class="sm b">' + esc(p.name) + '</div><div class="xs muted ltr">' + esc(p.pn) + '</div></div>' +
            '<button class="btn sm ghost" onclick="KAFU.toast(\'تعديل الاسم\')">تعديل</button></div>';
        }).join('') +
        '<div style="height:10px"></div><button class="btn" onclick="KAFU.toast(\'تم نشر ١٤٥ قطعة للمخزون\')">نشر القطع للمخزون</button></div>';
    }
    return '<div class="card"><div class="b sm" style="margin-bottom:10px;">إدخال قطعة</div>' +
      '<div class="stack">' +
      '<div class="field"><label>اسم القطعة</label><input placeholder="مثال: فلتر زيت"></div>' +
      '<div class="two"><div class="field"><label>رقم القطعة</label><input class="ltr" placeholder="04152-YZZA1"></div>' +
      '<div class="field"><label>الكمية</label><input type="number" value="1"></div></div>' +
      '<div class="two"><div class="field"><label>السيارة</label><input placeholder="تويوتا"></div>' +
      '<div class="field"><label>الموديل</label><input placeholder="كامري 2020–2024"></div></div>' +
      '<div class="field"><label>الموقع في الكتالوج</label><input placeholder="الزيوت والفلاتر — أسفل المحرك"></div>' +
      '<div class="field"><label>أرقام بديلة (اختياري)</label><input class="ltr" placeholder="04152-0P010, 04152-31090"></div>' +
      '</div><div style="height:12px"></div>' +
      '<button class="btn" onclick="KAFU.toast(\'تمت إضافة القطعة\')">إضافة القطعة</button></div>' +
      '<div class="card"><div class="b sm">القطع المضافة في هذه الجلسة (3)</div>' +
      '<div class="xs muted" style="margin-top:6px;">تقدر تعدل أو تحذف أي قطعة قبل النشر النهائي.</div>' +
      '<div style="height:10px"></div>' + D.parts.slice(0, 3).map(function (p) {
        return '<div class="between" style="padding:8px 0;border-bottom:1px dashed #EEF0F6;">' +
          '<div><div class="sm b">' + esc(p.name) + '</div><div class="xs muted ltr">' + esc(p.pn) + '</div></div>' +
          '<button class="btn sm ghost" onclick="KAFU.toast(\'حذف من الدفعة\')">حذف</button></div>';
      }).join('') + '</div>';
  }
  K.bulkTab = function (t) { bulkTab = t; K.render(); };
  K.uploadSim = function () { K.toast('جارٍ قراءة الملف… ثم تم استيراد ١٤٨ صفاً'); };


  function partsTable(list) {
    return '<table class="ktable"><thead><tr><th></th><th>القطعة</th><th>رقم القطعة</th><th>السيارة / الموديل</th><th>الموقع في الكتالوج</th><th>الكمية</th><th>أرقام بديلة</th><th>السعر</th><th>معروض</th><th></th></tr></thead><tbody>' +
      list.map(function (p) {
        return '<tr>' +
          '<td><div class="checkbox" onclick="KAFU.tblSel(\'' + p.id + '\',this)"></div></td>' +
          '<td><div class="nm">' + esc(p.name) + '</div></td>' +
          '<td class="pn">' + esc(p.pn) + '</td>' +
          '<td class="sub">' + esc(p.car) + ' · ' + esc(p.model) + '</td>' +
          '<td class="sub">' + esc(p.pos) + '</td>' +
          '<td class="num">' + p.qty + '</td>' +
          '<td class="sub pn">' + (p.alts.length ? p.alts.join(' · ') : '—') + '</td>' +
          '<td class="num">' + money(p.price) + ' ر.س</td>' +
          '<td><label class="switch"><input type="checkbox" ' + (p.shown ? 'checked' : '') + ' onchange="KAFU.toggleShown(\'' + p.id + '\',this.checked)"><span class="track"></span></label></td>' +
          '<td><button class="btn sm ghost" onclick="KAFU.go(\'new/pricing\')">سعر</button></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }
  K.tblSel = function (id, el) {
    el.classList.toggle('on');
    selected[id] = el.classList.contains('on');
  };

  function ordersTable(list) {
    return '<table class="ktable"><thead><tr><th>الطلب</th><th>العميل</th><th>القطعة</th><th>المبلغ</th><th>البيع</th><th>المرحلة</th><th></th></tr></thead><tbody>' +
      list.map(function (o, i) {
        return '<tr>' +
          '<td class="pn">' + esc(o.id) + '</td>' +
          '<td><div class="nm">' + esc(o.customer) + '</div><div class="sub">هيكل ' + esc(o.chassis) + '</div></td>' +
          '<td class="sub">' + esc(o.part) + '</td>' +
          '<td class="num">' + money(o.total) + ' ر.س</td>' +
          '<td class="sub">' + esc(o.mode) + '</td>' +
          '<td><div class="mini-steps">' + [1, 2, 3, 4].map(function (n) {
            return '<i class="' + (n < o.stage ? 'd' : (n === o.stage ? 'n' : '')) + '"></i>';
          }).join('') + '</div><div class="sub">' + esc(K.STAGES[o.stage - 1]) + '</div></td>' +
          '<td>' + (o.stage < 4 ? '<button class="btn sm" onclick="KAFU.advance(' + i + ')">التالي</button>' : '<span class="pill ok">تم</span>') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ================= 4) قائمة القطع ================= */
  var selMode = false, selected = {};
  K.routes['new/parts'] = {
    title: 'قائمة القطع',
    html: function () {
      var list = D.parts;
      return K.shell('new/parts', 'قائمة القطع', list.length + ' قطعة · ' + list.filter(function (p) { return p.shown; }).length + ' معروضة',
        '<div class="px" style="margin-top:12px;">' +
        '<div class="row" style="gap:8px;"><div class="field" style="flex:1;"><input placeholder="ابحث بالاسم أو رقم القطعة"></div>' +
        '<button class="icon-btn" onclick="KAFU.toast(\'بحث بالكاميرا\')">' + ic('cam', 17) + '</button></div></div>' +
        '<div class="chips w-full">' +
          '<button class="chip on">الكل</button><button class="chip">معروض</button><button class="chip">مخفي</button>' +
          '<button class="chip">نفدت الكمية</button>' +
        '</div>' +
        '<div class="px between" style="margin-bottom:8px;">' +
          '<span class="xs muted">كل شريط: الاسم، رقم القطعة، السيارة والموديل، موقع الكتالوج، الكمية، البدائل، ومفتاح العرض</span>' +
          '<button class="btn sm ghost" onclick="KAFU.selMode()">تحديد متعدد</button>' +
        '</div>' +
        '<div class="only-wide">' + partsTable(list) + '</div>' +
        '<div class="only-narrow px stack" id="partsList">' + list.map(function (p) { return partRow(p); }).join('') + '</div>' +
        '<div style="height:12px"></div>' +
        '<div class="px"><div class="card glass"><div class="between">' +
          '<div><div class="b sm">تعديل سعر لعدة قطع مرة واحدة</div><div class="xs muted" style="margin-top:2px;">اختَر القطع من «تحديد متعدد» وحط سعر واحد للكل</div></div>' +
          '<button class="btn sm" onclick="KAFU.bulkPriceSheet()">تسعير جماعي</button></div></div></div>' +
        '<div style="height:8px"></div>', { activeNav: 'new/parts' });
    }
  };

  K.toggleShown = function (id, val) {
    D.parts.forEach(function (p) { if (p.id === id) p.shown = val; });
    K.toast(val ? 'القطعة ظاهرة للعميل' : 'القطعة مخفية عن العميل');
    var row = document.querySelector('[data-pid="' + id + '"]');
    if (row) {
      var pill = row.querySelector('.pill');
      if (pill) { pill.textContent = val ? 'معروض' : 'مخفي'; pill.className = 'pill ' + (val ? 'ok' : ''); }
    }
  };

  K.selMode = function () {
    selMode = !selMode;
    K.toast(selMode ? 'وضع التحديد مفعّل — اختَر القطع' : 'تم إلغاء التحديد');
    var rows = document.querySelectorAll('#partsList .part-row');
    [].forEach.call(rows, function (r) {
      var old = r.querySelector('.checkbox');
      if (selMode && !old) {
        var cb = document.createElement('div');
        cb.className = 'checkbox';
        cb.onclick = function () {
          cb.classList.toggle('on');
          selected[r.getAttribute('data-pid')] = cb.classList.contains('on');
        };
        r.querySelector('.top').insertBefore(cb, r.querySelector('.top').firstChild);
      } else if (!selMode && old) { old.remove(); }
    });
  };

  K.bulkPriceSheet = function () {
    K.openSheet('<div class="b" style="font-size:.95rem;">تسعير جماعي</div>' +
      '<div class="xs muted" style="margin:4px 0 12px;">السعر الواحد يتطبق على كل القطع المحددة</div>' +
      '<div class="field"><label>السعر الجديد (ر.س)</label><input type="number" placeholder="320"></div>' +
      '<div style="height:10px"></div>' +
      '<div class="hint-grey">القطع المحددة: ' + (Object.keys(selected).filter(function (k) { return selected[k]; }).length || 'لا شيء') + ' — لو مفيش تحديد، التطبيق يشمل كل القطع المعروضة.</div>' +
      '<div style="height:14px"></div><button class="btn" onclick="KAFU.closeSheet();KAFU.toast(\'تم تحديث السعر للقطع المحددة\')">تطبيق السعر</button>' +
      '<div style="height:8px"></div><button class="btn ghost" onclick="KAFU.closeSheet()">إلغاء</button>');
  };

  /* ================= 5) التسعير ================= */
  var priceMode = 'auto';
  K.routes['new/pricing'] = {
    title: 'التسعير',
    html: function () {
      return K.shell('new/pricing', 'التسعير', 'تلقائي حسب السوق أو يدوي لكل قطعة',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="two">' +
          '<button class="card" style="text-align:right;' + (priceMode === 'auto' ? 'border-color:#0A6CFF;background:#F5F9FF;' : '') + '" onclick="KAFU.priceMode(\'auto\')">' +
            '<div class="row"><span class="pill ' + (priceMode === 'auto' ? 'info' : '') + '">تلقائي</span></div>' +
            '<div class="b sm" style="margin-top:8px;">كفو يسعّر</div>' +
            '<div class="xs muted" style="margin-top:4px;line-height:1.7;">السعر يتحدّث مع السوق تلقائياً</div></button>' +
          '<button class="card" style="text-align:right;' + (priceMode === 'manual' ? 'border-color:#0A6CFF;background:#F5F9FF;' : '') + '" onclick="KAFU.priceMode(\'manual\')">' +
            '<div class="row"><span class="pill ' + (priceMode === 'manual' ? 'info' : '') + '">يدوي</span></div>' +
            '<div class="b sm" style="margin-top:8px;">أنت تسعّر</div>' +
            '<div class="xs muted" style="margin-top:4px;line-height:1.7;">تحط سعر كل قطعة بنفسك</div></button>' +
        '</div>' +
        '<div class="card"><div class="between"><div class="b sm">أسعار القطع</div><span class="xs muted">' + (priceMode === 'auto' ? 'مقترح من السوق' : 'إدخال يدوي') + '</span></div>' +
        '<div style="height:10px"></div>' +
        D.parts.map(function (p) {
          return '<div style="padding:9px 0;border-bottom:1px dashed #EEF0F6;">' +
            '<div class="between"><div><div class="sm b">' + esc(p.name) + '</div>' +
            '<div class="xs muted ltr">' + esc(p.pn) + '</div></div>' +
            '<div class="row" style="gap:6px;"><input type="number" value="' + p.price + '" style="width:82px;border:1.5px solid #E4E7F0;border-radius:10px;padding:7px 8px;font-weight:800;font-size:.8rem;text-align:center;">' +
            '<span class="xs muted">ر.س</span></div></div>' +
            (priceMode === 'auto' ? '<div class="xs" style="margin-top:5px;color:#0A57C7;font-weight:700;">مقترح كفو: ' + money(p.price + 12) + ' ر.س · فرق السوق: ' + (p.rival > p.price ? 'أنت أرخص ' + money(p.rival - p.price) : 'أنت أغلى ' + money(p.price - p.rival)) + ' ر.س</div>' : '') +
          '</div>';
        }).join('') +
        '</div>' +
        '<button class="btn" onclick="KAFU.toast(\'تم حفظ الأسعار\')">حفظ الأسعار</button>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/pricing' });
    }
  };
  K.priceMode = function (m) { priceMode = m; K.render(); K.toast(m === 'auto' ? 'التسعير التلقائي مفعّل' : 'التسعير اليدوي مفعّل'); };

  /* ================= 6) السعر المنافس ================= */
  K.routes['new/competitor'] = {
    title: 'السعر المنافس',
    html: function () {
      return K.shell('new/competitor', 'السعر المنافس', 'اكتب سعرك وسعر السوق لنفس القطعة',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card glass"><div class="b sm">تبويب السعر المنافس</div>' +
        '<div class="xs muted" style="margin-top:5px;line-height:1.8;">تكتب سعر القطعة، وتكتب كمان السعر المنافس. أول ما تكتب السعر المنافس تظهر لك ملاحظة رمادية توضح أولوية الظهور.</div></div>' +
        D.parts.slice(0, 3).map(function (p, i) {
          return '<div class="card">' +
            '<div class="between"><div class="b sm">' + esc(p.name) + '</div><span class="pill">' + esc(p.car) + '</span></div>' +
            '<div class="xs muted ltr" style="margin-top:2px;">' + esc(p.pn) + '</div>' +
            '<div style="height:10px"></div><div class="two">' +
            '<div class="field"><label>سعرك</label><input type="number" value="' + p.price + '"></div>' +
            '<div class="field"><label>السعر المنافس</label><input type="number" value="' + p.rival + '" oninput="KAFU.showRivalHint(\'rh' + i + '\')"></div></div>' +
            '<div id="rh' + i + '" style="display:' + (i === 0 ? 'block' : 'none') + ';margin-top:9px;"><div class="hint-grey">عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت.</div></div>' +
            '<div class="between" style="margin-top:10px;"><span class="xs muted">أسعار السوق لنفس القطعة</span>' +
            '<span class="pill ' + (p.price < p.rival ? 'ok' : 'warn') + '">' + (p.price < p.rival ? 'سعرك أرخص' : 'سعرك أعلى') + '</span></div>' +
            '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap;">' +
              '<span class="pill">متجر أ: <span class="ltr">' + money(p.rival + 20) + '</span></span>' +
              '<span class="pill">متجر ب: <span class="ltr">' + money(p.rival) + '</span></span>' +
              '<span class="pill">متجر ج: <span class="ltr">' + money(p.rival - 15) + '</span></span>' +
            '</div></div>';
        }).join('') +
        '<button class="btn" onclick="KAFU.toast(\'تم حفظ الأسعار المنافسة\')">حفظ</button><div style="height:8px"></div></div>',
        { activeNav: 'new/pricing' });
    }
  };
  K.showRivalHint = function (id) { var el = document.getElementById(id); if (el) el.style.display = 'block'; };

  /* ================= 7) الطلبات والمراحل ================= */
  K.routes['new/orders'] = {
    title: 'طلبات العملاء',
    html: function () {
      return K.shell('new/orders', 'طلبات العملاء', 'جهّز الطلب ← العلامة المائية ← جاهز للتسليم ← تم التسليم',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card glass"><div class="row" style="gap:6px;flex-wrap:wrap;">' +
          '<span class="pill info">1 · جهّز الطلب</span><span class="pill">2 · العلامة المائية</span>' +
          '<span class="pill">3 · جاهز للتسليم</span><span class="pill">4 · تم التسليم</span></div>' +
          '<div class="xs muted" style="margin-top:8px;line-height:1.8;">تقدر تبدأ التجهيز لطلب وتسيبه بانتظار المندوب، وتشتغل على طلب تاني في نفس الوقت.</div></div>' +
        '<div class="only-wide">' + ordersTable(D.orders) + '</div>' +
        '<div class="only-narrow stack">' + D.orders.map(function (o, i) {
          return '<div class="card">' +
            '<div class="between"><div><div class="b sm">' + esc(o.part) + '</div>' +
            '<div class="xs muted" style="margin-top:2px;">' + esc(o.customer) + ' · ' + esc(o.id) + '</div></div>' +
            '<span class="price-tag">' + money(o.total) + ' <small>ر.س</small></span></div>' +
            '<div style="height:12px"></div>' + stepper(o.stage) +
            '<div class="between" style="margin-top:12px;">' +
              '<span class="pill ' + (o.stage === 4 ? 'ok' : (o.stage === 3 ? 'info' : 'warn')) + '">' +
                (o.stage === 4 ? 'تم التسليم' : (o.stage === 3 ? 'جاهز — بانتظار المندوب' : K.STAGES[o.stage - 1])) + '</span>' +
              (o.stage < 4
                ? '<button class="btn sm" onclick="KAFU.advance(' + i + ')">' + (o.stage === 1 ? 'ابدأ التجهيز' : (o.stage === 2 ? 'أضف العلامة المائية' : 'جاهز للتسليم')) + '</button>'
                : '<button class="btn sm ghost" onclick="KAFU.go(\'new/order\')">تفاصيل</button>') +
            '</div></div>';
        }).join('') + '</div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/orders' });
    }
  };
  K.advance = function (i) {
    var o = D.orders[i];
    if (o.stage < 4) {
      o.stage += 1;
      K.render();
      K.toast(o.stage === 2 ? 'تمت إضافة العلامة المائية على صورة القطعة' : (o.stage === 3 ? 'الطلب جاهز — بانتظار المندوب' : 'تم تسليم الطلب'));
    }
  };

  /* ================= 8) تفاصيل الطلب ================= */
  K.routes['new/order'] = {
    title: 'تفاصيل الطلب',
    html: function () {
      var o = D.orders[0];
      return K.shell('new/order', 'تفاصيل الطلب', o.id + ' · ' + o.customer,
        '<div class="px stack order-detail" style="margin-top:12px;">' +
        '<div class="card"><div class="between"><span class="b sm">حالة الطلب</span><span class="pill info">' + esc(K.STAGES[o.stage - 1]) + '</span></div>' +
          '<div style="height:14px"></div>' + stepper(o.stage) + '</div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">القطعة</div>' +
          '<div class="row" style="align-items:flex-start;"><img class="thumb" style="width:56px;height:56px;border-radius:14px;object-fit:cover;" src="assets/images/products/part_brake_pads.jpg" alt="">' +
          '<div style="flex:1;"><div class="b sm">' + esc(o.part) + '</div><div class="xs muted ltr">04465-33480</div>' +
          '<div class="xs muted" style="margin-top:3px;">تويوتا كامري 2021–2023 · الكمية 1</div></div>' +
          '<span class="price-tag">' + money(o.total) + '</span></div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">السيارة ورقم الهيكل</div>' +
          '<div class="kv"><span class="k">رقم الهيكل</span><span class="v ltr">' + esc(o.chassis) + '</span></div>' +
          '<div class="kv"><span class="k">المطابقة</span><span class="v">مؤكدة 100٪</span></div>' +
          '<div style="height:10px"></div><button class="btn ghost sm" onclick="KAFU.openCatalogue(\'' + esc(o.chassis) + '\')">فتح الكتالوج</button></div>' +
        '<div class="card"><div class="between"><span class="b sm">العلامة المائية</span><span class="pill ' + (o.stage >= 2 ? 'ok' : '') + '">' + (o.stage >= 2 ? 'مضافة' : 'لم تُضف') + '</span></div>' +
          '<div style="height:10px"></div>' +
          '<div style="position:relative;border-radius:14px;overflow:hidden;">' +
            '<img src="assets/images/products/part_brake_pads.jpg" style="width:100%;height:150px;object-fit:cover;display:block;" alt="">' +
            (o.stage >= 2 ? '<div style="position:absolute;inset:0;display:grid;place-items:center;"><span style="transform:rotate(-22deg);border:2px dashed rgba(255,255,255,.85);color:#fff;font-weight:900;font-size:.9rem;padding:6px 14px;border-radius:8px;background:rgba(15,23,42,.25);">كفو | فحص أمني معتمد</span></div>' : '') +
          '</div>' +
          '<div class="xs muted" style="margin-top:8px;line-height:1.8;">الصورة بالعلامة المائية هي اللي تظهر للمندوب وللعميل عند التسليم.</div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">المندوب</div>' +
          '<div class="kv"><span class="k">المندوب</span><span class="v">فهد العمري</span></div>' +
          '<div class="kv"><span class="k">الحالة</span><span class="v">في الطريق — ١٢ دقيقة</span></div>' +
          '<div style="height:10px"></div><button class="btn ghost sm" onclick="KAFU.go(\'new/map\')">تتبع على الخريطة</button></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/orders' });
    }
  };

  /* ================= 9) أرقام البيع ================= */
  K.routes['new/sales'] = {
    title: 'أرقام البيع',
    html: function () {
      var bars = [42, 68, 55, 90, 74, 100, 61];
      var days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
      return K.shell('new/sales', 'أرقام البيع', 'النسبة، الكميات، العمولة والخصم',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="chips w-full" style="padding-inline:0;"><button class="chip on">اليوم</button><button class="chip">٧ أيام</button><button class="chip">٣٠ يوم</button></div>' +
        '<div class="stat-grid w-full">' +
          '<div class="stat"><div class="v">4,280</div><div class="l">مبيعات (ر.س)</div></div>' +
          '<div class="stat"><div class="v">12</div><div class="l">عملية بيع</div></div>' +
          '<div class="stat amber"><div class="v">10٪</div><div class="l">عمولة كفو</div></div>' +
        '</div>' +
        '<div class="card"><div class="between"><span class="b sm">حركة البيع خلال الأسبوع</span><span class="xs muted">ر.س</span></div>' +
          '<div class="row" style="align-items:flex-end;gap:8px;height:110px;margin-top:12px;">' +
          bars.map(function (b, i) { return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;">' +
            '<div style="width:100%;height:' + b + '%;border-radius:8px 8px 4px 4px;background:' + (i === 5 ? 'linear-gradient(180deg,#0A6CFF,#7B5CFF)' : '#DCE7FB') + ';"></div>' +
            '<span class="xs muted" style="font-size:.55rem;">' + days[i].slice(0, 3) + '</span></div>'; }).join('') +
          '</div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">التفصيل المالي اليوم</div>' +
          '<div class="kv"><span class="k">إجمالي المبيعات</span><span class="v">4,280 ر.س</span></div>' +
          '<div class="kv"><span class="k">عمولة كفو (10٪)</span><span class="v" style="color:#B42318;">− 428 ر.س</span></div>' +
          '<div class="kv"><span class="k">خصومات قدمتها</span><span class="v">− 96 ر.س</span></div>' +
          '<div class="kv"><span class="k">الصافي</span><span class="v" style="color:#15803D;">3,756 ر.س</span></div></div>' +
        '<div class="card"><div class="between"><span class="b sm">نطاق السوق</span><span class="pill info">أرخص من ٦٨٪ من العروض</span></div>' +
          '<div class="gauge"><div class="mark" style="left:32%;"></div></div>' +
          '<div class="gauge-labels"><span>الأعلى</span><span>المتوسط</span><span>الأرخص</span></div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">أكثر القطع بيعاً</div>' +
          D.parts.slice(0, 3).map(function (p, i) { return '<div class="between" style="padding:7px 0;border-bottom:1px dashed #EEF0F6;">' +
            '<span class="sm">' + esc(p.name) + '</span><span class="pill">' + (7 - i * 2) + ' قطعة</span></div>'; }).join('') + '</div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/account' });
    }
  };

  /* ================= 10) المحفظة ================= */
  K.routes['new/wallet'] = {
    title: 'محفظة التاجر',
    html: function () {
      var rows = [
        ['بيع KAFU-849201', '+ 336', 'ok'], ['عمولة كفو', '− 34', 'bad'],
        ['بيع KAFU-849188', '+ 1,522', 'ok'], ['خصم ترويج', '− 61', 'bad'],
        ['سحب إلى الحساب البنكي', '− 2,000', ''], ['بيع KAFU-849150', '+ 431', 'ok']
      ];
      return K.shell('new/wallet', 'المحفظة', 'الرصيد، العمولة، والسحب',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card" style="background:linear-gradient(135deg,#0F172A,#1D2939);border:none;color:#fff;">' +
          '<div class="xs" style="opacity:.75;">الرصيد المتاح للسحب</div>' +
          '<div style="font-size:1.8rem;font-weight:900;margin-top:4px;">7,845 <span style="font-size:.85rem;">ر.س</span></div>' +
          '<div class="between" style="margin-top:14px;font-size:.72rem;opacity:.9;font-weight:700;"><span>قيد التحصيل: 1,240 ر.س</span><span>إجمالي السنة: 96,420 ر.س</span></div>' +
        '</div>' +
        '<div class="row" style="gap:8px;"><button class="btn" onclick="KAFU.withdrawSheet()">سحب الرصيد</button>' +
        '<button class="btn ghost" onclick="KAFU.go(\'new/sales\')">التفصيل</button></div>' +
        '<div class="card"><div class="between"><span class="b sm">تفصيل العمولة</span><span class="pill info">10٪ لكل عملية</span></div>' +
          '<div class="kv" style="margin-top:8px;"><span class="k">عمولة هذا الشهر</span><span class="v">1,284 ر.س</span></div>' +
          '<div class="kv"><span class="k">خصومات قدمتها</span><span class="v">320 ر.س</span></div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:6px;">الحركات</div>' +
          rows.map(function (r) { return '<div class="between" style="padding:9px 0;border-bottom:1px dashed #EEF0F6;">' +
            '<span class="sm">' + esc(r[0]) + '</span><span class="b sm ltr" style="color:' + (r[2] === 'ok' ? '#15803D' : (r[2] === 'bad' ? '#B42318' : '#111418')) + ';">' + esc(r[1]) + '</span></div>'; }).join('') + '</div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/account' });
    }
  };
  K.withdrawSheet = function () {
    K.openSheet('<div class="b" style="font-size:.95rem;">سحب من المحفظة</div>' +
      '<div class="xs muted" style="margin:4px 0 12px;">المبلغ يتحول للحساب البنكي المسجل</div>' +
      '<div class="field"><label>المبلغ (ر.س)</label><input type="number" placeholder="2000"></div>' +
      '<div style="height:12px"></div><button class="btn" onclick="KAFU.closeSheet();KAFU.toast(\'تم إرسال طلب السحب\')">تأكيد السحب</button>' +
      '<div style="height:8px"></div><button class="btn ghost" onclick="KAFU.closeSheet()">إلغاء</button>');
  };

  /* ================= 11) الترويج ================= */
  K.routes['new/promos'] = {
    title: 'ترويج السلعة',
    html: function () {
      return K.shell('new/promos', 'ترويج السلعة', 'خصم مؤقت يظهر للعميل في كفو',
        '<div class="px stack promos-screen" style="margin-top:12px;">' +
        '<div class="card"><div class="b sm" style="margin-bottom:10px;">ترويج جديد</div>' +
          '<div class="field"><label>القطعة</label><select>' + D.parts.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
          '<div style="height:10px"></div><div class="two">' +
          '<div class="field"><label>نسبة الخصم</label><input type="number" value="10"><div class="hint">٪</div></div>' +
          '<div class="field"><label>المدة</label><select><option>٣ أيام</option><option>أسبوع</option><option>شهر</option></select></div></div>' +
          '<div style="height:12px"></div>' +
          '<div class="hint-grey">الترويج بيظهر للعميل كسعر مخفض مع شارة «عرض». العمولة تُحسب على السعر بعد الخصم.</div>' +
          '<div style="height:12px"></div><button class="btn" onclick="KAFU.toast(\'تم تشغيل الترويج\')">تشغيل الترويج</button></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">ترويجات نشطة</div>' +
          '<div class="between" style="padding:8px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">فحمات فرامل أمامية</div><div class="xs muted">خصم ١٠٪ · باقي يومين</div></div><span class="pill ok">نشط</span></div>' +
          '<div class="between" style="padding:8px 0;"><div><div class="sm b">بطارية 70 أمبير</div><div class="xs muted">خصم ٥٪ · انتهى</div></div><span class="pill">منتهي</span></div></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/dash' });
    }
  };

  /* ================= 12) البلاغات والمساعدة ================= */
  K.routes['new/reports'] = {
    title: 'بلاغ ومساعدة',
    html: function () {
      return K.shell('new/reports', 'بلاغ ومساعدة', 'تواصل مع إدارة كفو',
        '<div class="px stack reports-screen" style="margin-top:12px;">' +
        '<div class="card"><div class="b sm" style="margin-bottom:10px;">رفع بلاغ</div>' +
          '<div class="field"><label>نوع البلاغ</label><select><option>مشكلة في طلب</option><option>قطعة غير مطابقة</option><option>مشكلة في المحفظة</option><option>مشكلة في الحساب</option><option>أخرى</option></select></div>' +
          '<div style="height:10px"></div>' +
          '<div class="field"><label>رقم الطلب (اختياري)</label><input class="ltr" placeholder="KAFU-849201"></div>' +
          '<div style="height:10px"></div>' +
          '<div class="field"><label>التفاصيل</label><textarea placeholder="اكتب المشكلة بالتفصيل…"></textarea></div>' +
          '<div style="height:10px"></div>' +
          '<button class="btn ghost sm" onclick="KAFU.toast(\'تم إرفاق صورة\')">' + ic('clip', 15) + ' إرفاق صورة</button>' +
          '<div style="height:12px"></div><button class="btn" onclick="KAFU.toast(\'تم إرسال البلاغ — رقم التذكرة #4471\')">إرسال البلاغ</button></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">بلاغاتي</div>' +
          '<div class="between" style="padding:8px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">#4470 · تأخير مندوب</div><div class="xs muted">أمس</div></div><span class="pill warn">قيد المراجعة</span></div>' +
          '<div class="between" style="padding:8px 0;"><div><div class="sm b">#4462 · تعديل بيانات المحل</div><div class="xs muted">قبل ٤ أيام</div></div><span class="pill ok">تم الحل</span></div></div>' +
        '<div class="card glass"><div class="b sm">مساعدة سريعة</div>' +
          '<div class="stack" style="margin-top:8px;"><a class="between sm" href="#/new/bulk">كيف أرفع قطع كثيرة؟<span class="muted">' + ic('back', 15) + '</span></a>' +
          '<a class="between sm" href="#/new/competitor">إزاي السعر المنافس يرفع ظهوري؟<span class="muted">' + ic('back', 15) + '</span></a>' +
          '<a class="between sm" href="#/new/orders">مراحل الطلب والتسليم<span class="muted">' + ic('back', 15) + '</span></a></div></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/dash' });
    }
  };

  /* ================= 13) الخريطة والموقع ================= */
  K.routes['new/map'] = {
    title: 'الموقع والتوصيل',
    html: function () {
      return K.shell('new/map', 'الموقع والتوصيل', 'مندوب التوصيل، الفرع، وملاحظات الموقع',
        '<div class="px stack map-screen" style="margin-top:12px;">' +
        '<div class="card" style="padding:0;overflow:hidden;">' +
          '<div style="position:relative;height:230px;background:linear-gradient(180deg,#EAF1FA,#DDE8F6);">' +
            '<div style="position:absolute;inset:0;background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);background-size:34px 34px;opacity:.7;"></div>' +
            '<div style="position:absolute;top:38%;right:30%;width:14px;height:14px;border-radius:50%;background:#0A6CFF;box-shadow:0 0 0 6px rgba(10,108,255,.18);"></div>' +
            '<div style="position:absolute;top:60%;left:26%;width:14px;height:14px;border-radius:50%;background:#16A34A;box-shadow:0 0 0 6px rgba(22,163,74,.18);"></div>' +
            '<div style="position:absolute;top:12px;right:12px;background:#fff;border-radius:12px;padding:6px 10px;font-size:.68rem;font-weight:800;box-shadow:var(--shadow-sm);">المندوب: فهد · ١٢ دقيقة</div>' +
            '<div style="position:absolute;bottom:12px;left:12px;background:#fff;border-radius:12px;padding:6px 10px;font-size:.68rem;font-weight:800;box-shadow:var(--shadow-sm);">الفرع: صناعية الدائري</div>' +
          '</div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">ملاحظة على الموقع</div>' +
          '<div class="field"><label>رقم اللوحة / الصف / علامة مميزة</label><input placeholder="مثال: لوحة ٤٢٣١ — صف ثاني بعد البوابة"></div>' +
          '<div class="hint" style="margin-top:6px;">تظهر للمندوب عند الاستلام وتساعد في الوصول أسرع.</div>' +
          '<div style="height:12px"></div><button class="btn" onclick="KAFU.toast(\'تم حفظ الملاحظة للمندوب\')">حفظ الملاحظة</button></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">طلبات في الطريق</div>' +
          '<div class="between" style="padding:8px 0;border-bottom:1px dashed #EEF0F6;"><span class="sm">KAFU-849201 · عبدالله الحربي</span><span class="pill info">١٢ دقيقة</span></div>' +
          '<div class="between" style="padding:8px 0;"><span class="sm">KAFU-849188 · نورة العتيبي</span><span class="pill warn">بانتظار مندوب</span></div></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/orders' });
    }
  };

  /* ================= 14) حساب التاجر ================= */
  K.routes['new/account'] = {
    title: 'حساب التاجر',
    html: function () {
      var link = function (href, t, d) {
        return '<a class="between" href="' + href + '" style="padding:12px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">' + t + '</div><div class="xs muted" style="margin-top:2px;">' + d + '</div></div><span class="muted">' + ic('back', 16) + '</span></a>';
      };
      return K.shell('new/account', 'حساب التاجر', D.store.name,
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card"><div class="row"><div style="width:46px;height:46px;border-radius:14px;background:#EBF2FF;color:#0A6CFF;display:grid;place-items:center;">' + ic('user', 22) + '</div>' +
          '<div style="flex:1;"><div class="b sm">' + esc(D.store.name) + '</div><div class="xs muted">سجل تجاري 1010XXXXXX · معتمد</div></div>' +
          '<span class="pill ok">نشط</span></div></div>' +
        '<div class="card">' +
          link('#/new/wallet', 'المحفظة والأرباح', 'الرصيد، العمولة، السحب') +
          link('#/new/sales', 'أرقام البيع', 'النسبة والكميات ونطاق السوق') +
          link('#/new/promos', 'الترويج', 'خصومات مؤقتة على قطعك') +
          link('#/new/reports', 'بلاغ ومساعدة', 'تواصل مع إدارة كفو') +
          link('#/new/map', 'الموقع والتوصيل', 'الخريطة وملاحظات الموقع') +
          '<div class="between" style="padding:12px 0;"><div><div class="sm b">التسعير التلقائي</div><div class="xs muted">مفعّل</div></div>' +
          '<label class="switch"><input type="checkbox" checked onchange="KAFU.toast(\'تم تغيير طريقة التسعير\')"><span class="track"></span></label></div></div>' +
        '<a class="btn ghost" href="#/" style="text-decoration:none;">الرجوع لاختيار نوع التاجر</a>' +
        '<div style="height:8px"></div></div>', { activeNav: 'new/account' });
    }
  };

  /*__PART4__*/
})();

/* كفو — شاشات تاجر التشليح + حالات الذكاء الاصطناعي */
(function () {
  'use strict';
  var K = window.KAFU, D = K.data, esc = K.esc, money = K.money, ic = K.ic;

  var S_STAGES = ['جهّز الطلب', 'العلامة المائية', 'مطابقة صورة المندوب', 'تم التسليم'];

  function stepper(stage) {
    return '<div class="steps">' + S_STAGES.map(function (s, i) {
      var cls = (i + 1) < stage ? 'done' : ((i + 1) === stage ? 'now' : '');
      return '<div class="step ' + cls + '"><div class="dot">' + ((i + 1) < stage ? '✓' : (i + 1)) + '</div><div class="lb">' + esc(s) + '</div></div>';
    }).join('') + '</div>';
  }

  function scrapRow(p) {
    return '<div class="part-row">' +
      '<div class="top"><img class="thumb" src="assets/images/products/' + p.img + '" alt="">' +
        '<div style="flex:1;min-width:0;"><div class="nm">' + esc(p.name) + '</div>' +
          '<div class="pn" style="color:#B45309;">' + esc(p.car) + ' · ' + esc(p.model) + '</div></div>' +
        '<label class="switch"><input type="checkbox" ' + (p.shown ? 'checked' : '') + ' onchange="KAFU.toast(this.checked?\'القطعة معروضة\':\'القطعة مخفية\')"><span class="track"></span></label></div>' +
      '<div class="meta"><span style="background:#FFF3E4;color:#B45309;">رقم القطعة الأصلي: ' + ic('lock', 11) + ' مخفي</span>' +
        '<span>الكمية: ' + p.qty + '</span></div>' +
      '<div class="foot"><span class="price-tag">' + money(p.price) + ' <small>ر.س</small></span>' +
        '<span class="pill ' + (p.shown ? 'ok' : '') + '">' + (p.shown ? 'معروض' : 'مخفي') + '</span></div></div>';
  }

  /* ================= لوحة التشليح ================= */
  K.routes['scrap/dash'] = {
    title: 'لوحة التشليح',
    html: function () {
      return K.shell('scrap/dash', 'لوحة التشليح', D.store.scrap,
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card w-full" style="background:linear-gradient(135deg,#7C2D12,#B45309 70%,#D97706);border:none;color:#fff;box-shadow:0 14px 30px rgba(180,83,9,.22);">' +
          '<div class="xs" style="opacity:.85;">مبيعات اليوم</div>' +
          '<div style="font-size:1.7rem;font-weight:900;margin-top:2px;">2,140 <span style="font-size:.8rem;">ر.س</span></div>' +
          '<div class="between" style="margin-top:12px;font-size:.72rem;font-weight:700;opacity:.95;">' +
            '<span>عمليات: 5</span><span>قطع مباعة: 7</span><span>الرصيد: 3,260 ر.س</span></div>' +
        '</div>' +
        '<div class="stat-grid w-full">' +
          '<div class="stat amber"><div class="v">3</div><div class="l">قطع معروضة</div></div>' +
          '<div class="stat"><div class="v">1</div><div class="l">بانتظار تصنيف</div></div>' +
          '<div class="stat green"><div class="v">2</div><div class="l">جاهزة للتسليم</div></div>' +
        '</div>' +
        '<div class="card" style="background:#FFF8F0;border-color:#FAD9AE;">' +
          '<div class="row" style="gap:8px;"><span class="pill warn">' + ic('lock', 13) + ' قاعدة التشليح</span></div>' +
          '<div class="sm" style="margin-top:8px;line-height:1.9;color:#7C2D12;font-weight:700;">' +
          'رقم القطعة الأصلي مش بيظهر لك — بيظهر على شاشة تحكم كفو فقط. عند التسليم تتصوّر القطعة وتتطابق مع صورة المندوب.</div></div>' +
        '<div class="sec-title w-full" style="padding-inline:0;">إجراءات</div>' +
        '<div class="actions">' +
          '<a class="action" href="#/scrap/scan"><span class="ic" style="background:#FFF3E4;color:#B45309;">' + ic('cam') + '</span><span class="t">تصوير قطعة</span><span class="d">صورة القطعة من غير كرتون — والتصنيف يتحدد بعد الصورة</span></a>' +
          '<a class="action" href="#/scrap/parts"><span class="ic" style="background:#FFF3E4;color:#B45309;">' + ic('box') + '</span><span class="t">مخزون التشليح</span><span class="d">قطع بدون رقم أصلي مع العرض والإخفاء</span></a>' +
          '<a class="action" href="#/scrap/orders"><span class="ic" style="background:#FFF3E4;color:#B45309;">' + ic('truck') + '</span><span class="t">الطلبات والمراحل</span><span class="d">علامة مائية ومطابقة صورة المندوب</span></a>' +
          '<a class="action" href="#/scrap/wallet"><span class="ic" style="background:#FFF3E4;color:#B45309;">' + ic('wallet') + '</span><span class="t">المحفظة</span><span class="d">الرصيد والسحب</span></a>' +
        '</div>' +
        '<div class="card"><div class="between"><div><div class="b sm">طلبات واردة اليوم</div>' +
        '<div class="xs muted" style="margin-top:2px;">عميل طلب قطعة مستعملة — التحويل جاي من كفو</div></div>' +
        '<span class="pill info">2</span></div>' +
        D.scrapOrders.map(function (o) {
          return '<div class="between" style="padding:9px 0;border-top:1px dashed #EEF0F6;margin-top:6px;">' +
            '<div><div class="sm b">' + esc(o.part) + '</div><div class="xs muted">' + esc(o.customer) + ' · ' + esc(o.id) + '</div></div>' +
            '<span class="price-tag">' + money(o.total) + '</span></div>';
        }).join('') + '</div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'scrap/dash' });
    }
  };

  /* ================= تصوير التشليح ================= */
  var scState = 'idle';
  K.routes['scrap/scan'] = {
    title: 'تصوير قطعة تشليح',
    html: function () {
      return K.shell('scrap/scan', 'تصوير قطعة', 'صورة القطعة من غير كرتون — التصنيف بعد الصورة',
        '<div class="px stack" style="margin-top:12px;"><div id="scrapScanBox">' + scrapScanBody() + '</div></div>',
        { activeNav: 'scrap/parts' });
    }
  };

  function scrapScanBody() {
    if (scState === 'idle') {
      return '<div class="camera" style="background:linear-gradient(160deg,#1C1917,#3F2C1D);"><div class="frame"></div><div class="beam"></div>' +
        '<div class="cam-txt">صوّر القطعة نفسها<span>بدون كرتون — التشليح ماعنده كرتون</span></div></div>' +
        '<div style="height:12px"></div><button class="btn" onclick="KAFU.scrapScan()">' + ic('cam', 18) + ' تصوير القطعة</button>' +
        '<div style="height:10px"></div>' +
        '<div class="card" style="background:#FFF8F0;border-color:#FAD9AE;"><div class="kv"><span class="k">رقم القطعة الأصلي</span><span class="v" style="color:#B45309;">' + ic('lock', 13) + ' غير متاح لتاجر التشليح</span></div>' +
        '<div class="xs muted" style="margin-top:6px;line-height:1.8;">تصوير رقم القطعة خاص بتاجر القطع الجديدة. التشليح يتعرّف على القطعة من الصورة واسمها.</div></div>';
    }
    if (scState === 'scanning') {
      return '<div class="camera" style="background:linear-gradient(160deg,#1C1917,#3F2C1D);"><div class="frame"></div><div class="beam"></div>' +
        '<div class="cam-txt">جارٍ تحليل الصورة…<span>تصنيف القطعة بالذكاء الاصطناعي</span></div></div>' +
        '<div style="height:12px"></div><div class="card"><div class="row"><span class="pill ai">' + ic('spark', 14) + ' AI</span><span class="sm b">يحدد: مستعمل أصلي / مستعمل تجاري</span></div></div>';
    }
    return '<div class="card"><div class="between"><span class="pill ok">' + ic('check', 14) + ' تم التصنيف</span>' +
        '<span class="pill warn">' + ic('lock', 13) + ' يظهر للعميل فقط</span></div>' +
        '<div class="sm b" style="margin-top:10px;">التصنيف محفوظ — مش بيظهر لك</div>' +
        '<div class="xs muted" style="margin-top:6px;line-height:1.9;">الذكاء الاصطناعي صنّف القطعة بعد الصورة (مستعمل أصلي / مستعمل تجاري)، والتصنيف بيظهر للعميل عند قراءة AI فقط.</div>' +
        '<div style="height:10px"></div><div class="row" style="gap:8px;"><span class="pill" style="filter:blur(3px);">مستعمل أصلي</span><span class="pill" style="filter:blur(3px);">مستعمل تجاري</span></div></div>' +
      '<div class="card"><div class="b sm" style="margin-bottom:10px;">بيانات القطعة</div>' +
        '<div class="field"><label>اسم القطعة</label><input value="دينامو مستعمل"></div><div style="height:10px"></div>' +
        '<div class="two"><div class="field"><label>السيارة</label><input value="تويوتا"></div><div class="field"><label>الموديل</label><input value="كامري 2014"></div></div>' +
        '<div style="height:10px"></div><div class="two"><div class="field"><label>السعر (ر.س)</label><input type="number" value="480"></div>' +
        '<div class="field"><label>الكمية</label><input type="number" value="1"></div></div>' +
        '<div style="height:10px"></div><div class="field"><label>وصف الحالة</label><textarea>دينامو سليم، مفيش كسر — فك من سيارة ماشية ١٢٠ ألف.</textarea></div>' +
        '<div style="height:10px"></div><div class="hint-grey">العلامة المائية بتتضاف على صورة القطعة وقت البيع أو التسليم، ومش ممكن التسليم قبل مطابقة صورة المندوب.</div></div>' +
      '<button class="btn" onclick="KAFU.toast(\'تم حفظ القطعة في مخزون التشليح\');KAFU.resetScrapScan()">حفظ القطعة</button>' +
      '<div style="height:8px"></div><button class="btn ghost" onclick="KAFU.resetScrapScan()">تصوير قطعة أخرى</button>';
  }
  function refreshScrapScan() { var b = document.getElementById('scrapScanBox'); if (b) b.innerHTML = scrapScanBody(); }
  K.scrapScan = function () { scState = 'scanning'; refreshScrapScan(); setTimeout(function () { scState = 'done'; refreshScrapScan(); }, 1400); };
  K.resetScrapScan = function () { scState = 'idle'; refreshScrapScan(); };


  function scrapTable(list) {
    return '<table class="ktable"><thead><tr><th>القطعة</th><th>السيارة / الموديل</th><th>الكمية</th><th>السعر</th><th>معروض</th><th>رقم القطعة</th></tr></thead><tbody>' +
      list.map(function (p) {
        return '<tr>' +
          '<td><div class="nm">' + esc(p.name) + '</div></td>' +
          '<td class="sub">' + esc(p.car) + ' · ' + esc(p.model) + '</td>' +
          '<td class="num">' + p.qty + '</td>' +
          '<td class="num">' + money(p.price) + ' ر.س</td>' +
          '<td><label class="switch"><input type="checkbox" ' + (p.shown ? 'checked' : '') + ' onchange="KAFU.toast(this.checked?\'القطعة معروضة\':\'القطعة مخفية\')"><span class="track"></span></label></td>' +
          '<td><span class="pill warn">' + ic('lock', 11) + ' مخفي</span></td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  function scrapOrdersTable(list) {
    return '<table class="ktable"><thead><tr><th>الطلب</th><th>العميل</th><th>القطعة</th><th>المبلغ</th><th>مطابقة الصورة</th><th>المرحلة</th><th></th></tr></thead><tbody>' +
      list.map(function (o, i) {
        return '<tr>' +
          '<td class="pn">' + esc(o.id) + '</td>' +
          '<td><div class="nm">' + esc(o.customer) + '</div></td>' +
          '<td class="sub">' + esc(o.part) + '</td>' +
          '<td class="num">' + money(o.total) + ' ر.س</td>' +
          '<td><span class="pill ' + (o.stage >= 3 ? 'ok' : 'warn') + '">' + esc(o.match) + '</span></td>' +
          '<td><div class="mini-steps">' + [1, 2, 3, 4].map(function (n) {
            return '<i class="' + (n < o.stage ? 'd' : (n === o.stage ? 'n' : '')) + '"></i>';
          }).join('') + '</div><div class="sub">' + esc(S_STAGES[o.stage - 1]) + '</div></td>' +
          '<td>' + (o.stage < 4 ? '<button class="btn sm" onclick="KAFU.scrapAdvance(' + i + ')">التالي</button>' : '<span class="pill ok">تم</span>') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ================= مخزون التشليح ================= */
  K.routes['scrap/parts'] = {
    title: 'مخزون التشليح',
    html: function () {
      return K.shell('scrap/parts', 'مخزون التشليح', D.scrapParts.length + ' قطع · بدون رقم قطعة أصلي',
        '<div class="px" style="margin-top:12px;"><div class="field"><input placeholder="ابحث باسم القطعة أو السيارة"></div></div>' +
        '<div class="chips w-full"><button class="chip on">الكل</button><button class="chip">معروض</button><button class="chip">مخفي</button><button class="chip">بانتظار تصنيف</button></div>' +
        '<div class="only-wide">' + scrapTable(D.scrapParts) + '</div>' +
        '<div class="only-narrow px stack">' + D.scrapParts.map(scrapRow).join('') + '</div>' +
        '<div style="height:12px"></div><div class="px"><div class="card glass">' +
        '<div class="b sm">ليه مفيش رقم قطعة؟</div>' +
        '<div class="xs muted" style="margin-top:6px;line-height:1.9;">المواصفة بتاعة تاجر التشليح: رقم القطعة الأصلي بيتحذف من شاشته وبيبقى على شاشة تحكم كفو، وبيظهر له اسم القطعة ومواصفات السيارة بس.</div></div></div>' +
        '<div style="height:8px"></div>', { activeNav: 'scrap/parts' });
    }
  };

  /* ================= طلبات التشليح ================= */
  K.routes['scrap/orders'] = {
    title: 'طلبات التشليح',
    html: function () {
      return K.shell('scrap/orders', 'طلبات التشليح', 'علامة مائية · مطابقة صورة المندوب',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card glass"><div class="row" style="gap:6px;flex-wrap:wrap;">' +
          '<span class="pill info">1 · جهّز الطلب</span><span class="pill">2 · العلامة المائية</span>' +
          '<span class="pill">3 · مطابقة صورة المندوب</span><span class="pill">4 · تم التسليم</span></div></div>' +
        '<div class="only-wide">' + scrapOrdersTable(D.scrapOrders) + '</div>' +
        '<div class="only-narrow stack">' + D.scrapOrders.map(function (o, i) {
          return '<div class="card">' +
            '<div class="between"><div><div class="b sm">' + esc(o.part) + '</div>' +
            '<div class="xs muted" style="margin-top:2px;">' + esc(o.customer) + ' · ' + esc(o.id) + '</div></div>' +
            '<span class="price-tag">' + money(o.total) + ' <small>ر.س</small></span></div>' +
            '<div style="height:12px"></div>' + stepper(o.stage) +
            '<div class="card" style="margin-top:12px;background:#F8FAFF;border-color:#DCE7FB;">' +
              '<div class="between"><span class="sm b">مطابقة صورة المندوب</span>' +
              '<span class="pill ' + (o.stage >= 3 ? 'ok' : 'warn') + '">' + esc(o.match) + '</span></div>' +
              '<div class="xs muted" style="margin-top:6px;line-height:1.8;">المندوب بيصوّر القطعة عند الاستلام، والتطبيق يطابق الصورة قبل التسليم.</div></div>' +
            '<div style="height:12px"></div>' +
            (o.stage < 4
              ? '<button class="btn sm" onclick="KAFU.scrapAdvance(' + i + ')">' + (o.stage === 1 ? 'ابدأ التجهيز' : (o.stage === 2 ? 'أضف العلامة المائية' : 'تسليم بعد المطابقة')) + '</button>'
              : '<button class="btn sm ghost" onclick="KAFU.toast(\'تم التسليم\')">تم التسليم ✓</button>') +
            '</div>';
        }).join('') + '</div>' + '<div style="height:8px"></div></div>', { activeNav: 'scrap/orders' });
    }
  };
  K.scrapAdvance = function (i) {
    var o = D.scrapOrders[i];
    if (o.stage < 4) {
      o.stage += 1;
      if (o.stage === 3) o.match = 'مطابقة ٩٦٪';
      K.render();
      K.toast(o.stage === 2 ? 'تمت إضافة العلامة المائية' : (o.stage === 3 ? 'بانتظار مطابقة صورة المندوب' : 'تم التسليم'));
    }
  };

  /* ================= تفاصيل طلب تشليح ================= */
  K.routes['scrap/order'] = {
    title: 'تفاصيل طلب التشليح',
    html: function () {
      var o = D.scrapOrders[0];
      return K.shell('scrap/order', 'تفاصيل الطلب', o.id + ' · ' + o.customer,
        '<div class="px stack order-detail" style="margin-top:12px;">' +
        '<div class="card"><div class="between"><span class="b sm">حالة الطلب</span><span class="pill info">' + esc(S_STAGES[o.stage - 1]) + '</span></div>' +
          '<div style="height:14px"></div>' + stepper(o.stage) + '</div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">القطعة</div>' +
          '<div class="row" style="align-items:flex-start;"><img src="assets/images/products/part_alternator.jpg" style="width:56px;height:56px;border-radius:14px;object-fit:cover;" alt="">' +
          '<div style="flex:1;"><div class="b sm">' + esc(o.part) + '</div>' +
          '<div class="xs" style="color:#B45309;margin-top:3px;">' + ic('lock', 12) + ' رقم القطعة الأصلي مخفي — شاشة كفو</div></div>' +
          '<span class="price-tag">' + money(o.total) + '</span></div></div>' +
        '<div class="card"><div class="between"><span class="b sm">العلامة المائية على الصورة</span><span class="pill ok">مضافة</span></div>' +
          '<div style="height:10px"></div><div style="position:relative;border-radius:14px;overflow:hidden;">' +
          '<img src="assets/images/products/part_alternator.jpg" style="width:100%;height:150px;object-fit:cover;display:block;" alt="">' +
          '<div style="position:absolute;inset:0;display:grid;place-items:center;"><span style="transform:rotate(-22deg);border:2px dashed rgba(255,255,255,.85);color:#fff;font-weight:900;font-size:.9rem;padding:6px 14px;border-radius:8px;background:rgba(15,23,42,.25);">كفو | فحص أمني معتمد</span></div></div></div>' +
        '<div class="card"><div class="b sm" style="margin-bottom:8px;">مطابقة صورة المندوب</div>' +
          '<div class="two"><div style="border:1.5px solid #B7E7C6;border-radius:12px;padding:8px;text-align:center;"><div class="xs muted">صورتك</div><div class="sm b" style="color:#15803D;">✓ مطابقة</div></div>' +
          '<div style="border:1.5px solid #B7E7C6;border-radius:12px;padding:8px;text-align:center;"><div class="xs muted">صورة المندوب</div><div class="sm b" style="color:#15803D;">✓ مطابقة</div></div></div>' +
          '<div class="kv" style="margin-top:8px;"><span class="k">نسبة التطابق</span><span class="v">96٪</span></div></div>' +
        '<div class="card" style="background:#FFF8F0;border-color:#FAD9AE;"><div class="b sm">التصنيف</div>' +
          '<div class="xs" style="margin-top:6px;line-height:1.9;color:#7C2D12;font-weight:700;">محدَّد بالذكاء الاصطناعي بعد التصوير، ومش بيظهر لتاجر التشليح — بيظهر للعميل عند قراءة AI.</div></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'scrap/orders' });
    }
  };

  /* ================= محفظة التشليح ================= */
  K.routes['scrap/wallet'] = {
    title: 'محفظة التشليح',
    html: function () {
      var rows = [['بيع KAFU-849210', '+ 504'], ['بيع KAFU-849176', '+ 787'], ['سحب إلى الحساب', '− 1,000'], ['بيع KAFU-848902', '+ 320']];
      return K.shell('scrap/wallet', 'المحفظة', 'الرصيد والسحب',
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card" style="background:linear-gradient(135deg,#1C1917,#3F2D1E);border:none;color:#fff;">' +
          '<div class="xs" style="opacity:.75;">الرصيد المتاح للسحب</div>' +
          '<div style="font-size:1.8rem;font-weight:900;margin-top:4px;">3,260 <span style="font-size:.85rem;">ر.س</span></div>' +
          '<div class="between" style="margin-top:14px;font-size:.72rem;opacity:.9;font-weight:700;"><span>قيد التحصيل: 504 ر.س</span><span>مبيعات الشهر: 8,120 ر.س</span></div></div>' +
        '<button class="btn" onclick="KAFU.withdrawSheet()">سحب الرصيد</button>' +
        '<div class="card"><div class="b sm" style="margin-bottom:6px;">الحركات</div>' +
          rows.map(function (r) { return '<div class="between" style="padding:9px 0;border-bottom:1px dashed #EEF0F6;"><span class="sm">' + esc(r[0]) + '</span><span class="b sm ltr">' + esc(r[1]) + '</span></div>'; }).join('') +
          '<div class="xs muted" style="margin-top:10px;line-height:1.8;">محفظة التشليح بتعرض الرصيد والسحب فقط.</div></div>' +
        '<div style="height:8px"></div></div>', { activeNav: 'scrap/wallet' });
    }
  };

  /* ================= حساب التشليح ================= */
  K.routes['scrap/account'] = {
    title: 'حساب التشليح',
    html: function () {
      return K.shell('scrap/account', 'حساب التشليح', D.store.scrap,
        '<div class="px stack" style="margin-top:12px;">' +
        '<div class="card"><div class="row"><div style="width:46px;height:46px;border-radius:14px;background:#FFF3E4;color:#B45309;display:grid;place-items:center;">' + ic('user', 22) + '</div>' +
          '<div style="flex:1;"><div class="b sm">' + esc(D.store.scrap) + '</div><div class="xs muted">تاجر تشليح · معتمد</div></div><span class="pill ok">نشط</span></div></div>' +
        '<div class="card">' +
          '<a class="between" href="#/scrap/wallet" style="padding:12px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">المحفظة</div><div class="xs muted">الرصيد والسحب</div></div><span class="muted">' + ic('back', 16) + '</span></a>' +
          '<a class="between" href="#/scrap/parts" style="padding:12px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">مخزون التشليح</div><div class="xs muted">قطع بدون رقم أصلي</div></div><span class="muted">' + ic('back', 16) + '</span></a>' +
          '<a class="between" href="#/scrap/orders" style="padding:12px 0;border-bottom:1px dashed #EEF0F6;"><div><div class="sm b">الطلبات</div><div class="xs muted">مراحل التسليم والمطابقة</div></div><span class="muted">' + ic('back', 16) + '</span></a>' +
          '<a class="between" href="#/new/map" style="padding:12px 0;"><div><div class="sm b">الموقع والتوصيل</div><div class="xs muted">الخريطة وملاحظات الموقع</div></div><span class="muted">' + ic('back', 16) + '</span></a></div>' +
        '<a class="btn ghost" href="#/" style="text-decoration:none;">الرجوع لاختيار نوع التاجر</a><div style="height:8px"></div></div>',
        { activeNav: 'scrap/account' });
    }
  };

  /* ================= حالات الذكاء الاصطناعي ================= */
  K.routes['ai'] = {
    title: 'حالات الذكاء الاصطناعي',
    html: function () {
      var block = function (tag, cls, title, body, foot) {
        return '<div class="card"><div class="row"><span class="pill ' + cls + '">' + ic('spark', 13) + ' ' + tag + '</span></div>' +
          '<div class="b sm" style="margin-top:8px;">' + title + '</div>' +
          '<div class="xs muted" style="margin-top:6px;line-height:1.9;">' + body + '</div>' + (foot || '') + '</div>';
      };
      return K.sideNav('new', 'ai') + '<div class="app" style="padding-top:0;">' +
        '<header class="topbar"><a class="icon-btn" href="#/">' + ic('back', 17) + '</a>' +
        '<div class="who"><h1>حالات الذكاء الاصطناعي</h1><p>كحالات واجهة — مش موديل حقيقي</p></div>' +
        '<span class="role-chip">عرض</span></header>' +
        '<div class="screen"><div class="px stack" style="margin-top:12px;">' +
        block('فحص الصلاحية', 'ok', 'قطعة سليمة — مسموح البيع', 'الـAI يفحص صورة القطعة وقت الرفع ويسمح بالبيع لو سليمة.',
          '<div class="kv" style="margin-top:8px;"><span class="k">الحالة</span><span class="v" style="color:#15803D;">✓ سليمة</span></div>') +
        block('فحص الصلاحية', 'bad', 'قطعة عطلانة — البرنامج يرفض البيع', 'لما الـAI يكتشف إن القطعة المباعة عطلانة بمجرد التصوير، البرنامج يرفض بيعها ومتضافش للمخزون.',
          '<div class="kv" style="margin-top:8px;"><span class="k">السبب</span><span class="v">تشقق + تآكل</span></div>') +
        block('توجيه', 'ai', 'العميل طلب مستعمل → تحويل لتاجر التشليح', 'لو طلب العميل باسم القطعة وصورها وقال إنه عايزها مستعملة، يتحول الطلب لتاجر التشليح بالاسم والصورة — بدون رقم القطعة، لأن الرقم للجديد.',
          '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap;"><span class="pill">اسم القطعة</span><span class="pill">صورة</span><span class="pill bad">بدون رقم قطعة</span></div>') +
        block('تصنيف التشليح', 'warn', 'مستعمل أصلي / مستعمل تجاري', 'التصنيف بيتحدد بعد التصوير، ومش بيظهر لتاجر التشليح — بيظهر للعميل عند قراءة AI.',
          '<div class="row" style="gap:6px;margin-top:8px;"><span class="pill" style="filter:blur(3px);">مستعمل أصلي</span><span class="pill" style="filter:blur(3px);">مستعمل تجاري</span></div>') +
        '<div class="card glass"><div class="b sm">ملاحظة للتسليم</div>' +
        '<div class="xs muted" style="margin-top:6px;line-height:1.9;">كل الحالات دي واجهة فقط: مفيش موديل شغال، مفيش داتابيز. الهدف إن العميل يشوف شكل الحالة ورسالتها.</div></div>' +
        '<div style="height:20px"></div></div></div></div>';
    }
  };
})();

  /* ---- ربط شاشات التاجر بصفحات المشروع ---- */
  KAFU.PAGES = {"new/dash": "merchant-dashboard.html", "new/scan": "merchant-scan.html", "new/bulk": "merchant-bulk-upload.html", "new/parts": "merchant-parts.html", "new/pricing": "merchant-pricing.html", "new/competitor": "merchant-competitor-prices.html", "new/orders": "merchant-order-stages.html", "new/order": "merchant-order-detail.html", "new/sales": "merchant-sales.html", "new/wallet": "merchant-wallet-balance.html", "new/promos": "merchant-promotions.html", "new/reports": "merchant-reports.html", "new/map": "merchant-map.html", "new/account": "merchant-account.html", "ai": "merchant-ai-states.html", "scrap/dash": "merchant-scrap-dashboard.html", "scrap/scan": "merchant-scrap-scan.html", "scrap/parts": "merchant-scrap-parts.html", "scrap/orders": "merchant-scrap-orders.html", "scrap/order": "merchant-scrap-order.html", "scrap/wallet": "merchant-scrap-wallet.html", "scrap/account": "merchant-scrap-account.html"};

  KAFU.landing = function () {
    var card = function (href, title, desc, badge, cls) {
      return '<a href="' + href + '" class="card" style="display:flex;gap:12px;align-items:center;text-decoration:none;">' +
        '<div style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:' +
        (cls === 'scrap' ? '#FFF3E4;color:#B45309' : '#EBF2FF;color:#0A6CFF') + ';">' + KAFU.ic(cls === 'scrap' ? 'box' : 'cam', 24) + '</div>' +
        '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;gap:6px;align-items:center;"><span class="b" style="font-size:0.95rem;">' + title + '</span>' +
          '<span class="role-chip ' + (cls === 'scrap' ? 'scrap' : '') + '">' + badge + '</span></div>' +
          '<div class="sm muted" style="margin-top:3px;line-height:1.6;">' + desc + '</div>' +
        '</div><span class="muted">' + KAFU.ic('back', 18) + '</span></a>';
    };
    return '<div class="app" style="padding-top:26px;">' +
      '<div class="px" style="text-align:center;">' +
        '<div style="width:74px;height:74px;border-radius:22px;background:#fff;margin:0 auto 12px;display:grid;place-items:center;box-shadow:var(--shadow);">' +
          '<img src="assets/images/kafu-brand-logo.png" style="width:48px;height:48px;object-fit:contain;" alt="كفو"></div>' +
        '<h1 style="font-size:1.5rem;font-weight:900;">كفو <span style="color:#0A6CFF;">·</span> واجهة التاجر</h1>' +
        '<p class="sm muted" style="margin-top:6px;line-height:1.8;">منصة قطع الغيار الذكية — نسخة الفرونت إند التجريبية<br>اختر نوع التاجر للدخول على شاشاته</p>' +
      '</div>' +
      '<div class="px stack" style="margin-top:20px;">' +
        card('merchant-dashboard.html', 'تاجر قطع الغيار الجديدة', 'تصوير رقم القطعة، رفع القطع، التسعير والمنافس، المحفظة والطلبات.', 'جديد', 'new') +
        card('merchant-scrap-dashboard.html', 'تاجر التشليح', 'بدون رقم قطعة أصلي، تصنيف AI بعد الصورة، علامة مائية ومطابقة صورة المندوب.', 'تشليح', 'scrap') +
        '<a href="merchant-ai-states.html" class="card" style="display:flex;gap:12px;align-items:center;text-decoration:none;">' +
          '<div style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(135deg,#EFEAFF,#E7F2FF);color:#5B3FD6;">' + KAFU.ic('spark', 24) + '</div>' +
          '<div style="flex:1;"><span class="b" style="font-size:0.95rem;">حالات الذكاء الاصطناعي</span>' +
          '<div class="sm muted" style="margin-top:3px;">فحص الصلاحية، تحويل المستعمل للتشليح، ورفض القطعة التالفة — كحالات واجهة</div></div>' +
          '<span class="muted">' + KAFU.ic('back', 18) + '</span></a>' +
      '</div>' +
      '<p class="xs muted px" style="margin-top:22px;line-height:1.9;text-align:center;">فرونت إند فقط (HTML/CSS/JS) — لا داتابيز ولا باك إند.<br>الأرقام والقطع في هذه النسخة تجريبية للعرض على العميل.</p>' +
      '</div>';
  };

  KAFU.rewriteLinks = function () {
    var links = document.querySelectorAll('#root a[href^="#/"]');
    for (var i = 0; i < links.length; i++) {
      var r = links[i].getAttribute('href').slice(2);
      links[i].setAttribute('href', KAFU.PAGES[r] || 'merchant-console.html');
    }
  };

  KAFU.go = function (route) { location.href = KAFU.PAGES[route] || 'merchant-console.html'; };

  KAFU.mount = function (route) {
    var root = document.getElementById('root');
    if (route === 'home' || !KAFU.routes[route]) { root.innerHTML = KAFU.landing(); KAFU.rewriteLinks(); return; }
    root.innerHTML = KAFU.routes[route].html();
    if (KAFU.routes[route].mount) KAFU.routes[route].mount();
    KAFU.rewriteLinks();
    window.scrollTo(0, 0);
  };
