// ============ كروت الفنيين الصغيرة في الرئيسية ============
(function () {
    var CSS = [
        '#techniciansList{grid-template-columns:repeat(auto-fill,minmax(180px,1fr)) !important;gap:12px !important;}',
        '.tech-mini{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E9E1FB;border-radius:14px;padding:10px 12px;text-decoration:none;transition:.16s;box-shadow:0 2px 8px rgba(76,29,149,.05);}',
        '.tech-mini:hover{border-color:#C9B6F5;box-shadow:0 6px 18px rgba(76,29,149,.10);transform:translateY(-1px);}',
        '.tech-mini .tm-av{width:42px;height:42px;border-radius:50%;flex:0 0 auto;overflow:hidden;background:#EDE7FB;color:#4C1D95;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:700;}',
        '.tech-mini .tm-av img{width:100%;height:100%;object-fit:cover;}',
        '.tech-mini .tm-body{flex:1;min-width:0;}',
        '.tech-mini .tm-name{font-size:13.5px;font-weight:700;color:#3B1578;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
        '.tech-mini .tm-spec{font-size:11.5px;color:#8A83A3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}',
        '.tech-mini .tm-rate{font-size:11.5px;color:#f49b36;margin-top:3px;letter-spacing:1px;}',
        '.tech-mini .tm-rate small{color:#94a3b8;letter-spacing:0;font-size:11px;margin-inline-start:4px;}',
        '.tech-mini .tm-go{flex:0 0 auto;color:#C4B5E8;font-size:18px;line-height:1;}',
        '@media (max-width:520px){#techniciansList{grid-template-columns:repeat(auto-fill,minmax(150px,1fr)) !important;}}'
    ].join('\n');

    function injectCss() {
        if (document.getElementById('techMiniCss')) return;
        var s = document.createElement('style');
        s.id = 'techMiniCss';
        s.textContent = CSS;
        (document.head || document.documentElement).appendChild(s);
    }

    function stars(avg, n) {
        if (!n) return '☆☆☆☆☆<small>جديد</small>';
        var full = Math.round(avg);
        var out = '';
        for (var i = 0; i < 5; i++) out += (i < full ? '★' : '☆');
        return out + '<small>' + avg.toFixed(1) + ' (' + n + ')</small>';
    }

    async function startTechnicians() {
        var box = document.getElementById('techniciansList');
        if (!box) return;

        injectCss();
        box.textContent = 'جاري التحميل...';

        var res = await supabaseClient
            .from('technicians')
            .select('id, full_name, specialty, photo_url, is_active, address, city, governorate')
            .eq('is_active', true)
            .order('created_at', { ascending: true });

        // لو أعمدة المدينة/المحافظة مش موجودة، نجيب الأساسي بس
        if (res.error) {
            res = await supabaseClient
                .from('technicians')
                .select('id, full_name, specialty, photo_url, is_active, address')
                .eq('is_active', true)
                .order('created_at', { ascending: true });
        }

        if (res.error) {
            box.textContent = 'مش قادر أحمل قايمة الفنيين دلوقتي.';
            return;
        }

        var techs = res.data || [];
        if (!techs.length) {
            box.textContent = 'لسه مفيش فنيين متاحين.';
            return;
        }

        var vmap = (window.vrfMap ? await vrfMap('technicians', 'id') : {});

        var r = await supabaseClient.from('technician_ratings').select('technician_id, stars');
        var agg = {};
        ((r && r.data) || []).forEach(function (row) {
            if (!agg[row.technician_id]) agg[row.technician_id] = { sum: 0, n: 0 };
            agg[row.technician_id].sum += Number(row.stars || 0);
            agg[row.technician_id].n += 1;
        });

        box.innerHTML = '';

        techs.forEach(function (t) {
            t.__v = !!vmap[String(t.id)];
            var a = agg[t.id] || { sum: 0, n: 0 };
            var avg = a.n ? a.sum / a.n : 0;

            var card = document.createElement('a');
            card.className = 'tech-mini';
            card.href = 'tech-profile.html?id=' + encodeURIComponent(t.id);
            card.title = 'ملف ' + (t.full_name || 'الفني');

            var av = document.createElement('div');
            av.className = 'tm-av';
            if (t.photo_url) {
                var img = document.createElement('img');
                img.src = t.photo_url;
                img.alt = '';
                img.loading = 'lazy';
                img.onerror = function () {
                    if (img.parentNode) img.parentNode.removeChild(img);
                    av.textContent = (t.full_name || '?').trim().charAt(0);
                };
                av.appendChild(img);
            } else {
                av.textContent = (t.full_name || '?').trim().charAt(0);
            }
            card.appendChild(av);

            var body = document.createElement('div');
            body.className = 'tm-body';

            var nm = document.createElement('div');
            nm.className = 'tm-name';
            nm.textContent = t.full_name || 'فني';
            if (window.vrfInto) vrfInto(nm, t.__v);
            body.appendChild(nm);

            var sp = document.createElement('div');
            sp.className = 'tm-spec';
            var firstSpec = String(t.specialty || '').split(/[،,]/)[0].trim();
            var area = t.city || String(t.address || '').split(/[-،,]/)[0].trim() || t.governorate || '';
            sp.textContent = [firstSpec, area].filter(Boolean).join(' · ') || 'فني صيانة';
            body.appendChild(sp);

            var st = document.createElement('div');
            st.className = 'tm-rate';
            st.innerHTML = stars(avg, a.n);
            body.appendChild(st);

            card.appendChild(body);

            var go = document.createElement('span');
            go.className = 'tm-go';
            go.textContent = '‹';
            card.appendChild(go);

            box.appendChild(card);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startTechnicians);
    } else {
        startTechnicians();
    }
})();
