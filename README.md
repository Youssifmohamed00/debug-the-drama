# Debug the Drama

**فرق أفضل. عقول أكثر صحة.**

موقع صفحة واحدة لمبادرة **Debug the Drama** لرفاهية طلاب الهندسة، مبني باستخدام HTML5 وCSS3 وJavaScript دون أطر عمل أو خادم خلفي.

## بنية المشروع

```text
wellbeingproject/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    ├── images/
    │   ├── hero-teamwork.jpg
    │   └── conflict-dialogue.jpg
    └── documents/
        └── .gitkeep
```

## التشغيل محليًا

افتح الملف `index.html` مباشرة في المتصفح، أو شغّل خادمًا محليًا مثل Live Server في VS Code، أو نفّذ الأمر `python -m http.server 8000` داخل مجلد المشروع ثم افتح `http://localhost:8000`.

## إضافة نموذج جوجل

1. افتح نموذج جوجل ثم اختر **إرسال** ثم أيقونة التضمين (`< >`).
2. انسخ رابط `src` الذي يبدأ بـ `https://docs.google.com/forms/d/e/`.
3. الصق الرابط داخل `SITE_CONFIG.googleFormEmbedUrl` في أعلى الملف `js/script.js`.
4. تأكد من إعدادات الخصوصية داخل النموذج (جمع البريد الإلكتروني واشتراط تسجيل الدخول) قبل تحديث نص الخصوصية في قسم الاستبيان.

## إضافة ملف الدليل (PDF)

1. ضع ملف الدليل داخل المجلد `assets/documents/` (مثلًا `assets/documents/debug-the-drama-guide.pdf`).
2. حدّث قيمة `SITE_CONFIG.pdfGuidePath` في الملف `js/script.js` بنفس المسار.

## النشر عبر GitHub Pages

1. ارفع ملفات المشروع إلى مستودع عام على GitHub ضمن الفرع `main`.
2. من إعدادات المستودع افتح **Settings** ثم **Pages**.
3. اختر **Deploy from a branch** وحدد الفرع `main` والمجلد `/ (root)` ثم اضغط **Save**.
