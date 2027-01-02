<div dir="rtl">

# <img src="site/mark.svg" width="36" alt=""> مارك فلو · Markflow

[English](README.md) · [الموقع](https://hbx12.github.io/Markflow/) · [الوثائق](https://hbx12.github.io/Markflow/#docs/start) · [مرجع الواجهات](reference/index.md) · [دليل المساهمة](CONTRIBUTING.md) · [التغييرات](CHANGELOG.md)

تخيّل أن أول دفعة من رد المحادثة تنتهي عند `**`، ثم تصل كلمة ورمزا الإغلاق في الدفعة التالية. يحتفظ Markflow بالنص كما وصل، ويحدّث بنية المستند مع كل دفعة مقبولة. تقدر تعرض النتيجة المنسقة للمستخدم وتنسخ النص الأصلي بعلامات التنسيق.

**إصدار 0.2.0 متاح على npm** · [Core](https://www.npmjs.com/package/@markflowjs/core) · [Data](https://www.npmjs.com/package/@markflowjs/data) · [React](https://www.npmjs.com/package/@markflowjs/react)

[![تنزيلات @markflowjs/core الشهرية من npm](https://img.shields.io/npm/dm/%40markflowjs%2Fcore?label=%40markflowjs%2Fcore%20downloads)](https://www.npmjs.com/package/@markflowjs/core)

**تثبيت سريع لمشروع React بإصدار 18.3.1 أو 19**

<div dir="ltr">

```sh
npm install @markflowjs/core @markflowjs/react
```

</div>

<details>
<summary>عبر npx لتشغيل آخر إصدار من npm</summary>

<div dir="ltr">

```sh
npx npm@latest install @markflowjs/core @markflowjs/react
```

</div>

</details>

للنواة فقط استخدم `npm install @markflowjs/core`. حزمة [البيانات](reference/data.md) اختيارية.

[أنشئ تطبيقًا مستقلًا من npm](reference/preview.md) وجرّب [عرض ماركداون المنسّق دون React](reference/dom.md) و[تكاملات القراءة وإعادة العرض](reference/readers.md) و[القراءة بعد الإلغاء](reference/stream.md#keep-reading-after-cancel) و[المستندات التقنية](reference/formats.md) و[إضافات المضيف](reference/extensions.md) و[الرياضيات وMermaid](reference/preview.md#math-on-demand) و[الجداول والرسوم](reference/preview.md#tables-and-plots).

استخدم معرّف المكتبة `/hbx12/markflow` في [Context7](https://context7.com/hbx12/markflow) وتحقّق من توافق الإجابات مع الإصدار المثبّت لديك.

الأمثلة تستخدم بيانات تجريبية ولا تحتاج حساب نموذج أو مفتاح API. اختر «العربية» من شريط الموقع لقراءة الأدلة بالعربي. ملفات المرجع داخل المستودع بالإنجليزية.

جرّب نصك في [المحرر](https://hbx12.github.io/Markflow/#play)، واستكشف [١٤ تجربة تفاعلية](https://hbx12.github.io/Markflow/#experiments) أو [قارن العرض مع Streamdown](https://hbx12.github.io/Markflow/#compare) باستخدام الدفعات نفسها.

![رد محادثة يعرض جدولًا ومثال TypeScript](assets/markflow.webp)

## اختر نقطة البداية

[مكتبة الأيقونات في مصدر 0.3.0](reference/icons.md) · اختر من ١٬٤٥٦ رسمًا إضافيًا للنصوص وعقد المخططات. تعمل الأيقونات الخمس المدمجة دون استيراد إضافي في الإصدار المنشور 0.2.0.

- **Core** مستقل عن إطار العرض. [دليل البث](reference/stream.md) يشرح الدفعات المتتابعة واستبدال النص كاملًا والإلغاء.
- **React** عارض اختياري. [ابدأ برسالة واحدة](reference/start.md) ثم أضف [إعادة المحاولة وسجل المحادثة](reference/chat.md). طابق نسخة Core المطلوبة بالضبط.
- **Data** يعالج الصفوف والفرز والنسب دون React. [مثال التقرير](reference/data.md) يوضح طريقة حساب النسبة من مجموع القيم وكيفية التعامل مع المقام صفر. التطبيق يرسم المخطط البياني.
- إذا كنت تبني واجهتك بنفسك، جرّب [JavaScript أو TypeScript مع DOM](reference/vanilla.md). اختر بين [مكوّنات Vue وSvelte النصية](reference/hosts.md) و[العرض المنسّق باستخدام Core](reference/dom.md).

## شغّل أول رسالة

استخدم Node.js 24 وnpm 11 مع Bash أو PowerShell. ابدأ بالنواة وحدها في مجلد جديد دون استنساخ المستودع.

</div>

```sh
mkdir reply-ar
cd reply-ar
npm init -y
npm install @markflowjs/core
```

<div dir="rtl">

احفظ المثال التالي باسم `reply.mjs` داخل المجلد الجديد، ثم شغّل `node reply.mjs`.

</div>

```js
import { createDocument, applyInput } from '@markflowjs/core'

const turn = { messageId: 'delivery', generation: 1 }
let doc = createDocument(turn)
for (const text of ['وصل الطلب **', 'B4**']) {
  doc = applyInput(doc, { ...turn, kind: 'append', seq: doc.seq + 1, text })
}
doc = applyInput(doc, { ...turn, kind: 'finish', seq: doc.seq + 1 })
console.log(doc.phase)
console.log(doc.source)
```

<div dir="rtl">

يظهر أولًا `finished` ثم `وصل الطلب **B4**`. عند العرض المنسّق يظهر **B4** بخط عريض. إذا كانت كل دفعة تحتوي الرد كاملًا حتى تلك اللحظة، استخدم `snapshot` لتجنّب تكرار النص. قد تعيد النواة استخدام الجزء الثابت عند الإلحاق، وقد تتطلب الفقرات الطويلة واللقطات تحليلًا كاملًا. اختبر الردود الطويلة في تطبيقك.

## عرض منسّق دون React

في وحدة متصفح، مرّر عنصرًا مخصصًا للرد إلى العارض مرة واحدة ثم حدّثه بمستندات [البث](reference/dom.md). يكفي تثبيت Core.

<div dir="ltr">

```js
import { parseDocument } from '@markflowjs/core'
import { mountMarkdown } from '@markflowjs/core/dom'

const render = mountMarkdown(document.body.appendChild(document.createElement('article')))
render(parseDocument('## Gate B4\n\nالبوابة **مفتوحة**'))
```

</div>

حمّل `@markflowjs/react/math` و`@markflowjs/react/mermaid` عند الحاجة مع [محركات يوفّرها التطبيق](reference/preview.md#math-on-demand).

عند الترقية، أضف `scope` و`capabilities` إذا كنت تنفذ واجهة TypeScript المسماة `Extensions` بنفسك، أو استخدم `createExtensions()`. [دليل الترقية والرجوع](reference/preview.md#upgrade-and-rollback)

## العربية واتجاه النص والتخصيص

يستخدم هذا المثال React 19 مع النواة والعارض بالإصدار نفسه. حزمة البيانات اختيارية.

</div>

```sh
npm install @markflowjs/core @markflowjs/react react react-dom
```

<div dir="rtl">

بعد إعداد [تطبيق React من npm](reference/start.md)، احفظ المكوّن التالي في `Reply.jsx`. استورده في `main.jsx` واعرضه باستخدام `<Reply />`.

</div>

```jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export default function Reply() {
  const doc = parseDocument('وصل الطلب **B4**.\n\n~~~js\nconst id = "B4"\n~~~')
  return (
    <section dir="rtl" lang="ar" style={{
      '--markflow-accent': '#3656a1',
      '--markflow-radius': '10px',
      '--markflow-font': '1rem/1.8 system-ui, sans-serif'
    }}>
      <Markflow document={doc} codeHeader copy />
    </section>
  )
}
```

<div dir="rtl">

تختار الفقرات اتجاهها تلقائيًا ويبقى الكود من اليسار لليمين. يضيف `codeHeader` اسم اللغة عند توفره ويتيح `copy` نسخ الكود والجداول. احذف الخيارين لإخفائهما أو [خصّص التسميات والأيقونات](reference/copy.md). [تلوين الكود](reference/highlight.md) إضافة اختيارية.

- استخدم [متغيرات CSS أو عارضًا مخصصًا](reference/styles.md) للتحكم بالخط والحدود والألوان. يزيل `headless` الغلاف وأزرار النسخ المدمجة.
- جرّب [الأيقونات ومخططات الخطوات](reference/diagram.md). في تسجيل المحادثة ينتقل المستخدم من سؤال عن نسبة الطلبات إلى تتبع مسار طلب واحد.
- اقرأ [حدود الأمان](reference/safety.md). نص النموذج لا يمنح صلاحية تنفيذ إجراء. التطبيق مسؤول عن تسجيل المكونات والتحقق من [طلبات التفاعل](reference/actions.md).

[شاهد التسجيل الصامت](site/public/media/stream.mp4) · [راجع التوافق](reference/compatibility.md) · [الأسئلة الشائعة](reference/faq.md)

## المساهمة والترخيص

ابدأ بمثال صغير يوضح المشكلة دون بيانات حساسة. اذكر الدفعات بالترتيب والنتيجة المتوقعة وما ظهر فعلًا. راجع [خطوات إنشاء نسخة وفرع واختبار التغيير وإقرار DCO](CONTRIBUTING.md) قبل إرسال طلب الدمج. اتبع [سياسة الأمان](SECURITY.md) للمشكلات الحساسة.

[المساهمون](CONTRIBUTORS.md) · [أولويات المشروع](ROADMAP.md) · [ترخيص Apache 2.0](LICENSE) · [حقوق المواد الخارجية](ATTRIBUTION.md)

</div>

<p align="center"><strong dir="ltr">HABEB BADER | حبيب بدر</strong></p>
