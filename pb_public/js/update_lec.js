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
    try {
        // الحصول على البيانات من النموذج
        const title = document.getElementById('editTitle').value;
        const description = document.getElementById('editDescription').value;
        const pdfFile = document.getElementById('editPdfLec').files[0];

        // التحقق من صحة البيانات
        if (!title) {
            alert('يرجى إدخال عنوان المحاضرة.');
            return;
        }

        // إنشاء كائن FormData لإرسال البيانات
        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);

        // إضافة الملف إذا تم اختياره
        if (pdfFile) {
            formData.append('pdf_file', pdfFile);
        }

        // تحديث المحاضرة في PocketBase
        await pb.collection('Lectures').update(lectureId, formData);

        // الحصول على الملفات المرفقة الجديدة
        const attachments = getAttachmentsFromContainer('editAttachmentsContainer');
        
        // إنشاء سجلات للملفات المرفقة
        if (attachments.length > 0) {
            for (const file of attachments) {
                const attachmentData = new FormData();
                attachmentData.append('file', file);
                attachmentData.append('lecture_id', lectureId);
                
                // إنشاء سجل جديد في مجموعة الملفات المرفقة
                await pb.collection('Attachments').create(attachmentData);
            }
            
            // إيقاف الإضافة التلقائية إذا كانت قيد التشغيل
            if (editAutoAddTimer) {
                stopAutoAddForContainer('edit-start-auto-add', 'edit-stop-auto-add', 'edit-auto-add-interval');
            }
            
            // إعادة تعيين حاوية الملفات المرفقة
            resetAttachmentsContainer('editAttachmentsContainer');
            
            // إظهار رسالة نجاح تتضمن عدد الملفات المرفقة
            alert(`تم تحديث المحاضرة بنجاح مع إضافة ${attachments.length} ملفات مرفقة!`);
        } else {
            // إظهار رسالة نجاح
            alert('تم تحديث المحاضرة بنجاح!');
        }

        // إغلاق نموذج التعديل وتحديث قائمة المحاضرات
        closeEditForm();
        fetchLectures();
    } catch (error) {
        console.error('فشل في تحديث المحاضرة:', error);
        alert('حدث خطأ أثناء تحديث المحاضرة.');
    }
}

function closeEditForm() {
    document.getElementById('editLectureForm').style.display = 'none';
}