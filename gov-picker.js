/* ===== GovPicker — قائمة اختيار منسّقة (محافظة / مدينة) =====
   بتشتغل على أي <select data-govpick> من غير ما تغيّر كود الصفحة:
   الـselect بيفضل موجود ومخفي فوق الزرار، فالكود القديم بيقرأ .value
   وبيسمع change زي ما هو. */
(function () {
  'use strict';
  if (window.GovPicker) return;

  var CSS = [
    '.gp-field{position:relative;width:100%;}.row>.gp-field,.filters>.gp-field{flex:1 1 0;width:auto;min-width:0;}',
    '.gp-trigger{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;',
    'min-height:48px;padding:12px 14px;border:1px solid #d8e0ee;border-radius:10px;background:#fff;',
    'color:#17243b;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer;text-align:right;',
    'direction:rtl;line-height:1.3;transition:border-color .16s,box-shadow .16s;}',
    '.gp-trigger:hover{border-color:#c7b6ee;}',
    '.gp-trigger:focus-visible{outline:none;border-color:#4C1D95;box-shadow:0 0 0 3px rgba(76,29,149,.14);}',
    '.gp-trigger .gp-val{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.gp-trigger.gp-empty .gp-val{color:#94a3b8;font-weight:500;}',
    '.gp-trigger .gp-chev{flex:0 0 auto;width:18px;height:18px;color:#4C1D95;opacity:.8;}',
    '.gp-trigger:disabled,.gp-trigger.gp-off{background:#f1f5f9;color:#94a3b8;border-color:#e2e8f0;cursor:default;}',
    '.gp-trigger:disabled .gp-chev,.gp-trigger.gp-off .gp-chev{opacity:.35;}',
    '.gp-select{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;',
    'margin:0 !important;padding:0 !important;border:0 !important;opacity:0 !important;',
    'pointer-events:none !important;font-size:16px !important;z-index:2;}',
    '.gp-ov{position:fixed;inset:0;background:rgba(20,10,40,.55);z-index:9700;display:none;',
    'align-items:flex-end;justify-content:center;padding:0;}',
    '.gp-ov.gp-on{display:flex;}',
    '.gp-sheet{width:100%;max-width:520px;background:#fff;border-radius:18px 18px 0 0;',
    'max-height:82vh;display:flex;flex-direction:column;overflow:hidden;direction:rtl;',
    'box-shadow:0 -12px 40px rgba(20,10,40,.28);}',
    '.gp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;',
    'padding:14px 16px 10px;border-bottom:1px solid #EFE9FB;flex:0 0 auto;}',
    '.gp-head b{font-size:15px;color:#3B1578;font-weight:800;}',
    '.gp-x{width:34px;height:34px;border:none;background:#F4F0FE;color:#4C1D95;border-radius:50%;',
    'font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;}',
    '.gp-search{flex:0 0 auto;padding:10px 14px;}',
    '.gp-search input{width:100%;padding:11px 13px;border:1px solid #d8e0ee;border-radius:10px;',
    'font-family:inherit;font-size:15px;background:#F8F6FE;color:#17243b;margin:0;}',
    '.gp-list{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 12px 16px;flex:1 1 auto;}',
    '.gp-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;',
    'min-height:48px;padding:11px 14px;margin-bottom:6px;border:1px solid #EFE9FB;border-radius:12px;',
    'background:#fff;color:#17243b;font-family:inherit;font-size:15px;font-weight:600;',
    'text-align:right;direction:rtl;cursor:pointer;line-height:1.35;}',
    '.gp-opt:hover{background:#F8F4FE;}',
    '.gp-opt.gp-sel{background:#F1EAFE;border-color:#4C1D95;color:#3B1578;font-weight:800;}',
    '.gp-opt .gp-tick{flex:0 0 auto;width:18px;height:18px;color:#4C1D95;opacity:0;}',
    '.gp-opt.gp-sel .gp-tick{opacity:1;}',
    '.gp-empty-msg{padding:26px 10px;text-align:center;color:#94a3b8;font-size:14px;}',
    '@media (min-width:600px){.gp-ov{align-items:center;padding:20px;}',
    '.gp-sheet{border-radius:18px;max-height:76vh;}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('gp-css')) return;
    var s = document.createElement('style');
    s.id = 'gp-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var CHEV = '<svg class="gp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"></path></svg>';
  var TICK = '<svg class="gp-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>';

  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function labelOf(sel) {
    var t = '';
    var f = sel.getAttribute('data-gp-title');
    if (f) return f;
    var lab = sel.id ? document.querySelector('label[for="' + sel.id + '"]') : null;
    if (lab) t = (lab.textContent || '').trim();
    if (!t) t = sel.getAttribute('aria-label') || '';
    if (!t) {
      var p = sel.closest('.form-group, .field, .fg, .gp-field') || sel.parentNode;
      var h = p ? p.querySelector('h2, h3') : null;
      if (h) t = (h.textContent || '').trim();
    }
    return t || 'اختار';
  }

  function currentText(sel) {
    var o = sel.options[sel.selectedIndex];
    if (!o) return '';
    return (o.textContent || '').trim();
  }

  function opts(sel) {
    var out = [];
    for (var i = 0; i < sel.options.length; i++) {
      var o = sel.options[i];
      out.push({ v: o.value, t: (o.textContent || '').trim(), dis: !!o.disabled });
    }
    return out;
  }

  var open = null; // { ov, sel, list, search }

  function close() {
    if (!open) return;
    open.ov.classList.remove('gp-on');
    var o = open;
    open = null;
    setTimeout(function () {
      if (o.ov.parentNode) o.ov.parentNode.removeChild(o.ov);
    }, 0);
    document.body.style.overflow = '';
  }

  function renderList(state) {
    var sel = state.sel;
    var q = norm(state.search ? state.search.value : '');
    var list = state.list;
    list.innerHTML = '';
    var all = opts(sel);
    var shown = 0;
    all.forEach(function (o) {
      if (q && norm(o.t).indexOf(q) === -1) return;
      if (o.v === '' && all.length > 1) return; // الخيار الفاضي مش بنعرضه
      shown++;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gp-opt' + (o.v === sel.value ? ' gp-sel' : '');
      var sp = document.createElement('span');
      sp.textContent = o.t;
      b.appendChild(sp);
      b.insertAdjacentHTML('beforeend', TICK);
      if (o.dis) { b.disabled = true; b.style.opacity = '.45'; }
      b.addEventListener('click', function () {
        sel.value = o.v;
        try {
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) {
          var ev = document.createEvent('HTMLEvents');
          ev.initEvent('change', true, false);
          sel.dispatchEvent(ev);
        }
        syncTrigger(sel);
        close();
        try { sel.focus({ preventScroll: true }); } catch (e2) {}
      });
      list.appendChild(b);
    });
    if (!shown) {
      var e = document.createElement('div');
      e.className = 'gp-empty-msg';
      e.textContent = 'مفيش نتايج مطابقة.';
      list.appendChild(e);
    }
  }

  function openSheet(sel, trigger) {
    if (open) close();
    var ov = document.createElement('div');
    ov.className = 'gp-ov';

    var sheet = document.createElement('div');
    sheet.className = 'gp-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');

    var head = document.createElement('div');
    head.className = 'gp-head';
    var b = document.createElement('b');
    b.textContent = labelOf(sel);
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'gp-x';
    x.setAttribute('aria-label', 'إغلاق');
    x.innerHTML = '&times;';
    x.addEventListener('click', close);
    head.appendChild(b);
    head.appendChild(x);
    sheet.appendChild(head);

    var state = { ov: ov, sel: sel, list: null, search: null };

    var all = opts(sel);
    if (all.length > 8) {
      var wrapS = document.createElement('div');
      wrapS.className = 'gp-search';
      var inp = document.createElement('input');
      inp.type = 'search';
      inp.placeholder = 'ابحث';
      inp.setAttribute('autocomplete', 'off');
      inp.addEventListener('input', function () { renderList(state); });
      wrapS.appendChild(inp);
      sheet.appendChild(wrapS);
      state.search = inp;
    }

    var list = document.createElement('div');
    list.className = 'gp-list';
    state.list = list;
    sheet.appendChild(list);
    ov.appendChild(sheet);

    ov.addEventListener('click', function (e) {
      if (e.target === ov) close();
    });

    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    renderList(state);
    ov.classList.add('gp-on');
    open = state;

    // ننزل عند الاختيار الحالي
    setTimeout(function () {
      var cur = list.querySelector('.gp-sel');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
    }, 30);
  }

  function syncTrigger(sel) {
    var w = sel.__gpWrap;
    if (!w) return;
    var t = w.querySelector('.gp-trigger');
    var v = w.querySelector('.gp-val');
    var txt = currentText(sel);
    var isEmpty = sel.value === '' || /^(اختر|اختار)/.test(txt);
    v.textContent = txt || 'اختار';
    t.classList.toggle('gp-empty', isEmpty);
    t.disabled = !!sel.disabled;
    t.classList.toggle('gp-off', !!sel.disabled);
  }

  function build(sel) {
    if (!sel || sel.__gpWrap) return;
    injectCSS();

    var wrap = document.createElement('div');
    wrap.className = 'gp-field';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add('gp-select');
    sel.setAttribute('tabindex', '-1');

    var t = document.createElement('button');
    t.type = 'button';
    t.className = 'gp-trigger';
    t.innerHTML = '<span class="gp-val"></span>' + CHEV;
    t.addEventListener('click', function () {
      if (sel.disabled) return;
      openSheet(sel, t);
    });
    wrap.insertBefore(t, sel);
    sel.__gpWrap = wrap;
    syncTrigger(sel);

    // أي تغيير في الاختيارات أو الحالة → نحدّث الزرار
    var mo = new MutationObserver(function () { syncTrigger(sel); });
    mo.observe(sel, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    sel.addEventListener('change', function () { syncTrigger(sel); });
    sel.__gpMO = mo;
  }

  function init(root) {
    var scope = root || document;
    var sels = scope.querySelectorAll('select[data-govpick]');
    Array.prototype.forEach.call(sels, build);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open) close();
  });


  /* نفس الـ27 محافظة المستخدمة في فورم الطلب — مصدر واحد للصفحات اللي بتستخدم البيكر */
  if (!window.GOVS_DATA) window.GOVS_DATA = {"القاهرة": ["مدينة نصر","مصر الجديدة","المعادي","حلوان","وسط البلد","شبرا","الزيتون","عين شمس","المطرية","السيدة زينب","مصر القديمة","الخليفة","الدرب الأحمر","بولاق","الزاوية الحمراء","الشرابية","روض الفرج","منشية ناصر","التبين","طرة","النزهة","حدائق القبة","الوايلي","الأميرية","الساحل","العجوزة","الدقي","المهندسين","الأزبكية","عابدين","الجمالية","الموسكي","المقطم","التجمع الخامس","القاهرة الجديدة"],"الجيزة": ["الجيزة","الدقي","المهندسين","العجوزة","الهرم","فيصل","بولاق الدكرور","الحوامدية","البدرشين","الصف","أطفيح","العياط","الواحات البحرية","6 أكتوبر","الشيخ زايد","أبو النمرس","منشأة القناطر","أوسيم","كرداسة","ناهيا"],"القليوبية": ["بنها","الخانكة","كفر شكر","قليوب","القناطر الخيرية","شبين القناطر","طوخ","قها","العبور","الخصوص"],"الإسكندرية": ["الإسكندرية","المنتزه","شرق","وسط","غرب","العجمي","العامرية","برج العرب","الدخيلة","أبو قير","سيدي بشر","المندرة","العصافرة","كرموز","محرم بك","سموحة","سيدي جابر","العطارين","الجمرك","اللبان","المكس"],"الدقهلية": ["المنصورة","ميت غمر","طلخا","دكرنس","أجا","منية النصر","السنبلاوين","تمي الأمديد","الجمالية","شربين","بلقاس","المطرية","بني عبيد","الكردي","نبروه","جمصة"],"الشرقية": ["الزقازيق","بلبيس","منيا القمح","أبو حماد","ههيا","أبو كبير","فاقوس","كفر صقر","أولاد صقر","الحسينية","ديرب نجم","مشتول السوق","الإبراهيمية","القرين","صان الحجر","منشأة أبو عمر"],"البحيرة": ["دمنهور","كفر الدوار","رشيد","إدكو","أبو المطامير","أبو حمص","الدلنجات","المحمودية","الرحمانية","إيتاي البارود","حوش عيسى","شبراخيت","كوم حمادة","بدر","وادي النطرون","النوبارية"],"المنوفية": ["شبين الكوم","منوف","أشمون","الباجور","قويسنا","بركة السبع","تلا","الشهداء","السادات","سرس الليان"],"الغربية": ["طنطا","المحلة الكبرى","كفر الزيات","زفتى","السنطة","بسيون","سمنود","قطور"],"كفر الشيخ": ["كفر الشيخ","دسوق","فوه","مطوبس","سيدي سالم","قلين","بيلا","الرياض","الحامول","بلطيم"],"دمياط": ["دمياط","رأس البر","فارسكور","كفر سعد","الزرقا","السرو","كفر البطيخ","ميت أبو غالب"],"بورسعيد": ["بورسعيد","بورفؤاد","المناخ","الزهور","الشرق","الضواحي","الجنوب","العرب"],"الإسماعيلية": ["الإسماعيلية","فايد","القنطرة شرق","القنطرة غرب","التل الكبير","أبو صوير","القصاصين"],"السويس": ["السويس","الأربعين","عتاقة","فيصل","الجناين"],"شمال سيناء": ["العريش","بئر العبد","الشيخ زويد","رفح","الحسنة","نخل"],"جنوب سيناء": ["الطور","شرم الشيخ","دهب","نويبع","سانت كاترين","أبو رديس","أبو زنيمة","رأس سدر"],"بني سويف": ["بني سويف","الواسطى","ناصر","إهناسيا","ببا","الفشن","سمسطا"],"الفيوم": ["الفيوم","سنورس","إطسا","طامية","يوسف الصديق","أبشواي"],"المنيا": ["المنيا","ملوي","سمالوط","بني مزار","مطاي","أبوقرقاص","مغاغة","دير مواس","العدوة","المنيا الجديدة"],"أسيوط": ["أسيوط","ديروط","القوصية","منفلوط","أبنوب","أبو تيج","الغنايم","ساحل سليم","البداري","صدفا","أسيوط الجديدة"],"سوهاج": ["سوهاج","طهطا","جرجا","المراغة","المنشاة","البلينا","أخميم","ساقلته","دار السلام","جهينة","العسيرات","سوهاج الجديدة"],"قنا": ["قنا","نجع حمادي","قفط","دشنا","الوقف","فرشوط","أبو تشت","قنا الجديدة"],"الأقصر": ["الأقصر","إسنا","أرمنت","الطود","البياضية","القرنة","الزينية"],"أسوان": ["أسوان","كوم أمبو","دراو","إدفو","نصر النوبة","أسوان الجديدة","أبو سمبل"],"البحر الأحمر": ["الغردقة","سفاجا","القصير","مرسى علم","رأس غارب","حلايب","شلاتين"],"الوادي الجديد": ["الخارجة","الداخلة","الفرافرة","باريس","بلاط"],"مطروح": ["مرسى مطروح","الحمام","العلمين","الضبعة","سيدي براني","السلوم","النجيلة","سيوة"]};

  window.GovPicker = { init: init, refresh: function () { init(document); } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(document); });
  } else {
    init(document);
  }
  window.addEventListener('load', function () { init(document); });
})();
