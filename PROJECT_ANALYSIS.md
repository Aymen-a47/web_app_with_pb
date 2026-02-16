# تحليل مشروع SmartEdu (منصة تعليمية ذكية)

## 1. نظرة عامة

المشروع عبارة عن **منصة تعليمية جامعية** باسم **SmartEdu** مبنية على:
- **Backend:** [PocketBase](https://pocketbase.io/) (قاعدة بيانات + API + ملفات ثابتة)
- **Frontend:** HTML/CSS/JavaScript عادي (بدون إطار عمل)، واجهة عربية (RTL)
- **الغرض:** إدارة محاضرات، مواد دراسية، وتسجيل دخول لأستاذ/طالب مع دعم عرض PDF والدردشة الذكية على المحاضرات

---

## 2. هيكل المشروع

```
pb/
├── pb_data/          # بيانات PocketBase (قواعد البيانات، التخزين، types)
├── pb_hooks/         # قبل إنشاء المستخدم (التحقق من البريد الجامعي)
├── pb_migrations/    # هجرات المجموعات (Collections)
├── pb_public/        # الواجهة الأمامية والملفات الثابتة
│   ├── css/          # أنماط (Home, Chat_PDF, Prof_Edit_dishbord, Sing_in, Study_materials, global)
│   ├── html/         # الصفحات
│   ├── js/           # سكربتات الصفحات والمنطق
│   ├── lib/          # مكتبة PocketBase (UMD/IIFE/ES/CJS)
│   └── departments_to_materials/  # صفحات الأقسام والمراحل (sw-stage1–4)
├── LICENSE.md
└── CHANGELOG.md
```

---

## 3. نموذج البيانات (PocketBase Collections)

| المجموعة      | الوصف           | الحقول الرئيسية |
|---------------|-----------------|------------------|
| **Professors**| الأساتذة        | id, Prof_Email, Prof_Password, created, updated |
| **Students**  | الطلاب          | id, Std_Name, Std_Email, Std_Password, created, updated |
| **Lectures**  | المحاضرات        | id, title, description, Prof_id (علاقة), Subject, pdf_lec (ملف), created, updated |
| **Files**     | الملفات         | id, file_url, Lec_id (علاقة محاضرة), Std_id (علاقة طالب), created, updated |
| **Summaries** | الملخصات        | id, File_id (علاقة ملف), summary_text, created, updated |

العلاقات:
- **Lectures** ← مرتبطة بـ **Professors** (Prof_id).
- **Files** ← مرتبطة بـ **Lectures** (Lec_id) و **Students** (Std_id).
- **Summaries** ← مرتبطة بـ **Files** (File_id).

---

## 4. الصفحات والوظائف

### 4.1 الصفحة الرئيسية (`Home.html`)
- لاندينغ: هيرو، أقسام، مميزات، آراء الطلاب، من نحن.
- تسجيل الدخول يوجّه إلى `LogInAsStudent.html`.
- استخدام `global.css` و `Home.css`، خط Cairo، Font Awesome.
- سكربت: حركة عند التمرير، شريط تنقل، جزيئات في الهيرو.

### 4.2 تسجيل الدخول
- **الطالب:** `LogInAsStudent.html` + `Student_LogIn.js`
- **الأستاذ:** `LogInAsProf.html` + `professors_LogIn.js`
- آلية الدخول: البحث في المجموعة (Students/Professors) بالبريد ثم مقارنة كلمة المرور **بنص صريح** (غير آمن).
- بعد النجاح: توليد توكن يدوي (Base64 JSON) وحفظه في **Cookie** (`auth_token`)، ثم توجيه:
  - طالب → `Home.html`
  - أستاذ → `Prof_Edit_dishbord.html`

### 4.3 لوحة تحكم الأستاذ (`Prof_Edit_dishbord.html`)
- إضافة محاضرة: عنوان، وصف، ملف PDF واحد.
- قائمة محاضرات مع أزرار: عرض PDF، تعديل، حذف.
- عرض PDF داخل iframe (`pdfViewer`).
- التحقق من جلسة الأستاذ عبر `ChackTokenProf.js` (قراءة التوكن من Cookie).

### 4.4 المحاضرات الذكية / الدردشة مع PDF (`Chat_PDF.html`)
- واجهة مقسومة: قائمة محاضرات (شريط جانبي) + عرض PDF + دردشة (مساعد ذكي).
- استخدام pdf.js لعرض PDF.
- الصفحة كبيرة (أكثر من 1000 سطر) وتحتوي منطق اختيار المحاضرة والدردشة.

### 4.5 المواد الدراسية (`Study_materials.html` + `departments_to_materials/sw-stage1–4.html`)
- اختيار المادة ثم المرحلة (مثل المرحلة الأولى – البرمجيات).
- أزرار مواد مع `data-subject`؛ التوجيه أو جلب المحتوى لا يزال عاماً (بدون ربط واضح بـ Lectures في السكربتات الحالية).

---

## 5. السكربتات الرئيسية

| الملف            | الدور |
|------------------|--------|
| `Student_LogIn.js`   | تسجيل دخول الطالب، توليد توكن، Cookie |
| `professors_LogIn.js`| تسجيل دخول الأستاذ، توكن، توجيه للوحة التحكم |
| `ChackTokenProf.js`  | التحقق من توكن الأستاذ وحماية لوحة التحكم |
| `ChackTokenStd.js`   | التحقق من توكن الطالب (إن وُجد استخدامه) |
| `fetchLectures.js`   | جلب محاضرات الأستاذ وعرضها في القائمة |
| `add_lect.js`        | إضافة محاضرة جديدة (عنوان، وصف، PDF) |
| `update_lec.js`      | تعديل محاضرة (وفق نموذج قديم يعتمد Attachments) |
| `delete_lec.js`      | حذف محاضرة |
| `attachments.js`     | إدارة مرفقات (مصممة لمجموعة Attachments غير موجودة في الهجرات) |

---

## 6. الثغرات والمشاكل المكتشفة

### 6.1 أخطاء تمنع التشغيل أو تعطل الصفحات

1. **`fetchLectures.js`**
   - يستخدم `getElementById('lecturesList')` بينما في `Prof_Edit_dishbord.html` الـ id هو `lectureList` (بدون s).
   - **النتيجة:** `lecturesList` يكون `null` → خطأ عند استدعاء `innerHTML` وتوقف السكربت.

2. **`viewPdf` في `fetchLectures.js`**
   - يضع الرابط في `document.getElementById('pdfFrame')` بينما في الـ HTML الـ id هو `pdfViewer`.
   - **النتيجة:** عرض PDF لا يعمل حتى لو تم إصلاح قائمة المحاضرات.

3. **`attachments.js`**
   - عند تحميل الصفحة يربط أحداثاً بعناصر: `add-attachment`, `start-auto-add`, `stop-auto-add`, `attachments-container`.
   - هذه العناصر **غير موجودة** في `Prof_Edit_dishbord.html`.
   - **النتيجة:** `document.getElementById('add-attachment')` يعيد `null` → استدعاء `.addEventListener` يسبب استثناء وتوقف تحميل السكربتات التالية.

4. **`update_lec.js`**
   - يعتمد على عناصر مثل: `editTitle`, `editDescription`, `editForm`, `editPdfLec`, `editLectureForm`, `currentAttachments`, `currentAttachmentsList`.
   - في الـ HTML الحالي: `editLectureTitle`, `editLectureDescription`, `editLectureForm`, `editLectureFile` (ولا يوجد `editForm` ولا قسم Attachments).
   - يستدعي أيضاً مجموعة **`Attachments`** التي **لا توجد في الهجرات** (لا توجد مجموعة بهذا الاسم في المشروع).
   - **النتيجة:** تعديل المحاضرة لا يعمل وقد يسبب أخطاء.

### 6.2 عدم توافق أسماء الحقول مع الـ API

5. **تسجيل دخول الطالب (`Student_LogIn.js`)**
   - يستخدم `filter: \`email="${email}"\`` و `student.email`, `student.password`, `student.name`, `student.stage`, `student.deparment`.
   - في مجموعة **Students** الحقول هي: `Std_Email`, `Std_Password`, `Std_Name` (ولا يوجد `email`, `password`, `name`, `stage`, `deparment` في الهجرات الحالية).
   - **النتيجة:** الدخول لا يعمل حتى مع بيانات صحيحة، وتوليد التوكن يعتمد حقول غير موجودة.

6. **تسجيل دخول الأستاذ (`professors_LogIn.js`)**
   - يستخدم `filter: \`email="${email}"\`` و `professor.email`, `professor.password`, `professor.name`, `professor.subject`.
   - في مجموعة **Professors** الحقول هي: `Prof_Email`, `Prof_Password` فقط (لا `email`, `password`, `name`, `subject` في الهجرات).
   - **النتيجة:** نفس المشكلة؛ الدخول والتوكن غير متوافقين مع المخطط.

7. **إضافة محاضرة (`add_lect.js`)**
   - يبني الـ FormData من `event.target` ويأخذ `title`, `description`, `pdf_lec` من الحقول.
   - في نموذج الإضافة لا توجد خاصية `name` للحقول: المدخلات لها فقط `id="newLectureTitle"`, `id="newLectureDescription"`, `id="newLectureFile"`.
   - **النتيجة:** `formData.get('title')` وغيرها تعيد `null`؛ لا يتم إرسال العنوان والوصف والملف بشكل صحيح.

8. **جلب المحاضرات (Filter)**
   - يستخدم `filter: \`prof_id = '${prof_id}'\``.
   - في الـ schema الحقل في Lectures هو `Prof_id` (بحرف كبير). PocketBase عادة يطبع أسماء الحقول كما في المخطط؛ إن كان الـ API يعيد الأسماء بحرف كبير فالمقارنة قد تفشل حسب إعدادات الخادم.

### 6.3 أمان

9. **كلمات المرور**
   - مخزنة ومعالجة **كنص صريح** في الطلب والاستجابة (مقارنة مباشرة مع `Std_Password` / `Prof_Password`).
   - **التوصية:** استخدام آلية مصادقة PocketBase المدمجة أو على الأقل تشفير كلمات المرور (hashing) في الخادم.

10. **التوكن**
    - توكن يدوي (Base64 JSON) بدون توقيع أو تشفير قوي، مخزن في Cookie.
    - **التوصية:** استخدام JWT موقع أو جلسات PocketBase الرسمية إن أمكن.

11. **البريد الجامعي**
    - في `pb_hooks/before_user_create.js` يوجد تحقق من أن البريد ينتهي بـ `@university.edu`.
    - هذا الـ hook يعمل على مجموعة المستخدمين المدمجة في PocketBase (`users`) وليس على مجموعات **Professors** أو **Students** الحالية، لذا تسجيل الأساتذة والطلاب الحالي لا يمر من هذا التحقق.

### 6.4 تناسق التصميم

12. **خلط نموذجين**
    - جزء من الكود (مثل `attachments.js`, `update_lec.js`) مصمم لنموذج "محاضرة + مرفقات متعددة" ومجموعة **Attachments**.
    - الواجهة الحالية ونموذج البيانات يعتمدان على **ملف PDF واحد** لكل محاضرة (`pdf_lec` في Lectures) ولا توجد مجموعة Attachments.
    - **النتيجة:** تعارض في التصميم وقطع كود ميتة أو معطلة.

---

## 7. توصيات الإصلاح (حسب الأولوية)

### أولوية عالية (إصلاحات ضرورية للتشغيل)

1. **توحيد الـ IDs في لوحة التحكم**
   - في `fetchLectures.js`: استبدال `lecturesList` بـ `lectureList` أو تغيير الـ HTML إلى `id="lecturesList"`.
   - في `viewPdf`: استخدام `pdfViewer` بدل `pdfFrame` أو العكس في الـ HTML.

2. **منع تعطل تحميل لوحة التحكم بسبب attachments.js**
   - إما إزالة تحميل `attachments.js` من `Prof_Edit_dishbord.html` إذا لم تُستخدم المرفقات.
   - أو جعل ربط الأحداث مشروطاً بوجود العناصر (مثلاً `if (document.getElementById('add-attachment')) { ... }`).

3. **ربط نموذج الإضافة بـ FormData**
   - إضافة `name="title"`, `name="description"`, `name="pdf_lec"` لحقول نموذج الإضافة، أو تغيير `add_lect.js` لقراءة القيم من الـ IDs (مثل `getElementById('newLectureTitle').value`) وبناء FormData يدوياً وربط الملف من `newLectureFile`.

4. **تسجيل الدخول (طلاب وأساتذة)**
   - استخدام أسماء الحقول الصحيحة في الـ filter والسجلات: `Std_Email`, `Std_Password`, `Std_Name` للطلاب و `Prof_Email`, `Prof_Password` للأساتذة.
   - تعديل توليد التوكن ليعتمد فقط على الحقول الموجودة (مثلاً id, اسم, بريد)، وإضافة حقول إضافية (مثل stage, department, subject) في الـ schema إذا لزم الأمر.

### أولوية متوسطة

5. **تعديل المحاضرة**
   - إما تبسيط `update_lec.js` ليعمل فقط مع الحقول الحالية (عنوان، وصف، pdf_lec) والعناصر الموجودة في الـ HTML (`editLectureTitle`, `editLectureDescription`, `editLectureForm`, `editLectureFile`).
   - أو إزالة الاعتماد على مجموعة Attachments والعناصر المرتبطة بها حتى يتم تنفيذ هجرة Attachments لاحقاً.

6. **Filter محاضرات الأستاذ**
   - التأكد من اسم الحقل في الـ filter (مثلاً `Prof_id` إذا كان الـ API يرده بهذا الشكل) وتجربة الاستعلام.

### أولوية منخفضة / تحسينات

7. **الأمان:** استبدال كلمات المرور النصية وآلية التوكن اليدوي بمصادقة وتوكنات آمنة.
8. **التحقق من البريد الجامعي:** إن رغبت في تطبيق نفس القيد على الأساتذة/الطلاب، نقله إلى hooks أو قواعد على مجموعات Professors/Students أو استخدام مجموعة users مع ربط الأدوار.

---

## 8. ملخص تقني

| البند           | الحالة |
|-----------------|--------|
| البنية العامة   | منظمة (PocketBase + HTML/JS) |
| نموذج البيانات  | واضح (5 مجموعات، علاقات محددة) |
| الواجهة         | عربية RTL، تصميم حديث (ألوان، خطوط) |
| تسجيل الدخول    | غير متوافق مع أسماء الحقول الحالية + كلمات مرور نصية |
| لوحة الأستاذ    | معطلة بسبب أخطاء IDs و attachements.js ونموذج إضافة بدون name |
| تعديل المحاضرة  | غير متوافق مع الـ HTML الحالي وغياب مجموعة Attachments |
| الأمان          | يحتاج تحسين (كلمات مرور، توكنات) |

---

تم إعداد هذا التحليل بناءً على فحص الملفات والهجرات والسكربتات في المشروع. يمكن استخدامه كقائمة مهام للإصلاح والتحسين.
