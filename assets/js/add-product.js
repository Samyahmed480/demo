/**
 * كفو (Kafu) - صفحة رفع القطع، الماسح السريع بالجوال، مطابقة كتالوج المصنع، ورفع كتالوج XL مع التعديل والحذف
 * - للجديد والمندوب: ماسح رقم القطعة بالجوال، أصناف كثيرة بالتصوير، السعر والسعر المنافس مع الملاحظة الرمادية، رفع XL وتعديل الأسماء والحذف
 * - للتشليح ومندوب التشليح: تصوير القطعة أو فيديو بدون كرتون، علامة مائية، رفض القطعة العطلانة بالـ AI، إخفاء OEM وتصنيف العميل
 */

const KafuAddProduct = {
  activeTab: 'scanner', // 'scanner' | 'manual' | 'xl'
  batchMode: false,
  batchQueue: [],
  xlRows: [
    { id: 'xl-1', name: 'طقم فحمات فرامل أمامية سيراميك', oem: '04465-33480', crossOems: '04465-02220, 04465-06100', carMake: 'تويوتا', carModel: 'كامري 2021-2025', catalogLocation: 'الفرامل · الأمامي (43-01)', price: 195, competitivePrice: 175, quantity: 20 },
    { id: 'xl-2', name: 'فلتر هواء محرك أصلي وكالة', oem: '17801-25020', crossOems: '17801-F0020', carMake: 'تويوتا', carModel: 'كامري 2018-2025', catalogLocation: 'سحب الهواء · المحرك (17-03)', price: 95, competitivePrice: 82, quantity: 35 },
    { id: 'xl-3', name: 'بواجي ليزر إيريديوم طقم 4 حبات', oem: '90919-01275', crossOems: '90919-01253', carMake: 'تويوتا', carModel: 'كامري / كورولا 2020-2025', catalogLocation: 'الإشعال · المحرك (19-01)', price: 165, competitivePrice: 148, quantity: 18 },
    { id: 'xl-4', name: 'كمبروسر مكيف كامل بالكلتش', oem: '88310-06440', crossOems: '88310-33350', carMake: 'تويوتا', carModel: 'كامري 2018-2023', catalogLocation: 'التكييف · المحرك (88-01)', price: 1450, competitivePrice: 1320, quantity: 4 }
  ],
  scannedDraft: {
    captured: false,
    isDamaged: false,
    hasVideo: false,
    image: 'assets/images/products/part_brake_pads.jpg',
    name: 'فحمات فرامل أمامية سيراميك',
    oem: '04465-33480',
    crossOems: '04465-02220, 04465-06100',
    carMake: 'تويوتا',
    carModel: 'كامري',
    years: '2021 – 2025',
    catalogLocation: 'نظام الفرامل · المحور الأمامي (لوحة 43-01)',
    price: 195,
    competitivePrice: 175,
    quantity: 12,
    pricingMode: 'auto',
    merchantNote: ''
  },

  initDraftDefaults() {
    const info = KafuMerchantPortal.getRoleInfo();
    const settings = KafuMerchantPortal.getSettings();
    if (!this.scannedDraft.merchantNote) {
      this.scannedDraft.merchantNote = settings.defaultNote;
    }
    if (info.isScrap && this.scannedDraft.name === 'فحمات فرامل أمامية سيراميك') {
      this.scannedDraft.name = 'مساعد أمامي هيدروليك نظيف';
      this.scannedDraft.image = 'assets/images/products/suspension_shock.jpg';
      this.scannedDraft.carMake = 'تويوتا';
      this.scannedDraft.carModel = 'كامري';
      this.scannedDraft.years = '2021 – 2024';
      this.scannedDraft.catalogLocation = 'نظام التعليق الأمامي · يمين/يسار';
      this.scannedDraft.price = 380;
      this.scannedDraft.competitivePrice = 340;
      this.scannedDraft.quantity = 3;
    }
  },

  renderPage() {
    this.initDraftDefaults();
    const container = document.getElementById('uploadMainContainer');
    if (!container) return;
    container.innerHTML = this.renderModalContent();
  },

  renderModalContent() {
    const info = KafuMerchantPortal.getRoleInfo();
    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <!-- تبويبات صفحة الرفع الثلاثة -->
        <div class="tab-pills-bar" style="grid-template-columns: ${info.allowXlBulk ? '1fr 1fr 1fr' : '1fr 1fr'};">
          <button type="button" class="tab-pill-btn ${this.activeTab === 'scanner' ? 'active' : ''}" onclick="KafuAddProduct.setTab('scanner')">
            <span>📷 ${info.isScrap ? 'تصوير بدون كرتون' : 'ماسح الرقم السريع'}</span>
          </button>
          <button type="button" class="tab-pill-btn ${this.activeTab === 'manual' ? 'active' : ''}" onclick="KafuAddProduct.setTab('manual')">
            <span>📖 كتالوج ويدوي AI</span>
          </button>
          ${info.allowXlBulk ? `
            <button type="button" class="tab-pill-btn ${this.activeTab === 'xl' ? 'active' : ''}" onclick="KafuAddProduct.setTab('xl')">
              <span>📊 كتالوج XL وتعديل</span>
            </button>
          ` : ''}
        </div>

        <div id="uploadTabContent">
          ${this.activeTab === 'scanner' ? this.renderScannerTab(info) : ''}
          ${this.activeTab === 'manual' ? this.renderManualCatalogTab(info) : ''}
          ${this.activeTab === 'xl' && info.allowXlBulk ? this.renderXlTab(info) : ''}
        </div>
      </div>
    `;
  },

  setTab(tab) {
    this.activeTab = tab;
    this.renderPage();
    const modalBody = document.getElementById('actionModalBody');
    if (modalBody) modalBody.innerHTML = this.renderModalContent();
  },

  // ---------------------------------------------------------------------------
  // 1. تبويب التصوير والماسح السريع بالجوال + أصناف كثيرة بالتصوير
  // ---------------------------------------------------------------------------
  renderScannerTab(info) {
    const d = this.scannedDraft;
    const isScrap = info.isScrap;

    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <!-- شريط تفعيل إضافة أصناف كثيرة بالتصوير -->
        <div class="glass" style="padding:10px 12px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div>
            <strong style="font-size:0.84rem; color:var(--text); display:block;">📸 إضافة أصناف كثيرة بالتصوير (الماسح المتتابع)</strong>
            <span style="font-size:0.72rem; color:var(--text-secondary);">صوّر أكثر من قطعة وضع سعرها وأضفها دفعة واحدة لعرض التاجر</span>
          </div>
          <button type="button" onclick="KafuAddProduct.toggleBatchMode()" style="padding:6px 12px; border-radius:999px; font-size:0.74rem; font-weight:800; background:${this.batchMode ? '#0A6CFF' : '#E2E8F0'}; color:${this.batchMode ? '#FFF' : '#334155'};">
            ${this.batchMode ? 'مفعّل ✓' : 'تفعيل'}
          </button>
        </div>

        <!-- منطقة التصوير وحقول التعرف متجاوبة على جميع الشاشات -->
        <div class="upload-desktop-grid">
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
          <div style="background:${isScrap ? '#FFFBEB' : '#EFF6FF'}; border:1px solid ${isScrap ? '#FDE68A' : '#BFDBFE'}; border-radius:12px; padding:9px 11px; font-size:0.76rem; color:${isScrap ? '#92400E' : '#1E3A8A'}; line-height:1.45;">
            ${isScrap
              ? '<strong>🔒 تشليح — تصوير القطعة بدون كرتون:</strong> صوّر القطعة مباشرة أو فيديو؛ يفحص كفو AI صلاحيتها (يرفض القطعة العطلانة)، ويختمها بالعلامة المائية، ويصنّفها (مستعمل أصلي/تجاري) للعميل فقط.'
              : '<strong>⚡ ماسح رقم القطعة السريع:</strong> وجّه كاميرا الجوال على رقم القطعة (أو صورتها) ليتعرف عليها التطبيق فوراً وتضع السعر والسعر المنافس.'}
          </div>

          <div onclick="document.getElementById('scannerCameraInput').click()" style="border:2px dashed ${isScrap ? '#F59E0B' : '#0A6CFF'}; border-radius:16px; padding:18px 12px; text-align:center; background:#F8FAFC; cursor:pointer;">
            <input type="file" id="scannerCameraInput" accept="${isScrap ? 'image/*,video/*' : 'image/*'}" capture="environment" style="display:none;" onchange="KafuAddProduct.handleCameraScan(event)">
            <div style="font-size:2rem; margin-bottom:4px;">${isScrap ? '🎥' : '📱'}</div>
            <strong style="font-size:0.88rem; color:#0F172A; display:block;">
              ${isScrap ? 'التقط صورة أو فيديو للقطعة (من غير كرتون)' : 'اضغط لفتح الماسح وتصوير رقم القطعة بالجوال'}
            </strong>
            <span style="font-size:0.74rem; color:#64748B;">
              ${d.captured ? '✓ تم التقاط الصورة والتعرف عليها بنجاح' : 'إلزامي التصوير قبل عرض القطعة للبيع'}
            </span>
          </div>

          <!-- أزرار محاكاة الماسح للتجربة السريعة -->
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${isScrap ? `
              <button type="button" onclick="KafuAddProduct.simulateScrapScan('sound_shock')" style="padding:6px 10px; border-radius:10px; background:#DCFCE7; color:#15803D; font-size:0.74rem; font-weight:800;">✓ تصوير مساعد سليم + علامة مائية</button>
              <button type="button" onclick="KafuAddProduct.simulateScrapScan('sound_headlight')" style="padding:6px 10px; border-radius:10px; background:#E0F2FE; color:#0369A1; font-size:0.74rem; font-weight:800;">✓ تصوير شمعة ليد + فيديو</button>
              <button type="button" onclick="KafuAddProduct.simulateScrapScan('damaged')" style="padding:6px 10px; border-radius:10px; background:#FEE2E2; color:#B91C1C; font-size:0.74rem; font-weight:800;">⚠️ تجربة AI: قطعة عطلانة</button>
            ` : `
              <button type="button" onclick="KafuAddProduct.simulatePartNumberScan('04465-33480')" style="padding:6px 10px; border-radius:10px; background:#EFF6FF; color:#0A6CFF; font-size:0.74rem; font-weight:800;">📷 مسح رقم: 04465-33480</button>
              <button type="button" onclick="KafuAddProduct.simulatePartNumberScan('OP010-13101')" style="padding:6px 10px; border-radius:10px; background:#EFF6FF; color:#0A6CFF; font-size:0.74rem; font-weight:800;">📷 مسح رقم: OP010-13101</button>
              <button type="button" onclick="KafuAddProduct.simulatePartNumberScan('27060-0V210')" style="padding:6px 10px; border-radius:10px; background:#EFF6FF; color:#0A6CFF; font-size:0.74rem; font-weight:800;">📷 مسح رقم: 27060-0V210</button>
            `}
          </div>

          <!-- نتيجة الفحص بالعلامة المائية أو رفض العطل -->
          ${d.isDamaged ? `
            <div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-radius:14px; padding:12px; color:#991B1B; font-size:0.8rem;">
              <strong>🚫 تم رفض القطعة تلقائياً بواسطة كفو AI!</strong>
              <div style="margin-top:3px;">اكتشف الذكاء الاصطناعي تلفاً/كسراً في القطعة المصورة؛ يرفض البرنامج بيع القطع العطلانة. التقط صورة قطعة سليمة للمتابعة.</div>
            </div>
          ` : ''}

          ${d.captured && !d.isDamaged ? `
            <div class="${isScrap ? 'tashlih-watermark-box' : ''}" style="border-radius:14px; overflow:hidden; border:1px solid #CBD5E1; height:128px; position:relative;">
              <img src="${d.image}" style="width:100%; height:100%; object-fit:cover;">
              ${isScrap ? `
                <div class="tashlih-watermark-stamp">
                  <div class="tashlih-watermark-pill">كفو تشليح · علامة مائية مانعة للاحتيال ✓</div>
                  <span style="font-size:0.68rem; margin-top:4px;">${d.hasVideo ? '🎥 مرفق فيديو فحص' : '📷 صورة حقيقية من الرف'}</span>
                </div>
              ` : `
                <span style="position:absolute; top:8px; right:8px; background:#0A6CFF; color:#FFF; font-size:0.7rem; font-weight:800; padding:3px 9px; border-radius:999px;">✓ تم التعرف على الرقم: ${d.oem}</span>
              `}
            </div>
          ` : ''}
        </div>

        <!-- حقول التعرف والتسعير الفوري أثناء المسح -->
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px; opacity:${d.isDamaged ? '0.45' : '1'}; pointer-events:${d.isDamaged ? 'none' : 'auto'};">
          <div>
            <label style="font-size:0.76rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">اسم القطعة (قابل للتعديل)</label>
            <input type="text" id="scanPartName" value="${d.name}" class="form-input-clean" oninput="KafuAddProduct.scannedDraft.name=this.value">
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            ${isScrap ? `
              <div style="background:#F1F5F9; border:1px dashed #CBD5E1; border-radius:12px; padding:7px 10px; grid-column:span 2;">
                <span style="font-size:0.72rem; font-weight:700; color:#64748B;">🔒 رقم القطعة الأصلي والتصنيف:</span>
                <div style="font-size:0.74rem; color:#334155; font-weight:700;">رقم OEM مخفي (بشاشة تحكم كفو فقط)، وتصنيف (مستعمل أصلي/تجاري) يحدده AI للعميل عند العرض.</div>
              </div>
            ` : `
              <div>
                <label style="font-size:0.74rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">رقم القطعة (OEM)</label>
                <input type="text" id="scanPartOem" value="${d.oem}" class="form-input-clean ltr" style="text-align:right; font-family:monospace; font-weight:800; color:#0A6CFF;" oninput="KafuAddProduct.scannedDraft.oem=this.value">
              </div>
              <div>
                <label style="font-size:0.74rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">أرقام البدائل</label>
                <input type="text" id="scanPartAlts" value="${d.crossOems}" class="form-input-clean ltr" style="text-align:right; font-family:monospace;" oninput="KafuAddProduct.scannedDraft.crossOems=this.value">
              </div>
            `}

            <div>
              <label style="font-size:0.74rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">السيارة</label>
              <input type="text" value="${d.carMake}" class="form-input-clean" oninput="KafuAddProduct.scannedDraft.carMake=this.value">
            </div>
            <div>
              <label style="font-size:0.74rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">الموديل والسنوات</label>
              <input type="text" value="${d.carModel} ${d.years}" class="form-input-clean" oninput="KafuAddProduct.scannedDraft.carModel=this.value; KafuAddProduct.scannedDraft.years='';">
            </div>
          </div>

          <div>
            <label style="font-size:0.74rem; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:3px;">موقع القطعة في الكتالوج وملاحظتك (رقم لوحة / صف)</label>
            <input type="text" value="${d.merchantNote}" placeholder="مثال: صف 3 · لوحة أ ب ج 4021" class="form-input-clean" oninput="KafuAddProduct.scannedDraft.merchantNote=this.value">
          </div>

          <!-- تبويب السعر الأساسي والسعر المنافس مع الملاحظة الرمادية -->
          <div style="background:#FFFFFF; border:1.5px solid #0A6CFF; border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <strong style="font-size:0.82rem; color:#0A6CFF;">💰 تحديد السعر والسعر المنافس</strong>
              <select class="form-input-clean" style="width:auto; height:32px; font-size:0.74rem; font-weight:700;" onchange="KafuAddProduct.scannedDraft.pricingMode=this.value">
                <option value="auto" ${d.pricingMode==='auto'?'selected':''}>تسعير تلقائي ⚡</option>
                <option value="manual" ${d.pricingMode==='manual'?'selected':''}>تسعير يدوي ✏️</option>
              </select>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div>
                <label style="font-size:0.74rem; font-weight:800; color:#0F172A; display:block; margin-bottom:3px;">سعر القطعة (ر.س) *</label>
                <input type="number" id="scanPriceInput" value="${d.price}" class="form-input-clean font-num" style="font-weight:900; color:#0A6CFF;" oninput="KafuAddProduct.scannedDraft.price=Number(this.value)||0">
              </div>
              <div>
                <label style="font-size:0.74rem; font-weight:800; color:#15803D; display:block; margin-bottom:3px;">السعر المنافس (ر.س) ⚡</label>
                <input type="number" id="scanCompPriceInput" value="${d.competitivePrice}" class="form-input-clean font-num" style="font-weight:900; color:#16A34A; border-color:#22C55E; background:#F0FDF4;" oninput="KafuAddProduct.scannedDraft.competitivePrice=Number(this.value)||0">
              </div>
            </div>

            <div class="competitive-price-hint">
              عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت
            </div>

            <div>
              <label style="font-size:0.74rem; font-weight:700; color:#0F172A; display:block; margin-bottom:3px;">الكمية المتوفرة</label>
              <input type="number" value="${d.quantity}" class="form-input-clean font-num" oninput="KafuAddProduct.scannedDraft.quantity=parseInt(this.value,10)||1">
            </div>
          </div>

          ${this.batchMode ? `
            <button type="button" class="btn-primary" onclick="KafuAddProduct.addDraftToBatch()" style="height:44px; background:#0F172A;">
              + إضافة لقائمة الأصناف المصورة (${this.batchQueue.length})
            </button>
          ` : `
            <button type="button" class="btn-primary" onclick="KafuAddProduct.publishSingleDraft()" style="height:46px;">
              حفظ وعرض القطعة في قائمة عروضنا ✓
            </button>
          `}
        </div>

        <!-- قائمة الأصناف المصورة متعددة الدفعة -->
        </div>
        ${this.batchMode && this.batchQueue.length > 0 ? `
          <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:0.86rem;">أصناف جاهزة للنشر (${this.batchQueue.length})</strong>
              <button type="button" onclick="KafuAddProduct.publishBatchQueue()" style="padding:6px 12px; border-radius:10px; background:#16A34A; color:#FFF; font-size:0.76rem; font-weight:800;">
                نشر الكل دفعة واحدة ✓
              </button>
            </div>
            ${this.batchQueue.map((item, idx) => `
              <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:12px; padding:8px 10px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div style="min-width:0; flex:1;">
                  <strong style="font-size:0.8rem; display:block;">${item.name}</strong>
                  <span style="font-size:0.72rem; color:#64748B;">السعر: ${item.price} ر.س · المنافس: <strong style="color:#15803D;">${item.competitivePrice} ر.س</strong></span>
                </div>
                <button type="button" onclick="KafuAddProduct.batchQueue.splice(${idx},1); KafuAddProduct.renderPage();" style="color:#DC2626; font-size:0.78rem; font-weight:800;">حذف</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  },

  toggleBatchMode() {
    this.batchMode = !this.batchMode;
    this.renderPage();
  },

  handleCameraScan(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const info = KafuMerchantPortal.getRoleInfo();
    const reader = new FileReader();
    reader.onload = (e) => {
      this.scannedDraft.captured = true;
      this.scannedDraft.isDamaged = false;
      this.scannedDraft.hasVideo = file.type.startsWith('video/');
      if (!this.scannedDraft.hasVideo) {
        this.scannedDraft.image = e.target.result;
      }
      if (window.KafuApp) {
        KafuApp.showToast(info.isScrap
          ? '✓ تم التقاط القطعة وتطبيق العلامة المائية وفحص الصلاحية'
          : '✓ تم قراءة رقم القطعة بالماسح! حدد السعر والسعر المنافس');
      }
      this.renderPage();
    };
    reader.readAsDataURL(file);
  },

  simulatePartNumberScan(oemCode) {
    const presets = {
      '04465-33480': {
        name: 'فحمات فرامل أمامية سيراميك',
        oem: '04465-33480',
        crossOems: '04465-02220, 04465-06100',
        carMake: 'تويوتا',
        carModel: 'كامري',
        years: '2021 – 2025',
        catalogLocation: 'نظام الفرامل · المحور الأمامي (لوحة 43-01)',
        price: 195,
        competitivePrice: 175,
        image: 'assets/images/products/part_brake_pads.jpg'
      },
      'OP010-13101': {
        name: 'طقم مكبس محرك كامل ستاندر',
        oem: 'OP010-13101',
        crossOems: '13101-25030, 13101-25031',
        carMake: 'تويوتا',
        carModel: 'كامري / راف 4',
        years: '2020 – 2025',
        catalogLocation: 'كتلة المحرك · البساتم (لوحة 13-01)',
        price: 480,
        competitivePrice: 440,
        image: 'assets/images/products/part_piston.jpg'
      },
      '27060-0V210': {
        name: 'دينمو كهرباء 130 أمبير دينسو',
        oem: '27060-0V210',
        crossOems: '27060-0V220, 104210-1240',
        carMake: 'تويوتا',
        carModel: 'كامري',
        years: '2018 – 2024',
        catalogLocation: 'الشحن والكهرباء (لوحة 19-03)',
        price: 680,
        competitivePrice: 635,
        image: 'assets/images/products/part_alternator.jpg'
      }
    };
    const p = presets[oemCode] || presets['04465-33480'];
    Object.assign(this.scannedDraft, p, { captured: true, isDamaged: false });
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(`📱 تم التعرف على الرقم ${oemCode} بنجاح!`);
  },

  simulateScrapScan(type) {
    if (type === 'damaged') {
      this.scannedDraft.captured = true;
      this.scannedDraft.isDamaged = true;
      this.scannedDraft.image = 'assets/images/products/suspension_shock.jpg';
      this.renderPage();
      if (window.KafuApp) KafuApp.showToast('🚫 اكتشف كفو AI عطلاً في القطعة ورفض بيعها!');
      return;
    }

    if (type === 'sound_headlight') {
      Object.assign(this.scannedDraft, {
        captured: true,
        isDamaged: false,
        hasVideo: true,
        image: 'assets/images/products/headlight_led.jpg',
        name: 'شمعة إضاءة ليد أمامية يمين',
        carMake: 'نيسان',
        carModel: 'باترول',
        years: '2020 – 2024',
        catalogLocation: 'الإنارة الأمامية · يمين',
        price: 1150,
        competitivePrice: 1050,
        quantity: 1
      });
    } else {
      Object.assign(this.scannedDraft, {
        captured: true,
        isDamaged: false,
        hasVideo: false,
        image: 'assets/images/products/suspension_shock.jpg',
        name: 'مساعد أمامي هيدروليك نظيف',
        carMake: 'مازدا',
        carModel: 'مازدا 6',
        years: '2019 – 2023',
        catalogLocation: 'نظام التعليق الأمامي',
        price: 380,
        competitivePrice: 340,
        quantity: 2
      });
    }
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast('✓ تم فحص القطعة بالـ AI وتطبيق العلامة المائية بنجاح!');
  },

  buildItemFromDraft() {
    const info = KafuMerchantPortal.getRoleInfo();
    const d = this.scannedDraft;
    const price = Number(d.price) || 195;
    const comp = Number(d.competitivePrice) || price;
    const disc = price > comp ? Math.round(((price - comp) / price) * 100) : 0;

    return {
      id: (info.isScrap ? 'scp-' : 'new-') + Date.now() + Math.floor(Math.random() * 99),
      name: d.name.trim() || 'قطعة غيار',
      oem: info.isScrap ? 'PROTECTED-KAFU-' + Math.floor(1000 + Math.random() * 9000) : (d.oem || 'OEM-001'),
      crossOems: info.isScrap ? [] : String(d.crossOems || '').split(',').map(s => s.trim()).filter(Boolean),
      carMake: d.carMake || 'تويوتا',
      carModel: d.carModel || 'كامري',
      years: d.years || '2021 – 2025',
      catalogLocation: d.catalogLocation || 'قسم الهيكل والكتالوج',
      merchantNote: d.merchantNote || KafuMerchantPortal.getSettings().defaultNote,
      quantity: parseInt(d.quantity, 10) || 1,
      price,
      competitivePrice: comp,
      discountPct: disc,
      pricingMode: d.pricingMode || 'auto',
      sellMode: KafuMerchantPortal.getSettings().sellMode,
      isDisplayed: true,
      isPromoted: false,
      soldCount: 0,
      image: d.image,
      hasPhoto: true,
      hasVideo: Boolean(d.hasVideo),
      hasWatermark: info.isScrap,
      watermarkCode: 'WM-' + Math.floor(1000 + Math.random() * 8999),
      aiConditionCustomerOnly: 'مستعمل أصلي',
      aiHealthStatus: 'valid'
    };
  },

  publishSingleDraft() {
    const info = KafuMerchantPortal.getRoleInfo();
    if (!this.scannedDraft.captured) {
      if (window.KafuApp) KafuApp.showToast(info.isScrap ? '⚠️ لا يرفع التطبيق البيع إلا بعد تصوير القطعة!' : '⚠️ يرجى مسح رقم القطعة أو تصويرها أولاً');
      return;
    }
    if (this.scannedDraft.isDamaged) {
      if (window.KafuApp) KafuApp.showToast('🚫 القطعة عطلانة ومرفوضة من AI');
      return;
    }
    const list = KafuMerchantPortal.getCatalog();
    list.unshift(this.buildItemFromDraft());
    KafuMerchantPortal.saveCatalog(list);
    if (window.KafuApp) KafuApp.showToast('✓ تم رفع القطعة وإضافتها إلى شاشة عروضنا!');
    setTimeout(() => { window.location.href = 'merchant-inventory.html'; }, 500);
  },

  addDraftToBatch() {
    const info = KafuMerchantPortal.getRoleInfo();
    if (!this.scannedDraft.captured) {
      if (window.KafuApp) KafuApp.showToast('⚠️ صوّر القطعة أولاً لإضافتها لقائمة التصوير');
      return;
    }
    if (this.scannedDraft.isDamaged) {
      if (window.KafuApp) KafuApp.showToast('🚫 لا يمكن إضافة قطعة عطلانة');
      return;
    }
    this.batchQueue.push(this.buildItemFromDraft());
    this.scannedDraft.captured = false;
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(`✓ أُضيفت القطعة (${this.batchQueue.length}) — صوّر القطعة التالية!`);
  },

  publishBatchQueue() {
    if (!this.batchQueue.length) return;
    const list = KafuMerchantPortal.getCatalog();
    const merged = [...this.batchQueue, ...list];
    KafuMerchantPortal.saveCatalog(merged);
    const count = this.batchQueue.length;
    this.batchQueue = [];
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(`🎉 تم نشر ${count} أصناف إلى عروض التاجر بنجاح!`);
    setTimeout(() => { window.location.href = 'merchant-inventory.html'; }, 550);
  },

  // ---------------------------------------------------------------------------
  // 2. تبويب مطابقة كتالوج المصنع ومساعد AI + الإدخال اليدوي
  // ---------------------------------------------------------------------------
  renderManualCatalogTab(info) {
    const isScrap = info.isScrap;
    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <!-- رفع مطابقة كتالوج المصنع ومساعد AI -->
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:9px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.9rem; color:var(--text);">📖 رفع مطابقة كتالوج المصنع ومساعد AI</strong>
            <button type="button" onclick="KafuMerchantPortal.openCatalogModal()" style="padding:5px 10px; border-radius:999px; background:var(--primary-light); color:var(--primary); font-size:0.74rem; font-weight:800;">فتح الكتالوج</button>
          </div>
          <p style="font-size:0.76rem; color:var(--text-secondary);">ارفع ملف مواصفات المصنع أو أدخل رقم الهيكل ليقوم مساعد AI بمطابقة موقع القطعة في الكتالوج وأرقام البدائل تلقائياً.</p>
          <div style="display:flex; gap:8px;">
            <input type="text" id="catalogMatchVin" placeholder="رقم الهيكل (VIN) أو الموديل للمطابقة..." class="form-input-clean" value="4T1B11HK5SU892014">
            <button type="button" onclick="
              document.getElementById('catalogMatchFeedback').style.display='block';
              if(window.KafuApp) KafuApp.showToast('✓ طابق مساعد AI القطعة مع كتالوج المصنع بنسبة 100%');
            " style="padding:0 14px; border-radius:12px; background:#0A6CFF; color:#FFF; font-weight:800; font-size:0.78rem; white-space:nowrap;">مطابقة AI ✨</button>
          </div>
          <div id="catalogMatchFeedback" style="display:none; background:#F0FDF4; border:1px solid #86EFAC; border-radius:10px; padding:8px 10px; font-size:0.75rem; color:#15803D;">
            ✓ متطابق مع كتالوج تويوتا كامري الرسمي — القسم: نظام الفرامل الأمامي (لوحة 43-01).
          </div>
        </div>

        <!-- نموذج إدخال يدوي وتعديل الأسماء -->
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
          <strong style="font-size:0.9rem;">📝 إدخال يدوي وتفاصيل القطعة</strong>
          <div>
            <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">اسم القطعة *</label>
            <input type="text" id="manualName" class="form-input-clean" value="${isScrap ? 'دينمو شحن أصلي نظيف' : 'رديتر تبريد محرك ألمنيوم'}">
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            ${!isScrap ? `
              <div>
                <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">رقم القطعة (OEM) *</label>
                <input type="text" id="manualOem" class="form-input-clean ltr" style="text-align:right; font-family:monospace;" value="16400-25130">
              </div>
              <div>
                <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">البدائل (مفصولة بفاصلة)</label>
                <input type="text" id="manualAlts" class="form-input-clean ltr" style="text-align:right; font-family:monospace;" value="16400-F0010, 16400-25131">
              </div>
            ` : ''}
            <div>
              <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">السيارة</label>
              <input type="text" id="manualMake" class="form-input-clean" value="تويوتا">
            </div>
            <div>
              <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">الموديل والسنة</label>
              <input type="text" id="manualModel" class="form-input-clean" value="كامري 2021-2025">
            </div>
          </div>

          <div>
            <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">موقع القطعة من الكتالوج</label>
            <input type="text" id="manualCatLoc" class="form-input-clean" value="نظام التبريد · الواجهة الأمامية (لوحة 16-01)">
          </div>

          <div>
            <label style="font-size:0.75rem; font-weight:700; color:var(--text-secondary);">ملاحظتك (رقم اللوحة / الصف / الرف)</label>
            <input type="text" id="manualNote" class="form-input-clean" value="${KafuMerchantPortal.getSettings().defaultNote}">
          </div>

          ${isScrap ? `
            <div onclick="document.getElementById('manualScrapPhoto').click()" style="border:1.5px dashed #F59E0B; border-radius:12px; padding:12px; text-align:center; background:#FFFBEB; cursor:pointer;">
              <input type="file" id="manualScrapPhoto" accept="image/*,video/*" style="display:none;" onchange="window._manualScrapPhotoReady=true; document.getElementById('manualScrapPhotoStatus').textContent='✓ تم إرفاق صورة حقيقية بدون كرتون + علامة مائية';">
              <strong id="manualScrapPhotoStatus" style="font-size:0.78rem; color:#92400E;">📷 إرفاق صورة القطعة الحقيقية (إلزامي للتشليح — بدون كرتون)</strong>
            </div>
          ` : ''}

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="font-size:0.75rem; font-weight:800;">سعر القطعة (ر.س)</label>
              <input type="number" id="manualPrice" value="540" class="form-input-clean font-num" style="font-weight:900; color:#0A6CFF;">
            </div>
            <div>
              <label style="font-size:0.75rem; font-weight:800; color:#15803D;">السعر المنافس (ر.س)</label>
              <input type="number" id="manualCompPrice" value="495" class="form-input-clean font-num" style="font-weight:900; color:#16A34A; background:#F0FDF4; border-color:#22C55E;">
            </div>
          </div>

          <div class="competitive-price-hint">
            عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت
          </div>

          <div>
            <label style="font-size:0.75rem; font-weight:700;">الكمية المتوفرة</label>
            <input type="number" id="manualQty" value="6" class="form-input-clean font-num">
          </div>

          <button type="button" class="btn-primary" style="height:46px;" onclick="KafuAddProduct.saveManualItem()">
            حفظ القطعة وإضافتها لعروضنا ✓
          </button>
        </div>
      </div>
    `;
  },

  saveManualItem() {
    const info = KafuMerchantPortal.getRoleInfo();
    if (info.isScrap && !window._manualScrapPhotoReady) {
      if (window.KafuApp) KafuApp.showToast('⚠️ للتشليح: يرجى إرفاق صورة القطعة الحقيقية بدون كرتون أولاً');
      return;
    }

    const name = document.getElementById('manualName')?.value.trim();
    if (!name) {
      if (window.KafuApp) KafuApp.showToast('يرجى إدخال اسم القطعة');
      return;
    }

    const price = Number(document.getElementById('manualPrice')?.value) || 100;
    const comp = Number(document.getElementById('manualCompPrice')?.value) || price;
    const newItem = {
      id: (info.isScrap ? 'scp-' : 'new-') + Date.now(),
      name,
      oem: info.isScrap ? 'PROTECTED-KAFU-' + Math.floor(1000 + Math.random() * 9000) : (document.getElementById('manualOem')?.value.trim() || 'OEM-001'),
      crossOems: info.isScrap ? [] : String(document.getElementById('manualAlts')?.value || '').split(',').map(s => s.trim()).filter(Boolean),
      carMake: document.getElementById('manualMake')?.value.trim() || 'تويوتا',
      carModel: document.getElementById('manualModel')?.value.trim() || 'كامري',
      years: '2021 – 2025',
      catalogLocation: document.getElementById('manualCatLoc')?.value.trim() || 'كتالوج الوكالة',
      merchantNote: document.getElementById('manualNote')?.value.trim() || KafuMerchantPortal.getSettings().defaultNote,
      quantity: parseInt(document.getElementById('manualQty')?.value, 10) || 1,
      price,
      competitivePrice: comp,
      discountPct: price > comp ? Math.round(((price - comp) / price) * 100) : 0,
      pricingMode: KafuMerchantPortal.getSettings().pricingMode,
      sellMode: KafuMerchantPortal.getSettings().sellMode,
      isDisplayed: true,
      isPromoted: false,
      soldCount: 0,
      image: info.isScrap ? 'assets/images/products/part_alternator.jpg' : 'assets/images/products/part_piston.jpg',
      hasPhoto: true,
      hasWatermark: info.isScrap,
      watermarkCode: 'WM-' + Math.floor(1000 + Math.random() * 8999),
      aiConditionCustomerOnly: 'مستعمل أصلي',
      aiHealthStatus: 'valid'
    };

    const list = KafuMerchantPortal.getCatalog();
    list.unshift(newItem);
    KafuMerchantPortal.saveCatalog(list);
    if (window.KafuApp) KafuApp.showToast('✓ تم حفظ القطعة ونشرها في قائمة عروضنا!');
    setTimeout(() => { window.location.href = 'merchant-inventory.html'; }, 450);
  },

  // ---------------------------------------------------------------------------
  // 3. تبويب رفع كتالوج XL كامل وتعديل الأسماء والحذف (للجديد والمندوب)
  // ---------------------------------------------------------------------------
  renderXlTab() {
    return `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.9rem;">📊 رفع كتالوج كامل بنظام XL</strong>
            <button type="button" onclick="if(window.KafuApp) KafuApp.showToast('تم تنزيل نموذج ملف XL: kafu_catalog_template.csv');" style="padding:5px 10px; border-radius:8px; background:#DCFCE7; color:#15803D; font-size:0.74rem; font-weight:800;">تحميل القالب</button>
          </div>
          <p style="font-size:0.76rem; color:var(--text-secondary);">ارفع ملف الإكسل/CSV الخاص بك (قطع جديدة أو قديمة) ثم عدّل الأسماء والأسعار أو احذف أي صف مباشرة قبل اعتمادها في متجرك.</p>

          <div onclick="document.getElementById('xlFileUploadInput').click()" style="border:2px dashed #0A6CFF; border-radius:14px; padding:16px; text-align:center; background:#F8FAFC; cursor:pointer;">
            <input type="file" id="xlFileUploadInput" accept=".csv,.xlsx,.xls" style="display:none;" onchange="KafuAddProduct.handleXlFile(event)">
            <div style="font-size:1.6rem;">📑</div>
            <strong style="font-size:0.84rem; display:block;">اضغط لرفع ملف كتالوج XL / CSV</strong>
            <span style="font-size:0.72rem; color:#64748B;">يظهر المحتوى بالأسفل لتعديل الأسامي والحذف والتعديل</span>
          </div>
        </div>

        <!-- جدول التعديل والحذف على القطع المرفوعة من XL -->
        <div class="glass" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.86rem;">تعديل الأسماء والحذف قبل النشر (${this.xlRows.length})</strong>
            <button type="button" onclick="KafuAddProduct.addEmptyXlRow()" style="padding:5px 10px; border-radius:8px; background:var(--primary-light); color:var(--primary); font-size:0.74rem; font-weight:800;">+ صف جديد</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            ${this.xlRows.map((row, idx) => `
              <div style="background:#FFF; border:1px solid #E2E8F0; border-radius:14px; padding:10px; display:flex; flex-direction:column; gap:7px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <span style="font-size:0.72rem; font-weight:800; color:#0A6CFF;">بند #${idx + 1}</span>
                  <button type="button" onclick="KafuAddProduct.deleteXlRow(${idx})" style="padding:3px 9px; border-radius:8px; background:#FEE2E2; color:#DC2626; font-size:0.72rem; font-weight:800;">حذف ✕</button>
                </div>

                <div>
                  <label style="font-size:0.7rem; color:#64748B;">اسم القطعة (تعديل الاسم)</label>
                  <input type="text" value="${row.name}" class="form-input-clean" style="height:36px; font-weight:700;" oninput="KafuAddProduct.xlRows[${idx}].name=this.value">
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                  <div>
                    <label style="font-size:0.7rem; color:#64748B;">رقم القطعة OEM</label>
                    <input type="text" value="${row.oem}" class="form-input-clean ltr" style="height:34px; text-align:right; font-family:monospace;" oninput="KafuAddProduct.xlRows[${idx}].oem=this.value">
                  </div>
                  <div>
                    <label style="font-size:0.7rem; color:#64748B;">السيارة والموديل</label>
                    <input type="text" value="${row.carMake} ${row.carModel}" class="form-input-clean" style="height:34px;" oninput="KafuAddProduct.xlRows[${idx}].carModel=this.value; KafuAddProduct.xlRows[${idx}].carMake='';">
                  </div>
                  <div>
                    <label style="font-size:0.7rem; color:#64748B;">السعر (ر.س)</label>
                    <input type="number" value="${row.price}" class="form-input-clean font-num" style="height:34px; font-weight:800;" oninput="KafuAddProduct.xlRows[${idx}].price=Number(this.value)||0">
                  </div>
                  <div>
                    <label style="font-size:0.7rem; color:#15803D;">السعر المنافس (ر.س)</label>
                    <input type="number" value="${row.competitivePrice}" class="form-input-clean font-num" style="height:34px; font-weight:800; color:#16A34A; background:#F0FDF4;" oninput="KafuAddProduct.xlRows[${idx}].competitivePrice=Number(this.value)||0">
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="competitive-price-hint">
            عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت
          </div>

          <button type="button" class="btn-primary" style="height:46px;" onclick="KafuAddProduct.publishXlRows()">
            اعتماد ونشر الكتالوج (${this.xlRows.length} قطعة) في عروضنا ✓
          </button>
        </div>
      </div>
    `;
  },

  handleXlFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const lines = String(e.target.result || '').split(/\r?\n/).filter(Boolean);
        const parsed = [];
        lines.slice(1).forEach((line, i) => {
          const cols = line.split(',');
          if (cols[0]) {
            parsed.push({
              id: 'csv-' + Date.now() + '-' + i,
              name: cols[0].trim(),
              oem: (cols[1] || 'OEM-' + (100 + i)).trim(),
              crossOems: (cols[2] || '').trim(),
              carMake: (cols[3] || 'تويوتا').trim(),
              carModel: (cols[4] || 'كامري').trim(),
              catalogLocation: (cols[5] || 'كتالوج الوكالة').trim(),
              price: Number(cols[6]) || 150,
              competitivePrice: Number(cols[7]) || 135,
              quantity: parseInt(cols[8], 10) || 10
            });
          }
        });
        if (parsed.length > 0) {
          this.xlRows = parsed;
          this.renderPage();
        }
        if (window.KafuApp) KafuApp.showToast(`✓ تم استيراد ${parsed.length || this.xlRows.length} صنفاً للتعديل والنشر`);
      };
      reader.readAsText(file);
    } else {
      this.renderPage();
      if (window.KafuApp) KafuApp.showToast(`✓ تم قراءة ملف ${file.name} — يمكنك تعديل الأسماء وحذف الصفوف الآن`);
    }
  },

  addEmptyXlRow() {
    this.xlRows.push({
      id: 'xl-new-' + Date.now(),
      name: 'قطعة غيار جديدة',
      oem: '00000-00000',
      crossOems: '',
      carMake: 'تويوتا',
      carModel: 'كامري 2024',
      catalogLocation: 'الكتالوج العام',
      price: 200,
      competitivePrice: 180,
      quantity: 5
    });
    this.renderPage();
  },

  deleteXlRow(idx) {
    this.xlRows.splice(idx, 1);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast('تم حذف البند من القائمة');
  },

  publishXlRows() {
    if (!this.xlRows.length) {
      if (window.KafuApp) KafuApp.showToast('القائمة فارغة');
      return;
    }
    const settings = KafuMerchantPortal.getSettings();
    const list = KafuMerchantPortal.getCatalog();
    const newItems = this.xlRows.map((r, i) => {
      const price = Number(r.price) || 100;
      const comp = Number(r.competitivePrice) || price;
      return {
        id: 'new-xl-' + Date.now() + '-' + i,
        name: r.name.trim() || 'قطعة غيار',
        oem: r.oem || 'OEM-001',
        crossOems: String(r.crossOems || '').split(',').map(s => s.trim()).filter(Boolean),
        carMake: r.carMake || 'تويوتا',
        carModel: r.carModel || 'كامري',
        years: '2020 – 2025',
        catalogLocation: r.catalogLocation || 'كتالوج الوكالة',
        merchantNote: settings.defaultNote,
        quantity: parseInt(r.quantity, 10) || 10,
        price,
        competitivePrice: comp,
        discountPct: price > comp ? Math.round(((price - comp) / price) * 100) : 0,
        pricingMode: settings.pricingMode,
        sellMode: settings.sellMode,
        isDisplayed: true,
        isPromoted: false,
        soldCount: 0,
        image: 'assets/images/products/part_brake_pads.jpg',
        hasPhoto: true,
        hasWatermark: false
      };
    });

    KafuMerchantPortal.saveCatalog([...newItems, ...list]);
    if (window.KafuApp) KafuApp.showToast(`🎉 تم نشر ${newItems.length} قطعة في عروض التاجر!`);
    setTimeout(() => { window.location.href = 'merchant-inventory.html'; }, 500);
  }
};

window.KafuAddProduct = KafuAddProduct;
