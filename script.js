console.log("REPAIR System Started");

// اختيار نوع الجهاز
const devices = document.querySelectorAll(".service-card");
const deviceSelect = document.getElementById("deviceType");

const deviceNames = {
    "الثلاجات": "ثلاجة",
    "الغسالات": "غسالة",
    "الشاشات": "شاشة",
    "التكييفات": "تكييف"
};

devices.forEach(function(device) {

    device.style.cursor = "pointer";

    device.addEventListener("click", function() {

        const name = device.querySelector("h3").textContent.trim();

        // مبنكتبش قيمة فاضية: كروت «حاجة تانية» ليها data-device
        const chosen = device.getAttribute("data-device") || deviceNames[name];
        if (chosen && deviceSelect) deviceSelect.value = chosen;

        document.getElementById("contact").scrollIntoView({
            behavior: "smooth"
        });

    });
});


// الفني الموجّه: اللي جاي من صفحة الفني (زرار «اطلب الفني ده»).
// بنخزنه في offered_to / offered_at — وممنوع نكتب اسمه في وصف المشكلة.
async function offeredTechId() {
    try {
        var id = '';
        try { id = localStorage.getItem('repair_pref_tech_id') || ''; } catch (e) {}
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return id;
        var nm = '';
        try { nm = (localStorage.getItem('repair_pref_tech') || '').trim(); } catch (e) {}
        if (!nm) return '';
        var r = await supabaseClient.from('public_techs').select('id,full_name').eq('full_name', nm).limit(1);
        if (r && !r.error && r.data && r.data.length) return String(r.data[0].id || '');
    } catch (e) {}
    return '';
}

function clearOfferedTech() {
    try { localStorage.removeItem('repair_pref_tech'); } catch (e) {}
    try { localStorage.removeItem('repair_pref_tech_id'); } catch (e) {}
}

const repairForm = document.getElementById('repairForm');
const formMessage = document.getElementById('formMessage');

