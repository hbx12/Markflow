# البداية مع React

في مشروع React موجود، شغّل الأمر التالي من مجلد المشروع.

## التثبيت من npm {#install}

{{run:npm install @markflowjs/core @markflowjs/react}}

بديل اختياري يشغّل أحدث npm عبر npx لتنفيذ التثبيت نفسه. لا يتضمن Markflow أداة سطر أوامر.

{{run:npx npm@latest install @markflowjs/core @markflowjs/react}}

لا تحتاج حزمة Data لعرض الرسائل. إذا ما عندك مشروع، [أنشئ تطبيقًا تجريبيًا](#docs/start/reproduce) ثم ارجع لأول عرض.

## أول عرض {#render}

في مشروع Vite استبدل محتوى ملف الدخول **main.jsx** بهذا المثال. يقتصر الثيم المستورد على غلاف Markflow.

{{sample:main.jsx}}

## تحقّق في المتصفح {#verify}

شغّل Vite وافتح العنوان المحلي المطبوع. أوقف الخادم باستخدام Ctrl+C قبل استبدال المدخل للدرس التالي.

{{run:npx vite}}

يظهر **Hello Markflow** فوق فقرة من اليمين إلى اليسار بكلمة أخيرة عريضة. تعرض الصفحة نفس المستند أدناه.

{{preview:hello}}

إذا بقيت الصفحة فارغة، تأكد من اسم main.jsx وراجع [حل المشكلات](#docs/faq). تابع إلى [المحادثة المصغّرة](#docs/chat).

## ترقية مشروع قائم {#upgrade}

لترقية النواة والعارض معًا، استخدم الأمر التالي. إذا كنت تستخدم Data فأضف `@markflowjs/data@latest`.

{{run:npm install @markflowjs/core@latest @markflowjs/react@latest}}

## مثال مستقل بإصدارات محددة {#reproduce}

لإعادة تجربة الأدلة، شغّل الأوامر التالية في Bash أو Git Bash أو WSL مع Node 24 وnpm 11. احتفظ بمسار المجلد المؤقت المطبوع. يضيف المثال Data للدروس اللاحقة.

{{sample:setup.sh}}

تحقق من وجود نسخة Core واحدة باستخدام `npm ls @markflowjs/core` ثم تابع [أول عرض](#docs/start/render).
