// Offline fixtures only. Print paired queries for a later, approved retrieval run.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const tasks = [
  ['start','npm install','Install in React','التثبيت مع React'],
  ['vanilla','textContent','Render without JSX','عرض دون JSX'],
  ['hosts','Svelte','Explain host rendering','اشرح عرض المضيف'],
  ['chat','cancel','Cancel a reply','إلغاء الرد'],
  ['stream','append','Append a chunk','إلحاق دفعة'],
  ['core','snapshot','Replace a prefix','استبدال النص المتراكم'],
  ['core','commonmark','Disable GFM','تعطيل GFM'],
  ['core','generation','Reject late events','رفض الأحداث المتأخرة'],
  ['sdk','assistantSnapshot','Project assistant text','استخراج نص المساعد'],
  ['sdk','readUIMessageStream','Read SDK messages','قراءة رسائل SDK'],
  ['formats','technical','Opt into alerts','تفعيل التنبيهات'],
  ['formats','RTL','Mix text directions','خلط اتجاهات النص'],
  ['copy','writeText','Override clipboard','تخصيص الحافظة'],
  ['highlight','shiki','Highlight an open fence','تلوين سياج مفتوح'],
  ['react','headless','Remove default controls','إزالة الأدوات الافتراضية'],
  ['react','renderBlock','Wrap a block','تغليف كتلة'],
  ['styles','--markflow-','Customize colors','تخصيص الألوان'],
  ['diagram','steps','Navigate steps','التنقل بين الخطوات'],
  ['diagram','MathView','Load TeX display','تحميل عرض المعادلات'],
  ['diagram','MermaidView','Restrict graph input','تقييد مدخل المخطط'],
  ['data','tablePage','Page selected rows','تقسيم الصفوف المحددة'],
  ['data','editCell','Require host approval','اشتراط موافقة المضيف'],
  ['data','ratioOfSums','Handle zero denominator','معالجة المقام الصفري'],
  ['data','chartOptions','Map rows to bars','تحويل الصفوف لأشرطة'],
  ['data','polynomial','Sample a polynomial','حساب قيم كثيرة حدود'],
  ['extensions','iconAliases','Alias an icon','إضافة مرادف للأيقونة'],
  ['extensions','createExtensions','Register a component','تسجيل مكوّن'],
  ['messages','snapshotMessage','Restore history','استعادة السجل'],
  ['actions','retry','Retry a rejected action','إعادة إجراء مرفوض'],
  ['inspector','createInspector','Inspect a stream','فحص البث'],
  ['safety','HTML','Handle untrusted HTML','معالجة HTML غير الموثوق'],
  ['migrate','Streamdown','Migrate an existing renderer','ترحيل عارض حالي']
]
assert.equal(tasks.length,32)
for (const [page,term,en,ar] of tasks) {
  const text = readFileSync(new URL('../reference/'+page+'.md',import.meta.url),'utf8')
  assert(text.toLowerCase().includes(term.toLowerCase()),page+' '+term)
  for (const query of [en,ar]) console.log(JSON.stringify({query,term,page}))
}
