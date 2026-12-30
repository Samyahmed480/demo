/**
 * كفو (Kafu) - شاشة الحساب، نتاج البيع، عداد نطاق السوق، المحفظة، الترويج، والشكاوى وبلاغ الإدارة
 * - تحفظ التوافق الكامل مع محفظة كابتن التوصيل (courier-wallet.html)
 * - تدعم للتاجر والمندوب:
 *   1. نتاج البيع (النسبة، كم باع، مبيعات اليوم) + عداد نطاق السوق (Gauge)
 *   2. شاشة الحساب (السلع المباعة، عدد العمليات، العمولة 5%، ونسب الخصم التي قدمها)
 *   3. محفظة التاجر (وضوح نسبة تطبيق كفو 5%، السحب البنكي، والشكاوى بدون إرجاع)
 *   4. ترويج للسلعة
 *   5. رفع بلاغ للإدارة والمساعدة
 */

const KafuMerchantWallet = {
  STORAGE_KEY: 'kafu_merchant_wallet_data_v2',
  activeTab: 'sales', // 'sales' | 'wallet' | 'promo' | 'disputes' | 'reports'

  getRoleContext() {
    const rawRole =
      window.__kafu_force_role ||
      (window.KafuStore && KafuStore.getRole ? KafuStore.getRole() : localStorage.getItem('kafu_user_role')) ||
      'merchant_new';

    if (rawRole === 'courier') {
      return {
        roleId: 'courier',
        isCourier: true,
        isRep: false,
        walletTitle: 'محفظة أرباح التوصيل والمشاوير',
        availLabel: 'أرباح المشاوير المتاحة للسحب',
        pendingLabel: 'مشاوير قيد التوصيل',
        monthlyLabel: 'أرباح التوصيل هذا الشهر',
        ibanDefault: 'SA49 8000 0123 4567 8901 2345',
        beneficiaryDefault: 'كابتن عبدالله الشمري'
      };
    }

    const info = window.KafuMerchantPortal ? KafuMerchantPortal.getRoleInfo() : { roleId: rawRole, isRep: rawRole.includes('rep'), isScrap: rawRole.includes('scrap') };
    return {
      roleId: info.roleId,
      isCourier: false,
      isRep: info.isRep,
      isScrap: info.isScrap,
      walletTitle: 'محفظة الحساب والأرباح',
      availLabel: 'الرصيد المتاح للسحب الفوري',
      pendingLabel: 'بانتظار إتمام التسليم',
      monthlyLabel: 'مبيعات الشهر',
      ibanDefault: 'SA03 8000 0000 6080 1012 3456',
      beneficiaryDefault: info.storeName || 'مؤسسة متجر كفو لقطع الغيار'
    };
  },

  getStorageKey() {
    const ctx = this.getRoleContext();
    if (ctx.isCourier) return 'kafu_merchant_wallet_data_courier';
    return this.STORAGE_KEY + '_' + (ctx.isScrap ? 'scrap' : 'new');
  },

  getDefaultData() {
    const ctx = this.getRoleContext();
    if (ctx.isCourier) {
      return {
        availableBalance: 210.00,
        pendingBalance: 95.00,
        monthlySales: 4850.00,
        totalWithdrawn: 3420.00,
        bankAccount: {
          bankName: 'مصرف الراجحي (SARIE سريع)',
          iban: ctx.ibanDefault,
          beneficiaryName: ctx.beneficiaryDefault
        },
        disputes: [],
        transactions: [
          { id: 'TXN-CR-9941', type: 'sale', title: 'أجر توصيل مشوار شحنة #SH-992', desc: 'الصناعية القديمة إلى حي اليرموك', date: 'اليوم، 10:46 ص', amount: 45.00, netProfit: 45.00, fee: 0, discountPct: 0, statusLabel: 'مودعة بالمحفظة', statusColor: '#15803D', statusBg: '#DCFCE7', refNumber: 'DELIV-SH-992' },
          { id: 'TXN-CR-9930', type: 'sale', title: 'أجر توصيل مشوار شحنة #SH-988', desc: 'تشاليح الحائر إلى حي السلي', date: 'اليوم، 09:32 ص', amount: 60.00, netProfit: 60.00, fee: 0, discountPct: 0, statusLabel: 'مودعة بالمحفظة', statusColor: '#15803D', statusBg: '#DCFCE7', refNumber: 'DELIV-SH-988' }
        ]
      };
    }

    return {
      availableBalance: 4280.00,
      pendingBalance: 1050.00,
      todaySales: 1490.00,
      todayCount: 4,
      monthlySales: 24650.00,
      totalWithdrawn: 18520.00,
      bankAccount: {
        bankName: 'مصرف الراجحي (SARIE سريع)',
        iban: ctx.ibanDefault,
        beneficiaryName: ctx.beneficiaryDefault
      },
      disputes: [
        {
          id: 'DISP-7812',
          orderId: 'ORD-8918',
          title: 'تدقيق احتساب عمولة كفو الثابتة 5%',
          date: 'اليوم، 11:30 ص',
          category: 'عمولة كفو 5%',
          amount: '22.25 ر.س',
          statusLabel: 'قيد المراجعة المالية',
          statusColor: '#B45309',
          statusBg: '#FEF3C7',
          details: 'طلب مراجعة كشف احتساب نسبة الـ 5% على الطلبية الأخيرة.',
          response: 'جاري المراجعة المحاسبية من فريق كفو المالي وسيتم الرد خلال 4 ساعات.'
        }
      ],
      transactions: [
        { id: 'TXN-9841', type: 'sale', itemName: 'فحمات فرامل أمامية سيراميك', opsCount: 2, discountPct: 10, title: 'مبيعات طلب #ORD-8921', desc: 'فحمات فرامل أمامية سيراميك', date: 'اليوم، 10:46 ص', amount: 350.00, fee: 17.50, netProfit: 332.50, statusLabel: 'مكتملة ومودعة', statusColor: '#15803D', statusBg: '#DCFCE7', refNumber: 'KAFU-PAY-98412' },
        { id: 'TXN-9830', type: 'sale', itemName: 'طقم مكبس محرك كامل ستاندر', opsCount: 1, discountPct: 7, title: 'مبيعات طلب #ORD-8918', desc: 'طقم مكبس محرك كامل ستاندر', date: 'اليوم، 09:32 ص', amount: 445.00, fee: 22.25, netProfit: 422.75, statusLabel: 'مكتملة ومودعة', statusColor: '#15803D', statusBg: '#DCFCE7', refNumber: 'KAFU-PAY-98301' },
        { id: 'TXN-9812', type: 'sale', itemName: 'مساعدات هيدروليك أمامية طقم', opsCount: 1, discountPct: 8, title: 'مبيعات طلب #ORD-8915', desc: 'مساعدات هيدروليك أمامية طقم', date: 'اليوم، 08:14 ص', amount: 695.00, fee: 34.75, netProfit: 660.25, statusLabel: 'معلقة لحين التسليم', statusColor: '#B45309', statusBg: '#FEF3C7', refNumber: 'KAFU-ESCROW-8915' },
        { id: 'TXN-9750', type: 'payout', title: 'حوالة سحب بنكي لحساب الراجحي', desc: 'تحويل سريع SARIE إلى ..3456', date: 'أمس، 02:15 م', amount: -5000.00, fee: 0, discountPct: 0, statusLabel: 'حوالة منفذة ✓', statusColor: '#0369A1', statusBg: '#E0F2FE', refNumber: 'SARIE-REF-772910' }
      ]
    };
  },

  getData() {
    const key = this.getStorageKey();
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const d = this.getDefaultData();
        this.saveData(d);
        return d;
      }
      return JSON.parse(raw);
    } catch (e) {
      return this.getDefaultData();
    }
  },

  saveData(data) {
    localStorage.setItem(this.getStorageKey(), JSON.stringify(data));
  },

  renderPage() {
    const container = document.getElementById('walletMainContainer');
    if (!container) return;
    if (window.location.hash === '#reports') {
      this.activeTab = 'reports';
    }
    container.innerHTML = this.renderModalContent(this.activeTab);
  },

  setTab(tab) {
    this.activeTab = tab;
    this.renderPage();
    this.refreshModal();
  },

  refreshModal() {
    const body = document.getElementById('actionModalBody');
    if (body) body.innerHTML = this.renderModalContent(this.activeTab);
  },

  // حساب مؤشر نطاق السوق (Market Range Gauge) من أسعار قائمة عروضنا
  computeMarketMetrics() {
    const items = window.KafuMerchantPortal ? KafuMerchantPortal.getCatalog() : [];
    const totalItems = items.length || 1;
    const competitiveCount = items.filter(i => i.competitivePrice && i.competitivePrice < i.price).length;
    const avgDiscount = Math.round(items.reduce((acc, i) => acc + (i.discountPct || 0), 0) / totalItems);
    const totalSoldQty = items.reduce((acc, i) => acc + (i.soldCount || 0), 0);
    const score = Math.min(98, Math.max(35, Math.round(45 + (competitiveCount / totalItems) * 50)));

    let label = 'تنافسي قوي (أولوية ظهور عالية)';
    let color = '#16A34A';
    if (score < 60) {
      label = 'متوسط (ضع أسعاراً منافسة لرفع الظهور)';
      color = '#D97706';
    }
    return { score, label, color, avgDiscount, totalSoldQty, competitiveCount, totalItems };
  },

  renderModalContent(activeTab = 'sales') {
    const ctx = this.getRoleContext();
    if (ctx.isCourier) {
      return this.renderCourierWalletHtml(activeTab);
    }

    this.activeTab = activeTab;
    const data = this.getData();
    const metrics = this.computeMarketMetrics();
    const items = KafuMerchantPortal.getCatalog();
    const reports = KafuMerchantPortal.getAdminReports();
    const salesTxns = (data.transactions || []).filter(t => t.type === 'sale');
    const totalOps = salesTxns.reduce((acc, t) => acc + (t.opsCount || 1), 0);
    const totalComm = salesTxns.reduce((acc, t) => acc + (t.fee || 0), 0);

    // زاوية إبرة عداد نطاق السوق (-90 إلى +90)
    const needleDeg = -90 + (metrics.score / 100) * 180;

    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <!-- تبويبات شاشة الحساب الشاملة -->
        <div class="merchant-filter-scroll">
          <button type="button" class="m-chip ${activeTab==='sales'?'active':''}" onclick="KafuMerchantWallet.setTab('sales')">📈 نتاج البيع والعداد</button>
          <button type="button" class="m-chip ${activeTab==='wallet'?'active':''}" onclick="KafuMerchantWallet.setTab('wallet')">💰 المحفظة والعمولة</button>
          <button type="button" class="m-chip ${activeTab==='promo'?'active':''}" onclick="KafuMerchantWallet.setTab('promo')">🚀 ترويج للسلعة</button>
          <button type="button" class="m-chip ${activeTab==='disputes'?'active':''}" onclick="KafuMerchantWallet.setTab('disputes')">⚖️ الشكاوى (${(data.disputes||[]).length})</button>
          <button type="button" class="m-chip ${activeTab==='reports'?'active':''}" onclick="KafuMerchantWallet.setTab('reports')">🛡️ بلاغ للإدارة</button>
        </div>

        ${activeTab === 'sales' ? `
          <!-- 1. نتاج البيع اليومي والنسبة وكم باع -->
          <div class="merchant-kpi-grid" style="margin-bottom:0;">
            <div class="merchant-kpi-card">
              <div class="merchant-kpi-val font-num" style="color:#16A34A;">${metrics.score}%</div>
              <div class="merchant-kpi-lbl">نسبة البيع والأداء</div>
            </div>
            <div class="merchant-kpi-card">
              <div class="merchant-kpi-val font-num">${metrics.totalSoldQty} قطعة</div>
              <div class="merchant-kpi-lbl">كم باع (الإجمالي)</div>
            </div>
            <div class="merchant-kpi-card">
              <div class="merchant-kpi-val font-num" style="color:#0A6CFF;">${data.todaySales.toLocaleString('en-US')} ر.س</div>
              <div class="merchant-kpi-lbl">كم كان اليوم (${data.todayCount} طلب)</div>
            </div>
          </div>

          <!-- 2. عداد نطاق السوق وشاشة الحساب متجاوبة للشاشات المتوسطة والكبيرة -->
          <div class="wallet-desktop-grid">
          <div class="market-gauge-card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong style="font-size:0.9rem; color:var(--text);">🧭 عداد نطاق السوق ومؤشر التنافسية</strong>
              <span style="font-size:0.72rem; font-weight:800; color:${metrics.color}; background:#F8FAFC; padding:2px 8px; border-radius:999px;">${metrics.score}/100</span>
            </div>

            <svg viewBox="0 0 220 125" style="width:210px; max-width:100%; margin:4px auto; display:block;">
              <defs>
                <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#EF4444"/>
                  <stop offset="50%" stop-color="#F59E0B"/>
                  <stop offset="100%" stop-color="#22C55E"/>
                </linearGradient>
              </defs>
              <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="#E2E8F0" stroke-width="18" stroke-linecap="round"/>
              <path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="url(#gaugeGrad)" stroke-width="18" stroke-linecap="round" stroke-dasharray="283" stroke-dashoffset="${283 - (283 * metrics.score) / 100}"/>
              <g transform="translate(110,110) rotate(${needleDeg})">
                <polygon points="-4,0 4,0 0,-74" fill="#0F172A"/>
                <circle cx="0" cy="0" r="8" fill="#0A6CFF" stroke="#FFFFFF" stroke-width="2"/>
              </g>
              <text x="20" y="123" font-size="10" fill="#EF4444" font-weight="700">مرتفع</text>
              <text x="100" y="14" font-size="10" fill="#D97706" font-weight="700">متوسط</text>
              <text x="178" y="123" font-size="10" fill="#16A34A" font-weight="700">منافس</text>
            </svg>

            <div style="font-size:0.82rem; font-weight:800; color:${metrics.color};">${metrics.label}</div>
            <div style="font-size:0.73rem; color:#64748B; margin-top:2px;">
              لديك ${metrics.competitiveCount} من ${metrics.totalItems} قطعة بسعر منافس · متوسط الخصم المقدم: <strong class="font-num">${metrics.avgDiscount}%</strong>
            </div>
          </div>

          <!-- 3. شاشة الحساب المفصلة: السلعة المباعة، عدد العمليات، العمولة، ونسب الخصم -->
          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:9px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:0.9rem;">📒 شاشة الحساب والسلع المباعة</strong>
              <span style="font-size:0.72rem; color:#0A6CFF; font-weight:800;">${totalOps} عمليات بيع · عمولة ${totalComm.toFixed(2)} ر.س</span>
            </div>

            ${salesTxns.map(t => `
              <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:14px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div style="min-width:0; flex:1;">
                  <strong style="font-size:0.82rem; color:#0F172A; display:block;">${t.itemName || t.desc}</strong>
                  <div style="font-size:0.72rem; color:#64748B; margin-top:2px;">
                    عمليات البيع: <strong>${t.opsCount || 1}</strong> · خصم مقدم: <strong style="color:#16A34A;">${t.discountPct || 0}%</strong> · عمولة كفو (5%): <strong style="color:#DC2626;">${t.fee.toFixed(2)} ر.س</strong>
                  </div>
                </div>
                <div style="text-align:left; flex-shrink:0;">
                  <strong class="font-num" style="font-size:0.9rem; color:#15803D; display:block;">+${t.netProfit.toFixed(2)} ر.س</strong>
                  <span style="font-size:0.66rem; color:${t.statusColor}; background:${t.statusBg}; padding:1px 6px; border-radius:5px;">${t.statusLabel}</span>
                </div>
              </div>
            `).join('')}
          </div>
          </div>
        ` : ''}

        ${activeTab === 'wallet' ? `
          <!-- كارت وضوح نسبة عمولة تطبيق كفو 5% -->
          <div style="background:#F0FDF4; border:1.5px solid #86EFAC; border-radius:16px; padding:12px 14px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div>
              <strong style="font-size:0.86rem; color:#166534; display:block;">⚖️ نسبة تطبيق كفو: 5% ثابتة وواضحة</strong>
              <span style="font-size:0.73rem; color:#15803D;">تذهب 95% من قيمة كل عملية بيع مباشرة لصافي أرباح التاجر بدون رسوم خفية.</span>
            </div>
            <strong style="font-size:1.05rem; color:#15803D; background:#DCFCE7; padding:6px 10px; border-radius:10px; flex-shrink:0;">95% لك</strong>
          </div>

          <!-- كارت الرصيد البنكي -->
          <div class="hero-card" style="min-height:auto; padding:16px; border-radius:22px; margin-bottom:0;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <span style="font-size:0.75rem; opacity:0.88;">الرصيد المتاح للسحب الفوري</span>
                <div style="font-size:1.85rem; font-weight:900;" class="font-num">${data.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span style="font-size:0.9rem;">ر.س</span></div>
              </div>
              <span style="background:rgba(255,255,255,0.22); padding:3px 9px; border-radius:999px; font-size:0.7rem; font-weight:800;">سريع SARIE ✓</span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.2); font-size:0.76rem;">
              <div>معلق لحين التسليم: <strong class="font-num">${data.pendingBalance.toFixed(2)} ر.س</strong></div>
              <div style="text-align:left;">مبيعات الشهر: <strong class="font-num">${data.monthlySales.toLocaleString('en-US')} ر.س</strong></div>
            </div>
          </div>

          <button type="button" class="btn-primary" style="height:46px; background:#0F766E;" onclick="KafuMerchantWallet.openPayoutModal()">
            طلب سحب الرصيد للحساب البنكي (${data.availableBalance.toFixed(2)} ر.س) 💸
          </button>

          <div class="glass" style="padding:12px 14px; font-size:0.78rem;">
            <strong style="display:block; margin-bottom:3px;">🏛️ ${data.bankAccount.bankName}</strong>
            <span class="ltr" style="font-family:monospace; color:#0A6CFF; font-weight:800;">${data.bankAccount.iban}</span>
          </div>

          <div class="glass" style="padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.86rem;">سجل الحركات المالية</strong>
            ${(data.transactions || []).map(t => `
              <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:12px; padding:9px 11px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <strong style="font-size:0.8rem; display:block;">${t.title}</strong>
                  <span style="font-size:0.71rem; color:#64748B;">${t.desc} · ${t.date}</span>
                </div>
                <strong class="ltr font-num" style="font-size:0.86rem; color:${t.amount >= 0 ? '#15803D' : '#0369A1'};">${t.amount >= 0 ? '+' : ''}${t.amount} ر.س</strong>
              </div>
            `).join('')}
          </div>
          </div>
        ` : ''}

        ${activeTab === 'promo' ? `
          <!-- ترويج السلع -->
          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
            <div>
              <strong style="font-size:0.92rem; display:block;">🚀 ترويج للسلعة وزيادة سرعة البيع</strong>
              <span style="font-size:0.75rem; color:var(--text-secondary);">اختر القطع التي تريد إظهارها في مقدمة نتائج العملاء والورش مع شارة "عرض مميز".</span>
            </div>

            ${items.map(item => `
              <div style="background:#FFF; border:1.5px solid ${item.isPromoted ? '#F59E0B' : '#E2E8F0'}; border-radius:14px; padding:10px 12px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div style="min-width:0; flex:1;">
                  <strong style="font-size:0.82rem; display:block;">${item.name}</strong>
                  <span style="font-size:0.72rem; color:#64748B;">السعر: ${item.competitivePrice || item.price} ر.س · مشاهدات متوقعة: ${item.isPromoted ? '+320%' : 'عادي'}</span>
                </div>
                <button type="button" onclick="KafuMerchantWallet.toggleItemPromotion('${item.id}')" style="padding:6px 12px; border-radius:999px; font-size:0.74rem; font-weight:800; background:${item.isPromoted ? '#FEF3C7' : '#0A6CFF'}; color:${item.isPromoted ? '#B45309' : '#FFF'};">
                  ${item.isPromoted ? 'مروّج الآن ✓' : 'ترقية للترويج 🚀'}
                </button>
              </div>
            `).join('')}
          </div>
          </div>
        ` : ''}

        ${activeTab === 'disputes' ? `
          <!-- الشكاوى (بدون إرجاع) -->
          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:0.9rem;">⚖️ الشكاوى والمراجعات المالية</strong>
              <button type="button" onclick="KafuMerchantWallet.openNewDisputeModal()" style="padding:6px 11px; border-radius:10px; background:#DC2626; color:#FFF; font-size:0.74rem; font-weight:800;">+ رفع شكوى</button>
            </div>
            ${(data.disputes || []).map(d => `
              <div style="background:#FFF; border:1px solid #FCA5A5; border-radius:14px; padding:11px; font-size:0.78rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                  <strong>${d.title} (#${d.id})</strong>
                  <span style="color:${d.statusColor}; background:${d.statusBg}; padding:2px 7px; border-radius:6px; font-size:0.7rem; font-weight:800;">${d.statusLabel}</span>
                </div>
                <p style="color:#475569; margin-bottom:6px;">${d.details}</p>
                <div style="background:#F8FAFC; border-radius:8px; padding:7px; font-size:0.73rem; color:#1E293B;">
                  <strong>رد الإدارة:</strong> ${d.response}
                </div>
              </div>
            `).join('')}
          </div>
          </div>
        ` : ''}

        ${activeTab === 'reports' ? `
          <!-- رفع بلاغ للإدارة والمساعدة -->
          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
            <strong style="font-size:0.92rem;">🛡️ رفع بلاغ للإدارة والمساعدة</strong>
            <select id="adminReportType" class="form-input-clean">
              <option value="مساعدة فنية">طلب مساعدة فنية في رفع القطع أو الكتالوج</option>
              <option value="بلاغ تشغيل">رفع بلاغ للإدارة عن طلب أو مندوب</option>
              <option value="دعم حساب">استفسار مالي أو حساب بنكي</option>
            </select>
            <input type="text" id="adminReportSubject" placeholder="عنوان البلاغ أو طلب المساعدة..." class="form-input-clean">
            <textarea id="adminReportDetails" rows="3" placeholder="اكتب تفاصيل ما تحتاجه وسيتواصل معك فريق كفو فوراً..." class="form-input-clean" style="height:auto; padding:10px 12px;"></textarea>
            <button type="button" class="btn-primary" style="height:44px;" onclick="KafuMerchantWallet.submitAdminReport()">إرسال البلاغ للإدارة والمساعدة ✓</button>
          </div>

          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.86rem;">سجل البلاغات والردود (${reports.length})</strong>
            ${reports.map(r => `
              <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:12px; padding:10px; font-size:0.76rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
                  <strong>${r.subject} (#${r.id})</strong>
                  <span style="color:#0A6CFF; font-weight:800;">${r.status}</span>
                </div>
                <div style="color:#64748B;">${r.type} · ${r.date}</div>
                <div style="margin-top:4px; color:#15803D;">💬 ${r.reply}</div>
              </div>
            `).join('')}
          </div>
          </div>
        ` : ''}
      </div>
    `;
  },

  renderCourierWalletHtml(activeTab) {
    const data = this.getData();
    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div style="background:linear-gradient(135deg,#0A2540 0%,#0F3B66 100%); border-radius:20px; padding:18px; color:#FFF;">
          <span style="font-size:0.78rem; color:#94A3B8;">${this.getRoleContext().availLabel}</span>
          <div style="font-size:2rem; font-weight:900; color:#38BDF8;" class="font-num">${data.availableBalance.toFixed(2)} ر.س</div>
          <div style="font-size:0.76rem; margin-top:6px; opacity:0.88;">معلق: ${data.pendingBalance.toFixed(2)} ر.س · أرباح الشهر: ${data.monthlySales.toLocaleString('en-US')} ر.س</div>
        </div>
        <button type="button" class="btn-primary" style="height:44px; background:#0F766E;" onclick="KafuMerchantWallet.openPayoutModal()">طلب تحويل أرباح المشاوير للبنك</button>
        ${(data.transactions || []).map(t => `
          <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:14px; padding:12px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong style="font-size:0.86rem; display:block;">${t.title}</strong>
              <span style="font-size:0.74rem; color:#64748B;">${t.desc} · ${t.date}</span>
            </div>
            <strong class="font-num" style="color:${t.amount>=0?'#15803D':'#0369A1'};">${t.amount>=0?'+':''}${t.amount} ر.س</strong>
          </div>
        `).join('')}
      </div>
    `;
  },

  toggleItemPromotion(id) {
    const items = KafuMerchantPortal.getCatalog();
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.isPromoted = !item.isPromoted;
    KafuMerchantPortal.saveCatalog(items);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(item.isPromoted ? `🚀 تم تفعيل الترويج لـ "${item.name}"` : 'تم إيقاف الترويج');
  },

  submitAdminReport() {
    const type = document.getElementById('adminReportType')?.value || 'مساعدة';
    const subject = document.getElementById('adminReportSubject')?.value.trim();
    const details = document.getElementById('adminReportDetails')?.value.trim();
    if (!subject) {
      if (window.KafuApp) KafuApp.showToast('يرجى كتابة عنوان البلاغ أو الطلب');
      return;
    }
    KafuMerchantPortal.addAdminReport(type, subject, details);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast('✓ تم رفع البلاغ للإدارة وسيتم التواصل معك قريباً');
  },

  openPayoutModal() {
    const data = this.getData();
    if (data.availableBalance <= 0) {
      if (window.KafuApp) KafuApp.showToast('لا يوجد رصيد متاح للسحب');
      return;
    }
    const modal = `
      <div class="solid-modal-backdrop" id="payoutSubModal" onclick="if(event.target.id==='payoutSubModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem;">💸 طلب سحب الرصيد للبنك (سريع)</strong>
            <button type="button" onclick="document.getElementById('payoutSubModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>
          <input type="number" id="payoutAmtInput" value="${data.availableBalance}" max="${data.availableBalance}" class="form-input-clean font-num" style="font-weight:900; color:#0F766E;">
          <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:10px; font-size:0.78rem;">
            إلى: <strong>${data.bankAccount.bankName}</strong><br>
            <span class="ltr" style="font-family:monospace; color:#0A6CFF;">${data.bankAccount.iban}</span>
          </div>
          <button type="button" class="btn-primary" style="height:44px; background:#0F766E;" onclick="
            const amt = parseFloat(document.getElementById('payoutAmtInput').value);
            const d = KafuMerchantWallet.getData();
            if (amt > 0 && amt <= d.availableBalance) {
              d.availableBalance -= amt;
              d.totalWithdrawn += amt;
              d.transactions.unshift({ id:'TXN-'+Date.now(), type:'payout', title:'حوالة سحب بنكي لحساب الراجحي', desc:'تحويل فوري SARIE', date:'الآن', amount:-amt, fee:0, discountPct:0, statusLabel:'حوالة منفذة ✓', statusColor:'#0369A1', statusBg:'#E0F2FE', refNumber:'SARIE-'+Math.floor(100000+Math.random()*899999) });
              KafuMerchantWallet.saveData(d);
              document.getElementById('payoutSubModal').remove();
              KafuMerchantWallet.renderPage();
              KafuMerchantWallet.refreshModal();
              if(window.KafuApp) KafuApp.showToast('✓ تم التحويل البنكي الفوري بنجاح!');
            }
          ">تأكيد السحب الفوري ✓</button>
        </div>
      </div>
    `;
    document.getElementById('payoutSubModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  openNewDisputeModal() {
    const modal = `
      <div class="solid-modal-backdrop" id="disputeModalContainer" onclick="if(event.target.id==='disputeModalContainer') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem; color:#991B1B;">⚠️ تقديم شكوى مالية أو تشغيلية</strong>
            <button type="button" onclick="document.getElementById('disputeModalContainer').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>
          <select id="disputeCategory" class="form-input-clean">
            <option value="عمولة كفو 5%">تدقيق احتساب نسبة كفو (5%)</option>
            <option value="تأخر الحوالة البنكية">تأخر الحوالة البنكية</option>
            <option value="تسوية شحن مع المندوب">تسوية تسليم مع مندوب التوصيل</option>
          </select>
          <input type="number" id="disputeAmount" placeholder="المبلغ محل التدقيق (ر.س)" class="form-input-clean font-num">
          <textarea id="disputeDetails" rows="3" placeholder="تفاصيل الشكوى..." class="form-input-clean" style="height:auto; padding:10px 12px;"></textarea>
          <button type="button" class="btn-primary" style="height:44px; background:#DC2626;" onclick="KafuMerchantWallet.submitDispute()">إرسال الشكوى ✓</button>
        </div>
      </div>
    `;
    document.getElementById('disputeModalContainer')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  submitDispute() {
    const cat = document.getElementById('disputeCategory')?.value || 'شكوى مالية';
    const amt = parseFloat(document.getElementById('disputeAmount')?.value) || 0;
    const details = document.getElementById('disputeDetails')?.value.trim();
    if (!details) return;
    const data = this.getData();
    data.disputes = data.disputes || [];
    data.disputes.unshift({
      id: 'DSP-' + Math.floor(1000 + Math.random() * 8999),
      orderId: 'ORD-8921',
      title: cat,
      date: 'الآن',
      amount: amt.toFixed(2) + ' ر.س',
      statusLabel: 'قيد المراجعة المالية',
      statusColor: '#B45309',
      statusBg: '#FEF3C7',
      details,
      response: 'تم استلام الشكوى وجاري التدقيق المالي.'
    });
    this.saveData(data);
    document.getElementById('disputeModalContainer')?.remove();
    this.activeTab = 'disputes';
    this.renderPage();
    this.refreshModal();
    if (window.KafuApp) KafuApp.showToast('✓ تم رفع الشكوى بنجاح');
  }
};

window.KafuMerchantWallet = KafuMerchantWallet;
