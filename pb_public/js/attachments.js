// إدارة الملفات المرفقة والإضافة التلقائية

// المتغيرات العامة
let autoAddTimer = null;
let autoAddInterval = 5; // الفترة الافتراضية بالثواني
let editAutoAddTimer = null;
let editAutoAddInterval = 5; // الفترة الافتراضية بالثواني لنموذج التعديل

// إضافة مستمع للأحداث عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // أزرار إضافة وإزالة الملفات المرفقة
    document.getElementById('add-attachment').addEventListener('click', addAttachment);
    document.getElementById('start-auto-add').addEventListener('click', startAutoAdd);
    document.getElementById('stop-auto-add').addEventListener('click', stopAutoAdd);
    
    // إضافة مستمع للأحداث لأزرار الإزالة الموجودة
    setupRemoveButtons();
});

/**
 * إضافة ملف مرفق جديد إلى الحاوية الافتراضية
 */
function addAttachment() {
    addAttachmentToContainer('attachments-container');
}

/**
 * إضافة ملف مرفق جديد إلى نموذج التعديل
 */
function addEditAttachment() {
    addAttachmentToContainer('editAttachmentsContainer');
}

/**
 * إضافة ملف مرفق جديد إلى حاوية محددة
 * @param {string} containerId - معرف الحاوية المراد إضافة الملف إليها
 */
function addAttachmentToContainer(containerId) {
    const container = document.getElementById(containerId);
    const newItem = document.createElement('div');
    newItem.className = 'attachment-item';
    
    // تحديد اسم الحقل بناءً على الحاوية
    const fieldName = containerId === 'editAttachmentsContainer' ? 'editAttachments[]' : 'attachments[]';
    
    newItem.innerHTML = `
        <input type="file" class="attachment-file" name="${fieldName}">
        <button type="button" class="remove-attachment">حذف</button>
    `;
    
    container.appendChild(newItem);
    
    // إضافة مستمع للأحداث لزر الإزالة الجديد
    newItem.querySelector('.remove-attachment').addEventListener('click', function() {
        container.removeChild(newItem);
    });
}

/**
 * إعداد أزرار إزالة الملفات المرفقة للحاوية الافتراضية
 */
function setupRemoveButtons() {
    setupRemoveButtonsForContainer('attachments-container');
}

/**
 * إعداد أزرار إزالة الملفات المرفقة لحاوية محددة
 * @param {string} containerId - معرف الحاوية المراد إعداد أزرار الإزالة لها
 */
function setupRemoveButtonsForContainer(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.querySelectorAll('.remove-attachment').forEach(button => {
        button.addEventListener('click', function() {
            const item = this.closest('.attachment-item');
            item.parentNode.removeChild(item);
        });
    });
}

/**
 * بدء الإضافة التلقائية للملفات
 */
function startAutoAdd() {
    startAutoAddForContainer('attachments-container', 'auto-add-interval', 'start-auto-add', 'stop-auto-add');
}

/**
 * بدء الإضافة التلقائية للملفات لحاوية محددة
 * @param {string} containerId - معرف الحاوية المراد إضافة الملفات إليها
 * @param {string} intervalInputId - معرف حقل الإدخال للفترة الزمنية
 * @param {string} startButtonId - معرف زر البدء
 * @param {string} stopButtonId - معرف زر الإيقاف
 */
