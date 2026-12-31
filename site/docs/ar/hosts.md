# أمثلة Vue وSvelte

[اعرض ماركداون منسقًا دون React](#docs/dom) باستخدام المرشح غير المنشور. أمثلة npm 0.1.0 أدناه تستخدم ربط التطبيق الأصلي.

ابدأ من [تطبيق JavaScript](#docs/vanilla) ثم أوقف Vite. احتفظ بملف vanilla.mjs والحزمتين المثبتتين وأزرار التطبيق. اختر مثالًا واحدًا لكل تطبيق. يستقبل العارضان مستندات Core الفعلية ويعرضان النص الأصلي للكتل بما فيه علامات العناوين. هذه تجارب محلية ولا توجد حزمة Markflow خاصة بهذين الإطارين.

## Vue 3 {#vue}

{{run:npm install --save-exact vue@3.5.48}}

احفظ **vue-view.mjs** بجوار vanilla.mjs. في vanilla.mjs غيّر مسار الاستيراد من `./view.mjs` إلى `./vue-view.mjs`. يتلقى shallowRef مصفوفة كتل ثابتة جديدة عند كل تحديث.

{{sample:vue-view.mjs}}

## Svelte 5 {#svelte}

{{run:npm install --save-exact svelte@5.63.0 && npm install -D --save-exact @sveltejs/vite-plugin-svelte@7.4.0}}

احفظ الملفات الثلاثة بجوار vanilla.mjs. استخدم **vite.config.mjs** في المثال الجديد فقط. ادمج الإضافة مع الإعدادات الموجودة في تطبيقك إن وجدت. غيّر استيراد العارض في vanilla.mjs إلى `./svelte-view.mjs`.

{{sample:vite.config.mjs}}

{{sample:Reply.svelte}}

{{sample:svelte-view.mjs}}

## فحص العارض {#verify}

{{run:npx vite}}

اختبر Replay وCancel وتحقق من ظهور `## Flight MF 204` في النهاية. يجب أن يبقى وسم الصورة نصًا. استخدم ربط النص في الإطار وتجنّب عرض HTML الخام. تعيش هذه الأمثلة طوال عمر الصفحة. أوقف المؤقّت وأزل المكوّن عند مغادرة المسار في تطبيق متعدد الصفحات. لا تعمل مكونات React أو إضافاتها تلقائيًا هنا.
