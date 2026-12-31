# استخدام Markflow 0.2.0

إلى أن تتوفر الحزم الثلاث بإصدار 0.2.0 على npm، استخدم [React مع 0.1.1](#docs/start) أو [JavaScript](#docs/vanilla) أو جرّب المصدر بالأرشيفات أدناه. تعرض التجارب نسخة الموقع المبنية من المصدر.

## التثبيت من npm بعد توفر الحزم الثلاث {#registry}

في تطبيق React موجود، ثبّت الحزم معًا وتحقق من وجود نسخة مشتركة واحدة من Core عبر npm ls @markflowjs/core.

{{run:npm install --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0}}

[عرض DOM منسق وعناصر الويب](#docs/dom) · [محوّلات العرض والاستعادة](#docs/readers) · [إضافة محلية](#docs/extensions/addon)

## تثبيت خارج المستودع {#pack}

استخدم مصدر 0.2.0 من hbx12/Markflow مع Node 24 وnpm 11. احفظ النص باسم **preview.sh** خارج المستودع وشغّله بواسطة sh من جذر المشروع. يعبّئ الحزم الثلاث في تطبيق مؤقت جديد. انتقل إلى المجلد المطبوع وتحقق من أن npm يعرض نسخة مشتركة واحدة من Core `0.2.0`. نجح أيضًا مثال تفعيل عرض الخادم باستخدام React وReact DOM معًا بإصدار 18.3.1.

{{sample:preview.sh}}

احتفظ بملف القفل الأصلي منفصلًا. للرجوع استعد شيفرة التطبيق وملف الحزم والقفل معًا وشغّل npm ci. لا تجمع عارض 0.2.0 مع Core 0.1.1.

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
