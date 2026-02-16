async function addLecture(event) {
    event.preventDefault();

    const userData = checkToken();
    if (!userData) return;

    const form = event.target;
    const formData = new FormData(form);
    formData.append('prof_id', userData.id);
    if (userData.Subject) formData.append('Subject', userData.Subject);

    try {
        await pb.collection('Lectures').create(formData);
        alert('تمت إضافة المحاضرة بنجاح!');
        if (typeof fetchLectures === 'function') fetchLectures();
        form.reset();
    } catch (error) {
        console.error('فشل في إضافة المحاضرة:', error);
        alert('حدث خطأ أثناء إضافة المحاضرة.');
    }
}

// إضافة حدث للنموذج عند الإرسال (فقط إن وُجد النموذج)
const addForm = document.getElementById('addLectureForm');
if (addForm) addForm.addEventListener('submit', addLecture);