async function fetchLectures() {
    const lecturesList = document.getElementById('lecturesList') || document.getElementById('lectureList');
    if (!lecturesList) return;
    lecturesList.innerHTML = ''; // مسح القائمة الحالية

    try {
        // التحقق من التوكن واستخراج prof_id
        const userData = checkToken();
        if (!userData) {
            return; // إذا كان التوكن غير صالح، يتم الخروج من الدالة
        }

        const prof_id = userData.id;

        // جلب المحاضرات الخاصة بالمستخدم الحالي (PocketBase يرجع أسماء الحقول كما في المخطط)
        const records = await pb.collection('Lectures').getFullList({
            filter: `Prof_id = '${prof_id}'`,
            sort: '-created',
        });

        // عرض البيانات في القائمة
        records.forEach((lecture) => {
            const li = document.createElement('li');
            const title = lecture.title || '';
            const desc = lecture.description || '';
            const pdfUrl = lecture.pdf_lec
                ? pb.files.getUrl(lecture, lecture.pdf_lec)
                : '';
            const pdfButton = pdfUrl
                ? `<button onclick="viewPdf('${pdfUrl}')">عرض المحاضرة</button>`
                : '<span>لا يوجد ملف</span>';
            li.innerHTML = `
                <strong>${escapeHtml(title)}</strong> - ${escapeHtml(desc)}
                ${pdfButton}
                <button onclick="openEditForm('${lecture.id}')">تعديل المحاضرة</button>
                <button onclick="deleteLecture('${lecture.id}')">حذف المحاضرة</button>
            `;
            lecturesList.appendChild(li);
        });
    } catch (error) {
        console.error('فشل في جلب المحاضرات:', error);
        lecturesList.innerHTML = '<li>حدث خطأ أثناء جلب المحاضرات.</li>';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function viewPdf(pdfUrl) {
    const viewer = document.getElementById('pdfFrame') || document.getElementById('pdfViewer');
    if (viewer) viewer.src = pdfUrl;
}