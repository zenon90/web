/**
 * Zenon — translations (Arabic default, English secondary) and RTL/LTR helpers.
 */
const DICT = {
  ar: {
    'brand.tagline': 'مطور برامج',
    'nav.home': 'القائمة الرئيسية',
    'nav.updates': 'قناة التحديثات',
    'nav.works': 'أعمال المطور',
    'nav.collab': 'أعمال التعاون',
    'nav.services': 'الخدمات',
    'nav.delivered': 'خدمات تم تقديمها',
    'nav.contact': 'تواصل مع المطور',
    'nav.admin': 'لوحة التحكم',
    'nav.api': 'منصة API',
    'nav.profile': 'الملف الشخصي',
    'nav.account': 'الحساب',
    'nav.login': 'تسجيل الدخول',
    'nav.logout': 'تسجيل الخروج',
    'nav.download': 'تحميل التطبيق',
    'nav.language': 'اللغة',
    'nav.arabic': 'العربية',
    'nav.english': 'English',
    'nav.menu': 'القائمة',
    'nav.close': 'إغلاق',
    'nav.guest': 'زائر',
    'nav.signedout': 'لم تسجل الدخول',

    'common.loading': 'جاري التحميل…',
    'common.empty': 'لا يوجد شيء هنا بعد.',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.confirm': 'تأكيد',
    'common.add': 'إضافة',
    'common.send': 'إرسال',
    'common.name': 'الاسم',
    'common.description': 'الوصف',
    'common.image': 'الصورة',
    'common.link': 'الرابط',
    'common.apk': 'ملف APK',
    'common.title': 'العنوان',
    'common.optional': 'اختياري',
    'common.required': 'مطلوب',
    'common.search': 'بحث',
    'common.back': 'رجوع',
    'common.view': 'عرض',
    'common.all': 'الكل',
    'common.copy': 'نسخ',
    'common.copied': 'تم النسخ',
    'common.error': 'حدث خطأ',
    'common.success': 'تم بنجاح',
    'common.none': 'لا يوجد',
    'common.actions': 'التحكم',
    'common.status': 'الحالة',
    'common.username': 'اسم المستخدم',
    'common.email': 'البريد الإلكتروني',
    'common.password': 'كلمة المرور',
    'common.bio': 'الوصف',
    'common.upload': 'رفع',
    'common.file': 'ملف',
    'common.choose': 'اختيار',
    'common.retry': 'إعادة المحاولة',
    'common.you': 'أنت',
    'common.new': 'جديد',
    'common.close': 'إغلاق',
    'common.min': 'دقيقة',
    'common.max': 'الحد الأقصى',
    'common.chars': 'حرف',

    'role.developer': 'المطور',
    'role.moderator': 'مشرف',
    'role.programmer': 'مبرمج',
    'role.user': 'مستخدم',
    'role.banned': 'محظور',

    'home.title': 'مرحباً بك في Zenon',
    'home.subtitle': 'مساحة واحدة لإدارة عملي: تحديثات المشاريع، أعمالي وأعمال التعاون، الخدمات، وطلبات العملاء.',
    'home.badge': 'متاح لمشاريع جديدة',
    'home.cards.updates.title': 'قناة التحديثات',
    'home.cards.updates.text': 'آخر الأخبار والتحديثات والإصدارات الجديدة.',
    'home.cards.works.title': 'أعمال المطور',
    'home.cards.works.text': 'مواقع، تطبيقات، وبوتات واتساب وتليجرام وديسكورد.',
    'home.cards.collab.title': 'أعمال التعاون',
    'home.cards.collab.text': 'مشاريع أنجزتها مع مطورين آخرين.',
    'home.cards.services.title': 'الخدمات',
    'home.cards.services.text': 'اطلب خدمتك وابدأ مشروعك الآن.',
    'home.cards.delivered.title': 'خدمات تم تقديمها',
    'home.cards.delivered.text': 'أعمال سلمتها لعملائي بنجاح.',
    'home.cards.contact.title': 'تواصل مع المطور',
    'home.cards.contact.text': 'قنوات التواصل المباشرة للاستفسار والطلب.',
    'home.cards.admin.title': 'لوحة التحكم',
    'home.cards.admin.text': 'إدارة الحسابات، الإشراف، وإعدادات المساعدة الذكية.',
    'home.cards.api.title': 'منصة API',
    'home.cards.api.text': 'مفاتيح Zenon API وتسجيل الدخول الموحد.',
    'home.sections': 'الأقسام',

    'updates.title': 'قناة التحديثات',
    'updates.subtitle': 'كل جديد عن المشاريع والتحديثات والإصدارات.',
    'updates.placeholder': 'اكتب تحديثاً جديداً…',
    'updates.post': 'نشر',
    'updates.attach': 'إرفاق',
    'updates.attach.media': 'وسائط (صورة أو فيديو)',
    'updates.attach.buttons': 'أزرار روابط',
    'updates.attach.apk': 'ملف APK',
    'updates.media.hint': 'صورة أو فيديو حتى 5 دقائق',
    'updates.buttons.title': 'أزرار المنشور',
    'updates.buttons.hint': 'يمكن إضافة حتى 3 أزرار.',
    'updates.buttons.label': 'اسم الزر',
    'updates.buttons.url': 'الرابط',
    'updates.buttons.add': 'إضافة زر',
    'updates.react': 'تفاعل',
    'updates.react.once': 'يمكنك التفاعل مرة واحدة فقط، اختر إيموجي.',
    'updates.reactions': 'التفاعلات',
    'updates.comments': 'التعليقات',
    'updates.comment.placeholder': 'اكتب تعليقاً…',
    'updates.loginToInteract': 'سجل الدخول للتفاعل والتعليق.',
    'updates.onlyStaff': 'النشر متاح للمطور والمشرفين فقط.',
    'updates.deletePost': 'حذف المنشور',
    'updates.deleteConfirm': 'سيتم حذف المنشور وتفاعلاته وتعليقاته. هل تريد المتابعة؟',
    'updates.noPosts': 'لا توجد منشورات بعد.',
    'updates.videoTooLong': 'مدة الفيديو تتجاوز 5 دقائق.',
    'updates.emojiPick': 'اختر إيموجي',
    'updates.customEmoji': 'أو اكتب أي إيموجي من لوحة المفاتيح',
    'updates.remove': 'إزالة',
    'updates.reactedBy': 'تفاعل',

    'works.title': 'أعمال المطور',
    'works.subtitle': 'مشاريع قمت ببنائها من الصفر.',
    'works.sites': 'مواقع إلكترونية',
    'works.apps': 'تطبيقات',
    'works.whatsapp': 'بوتات واتساب',
    'works.telegram': 'بوتات تليجرام',
    'works.discord': 'بوتات ديسكورد',
    'works.add': 'إضافة مشروع',
    'works.add.title': 'إضافة مشروع جديد',
    'works.downloadApk': 'تحميل APK',
    'works.open': 'زيارة المشروع',

    'collab.title': 'أعمال التعاون',
    'collab.subtitle': 'مشاريع مشتركة مع مطورين آخرين.',
    'collab.add': 'إضافة عمل تعاون',
    'collab.add.title': 'إضافة عمل تعاون',
    'collab.collaborators': 'المتعاونون',
    'collab.collaborators.add': 'إضافة متعاون',
    'collab.collaborators.hint': 'حتى 10 متعاونين، كل متعاون زر باسمه ورابطه.',
    'collab.collaborator.name': 'اسم المتعاون',
    'collab.collaborator.url': 'رابط المتعاون',

    'services.title': 'الخدمات',
    'services.subtitle': 'اختر الخدمة التي تحتاجها وأرسل طلبك مباشرة.',
    'services.apps': 'تطبيقات هاتف',
    'services.apps.text': 'تطبيقات أندرويد بأداء عالٍ وتصميم احترافي.',
    'services.sites': 'مواقع إلكترونية',
    'services.sites.text': 'مواقع سريعة ومتجاوبة مع لوحة تحكم كاملة.',
    'services.bots': 'بوتات واتساب وتليجرام وديسكورد',
    'services.bots.text': 'أتمتة كاملة لبوتات المحادثة والمتاجر.',
    'services.order': 'اطلب الآن',
    'services.form.title': 'طلب خدمة',
    'services.form.service': 'الخدمة',
    'services.form.name': 'اسمك',
    'services.form.desc': 'اشرح طلبك بالتفصيل',
    'services.form.descHint': 'كلما زاد التفصيل كان العرض أدق.',
    'services.form.send': 'إرسال الطلب',
    'services.form.sent': 'تم إرسال طلبك إلى المطور.',
    'services.form.loginFirst': 'سجل الدخول لإرسال الطلب.',
    'services.form.needFields': 'الاسم والوصف مطلوبان.',
    'services.form.alsoWhatsapp': 'إرسال نسخة على واتساب',
    'services.feature.fast': 'تسليم في الوقت المحدد',
    'services.feature.support': 'دعم بعد التسليم',
    'services.feature.custom': 'تصميم مخصص بالكامل',

    'delivered.title': 'خدمات تم تقديمها',
    'delivered.subtitle': 'نماذج من الأعمال التي سلمتها لعملائي.',
    'delivered.apps': 'تطبيقات',
    'delivered.sites': 'مواقع إلكترونية',
    'delivered.bots': 'بوتات',
    'delivered.add': 'إضافة خدمة تم تقديمها',
    'delivered.add.title': 'إضافة خدمة تم تقديمها',
    'delivered.client': 'صاحب الطلب',
    'delivered.client.name': 'اسم صاحب الطلب',
    'delivered.client.url': 'رابط صاحب الطلب',

    'contact.title': 'تواصل مع المطور',
    'contact.subtitle': 'اختر القناة الأنسب لك، سأرد في أقرب وقت.',
    'contact.whatsapp': 'واتساب',
    'contact.telegram': 'تليجرام',
    'contact.email': 'البريد الإلكتروني',
    'contact.facebook': 'فيسبوك',
    'contact.instagram': 'إنستجرام',
    'contact.note': 'يفضل كتابة تفاصيل المشروع والميزانية المتوقعة في أول رسالة.',

    'auth.title': 'الحساب',
    'auth.login': 'تسجيل الدخول',
    'auth.signup': 'إنشاء حساب',
    'auth.login.tab': 'دخول',
    'auth.signup.tab': 'حساب جديد',
    'auth.username': 'اسم المستخدم',
    'auth.password': 'كلمة المرور',
    'auth.email': 'البريد الإلكتروني',
    'auth.forgot': 'نسيت كلمة المرور؟',
    'auth.continue.google': 'المتابعة بجوجل',
    'auth.continue.apple': 'المتابعة بآبل',
    'auth.continue.email': 'المتابعة بالبريد الإلكتروني',
    'auth.sendCode': 'إرسال رمز التحقق',
    'auth.codeSent': 'أرسلنا رسالة تحقق إلى بريدك. افتح الرابط ثم اضغط تأكيد.',
    'auth.code': 'رمز التحقق',
    'auth.verify': 'تأكيد التحقق',
    'auth.verified': 'تم التحقق من البريد.',
    'auth.verifyPending': 'لم يتم التحقق بعد. افتح رابط التحقق في بريدك.',
    'auth.create': 'إنشاء الحساب',
    'auth.haveAccount': 'لدي حساب بالفعل',
    'auth.noAccount': 'ليس لدي حساب',
    'auth.chooseAccount': 'اختر حساباً للمتابعة',
    'auth.completeProfile': 'أكمل بيانات حسابك',
    'auth.step.email': 'البريد',
    'auth.step.verify': 'التحقق',
    'auth.step.account': 'اسم المستخدم وكلمة المرور',
    'auth.error.invalid': 'بيانات الدخول غير صحيحة.',
    'auth.error.usernametaken': 'اسم المستخدم محجوز، اختر غيره.',
    'auth.error.weak': 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.',
    'auth.error.banned': 'هذا الحساب محظور. تواصل مع المطور.',
    'auth.error.popup': 'تم إغلاق نافذة تسجيل الدخول أو حجبها.',
    'auth.error.unauthorized': 'هذا النطاق غير مضاف إلى نطاقات Firebase المسموحة.',
    'auth.error.apple': 'تسجيل الدخول بآبل غير مفعّل حالياً.',
    'auth.error.email': 'البريد الإلكتروني غير صالح.',
    'auth.reset.sent': 'أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك.',
    'auth.reset.oauth': 'اختر الحساب الذي سجلت به لإعادة تعيين كلمة المرور.',
    'auth.reset.newPassword': 'كلمة المرور الجديدة',
    'auth.reset.done': 'تم تعيين كلمة المرور.',
    'auth.logout.done': 'تم تسجيل الخروج.',
    'auth.required': 'يجب تسجيل الدخول للمتابعة.',
    'auth.signedAs': 'مسجل باسم',

    'profile.title': 'الملف الشخصي',
    'profile.edit': 'تعديل الملف الشخصي',
    'profile.save': 'حفظ التغييرات',
    'profile.saved': 'تم حفظ الملف الشخصي.',
    'profile.avatar.hint': 'اضغط على الصورة لاختيار صورة جديدة.',
    'profile.name.hint': 'حتى 35 حرفاً، بدون إيموجي.',
    'profile.username.hint': 'حتى 15 حرفاً، أحرف إنجليزية وشرطة سفلية فقط.',
    'profile.bio.hint': 'حتى 75 حرفاً.',
    'profile.nameEmoji': 'لا يسمح باستخدام الإيموجي في الاسم.',
    'profile.usernameInvalid': 'اسم المستخدم يجب أن يكون أحرف إنجليزية أو أرقام أو _ فقط.',
    'profile.bioTooLong': 'الوصف أطول من 75 حرفاً.',
    'profile.nameTooLong': 'الاسم أطول من 35 حرفاً.',
    'profile.notFound': 'لم يتم العثور على هذا المستخدم.',
    'profile.tag': 'الوسم في القناة',
    'profile.tag.hint': 'الوسم يظهر بجانب اسمك في منشورات القناة.',
    'profile.devOnly': 'هذه الخيارات تظهر للمطور فقط.',
    'profile.badge.request': 'طلب الحصول على شارة مبرمج',
    'profile.badge.pending': 'طلب شارة المبرمج قيد المراجعة.',
    'profile.badge.approved': 'لديك شارة مبرمج.',
    'profile.badge.rejected': 'تم رفض طلب شارة المبرمج.',
    'profile.badge.sent': 'تم إرسال طلبك إلى المطور.',
    'profile.ban': 'حظر المستخدم',
    'profile.unban': 'إلغاء الحظر',
    'profile.promote': 'ترقية إلى مشرف',
    'profile.demote': 'عزل من الإشراف',
    'profile.deleteAccount': 'حذف الحساب',
    'profile.message': 'مراسلة',
    'profile.banned': 'تم حظر المستخدم.',
    'profile.unbanned': 'تم إلغاء الحظر.',
    'profile.promoted': 'تمت الترقية إلى مشرف.',
    'profile.demoted': 'تم عزل المستخدم من الإشراف.',
    'profile.deleted': 'تم حذف الحساب.',
    'profile.deleteConfirm': 'سيتم حذف بيانات الحساب نهائياً. هل تريد المتابعة؟',
    'profile.approveBadge': 'قبول شارة المبرمج',
    'profile.rejectBadge': 'رفض الطلب',
    'profile.requests': 'طلبات شارة المبرمج',
    'profile.noRequests': 'لا توجد طلبات جديدة.',

    'admin.title': 'لوحة التحكم',
    'admin.subtitle': 'إدارة حسابات المستخدمين وطلبات المبرمجين وإعدادات المساعدة الذكية.',
    'admin.users': 'المستخدمون',
    'admin.username': 'اسم المستخدم',
    'admin.control': 'التحكم في الحساب',
    'admin.control.open': 'فتح الملف',
    'admin.search': 'ابحث باسم المستخدم…',
    'admin.count': 'عدد الحسابات',
    'admin.assistant': 'المساعدة الذكية',
    'admin.assistant.knowledge': 'ما تعرفه المساعدة عنك',
    'admin.assistant.hint': 'اكتب كل ما تريد أن تعرفه المساعدة عنك وعن خدماتك وأسعارك وأسلوب الرد.',
    'admin.assistant.save': 'حفظ الإعدادات',
    'admin.assistant.saved': 'تم حفظ إعدادات المساعدة.',
    'admin.assistant.geminiKey': 'مفتاح Gemini',
    'admin.assistant.keyHint': 'اتركه كما هو لاستخدام المفتاح الافتراضي.',
    'admin.requests': 'طلبات الخدمات',
    'admin.requests.empty': 'لا توجد طلبات جديدة.',
    'admin.badges': 'طلبات شارة المبرمج',
    'admin.devOnly': 'هذه الصفحة للمطور فقط.',
    'admin.ban': 'حظر',
    'admin.noUsers': 'لا يوجد مستخدمون.',

    'api.title': 'منصة API',
    'api.subtitle': 'مفاتيح Zenon API لتسجيل الدخول الموحد بحساب Zenon في مواقعك وتطبيقاتك.',
    'api.locked': 'منصة API متاحة لحسابات المبرمجين فقط.',
    'api.requestBadge': 'اطلب شارة مبرمج من ملفك الشخصي للوصول.',
    'api.keys': 'مفاتيحك',
    'api.create': 'إنشاء مفتاح جديد',
    'api.keyName': 'اسم المفتاح',
    'api.created': 'تم إنشاء المفتاح. احفظه الآن، لن يظهر مرة أخرى.',
    'api.revoke': 'إلغاء',
    'api.revoked': 'تم إلغاء المفتاح.',
    'api.noKeys': 'لا توجد مفاتيح بعد.',
    'api.docs': 'طريقة الاستخدام',
    'api.docs.text': 'أضف الزر إلى موقعك، وعند الضغط يفتح صفحة Zenon لاختيار الحساب ثم يعود إلى رابطك ومع رمز التحقق.',
    'api.sample': 'نموذج الكود',
    'api.loginButton': 'زر تسجيل الدخول',
    'api.test': 'تجربة الزر',
    'api.flow': 'المسار',
    'api.keyNeeded': 'أنشئ مفتاحاً أولاً لعرض النماذج.',

    'sso.title': 'تسجيل الدخول بـ Zenon',
    'sso.continue': 'المتابعة',
    'sso.choose': 'اختر الحساب الذي تريد المتابعة به',
    'sso.noAccount': 'ليس لديك حساب؟ أنشئ حساباً جديداً.',
    'sso.invalidKey': 'مفتاح API غير صالح.',
    'sso.denied': 'تم إلغاء العملية.',
    'sso.back': 'العودة إلى الموقع',

    'footer.rights': 'جميع الحقوق محفوظة zenon 90 ®',
    'footer.about': 'عن المطور',
    'footer.policy': 'سياسة الخدمة',

    'assistant.name': 'نينا',
    'assistant.title': 'المساعدة الذكية',
    'assistant.subtitle': 'مساعدة Zenon',
    'assistant.hello': 'مرحباً، أنا نينا مساعدة Zenon. كيف أقدر أساعدك اليوم؟',
    'assistant.placeholder': 'اكتب رسالتك…',
    'assistant.voice': 'محادثة صوتية',
    'assistant.voiceOn': 'المحادثة الصوتية مفعّلة',
    'assistant.listening': 'أستمع إليك…',
    'assistant.thinking': 'لحظة…',
    'assistant.error': 'تعذر الاتصال بالمساعد الآن. حاول مرة أخرى.',
    'assistant.offline': 'المساعد غير مهيأ حالياً.',
    'assistant.unsupported': 'متصفحك لا يدعم التعرف على الصوت.',
    'assistant.micDenied': 'لم يتم السماح باستخدام الميكروفون.',
    'assistant.tip': 'اسألني عن الخدمات أو الأسعار أو أعمال المطور.',

    'music.play': 'تشغيل الموسيقى',
    'music.pause': 'إيقاف الموسيقى',

    'app.download.title': 'تحميل تطبيق Zenon',
    'app.download.hint': 'نسخة الأندرويد (APK) يبنيها GitHub تلقائياً من نفس الكود.',
    'app.download.button': 'تحميل APK',
    'app.download.soon': 'النسخة قيد البناء على GitHub Actions. ستظهر هنا بعد اكتمال أول إصدار.',
    'app.only.site': 'زر التحميل متاح في الموقع فقط.'
  },

  en: {
    'brand.tagline': 'Software Developer',
    'nav.home': 'Home',
    'nav.updates': 'Updates channel',
    'nav.works': 'Developer works',
    'nav.collab': 'Collaborations',
    'nav.services': 'Services',
    'nav.delivered': 'Delivered services',
    'nav.contact': 'Contact the developer',
    'nav.admin': 'Control panel',
    'nav.api': 'API platform',
    'nav.profile': 'Profile',
    'nav.account': 'Account',
    'nav.login': 'Sign in',
    'nav.logout': 'Sign out',
    'nav.download': 'Download the app',
    'nav.language': 'Language',
    'nav.arabic': 'العربية',
    'nav.english': 'English',
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'nav.guest': 'Guest',
    'nav.signedout': 'Not signed in',

    'common.loading': 'Loading…',
    'common.empty': 'Nothing here yet.',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.confirm': 'Confirm',
    'common.add': 'Add',
    'common.send': 'Send',
    'common.name': 'Name',
    'common.description': 'Description',
    'common.image': 'Image',
    'common.link': 'Link',
    'common.apk': 'APK file',
    'common.title': 'Title',
    'common.optional': 'optional',
    'common.required': 'required',
    'common.search': 'Search',
    'common.back': 'Back',
    'common.view': 'View',
    'common.all': 'All',
    'common.copy': 'Copy',
    'common.copied': 'Copied',
    'common.error': 'Something went wrong',
    'common.success': 'Done',
    'common.none': 'None',
    'common.actions': 'Actions',
    'common.status': 'Status',
    'common.username': 'Username',
    'common.email': 'Email',
    'common.password': 'Password',
    'common.bio': 'Bio',
    'common.upload': 'Upload',
    'common.file': 'File',
    'common.choose': 'Choose',
    'common.retry': 'Retry',
    'common.you': 'You',
    'common.new': 'New',
    'common.close': 'Close',
    'common.min': 'min',
    'common.max': 'max',
    'common.chars': 'chars',

    'role.developer': 'Developer',
    'role.moderator': 'Moderator',
    'role.programmer': 'Programmer',
    'role.user': 'Member',
    'role.banned': 'Banned',

    'home.title': 'Welcome to Zenon',
    'home.subtitle': 'One place to run my work: project updates, my works and collaborations, services and client requests.',
    'home.badge': 'Available for new projects',
    'home.cards.updates.title': 'Updates channel',
    'home.cards.updates.text': 'Latest news, releases and announcements.',
    'home.cards.works.title': 'Developer works',
    'home.cards.works.text': 'Websites, apps and WhatsApp, Telegram and Discord bots.',
    'home.cards.collab.title': 'Collaborations',
    'home.cards.collab.text': 'Projects built together with other developers.',
    'home.cards.services.title': 'Services',
    'home.cards.services.text': 'Request a service and start your project.',
    'home.cards.delivered.title': 'Delivered services',
    'home.cards.delivered.text': 'Work already delivered to my clients.',
    'home.cards.contact.title': 'Contact the developer',
    'home.cards.contact.text': 'Direct channels for questions and orders.',
    'home.cards.admin.title': 'Control panel',
    'home.cards.admin.text': 'Manage accounts, moderation and the assistant settings.',
    'home.cards.api.title': 'API platform',
    'home.cards.api.text': 'Zenon API keys and single sign-on.',
    'home.sections': 'Sections',

    'updates.title': 'Updates channel',
    'updates.subtitle': 'Everything new about projects, updates and releases.',
    'updates.placeholder': 'Write a new update…',
    'updates.post': 'Publish',
    'updates.attach': 'Attach',
    'updates.attach.media': 'Media (image or video)',
    'updates.attach.buttons': 'Link buttons',
    'updates.attach.apk': 'APK file',
    'updates.media.hint': 'Image or video up to 5 minutes',
    'updates.buttons.title': 'Post buttons',
    'updates.buttons.hint': 'Up to 3 buttons.',
    'updates.buttons.label': 'Button label',
    'updates.buttons.url': 'URL',
    'updates.buttons.add': 'Add button',
    'updates.react': 'React',
    'updates.react.once': 'You can react once only, pick an emoji.',
    'updates.reactions': 'Reactions',
    'updates.comments': 'Comments',
    'updates.comment.placeholder': 'Write a comment…',
    'updates.loginToInteract': 'Sign in to react and comment.',
    'updates.onlyStaff': 'Only the developer and moderators can publish.',
    'updates.deletePost': 'Delete post',
    'updates.deleteConfirm': 'The post with its reactions and comments will be deleted. Continue?',
    'updates.noPosts': 'No posts yet.',
    'updates.videoTooLong': 'The video is longer than 5 minutes.',
    'updates.emojiPick': 'Pick an emoji',
    'updates.customEmoji': 'Or type any emoji from your keyboard',
    'updates.remove': 'Remove',
    'updates.reactedBy': 'reacted',

    'works.title': 'Developer works',
    'works.subtitle': 'Projects built from scratch.',
    'works.sites': 'Websites',
    'works.apps': 'Apps',
    'works.whatsapp': 'WhatsApp bots',
    'works.telegram': 'Telegram bots',
    'works.discord': 'Discord bots',
    'works.add': 'Add project',
    'works.add.title': 'Add a new project',
    'works.downloadApk': 'Download APK',
    'works.open': 'Visit project',

    'collab.title': 'Collaborations',
    'collab.subtitle': 'Projects built with other developers.',
    'collab.add': 'Add collaboration',
    'collab.add.title': 'Add a collaboration',
    'collab.collaborators': 'Collaborators',
    'collab.collaborators.add': 'Add collaborator',
    'collab.collaborators.hint': 'Up to 10 collaborators, each one a button with a link.',
    'collab.collaborator.name': 'Collaborator name',
    'collab.collaborator.url': 'Collaborator link',

    'services.title': 'Services',
    'services.subtitle': 'Pick what you need and send your request directly.',
    'services.apps': 'Mobile apps',
    'services.apps.text': 'High performance Android apps with a professional design.',
    'services.sites': 'Websites',
    'services.sites.text': 'Fast responsive websites with a full dashboard.',
    'services.bots': 'WhatsApp, Telegram and Discord bots',
    'services.bots.text': 'Full automation for chat bots and stores.',
    'services.order': 'Order now',
    'services.form.title': 'Service request',
    'services.form.service': 'Service',
    'services.form.name': 'Your name',
    'services.form.desc': 'Describe your request in detail',
    'services.form.descHint': 'The more detail, the more accurate the offer.',
    'services.form.send': 'Send request',
    'services.form.sent': 'Your request was sent to the developer.',
    'services.form.loginFirst': 'Sign in to send a request.',
    'services.form.needFields': 'Name and description are required.',
    'services.form.alsoWhatsapp': 'Send a copy on WhatsApp',
    'services.feature.fast': 'On-time delivery',
    'services.feature.support': 'After-delivery support',
    'services.feature.custom': 'Fully custom design',

    'delivered.title': 'Delivered services',
    'delivered.subtitle': 'Examples of work delivered to my clients.',
    'delivered.apps': 'Apps',
    'delivered.sites': 'Websites',
    'delivered.bots': 'Bots',
    'delivered.add': 'Add delivered service',
    'delivered.add.title': 'Add a delivered service',
    'delivered.client': 'Client',
    'delivered.client.name': 'Client name',
    'delivered.client.url': 'Client link',

    'contact.title': 'Contact the developer',
    'contact.subtitle': 'Pick the channel that suits you, I answer as soon as possible.',
    'contact.whatsapp': 'WhatsApp',
    'contact.telegram': 'Telegram',
    'contact.email': 'Email',
    'contact.facebook': 'Facebook',
    'contact.instagram': 'Instagram',
    'contact.note': 'Please include project details and an expected budget in your first message.',

    'auth.title': 'Account',
    'auth.login': 'Sign in',
    'auth.signup': 'Create account',
    'auth.login.tab': 'Sign in',
    'auth.signup.tab': 'New account',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.email': 'Email',
    'auth.forgot': 'Forgot your password?',
    'auth.continue.google': 'Continue with Google',
    'auth.continue.apple': 'Continue with Apple',
    'auth.continue.email': 'Continue with email',
    'auth.sendCode': 'Send verification',
    'auth.codeSent': 'We sent a verification message to your email. Open the link then confirm.',
    'auth.code': 'Verification',
    'auth.verify': 'I verified my email',
    'auth.verified': 'Email verified.',
    'auth.verifyPending': 'Not verified yet. Open the verification link in your inbox.',
    'auth.create': 'Create account',
    'auth.haveAccount': 'I already have an account',
    'auth.noAccount': "I don't have an account",
    'auth.chooseAccount': 'Choose an account to continue',
    'auth.completeProfile': 'Complete your account details',
    'auth.step.email': 'Email',
    'auth.step.verify': 'Verification',
    'auth.step.account': 'Username and password',
    'auth.error.invalid': 'Wrong sign-in details.',
    'auth.error.usernametaken': 'That username is taken, choose another.',
    'auth.error.weak': 'Password must be at least 8 characters.',
    'auth.error.banned': 'This account is banned. Contact the developer.',
    'auth.error.popup': 'The sign-in window was closed or blocked.',
    'auth.error.unauthorized': 'This domain is not in the Firebase authorized domains.',
    'auth.error.apple': 'Apple sign-in is not enabled right now.',
    'auth.error.email': 'Invalid email address.',
    'auth.reset.sent': 'We sent a password reset link to your email.',
    'auth.reset.oauth': 'Choose the account you signed up with to reset the password.',
    'auth.reset.newPassword': 'New password',
    'auth.reset.done': 'Password updated.',
    'auth.logout.done': 'Signed out.',
    'auth.required': 'Please sign in to continue.',
    'auth.signedAs': 'Signed in as',

    'profile.title': 'Profile',
    'profile.edit': 'Edit profile',
    'profile.save': 'Save changes',
    'profile.saved': 'Profile saved.',
    'profile.avatar.hint': 'Tap the picture to choose a new one.',
    'profile.name.hint': 'Up to 35 characters, no emoji.',
    'profile.username.hint': 'Up to 15 characters, English letters and underscore only.',
    'profile.bio.hint': 'Up to 75 characters.',
    'profile.nameEmoji': 'Emoji is not allowed in the name.',
    'profile.usernameInvalid': 'Username may contain English letters, digits and _ only.',
    'profile.bioTooLong': 'Bio is longer than 75 characters.',
    'profile.nameTooLong': 'Name is longer than 35 characters.',
    'profile.notFound': 'This user was not found.',
    'profile.tag': 'Channel tag',
    'profile.tag.hint': 'The tag appears next to your name on channel posts.',
    'profile.devOnly': 'These options are visible to the developer only.',
    'profile.badge.request': 'Request programmer badge',
    'profile.badge.pending': 'Programmer badge request is under review.',
    'profile.badge.approved': 'You have the programmer badge.',
    'profile.badge.rejected': 'Your programmer badge request was rejected.',
    'profile.badge.sent': 'Your request was sent to the developer.',
    'profile.ban': 'Ban user',
    'profile.unban': 'Unban user',
    'profile.promote': 'Promote to moderator',
    'profile.demote': 'Remove moderator',
    'profile.deleteAccount': 'Delete account',
    'profile.message': 'Message',
    'profile.banned': 'User banned.',
    'profile.unbanned': 'User unbanned.',
    'profile.promoted': 'Promoted to moderator.',
    'profile.demoted': 'Moderator removed.',
    'profile.deleted': 'Account deleted.',
    'profile.deleteConfirm': 'The account data will be deleted permanently. Continue?',
    'profile.approveBadge': 'Approve programmer badge',
    'profile.rejectBadge': 'Reject request',
    'profile.requests': 'Programmer badge requests',
    'profile.noRequests': 'No new requests.',

    'admin.title': 'Control panel',
    'admin.subtitle': 'Manage member accounts, programmer requests and the assistant settings.',
    'admin.users': 'Users',
    'admin.username': 'Username',
    'admin.control': 'Account control',
    'admin.control.open': 'Open profile',
    'admin.search': 'Search by username…',
    'admin.count': 'Accounts',
    'admin.assistant': 'Smart assistant',
    'admin.assistant.knowledge': 'What the assistant knows about you',
    'admin.assistant.hint': 'Write everything the assistant should know about you, your services, pricing and tone.',
    'admin.assistant.save': 'Save settings',
    'admin.assistant.saved': 'Assistant settings saved.',
    'admin.assistant.geminiKey': 'Gemini key',
    'admin.assistant.keyHint': 'Leave as is to use the default key.',
    'admin.requests': 'Service requests',
    'admin.requests.empty': 'No new requests.',
    'admin.badges': 'Programmer badge requests',
    'admin.devOnly': 'This page is for the developer only.',
    'admin.ban': 'Ban',
    'admin.noUsers': 'No users.',

    'api.title': 'API platform',
    'api.subtitle': 'Zenon API keys for single sign-on with a Zenon account on your sites and apps.',
    'api.locked': 'The API platform is available to programmer accounts only.',
    'api.requestBadge': 'Request the programmer badge from your profile to get access.',
    'api.keys': 'Your keys',
    'api.create': 'Create new key',
    'api.keyName': 'Key name',
    'api.created': 'Key created. Save it now, it will not be shown again.',
    'api.revoke': 'Revoke',
    'api.revoked': 'Key revoked.',
    'api.noKeys': 'No keys yet.',
    'api.docs': 'How to use it',
    'api.docs.text': 'Add the button to your site; pressing it opens Zenon to choose the account, then returns to your URL with a token.',
    'api.sample': 'Code sample',
    'api.loginButton': 'Sign-in button',
    'api.test': 'Test the button',
    'api.flow': 'Flow',
    'api.keyNeeded': 'Create a key first to see the samples.',

    'sso.title': 'Sign in with Zenon',
    'sso.continue': 'Continue',
    'sso.choose': 'Choose the account to continue with',
    'sso.noAccount': 'No account? Create a new one.',
    'sso.invalidKey': 'Invalid API key.',
    'sso.denied': 'The request was cancelled.',
    'sso.back': 'Back to the site',

    'footer.rights': 'All rights reserved zenon 90 ®',
    'footer.about': 'About the developer',
    'footer.policy': 'Terms of service',

    'assistant.name': 'Nina',
    'assistant.title': 'Smart assistant',
    'assistant.subtitle': 'Zenon assistant',
    'assistant.hello': "Hi, I'm Nina, the Zenon assistant. How can I help you today?",
    'assistant.placeholder': 'Type your message…',
    'assistant.voice': 'Voice chat',
    'assistant.voiceOn': 'Voice chat is on',
    'assistant.listening': 'Listening…',
    'assistant.thinking': 'One moment…',
    'assistant.error': 'Could not reach the assistant right now. Try again.',
    'assistant.offline': 'The assistant is not configured yet.',
    'assistant.unsupported': 'Your browser does not support speech recognition.',
    'assistant.micDenied': 'Microphone permission was not granted.',
    'assistant.tip': 'Ask me about services, pricing or developer works.',

    'music.play': 'Play music',
    'music.pause': 'Pause music',

    'app.download.title': 'Download the Zenon app',
    'app.download.hint': 'The Android build (APK) is produced by GitHub from the same code.',
    'app.download.button': 'Download APK',
    'app.download.soon': 'The build is running on GitHub Actions. It will appear here after the first release.',
    'app.only.site': 'The download button is available on the website only.'
  }
};

