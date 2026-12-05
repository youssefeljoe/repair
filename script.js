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

        deviceSelect.value = deviceNames[name];

        document.getElementById("contact").scrollIntoView({
            behavior: "smooth"
        });

    });
});


const repairForm = document.getElementById('repairForm');
const formMessage = document.getElementById('formMessage');

repairForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // يمنع الصفحة من الريفريش

    // 1. بناخد البيانات من الخانات
    const customer_name = document.getElementById('customerName').value;
    const customer_phone = document.getElementById('customerPhone').value;
    const device_type = document.getElementById('deviceType').value;
    const problem = document.getElementById('problem').value;
    const customer_address = document.getElementById('customerAddress').value;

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
    const { data, error } = await supabaseClient
        .from('repair_requests')
        .insert([
            {
                customer_name: customer_name,
                customer_phone: customer_phone,
                device_type: device_type,
                problem: problem,
                customer_address: customer_address,
                image_url: image_url
            }
        ]);

    // 4. بنشوف النتيجة
    if (error) {
        console.error('Error:', error);
        formMessage.textContent = 'حصل خطأ: ' + error.message;
        formMessage.style.color = 'red';
    } else {
        formMessage.textContent = 'تم إرسال طلبك بنجاح! هنتواصل معاك قريب.';
        formMessage.style.color = 'green';
        repairForm.reset(); // بيمسح الخانات بعد الإرسال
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
