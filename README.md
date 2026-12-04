# Zenon - روابط نضيفة بدون .html

## الخريطة - ملفات مسطحة جنب بعض (مش فولدرات)
- index.html -> https://zenon90.github.io/  (الرئيسية - هيتبعت في الآخر)
- updates.html -> https://zenon90.github.io/updates
- works.html -> https://zenon90.github.io/works
- collab.html -> https://zenon90.github.io/collab
- services.html -> https://zenon90.github.io/services
- delivered.html -> https://zenon90.github.io/delivered
- profile.html -> https://zenon90.github.io/profile
- dashboard.html -> https://zenon90.github.io/dashboard
- auth.html -> https://zenon90.github.io/auth
- api-keys.html -> https://zenon90.github.io/api-keys
- css/style.css
- js/app.js
- js/config.js
- manifest.json
- sw.js
- hero.jpg - صورة الترحيب (مدورة وعائمة)
- fav.jpg - صورة شريط المتصفح + أيقونة التطبيق
- audio.mp3 - ملف الأغنية
- .github/workflows/build-apk.yml - بيبني APK تلقائي

## ليه مش فولدرات؟
لان الفولدرات + روابط تبدأ بـ / كانت بتخلي كل الصفحات تفتح index الرئيسي.
الحل: ملفات مسطحة + روابط نسبية من غير .html ومن غير / في الاول.
GitHub Pages بيخدم ملف updates.html لما تطلب /updates تلقائيا.

## مفيش about و policy داخليين
الفوتر بيودي على طول لـ:
- عن المطور: https://zenon90.github.io/profile/
- سياسة الخدمة: https://zenon90.github.io/hubing/

## الصور اللي انت هتحطها بنفسك
حطهم بنفس الاسم في الجذر جنب index.html:
- hero.jpg - هتظهر مدورة وعائمة فوق القائمة
- fav.jpg - هتظهر في تاب المتصفح وفي أيقونة التطبيق
- audio.mp3 - الأغنية

## روابط التواصل (جوه كل الملفات)
- واتساب: https://wa.me/201117092028
- تليجرام: https://t.me/201117092028
- جيميل: zenon.90x@gmail.com
- فيسبوك: https://www.facebook.com/share/1Lvm3GtkkZ/
- انستجرام: https://www.instagram.com/zenon_v90?hvrq=NGg5OG9hYXIwNWJ3

## تشغيل محلي
متفتحش بدبل كليك - استخدم سيرفر محلي:
python -m http.server 8000
وبعدها افتح http://localhost:8000/
