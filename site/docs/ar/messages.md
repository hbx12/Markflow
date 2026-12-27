# المصادر والسجل

استخدم `@markflowjs/react/message` لأغلفة الرسائل الموثوقة. يحدد المضيف المعرّفات ويزود العارض بالبيانات المسموح بعرضها. عامل كل جزء ماركداون كمدخل غير موثوق.

## MessageView {#live}

مرّر message وchannels اختيارية بتطابق messageId وgeneration. تتطلب الأجزاء المرتبة معرّفات فريدة غير فارغة. يُحلّل كل نص بشكل مستقل. ترتبط sourceId وcallId وsurfaceId بخرائط sources وtools وsurfaces. تظهر رسالة عدم الإتاحة عند نقص البيانات أو فسادها أو تقادمها.

خصّص العرض الحي عبر renderSource وrenderTool. تستقبل كل منهما البيانات المسموح بعرضها وعقدة React الافتراضية. تعيد null أو undefined العرض الافتراضي. تقبل روابط المصدر HTTP أو HTTPS دون بيانات دخول مضمّنة. حالات الأداة pending وrunning وcomplete وerror وcancelled. ضع هنا ملخصات مسموحة فقط.

## snapshotMessage وArchivedMessage {#history}

تُحوّل snapshotMessage الرسالة وقنواتها الاختيارية إلى أجزاء عرض. يسبب غلاف أو جيل غير صالح أو تكرار معرّفات الأجزاء TypeError. نقّح النص والملخصات قبل الحفظ. مرّر لقطة موثوقة فقط إلى ArchivedMessage. لا يربط الأرشيف إجراءات أو سجلات حية ولا يشغّل أدوات. تظهر علاقات المخططات نصيًا.

احفظ **archive.mjs** وشغّل `node archive.mjs`. النتيجة true true لمرجع حي وحالة أداة مسجّلة.

{{sample:archive.mjs}}

## TypeScript {#types}

{{types:react/message}}
