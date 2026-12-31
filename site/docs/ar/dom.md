# عرض منسق دون React

**خاص بالمرشح غير المنشور.** تستخدم أمثلة [JavaScript](#docs/vanilla) و[Vue وSvelte](#docs/hosts) لإصدار npm المنشور 0.1.0 عرضًا نصيًا يملكه التطبيق. هنا يتولى مدخل اختياري من Core عرض المستند داخل عنصر HTML مخصص له. لا تحتاج React أو JSX أو إضافة إطار أو ملف أنماط.

## إنشاء التطبيق {#install}

استخدم فرع feature/optional-modules واحفظ **dom.sh** خارج المشروع وشغّله بواسطة sh من الجذر مع Node 24 وnpm 11. انتقل إلى المجلد المطبوع. يُعبّئ الأمر Core وحدها. أنشئ مجلدًا جديدًا لكل مثال.

{{sample:dom.sh}}

## بثّ الرد إلى الحاوية {#stream}

احفظ **reply.mjs** بجانب index.html وشغّل `npx vite`. حدد الكلمة العربية العريضة أثناء وصول الصفوف ثم ألغِ البث وأعده. يظهر عنوان وقائمة واقتباس وعدد بمحاذاة اليمين وكود ووسم صورة حرفي. الرابط الوحيد هو Board ولا يُطلب ملف الصورة تلقائيًا.

{{sample:reply.mjs}}

استدعِ mountMarkdown مرة واحدة للحاوية ومرّر آخر مستند تعيده النواة بالترتيب. يحافظ العرض على العناصر المتطابقة في موضعها. لا يستعيد التحديد داخل كتلة أعيدت كتابتها ولا يمنعك من عرض مستند قديم يدويًا. ترفض النواة المدخل المتأخر. يحافظ الإلغاء على التنسيق والكود المستلم. انسخ doc.source لحفظ الأصل. يختلف [سلوك React الافتراضي](#docs/stream/reading).

## عنصر ويب {#element}

احفظ **element.mjs** واستبدل سطر استيراد mountMarkdown فقط في reply.mjs بالسطر `import { attach } from './element.mjs'`. سجّل العنصر مرة واحدة. يستخدم المثال شجرة DOM العادية للعنصر.

{{sample:element.mjs}}

## Vue {#vue}

ثبّت Vue في تطبيق DOM. احفظ **vue-dom.mjs** واستبدل سطر الاستيراد نفسه بالسطر `import { attach } from './vue-dom.mjs'`. ينشئ Vue حاوية فارغة ويتولى Markflow وحده تحديث محتواها.

{{run:npm install --save-exact vue@3.5.48}}

{{sample:vue-dom.mjs}}

## Svelte {#svelte}

في تطبيق آخر ثبّت Svelte وإضافته. احفظ **vite.config.mjs** من [إعداد Svelte](#docs/hosts/svelte) وملفي **Dom.svelte** و**svelte-dom.mjs**. استبدل سطر الاستيراد بالسطر `import { attach } from './svelte-dom.mjs'` وأعد تشغيل Vite.

{{run:npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0}}

{{sample:Dom.svelte}}

{{sample:svelte-dom.mjs}}

## المسؤوليات والقيود {#limits}

مرّر مستندات Core فقط. يبقى HTML نصًا وتظهر أوصاف الصور وعلامات المهام الحرفية وكتل المكونات ككود. تُقبل روابط HTTP وHTTPS وmailto والروابط النسبية بعد فحص الصياغة دون ضمان سلامة الوجهة. يتولى المضيف التنقل والأنماط والتمرير والنسخ والحدود والإزالة. أوقف المؤقّت وأزل مثيل الإطار عند المغادرة. تُعرض الأمثلة في المتصفح ولا تشمل تفعيل عرض الخادم أو عارضًا أصليًا للإطارين أو أدوات React.

{{types:core/dom}}
