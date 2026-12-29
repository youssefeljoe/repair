/* =====================================================================
   REPAIR — خانة «العروض» (لوحة الفني + لوحة المركز)
   ---------------------------------------------------------------------
   بتعرض حاجتين في مكان واحد:
     1) طلبات العروض اللي هو صاحبها (العرض بتاعه وجاله طلب).
     2) أي فني تاني طلب ياخد طلب من عروضه — هنا صاحب العرض يوافق أو يرفض.
   البيانات بتيجي من دالة my_offer_requests في سوبابيز، والموافقة/الرفض
   بيمشوا من offer_claim_decide (والسيرفر هو اللي بيتأكد مين صاحب العرض).
   لو ملف الـSQL الجديد لسه ماتنفذش، الخانة بتقول كده وبتفضل آمنة.
   ===================================================================== */
(function () {
  'use strict';

  var CSS = [
    '.ofr-wrap{display:flex;flex-direction:column;gap:10px}',
    '.ofr-note{background:#F5F1FF;border:1px solid #E4D8FB;color:#4A2A87;font-size:12.5px;font-weight:700;border-radius:12px;padding:10px 12px;line-height:1.8}',
    '.ofr-card{background:#fff;border:1px solid #EBE3FA;border-radius:14px;padding:12px 13px;box-shadow:0 4px 16px rgba(76,29,149,.05)}',
    '.ofr-card.is-wait{border-color:#F6C68C;background:#FFFCF6}',
    '.ofr-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.ofr-dev{font-size:14px;font-weight:800;color:#2E115E}',
    '.ofr-offer{font-size:11px;font-weight:800;color:#3F1676;background:#F3EDFF;border:1px solid #E4D8FB;border-radius:999px;padding:3px 9px}',
    '.ofr-st{font-size:11px;font-weight:800;border-radius:999px;padding:3px 9px;margin-inline-start:auto}',
    '.ofr-st.open{background:#EAF9EF;color:#15803D}',
    '.ofr-st.wait{background:#FFF1DC;color:#B45309}',
    '.ofr-st.taken{background:#F3EDFF;color:#3F1676}',
    '.ofr-st.done{background:#ECFDF3;color:#15803D}',
    '.ofr-meta{font-size:12px;color:#8A83A3;margin-top:3px}',
    '.ofr-prob{font-size:12.5px;color:#3A3450;line-height:1.7;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.ofr-claim{margin-top:10px;border-top:1px dashed #EADFF9;padding-top:10px}',
    '.ofr-who{font-size:12.5px;font-weight:800;color:#B45309;line-height:1.7}',
    '.ofr-acts{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}',
    '.ofr-btn{flex:1 1 120px;border:none;border-radius:11px;padding:11px 10px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer}',
    '.ofr-btn.ok{background:#15803D;color:#fff}',
    '.ofr-btn.no{background:#FEF2F2;color:#B91C1C;border:1px solid #FBD5D5}',
    '.ofr-btn[disabled]{opacity:.6;cursor:default}',
    '.ofr-empty{text-align:center;color:#8A83A3;font-size:13px;background:#fff;border:1px dashed #E4DBF7;border-radius:12px;padding:18px 12px;line-height:1.9}',
    '.ofr-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(16px);background:#2E115E;color:#fff;font-size:13px;font-weight:700;padding:11px 16px;border-radius:12px;box-shadow:0 12px 30px rgba(20,10,40,.28);opacity:0;pointer-events:none;transition:.2s;z-index:9700;max-width:calc(100vw - 32px);text-align:center}',
    '.ofr-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}'
  ].join('\n');

  var BOX = null, COUNT_EL = null, ROWS = [], BUSY = false, DEAD = false;

  function sb() {
    try { if (window.supabaseClient) return window.supabaseClient; } catch (e) {}
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return null;
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }
  function injectCss() {
    if (document.getElementById('ofrCss')) return;
    var s = document.createElement('style');
    s.id = 'ofrCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function ago(iso) {
    var t = Date.parse(iso || '');
    if (!t) return '';
    var d = Math.max(0, Date.now() - t);
    if (d < 60000) return 'دلوقتي';
    var m = Math.floor(d / 60000);
    if (m < 60) return 'من ' + (m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m + ' دقايق');
    var h = Math.floor(m / 60);
    if (h < 24) return 'من ' + (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h + ' ساعات');
    var dd = Math.floor(h / 24);
    return 'من ' + (dd === 1 ? 'يوم' : dd === 2 ? 'يومين' : dd + ' أيام');
  }
  function toast(txt) {
    var d = document.getElementById('ofrToast');
    if (!d) { d = el('div', 'ofr-toast'); d.id = 'ofrToast'; document.body.appendChild(d); }
    d.textContent = txt;
    d.classList.add('on');
    clearTimeout(d._t);
    d._t = setTimeout(function () { d.classList.remove('on'); }, 3400);
  }

  /* بنجمّع الصفوف في طلب واحد لكل request_id — ممكن يكون فيه أكتر من فني طالبينه */
  function group(rows) {
    var out = [], by = {};
    (rows || []).forEach(function (r) {
      if (!r || !r.request_id) return;
      var k = String(r.request_id);
      if (!by[k]) { by[k] = { req: r, claims: [] }; out.push(by[k]); }
      if (r.claim_id) by[k].claims.push(r);
    });
    return out;
  }

  function statusOf(g) {
    var st = String(g.req.status || 'new');
    if (g.claims.length) return { cls: 'wait', txt: 'مستني موافقتك' };
    if (st === 'accepted') return { cls: 'taken', txt: 'مقبول' };
    if (st === 'in_progress') return { cls: 'taken', txt: 'جاري التنفيذ' };
    if (st === 'done') return { cls: 'done', txt: 'مكتمل' };
    return { cls: 'open', txt: 'مفتوح في الساحة' };
  }

  function render() {
    if (!BOX) return;
    BOX.innerHTML = '';
    var wrap = el('div', 'ofr-wrap');

    var waiting = 0;
    ROWS.forEach(function (g) { waiting += g.claims.length; });
    if (COUNT_EL) COUNT_EL.textContent = waiting ? String(waiting) : '0';

    if (DEAD) {
      wrap.appendChild(el('div', 'ofr-note',
        'الخانة دي هتشتغل بعد ما تنفّذ ملف الـSQL الجديد في سوبابيز (القسم الخاص بطلبات العروض). لحد ساعتها كل حاجة شغالة زي الأول.'));
      BOX.appendChild(wrap);
      return;
    }

    if (!ROWS.length) {
      wrap.appendChild(el('div', 'ofr-empty',
        'مفيش طلبات جاية من عروضك لحد دلوقتي. أول ما حد يطلب من عرض من عروضك، الطلب هيظهر هنا.'));
      BOX.appendChild(wrap);
      return;
    }

    wrap.appendChild(el('div', 'ofr-note',
      'طلبات عروضك كلها هنا. لو فني تاني طلب ياخد طلب، هيظهرلك فوق بـ«موافق» و«رفض» — لو رفضت، انت اللي بتاخد الطلب بنفسك.'));

    ROWS.forEach(function (g) {
      var r = g.req;
      var st = statusOf(g);
      var card = el('div', 'ofr-card' + (g.claims.length ? ' is-wait' : ''));

      var top = el('div', 'ofr-top');
      top.appendChild(el('span', 'ofr-dev', r.device_type || 'طلب صيانة'));
      var off = el('span', 'ofr-offer', (r.offer_title || 'عرض') + (r.offer_discount ? ' · ' + r.offer_discount : ''));
      top.appendChild(off);
      top.appendChild(el('span', 'ofr-st ' + st.cls, st.txt));
      card.appendChild(top);

      var metaBits = [];
      if (r.customer_name) metaBits.push(r.customer_name);
      if (r.governorate) metaBits.push(r.governorate);
      var ag = ago(r.created_at);
      if (ag) metaBits.push(ag);
      if (metaBits.length) card.appendChild(el('div', 'ofr-meta', metaBits.join(' · ')));

      if (r.problem) card.appendChild(el('div', 'ofr-prob', r.problem));

      if (g.claims.length) {
        g.claims.forEach(function (c) {
          var box = el('div', 'ofr-claim');
          box.appendChild(el('div', 'ofr-who',
            (c.claim_tech_name || 'فني') + ' عايز ياخد الطلب ده — توافق ولا ترفض؟'));
          var acts = el('div', 'ofr-acts');
          var ok = el('button', 'ofr-btn ok', 'موافق');
          ok.type = 'button';
          var no = el('button', 'ofr-btn no', 'رفض');
          no.type = 'button';
          ok.addEventListener('click', function () { decide(c.claim_id, true, ok, no); });
          no.addEventListener('click', function () { decide(c.claim_id, false, ok, no); });
          acts.appendChild(ok);
          acts.appendChild(no);
          box.appendChild(acts);
          card.appendChild(box);
        });
      } else if (String(r.status || 'new') === 'accepted' || String(r.status || 'new') === 'in_progress') {
        var who = r.taken_by_name ? ('الطلب مع ' + r.taken_by_name) : 'الطلب اتقبل';
        card.appendChild(el('div', 'ofr-meta', who));
      }

      wrap.appendChild(card);
    });

    BOX.appendChild(wrap);
  }

  async function decide(claimId, approve, okBtn, noBtn) {
    if (BUSY) return;
    var c = sb();
    if (!c) return;
    BUSY = true;
    okBtn.disabled = true;
    noBtn.disabled = true;
    try {
      var res = await c.rpc('offer_claim_decide', { p_claim_id: String(claimId), p_approve: !!approve });
      var out = (res && res.data) || null;
      if (res && res.error) {
        toast('مش عارفين نسجّل قرارك دلوقتي — جرّب تاني.');
      } else if (out && out.ok) {
        toast(approve ? 'تمت الموافقة — الطلب بقى للفني ✓' : 'تم الرفض — الطلب بقى معاك ✓');
      } else if (out && out.error === 'taken') {
        toast('الطلب اتاخد خلاص — بنحدّث القايمة.');
      } else if (out && out.error === 'closed') {
        toast('القرار ده اتسجل قبل كده.');
      } else {
        toast('مش عارفين نسجّل قرارك دلوقتي — جرّب تاني.');
      }
    } catch (e) {
      toast('مش عارفين نسجّل قرارك دلوقتي — جرّب تاني.');
    }
    BUSY = false;
    if (okBtn) okBtn.disabled = false;
    if (noBtn) noBtn.disabled = false;
    try { if (window.repairBellRefresh) window.repairBellRefresh(); } catch (e) {}
    load();
  }

  async function load() {
    if (!BOX) return;
    var c = sb();
    if (!c) return;
    var res = null;
    try { res = await c.rpc('my_offer_requests'); } catch (e) { res = null; }
    if (!res || res.error) {
      /* الدالة لسه مش موجودة (ملف الـSQL ماتنفذش) — بنقولها بهدوء */
      DEAD = true;
      ROWS = [];
      render();
      return;
    }
    DEAD = false;
    ROWS = group(res.data || []);
    render();
  }

  window.OfferRequests = {
    mount: function (opts) {
      opts = opts || {};
      BOX = document.getElementById(opts.boxId || 'offersBox');
      COUNT_EL = opts.countId ? document.getElementById(opts.countId) : null;
      if (!BOX) return;
      injectCss();
      load();
    },
    refresh: load
  };
})();
