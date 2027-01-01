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
  var last  = null;      // آخر إجابة (عشان زرار «قارن تانية»)

  /* ---------- أدوات صغيرة ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clear() { while (panel.firstChild) panel.removeChild(panel.firstChild); }
  function txt(v) { return (v == null ? '' : String(v)).trim(); }

  /* ---------- الحالات ---------- */
  function showEmpty() {
    last = null;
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
    box.appendChild(el('small', null, 'بجمع المقارنة… ثانية واحدة'));
    panel.appendChild(box);
  }

  function showMsg(kind, title, body) {
    clear();
    var box = el('div', 'cmp-msg ' + kind);
    box.appendChild(el('b', null, title));
    if (body) box.appendChild(el('div', null, body));
    panel.appendChild(box);
  }

  /* ---------- عرض الإجابة ---------- */
  function renderAnswer(ans, meta) {
    last = ans;
    clear();

    /* رفض: الطلب برّه مجال الموقع */
    if (ans.refused) {
      showMsg('off', 'المساعد ده للمقارنات بس', txt(ans.message) || 'أنا مساعد REPAIR — بقارن أجهزة وخدمات البيت بس، مش أقدر أساعدك في ده.');
      return;
    }

    var card = el('div', 'res');

    /* رأس النتيجة: الأفضل */
    var top = el('div', 'res-top');
    top.appendChild(el('div', 'res-lbl', 'الأفضل ليك'));
    var betterName = txt(ans.better_name);
    if (!betterName) {
      if (ans.better === 'أ') betterName = txt(inA.value);
      else if (ans.better === 'ب') betterName = txt(inB.value);
      else betterName = 'حسب استخدامك';
    }
    top.appendChild(el('div', 'res-better', betterName));
    if (txt(ans.verdict)) top.appendChild(el('div', 'res-verdict', txt(ans.verdict)));
    card.appendChild(top);

    var body = el('div', 'res-body');

    if (txt(ans.summary)) body.appendChild(el('div', 'res-sum', txt(ans.summary)));

    /* جدول المقارنة */
    var rows = Array.isArray(ans.rows) ? ans.rows.filter(function (r) { return r && (r.label || r.a || r.b); }).slice(0, 6) : [];
    if (rows.length) {
      var table = el('div', 'res-table');
      var head = el('div', 'res-row head');
      head.appendChild(el('div', null, 'المقارنة'));
      head.appendChild(el('div', null, txt(inA.value) || 'أ'));
      head.appendChild(el('div', null, txt(inB.value) || 'ب'));
      table.appendChild(head);
      rows.forEach(function (r) {
        var row = el('div', 'res-row');
        row.appendChild(el('div', null, txt(r.label)));
        row.appendChild(el('div', null, txt(r.a)));
        row.appendChild(el('div', null, txt(r.b)));
        table.appendChild(row);
      });
      body.appendChild(table);
    }

    /* امتى تختار كل واحد */
    var whenA = txt(ans.when_a), whenB = txt(ans.when_b);
    if (whenA || whenB) {
      var when = el('div', 'res-when');
      var ca = el('div', 'a');
      ca.appendChild(el('h4', null, 'اختار ' + (txt(inA.value) || 'الأولى') + ' لو'));
      ca.appendChild(el('div', null, whenA || '—'));
      var cb = el('div', 'b');
      cb.appendChild(el('h4', null, 'اختار ' + (txt(inB.value) || 'التانية') + ' لو'));
      cb.appendChild(el('div', null, whenB || '—'));
      when.appendChild(ca); when.appendChild(cb);
      body.appendChild(when);
    }

    if (txt(ans.tip)) body.appendChild(el('div', 'res-tip', '⚠️ ' + txt(ans.tip)));
    card.appendChild(body);

    /* الخطوة اللي بعد كده */
    var rec = el('div', 'res-rec');
    rec.style.margin = '12px 14px 0';
    rec.appendChild(el('p', null, txt(ans.next) || 'لو محتاج حد يشوف الجهاز على الطبيعة، اطلب الخدمة من الموقع وفني قريب منك هيتواصل معاك.'));

    var svc = txt(ans.service);
    if (svc) {
      var a1 = el('a', 'go', 'اطلب ' + svc);
      a1.href = 'order.html?service=' + encodeURIComponent(svc);
      rec.appendChild(a1);
    }
    var a2 = el('a', 'go', 'شوف فنيين');
    a2.href = 'technicians.html' + (svc ? '?q=' + encodeURIComponent(svc) : '');
    a2.style.background = 'rgba(255,255,255,.16)';
    a2.style.color = '#fff';
    a2.style.marginInlineStart = svc ? '8px' : '0';
    rec.appendChild(a2);
    card.appendChild(rec);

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

  function setCount(remaining, limit) {
    if (typeof remaining === 'number' && remaining >= 0) {
      countEl.textContent = 'فاضل لك ' + remaining + ' مقارنة النهاردة';
    } else if (typeof limit === 'number' && limit > 0) {
      countEl.textContent = '';
    }
  }

  /* ---------- الأخطاء ---------- */
  function handleError(status, data) {
    var code = data && data.code ? String(data.code) : '';
    if (code === 'limit' || status === 429) {
      showMsg('warn', 'وصلت لحد المقارنات النهاردة',
        txt(data && data.message) || 'خدت كل مقارناتك النهاردة. الحد بيرجع يتصفّر بعد نص الليل، وتقدر ترجع بكرة تكمل.');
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

    fetch(FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON,
        'Authorization': 'Bearer ' + (token || ANON)
      },
      body: JSON.stringify({ a: a, b: b, detail: d })
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    }).then(function (r) {
      busy = false; goBtn.disabled = false;
      if (!r.ok || !r.data || r.data.ok === false) { handleError(r.status, r.data); return; }
      setCount(r.data.remaining, r.data.limit);
      renderAnswer(r.data.answer || {}, { cached: !!r.data.cached });
    }).catch(function () {
      busy = false; goBtn.disabled = false;
      showMsg('err', 'مفيش اتصال', 'اتأكد من النت وجرّب تاني. لو المشكلة مستمرة، اطلب الخدمة عادي من الموقع.');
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
    /* توكن المستخدم لو مسجل دخول (للحد اليومي) */
    try {
      var s = await supabaseClient.auth.getSession();
      token = s && s.data && s.data.session ? s.data.session.access_token : null;
    } catch (e) {}

    /* المفتاح من لوحة التحكم: ai_compare_on */
    try {
      var r = await supabaseClient.from('site_content').select('value').eq('key', 'ai_compare_on').limit(1);
      if (!r.error && r.data && r.data.length && String(r.data[0].value) === '0') {
        goBtn.disabled = true;
        showMsg('off', 'الميزة متوقفة مؤقتًا',
          'المقارنة مش شغالة دلوقتي. تقدر تتصفح الخدمات وتطلب فني عادي من الموقع.');
      }
    } catch (e) {}
  })();
})();
