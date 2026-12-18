// ============ شريط المراكز في آخر الرئيسية ============
// لوجوهات المراكز بس — مفيش أي لينك ولا ضغط ولا تنقّل. الحاجة الوحيدة اللي بتتحرك هي الشاشة.
(function () {
    var CSS = [
        // شريط أفقي واحد: من اليمين للشمال، بيتسحب بالصبع، وكل دايرة بتستقر في مكانها
        '#techniciansList{display:flex !important;flex-wrap:nowrap !important;justify-content:flex-start;align-items:flex-start;' +
            'gap:14px;max-width:760px;margin:0 auto;padding:4px 16px 10px;overflow-x:auto;overflow-y:hidden;' +
            'scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;' +
            'scrollbar-width:none;-ms-overflow-style:none;}',
        '#techniciansList::-webkit-scrollbar{display:none;}',
        // شريك واحد بس: يتوسّط بدل ما يبان كأنه ناقص
        '#techniciansList.single{justify-content:center;overflow-x:hidden;}',
        '.center-logo{flex:0 0 auto;width:96px;height:64px;display:flex;align-items:center;justify-content:center;' +
            'cursor:default;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;' +
            'pointer-events:none;scroll-snap-align:center;}',
        // اللوجو نفسه: شفاف، من غير كارت ولا حدود، وبيتحط جوه الصندوق من غير قص
        '.center-logo .cl-img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;}',
        // لو المركز لسه من غير لوجو: دايرة الحرف زي الأول
        '.center-logo .cl-av{width:56px;height:56px;border-radius:50%;background:#EDE7FB;color:#4C1D95;' +
            'border:2px solid #F3EDFF;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;overflow:hidden;}',
        '.centers-empty{width:100%;text-align:center;color:#8A83A3;font-size:13px;}'
    ].join('\n');

    function injectCss() {
        if (document.getElementById('centersStripCss')) return;
        var s = document.createElement('style');
        s.id = 'centersStripCss';
        s.textContent = CSS;
        (document.head || document.documentElement).appendChild(s);
    }

    function initial(name) {
        var t = String(name == null ? '' : name).trim();
        return t ? t.charAt(0) : '؟';
    }

    async function startCenters() {
        var box = document.getElementById('techniciansList');
        if (!box) return;

        injectCss();
        box.textContent = 'جاري التحميل...';

        // بنقرا من العرض العام public_centers — مش من الجدول نفسه،
        // عشان الزائر ما يشوفش غير الاسم واللوجو والمنطقة وبس.
        var res = await supabaseClient
            .from('public_centers')
            .select('id, name, governorate, city, logo_url, logo_ver, status, created_at')
            .order('created_at', { ascending: true });

        if (res && res.error) {
            // مش بنعرض رسالة خطأ للزائر — الشريط بيسكت لو الجدول مش مقروء
            box.innerHTML = '';
            return;
        }

        var centers = (res && res.data ? res.data : []).filter(function (c) {
            return !c.status || String(c.status).toLowerCase() === 'active';
        });

        box.innerHTML = '';
        box.classList.toggle('single', centers.length === 1);

        if (!centers.length) {
            var empty = document.createElement('div');
            empty.className = 'centers-empty';
            empty.textContent = 'لسه مفيش مراكز.';
            box.appendChild(empty);
            return;
        }

        centers.forEach(function (c) {
            // div مش لينك، ومن غير tabindex — مفيش أي حاجة تقول إنه بيتضغط
            var wrap = document.createElement('div');
            wrap.className = 'center-logo';
            wrap.setAttribute('role', 'img');
            wrap.setAttribute('aria-label', 'لوجو ' + (c.name || 'مركز'));

            var letter = function () {
                wrap.innerHTML = '';
                var av = document.createElement('div');
                av.className = 'cl-av';
                av.textContent = initial(c.name);
                wrap.appendChild(av);
            };

            if (c.logo_url) {
                var img = document.createElement('img');
                img.className = 'cl-img';
                img.alt = '';
                img.src = c.logo_url + (c.logo_ver ? '?v=' + c.logo_ver : '');
                img.onerror = letter;   // صورة بايظة = الحرف، مش أيقونة مكسورة
                wrap.appendChild(img);
            } else {
                letter();
            }

            box.appendChild(wrap);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startCenters);
    } else {
        startCenters();
    }
})();
