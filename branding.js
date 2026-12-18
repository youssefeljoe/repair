/* =====================================================================
   REPAIR — الهوية
   بيقرا اللوجو من إعدادات الموقع (site_content) وبيحطه في كل صفحة
   بدل النص المكتوب. لو مفيش لوجو مرفوع، مبيعملش أي حاجة.
   بيتحمّل في كل صفحة زي pwa.js.
   ===================================================================== */
(function () {
  var STORAGE = 'https://oytkpvhpodgqpkcnddab.supabase.co/storage/v1/object/public/branding/';
  var LOGO_KEY = 'logo_url';
  var VER_KEY = 'logo_ver';
  var CACHE_KEY = 'repairLogo';   // نفس المفتاح اللي السكربت الصغير في <head> بيقراه

  var state = { url: '', ver: '' };

  // الكاش: لينك اللوجو + النسخة + نسبة العرض للطول.
  // النسبة بتخلّي السكربت اللي في <head> يرسم اللوجو بمقاسه الصح قبل أي تحميل.
  function readCache() {
    try {
      var r = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return (r && r.u) ? r : null;
    } catch (e) { return null; }
  }

  function writeCache(url, ver, ratio, icon) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ u: url, v: ver || '', r: ratio || 0, i: icon || '' }));
    } catch (e) { /* التخزين مقفول (وضع خاص) — بنكمل عادي من غير كاش */ }
  }

  function injectCss() {
    if (document.getElementById('brandCss')) return;
    var st = document.createElement('style');
    st.id = 'brandCss';
    st.textContent =
      '.logo .site-logo{height:1.12em;max-height:46px;width:auto;display:block;}' +
      '.brand .logo .site-logo{max-height:56px;}' +
      'h1 .site-logo{height:1.1em;max-height:54px;width:auto;display:block;margin:0 auto;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function setLink(rel, href, sizes) {
    if (!href) return;
    var el = document.querySelector('link[rel="' + rel + '"]');
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', rel);
      if (sizes) el.setAttribute('sizes', sizes);
      (document.head || document.documentElement).appendChild(el);
    }
    el.setAttribute('href', href);
  }

  function makeImg(cls) {
    var img = document.createElement('img');
    img.className = 'site-logo' + (cls ? ' ' + cls : '');
    img.alt = 'REPAIR';
    img.src = state.url;
    return img;
  }

  // بنحط الصورة مكان النص بعد ما تكون جاهزة، عشان مفيش لحظة فاضية
  function swapInto(box, cls) {
    var img = makeImg(cls || '');
    var done = function () {
      box.setAttribute('data-brand', '1');
      if (img.naturalWidth && img.naturalHeight) {
        writeCache(state.url, state.ver, +(img.naturalWidth / img.naturalHeight).toFixed(3), state.url || iconUrl());
      }
    };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    box.textContent = '';
    box.appendChild(img);
    if (img.complete && img.naturalWidth) done();
  }

  function iconUrl() {
    var v = state.ver ? ('?v=' + encodeURIComponent(state.ver)) : '';
    return STORAGE + 'icons/icon-192.png' + v;
  }

  // بيستبدل اللوجو النصي في الهيدر (وفي عناوين الدخول) بصورة
  function apply() {
    if (!state.url) return;
    injectCss();

    var logos = document.querySelectorAll('.logo');
    for (var i = 0; i < logos.length; i++) {
      var box = logos[i];
      if (box.getAttribute('data-brand') === '1') continue;
      swapInto(box, '');
    }

    var heads = document.querySelectorAll('h1');
    for (var j = 0; j < heads.length; j++) {
      var h = heads[j];
      if (h.getAttribute('data-brand') === '1') continue;
      var txt = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt !== 'REPAIR' && txt !== 'REPAIR.') continue;
      swapInto(h, '');
    }

    var v = state.ver ? ('?v=' + encodeURIComponent(state.ver)) : '';
    // الأيقونة تتبع نفس اللوجو المرفوع، ولو مفيش لوجو بنسيب أيقونة التطبيق الأصلية
    var iconHref = state.url ? state.url : (STORAGE + 'icons/icon-192.png' + v);
    setLink('icon', iconHref, '192x192');
    setLink('apple-touch-icon', state.url ? state.url : (STORAGE + 'icons/apple-touch-icon.png' + v), '180x180');
  }

  function pickClient() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }

  async function load() {
    if (!pickClient()) return;
    try {
      var res = await supabaseClient.from('site_content').select('key,value').in('key', [LOGO_KEY, VER_KEY]);
      // لو القراءة فشلت أو رجعت فاضي: سايبين اللي في الكاش شغال (لو موجود)
      if (res.error || !res.data) return;
      var map = {};
      res.data.forEach(function (r) { map[r.key] = r.value; });
      state.url = map[LOGO_KEY] || '';
      state.ver = map[VER_KEY] || '';
      if (state.url) {
        // لو اللينك من غير نسخة، نضيف النسخة عشان المتصفح ما يعلقش على صورة قديمة
        if (state.ver && state.url.indexOf('?') === -1) {
          state.url = state.url + '?v=' + encodeURIComponent(state.ver);
        }
        // لو نفس اللوجو اللي في الكاش، بنحفظ نسخته الجديدة ونكمل — الصورة معروضة بالفعل
        var c = readCache();
        if (!c || c.u !== state.url) {
          writeCache(state.url, state.ver, 0, state.url || iconUrl());
        }
        apply();
      } else {
        // اللوجو اتشال من اللوحة: لازم يتشال من الكاش ومن الصفحة كمان،
        // وإلا الكاش هيفضل يرسم اللوجو القديم للأبد.
        try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
        state.url = '';
        state.ver = '';
        try {
          Array.prototype.forEach.call(document.querySelectorAll('[data-brand]'), function (box) {
            box.removeAttribute('data-brand');
            box.classList.remove('brand-cached');
            box.textContent = 'REPAIR';
            var sp = document.createElement('span');
            sp.textContent = '.';
            box.appendChild(sp);
          });
        } catch (e) {}
        var fav = document.querySelector('link[rel="icon"]');
        if (fav) fav.setAttribute('href', iconUrl());
        var at = document.querySelector('link[rel="apple-touch-icon"]');
        if (at) at.setAttribute('href', iconUrl());
      }
    } catch (e) {}
  }

  window.repairBrand = {
    refresh: load,
    get logoUrl() { return state.url; }
  };

  function boot() {
    // ١) آخر لوجو معروف من الكاش: بيرسم فورًا، حتى لو الشبكة فشلت أو مفيش جلسة.
    //    كده الصفحة اللي بره الحساب (زي login) ما تفضلش على اللوجو القديم المكتوب في الصفحة.
    var c = readCache();
    if (c && c.u) {
      state.url = c.u;
      state.ver = c.v || '';
      try { apply(); } catch (e) {}
    }
    load();
    // بعض الصفحات بتبني الهيدر بعد التحميل — نعيد المحاولة مرة تانية بهدوء
    setTimeout(load, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
