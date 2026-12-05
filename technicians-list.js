// ============ قايمة الفنيين للعميل ============
console.log('technicians-list: loaded');

async function startTechnicians() {
    const box = document.getElementById('techniciansList');
    if (!box) return;

    box.textContent = 'جاري التحميل...';

    const { data: techs, error } = await supabaseClient
        .from('technicians')
        .select('id, full_name, specialty, photo_url, is_active, address')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('technicians-list error:', error);
        box.textContent = 'مش قادر أحمل قايمة الفنيين دلوقتي.';
        return;
    }
    if (!techs || !techs.length) {
        box.textContent = 'لسه مفيش فنيين متاحين.';
        return;
    }

    const { data: ratings } = await supabaseClient
        .from('technician_ratings')
        .select('technician_id, stars');

    const agg = {};
    (ratings || []).forEach(function (r) {
        if (!agg[r.technician_id]) agg[r.technician_id] = { sum: 0, n: 0 };
        agg[r.technician_id].sum += r.stars;
        agg[r.technician_id].n += 1;
    });

    box.innerHTML = '';

    techs.forEach(function (t) {
        const a = agg[t.id] || { sum: 0, n: 0 };
        const avg = a.n ? a.sum / a.n : 0;
        const full = Math.round(avg);

        const card = document.createElement('div');
        card.style.cssText = 'background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:20px;text-align:center;box-shadow:0 2px 10px rgba(13,50,118,.06);';

        const avatar = document.createElement('div');
        avatar.style.cssText = 'width:64px;height:64px;border-radius:50%;margin:0 auto 12px;background:#e8eefb;color:#0d3276;font-size:24px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden;';
        if (t.photo_url) {
            const img = document.createElement('img');
            img.src = t.photo_url;
            img.alt = '';
            img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
            avatar.appendChild(img);
        } else {
            avatar.textContent = (t.full_name || '?').trim().charAt(0);
        }
        card.appendChild(avatar);

        const name = document.createElement('div');
        name.textContent = t.full_name || 'فني';
        name.style.cssText = 'font-weight:700;color:#0d3276;font-size:16px;margin-bottom:4px;';
        card.appendChild(name);

        if (t.specialty) {
            const sp = document.createElement('div');
            sp.textContent = t.specialty;
            sp.style.cssText = 'color:#697589;font-size:13px;margin-bottom:6px;';
            card.appendChild(sp);
        }

        // المنطقة بس: أول جزء من العنوان قبل الفاصلة
        const areaText = (t.address || '').split('،')[0].split(',')[0].trim();
        if (areaText) {
            const area = document.createElement('div');
            area.textContent = 'المنطقة: ' + areaText;
            area.style.cssText = 'color:#334155;font-size:13px;margin-bottom:10px;';
            card.appendChild(area);
        }

        const stars = document.createElement('div');
        stars.style.cssText = 'font-size:15px;color:#f49b36;margin-bottom:6px;letter-spacing:2px;';
        stars.textContent = a.n ? '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full) : '☆☆☆☆☆';
        card.appendChild(stars);

        const meta = document.createElement('div');
        meta.textContent = a.n ? avg.toFixed(1) + ' من 5 (' + a.n + ' تقييم)' : 'لسه من غير تقييمات';
        meta.style.cssText = 'color:#94a3b8;font-size:12px;';
        card.appendChild(meta);

        box.appendChild(card);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startTechnicians);
} else {
    startTechnicians();
}