function startAutoAddForContainer(containerId, intervalInputId, startButtonId, stopButtonId) {
    // الحصول على الفترة الزمنية من حقل الإدخال
    const interval = parseInt(document.getElementById(intervalInputId).value) || 5;
    
    // تعطيل زر البدء وتمكين زر الإيقاف
    document.getElementById(startButtonId).disabled = true;
    document.getElementById(stopButtonId).disabled = false;
    document.getElementById(intervalInputId).disabled = true;
    
    // إظهار رسالة للمستخدم
    alert(`تم بدء الإضافة التلقائية للملفات كل ${interval} ثوانٍ`);
    
    // تحديد المتغيرات المناسبة بناءً على الحاوية
    let timer;
    if (containerId === 'editAttachmentsContainer') {
        editAutoAddInterval = interval;
        // بدء المؤقت لإضافة ملف كل فترة زمنية محددة
        editAutoAddTimer = setInterval(() => {
            addAttachmentToContainer(containerId);
            // رفع الملف المضاف مباشرة إلى قاعدة البيانات
            uploadLastAddedAttachment(containerId);
        }, editAutoAddInterval * 1000);
        timer = editAutoAddTimer;
    } else {
        autoAddInterval = interval;
        // بدء المؤقت لإضافة ملف كل فترة زمنية محددة
        autoAddTimer = setInterval(() => {
            addAttachmentToContainer(containerId);
            // رفع الملف المضاف مباشرة إلى قاعدة البيانات
            uploadLastAddedAttachment(containerId);
        }, autoAddInterval * 1000);
        timer = autoAddTimer;
    }
    
    return timer;
}

/**
 * إيقاف الإضافة التلقائية للملفات
 */
function stopAutoAdd() {
    stopAutoAddForContainer('start-auto-add', 'stop-auto-add', 'auto-add-interval');
}

/**
 * إيقاف الإضافة التلقائية للملفات لحاوية محددة
 * @param {string} startButtonId - معرف زر البدء
 * @param {string} stopButtonId - معرف زر الإيقاف
 * @param {string} intervalInputId - معرف حقل الإدخال للفترة الزمنية
 */
function stopAutoAddForContainer(startButtonId, stopButtonId, intervalInputId) {
    // تحديد المؤقت المناسب بناءً على أزرار التحكم
    let timer;
    if (startButtonId === 'edit-start-auto-add') {
        timer = editAutoAddTimer;
        editAutoAddTimer = null;
    } else {
        timer = autoAddTimer;
        autoAddTimer = null;
    }
    
    // إيقاف المؤقت
    clearInterval(timer);
    
    // تمكين زر البدء وتعطيل زر الإيقاف
    document.getElementById(startButtonId).disabled = false;
    document.getElementById(stopButtonId).disabled = true;
    document.getElementById(intervalInputId).disabled = false;
    
    // إظهار رسالة للمستخدم
    alert('تم إيقاف الإضافة التلقائية للملفات');
}

/**
 * الحصول على جميع الملفات المرفقة من الحاوية الافتراضية
 * @returns {FileList[]} مصفوفة من الملفات المرفقة
 */
function getAttachments() {
    return getAttachmentsFromContainer('attachments-container');
}

/**
 * الحصول على جميع الملفات المرفقة من حاوية محددة
 * @param {string} containerId - معرف الحاوية المراد الحصول على الملفات منها
 * @returns {FileList[]} مصفوفة من الملفات المرفقة
 */
function getAttachmentsFromContainer(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];
    
    const attachmentInputs = container.querySelectorAll('.attachment-file');
    const files = [];
    
    attachmentInputs.forEach(input => {
        if (input.files && input.files.length > 0) {
            files.push(input.files[0]);
        }
    });
    
    return files;
}

/**
 * رفع آخر ملف مرفق تمت إضافته إلى قاعدة البيانات
 * @param {string} containerId - معرف الحاوية التي تحتوي على الملف المرفق
 */
