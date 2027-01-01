/* ==========================================================================
   REPAIR — صفحة المقارنة (الذكاء الاصطناعي)
   بيتكلم مع Supabase Edge Function اسمها compare، وهي اللي بتكلم Gemini.
   مفيش أي مفتاح هنا: المفتاح في Supabase Secrets باسم GEMINI_API_KEY.
   ========================================================================== */
(function () {
  'use strict';

  var FN = (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '') + '/functions/v1/compare';
  var ANON = (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '');

  var form  = document.getElementById('cmpForm');
  var inA   = document.getElementById('cmpA');
  var inB   = document.getElementById('cmpB');
  var inD   = document.getElementById('cmpD');
  var goBtn = document.getElementById('cmpGo');
  var countEl = document.getElementById('cmpCount');
  var panel = document.getElementById('cmpPanel');
  var chips = document.getElementById('cmpChips');

  if (!form || !panel) return;

  var token = null;      // توكن المستخدم لو مسجل دخول
  var busy  = false;
  var loadTimer = null;

  /* ---------- أدوات صغيرة ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear() {
    if (loadTimer) { clearInterval(loadTimer); loadTimer = null; }
    while (panel.firstChild) panel.removeChild(panel.firstChild);
  }
  function txt(v) { return (v == null ? '' : String(v)).trim(); }
  function list(v, max) {
    if (!Array.isArray(v)) return [];
    return v.map(function (x) { return txt(x); }).filter(Boolean).slice(0, max || 4);
  }

  /* ---------- الحالات ---------- */
  function showEmpty() {
    clear();
    var box = el('div', 'cmp-empty');
    box.innerHTML =
      '<div class="ic"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"></path>' +
      '<path d="M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M17.7 6.3l-2.1 2.1M8.4 15.6l-2.1 2.1"></path>' +
      '<circle cx="12" cy="12" r="3.2"></circle></svg></div>' +
      '<b>اكتب الحاجتين فوق واضغط «قارن»</b>' +
      '<p>المساعد بيشتغل على كل خدمات الموقع: أجهزة منزلية، حرف وصيانة، وقطع غيار.</p>' +
      '<div class="cmp-steps">' +
        '<div class="cmp-step"><span>1</span><b>اكتب</b><small>حاجتين أو خدمتين</small></div>' +
        '<div class="cmp-step"><span>2</span><b>قارن</b><small>المساعد يجمع الفروق</small></div>' +
        '<div class="cmp-step"><span>3</span><b>اختار</b><small>واطلب الخدمة من الموقع</small></div>' +
      '</div>';
    panel.appendChild(box);
  }

  function showLoading() {
    clear();
    var box = el('div', 'cmp-load');
    box.appendChild(el('div', 'sk w45'));
    box.appendChild(el('div', 'sk'));
    box.appendChild(el('div', 'sk w90'));
    box.appendChild(el('div', 'sk w70'));
    var note = el('small', null, 'بفكر في المقارنة…');
    box.appendChild(note);
    panel.appendChild(box);

    var t0 = Date.now();
    loadTimer = setInterval(function () {
      var sec = Math.round((Date.now() - t0) / 1000);
      if (sec >= 2) note.textContent = 'بفكر في المقارنة… ' + sec + ' ثانية';
    }, 1000);
  }

  function showMsg(kind, title, body, retry) {
    clear();
    var box = el('div', 'cmp-msg ' + kind);
    box.appendChild(el('b', null, title));
    if (body) box.appendChild(el('div', null, body));
    if (retry) {
      var again = el('button', 'res-again', 'جرّب تاني');
      again.type = 'button';
      again.style.marginTop = '10px';
      again.addEventListener('click', function () { submit(); });
      box.appendChild(again);
    }
    panel.appendChild(box);
  }

  /* ---------- كارت جهة واحدة: الاسم + السعر + مميزات/عيوب ---------- */
  function sideCard(which, name, price, store, pros, cons, suggest) {
    var card = el('div', 'side ' + (which === 2 ? 'b' : 'a'));
    card.appendChild(el('div', 'side-tag', which === 1 ? 'الحاجة الأولى' : 'الحاجة التانية'));
    card.appendChild(el('div', 'side-name', name || (which === 1 ? 'الأولى' : 'التانية')));

    var p = el('div', 'price');
    if (txt(price)) {
      p.appendChild(el('span', 'est', 'تقديري'));
      p.appendChild(el('span', null, txt(price)));
    } else {
      p.appendChild(el('span', null, 'السعر بيتحدد حسب الموديل والمنطقة'));
    }
    card.appendChild(p);

    if (txt(store)) card.appendChild(el('div', 'store', 'متاح في: ' + txt(store)));

    if (suggest && suggest.length) {
      card.appendChild(el('h5', 'sug-t', 'موديلات متداولة'));
      var wrap = el('div', 'sug');
      suggest.forEach(function (m) {
        var b = el('button', 'sug-chip', m);
        b.type = 'button';
        b.addEventListener('click', function () { pickModel(which, m); });
        wrap.appendChild(b);
      });
      card.appendChild(wrap);
    }

    if (pros.length) {
      card.appendChild(el('h5', 'pros', 'مميزات'));
      var ul = el('ul', 'pros-list');
      pros.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      card.appendChild(ul);
    }
    if (cons.length) {
      card.appendChild(el('h5', 'cons', 'عيوب'));
      var ul2 = el('ul', 'cons-list');
      cons.forEach(function (t) { ul2.appendChild(el('li', null, t)); });
      card.appendChild(ul2);
    }
    return card;
  }

  /* ---------- اختيار موديل من الشيبس: يتحدّث السؤال ويقارن تاني ---------- */
  function pickModel(which, name) {
    if (which === 1) inA.value = name; else inB.value = name;
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    submit();
  }

  /* ---------- عرض الإجابة ---------- */
  function renderAnswer(ans, meta) {
    clear();

    /* رفض: الطلب برّه مجال الموقع */
    if (ans.refused) {
      showMsg('off', 'المساعد ده للمقارنات بس', txt(ans.message) || 'أنا مساعد REPAIR — بقارن أجهزة وخدمات البيت بس، مش هقدر أساعدك في ده.');
      return;
    }

    var nameA = txt(ans.a_name) || txt(inA.value) || 'الحاجة الأولى';
    var nameB = txt(ans.b_name) || txt(inB.value) || 'الحاجة التانية';
    var detail = txt(inD.value);

    var card = el('div', 'res');

    /* عنوان المقارنة */
    var head = el('div', 'res-head');
    head.appendChild(el('div', 'res-kicker', 'نتيجة المقارنة'));
    var names = el('div', 'res-names');
    names.appendChild(el('b', null, nameA));
    names.appendChild(el('span', 'vs', 'مقابل'));
    names.appendChild(el('b', null, nameB));
    head.appendChild(names);
    card.appendChild(head);

    /* الجدول: عمودين بس */
    var rows = Array.isArray(ans.rows)
      ? ans.rows.filter(function (r) { return r && (r.label || r.a || r.b); }).slice(0, 6)
      : [];
    if (rows.length) {
      var table = el('div', 'res-table');
      var thead = el('div', 'res-thead');
      thead.appendChild(el('div', null, 'الحاجة الأولى'));
      thead.appendChild(el('div', null, 'الحاجة التانية'));
      table.appendChild(thead);

      rows.forEach(function (r) {
        var item = el('div', 'res-item');
        if (txt(r.label)) item.appendChild(el('div', 'res-item-lbl', txt(r.label)));
        var pair = el('div', 'res-pair');
        pair.appendChild(el('div', 'a', txt(r.a) || '—'));
        pair.appendChild(el('div', 'b', txt(r.b) || '—'));
        item.appendChild(pair);
        table.appendChild(item);
      });
      card.appendChild(table);
    }

    /* مميزات وعيوب كل واحدة + السعر */
    var sides = el('div', 'sides');
    var sugA = list(ans.suggest_a, 3), sugB = list(ans.suggest_b, 3);
    sides.appendChild(sideCard(1, nameA, ans.price_a, ans.store_a, list(ans.pros_a), list(ans.cons_a), sugA));
    sides.appendChild(sideCard(2, nameB, ans.price_b, ans.store_b, list(ans.pros_b), list(ans.cons_b), sugB));
    card.appendChild(sides);

    if (sugA.length || sugB.length) {
      var hint = el('div', 'res-tip');
      hint.style.margin = '0 12px 12px';
      hint.textContent = 'دوس على أي موديل عشان تقارن بيه. الموديل هو اللي بيحدد السعر والمواصفات بالظبط.';
      card.appendChild(hint);
    }

    if (txt(ans.price_note)) {
      var pn = el('div', 'res-tip');
      pn.style.margin = '0 12px 12px';
      pn.textContent = 'ℹ️ ' + txt(ans.price_note);
      card.appendChild(pn);
    }

    /* النتيجة: آخر حاجة في الصفحة */
    var betterName = txt(ans.better_name);
    if (!betterName) {
      if (ans.better === 'أ') betterName = nameA;
      else if (ans.better === 'ب') betterName = nameB;
      else betterName = '';
    }

    var fin = el('div', 'final');
    fin.appendChild(el('div', 'final-kicker', 'النتيجة'));

    var line = el('div', 'final-line');
    if (betterName) {
      if (detail) {
        line.appendChild(document.createTextNode('عشان انت عايز ' + detail + '، الأفضل ليك '));
      } else {
        line.appendChild(document.createTextNode('الأفضل ليك '));
      }
      line.appendChild(el('span', 'pick', betterName));
    } else {
      line.appendChild(document.createTextNode('الاختيار بيتوقف على استخدامك — شوف الفروق فوق.'));
    }
    fin.appendChild(line);

    /* لو العميل كتب استخدامه، الجملة فوق بتحمل «عشان انت…»، فنعرض سبب القرار بدل تكرارها */
    var why = detail ? txt(ans.verdict) : (txt(ans.for_you) || txt(ans.verdict));
    if (why) fin.appendChild(el('div', 'final-p', why));
    if (txt(ans.summary)) fin.appendChild(el('div', 'final-p', txt(ans.summary)));
    if (txt(ans.tip)) fin.appendChild(el('div', 'final-tip', '⚠️ ' + txt(ans.tip)));

    var cta = el('div', 'final-cta');
    var svc = txt(ans.service);
    var a1;
    if (window.repairAsk) {
      a1 = el('button', 'ask', 'اسأل REPAIR');
      a1.type = 'button';
      a1.addEventListener('click', function () {
        window.repairAsk('عندي مشكلة في ' + (svc || 'البيت'));
      });
    } else {
      a1 = el('a', null, 'اسأل REPAIR');
      a1.href = 'technicians.html' + (svc ? '?q=' + encodeURIComponent(svc) : '');
    }
    cta.appendChild(a1);
    fin.appendChild(cta);

    if (txt(ans.next)) {
      var nx = el('div', 'final-tip', txt(ans.next));
      nx.style.color = 'rgba(255,255,255,.82)';
      fin.appendChild(nx);
    }

    card.appendChild(fin);

    /* الفوتر */
    var foot = el('div', 'res-foot');
    foot.appendChild(el('small', null, meta && meta.cached ? 'الإجابة دي محفوظة من سؤال سابق — نفس المقارنة.' : 'إجابة المساعد — استرشادية، مش بديل عن الفحص الفني.'));
    var again = el('button', 'res-again', 'قارن حاجة تانية');
    again.type = 'button';
    again.addEventListener('click', function () {
      inA.value = ''; inB.value = ''; inD.value = '';
      inA.focus();
      showEmpty();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    foot.appendChild(again);
    card.appendChild(foot);

    panel.appendChild(card);
  }

  function setCount(remaining, unlimited) {
    if (unlimited) { countEl.textContent = 'مرحلة تجريبية — الأسئلة مفتوحة'; return; }
    if (typeof remaining === 'number' && remaining >= 0) {
      countEl.textContent = remaining === 1
        ? 'فاضل لك سؤال واحد النهاردة'
        : 'فاضل لك ' + remaining + ' سؤال النهاردة';
    }
  }

  /* بنسأل السيرفر كام سؤال فاضل قبل ما العميل يكتب أصلاً */
  function loadQuota() {
    fetch(FN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + (token || ANON) },
      body: JSON.stringify({ mode: 'quota' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) setCount(d.remaining, !!d.unlimited);
    }).catch(function () {});
  }

  /* ---------- الأخطاء ---------- */
  function handleError(status, data) {
    var code = data && data.code ? String(data.code) : '';
    if (code === 'cap') {
      showMsg('warn', 'المساعد وصل لسقفه النهاردة',
        txt(data && data.message) || 'المساعد وصل لسقفه اليومي. جرّب تاني بعد نص الليل.');
      return;
    }
    if (code === 'limit' || status === 429) {
      showMsg('warn', 'وصلت لحد أسئلتك النهاردة',
        txt(data && data.message) || 'خدت كل أسئلتك النهاردة. الحد بيرجع يتصفّر بعد نص الليل، وتقدر ترجع بكرة تكمل.');
      setCount(0);
      return;
    }
    if (code === 'off' || status === 403) {
      showMsg('off', 'الميزة متوقفة مؤقتًا',
        txt(data && data.message) || 'المقارنة مش شغالة دلوقتي. جرّب تاني بعد شوية أو اطلب الخدمة عادي من الموقع.');
      return;
    }
    if (code === 'bad_request' || status === 400) {
      showMsg('warn', 'اكتب المقارنة بشكل أوضح',
        txt(data && data.message) || 'اكتب حاجتين تقدر أقارنهم، زي «غسالة إل جي 8 كيلو» و«غسالة سامسونج 8 كيلو».');
      return;
    }
    showMsg('err', 'الخدمة مش شغالة دلوقتي',
      txt(data && data.message) || 'المساعد مش قادر يرد دلوقتي. جرّب تاني بعد شوية — الموقع باقي زي ما هو شغال عادي.');
  }

  /* ---------- الإرسال ---------- */
  function submit() {
    if (busy) return;

    var a = txt(inA.value), b = txt(inB.value), d = txt(inD.value);
    if (!a) { inA.focus(); showMsg('warn', 'اكتب الحاجة الأولى', 'اكتب اسم الجهاز أو الخدمة اللي عايز تقارنها.'); return; }
    if (!b && a.split(/\s+/).length < 4) {
      inB.focus();
      showMsg('warn', 'اكتب الحاجة التانية', 'اكتب الحاجة اللي عايز تقارنها بالأولى — أو اكتب سؤالك كامل في الخانة الأولى.');
      return;
    }

    busy = true;
    goBtn.disabled = true;
    showLoading();
    try { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}

    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var guard = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, 45000);

    fetch(FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON,
        'Authorization': 'Bearer ' + (token || ANON)
      },
      body: JSON.stringify({ a: a, b: b, detail: d }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    }).then(function (r) {
      clearTimeout(guard);
      busy = false; goBtn.disabled = false;
      if (!r.ok || !r.data || r.data.ok === false) { handleError(r.status, r.data); return; }
      setCount(r.data.remaining, !!r.data.unlimited);
      renderAnswer(r.data.answer || {}, { cached: !!r.data.cached });
    }).catch(function (err) {
      clearTimeout(guard);
      busy = false; goBtn.disabled = false;
      if (err && (err.name === 'AbortError' || /abort/i.test(String(err)))) {
        showMsg('warn', 'المساعد خد وقت أطول من المعتاد',
          'مفيش رد وصل في 45 ثانية، فقفلت الطلب بدل ما الصفحة تفضل معلقة. جرّب تاني، ولو نفس الحكاية حصلت ابعتلي.', true);
        return;
      }
      showMsg('err', 'مفيش اتصال', 'اتأكد من النت وجرّب تاني. لو المشكلة مستمرة، اطلب الخدمة عادي من الموقع.', true);
    });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });

  if (chips) {
    chips.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.cmp-chip') : null;
      if (!b) return;
      inA.value = b.getAttribute('data-a') || '';
      inB.value = b.getAttribute('data-b') || '';
      inD.value = '';
      inD.focus();
    });
  }

  /* ---------- التشغيل ---------- */
  (async function init() {
    /* الجلسة: لو اتأخرت أو فشلت بنكمل عادي كزائر */
    try {
      var s = await Promise.race([
        supabaseClient.auth.getSession(),
        new Promise(function (res) { setTimeout(function () { res(null); }, 2500); })
      ]);
      token = s && s.data && s.data.session ? s.data.session.access_token : null;
    } catch (e) {}

    /* لو جاي من الفقاعة بسؤال جاهز */
    try {
      var q = new URLSearchParams(location.search).get('q');
      if (q) { inA.value = q; }
    } catch (e) {}

    /* عدد الأسئلة الفاضلة أول ما الصفحة تفتح */
    loadQuota();

    /* المفتاح من لوحة التحكم: ai_compare_on */
    try {
      supabaseClient.from('site_content').select('value').eq('key', 'ai_compare_on').limit(1).then(function (r) {
        if (!r.error && r.data && r.data.length && String(r.data[0].value) === '0') {
          goBtn.disabled = true;
          showMsg('off', 'الميزة متوقفة مؤقتًا',
            'المقارنة مش شغالة دلوقتي. تقدر تتصفح الخدمات وتطلب فني عادي من الموقع.');
        }
      }, function () {});
    } catch (e) {}
  })();
})();