const STORAGE_KEY = 'zenon.lang';
const SUPPORTED = ['ar', 'en'];

let current = 'ar';

export function initLang() {
  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }
  current = SUPPORTED.includes(saved) ? saved : 'ar';
  applyDocumentLang();
  return current;
}

export function getLang() {
  return current;
}

export function isRTL() {
  return current === 'ar';
}

export function setLang(lang) {
  current = SUPPORTED.includes(lang) ? lang : 'ar';
  try {
    localStorage.setItem(STORAGE_KEY, current);
  } catch {
    /* storage disabled */
  }
  applyDocumentLang();
  document.dispatchEvent(new CustomEvent('zenon:lang', { detail: current }));
}

export function toggleLang() {
  setLang(current === 'ar' ? 'en' : 'ar');
}

function applyDocumentLang() {
  const html = document.documentElement;
  html.lang = current;
  html.dir = current === 'ar' ? 'rtl' : 'ltr';
  document.body?.classList.toggle('is-rtl', current === 'ar');
}

export function t(key, vars) {
  const table = DICT[current] || DICT.ar;
  let value = table[key];
  if (value == null) value = DICT.ar[key];
  if (value == null) value = key;
  if (vars && typeof vars === 'object') {
    value = String(value).replace(/\{(\w+)\}/g, (match, name) => (vars[name] != null ? String(vars[name]) : match));
  }
  return value;
}

