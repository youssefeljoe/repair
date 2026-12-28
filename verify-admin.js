/* ===== قسم التوثيق في لوحة الأدمن =====
   أربع ليستات: عملاء / فنيين / فنيين تابعين لمركز / مراكز.
   الليستة بتتبني من الجداول اللي فيها البيانات نفسها (customers و technicians و centers)
   وبتتجمع مع accounts اللي فيه علامة التوثيق — عشان مفيش حساب يغيب لو مش متسجل في accounts.
   كل صف بيقول سبب وجوده، وفيه زرار توثيق. */
(function () {
  var CSS = [
    '.vrf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 12px}',
    '.vrf-tab{padding:9px 16px;border:1.5px solid #E4DBF7;background:#fff;color:#2E115E;border-radius:999px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.vrf-tab.on{background:#3F1676;border-color:#3F1676;color:#fff}',
    '.vrf-diag{font-size:12px;color:#8A83A3;line-height:1.9;margin:0 0 12px}',
    '.vrf-search{display:flex;gap:8px;align-items:center;background:#fff;border:1.5px solid #E4DBF7;border-radius:12px;padding:4px 12px;margin:14px 0 4px}',
    '.vrf-search input{flex:1;border:none;outline:none;font-family:inherit;font-size:14px;padding:11px 0;background:transparent;color:#1C0D44}',
    '.vrf-search input::placeholder{color:#A9A2BE}',
    '.vrf-search .vrf-x{border:none;background:#F3EDFF;color:#3F1676;border-radius:8px;font-family:inherit;font-size:12.5px;font-weight:700;padding:7px 10px;cursor:pointer}',
    '.vrf-note{font-size:12px;color:#6B6480;line-height:1.9;margin:8px 0 0}',
    '.vrf-err{background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.9;margin:0 0 12px;font-weight:700}',
    '.vrf-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #EFEAF9;border-radius:14px;padding:12px 14px;margin-bottom:10px}',
    '.vrf-row .vrf-who{flex:1;min-width:190px}',
    '.vrf-row .vrf-nm{font-size:14.5px;font-weight:700;color:#1C0D44;display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.vrf-row .vrf-meta{font-size:12.5px;color:#8A83A3;margin-top:3px;line-height:1.7;direction:ltr;text-align:right;unicode-bidi:plaintext}',
    '.vrf-row .vrf-why{flex:1;min-width:170px;font-size:12.5px;line-height:1.8}',
    '.vrf-row .vrf-ok{color:#15803D;font-weight:700}',
    '.vrf-row .vrf-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#15803D;margin-inline-end:6px;vertical-align:middle}',
    '.vrf-row .vrf-miss{color:#B45309;font-weight:700}',
    '.vrf-row .vrf-btn{padding:9px 16px;border-radius:10px;border:1.5px solid #3F1676;background:#fff;color:#3F1676;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.vrf-row .vrf-btn.on{background:#3F1676;color:#fff}',
    '.vrf-row .vrf-btn[disabled]{opacity:.55;cursor:default}',
    '.vrf-autobind{display:inline-flex;align-items:center;gap:4px;padding:1px 7px;border-radius:999px;border:1px solid #FDE68A;background:#FFFBEB;color:#92400E;font-size:10.5px;font-weight:700;white-space:nowrap}',
    '.vrf-chip{display:inline-flex;align-items:center;gap:4px;color:#481A8F;font-size:11.5px;font-weight:700}',
    '.vrf-empty{font-size:13.5px;color:#8A83A3;padding:14px 0}',
    '.vrf-bind{flex-basis:100%;margin-top:10px;border-top:1px dashed #E4DBF7;padding-top:10px}',
    '.vrf-bind input{width:100%;box-sizing:border-box;border:1.5px solid #E4DBF7;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:13.5px;color:#1C0D44;margin-bottom:8px}',
    '.vrf-bind .vrf-pick{display:flex;flex-direction:column;gap:6px;max-height:210px;overflow:auto;margin-bottom:8px}',
    '.vrf-bind .vrf-acc{display:flex;gap:8px;align-items:center;background:#FBFAFF;border:1px solid #EFEAF9;border-radius:10px;padding:8px 10px;cursor:pointer;font-size:13px;color:#2E115E}',
    '.vrf-bind .vrf-acc.sel{border-color:#3F1676;background:#F5F1FF}',
    '.vrf-bind .vrf-acc b{font-weight:700}',
    '.vrf-bind .vrf-acc small{color:#8A83A3;direction:ltr;unicode-bidi:plaintext}',
    '.vrf-bind .vrf-acts{display:flex;gap:8px;flex-wrap:wrap}',
    '.vrf-bind .vrf-ok-btn{background:#3F1676;color:#fff;border:1.5px solid #3F1676;border-radius:10px;padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}',
    '.vrf-bind .vrf-ok-btn[disabled]{opacity:.5;cursor:default}',
    '.vrf-bind .vrf-cancel{background:#fff;color:#3F1676;border:1.5px solid #E4DBF7;border-radius:10px;padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}',
    '.vrf-bind .vrf-bmsg{font-size:12px;line-height:1.9;font-weight:700;margin-top:8px}',
    '.cvr{background:#fff;border:1px solid #EFEAF9;border-radius:16px;padding:14px;margin-bottom:12px}',
    '.cvr-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}',
    '.cvr-name{font-size:15px;font-weight:700;color:#1C0D44}',
    '.cvr-type{background:#F3EDFF;color:#3F1676;border:1px solid #D9CDF5;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700}',
    '.cvr-when{font-size:12px;color:#8A83A3;margin-inline-start:auto}',
    '.cvr-ready{background:#ECFDF3;color:#15803D;border:1px solid #C6EBD2;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700}',
    '.cvr-noready{background:#FFF4E5;color:#B45309;border:1px solid #F8D8A8;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700}',
    '.cvr-photos{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}',
    '.cvr-ph{background:#F7F9FC;border:1px solid #EFEAF9;border-radius:12px;padding:6px;text-align:center}',
    '.cvr-ph img{width:100%;aspect-ratio:1.586;object-fit:cover;border-radius:8px;display:block;background:#EDE7FB}',
    '.cvr-ph.sq img{aspect-ratio:1/1}',
    '.cvr-ph-l{font-size:11px;font-weight:700;color:#6B6480;margin-top:5px}',
    '.cvr-ph-x{display:none;font-size:11px;color:#8A83A3;padding:16px 4px}',
    '.cvr-ph.none img{display:none}',
    '.cvr-ph.none .cvr-ph-x{display:block}',
    '.cvr-names{margin-top:12px;border-top:1px dashed #EFEAF9;padding-top:10px}',
    '.cvr-nrow{display:flex;align-items:baseline;gap:8px;margin-bottom:5px;flex-wrap:wrap}',
    '.cvr-nl{font-size:12px;color:#8A83A3;min-width:66px}',
    '.cvr-nv{font-size:14px;color:#1C0D44;font-weight:700;unicode-bidi:plaintext;text-align:start}',
    '.cvr-verdict{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 4px}',
    '.cvr-v{border:1.5px solid #E4DBF7;background:#fff;color:#6B6480;border-radius:999px;padding:6px 14px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.cvr-v.on{background:#ECFDF3;border-color:#86E0A8;color:#15803D}',
    '.cvr-v:nth-child(2).on{background:#FEF2F2;border-color:#FECACA;color:#B91C1C}',
    '.cvr-vwhy{font-size:11.5px;color:#8A83A3;line-height:1.9;flex:1 1 190px}',
    '.cvr-data{background:#FBFAFF;border:1px solid #EFEAF9;border-radius:12px;padding:12px;margin-top:10px}',
    '.cvr-dh{font-size:12.5px;font-weight:700;color:#481A8F;margin-bottom:10px}',
    '.cvr-f{margin-bottom:9px}',
    '.cvr-fl{display:block;font-size:11.5px;font-weight:700;color:#6B6480;margin-bottom:4px}',
    '.cvr-f input{width:100%;box-sizing:border-box;border:1.5px solid #E4DBF7;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:13.5px;color:#1C0D44;background:#fff}',
    '.cvr-dob{display:flex;align-items:center;gap:10px}',
    '.cvr-dob input{flex:1 1 150px}',
    '.cvr-age{font-size:12px;color:#6B6480;font-weight:700;white-space:nowrap}',
    '.cvr-foot{font-size:11.5px;color:#8A83A3;line-height:1.9;margin-top:8px}',
    '.cvr-acts{display:flex;gap:8px;margin-top:12px}',
    '.cvr-ok{flex:1;background:#3F1676;color:#fff;border:1.5px solid #3F1676;border-radius:10px;padding:12px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}',
    '.cvr-no{flex:0 0 34%;background:#fff;color:#B91C1C;border:1.5px solid #FECACA;border-radius:10px;padding:12px;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}',
    '.cvr-ok[disabled],.cvr-no[disabled],.cvr-send[disabled]{opacity:.55;cursor:default}',
    '.cvr-msg{font-size:12.5px;line-height:1.9;font-weight:700;margin-top:8px}',
    '.cvr-rej{border-top:1px dashed #EFEAF9;margin-top:12px;padding-top:12px}',
    '.cvr-chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}',
    '.cvr-chip{border:1.5px solid #E4DBF7;background:#fff;color:#2E115E;border-radius:999px;padding:7px 12px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.cvr-chip.on{background:#FEF2F2;border-color:#FECACA;color:#B91C1C}',
    '.cvr-rej textarea{width:100%;box-sizing:border-box;border:1.5px solid #E4DBF7;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:13px;line-height:1.9;color:#1C0D44;margin-bottom:10px;resize:vertical}',
    '.cvr-send{width:100%;background:#fff;color:#B91C1C;border:1.5px solid #FECACA;border-radius:10px;padding:11px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.cvr-row{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid #EFEAF9;border-radius:14px;padding:12px 14px;margin-bottom:10px;cursor:pointer;flex-wrap:wrap}',
    '.cvr-row:hover{border-color:#D9CDF5;background:#FBFAFF}',
    '.cvr-row-who{flex:1;min-width:190px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.cvr-row-nm{font-size:14.5px;color:#1C0D44}',
    '.cvr-row-th{display:flex;gap:6px}',
    '.cvr-th{width:46px;height:46px;border-radius:8px;overflow:hidden;background:#EDE7FB;border:1px solid #EFEAF9}',
    '.cvr-th img{width:100%;height:100%;object-fit:cover;display:block}',
    '.cvr-th.none{background:#F7F9FC}',
    '.cvr-open{padding:9px 16px;border-radius:10px;border:1.5px solid #3F1676;background:#fff;color:#3F1676;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.cvr-ov{position:fixed;inset:0;background:rgba(20,10,40,.6);z-index:12000;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto}',
    '.cvr-sheet{background:#fff;border-radius:18px;width:100%;max-width:720px;padding:16px;box-shadow:0 20px 60px rgba(10,4,30,.35);margin:auto}',
    '.cvr-top{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px}',
    '.cvr-top-t{flex:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.cvr-top-t b{font-size:16px;color:#1C0D44}',
    '.cvr-x{background:#F3EDFF;border:none;color:#3F1676;width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;font-family:inherit}',
    '.cvr-bp{background:#F7F9FC;border:1px solid #EFEAF9;border-radius:12px;padding:6px;text-align:center}',
    '.cvr-bp img{width:100%;aspect-ratio:1.586;object-fit:cover;border-radius:8px;display:block;background:#EDE7FB;cursor:zoom-in}',
    '.cvr-bp.sq img{aspect-ratio:1/1}',
    '.cvr-bp.none img{display:none}',
    '.cvr-bp.none .cvr-ph-x{display:block}',
    '.cvr-lb{position:fixed;inset:0;background:rgba(8,4,16,.94);z-index:13000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;cursor:zoom-out}',
    '.cvr-lb img{max-width:100%;max-height:82vh;object-fit:contain;border-radius:10px}',
    '.cvr-lb-l{color:#fff;font-size:12.5px;opacity:.85}',
  ].join('\n');

  var TYPES = [
    { key: 'cards', label: 'طلبات التوثيق' },
    { key: 'admin', label: 'مالك / إدارة' },
    { key: 'verified', label: 'تم التوثيق' },
    { key: 'customer', label: 'عملاء' },
    { key: 'tech', label: 'فنيين' },
    { key: 'center_tech', label: 'فنيين تابعين لمركز' },
    { key: 'center', label: 'مراكز' },
    { key: 'unowned', label: 'بدون حساب' }
  ];

  var cur = 'customer';
  var Q = '';
  var ITEMS = { cards: [], admin: [], verified: [], customer: [], tech: [], center_tech: [], center: [], unowned: [] };
  var DIAG = '';
  var ERRORS = [];
  var loading = false;

  function injectCss() {
    if (document.getElementById('vrfAdmCss')) return;
    var st = document.createElement('style');
    st.id = 'vrfAdmCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function txt(v) { return String(v == null ? '' : v).trim(); }
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  function phoneOk(v) { var d = digits(v); return d.length === 11 && d.slice(0, 2) === '01'; }

  // قاعدة «البيانات كاملة» — بترجع اللي ناقص، ولو فاضية يبقى الحساب جاهز للتوثيق.
  // بنسأل بس على الأعمدة اللي موجودة فعلاً في الجدول بتاع النوع ده.
  function missing(kind, r) {
    var m = [];
    if (txt(r.full_name).length < 3) m.push('الاسم');
    if (!phoneOk(r.phone)) m.push('الموبايل 11 رقم');
    if (kind === 'customer') {
      if (!txt(r.address)) m.push('العنوان');
    } else {
      if (!txt(r.governorate)) m.push('المحافظة');
      if (!txt(r.city)) m.push('المدينة/المركز');
      if (!txt(r.address)) m.push('العنوان');
      if (kind === 'tech' || kind === 'center_tech') {
        if (!txt(r.specialty)) m.push('التخصص');
      }
      if (kind === 'center_tech' && !txt(r.center_id)) m.push('المركز');
    }
    return m;
  }

  // البحث: إيميل أو اسم أو موبايل
  function norm(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
  function matches(r, q) {
    var ql = norm(q);
    if (!ql) return false;
    if (norm(r.email).indexOf(ql) !== -1) return true;
    if (norm(r.full_name).indexOf(ql) !== -1) return true;
    var qd = digits(q);
    if (qd && digits(r.phone).indexOf(qd) !== -1) return true;
    return false;
  }

  function ruleText(kind) {
    if (kind === 'customer') return 'الاسم والموبايل والعنوان';
    if (kind === 'center') return 'الاسم والموبايل والمحافظة والمدينة والعنوان';
    if (kind === 'center_tech') return 'الاسم والموبايل والمحافظة والمدينة والعنوان والتخصص والمركز';
    return 'الاسم والموبايل والمحافظة والمدينة والعنوان والتخصص';
  }

  function build(accounts, customers, technicians, centers, requests, staffIds) {
    ITEMS = { cards: [], admin: [], verified: [], customer: [], tech: [], center_tech: [], center: [], unowned: [] };

    var centerName = {};
    (centers || []).forEach(function (c) { if (c && c.id) centerName[String(c.id)] = txt(c.name); });

    // خريطة الفنيين بالحساب: لو صف العميل فاضي، بنكمّل الاسم والموبايل من صف الفني
    // (الفني بيكتب بياناته في profile.html وبتتحفظ على technicians)
    var techByUser = {};
    (technicians || []).forEach(function (t) { if (t && t.user_id) techByUser[String(t.user_id)] = t; });

    var accById = {};
    (accounts || []).forEach(function (a) { if (a && a.id) accById[String(a.id)] = a; });

    // الإدارة (مالك/مشرف) من admin_roles — الحساب ده يظهر «مالك / إدارة»
    // حتى لو عنده سجل فني قديم من أيام التجربة.
    var STAFF = {};
    (staffIds || []).forEach(function (id) { if (id) STAFF[String(id)] = true; });
    function pushTo(bucket, kind, item) {
      var uid = String(item.accId || item.id || '');
      if (uid && STAFF[uid]) {
        item.baseKind = kind;
        item.kind = 'admin';
        ITEMS.admin.push(item);
        return;
      }
      ITEMS[bucket].push(item);
    }

    var seenAcc = {};

    // 1) العملاء من جدول customers (هو اللي فيه العنوان اللي المستخدم كتبه)
    (customers || []).forEach(function (c) {
      var key = String(c.user_id || c.id || '');
      var a = accById[key] || {};
      if (a.id) seenAcc[String(a.id)] = true;
      pushTo('customer', 'customer', {
        kind: 'customer',
        accId: a.id || null,
        custId: c.id || null,
        id: key,
        full_name: txt(c.full_name) || txt(a.full_name) || txt((techByUser[key] || {}).full_name),
        phone: txt(c.phone) || txt(a.phone) || txt((techByUser[key] || {}).phone),
        address: txt(c.address) || txt((techByUser[key] || {}).address),
        governorate: txt(a.governorate) || txt((techByUser[key] || {}).governorate),
        city: txt(a.city) || txt((techByUser[key] || {}).city),
        email: txt(c.email) || txt(a.email),
        created_at: c.created_at || a.created_at || '',
        // بنقرا من عمود الصف نفسه — ده اللي بيتكتب فيه فعلاً
        verified: (typeof c.verified === 'boolean' ? c.verified : !!a.verified),
        ownerless: !c.user_id
      });
    });

    // 2) الفنيين من جدول technicians
    (technicians || []).forEach(function (t) {
      var key = String(t.user_id || t.id || '');
      var a = accById[key] || {};
      if (a.id) seenAcc[String(a.id)] = true;
      var centerId = txt(t.center_id) || txt(a.center_id);
      pushTo(centerId ? 'center_tech' : 'tech', centerId ? 'center_tech' : 'tech', {
        kind: centerId ? 'center_tech' : 'tech',
        accId: a.id || null,
        techId: t.id || null,
        id: key,
        full_name: txt(t.full_name) || txt(a.full_name),
        phone: txt(t.phone) || txt(a.phone),
        address: txt(t.address),
        governorate: txt(t.governorate) || txt(a.governorate),
        city: txt(t.city) || txt(a.city),
        specialty: txt(t.specialty) || txt(a.specialty),
        center_id: centerId,
        email: txt(a.email),
        created_at: t.created_at || a.created_at || '',
        verified: (typeof t.verified === 'boolean' ? t.verified : !!a.verified),
        ownerless: !t.user_id
      });
    });

    // 3) المراكز
    (centers || []).forEach(function (c) {
      ITEMS.center.push({
        kind: 'center',
        accId: null,
        id: String(c.id || ''),
        full_name: txt(c.name),
        phone: txt(c.phone),
        address: txt(c.address),
        governorate: txt(c.governorate),
        city: txt(c.city),
        email: '',
        created_at: c.created_at || '',
        verified: !!c.verified
      });
    });

    // 4) أي حساب في accounts لسه مش ظاهر في الجداول التانية — بنحطه في قسمه عشان ما يغيبش
    (accounts || []).forEach(function (a) {
      if (!a || !a.id || seenAcc[String(a.id)]) return;
      var role = String(a.role || '').toLowerCase();
      if (role !== 'customer' && role !== 'technician') return;
      var kind = 'customer';
      if (role === 'technician') kind = txt(a.center_id) ? 'center_tech' : 'tech';
      pushTo(kind, kind, {
        kind: kind,
        accId: a.id,
        id: String(a.id),
        full_name: txt(a.full_name),
        phone: txt(a.phone),
        address: '',
        governorate: txt(a.governorate),
        city: txt(a.city),
        specialty: txt(a.specialty),
        center_id: txt(a.center_id),
        email: txt(a.email),
        created_at: a.created_at || '',
        verified: !!a.verified
      });
    });

    // الصفوف اللي بدون حساب: طلبات لسه مش مربوطة، وعملاء وفنيين من غير حساب
    ITEMS.unowned = [];
    (requests || []).forEach(function (r) {
      if (!r || r.customer_id) return;
      ITEMS.unowned.push({
        kind: 'unowned', sub: 'request', rowId: r.id,
        full_name: txt(r.customer_name) || 'طلب من غير اسم',
        meta: [r.order_no ? ('#' + r.order_no) : '', txt(r.device_type), txt(r.customer_phone)].filter(Boolean).join(' · '),
        created_at: r.created_at || ''
      });
    });
    (customers || []).forEach(function (c) {
      if (!c || c.user_id) return;
      ITEMS.unowned.push({
        kind: 'unowned', sub: 'customer', rowId: c.id,
        full_name: txt(c.full_name) || txt(c.email) || 'عميل من غير اسم',
        meta: [txt(c.phone), txt(c.email)].filter(Boolean).join(' · '),
        created_at: c.created_at || ''
      });
    });
    (technicians || []).forEach(function (t) {
      if (!t || t.user_id) return;
      ITEMS.unowned.push({
        kind: 'unowned', sub: 'technician', rowId: t.id,
        full_name: txt(t.full_name) || 'فني من غير اسم',
        meta: [txt(t.phone), txt(t.specialty)].filter(Boolean).join(' · '),
        created_at: t.created_at || ''
      });
    });

    // اسم المركز جوه كل صف فني تابع لمركز (للاختصار اللي جنب الاسم)
    ['tech', 'center_tech'].forEach(function (k) {
      ITEMS[k].forEach(function (it) {
        it.center_name = it.center_id ? (centerName[String(it.center_id)] || '') : '';
      });
    });
  }

  // نشيل أي تكرار بين الجداول: نفس الاسم ونفس الموبايل في نفس القسم = حساب واحد
  function dedupe() {
    ['customer', 'tech', 'center_tech', 'center'].forEach(function (k) {
      var seen = {};
      ITEMS[k] = ITEMS[k].filter(function (r) {
        // المفتاح = صف الجدول نفسه (نوع + id)، مش الاسم والرقم:
        // اتنين بنفس الاسم ومن غير رقم كان واحد منهم بيختفي ومش بيتوثّق.
        var key = String(r.kind || k) + '|' + String(r.id || '');
        if (key === '|') return true;
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    });
  }

  // تنضيف القوايم: مفيش تكرار، والفني مش عميل، والموثّقين في تاب لوحدهم
  function normalizeBuckets() {
    // أي حد عنده صف فني مش بيتحسب عميل
    var techUids = {};
    ITEMS.tech.concat(ITEMS.center_tech, ITEMS.verified).forEach(function (it) {
      if (it && it.id && (it.kind === 'tech' || it.kind === 'center_tech')) techUids[String(it.id)] = true;
    });
    ITEMS.customer = ITEMS.customer.filter(function (it) {
      return !(it && it.id && techUids[String(it.id)]);
    });

    // مفيش صف مكرر في نفس التاب
    ['admin', 'customer', 'tech', 'center_tech', 'center', 'unowned'].forEach(function (k) {
      var seen = {};
      ITEMS[k] = ITEMS[k].filter(function (it) {
        var key = String((it && it.id) || '');
        if (!key || seen[key]) return false;
        seen[key] = true;
        return true;
      });
    });

    // الموثّقين يروحوا تاب «تم التوثيق»
    ['customer', 'tech', 'center_tech', 'center'].forEach(function (k) {
      var stay = [];
      ITEMS[k].forEach(function (it) {
        if (it && it.verified === true) {
          it.fromKind = it.kind;
          ITEMS.verified.push(it);
        } else stay.push(it);
      });
      ITEMS[k] = stay;
    });

    // تكرار في تاب الموثّقين
    var seenV = {};
    ITEMS.verified = ITEMS.verified.filter(function (it) {
      var key = String((it && it.id) || '');
      if (!key || seenV[key]) return false;
      seenV[key] = true;
      return true;
    });
  }

  // نقل صف بين التابات بعد توثيق/إلغاء توثيق
  function moveAfterVerify(item, v) {
    ['customer', 'tech', 'center_tech', 'center', 'verified'].forEach(function (k) {
      var i = ITEMS[k].indexOf(item);
      if (i !== -1) ITEMS[k].splice(i, 1);
    });
    var target = v ? 'verified' : (item.fromKind || item.kind || 'customer');
    if (target === 'admin') target = item.baseKind || 'customer';
    if (!ITEMS[target]) target = 'customer';
    if (v) item.fromKind = item.fromKind || item.kind;
    ITEMS[target].push(item);
  }

  function typeLabel(kind) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].key === kind) return TYPES[i].label;
    return '';
  }

  function renderDiag() {
    var box = document.getElementById('vrfDiag');
    if (!box) return;
    box.innerHTML = '';
    if (DIAG) box.appendChild(el('div', 'vrf-diag', DIAG));
    ERRORS.forEach(function (t) { box.appendChild(el('div', 'vrf-err', t)); });
  }

  function renderTabs() {
    var wrap = document.getElementById('vrfTabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    TYPES.forEach(function (t) {
      var b = el('button', 'vrf-tab' + (t.key === cur ? ' on' : ''), t.label + ' (' + ITEMS[t.key].length + ')');
      b.type = 'button';
      b.setAttribute('data-vtype', t.key);
      b.addEventListener('click', function () {
        cur = t.key;
        cardPicked = true;
        renderTabs();
        renderList();
      });
      wrap.appendChild(b);
    });
  }

  function effKind(r) {
    // الإدارة بتتعامل بقاعدة القسم اللي جاي منه (فني/عميل) بس بتعرض «مالك / إدارة»
    return (r && r.kind === 'admin' && r.baseKind) ? r.baseKind : ((r && r.kind) || 'customer');
  }

  function rowEl(r) {
    var kind = r.kind;
    var miss = missing(effKind(r), r);
    var row = el('div', 'vrf-row');

    var who = el('div', 'vrf-who');
    var nm = el('div', 'vrf-nm', txt(r.full_name) || 'من غير اسم');
    // شارة واحدة بس، وجنب الاسم بس، ولما الصف يكون متوثّق فعلاً (true مش أي قيمة)
    if (r.verified === true && window.vrfRoleSvg) {
      var chip = el('span', 'vrf-chip');
      chip.innerHTML = window.vrfRoleSvg(kind, true);
      if (chip.innerHTML) nm.appendChild(chip);
    }
    if (r.center_id && window.vrfCenterTag) {
      nm.appendChild(window.vrfCenterTag(r.center_name || 'مركز'));
    }
    // صف من غير حساب: بيبان في تاب «بدون حساب» وبيربطه الأدمن بنفسه
    if (r.ownerless) {
      var ol = el('span', 'vrf-autobind', 'بدون حساب');
      ol.title = 'الصف ده مش مربوط بأي حساب — اربطه من تاب «بدون حساب»';
      nm.appendChild(ol);
    }
    who.appendChild(nm);

    var metaBits = [];
    if (r.email) metaBits.push(r.email);
    if (r.phone) metaBits.push(r.phone);
    metaBits.push(typeLabel(kind));
    who.appendChild(el('div', 'vrf-meta', metaBits.join(' · ')));
    row.appendChild(who);

    var why = el('div', 'vrf-why');
    if (!miss.length) {
      // من غير أي علامة صح هنا — عشان ما تتلخبطش مع علامة التوثيق
      var dot = el('span', 'vrf-dot');
      why.appendChild(dot);
      why.appendChild(el('span', 'vrf-ok', 'البيانات كاملة'));
      why.appendChild(el('div', '', ruleText(effKind(r)) + ' كلهم موجودين.'));
    } else {
      why.appendChild(el('span', 'vrf-miss', 'ناقص: ' + miss.join('، ')));
      why.appendChild(el('div', '', 'المطلوب: ' + ruleText(effKind(r)) + '.'));
      why.appendChild(el('div', 'vrf-note', 'تقدر توثّقه برضه — إنت الأدمن، والقاعدة دي للتنظيم بس.'));
    }
    row.appendChild(why);

    var btn = el('button', 'vrf-btn' + (r.verified === true ? ' on' : ''), r.verified === true ? 'إلغاء التوثيق' : 'توثيق');
    btn.type = 'button';
    btn.addEventListener('click', function () { toggle(r, btn); });
    row.appendChild(btn);
    row.__item = r;

    return row;
  }

  function renderList() {
    var box = document.getElementById('vrfList');
    var countEl = document.getElementById('vrfCount');
    if (!box) return;
    box.innerHTML = '';

    // بحث: بندور في الأقسام الأربعة كلها مش في التاب المفتوح بس
    if (txt(Q)) {
      var found = [];
      TYPES.forEach(function (t) {
        if (t.key === 'unowned' || t.key === 'cards') return;
        (ITEMS[t.key] || []).forEach(function (r) { if (matches(r, Q)) found.push(r); });
      });
      if (countEl) countEl.textContent = found.length + ' نتيجة لـ «' + txt(Q) + '»';
      if (!found.length) {
        box.appendChild(el('div', 'vrf-empty', 'مفيش حساب بالإيميل أو الاسم أو الموبايل ده: «' + txt(Q) + '». جرّب الإيميل كامل، أو رقم الموبايل، أو جزء من الاسم.'));
        return;
      }
      found.slice().sort(function (a, b) {
        var ma = missing(a.kind, a).length, mb = missing(b.kind, b).length;
        if (ma !== mb) return ma - mb;
        return String(b.created_at || '').localeCompare(String(a.created_at || ''));
      }).forEach(function (r) { box.appendChild(rowEl(r)); });
      box.appendChild(el('div', 'vrf-note', 'لو الحساب اللي بتدور عليه مش ظاهر، يبقى لسه مش متسجل في أي جدول — اسأله يعمل حساب تاني أو ابعتله لينك التسجيل.'));
      return;
    }

    if (cur === 'unowned') {
      var urows = ITEMS.unowned || [];
      if (countEl) countEl.textContent = unownedCountText(urows.length);
      if (!urows.length) {
        box.appendChild(el('div', 'vrf-empty', 'تمام — كل الصفوف مربوطة بحسابات، مفيش حاجة بدون حساب.'));
        return;
      }
      box.appendChild(el('div', 'vrf-note', 'الصفوف دي بدون حساب: طلبات اتعملت من غير تسجيل دخول، وعملاء أو فنيين اتسجلوا قبل ما يعملوا حساب. اختار الصف واربطه بالحساب الصح — مفيش أي مطابقة أوتوماتيك.'));
      urows.slice().sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); })
        .forEach(function (r) { box.appendChild(unownedRowEl(r)); });
      return;
    }

    if (cur === 'cards') { renderCards(box); return; }

    var rows = ITEMS[cur] || [];
    var ready = rows.filter(function (r) { return missing(cur, r).length === 0; }).length;
    if (countEl) {
      var word = rows.length === 1 ? 'حساب واحد' : (rows.length === 2 ? 'حسابين' : (rows.length + ' حسابات'));
      countEl.textContent = word + ' · ' + ready + (ready === 1 ? ' بياناته كاملة' : ' بياناتهم كاملة');
    }

    if (!rows.length) {
      box.appendChild(el('div', 'vrf-empty', ERRORS.length
        ? 'الليستة فاضية لأن في خطأ في القراءة — شوف الرسالة الحمرا فوق.'
        : 'مفيش حسابات في القسم ده لسه.'));
      return;
    }

    rows.slice().sort(function (a, b) {
      var ma = missing(cur, a).length, mb = missing(cur, b).length;
      if (ma !== mb) return ma - mb;
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    }).forEach(function (r) { box.appendChild(rowEl(r)); });
  }

  var SUB_LABEL = { request: 'طلب', customer: 'عميل', technician: 'فني' };
  var ROLE_LABEL = { customer: 'عميل', technician: 'فني', center: 'مركز' };
  var allAccounts = [];

  // جمع عربي سليم لعدّاد الصفوف: 0 / 1 / 2 / 3-10 / 11+
  function unownedCountText(n) {
    if (!n) return 'مفيش صفوف من غير حساب';
    if (n === 1) return 'صف واحد من غير حساب';
    if (n === 2) return 'صفين من غير حساب';
    if (n <= 10) return n + ' صفوف من غير حساب';
    return n + ' صف من غير حساب';
  }

  function unownedRowEl(r) {
    var row = el('div', 'vrf-row');
    var who = el('div', 'vrf-who');
    var nm = el('div', 'vrf-nm', r.full_name);
    nm.appendChild(el('span', 'vrf-autobind', SUB_LABEL[r.sub] || r.sub));
    who.appendChild(nm);
    if (r.meta) who.appendChild(el('div', 'vrf-meta', r.meta));
    row.appendChild(who);
    row.appendChild(el('div', 'vrf-why', 'مش مربوط بأي حساب.'));

    var btn = el('button', 'vrf-btn', 'اربطه بالحساب');
    btn.type = 'button';
    btn.addEventListener('click', function () { openBind(r, row, btn); });
    row.appendChild(btn);
    row.__item = r;
    return row;
  }

  // لوحة الربط: بحث بالإيميل أو الاسم في accounts، واختيار، وتأكيد.
  // الربط نفسه بيحصل على السيرفر في دالة admin_bind_row اللي بتتأكد إن الأدمن بس.
  function openBind(r, row, btn) {
    var old = row.querySelector('.vrf-bind');
    if (old) { old.parentNode.removeChild(old); return; }

    btn.disabled = true;
    var box = el('div', 'vrf-bind');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'اكتب إيميل الحساب أو اسمه…';
    box.appendChild(inp);

    var picks = el('div', 'vrf-pick');
    box.appendChild(picks);

    var acts = el('div', 'vrf-acts');
    var ok = el('button', 'vrf-ok-btn', 'تأكيد الربط');
    ok.type = 'button';
    ok.disabled = true;
    var cancel = el('button', 'vrf-cancel', 'إلغاء');
    cancel.type = 'button';
    acts.appendChild(ok);
    acts.appendChild(cancel);
    box.appendChild(acts);

    var msg = el('div', 'vrf-bmsg', '');
    box.appendChild(msg);

    var chosen = null;

    function drawPicks() {
      picks.innerHTML = '';
      var q = String(inp.value || '').trim().toLowerCase();
      if (!q) { picks.appendChild(el('div', 'vrf-note', 'اكتب إيميل الحساب أو جزء من اسمه فوق.')); return; }
      var found = (allAccounts || []).filter(function (a) {
        return String(a.email || '').toLowerCase().indexOf(q) !== -1 ||
               String(a.full_name || '').toLowerCase().indexOf(q) !== -1;
      }).slice(0, 8);
      if (!found.length) { picks.appendChild(el('div', 'vrf-note', 'مفيش حساب بالإيميل أو الاسم ده.')); return; }
      found.forEach(function (a) {
        var b = el('div', 'vrf-acc');
        var b1 = document.createElement('b');
        b1.textContent = a.full_name || 'من غير اسم';
        b.appendChild(b1);
        var sm = document.createElement('small');
        sm.textContent = (a.email || '') + (a.role ? (' · ' + (ROLE_LABEL[a.role] || a.role)) : '');
        b.appendChild(sm);
        b.addEventListener('click', function () {
          chosen = a;
          Array.prototype.forEach.call(picks.children, function (c) { c.classList.remove('sel'); });
          b.classList.add('sel');
          ok.disabled = false;
          msg.style.color = '#3F1676';
          msg.textContent = 'هيتربط بحساب: ' + (a.full_name || a.email);
        });
        picks.appendChild(b);
      });
    }

    inp.addEventListener('input', drawPicks);
    drawPicks();

    cancel.addEventListener('click', function () {
      if (box.parentNode) box.parentNode.removeChild(box);
      btn.disabled = false;
    });

    ok.addEventListener('click', async function () {
      if (!chosen) return;
      ok.disabled = true;
      ok.textContent = '...';
      msg.style.color = '#697589';
      msg.textContent = 'جاري الربط…';

      var res = null;
      try {
        res = await supabaseClient.rpc('admin_bind_row', {
          p_kind: r.sub,
          p_row_id: r.rowId,
          p_user_id: chosen.id
        });
      } catch (e) { res = { error: e }; }

      if (res && res.error) {
        ok.disabled = false; ok.textContent = 'تأكيد الربط';
        msg.style.color = '#B91C1C';
        msg.textContent = 'مش قادر أربط: ' + friendly(res.error) + ' — شغّل ملف admin-bind-sql في سوبابيز.';
        return;
      }

      var out = String((res && res.data) || '');
      if (out === 'ok' || out === 'already') {
        ITEMS.unowned = ITEMS.unowned.filter(function (x) { return !(x.rowId === r.rowId && x.sub === r.sub); });
        renderTabs();
        renderList();
        return;
      }
      ok.disabled = false; ok.textContent = 'تأكيد الربط';
      msg.style.color = '#B91C1C';
      msg.textContent = ({
        not_admin: 'الحساب ده مش حساب الأدمن.',
        taken: 'الصف ده مربوط بحساب تاني بالفعل — مش هيتم استبداله.',
        not_found: 'الصف مش موجود.',
        no_account: 'الحساب اللي اخترته مش موجود في accounts.',
        bad_kind: 'نوع الصف مش معروف.',
        bad_user: 'اختار حساب الأول.',
        no_auth: 'سجّل دخول تاني.'
      })[out] || 'الربط ما تمش.';
    });

    row.appendChild(box);
    inp.focus();
  }

  function rowNote(item, text, bad) {
    var rows = document.querySelectorAll('.vrf-row');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].__item === item) {
        var old = rows[i].querySelector('.vrf-rowmsg');
        if (old) old.parentNode.removeChild(old);
        var n = el('div', 'vrf-rowmsg', text);
        n.style.cssText = 'flex-basis:100%;font-size:12px;line-height:1.9;margin-top:6px;font-weight:700;color:' + (bad ? '#B91C1C' : '#15803D');
        rows[i].appendChild(n);
        return;
      }
    }
  }

  // التوثيق بيتحفظ بدالة في الداتابيز (admin_set_verified) — لأن أي UPDATE مباشر
  // على الجدول من المتصفح بيتمنع بـ RLS وبيرجع «نجح» وهو ماغيّرش ولا صف.
  // وبعد الحفظ بنقرا القيمة تاني من الجدول، فاللي بيظهر هو اللي متخزّن فعلاً.
  var VERIFY_TABLE = { customer: 'customers', tech: 'technicians', center: 'centers' };

  async function readBack(table, id) {
    try {
      var r = await supabaseClient.from(table).select('verified').eq('id', id).maybeSingle();
      if (r && !r.error && r.data) return { ok: true, value: r.data.verified === true };
      return { ok: false, value: false };
    } catch (e) { return { ok: false, value: false }; }
  }

  function rpcError(out) {
    return ({
      not_admin: 'مش مسموح — الحساب اللي داخل بيه مش أدمن (is_admin رجّعت false).',
      no_row: 'مفيش صف بالمعرّف ده في الجدول، فمفيش حاجة اتغيرت.',
      bad_kind: 'نوع الصف مش معروف للدالة.',
      bad_id: 'معرّف الصف مش صح.',
      no_function: 'الدالة admin_set_verified مش موجودة — شغّل ملف verify-fix-sql في سوبابيز → SQL Editor.'
    })[out] || ('الحفظ ما تمش: ' + out);
  }

  async function toggle(item, btn) {
    var v = !item.verified;
    var label = v ? 'توثيق' : 'إلغاء التوثيق';
    btn.disabled = true;
    btn.textContent = '...';

    var kind = (item.kind === 'center_tech') ? 'tech' : item.kind;
    var table = VERIFY_TABLE[kind];
    var rowId = (kind === 'customer') ? item.custId : (kind === 'tech' ? item.techId : item.id);

    // أي فشل بيتقال صريح: «رفض التوثيق» + السبب، والزرار بيرجع شغال عشان يجرّب تاني
    function fail(text) {
      btn.disabled = false;
      btn.textContent = label;
      var head = v ? 'رفض التوثيق — ' : 'رفض إلغاء التوثيق — ';
      rowNote(item, head + text, true);
    }

    if (!table || !rowId) {
      fail('الصف ده مش متسجل في ' + (kind === 'customer' ? 'customers' : 'technicians') +
        ' — مفيش صف أعدّل عليه. اربطه من تاب «بدون حساب» الأول.');
      return;
    }

    var res = null;
    try {
      res = await supabaseClient.rpc('admin_set_verified', { p_kind: kind, p_id: rowId, p_value: v });
    } catch (e) {
      fail('الحفظ ما تمش: ' + (e && e.message ? e.message : e));
      return;
    }

    if (res && res.error) { fail(friendly(res.error)); return; }
    var out = res && res.data;
    if (out && typeof out === 'object' && out.ok !== true) { fail(rpcError(out.error)); return; }

    // بنقرا من الجدول: القيمة اللي بتظهر هي اللي متخزّنة
    var back = await readBack(table, rowId);
    if (!back.ok) {
      fail('اتحفظ بس مش قادر أقرا الصف تاني — اعمل ريفريش وشوف.');
      return;
    }
    if (back.value !== v) {
      fail('الداتابيز رفضت التغيير (لسه ' + (back.value ? 'موثّق' : 'مش موثّق') +
        '). يعني الحفظ اتمنع — شغّل verify-fix-sql وجرّب تاني.');
      return;
    }

    item.verified = back.value;
    moveAfterVerify(item, back.value);
    renderTabs();
    renderList();
    // نبلّغ الدرج (topbar) يحدّث العلامة فورًا من غير ريفريش
    try { window.dispatchEvent(new CustomEvent('repair:verified', { detail: { value: back.value } })); } catch (e) {}
    var again = document.querySelector('.vrf-row');
    if (again) rowNote(item, v ? 'تم التوثيق ✓ (اتأكد من الصف)' : 'اتشال التوثيق ✓ (اتأكد من الصف)', false);
  }

  function friendly(e) {
    var m = (e && e.message) ? e.message : String(e || '');
    var code = String((e && (e.code || e.statusCode)) || '');
    var low = m.toLowerCase();
    if (code === '42501' || low.indexOf('row-level security') !== -1 || low.indexOf('permission denied') !== -1) {
      return 'مش مسموح — شغّل ملف الصلاحيات verify-sql في سوبابيز → SQL Editor، وجرّب تاني.';
    }
    if (low.indexOf('does not exist') !== -1) {
      return 'العمود مش موجود — شغّل ملف الصلاحيات verify-sql في سوبابيز. (' + m + ')';
    }
    return m;
  }

  function noteError(label, res) {
    if (!res || !res.error) return;
    var m = (res.error.message || '');
    var low = m.toLowerCase();
    var hint = (low.indexOf('row-level security') !== -1 || low.indexOf('permission denied') !== -1)
      ? ' — شغّل ملف الصلاحيات verify-sql في سوبابيز.'
      : (low.indexOf('does not exist') !== -1 ? ' — العمود مش موجود، شغّل verify-sql.' : '');
    ERRORS.push('مش قادر أقرا ' + label + ': ' + m + hint);
  }

  /* ================= التوثيق بالبطاقة ================= */
  var CARD_ROWS = [];
  var CARD_ERR = '';
  var cardPicked = false;

  function whenText(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function ageFrom(v) {
    if (!v) return '';
    var d = new Date(v);
    if (isNaN(d.getTime())) return '';
    var now = new Date();
    var a = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
    return (a >= 0 && a < 130) ? (a + ' سنة') : '';
  }

  /* مطابقة متسامحة: نشيل التشكيل ونوحّد الألف والياء والتاء، ونتجاهل الأسماء الزيادة.
     عربي قصاد إنجليزي: مفيش مقارنة آلية — الحكم بالعين، وده مقبول. */
  function normName(v) {
    return String(v == null ? '' : v)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^0-9A-Za-z\u0600-\u06FF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  function hasArabic(v) { return /[\u0600-\u06FF]/.test(String(v || '')); }
  function hasLatin(v) { return /[A-Za-z]/.test(String(v || '')); }

  function nameVerdict(a, b) {
    var x = normName(a), y = normName(b);
    if (!x || !y) return { state: '', why: '' };
    if ((hasArabic(a) && hasLatin(b)) || (hasLatin(a) && hasArabic(b))) {
      return { state: '', why: 'الاسمين بلغتين مختلفتين — قارنهم بعينك، وده مقبول.' };
    }
    var A = x.split(' ').filter(Boolean), B = y.split(' ').filter(Boolean);
    var shortT = A.length <= B.length ? A : B;
    var longT = A.length <= B.length ? B : A;
    var hit = 0;
    shortT.forEach(function (t) {
      if (t.length < 2) return;
      for (var i = 0; i < longT.length; i++) {
        var w = longT[i];
        if (w === t || (t.length >= 3 && (w.indexOf(t) === 0 || t.indexOf(w) === 0))) { hit++; return; }
      }
    });
    if (hit >= Math.max(1, Math.ceil(shortT.length * 0.6))) return { state: 'match', why: '' };
    return { state: 'diff', why: '' };
  }

  var TYPE_LABEL = { technician: 'فني حر', center_tech: 'فني تابع لمركز', center: 'مركز', customer: 'عميل' };

  function cardPhoto(label, path, square) {
    var d = el('div', 'cvr-ph' + (square ? ' sq' : ''));
    var im = document.createElement('img');
    im.alt = label;
    d.appendChild(im);
    d.appendChild(el('div', 'cvr-ph-x', 'الصورة اتمسحت'));
    d.appendChild(el('div', 'cvr-ph-l', label));
    if (!path) { d.classList.add('none'); return d; }
    try {
      supabaseClient.storage.from('card-review').createSignedUrl(path, 900).then(function (r) {
        if (r && !r.error && r.data && r.data.signedUrl) im.src = r.data.signedUrl;
        else d.classList.add('none');
      }).catch(function () { d.classList.add('none'); });
    } catch (e) { d.classList.add('none'); }
    return d;
  }

  /* صورة كبيرة في صفحة التفاصيل — بتتفتح بالحجم الكامل لما تدوس */
  function bigPhoto(label, path, square, open) {
    var d = el('div', 'cvr-bp' + (square ? ' sq' : ''));
    var im = document.createElement('img');
    im.alt = label;
    d.appendChild(im);
    d.appendChild(el('div', 'cvr-ph-x', 'الصورة اتمسحت'));
    d.appendChild(el('div', 'cvr-ph-l', label));
    if (!path) { d.classList.add('none'); return d; }
    try {
      supabaseClient.storage.from('card-review').createSignedUrl(path, 1800).then(function (r) {
        if (r && !r.error && r.data && r.data.signedUrl) {
          var u = r.data.signedUrl;
          im.src = u;
          im.addEventListener('click', function () { open(u, label); });
        } else d.classList.add('none');
      }).catch(function () { d.classList.add('none'); });
    } catch (e) { d.classList.add('none'); }
    return d;
  }

  function lightbox(url, label) {
    var ov = el('div', 'cvr-lb');
    var im = document.createElement('img');
    im.src = url;
    im.alt = label;
    ov.appendChild(im);
    ov.appendChild(el('div', 'cvr-lb-l', label + ' — دوس في أي حتة تقفلها'));
    ov.addEventListener('click', function () { ov.parentNode && ov.parentNode.removeChild(ov); });
    document.body.appendChild(ov);
  }

  function cardField(label, input) {
    var w = el('div', 'cvr-f');
    w.appendChild(el('label', 'cvr-fl', label));
    w.appendChild(input);
    return w;
  }

  var REJECT_REASONS = [
    { key: 'name', label: 'الاسم مش مطابق' },
    { key: 'photo', label: 'الصورة مش واضحة' },
    { key: 'selfie', label: 'السيلفي مش واضح' },
    { key: 'expired', label: 'البطاقة منتهية' },
    { key: 'notid', label: 'مش بطاقة رقم قومي' },
    { key: 'missing', label: 'البيانات ناقصة' }
  ];

  function rejectNote(key, acc, cardName) {
    var A = txt(acc) || '—', C = txt(cardName) || '—';
    return ({
      name: 'الاسم على البطاقة «' + C + '» مش مطابق للاسم على حسابك «' + A + '». عدّل اسمك زي ما هو على البطاقة وابعت تاني.',
      photo: 'صور البطاقة طلعت مش واضحة. صوّرها تاني في نور أقوى وعلى سطح مستوي.',
      selfie: 'السيلفي مش واضح. صوّره تاني في النور، من غير كاب أو نضارة، وبص في الكاميرا.',
      expired: 'البطاقة منتهية. ابعت بطاقة سارية.',
      notid: 'اللي اتبعت مش بطاقة رقم قومي. ابعت وش وظهر البطاقة.',
      missing: 'بياناتك ناقصة. كمّل بياناتك (الاسم، الموبايل، العنوان) وابعت التوثيق تاني.'
    })[key] || 'الطلب اترفض.';
  }

  function tinyThumb(path) {
    var d = el('div', 'cvr-th');
    var im = document.createElement('img');
    im.alt = '';
    d.appendChild(im);
    if (!path) { d.classList.add('none'); return d; }
    try {
      supabaseClient.storage.from('card-review').createSignedUrl(path, 600).then(function (r) {
        if (r && !r.error && r.data && r.data.signedUrl) im.src = r.data.signedUrl;
        else d.classList.add('none');
      }).catch(function () { d.classList.add('none'); });
    } catch (e) { d.classList.add('none'); }
    return d;
  }

  /* ---------- صف مختصر في الليستة ---------- */
  function cardRowEl(row) {
    var hasAll = !!(row.front_path && row.back_path && row.selfie_path);
    var r = el('div', 'cvr-row');

    var who = el('div', 'cvr-row-who');
    who.appendChild(el('b', 'cvr-row-nm', txt(row.account_name) || 'من غير اسم'));
    who.appendChild(el('span', 'cvr-type', TYPE_LABEL[row.account_type] || 'حساب'));
    who.appendChild(el('span', hasAll ? 'cvr-ready' : 'cvr-noready', hasAll ? 'جاهز للمراجعة' : 'ناقص صور'));
    who.appendChild(el('div', 'cvr-when', whenText(row.created_at)));
    r.appendChild(who);

    var th = el('div', 'cvr-row-th');
    th.appendChild(tinyThumb(row.front_path));
    th.appendChild(tinyThumb(row.back_path));
    th.appendChild(tinyThumb(row.selfie_path));
    r.appendChild(th);

    var b = el('button', 'cvr-open', 'مراجعة');
    b.type = 'button';
    b.addEventListener('click', function (e) { e.stopPropagation(); openCardReview(row); });
    r.appendChild(b);

    r.addEventListener('click', function () { openCardReview(row); });
    return r;
  }

  /* ---------- صفحة التفاصيل الكاملة ---------- */
  function openCardReview(row) {
    var ov = el('div', 'cvr-ov');
    var sheet = el('div', 'cvr-sheet');
    ov.appendChild(sheet);

    function close() { ov.parentNode && ov.parentNode.removeChild(ov); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

    var top = el('div', 'cvr-top');
    var ttl = el('div', 'cvr-top-t');
    ttl.appendChild(el('b', '', txt(row.account_name) || 'من غير اسم'));
    ttl.appendChild(el('span', 'cvr-type', TYPE_LABEL[row.account_type] || 'حساب'));
    ttl.appendChild(el('span', 'cvr-when', whenText(row.created_at)));
    top.appendChild(ttl);
    var x = el('button', 'cvr-x', '×');
    x.type = 'button';
    x.addEventListener('click', close);
    top.appendChild(x);
    sheet.appendChild(top);

    var ph = el('div', 'cvr-photos');
    ph.appendChild(bigPhoto('وش البطاقة', row.front_path, false, lightbox));
    ph.appendChild(bigPhoto('ظهر البطاقة', row.back_path, false, lightbox));
    ph.appendChild(bigPhoto('السيلفي', row.selfie_path, true, lightbox));
    sheet.appendChild(ph);

    var names = el('div', 'cvr-names');
    var r1 = el('div', 'cvr-nrow');
    r1.appendChild(el('span', 'cvr-nl', 'على الموقع'));
    r1.appendChild(el('b', 'cvr-nv', txt(row.account_name) || '—'));
    names.appendChild(r1);
    var r2 = el('div', 'cvr-nrow');
    r2.appendChild(el('span', 'cvr-nl', 'على البطاقة'));
    var cardNameShown = el('b', 'cvr-nv', '—');
    r2.appendChild(cardNameShown);
    names.appendChild(r2);
    sheet.appendChild(names);

    var verdict = el('div', 'cvr-verdict');
    var vMatch = el('button', 'cvr-v', 'متطابق');
    var vDiff = el('button', 'cvr-v', 'مختلف');
    vMatch.type = 'button'; vDiff.type = 'button';
    verdict.appendChild(vMatch);
    verdict.appendChild(vDiff);
    var vWhy = el('span', 'cvr-vwhy', '');
    verdict.appendChild(vWhy);
    sheet.appendChild(verdict);

    var state = { v: '' };
    function setVerdict(v) {
      state.v = v;
      vMatch.classList.toggle('on', v === 'match');
      vDiff.classList.toggle('on', v === 'diff');
    }
    vMatch.addEventListener('click', function () { setVerdict(state.v === 'match' ? '' : 'match'); });
    vDiff.addEventListener('click', function () { setVerdict(state.v === 'diff' ? '' : 'diff'); });

    var data = el('div', 'cvr-data');
    data.appendChild(el('div', 'cvr-dh', 'بيانات البطاقة — بتكتبها انت من الصورة'));

    var inName = document.createElement('input');
    inName.type = 'text';
    inName.placeholder = 'الاسم زي ما هو على البطاقة';
    data.appendChild(cardField('الاسم', inName));

    var inNid = document.createElement('input');
    inNid.type = 'tel';
    inNid.maxLength = 14;
    inNid.setAttribute('dir', 'ltr');
    inNid.setAttribute('inputmode', 'numeric');
    inNid.placeholder = '14 رقم';
    data.appendChild(cardField('الرقم القومي', inNid));

    var inDob = document.createElement('input');
    inDob.type = 'date';
    inDob.setAttribute('dir', 'ltr');
    var dobWrap = el('div', 'cvr-dob');
    dobWrap.appendChild(inDob);
    var ageTxt = el('span', 'cvr-age', '');
    dobWrap.appendChild(ageTxt);
    data.appendChild(cardField('الميلاد / السن', dobWrap));

    var inAddr = document.createElement('input');
    inAddr.type = 'text';
    inAddr.placeholder = 'العنوان اللي على البطاقة';
    data.appendChild(cardField('العنوان', inAddr));

    var inJob = document.createElement('input');
    inJob.type = 'text';
    inJob.placeholder = 'المهنة';
    data.appendChild(cardField('المهنة', inJob));

    sheet.appendChild(data);

    function syncName() {
      var v = txt(inName.value);
      cardNameShown.textContent = v || '—';
      var r = nameVerdict(row.account_name, v);
      vWhy.textContent = r.why || 'المقارنة بتتجاوز العربي/الإنجليزي والاسم الزيادة. الحكم الأخير ليك.';
      if (!state.v && r.state) setVerdict(r.state);
      if (state.v === 'match' && r.state === 'diff') setVerdict('diff');
    }
    inName.addEventListener('input', syncName);

    var nidFull = '';
    function maskNid(v) {
      v = digits(v);
      if (v.length !== 14) return v;
      return v.slice(0, 2) + '•••••' + v.slice(-7);
    }
    inNid.addEventListener('input', function () {
      this.value = String(this.value || '').replace(/[^0-9]/g, '').slice(0, 14);
      nidFull = this.value;
    });
    inNid.addEventListener('focus', function () { this.value = nidFull; });
    inNid.addEventListener('blur', function () { if (digits(nidFull).length === 14) this.value = maskNid(nidFull); });
    inDob.addEventListener('change', function () { ageTxt.textContent = ageFrom(this.value); });

    sheet.appendChild(el('div', 'cvr-foot',
      (row.submitted_at ? 'اتقدّم ' + whenText(row.submitted_at) : '') +
      ' · الصور بتتمسح بعد القرار · البيانات بتتمسح مع الحساب بعد ٩٠ يوم خمول'));

    var acts = el('div', 'cvr-acts');
    var bOk = el('button', 'cvr-ok', 'موافقة وتوثيق');
    var bNo = el('button', 'cvr-no', 'رفض');
    bOk.type = 'button'; bNo.type = 'button';
    acts.appendChild(bOk);
    acts.appendChild(bNo);
    sheet.appendChild(acts);

    var msg = el('div', 'cvr-msg', '');
    sheet.appendChild(msg);

    var rej = el('div', 'cvr-rej');
    rej.style.display = 'none';
    rej.appendChild(el('div', 'cvr-dh', 'سبب الرفض'));
    var chips = el('div', 'cvr-chips');
    var picked = { key: '' };
    var ta = document.createElement('textarea');
    ta.rows = 3;
    var chipsBtns = [];
    REJECT_REASONS.forEach(function (rs) {
      var b = el('button', 'cvr-chip', rs.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        picked.key = rs.key;
        chipsBtns.forEach(function (z) { z.classList.remove('on'); });
        b.classList.add('on');
        ta.value = rejectNote(rs.key, row.account_name, inName.value);
      });
      chipsBtns.push(b);
      chips.appendChild(b);
    });
    rej.appendChild(chips);
    rej.appendChild(el('div', 'cvr-fl', 'اللي هيشوفه صاحب الحساب (تعدّل فيه قبل الإرسال):'));
    ta.placeholder = 'سبب الرفض اللي هيوصل لصاحب الحساب';
    rej.appendChild(ta);
    var bSend = el('button', 'cvr-send', 'إرسال الرفض');
    bSend.type = 'button';
    rej.appendChild(bSend);
    sheet.appendChild(rej);

    function setBusy(on) { bOk.disabled = on; bNo.disabled = on; bSend.disabled = on; }
    function fail(text) { setBusy(false); msg.style.color = '#B91C1C'; msg.textContent = text; }

    bNo.addEventListener('click', function () {
      rej.style.display = (rej.style.display === 'none') ? '' : 'none';
      msg.textContent = '';
    });

    async function deletePhotos() {
      var paths = [row.front_path, row.back_path, row.selfie_path].filter(Boolean);
      if (!paths.length) return true;
      try {
        var d = await supabaseClient.storage.from('card-review').remove(paths);
        if (d && d.error) return false;
        await supabaseClient.from('card_verifications').update({
          front_path: null, back_path: null, selfie_path: null,
          photos_deleted_at: new Date().toISOString()
        }).eq('id', row.id);
        row.front_path = row.back_path = row.selfie_path = null;
        return true;
      } catch (e) { return false; }
    }

    async function reviewerId() {
      try {
        var u = await supabaseClient.auth.getUser();
        return (u && u.data && u.data.user) ? u.data.user.id : null;
      } catch (e) { return null; }
    }

    bOk.addEventListener('click', async function () {
      var nmv = txt(inName.value);
      var nid = digits(nidFull);
      if (!nmv) { fail('اكتب الاسم اللي على البطاقة الأول.'); inName.focus(); return; }
      if (nid.length !== 14) { fail('الرقم القومي لازم يكون 14 رقم.'); inNid.focus(); return; }

      setBusy(true);
      msg.style.color = '#697589';
      msg.textContent = 'جاري الحفظ...';

      var by = await reviewerId();
      var up = await supabaseClient.from('card_verifications').update({
        status: 'approved',
        card_name: nmv,
        national_id: nid,
        birth_date: txt(inDob.value) || null,
        card_address: txt(inAddr.value) || null,
        job: txt(inJob.value) || null,
        reject_reason: null,
        reject_note: null,
        reviewed_by: by,
        reviewed_at: new Date().toISOString()
      }).eq('id', row.id);

      if (up && up.error) { fail('الحفظ ما تمش: ' + (up.error.message || '')); return; }

      // العلامة فوراً: نفس دالة الأدمن اللي في تاب التوثيق
      var kind = '', rowId = null;
      try {
        var t = await supabaseClient.from('technicians').select('id').eq('user_id', row.user_id).maybeSingle();
        if (t && !t.error && t.data && t.data.id) { kind = 'tech'; rowId = t.data.id; }
      } catch (e) {}
      if (!rowId) {
        try {
          var c = await supabaseClient.from('centers').select('id').eq('user_id', row.user_id).maybeSingle();
          if (c && !c.error && c.data && c.data.id) { kind = 'center'; rowId = c.data.id; }
        } catch (e) {}
      }
      if (!rowId) {
        try {
          var cu = await supabaseClient.from('customers').select('id').eq('user_id', row.user_id).maybeSingle();
          if (cu && !cu.error && cu.data && cu.data.id) { kind = 'customer'; rowId = cu.data.id; }
        } catch (e) {}
      }
      if (rowId) {
        try {
          var vr = await supabaseClient.rpc('admin_set_verified', { p_kind: kind, p_id: rowId, p_value: true });
          if (vr && vr.error) msg.textContent = 'اتحفظ، بس العلامة ما اتحطتش: ' + (vr.error.message || '');
        } catch (e) {}
      } else {
        msg.style.color = '#B45309';
        msg.textContent = 'اتحفظ، بس مفيش صف مربوط بالحساب ده — اربطه من «بدون حساب» وبعدين وثّقه.';
      }

      var photosGone = await deletePhotos();
      if (!photosGone) msg.textContent = 'اتحفظ، بس الصور ما اتمسحتش — امسحها من Storage ← card-review.';

      setBusy(false);
      msg.style.color = '#15803D';
      msg.textContent = 'تم التوثيق ✓';
      try { window.dispatchEvent(new CustomEvent('repair:verified', { detail: { value: true } })); } catch (e) {}
      setTimeout(function () { close(); load(); }, 900);
    });

    bSend.addEventListener('click', async function () {
      if (!picked.key && !txt(ta.value)) { fail('اختار سبب الرفض الأول.'); return; }
      setBusy(true);
      msg.style.color = '#697589';
      msg.textContent = 'جاري الإرسال...';

      var by = await reviewerId();
      var up = await supabaseClient.from('card_verifications').update({
        status: 'rejected',
        reject_reason: picked.key || 'other',
        reject_note: txt(ta.value) || rejectNote(picked.key, row.account_name, inName.value),
        card_name: txt(inName.value) || null,
        reviewed_by: by,
        reviewed_at: new Date().toISOString()
      }).eq('id', row.id);

      if (up && up.error) { fail('الرفض ما اتبعتش: ' + (up.error.message || '')); return; }

      await deletePhotos();
      setBusy(false);
      msg.style.color = '#15803D';
      msg.textContent = 'اتبعت الرفض ✓';
      setTimeout(function () { close(); load(); }, 900);
    });

    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    var oldClose = close;
    close = function () {
      document.body.style.overflow = '';
      oldClose();
    };
    ov.addEventListener('click', function (e) { if (e.target === ov) { document.body.style.overflow = ''; } });
    inName.focus();
  }

  function renderCards(box) {
    if (CARD_ERR) {
      box.appendChild(el('div', 'vrf-err', CARD_ERR));
      return;
    }
    var rows = CARD_ROWS.filter(function (c) { return c && c.status === 'pending'; });
    var countEl = document.getElementById('vrfCount');
    if (countEl) {
      countEl.textContent = rows.length
        ? (rows.length === 1 ? 'طلب واحد مستني المراجعة' : (rows.length === 2 ? 'طلبين مستنيين المراجعة' : rows.length + ' طلبات مستنية المراجعة'))
        : 'مفيش طلبات توثيق بالبطاقة مستنية';
    }
    if (!rows.length) {
      box.appendChild(el('div', 'vrf-empty', 'مفيش طلبات توثيق بالبطاقة مستنية. لما أي حساب (فني أو عميل أو مركز) يدوس «تحقق الآن» ويصوّر، الطلب هيظهر هنا.'));
      return;
    }
    rows.slice().sort(function (a, b) {
      return String(a.created_at || '').localeCompare(String(b.created_at || ''));
    }).forEach(function (r) { box.appendChild(cardRowEl(r)); });
  }


  /* صور قديمة بلا صاحب (حساب اتمسح أو رفع اتقطع) — بنمسحها بعد 14 يوم */
  async function sweepOrphans() {
    try {
      var root = await supabaseClient.storage.from('card-review').list('', { limit: 100 });
      if (!root || root.error || !root.data) return;
      var folders = root.data.filter(function (x) { return x && x.name && !x.id; });
      var cutoff = Date.now() - 14 * 24 * 3600 * 1000;
      for (var i = 0; i < folders.length && i < 25; i++) {
        var f = folders[i];
        var ls = await supabaseClient.storage.from('card-review').list(f.name, { limit: 50 });
        if (!ls || ls.error || !ls.data) continue;
        var old = ls.data.filter(function (o) {
          var t = o && (o.created_at || o.updated_at);
          return t && new Date(t).getTime() < cutoff;
        }).map(function (o) { return f.name + '/' + o.name; });
        if (old.length) await supabaseClient.storage.from('card-review').remove(old);
      }
    } catch (e) {}
  }

  async function loadCards() {
    CARD_ROWS = [];
    CARD_ERR = '';
    try {
      var r = await supabaseClient.from('card_verifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (r && r.error) {
        CARD_ERR = 'مش قادر أقرا طلبات البطاقة: ' + (r.error.message || '') + ' — شغّل ملف card-verify-sql في سوبابيز → SQL Editor.';
      } else if (r && r.data) {
        CARD_ROWS = r.data;
      }
    } catch (e) {
      CARD_ERR = 'حصل خطأ في تحميل طلبات البطاقة: ' + (e && e.message ? e.message : e);
    }
    ITEMS.cards = CARD_ROWS.filter(function (c) { return c && c.status === 'pending'; });

    // تنضيف: أي طلب اتاخد فيه قرار ولسه فيه صور مخزنة — بنمسحها
    var left = CARD_ROWS.filter(function (c) {
      return c && c.status !== 'pending' && (c.front_path || c.back_path || c.selfie_path);
    }).slice(0, 15);
    for (var i = 0; i < left.length; i++) {
      var c = left[i];
      var paths = [c.front_path, c.back_path, c.selfie_path].filter(Boolean);
      if (!paths.length) continue;
      try {
        var d = await supabaseClient.storage.from('card-review').remove(paths);
        if (!d || !d.error) {
          await supabaseClient.from('card_verifications').update({
            front_path: null, back_path: null, selfie_path: null,
            photos_deleted_at: new Date().toISOString()
          }).eq('id', c.id);
          c.front_path = c.back_path = c.selfie_path = null;
        }
      } catch (e) {}
    }

    sweepOrphans();
  }

  async function load() {
    if (loading) return;
    loading = true;
    ERRORS = [];
    DIAG = '';
    var box = document.getElementById('vrfList');
    if (box) box.innerHTML = '<div class="vrf-empty">جاري التحميل...</div>';

    var aRes = null, cRes = null, tRes = null, nRes = null, qRes = null;
    try {
      aRes = await supabaseClient.from('accounts').select('*').order('created_at', { ascending: false });
      cRes = await supabaseClient.from('customers').select('*').order('created_at', { ascending: false });
      tRes = await supabaseClient.from('technicians').select('*').order('created_at', { ascending: false });
      nRes = await supabaseClient.from('centers').select('*').order('created_at', { ascending: false });
      qRes = await supabaseClient.from('repair_requests')
        .select('id, order_no, customer_name, customer_phone, device_type, status, customer_id, created_at')
        .order('created_at', { ascending: false })
        .limit(200);
    } catch (e) {
      ERRORS.push('حصل خطأ في التحميل: ' + (e && e.message ? e.message : e));
    }

    noteError('الحسابات (accounts)', aRes);
    noteError('العملاء (customers)', cRes);
    noteError('الفنيين (technicians)', tRes);
    noteError('المراكز (centers)', nRes);
    noteError('الطلبات (repair_requests)', qRes);

    var accounts = (aRes && aRes.data) || [];
    allAccounts = accounts;   // قايمة الحسابات لبحث لوحة الربط
    var customers = (cRes && cRes.data) || [];
    var technicians = (tRes && tRes.data) || [];
    var centers = (nRes && nRes.data) || [];

    DIAG = 'المصادر: accounts ' + accounts.length + ' · customers ' + customers.length +
      ' · technicians ' + technicians.length + ' · centers ' + centers.length;

    // الإدارة من admin_roles — بنسأل بـstaff_ids_for (نفس مصدر العلامة الذهبية)
    var staffIds = [];
    try {
      var ids = [];
      technicians.forEach(function (t) { if (t && t.user_id) ids.push(t.user_id); });
      customers.forEach(function (c) { if (c && c.user_id) ids.push(c.user_id); });
      if (ids.length && supabaseClient.rpc) {
        var sRes = await supabaseClient.rpc('staff_ids_for', { p_ids: ids });
        if (!sRes.error && sRes.data) staffIds = sRes.data;
      }
    } catch (e) { /* لو الدالة مش موجودة، بنكمل من غير تمييز الإدارة */ }

    build(accounts, customers, technicians, centers, (qRes && qRes.data) || [], staffIds);
    dedupe();
    normalizeBuckets();

    await loadCards();
    renderDiag();
    if (!cardPicked && ITEMS.cards.length) cur = 'cards';
    renderTabs();
    renderList();
    loading = false;
  }

  function buildSearch() {
    var panel = document.getElementById('panel-verify');
    if (!panel || document.getElementById('vrfSearch')) return;
    var wrap = document.createElement('div');
    wrap.className = 'vrf-search';
    var inp = document.createElement('input');
    inp.id = 'vrfSearchInput';
    inp.type = 'text';
    inp.setAttribute('placeholder', 'اكتب الإيميل أو الاسم أو الموبايل…');
    inp.setAttribute('autocomplete', 'off');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'vrf-x';
    x.textContent = 'مسح';
    x.addEventListener('click', function () { inp.value = ''; Q = ''; renderList(); inp.focus(); });
    inp.addEventListener('input', function () { Q = inp.value; renderList(); });
    wrap.appendChild(inp);
    wrap.appendChild(x);
    var tabs = document.getElementById('vrfTabs');
    if (tabs && tabs.parentNode) tabs.parentNode.insertBefore(wrap, tabs);
    else panel.insertBefore(wrap, panel.firstChild);
  }

  injectCss();
  buildSearch();

  var tabBtn = document.querySelector('.adm-tab[data-panel="verify"]');
  if (tabBtn) tabBtn.addEventListener('click', function () { load(); });

  function maybeLoad() { if ((location.hash || '').replace('#', '') === 'verify') load(); }
  window.addEventListener('hashchange', maybeLoad);
  maybeLoad();

  window.vrfAdminReload = load;
})();
