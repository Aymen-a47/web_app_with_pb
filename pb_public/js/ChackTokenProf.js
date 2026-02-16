
// التحقق من وجود توكن المستخدم وعرض البريد الإلكتروني بدلاً من "التسجيل"
document.addEventListener('DOMContentLoaded', function() {
    // دالة للحصول على قيمة الكوكي حسب الاسم
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    }

    // الحصول على التوكن من الكوكيز
    const token = getCookie('auth_token');
    
    // الحصول على عنصر تسجيل الدخول
    const loginElement = document.querySelector('.log-in');
    
    // إذا وجد التوكن، نقوم بفك تشفيره وعرض البريد الإلكتروني
    if (token) {
        try {
            // فك تشفير التوكن (base64)
            const tokenData = JSON.parse(atob(token));
            
            // التأكد من وجود البريد الإلكتروني في التوكن
            if (tokenData && tokenData.email) {
                // تغيير محتوى عنصر التسجيل ليعرض البريد الإلكتروني
                loginElement.innerHTML = `<a href="#">${tokenData.email}</a>`;
                
                // إضافة زر تسجيل الخروج
                const logoutButton = document.createElement('a');
                logoutButton.href = "#";
                logoutButton.textContent = "تسجيل الخروج";
                logoutButton.style.marginRight = "10px";
                logoutButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    // حذف الكوكي عند تسجيل الخروج
                    document.cookie = "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                    // إعادة تحميل الصفحة
                    window.location.reload();
                });
                
                loginElement.prepend(logoutButton);
            }
        } catch (error) {
            console.error('خطأ في قراءة التوكن:', error);
        }
    }
});