if (repairForm) repairForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // يمنع الصفحة من الريفريش

    // مفيش طلب من غير حساب: بنحفظ اللي كتبه ونوديه يسجل/يدخل ويرجع لنفس الفورم
    let session = null;
    try {
        const sr = await supabaseClient.auth.getSession();
        session = sr && sr.data ? sr.data.session : null;
    } catch (err) {}
    if (!session) {
        window.location.href = 'signup.html?next=' + encodeURIComponent('index.html#contact');
        return;
    }

    // 1. بناخد البيانات من الخانات
    const customer_name = document.getElementById('customerName').value;
    const customer_phone = document.getElementById('customerPhone').value;
    const device_type = document.getElementById('deviceType').value;
    const problem = document.getElementById('problem').value;
    const customer_address = document.getElementById('customerAddress').value;
    const govEl = document.getElementById('customerGov');
    const cityEl = document.getElementById('customerCity');
    const customer_gov = govEl ? govEl.value : '';
    const customer_city = cityEl ? cityEl.value : '';

    if (!customer_gov) {
        formMessage.style.color = 'red';
        formMessage.textContent = 'اختار المحافظة.';
        return;
    }
    if (!customer_city) {
        formMessage.style.color = 'red';
        formMessage.textContent = 'اختار المدينة.';
        return;
    }

    formMessage.style.color = '';
    formMessage.textContent = 'جاري إرسال الطلب...';

    // 2. رفع الصورة (لو العميل اختار صورة)
    let image_url = null;
    const imageInput = document.getElementById('requestImage');
    const imageFile = (imageInput && imageInput.files && imageInput.files.length)
        ? imageInput.files[0] : null;

    if (imageFile) {
        formMessage.textContent = 'جاري رفع الصورة...';

        const ext = (imageFile.name.split('.').pop() || 'jpg').toLowerCase();
        const filePath = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;

        const { error: uploadError } = await supabaseClient
            .storage
            .from('request-images')
            .upload(filePath, imageFile, { upsert: false });

        if (uploadError) {
            console.error('Upload error:', uploadError);
            formMessage.textContent = 'مش قادر أرفع الصورة: ' + uploadError.message;
            formMessage.style.color = 'red';
            return;
        }

        const { data: publicUrlData } = supabaseClient
            .storage
            .from('request-images')
            .getPublicUrl(filePath);

        image_url = publicUrlData.publicUrl;
    }

    formMessage.textContent = 'جاري إرسال الطلب...';

    // 3. بنبعت البيانات لجدول repair_requests
    // العنوان ممكن يكون متخزّن جاهز بـ«المحافظة - المدينة - ...» (من التسجيل أو من البروفايل)،
    // فبنشيل البادئة الأول قبل ما نضيفها تاني — عشان العنوان ميتكررش مرتين.
    var streetRaw = String(customer_address || '').trim();
    var pfx1 = customer_gov + ' - ' + customer_city;
    var pfx2 = customer_gov + ' — ' + customer_city;
    if (streetRaw.indexOf(pfx1) === 0) {
      streetRaw = streetRaw.slice(pfx1.length);
    } else if (streetRaw.indexOf(pfx2) === 0) {
      streetRaw = streetRaw.slice(pfx2.length);
    }
    streetRaw = streetRaw.replace(/^[\s\-—،,]+/, '').trim();
    const fullAddress = customer_gov + ' - ' + customer_city + (streetRaw ? ' - ' + streetRaw : '');

    // لو اختار «حاجة تانية» — نضيف نوع الجهاز/العربية/الحرفة والماركة والموديل
    let deviceFinal = device_type;
    if (device_type === 'مشكلة أخرى') {
        const el = (id) => (document.getElementById(id) || {}).value || '';
        const nm = el('otherName').trim();
        const br = el('otherBrand').trim();
        const md = el('otherModel').trim();

        if (!nm) {
            formMessage.textContent = 'اكتب نوع الجهاز أو العربية أو الحرفة الأول';
            formMessage.style.color = 'red';
            const f = document.getElementById('otherName');
            if (f) f.focus();
            return;
        }

        deviceFinal = nm + (br ? ' - ' + br : '') + (md ? ' / ' + md : '');
    }

    const row = {
        customer_id: session.user.id,
        customer_name: customer_name,
        customer_phone: customer_phone,
        device_type: deviceFinal,
        problem: problem,
        governorate: customer_gov,
        city: customer_city,
        customer_address: fullAddress,
        image_url: image_url
    };

    // الطلب الموجّه: الفني بيتخزن في العمودين بس — مش في وصف المشكلة
    const offeredTo = await offeredTechId();
    if (offeredTo) {
        row.offered_to = offeredTo;
        row.offered_at = new Date().toISOString();
    }

    let { data, error } = await supabaseClient.from('repair_requests').insert([row]);

    // لو أعمدة governorate/city لسه مش موجودة في الجدول
    if (error && String(error.message || '').toLowerCase().indexOf('column') !== -1) {
        const { governorate: _g, city: _c, ...lean } = row;
        const retry = await supabaseClient.from('repair_requests').insert([lean]);
        data = retry.data;
        error = retry.error;
    }

    // ولو كمان أعمدة offered_to/offered_at لسه مش متضافة: الطلب يتم عادي من غيرها
    if (error && String(error.message || '').toLowerCase().indexOf('column') !== -1) {
        const { offered_to: _o1, offered_at: _o2, ...plain } = row;
        const retry2 = await supabaseClient.from('repair_requests').insert([plain]);
        data = retry2.data;
        error = retry2.error;
    }

    // 4. بنشوف النتيجة
    if (error) {
        console.error('Error:', error);
        formMessage.textContent = 'حصل خطأ: ' + error.message;
        formMessage.style.color = 'red';
    } else {
        formMessage.textContent = 'تم إرسال طلبك بنجاح! هنتواصل معاك قريب — وتقدر تتابعه من «طلباتي».';
        formMessage.style.color = 'green';
        clearOfferedTech();
        repairForm.reset(); // بيمسح الخانات بعد الإرسال
        const ob = document.getElementById('otherBox');
        if (ob) ob.style.display = 'none';
        if (imageInput) imageInput.value = '';
        const prev = document.getElementById('imagePreview');
        if (prev) { prev.src = ''; prev.style.display = 'none'; }
    }
});

// معاينة الصورة قبل الإرسال
const imageInputEl = document.getElementById('requestImage');
if (imageInputEl) {
    imageInputEl.addEventListener('change', function () {
        const preview = document.getElementById('imagePreview');
        if (!preview) return;
        const f = this.files && this.files[0];
        if (!f) { preview.src = ''; preview.style.display = 'none'; return; }
        preview.src = URL.createObjectURL(f);
        preview.style.display = 'block';
    });
}
