# Zenon

موقع شخصي + تطبيق أندرويد للمطور **Zenon**. كل شيء بستايل البطاقات، بدرجات البنفسجي
والنيون البنفسجي، بخط عادي وبأيقونات تطبيقات (بدون إيموجي في الواجهة).

## المحتوى

| المسار | الصفحة |
| --- | --- |
| `/` | القائمة الرئيسية — 6 بطاقات + بطاقة لوحة التحكم للمطور |
| `/updates` | قناة التحديثات (نشر للمطور والمشرفين، مرفقات، أزرار، تفاعلات، تعليقات) |
| `/works` | أعمال المطور (5 أقسام) |
| `/collab` | أعمال التعاون (حتى 10 متعاونين) |
| `/services` | الخدمات + طلب خدمة |
| `/delivered` | خدمات تم تقديمها (3 تصنيفات) |
| `/contact` | تواصل مع المطور مباشرة |
| `/auth` | تسجيل الدخول وإنشاء الحساب |
| `/profile` | ملفك الشخصي |
| `/u/<username>` | الملف الشخصي العام لأي مستخدم |
| `/admin` | لوحة التحكم (المطور فقط) |
| `/api` | منصة zenon90 API (لحاملي شارة المبرمج فقط) |
| `/sso?key=...&redirect=...` | تسجيل الدخول بحساب Zenon في المواقع والتطبيقات الأخرى |

كل الروابط نظيفة بدون `.html`، و`server.js` هو الذي يربط `/updates` بمجلد
`updates/index.html` و`/u/<username>` بمجلد `u/index.html`.

## الملفات التي تضيفها بنفسك

- `hero.jpg` — صورة الترحيب (تظهر مستديرة وشبه عائمة في الصفحة الرئيسية).
- `fav.jpg` — أيقونة شريط المتصفح.
- `audio.mp3` — الأغنية التي تعمل طالما الموقع مفتوح (زر التشغيل/الإيقاف في الأسفل).

إن لم توجد هذه الملفات يعمل الموقع طبيعيًا ويستخدم بدائل تلقائية.

## متغيرات البيئة

أضفها من **Settings → Environment variables** (أو في `.env` محليًا، وهو غير مرفوع للمستودع):

```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_DATABASE_URL=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
FIREBASE_MEASUREMENT_ID=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
ZENON_APK_URL=
```

`server.js` يعرض هذه المفاتيح للمتصفح عبر `/env.js` فقط، ولا يعرض أي شيء آخر.

## Firebase

1. أنشئ مشروع Firebase (أو استخدم `zenon90-ebeb1`).
2. فعّل **Authentication → Email/Password** و**Google** و**Apple**.
3. أنشئ **Firestore** و**Storage**.
4. ارفع القواعد:

```bash
npm i -g firebase-tools
firebase login
firebase deploy --only firestore:rules,storage:rules
```

5. أضف نطاق الموقع في **Authentication → Settings → Authorized domains**.

الحساب المعروف للمطور هو `zenon.90x@gmail.com` (القواعد تعتمد على بريد الحساب،
وكلمة المرور تُدار من Firebase وليست مخزنة في الكود).

## تطبيق الأندرويد (APK)

- مشروع الأندرويد في مجلد `android/` وهو غلاف WebView كامل الشاشة يعرض الموقع نفسه.
- رابط الموقع في `android/app/src/main/res/values/strings.xml`.
- `.github/workflows/android-apk.yml` يبني الـ APK على GitHub وينشره كـ Release
  باسم `zenon.apk`، وزر **تحميل التطبيق** في القائمة الجانبية يشير إلى:

```
https://github.com/zenon90/web/releases/latest/download/zenon.apk
```

(يمكن تغييره عبر `ZENON_APK_URL`.)

## المساعدة الذكية

- أيقونة الفتاة فوق زر الأغنية تفتح المحادثة.
- تعمل بمفتاح Gemini (`GEMINI_API_KEY`)، وتقرأ كل ما تعرفه عنها من
  **لوحة التحكم → المساعدة الذكية** (يمكنك تعديل المعرفة والموديل).
- تدعم الكتابة الصوتية والرد الصوتي بصوت طبيعي.

## zenon90 API و SSO

- تظهر صفحة `/api` فقط لمن حصل على شارة المبرمج (يطلبها من ملفه الشخصي،
  ويوافق عليها المطور من لوحة التحكم).
- المفتاح يبدأ بـ `z90_` ويُستخدم لتسجيل الدخول بحساب Zenon في موقعك أو تطبيقك.
- بعد موافقة المستخدم يعود إليه المتصفح بـ `zenon_token`، وهو
  `base64url(payload).hmac_sha256(payload, key)`، فيتحقق منه موقعك بنفس المفتاح.
- في صفحة `/api` يوجد كود جاهز بأهم 9 لغات: JavaScript، Python، PHP، Java، C#،
  C++، Go، Ruby، Swift.

## التشغيل محليًا

```bash
npm start          # http://localhost:3000
```

## النشر

```bash
docker build -t zenon .
docker run -p 3000:3000 zenon
```