/** Translate every element carrying data-i18n inside root. */
export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    node.textContent = t(key);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((node) => {
    node.setAttribute('title', t(node.getAttribute('data-i18n-title')));
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
  });
}

export function formatDate(value, withTime = true) {
  const date = toDate(value);
  if (!date) return '';
  const locale = current === 'ar' ? 'ar-EG' : 'en-GB';
  const options = withTime
    ? { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { year: 'numeric', month: 'short', day: 'numeric' };
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof value.toDate === 'function') {
    try {
      return value.toDate();
    } catch {
      return null;
    }
  }
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  return null;
}

export function timeAgo(value) {
  const date = toDate(value);
  if (!date) return '';
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return current === 'ar' ? 'الآن' : 'now';
  const units = current === 'ar'
    ? [['سنة', 31536000], ['شهر', 2592000], ['أسبوع', 604800], ['يوم', 86400], ['ساعة', 3600], ['دقيقة', 60]]
    : [['y', 31536000], ['mo', 2592000], ['w', 604800], ['d', 86400], ['h', 3600], ['m', 60]];
  for (const [label, seconds] of units) {
    const amount = Math.floor(diff / seconds);
    if (amount >= 1) {
      return current === 'ar' ? `قبل ${amount} ${label}` : `${amount}${label} ago`;
    }
  }
  return formatDate(date);
}

export function localizedField(object, field) {
  if (!object) return '';
  const ar = object[`${field}Ar`] ?? object[field];
  const en = object[`${field}En`] ?? object[field];
  return current === 'ar' ? (ar || en || '') : (en || ar || '');
}
