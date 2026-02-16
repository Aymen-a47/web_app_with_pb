async function openEditForm(lectureId) {
    try {
        // جلب بيانات المحاضرة
        const lecture = await pb.collection('Lectures').getOne(lectureId);

        // تعبئة النموذج بالبيانات الحالية
        document.getElementById('editTitle').value = lecture.title;
        document.getElementById('editDescription').value = lecture.description;

        // جلب الملفات المرفقة الحالية للمحاضرة
        const attachments = await pb.collection('Attachments').getFullList({
            filter: `lecture_id = '${lectureId}'`,
        });

        // عرض الملفات المرفقة الحالية
        const currentAttachmentsDiv = document.getElementById('currentAttachments');
        const currentAttachmentsList = document.getElementById('currentAttachmentsList');

        if (attachments.length > 0) {
            currentAttachmentsDiv.style.display = 'block';
            currentAttachmentsList.innerHTML = '<ul>';

            attachments.forEach(attachment => {
                const fileUrl = pb.files.getUrl(attachment, attachment.file);
                const fileName = attachment.file.split('/').pop(); // استخراج اسم الملف من المسار

                currentAttachmentsList.innerHTML += `
                    <li>
                        <a href="${fileUrl}" target="_blank">${fileName}</a>
                        <button type="button" class="delete-attachment" data-id="${attachment.id}">حذف</button>
                    </li>
                `;
            });

            currentAttachmentsList.innerHTML += '</ul>';

            // إضافة مستمعات للأحداث لأزرار حذف الملفات المرفقة
            document.querySelectorAll('.delete-attachment').forEach(button => {
                button.addEventListener('click', async function () {
                    const attachmentId = this.getAttribute('data-id');
                    if (confirm('هل أنت متأكد من حذف هذا الملف المرفق؟')) {
                        try {
                            await pb.collection('Attachments').delete(attachmentId);
                            this.closest('li').remove();

                            // إخفاء القسم إذا لم يعد هناك ملفات مرفقة
                            if (currentAttachmentsList.querySelectorAll('li').length === 0) {
                                currentAttachmentsDiv.style.display = 'none';
                            }

                            alert('تم حذف الملف المرفق بنجاح!');
                        } catch (error) {
                            console.error('فشل في حذف الملف المرفق:', error);
                            alert('حدث خطأ أثناء حذف الملف المرفق.');
                        }
                    }
                });
            });
        } else {
            currentAttachmentsDiv.style.display = 'none';
        }

        // إضافة قسم للملفات المرفقة الجديدة إذا لم يكن موجودًا
        if (!document.getElementById('editAttachmentsContainer')) {
            const attachmentsDiv = document.createElement('div');
            attachmentsDiv.innerHTML = `
                <div>
                    <label for="editAttachments">إضافة ملفات مرفقة جديدة:</label>
                    <div id="editAttachmentsContainer">
                        <div class="attachment-item">
                            <input type="file" class="attachment-file" name="editAttachments[]">
                            <button type="button" class="remove-attachment">حذف</button>
                        </div>
                    </div>
                    <div class="attachment-controls">
                        <button type="button" id="editAddAttachment">إضافة ملف مرفق</button>
                        <div>
                            <label for="edit-auto-add-interval">إضافة ملف كل (ثانية):</label>
                            <input type="number" id="edit-auto-add-interval" min="1" value="5">
                            <button type="button" id="edit-start-auto-add">بدء الإضافة التلقائية</button>
                            <button type="button" id="edit-stop-auto-add" disabled>إيقاف الإضافة التلقائية</button>
                        </div>
                    </div>
                </div>
            `;

            // إضافة القسم قبل أزرار الحفظ والإلغاء
            const editForm = document.getElementById('editForm');
            const submitButton = editForm.querySelector('button[type="submit"]');
            editForm.insertBefore(attachmentsDiv, submitButton);

            // إضافة مستمع للأحداث لزر إضافة ملف مرفق
            document.getElementById('editAddAttachment').addEventListener('click', function () {
                addAttachmentToContainer('editAttachmentsContainer');
            });

            // إضافة مستمعات للأحداث لأزرار الإضافة التلقائية
            document.getElementById('edit-start-auto-add').addEventListener('click', function () {
                startAutoAddForContainer('editAttachmentsContainer', 'edit-auto-add-interval', 'edit-start-auto-add', 'edit-stop-auto-add');
            });

            document.getElementById('edit-stop-auto-add').addEventListener('click', function () {
                stopAutoAddForContainer('edit-start-auto-add', 'edit-stop-auto-add', 'edit-auto-add-interval');
            });

            // إضافة مستمعات للأحداث لأزرار الإزالة
            setupRemoveButtonsForContainer('editAttachmentsContainer');
        } else {
            // إعادة تعيين حاوية الملفات المرفقة الجديدة
            resetAttachmentsContainer('editAttachmentsContainer');
        }

        // إظهار نموذج التعديل
        document.getElementById('editLectureSection').style.display = 'block';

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

        // إضافة الملفات المرفقة الجديدة إذا وجدت
        if (typeof getAttachmentsFromContainer === 'function') {
            const attachments = getAttachmentsFromContainer('editAttachmentsContainer');
            if (attachments.length > 0) {
                const attachmentPromises = attachments.map(async (file) => {
                    const attachmentData = new FormData();
                    attachmentData.append('file', file);
                    attachmentData.append('lecture_id', lectureId);
                    return await pb.collection('Attachments').create(attachmentData);
                });
                await Promise.all(attachmentPromises);
                alert(`تم تعديل المحاضرة بنجاح مع إضافة ${attachments.length} ملفات مرفقة جديدة!`);
            } else {
                alert('تم تعديل المحاضرة بنجاح!');
            }
        } else {
            alert('تم تعديل المحاضرة بنجاح!');
        }

        if (typeof fetchLectures === 'function') fetchLectures();
        closeEditForm();
    } catch (error) {
        console.error('فشل في تعديل المحاضرة:', error);
        alert('حدث خطأ أثناء تعديل المحاضرة.');
    }
}

function closeEditForm() {
    const el = document.getElementById('editLectureSection');
    if (el) el.style.display = 'none';
}