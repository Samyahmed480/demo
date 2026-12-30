/**
 * كفو (Kafu) - شاشة عروضنا وقائمة الأسهم (عرض التاجر)
 * - قائمة كاملة بشرائط تحت بعض كقائمة الأسهم:
 *   اسم القطعة، رقم القطعة (محجوب للتشليح)، السيارة والموديل، فراغ تفاصيل (موقع الكتالوج، الكمية، البدائل كأرقام)،
 *   والنهاية من الشريط: معروض / غير معروض
 * - تعديل السعر والسعر المنافس لكل قطعة مباشرة أو تحديد عدة قطع ووضع سعر واحد لها
 * - تعديل الأسماء والتفاصيل والحذف والترويج للسلعة
 */

const KafuMerchantInventory = {
  activeFilter: 'all', // 'all' | 'shown' | 'hidden' | 'auto_price' | 'manual_price' | 'promoted'
  searchQuery: '',
  selectedIds: [],

  getAllItems() {
    return KafuMerchantPortal.getCatalog();
  },

  saveAllItems(items) {
    KafuMerchantPortal.saveCatalog(items);
  },

  renderPage() {
    const container = document.getElementById('inventoryMainContainer');
    if (!container) return;
    container.innerHTML = this.renderModalContent(this.activeFilter, this.searchQuery);
    this.renderBulkActionBar();
  },

  renderModalContent(filter = 'all', search = '') {
    this.activeFilter = filter;
    this.searchQuery = search;
    const info = KafuMerchantPortal.getRoleInfo();
    let items = this.getAllItems();

    const totalCount = items.length;
    const shownCount = items.filter(i => i.isDisplayed).length;
    const hiddenCount = items.filter(i => !i.isDisplayed).length;
    const autoPriceCount = items.filter(i => i.pricingMode === 'auto').length;
    const manualPriceCount = items.filter(i => i.pricingMode === 'manual').length;
    const promotedCount = items.filter(i => i.isPromoted).length;

    if (filter === 'shown') items = items.filter(i => i.isDisplayed);
    else if (filter === 'hidden') items = items.filter(i => !i.isDisplayed);
    else if (filter === 'auto_price') items = items.filter(i => i.pricingMode === 'auto');
    else if (filter === 'manual_price') items = items.filter(i => i.pricingMode === 'manual');
    else if (filter === 'promoted') items = items.filter(i => i.isPromoted);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.carMake.toLowerCase().includes(q) ||
        i.carModel.toLowerCase().includes(q) ||
        (!info.hideOem && i.oem && i.oem.toLowerCase().includes(q)) ||
        (!info.hideOem && i.crossOems && i.crossOems.some(c => c.toLowerCase().includes(q))) ||
        (i.merchantNote && i.merchantNote.toLowerCase().includes(q))
      );
    }

    const allVisibleSelected = items.length > 0 && items.every(i => this.selectedIds.includes(i.id));

    return `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <!-- إحصائيات قائمة الأسهم -->
        <div class="merchant-kpi-grid" style="margin-bottom:2px;">
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num">${totalCount}</div>
            <div class="merchant-kpi-lbl">إجمالي الأصناف</div>
          </div>
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num" style="color:#16A34A;">${shownCount}</div>
            <div class="merchant-kpi-lbl">معروض للبيع</div>
          </div>
          <div class="merchant-kpi-card">
            <div class="merchant-kpi-val font-num" style="color:#64748B;">${hiddenCount}</div>
            <div class="merchant-kpi-lbl">غير معروض</div>
          </div>
        </div>

        <!-- شريط البحث + زر تحديد الكل للتسعير الموحد -->
        <div style="display:flex; align-items:center; gap:8px;">
          <div class="search-pill glass" style="height:44px; padding:0 12px; flex:1;">
            <span class="search-icon-right">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.35-4.35"/></svg>
            </span>
            <input
              type="text"
              class="search-input"
              value="${this.searchQuery}"
              oninput="KafuMerchantInventory.handleSearch(this.value)"
              placeholder="${info.hideOem ? 'ابحث باسم القطعة، السيارة، أو اللوحة...' : 'ابحث بالاسم، رقم OEM، البدائل، أو السيارة...'}"
              style="font-size:0.82rem;"
            >
          </div>
          <button type="button" onclick="KafuMerchantInventory.toggleSelectAll(${JSON.stringify(items.map(i => i.id)).replace(/"/g, '&quot;')})" style="height:44px; padding:0 12px; border-radius:999px; background:${allVisibleSelected ? '#0A6CFF' : 'rgba(255,255,255,0.85)'}; color:${allVisibleSelected ? '#FFF' : '#0F172A'}; border:1px solid var(--glass-border); font-size:0.75rem; font-weight:800; white-space:nowrap;">
            ${allVisibleSelected ? 'إلغاء التحديد' : 'تحديد متعدد ☑️'}
          </button>
        </div>

        <!-- فلاتر قائمة الأسهم (العرض والتسعير والترويج) -->
        <div class="merchant-filter-scroll">
          ${this.renderChip('all', 'الكل', totalCount)}
          ${this.renderChip('shown', '● معروض', shownCount)}
          ${this.renderChip('hidden', '○ غير معروض', hiddenCount)}
          ${this.renderChip('auto_price', '⚡ تسعير تلقائي', autoPriceCount)}
          ${this.renderChip('manual_price', '✏️ تسعير يدوي', manualPriceCount)}
          ${this.renderChip('promoted', '🚀 مروّج', promotedCount)}
        </div>

        <!-- قائمة الأسهم المرتبة: شريط تحت شريط -->
        <div class="stock-list-container">
          ${items.length ? items.map(item => this.renderStockStrip(item, info)).join('') : `
            <div class="glass" style="padding:28px 16px; text-align:center; color:var(--text-secondary);">
              <div style="font-size:1.8rem; margin-bottom:6px;">📊</div>
              <strong style="display:block; color:var(--text); margin-bottom:4px;">لا توجد قطع مطابقة في عروضنا</strong>
              <a href="merchant-upload.html" class="btn-primary" style="height:40px; max-width:220px; margin:10px auto 0; font-size:0.84rem;">+ رفع قطعة جديدة</a>
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderChip(key, label, count) {
    const active = this.activeFilter === key;
    return `
      <button type="button" class="m-chip ${active ? 'active' : ''}" onclick="KafuMerchantInventory.setFilter('${key}')">
        <span>${label}</span>
        <span class="m-chip-count font-num">${count}</span>
      </button>
    `;
  },

  // رسم شريط قطعة واحدة بنمط قائمة الأسهم (Stock-Ticker Strip)
  renderStockStrip(item, info) {
    const isSelected = this.selectedIds.includes(item.id);
    const isShown = Boolean(item.isDisplayed);
    const hasComp = item.competitivePrice && item.competitivePrice < item.price;

    return `
      <div class="stock-strip-card ${isSelected ? 'selected-row' : ''} ${!isShown ? 'hidden-listing' : ''}" id="stock-strip-${item.id}">
        <!-- السطر العلوي: التحديد + الصورة + اسم القطعة + رقم القطعة + السيارة والموديل + معروض/غير معروض -->
        <div class="stock-strip-top">
          <div class="stock-strip-main">
            <input
              type="checkbox"
              ${isSelected ? 'checked' : ''}
              onchange="KafuMerchantInventory.toggleSelect('${item.id}')"
              style="width:18px; height:18px; margin-top:4px; accent-color:#0A6CFF; cursor:pointer; flex-shrink:0;"
              title="تحديد لتغيير السعر الجماعي"
            >
            <img src="${item.image}" alt="${item.name}" class="stock-thumb-mini" onerror="this.src='assets/images/products/part_brake_pads.jpg'">
            <div style="min-width:0; flex:1;">
              <div class="stock-title-row">
                ${item.name}
                ${item.isPromoted ? `<span style="font-size:0.64rem; background:#FEF3C7; color:#B45309; padding:1px 6px; border-radius:999px; margin-right:4px;">🚀 مروّج</span>` : ''}
              </div>
              <div class="stock-meta-line">
                ${info.hideOem
                  ? `<span style="font-size:0.68rem; background:#FEF3C7; color:#92400E; padding:1px 6px; border-radius:5px; font-weight:700;">🔒 OEM بشاشة كفو</span>`
                  : `<span class="stock-oem-pill">${item.oem}</span>`}
                <span><strong>${item.carMake} ${item.carModel}</strong> (${item.years})</span>
              </div>
            </div>
          </div>

          <!-- نهاية الشريط: معروض / غير معروض -->
          <button
            type="button"
            onclick="KafuMerchantInventory.toggleDisplayStatus('${item.id}')"
            class="display-status-toggle ${isShown ? 'is-shown' : 'is-hidden'}"
            title="تبديل حالة العرض للعملاء"
          >
            <span>${isShown ? '● معروض' : '○ غير معروض'}</span>
          </button>
        </div>

        <!-- فراغ التفاصيل في الشريط: موقع القطعة من الكتالوج + كم موجود منها + رقم البدائل كأرقام -->
        <div class="stock-details-band">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span>📖 موقع الكتالوج: <strong>${item.catalogLocation}</strong></span>
            <span>📦 المتوفر: <strong class="font-num" style="color:${item.quantity <= 3 ? '#DC2626' : '#0F172A'};">${item.quantity} قطعة</strong></span>
          </div>

          ${!info.hideOem && item.crossOems && item.crossOems.length ? `
            <div class="stock-alts-row">
              <span style="color:#64748B;">البدائل:</span>
              ${item.crossOems.map(code => `<span class="stock-alt-code">${code}</span>`).join('')}
            </div>
          ` : ''}

          ${item.merchantNote ? `
            <div style="color:#475569; font-size:0.71rem;">🏷️ ملاحظتك: <strong>${item.merchantNote}</strong></div>
          ` : ''}
        </div>

        <!-- أسفل الشريط: السعر الظاهر أمام التاجر وتبديله + تعديل الاسم/التفاصيل + الترويج + الحذف -->
        <div class="stock-strip-bottom">
          <div style="display:flex; align-items:center; gap:8px; cursor:pointer;" onclick="KafuMerchantInventory.openQuickPriceModal('${item.id}')" title="اضغط لتعديل السعر والسعر المنافس">
            <div>
              <span style="font-size:0.66rem; color:#64748B; display:block;">السعر</span>
              <strong class="font-num" style="font-size:0.96rem; color:#0A6CFF; ${hasComp ? 'text-decoration:line-through; color:#94A3B8; font-size:0.8rem;' : ''}">${item.price} ر.س</strong>
            </div>
            ${hasComp ? `
              <div>
                <span style="font-size:0.66rem; color:#15803D; display:block;">المنافس ⚡</span>
                <strong class="font-num" style="font-size:0.98rem; color:#16A34A;">${item.competitivePrice} ر.س</strong>
              </div>
            ` : ''}
            <span style="font-size:0.7rem; color:#0A6CFF; background:#EFF6FF; padding:3px 7px; border-radius:8px; font-weight:800;">تبديل السعر ✏️</span>
          </div>

          <div style="display:flex; align-items:center; gap:5px;">
            <button type="button" onclick="KafuMerchantInventory.togglePromotion('${item.id}')" style="padding:5px 8px; border-radius:8px; background:${item.isPromoted ? '#FEF3C7' : '#F1F5F9'}; color:${item.isPromoted ? '#B45309' : '#475569'}; font-size:0.71rem; font-weight:800;">
              ${item.isPromoted ? '🚀 مروّج' : 'ترويج'}
            </button>
            <button type="button" onclick="KafuMerchantInventory.openEditItemModal('${item.id}')" style="padding:5px 8px; border-radius:8px; background:#EFF6FF; color:#0A6CFF; font-size:0.71rem; font-weight:800;">
              تعديل
            </button>
            <button type="button" onclick="KafuMerchantInventory.deleteItem('${item.id}')" style="padding:5px 8px; border-radius:8px; background:#FEE2E2; color:#DC2626; font-size:0.71rem; font-weight:800;">
              حذف
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // شريط التحديد الجماعي العائم لتوحيد السعر لعدة قطع
  renderBulkActionBar() {
    let bar = document.getElementById('bulkStockActionBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'bulkStockActionBar';
      bar.className = 'bulk-action-bar';
      document.body.appendChild(bar);
    }

    if (this.selectedIds.length === 0) {
      bar.classList.remove('visible');
      bar.innerHTML = '';
      return;
    }

    bar.classList.add('visible');
    bar.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-size:0.84rem;">تم تحديد ${this.selectedIds.length} قطعة</strong>
        <button type="button" onclick="KafuMerchantInventory.selectedIds=[]; KafuMerchantInventory.renderPage();" style="color:#94A3B8; font-size:0.76rem; font-weight:700;">إلغاء التحديد</button>
      </div>
      <div style="display:flex; gap:6px; align-items:center;">
        <input type="number" id="bulkUnifiedPriceInput" placeholder="السعر الموحد (ر.س)" class="form-input-clean font-num" style="height:36px; flex:1; background:#1E293B; border-color:#475569; color:#FFF; font-weight:800;">
        <button type="button" onclick="KafuMerchantInventory.applyBulkPrice()" style="height:36px; padding:0 12px; border-radius:10px; background:#0A6CFF; color:#FFF; font-size:0.78rem; font-weight:800; white-space:nowrap;">
          توحيد السعر ✓
        </button>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" onclick="KafuMerchantInventory.bulkSetDisplayed(true)" style="flex:1; height:32px; border-radius:8px; background:#16A34A; color:#FFF; font-size:0.73rem; font-weight:800;">عرض الكل (معروض)</button>
        <button type="button" onclick="KafuMerchantInventory.bulkSetDisplayed(false)" style="flex:1; height:32px; border-radius:8px; background:#475569; color:#FFF; font-size:0.73rem; font-weight:800;">إخفاء (غير معروض)</button>
        <button type="button" onclick="KafuMerchantInventory.bulkDeleteSelected()" style="padding:0 10px; height:32px; border-radius:8px; background:#DC2626; color:#FFF; font-size:0.73rem; font-weight:800;">حذف</button>
      </div>
    `;
  },

  setFilter(f) {
    this.activeFilter = f;
    this.renderPage();
    this.refreshModal();
  },

  handleSearch(q) {
    this.searchQuery = q;
    this.renderPage();
    this.refreshModal();
  },

  refreshModal() {
    const body = document.getElementById('actionModalBody');
    if (body) body.innerHTML = this.renderModalContent(this.activeFilter, this.searchQuery);
  },

  toggleSelect(id) {
    const idx = this.selectedIds.indexOf(id);
    if (idx > -1) this.selectedIds.splice(idx, 1);
    else this.selectedIds.push(id);
    this.renderPage();
  },

  toggleSelectAll(visibleIds) {
    const allSelected = visibleIds.length > 0 && visibleIds.every(id => this.selectedIds.includes(id));
    if (allSelected) {
      this.selectedIds = this.selectedIds.filter(id => !visibleIds.includes(id));
    } else {
      visibleIds.forEach(id => {
        if (!this.selectedIds.includes(id)) this.selectedIds.push(id);
      });
    }
    this.renderPage();
  },

  applyBulkPrice() {
    const val = Number(document.getElementById('bulkUnifiedPriceInput')?.value);
    if (!val || val <= 0) {
      if (window.KafuApp) KafuApp.showToast('يرجى كتابة السعر الموحد أولاً');
      return;
    }
    const items = this.getAllItems();
    items.forEach(i => {
      if (this.selectedIds.includes(i.id)) {
        i.price = val;
        if (i.competitivePrice > val) i.competitivePrice = val;
      }
    });
    this.saveAllItems(items);
    const count = this.selectedIds.length;
    this.selectedIds = [];
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(`✓ تم توحيد سعر ${count} قطعة إلى ${val} ر.س`);
  },

  bulkSetDisplayed(status) {
    const items = this.getAllItems();
    items.forEach(i => {
      if (this.selectedIds.includes(i.id)) i.isDisplayed = status;
    });
    this.saveAllItems(items);
    this.selectedIds = [];
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(status ? 'تم تحويل القطع المحددة إلى معروض ✓' : 'تم تحويل القطع المحددة إلى غير معروض');
  },

  bulkDeleteSelected() {
    const items = this.getAllItems().filter(i => !this.selectedIds.includes(i.id));
    this.saveAllItems(items);
    this.selectedIds = [];
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast('تم حذف القطع المحددة من العروض');
  },

  toggleDisplayStatus(id) {
    const items = this.getAllItems();
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.isDisplayed = !item.isDisplayed;
    this.saveAllItems(items);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(item.isDisplayed ? `✓ أصبح "${item.name}" معروضاً للعملاء` : `تم إخفاء "${item.name}" (غير معروض)`);
  },

  togglePromotion(id) {
    const items = this.getAllItems();
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.isPromoted = !item.isPromoted;
    this.saveAllItems(items);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast(item.isPromoted ? `🚀 تم تفعيل الترويج للسلعة "${item.name}"` : 'تم إيقاف الترويج');
  },

  deleteItem(id) {
    const items = this.getAllItems().filter(i => i.id !== id);
    this.saveAllItems(items);
    this.selectedIds = this.selectedIds.filter(x => x !== id);
    this.renderPage();
    if (window.KafuApp) KafuApp.showToast('تم حذف القطعة نهائياً ✓');
  },

  // نافذة التبديل السريع للسعر والسعر المنافس لقطعة واحدة
  openQuickPriceModal(id) {
    const items = this.getAllItems();
    const item = items.find(i => i.id === id);
    if (!item) return;

    const modal = `
      <div class="solid-modal-backdrop" id="quickPriceModal" onclick="if(event.target.id==='quickPriceModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1rem;">تعديل وتبديل السعر — ${item.name}</strong>
            <button type="button" onclick="document.getElementById('quickPriceModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="font-size:0.75rem; font-weight:800;">سعر القطعة (ر.س)</label>
              <input type="number" id="qpBase" value="${item.price}" class="form-input-clean font-num" style="font-weight:900; color:#0A6CFF;">
            </div>
            <div>
              <label style="font-size:0.75rem; font-weight:800; color:#15803D;">السعر المنافس (ر.س) ⚡</label>
              <input type="number" id="qpComp" value="${item.competitivePrice || item.price}" class="form-input-clean font-num" style="font-weight:900; color:#16A34A; background:#F0FDF4; border-color:#22C55E;">
            </div>
          </div>

          <div class="competitive-price-hint">
            عند وضع سعر منافس تكون الأولوية لظهور قطعك وبيعها بأسرع وقت
          </div>

          <div>
            <label style="font-size:0.75rem; font-weight:700;">نمط التسعير لهذه القطعة</label>
            <select id="qpMode" class="form-input-clean">
              <option value="auto" ${item.pricingMode==='auto'?'selected':''}>تسعير تلقائي ⚡</option>
              <option value="manual" ${item.pricingMode==='manual'?'selected':''}>تسعير يدوي ✏️</option>
            </select>
          </div>

          <button type="button" class="btn-primary" style="height:44px;" onclick="
            const p = Number(document.getElementById('qpBase').value) || ${item.price};
            const c = Number(document.getElementById('qpComp').value) || p;
            const m = document.getElementById('qpMode').value;
            const list = KafuMerchantInventory.getAllItems();
            const target = list.find(x => x.id === '${id}');
            if (target) {
              target.price = p;
              target.competitivePrice = c;
              target.discountPct = p > c ? Math.round(((p - c) / p) * 100) : 0;
              target.pricingMode = m;
              KafuMerchantInventory.saveAllItems(list);
            }
            document.getElementById('quickPriceModal').remove();
            KafuMerchantInventory.renderPage();
            if(window.KafuApp) KafuApp.showToast('✓ تم تحديث السعر بنجاح');
          ">حفظ وتبديل السعر ✓</button>
        </div>
      </div>
    `;
    document.getElementById('quickPriceModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  // نافذة التعديل الشامل (تعديل الاسم، الكتالوج، البدائل، الكمية، الملاحظة)
  openEditItemModal(id) {
    const info = KafuMerchantPortal.getRoleInfo();
    const item = this.getAllItems().find(i => i.id === id);
    if (!item) return;

    const modal = `
      <div class="solid-modal-backdrop" id="editItemFullModal" onclick="if(event.target.id==='editItemFullModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:8px;">
            <strong style="font-size:1rem;">تعديل اسم وبيانات القطعة</strong>
            <button type="button" onclick="document.getElementById('editItemFullModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          <div>
            <label style="font-size:0.74rem; font-weight:700;">اسم القطعة *</label>
            <input type="text" id="edName" value="${item.name}" class="form-input-clean">
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            ${!info.hideOem ? `
              <div>
                <label style="font-size:0.74rem; font-weight:700;">رقم القطعة (OEM)</label>
                <input type="text" id="edOem" value="${item.oem}" class="form-input-clean ltr" style="text-align:right; font-family:monospace;">
              </div>
              <div>
                <label style="font-size:0.74rem; font-weight:700;">أرقام البدائل (بفاصلة)</label>
                <input type="text" id="edAlts" value="${(item.crossOems || []).join(', ')}" class="form-input-clean ltr" style="text-align:right; font-family:monospace;">
              </div>
            ` : ''}
            <div>
              <label style="font-size:0.74rem; font-weight:700;">السيارة</label>
              <input type="text" id="edMake" value="${item.carMake}" class="form-input-clean">
            </div>
            <div>
              <label style="font-size:0.74rem; font-weight:700;">الموديل</label>
              <input type="text" id="edModel" value="${item.carModel}" class="form-input-clean">
            </div>
          </div>

          <div>
            <label style="font-size:0.74rem; font-weight:700;">موقع القطعة من الكتالوج</label>
            <input type="text" id="edCatLoc" value="${item.catalogLocation}" class="form-input-clean">
          </div>

          <div>
            <label style="font-size:0.74rem; font-weight:700;">ملاحظتك (رقم لوحة / صف / رف)</label>
            <input type="text" id="edNote" value="${item.merchantNote || ''}" class="form-input-clean">
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div>
              <label style="font-size:0.72rem; font-weight:700;">السعر</label>
              <input type="number" id="edPrice" value="${item.price}" class="form-input-clean font-num">
            </div>
            <div>
              <label style="font-size:0.72rem; font-weight:700;">المنافس</label>
              <input type="number" id="edComp" value="${item.competitivePrice || item.price}" class="form-input-clean font-num">
            </div>
            <div>
              <label style="font-size:0.72rem; font-weight:700;">الكمية</label>
              <input type="number" id="edQty" value="${item.quantity}" class="form-input-clean font-num">
            </div>
          </div>

          <button type="button" class="btn-primary" style="height:44px;" onclick="
            const list = KafuMerchantInventory.getAllItems();
            const target = list.find(x => x.id === '${id}');
            if (target) {
              target.name = document.getElementById('edName').value.trim() || target.name;
              const oemEl = document.getElementById('edOem');
              if (oemEl) target.oem = oemEl.value.trim();
              const altsEl = document.getElementById('edAlts');
              if (altsEl) target.crossOems = altsEl.value.split(',').map(s => s.trim()).filter(Boolean);
              target.carMake = document.getElementById('edMake').value.trim();
              target.carModel = document.getElementById('edModel').value.trim();
              target.catalogLocation = document.getElementById('edCatLoc').value.trim();
              target.merchantNote = document.getElementById('edNote').value.trim();
              target.price = Number(document.getElementById('edPrice').value) || target.price;
              target.competitivePrice = Number(document.getElementById('edComp').value) || target.price;
              target.quantity = parseInt(document.getElementById('edQty').value, 10) || 0;
              KafuMerchantInventory.saveAllItems(list);
            }
            document.getElementById('editItemFullModal').remove();
            KafuMerchantInventory.renderPage();
            if(window.KafuApp) KafuApp.showToast('✓ تم حفظ التعديلات بنجاح');
          ">حفظ التعديلات ✓</button>
        </div>
      </div>
    `;
    document.getElementById('editItemFullModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  }
};

window.KafuMerchantInventory = KafuMerchantInventory;
