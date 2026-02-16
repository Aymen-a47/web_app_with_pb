// تهيئة PocketBase
const pb = new PocketBase('http://localhost:8090');
const loginForm = document.getElementById('loginForm');

if (loginForm) {
loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    // الحصول على قيم البريد الإلكتروني وكلمة المرور من النموذج
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        // البحث عن الأستاذ باستخدام البريد الإلكتروني في جدول Professors
        const records = await pb.collection('Professors').getFullList(200, {
            filter: `Prof_Email="${email}"`,
        });

        if (records.length === 0) {
            alert('البريد الإلكتروني غير موجود.');
            return;
        }

        const professor = records[0];
        if (professor.Prof_Password === password) {
            console.log('تم تسجيل الدخول بنجاح:', professor);

            // توليد التوكن وتخزينه في الكوكيز
            const token = generateToken(professor); // توليد التوكن
            document.cookie = `auth_token=${token}; path=/; max-age=3600;` // تخزين التوكن في الكوكيز لمدة ساعة

            // توجيه المستخدم إلى الصفحة الرئيسية
            window.location.href = 'Prof_Edit_dishbord.html';
        } else {
            alert('كلمة المرور غير صحيحة.'); // عرض رسالة خطأ باستخدام alert
        }
    } catch (error) {
        console.error('فشل تسجيل الدخول:', error);
        alert('حدث خطأ أثناء تسجيل الدخول. الرجاء المحاولة مرة أخرى.');
    }
});
}

function generateToken(professor) {
    const tokenData = {
        id: professor.id,
        name: professor.Prof_Name || professor.Prof_Email || '',
        email: professor.Prof_Email || '',
        positon: 'teacher',
        Subject: professor.Subject || professor.subject || ''
    };
    return btoa(JSON.stringify(tokenData));
}