async function uploadLastAddedAttachment(containerId) {
    const container = document.getElementById(containerId);
    if (!container || container.children.length === 0) return;
    
    // الحصول على آخر عنصر تمت إضافته
    const lastItem = container.lastChild;
    const fileInput = lastItem.querySelector('.attachment-file');
    
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        
        try {
            // تحديد معرف المحاضرة بناءً على الحاوية
            let lectureId;
            
            if (containerId === 'editAttachmentsContainer') {
                // الحصول على معرف المحاضرة من نموذج التعديل
                const editForm = document.getElementById('editForm');
                if (editForm && editForm.onsubmit) {
                    // استخراج معرف المحاضرة من دالة الإرسال
                    const submitFunction = editForm.onsubmit.toString();
                    const match = submitFunction.match(/updateLecture\(['"]([^'"]+)['"]\)/i);
                    if (match && match[1]) {
                        lectureId = match[1];
                    }
                }
            } else {
                // للمحاضرة الجديدة، نتحقق من وجود معرف المحاضرة الجديدة
                if (typeof currentNewLectureId === 'string' && currentNewLectureId) {
                    lectureId = currentNewLectureId;
                } else {
                    // إذا لم يتم إنشاء المحاضرة بعد، نخرج من الدالة
                    console.log('لم يتم إنشاء المحاضرة بعد، سيتم رفع الملفات المرفقة عند إرسال النموذج.');
                    return;
                }
            }
            
            // إذا تم العثور على معرف المحاضرة، قم برفع الملف
            if (lectureId) {
                const attachmentData = new FormData();
                attachmentData.append('file', file);
                attachmentData.append('lecture_id', lectureId);
                
                // إنشاء سجل جديد في مجموعة الملفات المرفقة
                await pb.collection('Attachments').create(attachmentData);
                
                // إظهار رسالة نجاح
                console.log(`تم رفع الملف المرفق ${file.name} بنجاح!`);
                
                // إضافة الملف إلى قائمة الملفات المرفقة الحالية
                updateCurrentAttachmentsList(lectureId);
                
                // إعادة تعيين حقل الإدخال بعد الرفع الناجح
                fileInput.value = '';
                
                // إظهار رسالة للمستخدم
                const statusMessage = document.createElement('span');
                statusMessage.className = 'upload-status success';
                statusMessage.textContent = `تم رفع ${file.name} بنجاح!`;
                lastItem.appendChild(statusMessage);
                
                // إزالة الرسالة بعد 3 ثوانٍ
                setTimeout(() => {
                    if (statusMessage.parentNode === lastItem) {
                        lastItem.removeChild(statusMessage);
                    }
                }, 3000);
            }
        } catch (error) {
            console.error('فشل في رفع الملف المرفق:', error);
            
            // إظهار رسالة خطأ للمستخدم
            const errorMessage = document.createElement('span');
            errorMessage.className = 'upload-status error';
            errorMessage.textContent = `فشل في رفع الملف: ${error.message}`;
            lastItem.appendChild(errorMessage);
            
            // إزالة رسالة الخطأ بعد 5 ثوانٍ
            setTimeout(() => {
                if (errorMessage.parentNode === lastItem) {
                    lastItem.removeChild(errorMessage);
                }
            }, 5000);
        }
    }
}

/**
 * تحديث قائمة الملفات المرفقة الحالية
 * @param {string} lectureId - معرف المحاضرة
 */
async function updateCurrentAttachmentsList(lectureId) {
    try {
        // جلب الملفات المرفقة الحالية للمحاضرة
        const attachments = await pb.collection('Attachments').getFullList({
            filter: `lecture_id = '${lectureId}'`,
        });
        
        // تحديث قائمة الملفات المرفقة الحالية
        const currentAttachmentsDiv = document.getElementById('currentAttachments');
        const currentAttachmentsList = document.getElementById('currentAttachmentsList');
        
        if (currentAttachmentsDiv && currentAttachmentsList) {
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
                    button.addEventListener('click', async function() {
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
        }
    } catch (error) {
        console.error('فشل في تحديث قائمة الملفات المرفقة:', error);
    }
}

/**
 * إعادة تعيين حاوية الملفات المرفقة
 * @param {string} containerId - معرف الحاوية المراد إعادة تعيينها (اختياري، الافتراضي هو 'attachments-container')
 */
function resetAttachmentsContainer(containerId = 'attachments-container') {
    const container = document.getElementById(containerId);
    
    // إزالة جميع عناصر الملفات المرفقة باستثناء العنصر الأول
    while (container.children.length > 1) {
        container.removeChild(container.lastChild);
    }
    
    // إعادة تعيين حقل الإدخال في العنصر الأول
    const firstItem = container.firstChild;
    if (firstItem) {
        const fileInput = firstItem.querySelector('.attachment-file');
        if (fileInput) {
            fileInput.value = '';
        }
    }
}