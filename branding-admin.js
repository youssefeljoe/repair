/* =====================================================================
   REPAIR — قسم «الهوية» في لوحة الأدمن
   رفع اللوجو + توليد أيقونات التطبيق الأربعة + مسح اللوجو.
   بيشتغل مع admin.html، والملفات بتتخزن في Storage (bucket: branding).
   ===================================================================== */
(function () {
  var preview = document.getElementById('brandPreview');
  if (!preview) return;

  var fileEl = document.getElementById('brandFile');
  var saveBtn = document.getElementById('brandSave');
  var saveMsg = document.getElementById('brandMsg');
  var iconsBtn = document.getElementById('brandIcons');
  var iconsMsg = document.getElementById('brandIconsMsg');
  var iconsBox = document.getElementById('brandIconPreview');
  var clearBtn = document.getElementById('brandClear');
  var clearMsg = document.getElementById('brandClearMsg');

  var BUCKET = 'branding';
  var STORAGE = 'https://oytkpvhpodgqpkcnddab.supabase.co/storage/v1/object/public/branding/';
  var ICONS = [
    { path: 'icons/icon-192.png', size: 192, pad: 0.10 },
    { path: 'icons/icon-512.png', size: 512, pad: 0.10 },
    { path: 'icons/icon-maskable-512.png', size: 512, pad: 0.20 },
    { path: 'icons/apple-touch-icon.png', size: 180, pad: 0.08 }
  ];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function msg(node, text, ok) {
    if (!node) return;
    node.textContent = text;
    node.style.color = ok ? '#15803d' : '#b91c1c';
  }

  // رسائل مفهومة بدل نص سوبابيز الخام
  function errText(e) {
    if (!e) return 'حصل خطأ';
    var m = (typeof e === 'string') ? e : (e.message || '');
    var code = (typeof e === 'object') ? String(e.code || e.statusCode || e.error || '') : '';
    var low = String(m).toLowerCase();

    // صلاحيات (RLS) — أشهر حالة: أول مرة اللوجو بيتحفظ كصف جديد في site_content
    if (code === '42501' || low.indexOf('row-level security') !== -1 ||
        low.indexOf('permission denied') !== -1 || low.indexOf('violates row-level') !== -1) {
      return 'مش مسموح — شغّل ملف الصلاحيات branding-sql في سوبابيز → SQL Editor، وبعدها جرّب تاني.';
    }
    // مشاكل التخزين (الباكِت أو صلاحياته)
    if (low.indexOf('bucket') !== -1 || low.indexOf('mime') !== -1 ||
        low.indexOf('payload too large') !== -1 || low.indexOf('object not found') !== -1 ||
        low.indexOf('storage') !== -1) {
      return 'الرفع على التخزين اترفض — شغّل ملف الصلاحيات branding-sql في سوبابيز، وجرّب تاني.';
    }
    if (code === '23505' || low.indexOf('duplicate key') !== -1) {
      return 'الإعداد موجود بالفعل — دوس حفظ تاني.';
    }
    if (low.indexOf('jwt') !== -1 || low.indexOf('not authenticated') !== -1 || low.indexOf('session') !== -1) {
      return 'الجلسة خلصت — اعمل خروج ودخول تاني وارجع للتاب.';
    }
    return m || 'حصل خطأ';
  }

  /* ---------- الصورة ---------- */
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('الصورة مش مقروءة')); };
      img.src = src;
    });
  }

  /* اللوجو بيترسم على خلفية بنفسجي: بنخلي اللون الغامق أبيض،
     والبرتقالي (الترس) بيفضل زي ما هو. لو اللوجو مش شفاف (وراه خلفية)
     بنسيبه زي ما هو عشان ما نطمسهوش. */
  function whiteLogo(img) {
    try {
      var w = img.naturalWidth || img.width || 0;
      var h = img.naturalHeight || img.height || 0;
      if (!w || !h) return img;
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var cx = c.getContext('2d');
      cx.drawImage(img, 0, 0, w, h);
      var data = cx.getImageData(0, 0, w, h);
      var px = data.data;
      var hasAlpha = false;
      for (var i = 3; i < px.length; i += 4) {
        if (px[i] < 250) { hasAlpha = true; break; }
      }
      if (!hasAlpha) return img;
      for (var j = 0; j < px.length; j += 4) {
        if (!px[j + 3]) continue;
        var r = px[j], g = px[j + 1], b = px[j + 2];
        var isOrange = (r > 190 && g > 110 && g < 215 && b < 130);
        if (isOrange) continue;
        px[j] = 255; px[j + 1] = 255; px[j + 2] = 255;
      }
      cx.putImageData(data, 0, 0);
      return c;
    } catch (e) {
      return img;
    }
  }

  function drawIcon(img0, size, padRatio, isSvg) {
    var img = whiteLogo(img0);
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    // خلفية بلون الموقع عشان الأيقونة تبان على أي لانشر
    ctx.fillStyle = '#4C1D95';
    ctx.fillRect(0, 0, size, size);

    var box = Math.round(size * (1 - padRatio * 2));
    var offset = Math.round((size - box) / 2);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (isSvg) {
      // الـSVG بيحافظ على نسبه لوحده جوه المربع
      ctx.drawImage(img, offset, offset, box, box);
    } else {
      var w = img.naturalWidth || img.width || 0;
      var h = img.naturalHeight || img.height || 0;
      if (!w || !h) { ctx.drawImage(img, offset, offset, box, box); }
      else {
        var scale = Math.min(box / w, box / h);
        var dw = Math.round(w * scale);
        var dh = Math.round(h * scale);
        ctx.drawImage(img, Math.round((size - dw) / 2), Math.round((size - dh) / 2), dw, dh);
      }
    }

    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('مش قادر أحوّل الصورة'));
      }, 'image/png');
    });
  }

  async function uploadBlob(path, blob, type) {
    var res = await supabaseClient.storage.from(BUCKET).upload(path, blob, {
      upsert: true,
      contentType: type || 'image/png',
      cacheControl: '300'
    });
    if (res.error) {
      var er = new Error(res.error.message || 'الرفع فشل');
      er.code = res.error.statusCode || res.error.error || '';
      throw er;
    }
    return STORAGE + path;
  }

  async function makeAndUploadIcons(img, isSvg) {
    var done = [];
    for (var i = 0; i < ICONS.length; i++) {
      var spec = ICONS[i];
      var blob = await drawIcon(img, spec.size, spec.pad, isSvg);
      var url = await uploadBlob(spec.path, blob, 'image/png');
      done.push({ url: url, size: spec.size, path: spec.path });
    }
    return done;
  }

  function renderIconPreview(list) {
    if (!iconsBox) return;
    iconsBox.innerHTML = '';
    list.forEach(function (x) {
      var box = el('div', 'brand-icon');
      var im = document.createElement('img');
      im.src = x.url + '?t=' + Date.now();
      im.alt = 'أيقونة ' + x.size;
      box.appendChild(im);
      box.appendChild(el('span', '', x.size + '×' + x.size));
      iconsBox.appendChild(box);
    });
  }

  /* ---------- قراءة الحالة الحالية ---------- */
  async function load() {
    preview.innerHTML = '';
    preview.appendChild(el('div', 'brand-text', 'REPAIR.'));
    preview.appendChild(el('div', 'cn-hint', 'جاري التحميل...'));

    var res = await supabaseClient.from('site_content')
      .select('key,value')
      .in('key', ['logo_url', 'logo_ver', 'logo_motion']);

    if (res.error) {
      preview.innerHTML = '';
      preview.appendChild(el('div', 'cn-hint', 'مش قادر أقرا الإعدادات: ' + errText(res.error)));
      return;
    }

    var map = {};
    (res.data || []).forEach(function (r) { map[r.key] = r.value; });

    // الحركة الحالية (افتراضي: أول ما الموقع يفتح)
    var cur = (map.logo_motion === 'loop') ? 'loop' : 'once';
    Array.prototype.forEach.call(document.querySelectorAll('input[name="logoMotion"]'), function (r) {
      r.checked = (r.value === cur);
    });

    preview.innerHTML = '';
    if (map.logo_url) {
      var im = document.createElement('img');
      im.src = map.logo_url + (map.logo_ver ? '?v=' + map.logo_ver : '?t=' + Date.now());
      im.alt = 'اللوجو الحالي';
      preview.appendChild(im);
      preview.appendChild(el('div', 'cn-hint', 'ده اللوجو اللي ظاهر دلوقتي على الموقع كله.'));
    } else {
      preview.appendChild(el('div', 'brand-text', 'REPAIR.'));
      preview.appendChild(el('div', 'cn-hint', 'مفيش لوجو مرفوع — الموقع بيستخدم النص ده في كل الصفحات.'));
    }
  }

  /* ---------- حفظ اللوجو ---------- */
  if (saveBtn) {
    saveBtn.addEventListener('click', async function () {
      var file = fileEl && fileEl.files ? fileEl.files[0] : null;
      if (!file) { msg(saveMsg, 'اختار صورة اللوجو الأول.', false); return; }
      if (file.size > 3 * 1024 * 1024) { msg(saveMsg, 'الصورة كبيرة — خليها أقل من 3 ميجا.', false); return; }

      var isSvg = String(file.type || '').indexOf('svg') !== -1;
      var ext = isSvg ? 'svg' : ((file.name.split('.').pop() || 'png').toLowerCase());

      saveBtn.disabled = true;
      msg(saveMsg, 'جاري رفع اللوجو...', true);

      try {
        // ١) اللوجو نفسه (الأصل زي ما هو)
        await uploadBlob('logo.' + ext, file, file.type || 'image/png');

        // ٢) أيقونات التطبيق الأربعة من نفس الصورة
        msg(saveMsg, 'جاري تجهيز أيقونات التطبيق...', true);
        var url = URL.createObjectURL(file);
        var img = await loadImage(url);
        var icons = await makeAndUploadIcons(img, isSvg);
        URL.revokeObjectURL(url);
        renderIconPreview(icons);

        // ٣) نحفظ في إعدادات الموقع
        var ver = String(Date.now());
        var logoUrl = STORAGE + 'logo.' + ext;
        var up = await supabaseClient.from('site_content').upsert([
          { key: 'logo_url', value: logoUrl },
          { key: 'logo_ver', value: ver }
        ], { onConflict: 'key' });

        if (up.error) throw up.error;

        msg(saveMsg, 'تم ✓ اللوجو والأيقونات اتغيروا على الموقع كله.', true);
        await load();
        if (window.repairBrand && window.repairBrand.refresh) window.repairBrand.refresh();
      } catch (e) {
        msg(saveMsg, 'مش اتحفظ: ' + errText(e), false);
      }

      saveBtn.disabled = false;
    });
  }

  /* ---------- تجهيز الأيقونات من الأيقونة الحالية ---------- */
  if (iconsBtn) {
    iconsBtn.addEventListener('click', async function () {
      iconsBtn.disabled = true;
      msg(iconsMsg, 'جاري تجهيز الأيقونات...', true);

      try {
        /* بنجيب اللوجو الحالي نفسه (مش الأيقونة) عشان التوليد يبقى صح */
        var logoUrl = '';
        try {
          var sc = await supabaseClient.from('site_content').select('value').eq('key', 'logo_url').limit(1);
          logoUrl = (sc && !sc.error && sc.data && sc.data[0] && sc.data[0].value) || '';
        } catch (e) {}
        var src = logoUrl || new URL('icon-512.png', location.href).href;
        var img = await loadImage(src);
        var icons = await makeAndUploadIcons(img, /\.svg(\?|$)/i.test(src));
        renderIconPreview(icons);
        /* رقم نسخة جديد عشان المتصفح ما يجيبش الأيقونة القديمة من الكاش */
        try {
          await supabaseClient.from('site_content').upsert([{ key: 'logo_ver', value: String(Date.now()) }], { onConflict: 'key' });
        } catch (e) {}
        msg(iconsMsg, 'تم ✓ أيقونات التطبيق جاهزة على نفس اللينك.', true);
        if (window.repairBrand && window.repairBrand.refresh) window.repairBrand.refresh();
      } catch (e) {
        msg(iconsMsg, 'مش قدرت أجهز الأيقونات: ' + errText(e), false);
      }

      iconsBtn.disabled = false;
    });
  }

  /* ---------- مسح اللوجو ---------- */
  if (clearBtn) {
    clearBtn.addEventListener('click', async function () {
      if (!confirm('ترجع الموقع للنص «REPAIR.» في كل الصفحات؟')) return;
      clearBtn.disabled = true;
      msg(clearMsg, 'جاري المسح...', true);

      var del = await supabaseClient.from('site_content').delete().in('key', ['logo_url', 'logo_ver']);
      if (del.error) {
        var up = await supabaseClient.from('site_content').upsert([
          { key: 'logo_url', value: '' },
          { key: 'logo_ver', value: '' }
        ], { onConflict: 'key' });
        if (up.error) {
          clearBtn.disabled = false;
          msg(clearMsg, 'مش اتمسح: ' + errText(up.error), false);
          return;
        }
      }

      msg(clearMsg, 'تم ✓ الموقع رجع للنص. بنعمل ريفريش...', true);
      setTimeout(function () { location.reload(); }, 800);
    });
  }

  /* ---------- حركة اللوجو ---------- */
  var motionSave = document.getElementById('brandMotionSave');
  var motionMsg = document.getElementById('brandMotionMsg');

  if (motionSave) {
    motionSave.addEventListener('click', async function () {
      var picked = document.querySelector('input[name="logoMotion"]:checked');
      var val = (picked && picked.value === 'loop') ? 'loop' : 'once';
      motionSave.disabled = true;
      msg(motionMsg, 'جاري الحفظ...', true);

      var up = await supabaseClient.from('site_content')
        .upsert([{ key: 'logo_motion', value: val }], { onConflict: 'key' });

      if (up.error) {
        // لو الصف مش موجود والصلاحيات مش بتسمح بالإضافة، بنقول له بالظبط
        msg(motionMsg, 'مش اتحفظ: ' + errText(up.error), false);
        motionSave.disabled = false;
        return;
      }

      if (window.repairBrand && window.repairBrand.setMotion) window.repairBrand.setMotion(val);
      msg(motionMsg, val === 'loop' ? 'تم ✓ اللوجو هيفضل يتحرك طول ما الموقع مفتوح.' : 'تم ✓ اللوجو هيتحرك أول ما الموقع يفتح بس.', true);
      motionSave.disabled = false;
    });
  }

  var tabBtn = document.querySelector('.adm-tab[data-panel="brand"]');
  if (tabBtn) tabBtn.addEventListener('click', load);

  window.__loadBrand = load;
  load();
})();
