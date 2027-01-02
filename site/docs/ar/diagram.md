# الأيقونات والمخططات

يتعرف العارض الكامل على الأيقونات في النص وكتل المخطط المتحقق منها. استخدم `@markflowjs/core/semantic` لفحص البيانات نفسها خارج React.
[تصفّح مكتبة الأيقونات](#docs/icons) · مدخل اختياري في React من الإصدار 0.3.0.

## iconParts {#icons}

مرّر النص المفكوك ومقطعه الأصلي من ماركداون. تجمع النتيجة بين النصوص وكائنات SemanticIcon. اكتب `:icon[globe, World, success]:`. التسمية الافتراضية هي الاسم. النبرات info وsuccess وwarning وdanger. تكرار التسمية بعد الأيقونة يجعلها زخرفية. تبقى الصياغة المهروبة أو غير الصالحة نصًا.

الأسماء المدمجة globe وserver وdatabase وcpu وshield. يظهر نص التسمية للاسم المجهول. استخدم [الإضافات](#docs/extensions) للأسماء المخصصة.

## readDiagram {#read}

مرّر كتلة كود علوية جاهزة من نوع diagram دون بيانات وصفية. يقبل الوضع الافتراضي رسمًا بسيطًا. يعيد المدخل غير الصالح undefined ويحافظ العارض على الكود المقروء. جرّب النص التالي.

{{sample:path.md}}

يظهر اتصال واحد من Browser إلى Server. لا يوجد شريط تشغيل لهذا الرسم الثابت.

{{preview:path.md}}

## مخططات الخطوات {#steps}

في [تطبيق React](#docs/start) احفظ **Steps.jsx** بجوار main.jsx. استورد `{ Steps }` من `./Steps.jsx` واستبدل عنصر Markflow بـ `<Steps />`. اضغط تقدم للانتقال من Browser إلى Server وتحقق من ظهور 2 / 2. [جرّب المشغّل](#experiments/diagram).

{{sample:Steps.jsx}}

مرّر `{ steps: true }` لدعم D2. احفظ **diagram.mjs** وشغّل `node diagram.mjs` لتحصل على 2 وWorld. يوفر React تنقل الخطوات ويتوقف التشغيل الآلي عند تقليل الحركة. مرّر null إلى renderDiagram أو renderIcon للبديل النصي.

استخدم `<Markflow document={doc} steps={ { locale: 'ar', labels: { next: 'تقدم' } } } />`. اللغة الافتراضية الإنجليزية. خصص أسماء previous وnext وplay وpause وrestart وgroup وmanual عبر labels. غيّر العدّاد الذي يبدأ من واحد عبر progress(current, total) والأيقونات عبر renderIcon(control). استخدم `steps={false}` لعرض رسم ثابت مع التعليمات المرتبة. لاستبدال المشغّل بالكامل اعترض الكتلة في renderBlock وأعد مكوّنًا موثوقًا من التطبيق.

{{sample:diagram.mjs}}

## الحدود {#limits}

استخدم [Preview.jsx](#docs/preview/math) في التطبيق المستقل. مرّر ألوان التطبيق إلى MermaidView من `@markflowjs/react/mermaid`. عيّن stroke وarrow إلى #126659 مثلًا. يبدأ كل لون من surface وnode وstroke وtext وedge وarrow بالرمز # ثم ست خانات ست عشرية. أبقِ الألوان خارج ماركداون.

[جرّب إضافة Mermaid الاختيارية](#experiments/mermaid). تقبل كتلة mermaid مغلقة واحدة حتى ٢٠٤٨ وحدة UTF-16 و٢٤ وصلة بسيطة. عطّل إضافة المضيف لمعاينة المصدر. لا تدعم تعليمات التحكم أو الروابط أو الأنماط الحرة. يحدّث التطبيق الصورة المنقّاة عند تغيير الألوان.

جسم JSON محدود بـ32 كيبي بايت وثمانية مستويات تداخل. استخدم من 1 إلى 24 عقدة فريدة وحتى 48 وصلة بأطراف معروفة، واترك المجموعات غائبة أو فارغة. يقبل المعرّف من 1 إلى 64 حرفًا أو رقمًا من يونيكود والشرطة السفلية والنقطتين والنقطة والشرطة. التسميات غير فارغة حتى 256 وحدة UTF-16 دون محارف التحكم أو فرض الاتجاه. يتطلب D2 من 1 إلى 48 خطوة فريدة مع نص وقائمة تركيز غير فارغة بمعرّفات عقد قائمة غير مكررة.

{{types:core/semantic}}

## المحركات الاختيارية {#engines}

يتطلب 0.2.0. حمّل المكوّن عند الحاجة مثل [الرياضيات](#experiments/math) و[المخططات](#experiments/mermaid). مرّر وحدة KaTeX إلى MathView من `@markflowjs/react/math` في engine لتحويل حتى ٥١٢ محرف TeX إلى MathML منقّى داخل المتصفح. مرّر دالة غير متزامنة تعيد SVG من محرك Mermaid موثوق بالوضع الصارم إلى MermaidView من `@markflowjs/react/mermaid`. استخدم ألوانًا سداسية من ست خانات. مرّر السياج الأصلي في children عند الفشل. تثبيت المحركات مسؤولية التطبيق.

{{types:react/math}}

{{types:react/mermaid}}
