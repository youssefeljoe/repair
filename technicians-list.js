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
        // صندوق واحد ثابت لكل مركز: نفس العرض ونفس الارتفاع لكل اللوجوهات.
        // الحشو جوّه الصندوق بيمنع أي لوجو إنه يلزق في الحدود، فالشكل بيبقى منتظم.
        '.center-logo{flex:0 0 auto;width:176px;height:64px;display:flex;align-items:center;justify-content:center;' +
            'padding:0 8px;box-sizing:border-box;' +
            'cursor:default;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;' +
            'pointer-events:none;scroll-snap-align:center;}',
        // اللوجو نفسه: شفاف، من غير كارت ولا حدود، وبيتحط جوه الصندوق بنفس الارتفاع لكل اللوجوهات
        // (contain: بيتصغّر/يكبر من غير قص ومن غير تمديد، والاتجاه محفوظ).
        '.center-logo .cl-img{height:40px;width:auto;max-width:100%;max-height:100%;object-fit:contain;object-position:center;display:block;}',
        // لو المركز لسه من غير لوجو: دايرة الحرف بنفس ارتفاع اللوجوهات عشان الشريط يفضل متساوي
        '.center-logo .cl-av{width:40px;height:40px;border-radius:50%;background:#EDE7FB;color:#4C1D95;' +
            'border:2px solid #F3EDFF;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;overflow:hidden;}',
        // الموبايل: نفس الصندوق بمقاس أصغر عشان اتنين يبانوا مع بعض، واللوجو بنفس الارتفاع
        '@media (max-width:420px){' +
            '.center-logo{width:150px;height:56px;padding:0 6px;}' +
        '}',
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
            .select('id, name, governorate, city, logo_url, logo_ver, created_at')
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
                // لو الصورة فشلت مرة (شبكة بطيئة أو ?v= قديم) بنجرّبها تاني من غير ?v=
                // قبل ما نرجع لحرف المركز — عشان المركز مايبانش «حرف صغير» جنب لوجو كبير.
                img.onerror = function () {
                    if (!img.getAttribute('data-retry')) {
                        img.setAttribute('data-retry', '1');
                        img.src = c.logo_url;
                        return;
                    }
                    letter();
                };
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
