/* order-location.js — خريطة تحديد الموقع (نفس الكود في order.html و index.html) */

/* =====================================================================
   تحديد الموقع على الخريطة (اختياري) — صفر كتابة
   - أول ما المودال يفتح: بنطلب إذن الموقع ونجيب مكانه أوتوماتيك،
     والخريطة بتفتح مركزة عليه والدبوس محطوط من الأول.
   - العميل بيدوس «تأكيد» وخلاص (أو يحرّك الدبوس لو عايز يصحح).
   - لو الإذن اترفض أو مفيش GPS: بيظهر بحث بسيط + تحريك يدوي كخطة بديلة.
   ===================================================================== */
(function () {
  var LAT = document.getElementById('orderLat');
  var LNG = document.getElementById('orderLng');
  var box = document.getElementById('locBox');
  var modal = document.getElementById('locModal');
  var mapEl = document.getElementById('locMap');
  var stateEl = document.getElementById('locState');
  var searchEl = document.getElementById('locSearch');
  var qEl = document.getElementById('locQ');
  var goEl = document.getElementById('locGo');
  if (!LAT || !LNG || !box || !modal || !mapEl) return;

  var map = null, marker = null, picked = null, loaded = false, loading = false, gpsTried = false;

  function setState(t, err) {
    if (!stateEl) return;
    stateEl.textContent = t || '';
    stateEl.className = 'loc-state' + (err ? ' err' : '');
  }

  function leaflet(done) {
    if (loaded) { done(true); return; }
    if (loading) { setTimeout(function () { leaflet(done); }, 200); return; }
    loading = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(l);
    var sc = document.createElement('script');
    sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    sc.onload = function () { loaded = true; loading = false; done(true); };
    sc.onerror = function () { loading = false; done(false); };
    document.head.appendChild(sc);
  }

  function showDone(on) {
    if (on) box.classList.add('on'); else box.classList.remove('on');
    var v = document.getElementById('locView');
    if (v && on) v.href = 'https://www.google.com/maps?q=' + LAT.value + ',' + LNG.value;
  }

  function put(lat, lng, opts) {
    var o = opts || {};
    picked = { lat: lat, lng: lng };
    if (!map) return;
    if (!marker) {
      marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', function () {
        var p = marker.getLatLng();
        picked = { lat: p.lat, lng: p.lng };
        setState('حرّكت الدبوس — دوس تأكيد');
      });
    } else {
      marker.setLatLng([lat, lng]);
    }
    if (o.center !== false) map.setView([lat, lng], o.zoom || 17);
  }

  function askGps() {
    if (!navigator.geolocation) {
      setState('جهازك مش بيدعم تحديد الموقع — اكتب اسم الشارع تحت أو حرّك الدبوس', true);
      if (searchEl) searchEl.hidden = false;
      return;
    }
    setState('بنجيب موقعك دلوقتي…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var la = pos.coords.latitude, ln = pos.coords.longitude;
      put(la, ln, { zoom: 17 });
      setState('دي موقعك — دوس تأكيد، أو حرّك الدبوس لو مش مظبوط');
      if (searchEl) searchEl.hidden = true;
    }, function () {
      setState('مش قادر أجيب موقعك — اكتب اسم الشارع تحت أو حرّك الدبوس', true);
      if (searchEl) searchEl.hidden = false;
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  }

  function open() {
    modal.classList.add('on');
    leaflet(function (ok) {
      if (!ok) { setState('الخريطة مش بتحمّل دلوقتي — جرّب تاني بعد لحظة', true); return; }
      if (!map) {
        map = L.map(mapEl).setView([30.0131, 31.2089], 11);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19, attribution: '© OpenStreetMap'
        }).addTo(map);
        map.on('click', function (e) {
          put(e.latlng.lat, e.latlng.lng, { center: false });
          setState('حددت الموقع — دوس تأكيد');
        });
      }
      setTimeout(function () { try { map.invalidateSize(); } catch (e) {} }, 220);

      if (LAT.value && LNG.value) {
        /* راجع للخريطة ولسه فيه موقع محفوظ */
        put(parseFloat(LAT.value), parseFloat(LNG.value), { zoom: 17 });
        setState('دي موقعك المحفوظ — دوس تأكيد أو غيّره');
        return;
      }
      if (!gpsTried) { gpsTried = true; askGps(); }
      else if (!picked) askGps();
    });
  }

  var pick = document.getElementById('locPick');
  if (pick) pick.addEventListener('click', open);
  var x = document.getElementById('locClose');
  if (x) x.addEventListener('click', function () { modal.classList.remove('on'); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('on'); });

  /* «موقعي الحالي» — زرار تصحيح دايماً موجود */
  var gps = document.getElementById('locGps');
  if (gps) gps.addEventListener('click', function () { gpsTried = true; askGps(); });

  /* بحث احتياطي (Nominatim) — بيظهر بس لو الإذن اترفض */
  function search() {
    var q = String((qEl && qEl.value) || '').trim();
    if (q.length < 3) { setState('اكتب ٣ حروف على الأقل', true); return; }
    setState('بدوّر…');
    fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=eg&q=' + encodeURIComponent(q))
      .then(function (r) { return r.json(); })
      .then(function (arr) {
        if (!arr || !arr.length) { setState('مالقيتش المكان ده — جرّب اسم تاني أو حرّك الدبوس', true); return; }
        var la = parseFloat(arr[0].lat), ln = parseFloat(arr[0].lon);
        put(la, ln, { zoom: 17 });
        setState('دي النتيجة — دوس تأكيد');
      })
      .catch(function () { setState('البحث مش شغال دلوقتي — حرّك الدبوس بإيدك', true); });
  }
  if (goEl) goEl.addEventListener('click', search);
  if (qEl) qEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });

  var ok = document.getElementById('locOk');
  if (ok) ok.addEventListener('click', function () {
    if (!picked) { setState('استنى ثانية… بنجيب موقعك', true); return; }
    LAT.value = picked.lat.toFixed(6);
    LNG.value = picked.lng.toFixed(6);
    showDone(true);
    modal.classList.remove('on');
  });

  var cl = document.getElementById('locClear');
  if (cl) cl.addEventListener('click', function () {
    LAT.value = ''; LNG.value = ''; picked = null;
    showDone(false);
  });

  if (LAT.value && LNG.value) showDone(true);

  window.__orderLoc = function () {
    var la = parseFloat(LAT.value), ln = parseFloat(LNG.value);
    if (!isFinite(la) || !isFinite(ln)) return null;
    return { lat: la, lng: ln };
  };
})();
