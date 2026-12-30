/**
 * كفو (Kafu) - المحرك الموحد لبوابة التاجر ومندوب المبيعات (جديد / تشليح)
 * يدير:
 * - التوافق الكامل مع تنسيق بوابة العميل (Hero Card + Glassmorphism + Floating Nav + Kafu AI)
 * - فصل صلاحيات تاجر القطع الجديدة عن تاجر التشليح (حجب OEM، العلامة المائية، فحص AI للصلاحية)
 * - توحيد شاشة مندوب القطع الجديدة مع تاجر الجديدة، ومندوب التشاليح مع تاجر التشليح
 * - عدم وجود تعدد البائعين، وعدم وجود الإرجاع
 * - البيع والتسعير التلقائي / اليدوي، الخريطة (ثابت / متحرك)، الكتالوج، والتقارير
 */

const KafuMerchantPortal = {
  SETTINGS_KEY: 'kafu_merchant_settings_v2',
  CATALOG_NEW_KEY: 'kafu_merchant_catalog_new_v2',
  CATALOG_SCRAP_KEY: 'kafu_merchant_catalog_scrap_v2',
  ORDERS_NEW_KEY: 'kafu_merchant_orders_new_v2',
  ORDERS_SCRAP_KEY: 'kafu_merchant_orders_scrap_v2',
  REPORTS_KEY: 'kafu_merchant_admin_reports_v2',
  PROMOTIONS_KEY: 'kafu_merchant_promotions_v2',

  getRoleInfo() {
    const raw =
      window.__kafu_force_role ||
      (window.KafuStore && KafuStore.getRole ? KafuStore.getRole() : localStorage.getItem('kafu_user_role')) ||
      'merchant_new';

    const roleId = ['merchant_new', 'merchant_scrap', 'rep_oem', 'rep_scrap'].includes(raw)
      ? raw
      : 'merchant_new';

    const isScrap = roleId === 'merchant_scrap' || roleId === 'rep_scrap';
    const isRep = roleId === 'rep_oem' || roleId === 'rep_scrap';

    const labels = {
      merchant_new: {
        roleTitle: 'تاجر قطع غيار جديدة',
        storeName: 'متجر كفو للقطع الأصلية والتجارية',
        personName: 'محمد أحمد',
        badge: 'تاجر معتمد · قطع جديدة'
      },
      merchant_scrap: {
        roleTitle: 'تاجر تشليح ومستعمل',
        storeName: 'تشليح أبو فهد المعتمد',
        personName: 'أبو فهد للتشاليح',
        badge: 'تشليح معتمد · فحص AI'
      },
      rep_oem: {
        roleTitle: 'مندوب مبيعات قطع جديدة',
        storeName: 'مندوب قطع الغيار الجديد (أصلي وتجاري)',
        personName: 'فهد العتيبي',
        badge: 'مندوب مبيعات · نفس واجهة التاجر'
      },
      rep_scrap: {
        roleTitle: 'مندوب مبيعات تشاليح',
        storeName: 'مندوب التشاليح المعتمد',
        personName: 'خالد الدوسري',
        badge: 'مندوب تشاليح · نفس واجهة التشليح'
      }
    };

    const meta = labels[roleId];

    // قراءة اسم المتجر من البروفايل إذا تم التسجيل مسبقاً
    let displayStore = meta.storeName;
    let displayPerson = meta.personName;
    try {
      const profRaw = localStorage.getItem('kafu_user_profile');
      if (profRaw) {
        const prof = JSON.parse(profRaw);
        if (prof.role === roleId) {
          if (prof.storeName || prof.scrapName) displayStore = prof.storeName || prof.scrapName;
          if (prof.name) displayPerson = prof.name;
        }
      }
    } catch (e) {}

    return {
      roleId,
      isScrap,
      isRep,
      isNewParts: !isScrap,
      hideOem: isScrap,           // تاجر ومندوب التشليح لا يرى رقم القطعة الأصلي OEM
      allowXlBulk: !isScrap,      // رفع ملف XL للمخزون مخصص لتاجر ومندوب الجديد
      hasMultiSeller: false,      // عدم وجود بائعين متعددين
      hasReturns: false,          // عدم وجود الإرجاع
      roleTitle: meta.roleTitle,
      storeName: displayStore,
      personName: displayPerson,
      badge: meta.badge
    };
  },

  // ---------------------------------------------------------------------------
  // 1. إعدادات المتجر (البيع التلقائي/اليدوي، التسعير التلقائي/اليدوي، الخريطة)
  // ---------------------------------------------------------------------------
  getSettings() {
    const info = this.getRoleInfo();
    const defaults = {
      sellMode: 'auto',      // 'auto' | 'manual'
      pricingMode: 'auto',   // 'auto' | 'manual'
      mapMode: info.isRep ? 'mobile' : 'fixed', // 'fixed' | 'mobile'
      city: 'الرياض',
      district: info.isScrap ? 'تشاليح الحائر - المربع الثاني' : 'الصناعية القديمة - مخرج 18',
      address: info.isScrap ? 'ساحة 14 - شارع 5' : 'شارع الجمعية - مستودع رقم 42',
      lat: info.isScrap ? 24.5211 : 24.6312,
      lng: info.isScrap ? 46.8123 : 46.7891,
      allowBranchPickup: true,
      defaultNote: info.isScrap ? 'ساحة 2 · لوحة أ ب ج 4021' : 'مستودع A · صف 3 · رف 08'
    };

    try {
      const raw = localStorage.getItem(this.SETTINGS_KEY + '_' + info.roleId);
      if (!raw) {
        this.saveSettings(defaults);
        return defaults;
      }
      return { ...defaults, ...JSON.parse(raw) };
    } catch (e) {
      return defaults;
    }
  },

  saveSettings(settings) {
    const info = this.getRoleInfo();
    localStorage.setItem(this.SETTINGS_KEY + '_' + info.roleId, JSON.stringify(settings));
  },

  // ---------------------------------------------------------------------------
  // 2. بيانات الكتالوج والمخزون وعرض التاجر (قائمة الأسهم)
  // ---------------------------------------------------------------------------
  getDefaultCatalog(isScrap) {
    if (isScrap) {
      return [
        {
          id: 'scp-101',
          name: 'مكينة كاملة مع الضفيرة (محرك 2.5L)',
          oem: 'PROTECTED-KAFU-13101',
          crossOems: [],
          carMake: 'تويوتا',
          carModel: 'كامري',
          years: '2021 – 2023',
          catalogLocation: 'مجموعة المحرك الرئيسي · القسم الأمامي',
          merchantNote: 'ساحة 1 · سيارة لوحة ر س د 4910 · صف 3',
          quantity: 2,
          price: 6800,
          competitivePrice: 6350,
          discountPct: 7,
          pricingMode: 'manual',
          sellMode: 'manual',
          isDisplayed: true,
          isPromoted: true,
          soldCount: 4,
          image: 'assets/images/products/part_piston.jpg',
          hasPhoto: true,
          hasVideo: true,
          hasWatermark: true,
          watermarkCode: 'KAFU-SCRAP-101',
          aiConditionCustomerOnly: 'مستعمل أصلي',
          aiHealthStatus: 'valid'
        },
        {
          id: 'scp-102',
          name: 'مساعد أمامي هيدروليك نظيف',
          oem: 'PROTECTED-KAFU-48510',
          crossOems: [],
          carMake: 'مازدا',
          carModel: 'مازدا 6',
          years: '2019 – 2023',
          catalogLocation: 'نظام التعليق الأمامي · يمين/يسار',
          merchantNote: 'رف التجميع B · لوحة ك م ن 2201',
          quantity: 4,
          price: 380,
          competitivePrice: 340,
          discountPct: 11,
          pricingMode: 'auto',
          sellMode: 'auto',
          isDisplayed: true,
          isPromoted: false,
          soldCount: 9,
          image: 'assets/images/products/suspension_shock.jpg',
          hasPhoto: true,
          hasVideo: false,
          hasWatermark: true,
          watermarkCode: 'KAFU-SCRAP-102',
          aiConditionCustomerOnly: 'مستعمل أصلي',
          aiHealthStatus: 'valid'
        },
        {
          id: 'scp-103',
          name: 'شمعة إضاءة ليد أمامية يمين',
          oem: 'PROTECTED-KAFU-26010',
          crossOems: [],
          carMake: 'نيسان',
          carModel: 'باترول',
          years: '2020 – 2024',
          catalogLocation: 'الإضاءة والواجهة الأمامية · يمين',
          merchantNote: 'مستودع الأنوار · صف 2 · خانة 7',
          quantity: 1,
          price: 1150,
          competitivePrice: 1050,
          discountPct: 9,
          pricingMode: 'auto',
          sellMode: 'auto',
          isDisplayed: true,
          isPromoted: false,
          soldCount: 6,
          image: 'assets/images/products/headlight_led.jpg',
          hasPhoto: true,
          hasVideo: true,
          hasWatermark: true,
          watermarkCode: 'KAFU-SCRAP-103',
          aiConditionCustomerOnly: 'مستعمل أصلي',
          aiHealthStatus: 'valid'
        },
        {
          id: 'scp-104',
          name: 'جيربوكس أوتوماتيك 6 سرعات',
          oem: 'PROTECTED-KAFU-35000',
          crossOems: [],
          carMake: 'هيونداي',
          carModel: 'سوناتا',
          years: '2020 – 2023',
          catalogLocation: 'ناقل الحركة والقير · أسفل الهيكل',
          merchantNote: 'ساحة 3 · لوحة ط ح ع 8810',
          quantity: 2,
          price: 3400,
          competitivePrice: 3150,
          discountPct: 7,
          pricingMode: 'manual',
          sellMode: 'manual',
          isDisplayed: false,
          isPromoted: false,
          soldCount: 3,
          image: 'assets/images/welcome-gear.jpg',
          hasPhoto: true,
          hasVideo: false,
          hasWatermark: true,
          watermarkCode: 'KAFU-SCRAP-104',
          aiConditionCustomerOnly: 'مستعمل تجاري',
          aiHealthStatus: 'valid'
        }
      ];
    }

    return [
      {
        id: 'new-101',
        name: 'فحمات فرامل أمامية سيراميك',
        oem: '04465-33480',
        crossOems: ['04465-02220', '04465-06100', '04465-AZ001'],
        carMake: 'تويوتا',
        carModel: 'كامري',
        years: '2018 – 2025',
        catalogLocation: 'نظام الفرامل · المحور الأمامي (لوحة 43-01)',
        merchantNote: 'صف A · رف 08',
        quantity: 28,
        price: 195,
        competitivePrice: 175,
        discountPct: 10,
        pricingMode: 'auto',
        sellMode: 'auto',
        isDisplayed: true,
        isPromoted: true,
        soldCount: 34,
        image: 'assets/images/products/part_brake_pads.jpg',
        hasPhoto: true,
        hasWatermark: false
      },
      {
        id: 'new-102',
        name: 'طقم مكبس محرك كامل ستاندر',
        oem: 'OP010-13101',
        crossOems: ['13101-25030', '13101-25031'],
        carMake: 'تويوتا',
        carModel: 'كامري / راف 4',
        years: '2020 – 2025',
        catalogLocation: 'كتلة المحرك · البساتم والذراع (لوحة 13-01)',
        merchantNote: 'صف B · رف 14',
        quantity: 14,
        price: 480,
        competitivePrice: 445,
        discountPct: 7,
        pricingMode: 'auto',
        sellMode: 'auto',
        isDisplayed: true,
        isPromoted: false,
        soldCount: 16,
        image: 'assets/images/products/part_piston.jpg',
        hasPhoto: true,
        hasWatermark: false
      },
      {
        id: 'new-103',
        name: 'فلتر زيت محرك أصلي وكالة',
        oem: '04152-YZZA1',
        crossOems: ['04152-31090', '90915-YZZD1'],
        carMake: 'تويوتا',
        carModel: 'كامري / هايلاندر',
        years: '2018 – 2025',
        catalogLocation: 'نظام التزييت · فلتر الزيت (لوحة 15-02)',
        merchantNote: 'صف C · درج 02',
        quantity: 65,
        price: 38,
        competitivePrice: 32,
        discountPct: 16,
        pricingMode: 'auto',
        sellMode: 'auto',
        isDisplayed: true,
        isPromoted: false,
        soldCount: 92,
        image: 'assets/images/products/synthetic_oil.jpg',
        hasPhoto: true,
        hasWatermark: false
      },
      {
        id: 'new-104',
        name: 'مساعدات هيدروليك أمامية طقم',
        oem: 'GHP9-34-700',
        crossOems: ['GHP9-34-900', 'KD35-34-700C'],
        carMake: 'مازدا',
        carModel: 'مازدا 6',
        years: '2018 – 2024',
        catalogLocation: 'التعليق الأمامي · ممتص الصدمات (لوحة 34-00)',
        merchantNote: 'صف D · أرضية 04',
        quantity: 6,
        price: 750,
        competitivePrice: 690,
        discountPct: 8,
        pricingMode: 'manual',
        sellMode: 'manual',
        isDisplayed: true,
        isPromoted: true,
        soldCount: 11,
        image: 'assets/images/products/suspension_shock.jpg',
        hasPhoto: true,
        hasWatermark: false
      },
      {
        id: 'new-105',
        name: 'دينمو كهرباء 130 أمبير دينسو',
        oem: '27060-0V210',
        crossOems: ['27060-0V220', '104210-1240'],
        carMake: 'تويوتا',
        carModel: 'كامري',
        years: '2018 – 2024',
        catalogLocation: 'الشحن والكهرباء · المولد (لوحة 19-03)',
        merchantNote: 'صف A · خزانة 05',
        quantity: 5,
        price: 680,
        competitivePrice: 640,
        discountPct: 6,
        pricingMode: 'manual',
        sellMode: 'manual',
        isDisplayed: false,
        isPromoted: false,
        soldCount: 8,
        image: 'assets/images/products/part_alternator.jpg',
        hasPhoto: true,
        hasWatermark: false
      }
    ];
  },

  getCatalog() {
    const info = this.getRoleInfo();
    const key = info.isScrap ? this.CATALOG_SCRAP_KEY : this.CATALOG_NEW_KEY;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const seed = this.getDefaultCatalog(info.isScrap);
        this.saveCatalog(seed);
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      return this.getDefaultCatalog(info.isScrap);
    }
  },

  saveCatalog(items) {
    const info = this.getRoleInfo();
    const key = info.isScrap ? this.CATALOG_SCRAP_KEY : this.CATALOG_NEW_KEY;
    localStorage.setItem(key, JSON.stringify(items));
  },

  // ---------------------------------------------------------------------------
  // 3. بيانات الطلبات الواردة بمراحل التجهيز (بدون إرجاع وبدون تعدد بائعين)
  // ---------------------------------------------------------------------------
  getDefaultOrders(isScrap) {
    if (isScrap) {
      return [
        {
          id: 'ORD-9204',
          date: 'اليوم، 11:10 ص',
          sellType: 'auto',
          pricingType: 'auto',
          acceptedAtYourPrice: 340,
          itemLocationNote: 'رف التجميع B · لوحة ك م ن 2201',
          customer: {
            name: 'مركز صيانة النخبة (م. سامي)',
            city: 'الرياض',
            district: 'الصناعية القديمة',
            pickupType: 'courier'
          },
          car: {
            make: 'مازدا',
            model: 'مازدا 6',
            year: '2021',
            vin: 'JM1GL1U58M1209184'
          },
          part: {
            name: 'مساعد أمامي هيدروليك نظيف',
            oem: 'PROTECTED-KAFU-48510',
            catalogSection: 'نظام التعليق الأمامي · يمين/يسار',
            catalogDiagramCode: 'FIG-34-SUSP',
            quantity: 1,
            unitPrice: 340,
            discountPct: 11,
            kafuFee: 17,
            netMerchant: 323,
            total: 340
          },
          prepStage: 1, // 1: جديد -> 2: جهز الطلب -> 3: العلامة المائية -> 4: بانتظار المندوب -> 5: تم التسليم
          merchantPhotoUrl: '',
          courierMatchPhotoUrl: '',
          aiMatchScore: null,
          aiPartValidity: 'pending',
          watermarkCode: 'WM-9204-HAER',
          courier: null
        },
        {
          id: 'ORD-9198',
          date: 'اليوم، 10:05 ص',
          sellType: 'manual',
          pricingType: 'manual',
          acceptedAtYourPrice: 1050,
          itemLocationNote: 'مستودع الأنوار · صف 2 · خانة 7',
          customer: {
            name: 'عبدالله السبيعي',
            city: 'الرياض',
            district: 'حي الصحافة',
            pickupType: 'branch_pickup'
          },
          car: {
            make: 'نيسان',
            model: 'باترول',
            year: '2023',
            vin: 'JN8AY2NY8P9201945'
          },
          part: {
            name: 'شمعة إضاءة ليد أمامية يمين',
            oem: 'PROTECTED-KAFU-26010',
            catalogSection: 'الإضاءة والواجهة الأمامية · يمين',
            catalogDiagramCode: 'FIG-26-LAMP',
            quantity: 1,
            unitPrice: 1050,
            discountPct: 9,
            kafuFee: 52.5,
            netMerchant: 997.5,
            total: 1050
          },
          prepStage: 3, // جاهز للتسليم وبانتظار المندوب أو العميل
          merchantPhotoUrl: 'assets/images/products/headlight_led.jpg',
          courierMatchPhotoUrl: 'assets/images/products/headlight_led.jpg',
          aiMatchScore: 99.3,
          aiPartValidity: 'sound',
          watermarkCode: 'WM-9198-HAER',
          courier: {
            name: 'كابتن فهد الدوسري',
            phone: '0539871234',
            vehicle: 'تويوتا هايلوكس 2023 - أ ب د 4821',
            eta: 'خلال 9 دقائق',
            pickupOtp: '4920'
          }
        },
        {
          id: 'ORD-9180',
          date: 'أمس، 04:15 م',
          sellType: 'auto',
          pricingType: 'auto',
          acceptedAtYourPrice: 6350,
          itemLocationNote: 'ساحة 1 · سيارة لوحة ر س د 4910 · صف 3',
          customer: {
            name: 'ورشة العزم الحديثة',
            city: 'الرياض',
            district: 'مخرج 18',
            pickupType: 'courier'
          },
          car: {
            make: 'تويوتا',
            model: 'كامري',
            year: '2022',
            vin: '4T1B11HK2NU109283'
          },
          part: {
            name: 'مكينة كاملة مع الضفيرة (محرك 2.5L)',
            oem: 'PROTECTED-KAFU-13101',
            catalogSection: 'مجموعة المحرك الرئيسي · القسم الأمامي',
            catalogDiagramCode: 'FIG-11-ENG',
            quantity: 1,
            unitPrice: 6350,
            discountPct: 7,
            kafuFee: 317.5,
            netMerchant: 6032.5,
            total: 6350
          },
          prepStage: 5,
          merchantPhotoUrl: 'assets/images/products/part_piston.jpg',
          courierMatchPhotoUrl: 'assets/images/products/part_piston.jpg',
          aiMatchScore: 99.8,
          aiPartValidity: 'sound',
          watermarkCode: 'WM-9180-HAER',
          courier: {
            name: 'كابتن أحمد القحطاني',
            phone: '0551234567',
            vehicle: 'دينا نقل ثقيل - ق ح ط 7788',
            eta: 'تم التسليم ✓',
            pickupOtp: '7102'
          }
        }
      ];
    }

    return [
      {
        id: 'ORD-8921',
        date: 'اليوم، 10:45 ص',
        sellType: 'auto',
        pricingType: 'auto',
        acceptedAtYourPrice: 175,
        itemLocationNote: 'صف A · رف 08',
        customer: {
          name: 'عبدالله السبيعي',
          city: 'الرياض',
          district: 'حي الصحافة',
          pickupType: 'courier'
        },
        car: {
          make: 'تويوتا',
          model: 'كامري',
          year: '2023',
          vin: '4T1B11HK5SU892014'
        },
        part: {
          name: 'فحمات فرامل أمامية سيراميك',
          oem: '04465-33480',
          crossOems: ['04465-02220', '04465-06100', '04465-AZ001'],
          catalogSection: 'نظام الفرامل · المحور الأمامي (لوحة 43-01)',
          catalogDiagramCode: 'FIG-43-BRK',
          quantity: 1,
          unitPrice: 175,
          discountPct: 10,
          kafuFee: 8.75,
          netMerchant: 166.25,
          total: 175
        },
        prepStage: 1,
        watermarkCode: 'WM-8921-KAFU',
        courier: null
      },
      {
        id: 'ORD-8918',
        date: 'اليوم، 09:30 ص',
        sellType: 'manual',
        pricingType: 'manual',
        acceptedAtYourPrice: 445,
        itemLocationNote: 'صف B · رف 14',
        customer: {
          name: 'سالم الشمري (ورشة الأمل)',
          city: 'الرياض',
          district: 'حي السليمانية',
          pickupType: 'courier'
        },
        car: {
          make: 'تويوتا',
          model: 'كامري',
          year: '2022',
          vin: '4T1B11HK2NU109287'
        },
        part: {
          name: 'طقم مكبس محرك كامل ستاندر',
          oem: 'OP010-13101',
          crossOems: ['13101-25030', '13101-25031'],
          catalogSection: 'كتلة المحرك · البساتم والذراع (لوحة 13-01)',
          catalogDiagramCode: 'FIG-13-ENG',
          quantity: 1,
          unitPrice: 445,
          discountPct: 7,
          kafuFee: 22.25,
          netMerchant: 422.75,
          total: 445
        },
        prepStage: 3, // جاهز للتسليم وبانتظار المندوب (مثال للتوازي)
        watermarkCode: 'WM-8918-KAFU',
        courier: {
          name: 'كابتن فهد الدوسري',
          phone: '0539871234',
          vehicle: 'تويوتا يارس 2023 - أ ب د 4821',
          eta: 'خلال 11 دقيقة',
          pickupOtp: '8831'
        }
      },
      {
        id: 'ORD-8915',
        date: 'اليوم، 08:15 ص',
        sellType: 'auto',
        pricingType: 'auto',
        acceptedAtYourPrice: 690,
        itemLocationNote: 'صف D · أرضية 04',
        customer: {
          name: 'سعد الغامدي',
          city: 'الرياض',
          district: 'حي الملقا',
          pickupType: 'branch_pickup'
        },
        car: {
          make: 'مازدا',
          model: 'مازدا 6',
          year: '2020',
          vin: 'JM1GL1U54L1309821'
        },
        part: {
          name: 'مساعدات هيدروليك أمامية طقم',
          oem: 'GHP9-34-700',
          crossOems: ['GHP9-34-900', 'KD35-34-700C'],
          catalogSection: 'التعليق الأمامي · ممتص الصدمات (لوحة 34-00)',
          catalogDiagramCode: 'FIG-34-SUSP',
          quantity: 1,
          unitPrice: 690,
          discountPct: 8,
          kafuFee: 34.5,
          netMerchant: 655.5,
          total: 690
        },
        prepStage: 2, // في مرحلة العلامة المائية
        watermarkCode: 'WM-8915-KAFU',
        courier: null
      },
      {
        id: 'ORD-8889',
        date: 'أمس، 04:30 م',
        sellType: 'auto',
        pricingType: 'auto',
        acceptedAtYourPrice: 320,
        itemLocationNote: 'صف C · درج 02',
        customer: {
          name: 'فهد العنزي',
          city: 'الرياض',
          district: 'حي النرجس',
          pickupType: 'courier'
        },
        car: {
          make: 'تويوتا',
          model: 'كامري',
          year: '2024',
          vin: '4T1B11HK9RU442019'
        },
        part: {
          name: 'فلتر زيت محرك أصلي وكالة (طقم صيانة)',
          oem: '04152-YZZA1',
          crossOems: ['04152-31090', '90915-YZZD1'],
          catalogSection: 'نظام التزييت · فلتر الزيت (لوحة 15-02)',
          catalogDiagramCode: 'FIG-15-OIL',
          quantity: 4,
          unitPrice: 80,
          discountPct: 16,
          kafuFee: 16,
          netMerchant: 304,
          total: 320
        },
        prepStage: 5,
        watermarkCode: 'WM-8889-KAFU',
        courier: {
          name: 'كابتن سلطان العتيبي',
          phone: '0503344556',
          vehicle: 'كيا ريو 2021 - د ل ط 3319',
          eta: 'تم التسليم ✓',
          pickupOtp: '3302'
        }
      }
    ];
  },

  getOrders() {
    const info = this.getRoleInfo();
    const key = info.isScrap ? this.ORDERS_SCRAP_KEY : this.ORDERS_NEW_KEY;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const seed = this.getDefaultOrders(info.isScrap);
        this.saveOrders(seed);
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      return this.getDefaultOrders(info.isScrap);
    }
  },

  saveOrders(orders) {
    const info = this.getRoleInfo();
    const key = info.isScrap ? this.ORDERS_SCRAP_KEY : this.ORDERS_NEW_KEY;
    localStorage.setItem(key, JSON.stringify(orders));
  },

  // ---------------------------------------------------------------------------
  // 4. البلاغات للإدارة والمساعدة
  // ---------------------------------------------------------------------------
  getAdminReports() {
    try {
      const raw = localStorage.getItem(this.REPORTS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      {
        id: 'RPT-402',
        type: 'دعم فني',
        subject: 'تحديث إحداثيات الخريطة لنقطة تسليم الكابتن',
        status: 'تمت المعالجة ✓',
        date: 'أمس، 03:10 م',
        reply: 'تم اعتماد نقطة الاستلام الجديدة وتحديثها لعملاء الاستلام من الفرع والمندوبين.'
      }
    ];
  },

  addAdminReport(type, subject, details) {
    const list = this.getAdminReports();
    list.unshift({
      id: 'RPT-' + Math.floor(100 + Math.random() * 899),
      type,
      subject,
      details,
      status: 'قيد المراجعة من الإدارة ⏳',
      date: 'الآن',
      reply: 'استلمت إدارة كفو بلاغك وسيتم الرد عليك خلال دقائق.'
    });
    localStorage.setItem(this.REPORTS_KEY, JSON.stringify(list));
    return list;
  },

  // ---------------------------------------------------------------------------
  // 5. بناء الهيدر والقائمة الجانبية والشريط السفلي العائم (مطابق لبوابة العميل)
  // ---------------------------------------------------------------------------
  mountChrome(activePage) {
    const info = this.getRoleInfo();
    const settings = this.getSettings();
    const orders = this.getOrders();
    const pendingCount = orders.filter(o => o.prepStage < 5).length;

    // 1. حقن الـ Blobs في الخلفية إذا لم تكن موجودة
    if (!document.querySelector('.bg-blobs')) {
      document.body.insertAdjacentHTML(
        'afterbegin',
        `<div class="bg-blobs"><div class="blob blob-1"></div><div class="blob blob-2"></div><div class="blob blob-3"></div></div>`
      );
    }

    // 2. حقن الهيرو العلوي داخل .app-container
    const container = document.querySelector('.app-container');
    if (container && !document.getElementById('merchantHeroMount')) {
      const heroHtml = `
        <header class="merchant-hero-card ${info.isScrap ? 'scrap-theme' : ''}" id="merchantHeroMount">
          <svg class="hero-watermark" viewBox="0 0 100 100" fill="currentColor">
            <path d="M50 35a15 15 0 1 0 0 30 15 15 0 0 0 0-30zm0 10a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>
            <path d="M85 45h-6.2a34.8 34.8 0 0 0-4-9.6l4.4-4.4a3 3 0 0 0 0-4.2l-7-7a3 3 0 0 0-4.2 0l-4.4 4.4a34.8 34.8 0 0 0-9.6-4V15a3 3 0 0 0-3-3h-10a3 3 0 0 0-3 3v6.2a34.8 34.8 0 0 0-9.6 4l-4.4-4.4a3 3 0 0 0-4.2 0l-7 7a3 3 0 0 0 0 4.2l4.4 4.4a34.8 34.8 0 0 0-4 9.6H15a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h6.2a34.8 34.8 0 0 0 4 9.6l-4.4 4.4a3 3 0 0 0 0 4.2l7 7a3 3 0 0 0 4.2 0l4.4-4.4a34.8 34.8 0 0 0 9.6 4V85a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6.2a34.8 34.8 0 0 0 9.6-4l4.4 4.4a3 3 0 0 0 4.2 0l7-7a3 3 0 0 0 0-4.2l-4.4-4.4a34.8 34.8 0 0 0 4-9.6H85a3 3 0 0 0 3-3V48a3 3 0 0 0-3-3z"/>
          </svg>

          <div class="hero-top-bar">
            <div style="display: flex; align-items: center; gap: 10px;">
              <button type="button" class="btn-icon-glass" onclick="KafuMerchantPortal.openDrawer()" title="القائمة والأقسام" aria-label="القائمة">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
              <a href="merchant-verification.html" class="hero-user-profile" title="ملف المتجر والتوثيق">
                <div class="hero-user-avatar-wrap" style="width: 42px; height: 42px;">
                  <img src="assets/images/avatar.jpg" alt="صورة الحساب" class="hero-user-avatar">
                  <span class="hero-user-status-dot"></span>
                </div>
              </a>
            </div>

            <div class="hero-actions">
              <button type="button" class="btn-icon-glass" onclick="KafuMerchantPortal.openMapQuickModal()" title="موقع الفرع على الخريطة (${settings.mapMode === 'mobile' ? 'متحرك' : 'ثابت'})">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              </button>
              <button type="button" class="btn-icon-glass" onclick="KafuMerchantPortal.openCatalogModal()" title="فتح الكتالوج الرسمي">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>
              </button>
              <a href="merchant-wallet.html#reports" class="btn-icon-glass" title="رفع بلاغ للإدارة والمساعدة">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </a>
            </div>
          </div>

          <div>
            <div style="font-size: 0.75rem; opacity: 0.88;">أهلاً بك، ${info.personName}</div>
            <h1 class="merchant-hero-title">${info.storeName}</h1>
          </div>

          <div class="hero-pills-row">
            <span class="hero-mode-pill" onclick="KafuMerchantPortal.openDrawer()">
              <span>${info.isScrap ? '♻️' : '🏬'}</span>
              <span>${info.roleTitle}</span>
            </span>

            <button type="button" class="hero-mode-pill" onclick="KafuMerchantPortal.openPricingSellModeModal()">
              <span>${settings.sellMode === 'auto' ? '⚡ بيع تلقائي' : '✋ بيع يدوي'}</span>
              <span>·</span>
              <span>${settings.pricingMode === 'auto' ? 'تسعير تلقائي' : 'تسعير يدوي'}</span>
            </button>

            <button type="button" class="hero-mode-pill" onclick="KafuMerchantPortal.openMapQuickModal()">
              <span>📍 ${settings.mapMode === 'mobile' ? 'موقع متحرك GPS' : 'موقع ثابت'}</span>
            </button>
          </div>
        </header>
      `;
      container.insertAdjacentHTML('afterbegin', heroHtml);
    }

    // 3. حقن القائمة الجانبية (Drawer)
    if (!document.getElementById('merchantDrawerBackdrop')) {
      const drawerHtml = `
        <div class="merchant-drawer-backdrop" id="merchantDrawerBackdrop" onclick="if(event.target.id==='merchantDrawerBackdrop') KafuMerchantPortal.closeDrawer()">
          <aside class="merchant-drawer-panel">
            <div style="background: ${info.isScrap ? 'linear-gradient(135deg, #1E293B 0%, #D97706 120%)' : 'var(--gradient-hero)'}; color: #FFF; padding: 20px 18px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <span style="font-size: 0.76rem; background: rgba(255,255,255,0.22); padding: 3px 10px; border-radius: 999px; font-weight: 700;">${info.badge}</span>
                <button type="button" onclick="KafuMerchantPortal.closeDrawer()" style="background: rgba(255,255,255,0.2); color: #FFF; width: 32px; height: 32px; border-radius: 50%; font-weight: 800;">✕</button>
              </div>
              <div style="font-size: 1.05rem; font-weight: 800;">${info.storeName}</div>
              <div style="font-size: 0.78rem; opacity: 0.9; margin-top: 2px;">${info.personName} · حساب بائع واحد (بدون تعدد بائعين)</div>
            </div>

            <div style="padding: 12px; display: flex; flex-direction: column; gap: 6px;">
              <a href="merchant-orders.html" style="display:flex; align-items:center; justify-content:space-between; padding:11px 12px; border-radius:12px; background:${activePage==='orders'?'#EFF6FF':'#F8FAFC'}; color:#0F172A; font-weight:700; font-size:0.86rem;">
                <span>📥 شاشة الاستقبال والطلبات</span>
                <span style="background:#0A6CFF; color:#FFF; font-size:0.72rem; padding:2px 8px; border-radius:999px;">${pendingCount}</span>
              </a>
              <a href="merchant-inventory.html" style="display:flex; align-items:center; justify-content:space-between; padding:11px 12px; border-radius:12px; background:${activePage==='inventory'?'#EFF6FF':'#F8FAFC'}; color:#0F172A; font-weight:700; font-size:0.86rem;">
                <span>📊 عروضنا وقائمة الأسهم (عرض التاجر)</span>
                <span>←</span>
              </a>
              <a href="merchant-upload.html" style="display:flex; align-items:center; justify-content:space-between; padding:11px 12px; border-radius:12px; background:${activePage==='upload'?'#EFF6FF':'#F8FAFC'}; color:#0F172A; font-weight:700; font-size:0.86rem;">
                <span>📷 رفع القطع والماسح ${info.allowXlBulk ? 'وكتالوج XL' : '(بدون كرتون)'}</span>
                <span>←</span>
              </a>
              <a href="merchant-wallet.html" style="display:flex; align-items:center; justify-content:space-between; padding:11px 12px; border-radius:12px; background:${activePage==='wallet'?'#EFF6FF':'#F8FAFC'}; color:#0F172A; font-weight:700; font-size:0.86rem;">
                <span>💰 نتاج البيع، المحفظة والترويج</span>
                <span>←</span>
              </a>
              <a href="merchant-verification.html" style="display:flex; align-items:center; justify-content:space-between; padding:11px 12px; border-radius:12px; background:${activePage==='verification'?'#EFF6FF':'#F8FAFC'}; color:#0F172A; font-weight:700; font-size:0.86rem;">
                <span>📍 الخريطة، الملاحظات والتوثيق</span>
                <span>←</span>
              </a>

              <div style="border-top: 1px solid #E2E8F0; margin: 8px 0;"></div>
              <div style="font-size: 0.74rem; font-weight: 800; color: #64748B; padding: 0 6px;">معاينة الأدوار الأخرى:</div>
              <button type="button" onclick="KafuMerchantPortal.switchRoleAndReload('merchant_new')" style="text-align:right; padding:9px 12px; border-radius:10px; background:${info.roleId==='merchant_new'?'#DBEAFE':'#FFFFFF'}; border:1px solid #E2E8F0; font-size:0.8rem; font-weight:700;">🏬 تاجر قطع غيار جديدة</button>
              <button type="button" onclick="KafuMerchantPortal.switchRoleAndReload('merchant_scrap')" style="text-align:right; padding:9px 12px; border-radius:10px; background:${info.roleId==='merchant_scrap'?'#FEF3C7':'#FFFFFF'}; border:1px solid #E2E8F0; font-size:0.8rem; font-weight:700;">♻️ تاجر تشليح ومستعمل</button>
              <button type="button" onclick="KafuMerchantPortal.switchRoleAndReload('rep_oem')" style="text-align:right; padding:9px 12px; border-radius:10px; background:${info.roleId==='rep_oem'?'#DBEAFE':'#FFFFFF'}; border:1px solid #E2E8F0; font-size:0.8rem; font-weight:700;">💼 مندوب مبيعات قطع جديدة</button>
              <button type="button" onclick="KafuMerchantPortal.switchRoleAndReload('rep_scrap')" style="text-align:right; padding:9px 12px; border-radius:10px; background:${info.roleId==='rep_scrap'?'#FEF3C7':'#FFFFFF'}; border:1px solid #E2E8F0; font-size:0.8rem; font-weight:700;">🛠️ مندوب مبيعات تشاليح</button>

              <div style="border-top: 1px solid #E2E8F0; margin: 8px 0;"></div>
              <a href="welcome.html" style="text-align:center; padding:10px; border-radius:12px; background:#FEF2F2; color:#DC2626; font-weight:800; font-size:0.82rem;">تسجيل الخروج / تغيير البوابة</a>
            </div>
          </aside>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', drawerHtml);
    }

    // 4. حقن شريط التنقل السفلي العائم المطابق لبوابة العميل
    if (!document.querySelector('.bottom-nav-wrap')) {
      const navHtml = `
        <div class="bottom-nav-wrap">
          <nav class="merchant-bottom-nav" aria-label="تنقل التاجر">
            <a href="merchant-orders.html" class="merchant-nav-tab ${activePage === 'orders' ? 'active' : ''}">
              ${pendingCount > 0 ? `<span class="merchant-nav-badge" id="navOrdersBadge">${pendingCount}</span>` : ''}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              <span>الاستقبال</span>
            </a>

            <a href="merchant-inventory.html" class="merchant-nav-tab ${activePage === 'inventory' ? 'active' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              <span>عروضنا</span>
            </a>

            <a href="merchant-upload.html" class="merchant-nav-tab ${activePage === 'upload' ? 'active' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              <span>رفع قطع</span>
            </a>

            <a href="merchant-wallet.html" class="merchant-nav-tab ${activePage === 'wallet' ? 'active' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
              <span>الحساب</span>
            </a>

            <a href="merchant-verification.html" class="merchant-nav-tab ${activePage === 'verification' ? 'active' : ''}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>الموقع</span>
            </a>
          </nav>
        </div>

        <button type="button" class="ai-floating-chat-btn" onclick="KafuMerchantPortal.openMerchantAiAssistant()" title="مساعد كفو AI للتاجر">
          <div class="ai-floating-chat-icon">
            <span class="ai-floating-pulse"></span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/></svg>
          </div>
          <span class="ai-floating-label">مساعد AI</span>
        </button>
      `;
      document.body.insertAdjacentHTML('beforeend', navHtml);
    }
  },

  refreshBadges() {
    const orders = this.getOrders();
    const pending = orders.filter(o => o.prepStage < 5).length;
    const badge = document.getElementById('navOrdersBadge');
    if (badge) {
      badge.textContent = pending;
      badge.style.display = pending > 0 ? 'flex' : 'none';
    }
  },

  openDrawer() {
    document.getElementById('merchantDrawerBackdrop')?.classList.add('active');
  },

  closeDrawer() {
    document.getElementById('merchantDrawerBackdrop')?.classList.remove('active');
  },

  switchRoleAndReload(roleId) {
    if (window.KafuStore && KafuStore.setRole) {
      KafuStore.setRole(roleId);
    } else {
      localStorage.setItem('kafu_user_role', roleId);
    }
    window.__kafu_force_role = null;
    this.closeDrawer();
    window.location.reload();
  },

  // ---------------------------------------------------------------------------
  // 6. نافذة تبديل وضع البيع والتسعير (تلقائي / يدوي)
  // ---------------------------------------------------------------------------
  openPricingSellModeModal() {
    const s = this.getSettings();
    const modal = `
      <div class="solid-modal-backdrop" id="kafuPortalModal" onclick="if(event.target.id==='kafuPortalModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:1.05rem;">إعدادات البيع والتسعير التلقائي / اليدوي</strong>
            <button type="button" onclick="document.getElementById('kafuPortalModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:14px; padding:12px;">
            <strong style="font-size:0.86rem; display:block; margin-bottom:8px;">١. نمط البيع في شاشة الاستقبال:</strong>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <button type="button" onclick="KafuMerchantPortal.updateModeSetting('sellMode','auto')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.sellMode==='auto'?'#0A6CFF':'#CBD5E1'}; background:${s.sellMode==='auto'?'#EFF6FF':'#FFF'}; font-weight:800; font-size:0.82rem; color:${s.sellMode==='auto'?'#0A6CFF':'#475569'};">⚡ بيع تلقائي فوري</button>
              <button type="button" onclick="KafuMerchantPortal.updateModeSetting('sellMode','manual')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.sellMode==='manual'?'#0A6CFF':'#CBD5E1'}; background:${s.sellMode==='manual'?'#EFF6FF':'#FFF'}; font-weight:800; font-size:0.82rem; color:${s.sellMode==='manual'?'#0A6CFF':'#475569'};">✋ بيع يدوي بمراجعة</button>
            </div>
          </div>

          <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:14px; padding:12px;">
            <strong style="font-size:0.86rem; display:block; margin-bottom:8px;">٢. خيار التسعير:</strong>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <button type="button" onclick="KafuMerchantPortal.updateModeSetting('pricingMode','auto')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.pricingMode==='auto'?'#16A34A':'#CBD5E1'}; background:${s.pricingMode==='auto'?'#F0FDF4':'#FFF'}; font-weight:800; font-size:0.82rem; color:${s.pricingMode==='auto'?'#15803D':'#475569'};">🤖 تسعير تلقائي (سوق كفو)</button>
              <button type="button" onclick="KafuMerchantPortal.updateModeSetting('pricingMode','manual')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.pricingMode==='manual'?'#16A34A':'#CBD5E1'}; background:${s.pricingMode==='manual'?'#F0FDF4':'#FFF'}; font-weight:800; font-size:0.82rem; color:${s.pricingMode==='manual'?'#15803D':'#475569'};">✏️ تسعير يدوي حر</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('kafuPortalModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  updateModeSetting(field, value) {
    const s = this.getSettings();
    s[field] = value;
    this.saveSettings(s);
    document.getElementById('kafuPortalModal')?.remove();
    if (window.KafuApp) KafuApp.showToast('تم تحديث إعدادات البيع والتسعير بنجاح ✓');
    setTimeout(() => window.location.reload(), 300);
  },

  // ---------------------------------------------------------------------------
  // 7. نافذة الكتالوج التفاعلي للمركبة ورقم الهيكل (Open OEM Catalog)
  // ---------------------------------------------------------------------------
  openCatalogModal(vin = '4T1B11HK5SU892014', carTitle = 'تويوتا كامري 2023', highlightPart = '') {
    const info = this.getRoleInfo();
    const sections = [
      {
        code: 'FIG-13-ENG',
        name: 'مجموعة المحرك والبساتم',
        part: 'طقم مكبس محرك كامل ستاندر',
        oem: 'OP010-13101',
        alts: '13101-25030 · 13101-25031',
        pos: 'كتلة المحرك · الوسط الأمامي'
      },
      {
        code: 'FIG-43-BRK',
        name: 'نظام الفرامل والهوبات',
        part: 'فحمات فرامل أمامية سيراميك',
        oem: '04465-33480',
        alts: '04465-02220 · 04465-06100',
        pos: 'المحور الأمامي · الكاليبر الأيمن والأيسر'
      },
      {
        code: 'FIG-34-SUSP',
        name: 'نظام التعليق والمساعدات',
        part: 'مساعد أمامي هيدروليك',
        oem: 'GHP9-34-700',
        alts: 'GHP9-34-900 · KD35-34-700C',
        pos: 'نظام التعليق الأمامي · يمين/يسار'
      },
      {
        code: 'FIG-26-LAMP',
        name: 'الإنارة والواجهة الأمامية',
        part: 'شمعة إضاءة ليد أمامية يمين',
        oem: '26010-6GM0A',
        alts: '26010-6GM0B',
        pos: 'الرفرف الأمامي يمين'
      }
    ];

    const modal = `
      <div class="solid-modal-backdrop" id="kafuCatalogModal" onclick="if(event.target.id==='kafuCatalogModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:10px;">
            <div>
              <strong style="font-size:1.05rem; color:#0A2540;">📖 كتالوج المصنع ومطابقة الهيكل</strong>
              <div style="font-size:0.75rem; color:#64748B;">${carTitle} · <span class="ltr" style="font-family:monospace; color:#0A6CFF; font-weight:700;">VIN: ${vin || 'غير محدد'}</span></div>
            </div>
            <button type="button" onclick="document.getElementById('kafuCatalogModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          ${info.hideOem ? `
            <div style="background:#FEF3C7; border:1px solid #FDE68A; border-radius:12px; padding:9px 12px; font-size:0.76rem; color:#92400E; font-weight:700;">
              🔒 وضع التشليح: أرقام القطع الأصلية (OEM) محجوبة هنا وتُدار في شاشة تحكم كفو فقط؛ يظهر لك اسم القطعة وموقعها بالكتالوج ومواصفات السيارة.
            </div>
          ` : ''}

          <!-- مخطط هندسي توضيحي للقطعة في الكتالوج -->
          <div style="background:linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%); color:#FFF; border-radius:16px; padding:14px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div>
              <span style="font-size:0.7rem; background:rgba(56,189,248,0.25); color:#7DD3FC; padding:2px 8px; border-radius:6px; font-weight:700;">مخطط التجميع التفاعلي</span>
              <div style="font-size:0.95rem; font-weight:800; margin-top:4px;">${highlightPart || 'تحديد موقع القطعة في الهيكل'}</div>
              <div style="font-size:0.74rem; opacity:0.85; margin-top:2px;">مطابقة كفو الذكية للكتالوج الرسمي 100%</div>
            </div>
            <svg width="58" height="58" viewBox="0 0 64 64" fill="none" stroke="#38BDF8" stroke-width="2">
              <rect x="8" y="18" width="48" height="28" rx="8"/>
              <circle cx="20" cy="46" r="6" fill="#0F172A"/>
              <circle cx="44" cy="46" r="6" fill="#0F172A"/>
              <path d="M18 18 L24 10 H40 L46 18"/>
              <circle cx="32" cy="30" r="4" stroke="#22C55E"/>
            </svg>
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            ${sections.map(sec => `
              <div style="background:#F8FAFC; border:1.5px solid ${highlightPart && sec.part.includes(highlightPart.slice(0, 6)) ? '#0A6CFF' : '#E2E8F0'}; border-radius:14px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:0.86rem; color:#0F172A;">${sec.part}</strong>
                  <span style="font-size:0.7rem; background:#E2E8F0; color:#334155; padding:2px 6px; border-radius:6px; font-family:monospace;">${sec.code}</span>
                </div>
                <div style="font-size:0.75rem; color:#475569; margin-top:3px;">📍 الموقع في الكتالوج: <strong>${sec.pos}</strong> (${sec.name})</div>
                ${!info.hideOem ? `
                  <div style="font-size:0.74rem; color:#0A6CFF; font-family:monospace; font-weight:800; margin-top:4px;">
                    OEM: ${sec.oem} <span style="color:#64748B; font-weight:600;">· بدائل: ${sec.alts}</span>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    document.getElementById('kafuCatalogModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  // ---------------------------------------------------------------------------
  // 8. خريطة الموقع (ثابت أو متحرك) وملاحظة الصف / اللوحة
  // ---------------------------------------------------------------------------
  openMapQuickModal() {
    const s = this.getSettings();
    const modal = `
      <div class="solid-modal-backdrop" id="kafuMapModal" onclick="if(event.target.id==='kafuMapModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:10px;">
            <div>
              <strong style="font-size:1.05rem;">📍 موقع الاستلام على الخريطة (ثابت / متحرك)</strong>
              <div style="font-size:0.74rem; color:#64748B;">يظهر لمندوبي التوصيل وللعميل عند الاستلام من الفرع</div>
            </div>
            <button type="button" onclick="document.getElementById('kafuMapModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>

          <div style="background:linear-gradient(135deg,#E0F2FE 0%,#DCFCE7 100%); border:1.5px solid #93C5FD; border-radius:16px; padding:14px; position:relative; overflow:hidden;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="background:#0A6CFF; color:#FFF; font-size:0.72rem; font-weight:800; padding:3px 9px; border-radius:999px;">
                ${s.mapMode === 'mobile' ? '📡 موقع متحرك GPS حي' : '🏢 موقع فرع/ساحة ثابت'}
              </span>
              <span style="font-family:monospace; font-size:0.72rem; color:#1E3A8A;">${s.lat.toFixed(4)}, ${s.lng.toFixed(4)}</span>
            </div>
            <div style="font-weight:800; font-size:0.9rem; color:#0F172A;">${s.city} - ${s.district}</div>
            <div style="font-size:0.78rem; color:#334155;">${s.address}</div>
            <div style="margin-top:8px; font-size:0.74rem; color:#15803D; font-weight:700;">
              ✓ ظاهر لمندوب التوصيل ${s.allowBranchPickup ? 'وللعميل للاستلام من الفرع' : ''}
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button type="button" onclick="KafuMerchantPortal.setMapMode('fixed')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.mapMode==='fixed'?'#0A6CFF':'#CBD5E1'}; background:${s.mapMode==='fixed'?'#EFF6FF':'#FFF'}; font-weight:800; font-size:0.8rem;">🏢 موقع ثابت (فرع)</button>
            <button type="button" onclick="KafuMerchantPortal.setMapMode('mobile')" style="padding:10px; border-radius:12px; border:1.5px solid ${s.mapMode==='mobile'?'#16A34A':'#CBD5E1'}; background:${s.mapMode==='mobile'?'#F0FDF4':'#FFF'}; font-weight:800; font-size:0.8rem;">📡 موقع متحرك (GPS)</button>
          </div>

          <div>
            <label style="font-size:0.78rem; font-weight:700; color:#475569; display:block; margin-bottom:4px;">ملاحظتك الافتراضية لمكان القطعة (رقم لوحة / صف / رف):</label>
            <input type="text" id="quickMapNoteInput" value="${s.defaultNote}" class="form-input-clean">
          </div>

          <button type="button" class="btn-primary" style="height:44px;" onclick="
            const st = KafuMerchantPortal.getSettings();
            st.defaultNote = document.getElementById('quickMapNoteInput').value.trim() || st.defaultNote;
            KafuMerchantPortal.saveSettings(st);
            document.getElementById('kafuMapModal').remove();
            if(window.KafuApp) KafuApp.showToast('تم حفظ الموقع والملاحظة وتحديثها للمندوبين ✓');
            setTimeout(() => location.reload(), 300);
          ">حفظ وتحديث الموقع والملاحظة ✓</button>
        </div>
      </div>
    `;
    document.getElementById('kafuMapModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  },

  setMapMode(mode) {
    const s = this.getSettings();
    s.mapMode = mode;
    if (mode === 'mobile') {
      s.lat = 24.6425;
      s.lng = 46.7955;
    }
    this.saveSettings(s);
    this.openMapQuickModal();
  },

  // ---------------------------------------------------------------------------
  // 9. مساعد كفو AI للتاجر (فحص الهيكل، مطابقة الكتالوج، والتسعير المنافس)
  // ---------------------------------------------------------------------------
  openMerchantAiAssistant() {
    const info = this.getRoleInfo();
    const modal = `
      <div class="solid-modal-backdrop" id="kafuMerchantAiModal" onclick="if(event.target.id==='kafuMerchantAiModal') this.remove()">
        <div class="solid-modal-sheet">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #E2E8F0; padding-bottom:10px;">
            <strong style="font-size:1.05rem;">🤖 مساعد كفو AI للتاجر</strong>
            <button type="button" onclick="document.getElementById('kafuMerchantAiModal').remove()" style="font-size:1.2rem; color:#64748B;">✕</button>
          </div>
          <p style="font-size:0.82rem; color:#475569; line-height:1.5;">
            ${info.isScrap
              ? 'أهلاً بك! أقوم بفحص صلاحية القطع المصورة تلقائياً (ورفض أي قطعة عطلانة)، وتصنيفها للعميل بدون كشف رقم OEM.'
              : 'أهلاً بك! أدخل رقم الهيكل (VIN) أو اسم القطعة لمطابقة كتالوج المصنع واقتراح السعر المنافس الأسرع بيعاً.'}
          </p>
          <input type="text" id="merchantAiQueryInput" class="form-input-clean ltr" style="text-align:right;" placeholder="${info.isScrap ? 'مثال: مساعد أمامي مازدا 6 2021' : 'أدخل VIN أو كود OEM مثل 04465-33480'}">
          <div id="merchantAiResult" style="display:none; background:#F0FDF4; border:1px solid #86EFAC; border-radius:12px; padding:10px; font-size:0.8rem; color:#14532D;"></div>
          <button type="button" class="btn-primary" style="height:44px;" onclick="
            const q = document.getElementById('merchantAiQueryInput').value.trim() || 'تويوتا كامري 2023';
            const box = document.getElementById('merchantAiResult');
            box.style.display = 'block';
            box.innerHTML = '✓ تم فحص الطلب <strong>' + q + '</strong>: المطابقة 100%، السعر المنافس المقترح للظهور أولاً يحقق سرعة بيع +42%.';
          ">تحليل ومطابقة فورية ✨</button>
        </div>
      </div>
    `;
    document.getElementById('kafuMerchantAiModal')?.remove();
    document.body.insertAdjacentHTML('beforeend', modal);
  }
};

window.KafuMerchantPortal = KafuMerchantPortal;
