# فاحص الأداء

استورد `createInspector` من `@markflowjs/core/inspector` دون معاملات. تحتفظ كل نسخة بسجل محلي متجدد دون نصوص أو معرّفات أو روابط أو إرسال بيانات.

## تتبّع حدثًا {#trace}

احفظ **inspect.mjs** وشغّل `node inspect.mjs`. النتيجة applied ثم 0.

{{sample:inspect.mjs}}

## اقرأ القياسات {#measure}

استخدم applyInput الخاص بالفاحص بدل [عملية النواة](#docs/core/apply). يسجّل applied أو ignored أو blocked أو error ويعيد رمي أخطاء المدخلات. يقيس elapsedMs مدة الاستدعاء المتزامن بواسطة performance.now() مقربة لجزء من مئة وبحد 60000 مللي ثانية. لا تشمل المدة تحديث React أو الشبكة أو الرسم.

تُعيد events() لقطة مجمّدة لآخر 16 حدثًا بحد أقصى 20 حالة كتلة لكل حدث وعدد المحذوف من العرض. تصدّر exportJSON() السجل كنص وتمسحه clear() دون تغيير المستند.

## TypeScript {#types}

{{types:core/inspector}}
