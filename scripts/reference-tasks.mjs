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
const base = [
  ['preview','npm pack','How can I test local archives without modifying production?','كيف أختبر الأرشيفات محليًا دون تعديل تطبيق الإنتاج؟'],
  ['start','parseDocument','Render Arabic and English in one reply','اعرض العربية والإنجليزية في رد واحد'],
  ['core','commonmark','Select CommonMark without GFM','اختر CommonMark دون GFM'],
  ['stream','TextDecoder','Handle split UTF-8 bytes without losing Arabic','عالج انقسام بايتات UTF-8 دون فقد العربية'],
  ['stream','finish','Close a generation after normal EOF','أنه الجيل بعد اكتمال النقل'],
  ['core','generation','Cancel and reject a late chunk from a previous attempt','ألغ الرد وارفض دفعة متأخرة من المحاولة السابقة'],
  ['stream','snapshot','Repair a missing sequence with a snapshot','استعد من فجوة تسلسلية باستخدام لقطة'],
  ['core','key','Identify blocks across revisions','تتبّع هوية الكتلة عبر المراجعات'],
  ['inspector','createInspector','Measure updates without logging content','قس التحديثات دون تسجيل المحتوى'],
  ['extensions','renderToStaticMarkup','Render a registered component on the server','اعرض مكونًا مسجّلًا على الخادم'],
  ['styles','theme.css','Apply the default stylesheet to a reply','طبّق الأنماط الافتراضية على الرد'],
  ['styles','Heading.jsx','Wrap headings and preserve other views','غلّف العناوين مع إبقاء العروض الأخرى'],
  ['safety','HTTPS','Which link protocols keep their targets?','ما بروتوكولات الروابط التي تبقى قابلة للفتح؟'],
  ['diagram','readDiagram','When will a diagram stay as code?','متى يبقى المخطط كودًا؟'],
  ['preview','Mermaid','Disable Mermaid and retain the graph source','عطّل Mermaid مع حفظ المصدر'],
  ['diagram','steps','Offer manual playback and localized controls','وفّر التنقل اليدوي وأدوات تحكم مترجمة'],
  ['messages','ArchivedMessage','Restore a transcript without replaying tools','استعد محادثة دون إعادة الأدوات'],
  ['messages','sources','Resolve a citation from a trusted channel','اعرض استشهادًا من قناة موثوقة'],
  ['extensions','replace','Replace an icon without changing its ID','استبدل رمزًا مع الحفاظ على معرّفه'],
  ['data','sortRows','Sort descending with missing values','رتّب تنازليًا مع وجود قيم مفقودة'],
  ['data','zero-denominator','Explain a zero divisor in a report','اشرح المقام الصفري في تقرير'],
  ['data','projectRows','Export selected columns in row ID order','صدّر أعمدة مختارة بترتيب معرّفات الصفوف'],
  ['migrate','Streamdown','Migrate from Streamdown with rollback','انتقل من Streamdown مع مسار رجوع'],
  ['migrate','react-markdown','Replace react-markdown with a feature flag','استبدل react-markdown بمفتاح تفعيل']
]
const custom = [
  ['extensions','league.rank','Validate and register a ranking card','تحقق من بيانات بطاقة ترتيب وسجّلها'],
  ['extensions','league:cup','Register a trophy icon and label it','سجّل أيقونة كأس مع وصف'],
  ['extensions','th {','Restyle table headings without replacing copy','خصّص رؤوس الجدول دون استبدال النسخ'],
  ['extensions','show(local)','Change only one reply’s icon and preserve the base','غيّر أيقونة رد واحد دون تغيير السجل الأساسي'],
  ['extensions','كأس','Resolve Arabic and English aliases and reject duplicates','حلّ المرادفات العربية والإنجليزية وارفض التعارض'],
  ['extensions','scope.mjs','Keep a readable fallback on icon import failure','احتفظ ببديل مقروء عند تعذر تحميل الرمز'],
  ['extensions','history','Restore a message with an unavailable component','استعد رسالة عند غياب مكوّنها'],
  ['extensions','revoke','Block stale clicks and compose trusted renderers','امنع النقرات القديمة وركّب العوارض الموثوقة']
]
assert.equal(base.length,24)
assert.equal(custom.length,8)
assert.equal(tasks.length,32)
const prior = process.argv.includes('--prior')
const seen = new Set()
for (const [group,rows] of Object.entries({base,custom,prior:tasks})) {
  for (const [i,[page,term,en,ar]] of rows.entries()) {
    const text = readFileSync(new URL('../reference/'+page+'.md',import.meta.url),'utf8')
    assert(text.toLowerCase().includes(term.toLowerCase()),page+' '+term)
    assert(/[\u0600-\u06ff]/.test(ar) && /[A-Za-z]/.test(en))
    for (const [lang,query] of Object.entries({en,ar})) {
      const guide = readFileSync(new URL('../site/docs/'+lang+'/'+page+'.md',import.meta.url),'utf8')
      assert(guide.startsWith('# '))
      if (prior !== (group==='prior')) continue
      assert(!seen.has(query))
      seen.add(query)
      console.log(JSON.stringify({group,id:i+1,lang,query,term,page}))
    }
  }
}
assert.equal(seen.size,64)
