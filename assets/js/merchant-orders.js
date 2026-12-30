/**
 * كفو (Kafu) - شاشة الاستقبال والطلبات للتاجر ومندوب المبيعات (جديد / تشليح)
 * - فلتر البيع التلقائي والبيع اليدوي + التسعير التلقائي / اليدوي
 * - الاطلاع على رقم الهيكل الكامل وفتح الكتالوج
 * - مراحل التجهيز المتوازية: جهز الطلب -> العلامة المائية -> الطلب جاهز للتسليم -> تسليم الطلب
 * - عدم وجود الإرجاع، وعدم وجود تعدد البائعين
 * - للتشليح: إخفاء رقم OEM، التصوير بدون كرتون، رفض القطع العطلانة بالـ AI، والمطابقة المزدوجة بالعلامة المائية
 */

const KafuMerchantOrders = {
  activeFilter: 'all', // 'all' | 'auto' | 'manual' | 'preparing' | 'waiting_courier' | 'delivered'
  searchQuery: '',

  getOrders() {
    return KafuMerchantPortal.getOrders();
  },

  saveOrders(orders) {
    KafuMerchantPortal.saveOrders(orders);
    KafuMerchantPortal.refreshBadges();
  },

  getCounts() {
    const orders = this.getOrders();
    return {
      all: orders.length,
      auto: orders.filter(o => o.sellType === 'auto').length,
      manual: orders.filter(o => o.sellType === 'manual').length,
      preparing: orders.filter(o => o.prepStage === 1 || o.prepStage === 2).length,
      waiting_courier: orders.filter(o => o.prepStage === 3 || o.prepStage === 4).length,
      delivered: orders.filter(o => o.prepStage === 5).length,
      // للتوافق مع استدعاءات قديمة
      incoming: orders.filter(o => o.prepStage === 1).length,
      confirmed: orders.filter(o => o.prepStage === 3).length
    };
  },

  renderPage() {
    const container = document.getElementById('ordersMainContainer');
    if (!container) return;
    container.innerHTML = this.renderOrdersModalHtml(this.activeFilter, this.searchQuery);
  },

  renderOrdersModalHtml(filter = 'all', search = '') {
    if (filter === 'incoming') filter = 'preparing';
    if (filter === 'confirmed') filter = 'waiting_courier';
    this.activeFilter = filter;
    this.searchQuery = search;

    const info = KafuMerchantPortal.getRoleInfo();
    const settings = KafuMerchantPortal.getSettings();
    const counts = this.getCounts();
    let orders = this.getOrders();

    // تصفية حسب الفلتر (تلقائي / يدوي / مراحل)
    if (filter === 'auto') {
      orders = orders.filter(o => o.sellType === 'auto');
    } else if (filter === 'manual') {
      orders = orders.filter(o => o.sellType === 'manual');
    } else if (filter === 'preparing') {
      orders = orders.filter(o => o.prepStage === 1 || o.prepStage === 2);
    } else if (filter === 'waiting_courier') {
      orders = orders.filter(o => o.prepStage === 3 || o.prepStage === 4);
    } else if (filter === 'delivered') {
      orders = orders.filter(o => o.prepStage === 5);
    }

    // بحث حي
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter(o =>
        o.id.toLowerCase().includes(q) ||
        o.part.name.toLowerCase().includes(q) ||
        o.car.make.toLowerCase().includes(q) ||
        o.car.model.toLowerCase().includes(q) ||
        (o.car.vin && o.car.vin.toLowerCase().includes(q)) ||
        (!info.hideOem && o.part.oem && o.part.oem.toLowerCase().includes(q)) ||
        (o.itemLocationNote && o.itemLocationNote.toLowerCase().includes(q))
      );
    }

    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <!-- بطاقات KPI العلوية -->
        <div class="merchant-kpi-grid" style="margin-bottom:2px;">
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num">${counts.preparing}</div>
            <div class="merchant-kpi-lbl">تحتاج تجهيز الآن</div>
          </div>
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num" style="color:#0284C7;">${counts.waiting_courier}</div>
            <div class="merchant-kpi-lbl">بانتظار المندوب</div>
          </div>
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num" style="color:#16A34A;">${counts.delivered}</div>
            <div class="merchant-kpi-lbl">تم تسليمها</div>
          </div>
        </div>

        <!-- كارت وضع البيع والتسعير + الموقع -->
        <div class="glass" style="padding:12px 14px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div style="font-size:0.78rem;">
            <strong style="color:var(--text); display:block;">وضع الاستقبال النشط (${info.isRep ? 'مندوب مبيعات - بائع واحد' : 'بائع واحد معتمد'})</strong>
            <span style="color:var(--text-secondary);">
              البيع: <strong>${settings.sellMode === 'auto' ? 'تلقائي ⚡' : 'يدوي ✋'}</strong> · التسعير: <strong>${settings.pricingMode === 'auto' ? 'تلقائي 🤖' : 'يدوي ✏️'}</strong>
            </span>
          </div>
          <button type="button" onclick="KafuMerchantPortal.openPricingSellModeModal()" style="padding:6px 11px; border-radius:999px; background:var(--primary-light); color:var(--primary); font-size:0.74rem; font-weight:800; white-space:nowrap;">
            تبديل النمط ⚙️
          </button>
        </div>

        <!-- شريط البحث بالهيكل والاسم والملاحظة -->
        <div class="search-pill glass" style="height:46px; padding:0 12px;">
          <span class="search-icon-right">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.35-4.35"/></svg>
          </span>
          <input
            type="text"
            class="search-input"
            value="${this.searchQuery}"
            oninput="KafuMerchantOrders.handleSearch(this.value)"
            placeholder="${info.hideOem ? 'ابحث برقم الطلب، الهيكل VIN، السيارة أو الصف...' : 'ابحث بالطلب، رقم الهيكل VIN، رقم القطعة أو الرف...'}"
            style="font-size:0.84rem;"
          >
          ${this.searchQuery ? `<button type="button" onclick="KafuMerchantOrders.handleSearch('')" style="color:#64748B; font-size:0.9rem;">✕</button>` : ''}
        </div>

        <!-- فلتر البيع التلقائي والبيع اليدوي والمراحل -->
        <div class="merchant-filter-scroll">
          ${this.renderChip('all', 'الكل', counts.all)}
          ${this.renderChip('auto', '⚡ بيع تلقائي', counts.auto)}
          ${this.renderChip('manual', '✋ بيع يدوي', counts.manual)}
          ${this.renderChip('preparing', '🛠️ قيد التجهيز', counts.preparing)}
          ${this.renderChip('waiting_courier', '🚚 بانتظار المندوب', counts.waiting_courier)}
          ${this.renderChip('delivered', '✓ تم التسليم', counts.delivered)}
        </div>

        <!-- قائمة الطلبات -->
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${orders.length ? orders.map(o => this.renderOrderCard(o, info)).join('') : `
            <div class="glass" style="padding:28px 16px; text-align:center; color:var(--text-secondary);">
              <div style="font-size:1.8rem; margin-bottom:6px;">📥</div>
              <strong style="display:block; color:var(--text); margin-bottom:4px;">لا توجد طلبات في هذا الفلتر</strong>
              <span style="font-size:0.78rem;">جرّب التبديل بين البيع التلقائي واليدوي أو عرض الكل.</span>
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderChip(key, label, count) {
    const active = this.activeFilter === key;
    return `
      <button type="button" class="m-chip ${active ? 'active' : ''}" onclick="KafuMerchantOrders.setFilter('${key}')">
        <span>${label}</span>
        <span class="m-chip-count font-num">${count}</span>
      </button>
    `;
  },

  renderOrderCard(o, info) {
    const stageLabels = [
      { n: 1, title: 'جهز الطلب' },
      { n: 2, title: 'العلامة المائية' },
      { n: 3, title: 'جاهز للتسليم' },
      { n: 4, title: 'تسليم الطلب' }
    ];

    const stagePillMap = {
      1: { text: 'المرحلة 1: بانتظار التجهيز', bg: '#EFF6FF', color: '#0A6CFF' },
      2: { text: 'المرحلة 2: توثيق العلامة المائية', bg: '#FEF3C7', color: '#B45309' },
      3: { text: 'المرحلة 3: جاهز وبانتظار المندوب', bg: '#E0F2FE', color: '#0369A1' },
      4: { text: 'المرحلة 4: تسليم والمطابقة', bg: '#F0FDF4', color: '#15803D' },
      5: { text: 'مكتمل وتم التسليم ✓', bg: '#DCFCE7', color: '#15803D' }
    };
    const pill = stagePillMap[o.prepStage] || stagePillMap[1];

    return `
      <article class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px; background:rgba(255,255,255,0.88);">
        <!-- رأس الطلب -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong style="font-size:0.95rem; color:var(--text);">طلب #${o.id}</strong>
              <span style="font-size:0.68rem; padding:2px 7px; border-radius:999px; font-weight:800; background:${o.sellType==='auto'?'#DCFCE7':'#F1F5F9'}; color:${o.sellType==='auto'?'#15803D':'#475569'};">
                ${o.sellType === 'auto' ? '⚡ بيع تلقائي' : '✋ بيع يدوي'}
              </span>
            </div>
            <div style="font-size:0.73rem; color:var(--text-muted); margin-top:2px;">${o.date} · ${o.customer.pickupType === 'branch_pickup' ? '🏬 استلام العميل من الفرع' : '🚚 توصيل عبر مندوب كفو'}</div>
          </div>

          <span style="background:${pill.bg}; color:${pill.color}; font-size:0.7rem; font-weight:800; padding:4px 9px; border-radius:999px; white-space:nowrap;">
            ${pill.text}
          </span>
        </div>

        <!-- تنبيه السعر الخاص بالتاجر وموقع القطعة وملاحظته -->
        <div style="background:linear-gradient(135deg,#EFF6FF 0%,#F0FDF4 100%); border:1px solid #BFDBFE; border-radius:14px; padding:9px 11px; font-size:0.76rem; color:#0F172A; line-height:1.5;">
          <div style="font-weight:800; color:#0A6CFF;">
            💰 هذا الطلب جاك أنت بسعرك أنت: <span class="font-num">${o.acceptedAtYourPrice} ر.س</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:2px;">
            <span>📍 القطعة موجودة في: <strong>${o.itemLocationNote}</strong></span>
            <button type="button" onclick="KafuMerchantOrders.editOrderNote('${o.id}')" style="color:#0A6CFF; font-size:0.72rem; font-weight:800; text-decoration:underline; flex-shrink:0;">تعديل الملاحظة</button>
          </div>
        </div>

        <!-- بيانات السيارة ورقم الهيكل الكامل + فتح الكتالوج -->
        <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:14px; padding:10px 11px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <strong style="font-size:0.86rem; color:#0F172A; display:block;">${o.part.name}</strong>
              <span style="font-size:0.75rem; color:#475569;">المركبة: <strong>${o.car.make} ${o.car.model} ${o.car.year}</strong> · الكمية: <strong>${o.part.quantity}</strong></span>
            </div>
            <button type="button" onclick="KafuMerchantPortal.openCatalogModal('${o.car.vin}','${o.car.make} ${o.car.model} ${o.car.year}','${o.part.name}')" style="padding:6px 10px; border-radius:10px; background:#0A6CFF; color:#FFF; font-size:0.73rem; font-weight:800; white-space:nowrap; flex-shrink:0;">
              📖 فتح الكتالوج
            </button>
          </div>

          <!-- رقم الهيكل (VIN) لو وجد -->
          <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.74rem; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:9px; padding:5px 9px;">
            <span style="color:#64748B;">رقم الهيكل (VIN):</span>
            <strong class="ltr" style="font-family:monospace; color:#0F172A; font-size:0.76rem;">${o.car.vin || 'غير مرفق'}</strong>
          </div>

          <!-- إظهار رقم القطعة والبدائل للجديد فقط، وحجبها تماماً عن التشليح -->
          ${info.hideOem ? `
            <div style="font-size:0.73rem; color:#92400E; background:#FEF3C7; border-radius:8px; padding:5px 9px; font-weight:700;">
              🔒 تشليح: رقم القطعة الأصلي مُدار لدى كفو فقط — المطابقة بالاسم والسيارة والتصوير
            </div>
          ` : `
            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; font-size:0.73rem;">
              <span class="stock-oem-pill">رقم القطعة: ${o.part.oem}</span>
              <span style="color:#64748B;">موقع الكتالوج: ${o.part.catalogSection}</span>
            </div>
          `}
        </div>

        <!-- شريط المراحل الأربع للتجهيز -->
        <div class="order-stages-bar">
          ${stageLabels.map(st => {
            const isDone = o.prepStage > st.n;
            const isCurrent = o.prepStage === st.n;
            return `
              <div class="order-stage-step ${isDone ? 'done' : (isCurrent ? 'current' : '')}">
                <div class="order-stage-dot">${isDone ? '✓' : st.n}</div>
                <span>${st.title}</span>
              </div>
            `;
          }).join('')}
        </div>

        <!-- تنبيه التوازي عندما يكون الطلب جاهزاً بانتظار المندوب -->
        ${o.prepStage === 3 ? `
          <div style="background:#E0F2FE; border:1px solid #7DD3FC; border-radius:12px; padding:8px 10px; font-size:0.74rem; color:#0369A1;">
            <strong>🚚 الطلب جاهز وبانتظار المندوب (${o.courier ? o.courier.name : 'كابتن كفو'} · كود #${o.courier ? o.courier.pickupOtp : '4920'})</strong>
            <div>يمكنك الانتقال بحرية لتجهيز طلب آخر بينما يحضر المندوب للاستلام.</div>
          </div>
        ` : ''}

        <!-- إجراءات المرحلة الحالية (بدون إرجاع وبدون تعدد بائعين) -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding-top:4px; flex-wrap:wrap;">
          <div>
            <span style="font-size:0.7rem; color:#64748B;">الصافي بعد عمولة كفو (5%):</span>
            <strong style="font-size:0.95rem; color:#15803D; display:block;" class="font-num">${o.part.netMerchant} ر.س</strong>
          </div>

          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${this.renderStageActionButtons(o, info)}
          </div>
        </div>
      </article>
    `;
  },

  renderStageActionButtons(o, info) {
    if (o.prepStage === 1) {
      return `
        <button type="button" onclick="KafuMerchantOrders.advanceStage('${o.id}', 2)" style="padding:8px 14px; border-radius:12px; background:var(--gradient-btn); color:#FFF; font-size:0.8rem; font-weight:800; box-shadow:0 4px 12px rgba(10,108,255,0.26);">
          ١. جهز الطلب ←
        </button>
      `;
    }

    if (o.prepStage === 2) {
      if (info.isScrap) {
        return `
          <button type="button" onclick="KafuMerchantOrders.openTashlihCameraStageModal('${o.id}')" style="padding:8px 14px; border-radius:12px; background:#D97706; color:#FFF; font-size:0.8rem; font-weight:800;">
            ٢. تصوير بدون كرتون + العلامة المائية 📷
          </button>
        `;
      }
      return `
        <button type="button" onclick="KafuMerchantOrders.advanceStage('${o.id}', 3)" style="padding:8px 14px; border-radius:12px; background:#0284C7; color:#FFF; font-size:0.8rem; font-weight:800;">
          ٢. تثبيت العلامة المائية والجاهزية ←
        </button>
      `;
    }

    if (o.prepStage === 3) {
      return `
        <button type="button" onclick="KafuMerchantOrders.openHandoverStageModal('${o.id}')" style="padding:8px 14px; border-radius:12px; background:#16A34A; color:#FFF; font-size:0.8rem; font-weight:800;">
          ${info.isScrap ? '٤. مطابقة تصوير المندوب وتسليم الطلب ✓' : '٤. تسليم الطلب برمز OTP ✓'}
        </button>
      `;
    }

    if (o.prepStage === 4) {
      return `
        <button type="button" onclick="KafuMerchantOrders.advanceStage('${o.id}', 5)" style="padding:8px 14px; border-radius:12px; background:#15803D; color:#FFF; font-size:0.8rem; font-weight:800;">
          تأكيد إتمام التسليم ✓
        </button>
      `;
    }

    return `
      <span style="font-size:0.78rem; font-weight:800; color:#15803D; background:#DCFCE7; padding:6px 12px; border-radius:10px;">
        ✓ تم التسليم وإيداع الرصيد
      </span>
    `;
  },

  setFilter(key) {
    this.activeFilter = key;
    this.renderPage();
    this.refreshModalIfAny();
  },

  handleSearch(val) {
    this.searchQuery = val;
    this.renderPage();
    this.refreshModalIfAny();
  },

  refreshModalIfAny() {
    const body = document.getElementById('actionModalBody');
    if (body) {
      body.innerHTML = this.renderOrdersModalHtml(this.activeFilter, this.searchQuery);
    }
  },

  advanceStage(orderId, nextStage) {
    const orders = this.getOrders();
    const o = orders.find(x => x.id === orderId);
    if (!o) return;

    o.prepStage = nextStage;
    if (nextStage === 3 && !o.courier) {
      o.courier = {
        name: 'كابتن فهد الدوسري',
        phone: '0539871234',
        vehicle: 'تويوتا هايلوكس 2023 - أ ب د 4821',
        eta: 'خلال 12 دقيقة',
        pickupOtp: String(Math.floor(1000 + Math.random() * 8999))
      };
    }

    this.saveOrders(orders);
    this.renderPage();
    this.refreshModalIfAny();

    const msgs = {
      2: `بدأ تجهيز الطلب #${orderId} — الخطوة التالية: العلامة المائية`,
      3: `تم تجهيز #${orderId} وختمه بالعلامة المائية — الطلب الآن بانتظار المندوب ويمكنك تجهيز طلب آخر!`,
      5: `تم تسليم الطلب #${orderId} بنجاح وإيداع ${o.part.netMerchant} ر.س بمحفظتك ✓`
    };
    if (window.KafuApp) KafuApp.showToast(msgs[nextStage] || 'تم تحديث مرحلة الطلب ✓');
  },

  // تعديل ملاحظة الموقع/الصف/اللوحة داخل الطلب
  editOrderNote(orderId) {
    const orders = this.getOrders();
    const o = orders.find(x => x.id === orderId);
    if (!o) return;

    const modal = `
      <div class="solid-modal-backdrop" id="orderNoteModal" onclick="if(event.target.id==='orderNoteModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem;">تعديل ملاحظة موقع القطعة (#${orderId})</strong>
            <button type="button" onclick="document.getElementById('orderNoteModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>
          <p style="font-size:0.78rem; color:#64748B;">اكتب رقم اللوحة أو الصف أو الرف لتسهيل تجهيز القطعة وتسليمها.</p>
          <input type="text" id="editOrderNoteInput" class="form-input-clean" value="${o.itemLocationNote || ''}">
          <button type="button" class="btn-primary" style="height:44px;" onclick="
            const val = document.getElementById('editOrderNoteInput').value.trim();
            const list = KafuMerchantOrders.getOrders();
            const target = list.find(x => x.id === '${orderId}');
            if (target && val) { target.itemLocationNote = val; KafuMerchantOrders.saveOrders(list); }
            document.getElementById('orderNoteModal').remove();
            KafuMerchantOrders.renderPage();
            if(window.KafuApp) KafuApp.showToast('تم حفظ الملاحظة ✓');
          ">حفظ الملاحظة ✓</button>
        </div>
      </div>
    `;
    document.getElementById('orderNoteModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  // مرحلة التصوير والعلامة المائية وفحص الصلاحية بالـ AI لتاجر التشليح (بدون كرتون)
  openTashlihCameraStageModal(orderId) {
    const orders = this.getOrders();
    const o = orders.find(x => x.id === orderId);
    if (!o) return;

    const modal = `
      <div class="solid-modal-backdrop" id="tashlihStageModal" onclick="if(event.target.id==='tashlihStageModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:10px;">
            <div>
              <strong style="font-size:1rem;">📷 تصوير القطعة بدون كرتون + العلامة المائية</strong>
              <div style="font-size:0.74rem; color:#64748B;">إلزامي للتشليح لمنع الاحتيال وفحص صلاحية القطعة بالـ AI</div>
            </div>
            <button type="button" onclick="document.getElementById('tashlihStageModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          <div style="background:#FFFBEB; border:1px solid #FDE68A; border-radius:12px; padding:10px; font-size:0.76rem; color:#92400E;">
            لا يرفع التطبيق الطلب للتسليم إلا بعد تصوير القطعة الحقيقية (أو فيديو) بدون كرتون وتثبيت العلامة المائية، ويفحص الـ AI صلاحيتها فوراً.
          </div>

          <div onclick="document.getElementById('tashlihOrderPhotoInput').click()" style="border:2px dashed #F59E0B; border-radius:16px; padding:18px; text-align:center; background:#F8FAFC; cursor:pointer;">
            <input type="file" id="tashlihOrderPhotoInput" accept="image/*,video/*" capture="environment" style="display:none;" onchange="KafuMerchantOrders.handleOrderPhotoCapture(event, '${orderId}')">
            <div style="font-size:1.8rem;">📸</div>
            <strong style="font-size:0.86rem; display:block;">التقط صورة حقيقية أو فيديو للقطعة (بدون كرتون)</strong>
            <span style="font-size:0.73rem; color:#64748B;">أو استخدم أزرار المحاكاة بالأسفل</span>
          </div>

          <div id="tashlihCapturedPreview" style="display:${o.merchantPhotoUrl ? 'block' : 'none'};">
            <div class="tashlih-watermark-box" style="height:140px;">
              <img id="tashlihCapturedImg" src="${o.merchantPhotoUrl || 'assets/images/products/suspension_shock.jpg'}" style="width:100%; height:100%; object-fit:cover;">
              <div class="tashlih-watermark-stamp">
                <div class="tashlih-watermark-pill">كفو تشليح معتمد · ${o.watermarkCode}</div>
                <span style="font-size:0.68rem; margin-top:4px;">${o.part.name}</span>
              </div>
            </div>
          </div>

          <div id="tashlihAiInspectResult" style="display:none; border-radius:12px; padding:10px; font-size:0.78rem;"></div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button type="button" onclick="KafuMerchantOrders.runTashlihAiInspection('${orderId}', true)" style="padding:9px; border-radius:12px; background:#DCFCE7; color:#15803D; font-size:0.78rem; font-weight:800;">
              ✓ فحص AI: قطعة سليمة
            </button>
            <button type="button" onclick="KafuMerchantOrders.runTashlihAiInspection('${orderId}', false)" style="padding:9px; border-radius:12px; background:#FEE2E2; color:#B91C1C; font-size:0.78rem; font-weight:800;">
              ⚠️ اختبار AI: قطعة عطلانة
            </button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('tashlihStageModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  handleOrderPhotoCapture(event, orderId) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.getElementById('tashlihCapturedImg');
      const box = document.getElementById('tashlihCapturedPreview');
      if (img) img.src = e.target.result;
      if (box) box.style.display = 'block';
      this.runTashlihAiInspection(orderId, true, e.target.result);
    };
    reader.readAsDataURL(file);
  },

  runTashlihAiInspection(orderId, isSound, customSrc = null) {
    const resultBox = document.getElementById('tashlihAiInspectResult');
    const preview = document.getElementById('tashlihCapturedPreview');
    const img = document.getElementById('tashlihCapturedImg');

    if (preview) preview.style.display = 'block';
    if (img && customSrc) img.src = customSrc;

    if (!isSound) {
      if (resultBox) {
        resultBox.style.display = 'block';
        resultBox.style.background = '#FEF2F2';
        resultBox.style.border = '1.5px solid #FCA5A5';
        resultBox.style.color = '#991B1B';
        resultBox.innerHTML = `
          <strong>🚫 تم رفض البيع تلقائياً بواسطة كفو AI!</strong>
          <div style="margin-top:3px;">اكتشف الذكاء الاصطناعي كسراً أو تلفاً في القطعة المصورة. يمنع النظام بيع أو تسليم القطعة العطلانة لحماية المشتري.</div>
        `;
      }
      if (window.KafuApp) KafuApp.showToast('🚫 رفض كفو AI بيع القطعة لوجود عطل ظاهر!');
      return;
    }

    const orders = this.getOrders();
    const o = orders.find(x => x.id === orderId);
    if (o) {
      o.merchantPhotoUrl = customSrc || 'assets/images/products/suspension_shock.jpg';
      o.aiPartValidity = 'sound';
      o.prepStage = 3;
      if (!o.courier) {
        o.courier = {
          name: 'كابتن فهد الدوسري',
          phone: '0539871234',
          vehicle: 'تويوتا هايلوكس 2023 - أ ب د 4821',
          eta: 'خلال 10 دقائق',
          pickupOtp: String(Math.floor(1000 + Math.random() * 8999))
        };
      }
      this.saveOrders(orders);
    }

    document.getElementById('tashlihStageModal')?.remove();
    this.renderPage();
    this.refreshModalIfAny();
    if (window.KafuApp) KafuApp.showToast('✓ قطعة سليمة! تم ختم العلامة المائية ونقل الطلب لبانتظار المندوب');
  },

  // مرحلة التسليم والمطابقة المزدوجة مع مندوب التوصيل
  openHandoverStageModal(orderId) {
    const info = KafuMerchantPortal.getRoleInfo();
    const orders = this.getOrders();
    const o = orders.find(x => x.id === orderId);
    if (!o) return;

    const modal = `
      <div class="solid-modal-backdrop" id="handoverModal" onclick="if(event.target.id==='handoverModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:10px;">
            <strong style="font-size:1rem;">${info.isScrap ? '🛡️ مطابقة تصوير المندوب وتسليم الطلب' : '📦 تسليم الطلب للمندوب'} (#${orderId})</strong>
            <button type="button" onclick="document.getElementById('handoverModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          ${info.isScrap ? `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div class="tashlih-watermark-box" style="height:115px;">
                <img src="${o.merchantPhotoUrl || 'assets/images/products/headlight_led.jpg'}" style="width:100%; height:100%; object-fit:cover;">
                <div class="tashlih-watermark-stamp"><span class="tashlih-watermark-pill" style="font-size:0.6rem;">صورة التشليح (${o.watermarkCode})</span></div>
              </div>
              <div style="border-radius:14px; overflow:hidden; border:1.5px solid #22C55E; position:relative; height:115px;">
                <img src="${o.courierMatchPhotoUrl || o.merchantPhotoUrl || 'assets/images/products/headlight_led.jpg'}" style="width:100%; height:100%; object-fit:cover;">
                <span style="position:absolute; bottom:4px; right:4px; background:#16A34A; color:#FFF; font-size:0.64rem; font-weight:800; padding:2px 6px; border-radius:6px;">📸 تصوير المندوب</span>
              </div>
            </div>
            <div style="background:#F0FDF4; border:1px solid #86EFAC; border-radius:12px; padding:9px 11px; font-size:0.78rem; color:#15803D; font-weight:700;">
              ✓ طابق تطبيق كفو صورة التشليح مع تصوير مندوب التوصيل بنسبة 99.4%
            </div>
          ` : ''}

          <div style="background:#EFF6FF; border:1px dashed #0A6CFF; border-radius:14px; padding:12px; text-align:center;">
            <div style="font-size:0.74rem; color:#475569;">كود تحقق التسليم (OTP) للمندوب أو العميل</div>
            <strong class="ltr" style="font-size:1.5rem; font-family:monospace; color:#0A6CFF; letter-spacing:3px;">#${o.courier ? o.courier.pickupOtp : '4920'}</strong>
          </div>

          <button type="button" class="btn-primary" style="height:46px;" onclick="
            document.getElementById('handoverModal').remove();
            KafuMerchantOrders.advanceStage('${orderId}', 5);
          ">تأكيد تسليم الطلب وإيداع ${o.part.netMerchant} ر.س ✓</button>
        </div>
      </div>
    `;
    document.getElementById('handoverModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  }
};

window.KafuMerchantOrders = KafuMerchantOrders;
