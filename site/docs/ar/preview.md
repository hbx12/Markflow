# استخدام Markflow 0.2.0

لأول عرض اختر [React](#docs/start) أو [Core DOM](#docs/dom). لتشغيل مجموعة الأمثلة أنشئ التطبيق المستقل أدناه.

## التثبيت من npm {#registry}

في تطبيق React موجود، ثبّت الحزم معًا وتحقق من وجود نسخة مشتركة واحدة من Core عبر npm ls @markflowjs/core.

{{run:npm install --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0}}

[عرض DOM منسق وعناصر الويب](#docs/dom) · [محوّلات العرض والاستعادة](#docs/readers) · [إضافة محلية](#docs/extensions/addon)

## تطبيق مستقل للأمثلة {#pack}

مع Node 24 وnpm 11 احفظ **preview.sh** وشغّل `sh preview.sh` من أي مجلد. انتقل للمجلد المؤقت المطبوع. يثبّت السكربت الحزم الثلاث من npm مع React وReact DOM بإصدار 19.3.1. توقّع نسخة Core مشتركة واحدة بإصدار 0.2.0.

{{sample:preview.sh}}

## الترقية والرجوع {#upgrade}

احفظ كود التطبيق السابق وملفي package.json والقفل معًا. حدّث حزم Markflow المثبّتة معًا. إذا نفّذت واجهة TypeScript المسماة `Extensions` بنفسك فأضف scope وcapabilities أو استخدم `createExtensions()`. يظل الإلغاء حرفيًا ما لم تختر [وضع القراءة](#docs/stream/reading).

للرجوع إلى 0.1.1 استعد كود التطبيق وملفي package.json وpackage-lock.json من قبل الترقية، ثم شغّل `npm ci` و`npm ls @markflowjs/core`. توقّع نسخة Core واحدة بإصدار 0.1.1. أزل أي استيراد خاص بإصدار 0.2.0. لا تخلط نسختي العارض والنواة.

لفحص المصدر محليًا فقط، شغّل `npm pack ./packages/core ./packages/data ./packages/react --ignore-scripts` من جذر نسخة المصدر المطابقة وثبّت الأرشيفات الثلاثة معًا في تطبيق منفصل دون تغيير اعتمادات تطبيق الإنتاج.

## اختر مسار التجربة {#families}

- [النص والتبويبات](#experiments/markdown) ← [خيارات المستندات التقنية والأكاديمية](#docs/formats). فعّل كل معالج على حدة.
- [التحديد والإيقاف](#experiments/stream) · [الإلغاء](#play) ← [وضع القراءة](#docs/stream/reading). قارن المصدر المستلم مع [الدفعات نفسها](#compare). الإلغاء لا يمنح إذنًا بإعادة التنفيذ.
- [تخصيص العرض](#experiments/styles) ← [متغيرات المظهر](#docs/styles). [السجل](#experiments/registry) ← [المرادفات والتركيب وسحب الصلاحية](#docs/extensions/scope).
- [الخطوات](#experiments/diagram) ← [أدوات التحكم](#docs/diagram/steps). [الكود](#experiments/code) ← [تلوين Shiki الاختياري](#docs/highlight).
- [الموافقة](#experiments/action) ← [إجراءات المضيف](#docs/actions). [السجل السابق](#experiments/history) ← [الرسائل المحفوظة](#docs/messages). [الدفعات المفقودة](#experiments/inspect) ← [الفاحص](#docs/inspector). [مدخل غير موثوق](#experiments/safety) ← [القيود](#docs/safety).

## الجداول والرسوم {#report}

احفظ **report.mjs** وشغّل `node report.mjs`. توقّع 75.00 والصفين A وB وعمودين بقيمتي 100 و200 ونوع scatter3d ومقطعين منفصلين. لا يتطلب تجهيز البيانات محرك رسم. [استكشف التقارير](#experiments/report) أو [انسخ جدول ماركداون](#experiments/table).

{{sample:report.mjs}}

لـ[الرسوم المهيكلة](#docs/data/structured) ثبّت echarts@6.0.0. لـ[الرسوم العلمية](#docs/data/plots) استخدم plotly.js-dist-min@3.3.1 مع WebGL للعرض الثلاثي، أو d3@7.9.0 وd3-hexbin@0.2.2 لتخطيطات SVG. حمّل المحرك المحدد وحده في المتصفح بعد الاختيار. أبقِ الصفوف عند رفض المدخل أو فشل المحرك.

## الحساب ورسم SVG {#analysis}

خطوة اختيارية. ثبّت المحركات التالية في التطبيق نفسه وشغّل `node analysis.mjs`. توقّع `[[2],[1]]` للحل وثلاثة أشكال للتعبئة وtrue لوجود مسار SVG. يفحص الشرط الأخير وجود مسار فقط. راجع [قيود المدخلات](#docs/data/calculation) قبل تغيير البيانات.

{{sample:analysis.sh}}

{{sample:analysis.mjs}}

## الرياضيات عند الطلب {#math}

نفّذ أمر التثبيت التالي في التطبيق المؤقت للمثال المشترك. يتطلب Vite وجود التبعيات عند البناء. أثناء التشغيل يُحمّل كل زر عارضه على حدة. لحذف تبعية محرك بالكامل استبعد دالة التحميل واللوحة المقابلتين.

{{sample:engines.sh}}

احفظ **Preview.jsx** بجانب index.html. شغّل `npx vite` وافتح العنوان المطبوع. تظهر نصيحة وكتلتان للمصدر. اضغط Fraction لرؤية الكسر بصيغة MathML منقاة ثم Flow للمخطط. امنع تحميل المحرك وأعد فتح الصفحة للتحقق من بقاء المصدر. [حرّر الصيغة](#experiments/math). لميزة [الحساب](#docs/data/calculation) يوفّر المضيف mathjs@15.1.1 على حدة.

{{sample:Preview.jsx}}

## Mermaid عند الطلب {#mermaid}

[جرّب المخططات](#experiments/mermaid). غيّر stroke وarrow معًا في Preview.jsx. يحدد التطبيق الألوان ومعرّف الرسم. خصص معرّفًا فريدًا لكل مخطط متزامن. لا تقبل إعدادات المحرك من ماركداون. تنقّي [الإضافة](#docs/diagram/engines) الوصلات المدعومة ومخرجات SVG. لتعطيل Mermaid استبعد اللوحة واعرض المصدر.
