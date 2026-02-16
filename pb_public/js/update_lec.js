async function openEditForm(lectureId) {
    try {
        // جلب بيانات المحاضرة
        const lecture = await pb.collection('Lectures').getOne(lectureId);

        // تعبئة النموذج بالبيانات الحالية
        document.getElementById('editTitle').value = lecture.title;
        document.getElementById('editDescription').value = lecture.description;

        // إظهار نموذج التعديل
        document.getElementById('editLectureForm').style.display = 'block';

        // إضافة حدث للنموذج عند الإرسال
        document.getElementById('editForm').onsubmit = async (e) => {
            e.preventDefault();
            await updateLecture(lectureId);
        };
    } catch (error) {
        console.error('فشل في جلب بيانات المحاضرة:', error);
        alert('حدث خطأ أثناء فتح نموذج التعديل.');
    }
}

async function updateLecture(lectureId) {
    const form = document.getElementById('editForm');
    if (!form) return;
    const title = form.editTitle?.value ?? form.querySelector('[name="editTitle"]')?.value;
    const description = form.editDescription?.value ?? form.querySelector('[name="editDescription"]')?.value;
    const fileInput = form.editPdfLec || form.querySelector('[name="editPdfLec"]');
    const file = fileInput?.files?.[0];

    const updateData = new FormData();
    updateData.append('title', title || '');
    updateData.append('description', description || '');
    if (file) updateData.append('pdf_lec', file);

    try {
        await pb.collection('Lectures').update(lectureId, updateData);
        alert('تم تعديل المحاضرة بنجاح!');
        if (typeof fetchLectures === 'function') fetchLectures();
        closeEditForm();
    } catch (error) {
        console.error('فشل في تعديل المحاضرة:', error);
        alert('حدث خطأ أثناء تعديل المحاضرة.');
    }
}

function closeEditForm() {
    document.getElementById('editLectureForm').style.display = 'none';
}