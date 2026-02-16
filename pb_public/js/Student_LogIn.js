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
        const records = await pb.collection('Students').getFullList(200, {
            filter: `Std_Email="${email}"`,
        });

        if (records.length === 0) {
            alert('البريد الإلكتروني غير موجود.');
            return;
        }

        const student = records[0];
        if (student.Std_Password === password) {
            console.log('تم تسجيل الدخول بنجاح:', student);
            const token = generateToken(student);
            document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Strict`;
            alert('تم تسجيل الدخول بنجاح! سيتم توجيهك للصفحة الرئيسية.');
            window.location.href = 'Home.html';
        } else {
            alert('كلمة المرور غير صحيحة.');
        }
    } catch (error) {
        console.error('فشل تسجيل الدخول:', error);
        alert('حدث خطأ أثناء تسجيل الدخول. الرجاء المحاولة مرة أخرى.'); // عرض رسالة خطأ باستخدام alert
    }
});
}

function generateToken(student) {
    const tokenData = {
        id: student.id,
        name: student.Std_Name || '',
        email: student.Std_Email || '',
        stage: student.stage || '',
        department: student.deparment || student.department || '',
        exp: Math.floor(Date.now() / 1000) + 86400
    };
    return btoa(JSON.stringify(tokenData));
}