# حبر (Hibr)

مساعد الرسائل البطيئة: تلصق الرسالة اللي جاتلك من صديق مراسلة، فيترجمها للعربي المصري ويقسمها فقرات، ويطلع منها خلاصة (أسئلة، أخبار، أسماء وتفاصيل، روابط، مشاعر بدليل)، ويحفظها عندك على الجهاز. الرد نفسه بييجي في المرحلة ٢، وبصوتك إنت مش بصوت AI.

**الحالة دلوقتي: المرحلة ٠ + المرحلة ١ خلصوا.**
**النسخة الحية:** https://elasymohamed310.github.io/hibr/ — افتحها من كروم و«إضافة إلى الشاشة الرئيسية» بتحوّلها لتطبيق بيشتغل بدون إنترنت.
 التطبيق شغال كـ PWA محلي، بيشتغل بدون إنترنت بعد أول فتح، وفيه مثال جاهز بيشتغل من غير أي مفتاح API.

---

## ١. إيه اللي اتعمل

### المرحلة ٠ — الأساس

- Vite + React 19 + TypeScript (strict) + Tailwind CSS، دعم RTL كامل وواجهة عربي افتراضي مع خيار إنجليزي.
- PWA: `manifest.webmanifest` + service worker بيكاشّر هيكل التطبيق، فالتطبيق بيفتح بدون إنترنت (الـ API نفسه طبعًا محتاج نت).
- IndexedDB عن طريق Dexie: أصدقاء، رسايل، ترجمات، خلاصات، إعدادات. مفيش حساب ومفيش سيرفر.
- شاشة إعدادات المفتاح: اختيار المزوّد، المفتاح، الموديل، وزر «اختبر الاتصال».
- شاشة خصوصية أول مرة: بتقول بالظبط إيه اللي بيتبعت للـ API وإيه اللي مش بيتبعت.
- خط Cairo مستضاف محليًا (مفيش طلبات لخدمات خارجية).

### المرحلة ١ — القلب

- **لصق الرسالة** في خانة كبيرة، مع كشف لغة تقريبي فوري، واختيار صديق أو إنشاء صديق جديد (اسم، بلد، لغة المراسلة).
- **ترجمة وتقسيم**: نداء واحد بيرجع فقرات مقسمة بالفكرة، كل فقرة بالأصل والترجمة جنب بعض، والضغط على فقرة بيظلل الزوج بتاعها.
- **زر «ترجمة أبسط» و«أقرب للأصل»**: بيعيد الترجمة بمستوى تاني من غير ما يلمس الخلاصة.
- **الخلاصة**: أسئلة (مرقمة، ولكل واحد حالة لم يُجَب/اتجاوب بتتحفظ)، أخبار، أسماء وتفاصيل مصنفة (حيوان، أغنية، كتاب، مكان، شخص، دراسة، شغل)، روابط مع الغرض منها، ومشاعر كل واحدة بجملة دليل من الرسالة نفسها.
- **حفظ محلي**: الرسالة والترجمة والخلاصة بيفضلوا بعد قفل التطبيق، وبيفتحوا بدون إنترنت.
- **مثال جاهز**: صديقة خيالية (Marta من بولندا) ورسالتين مترجمتين بخلاصة كاملة، بتشتغل بدون مفتاح API.

### مش في المرحلة دي (باقي الخطة)

المرحلة ٢: أسئلة الرد، صياغة المسودة (Skeleton + Full)، ترجمة عكسية، مراجع الرد، النسخ.
المرحلة ٣: ملف الصديق الكامل، الملاحظات مع الأدلة والثقة (البرومبت والمخطط جاهزين في `src/ai/prompts/observations.ts` ومش مربوطين بشاشة)، متتبع الأسئلة المفتوحة، الأرشيف والبحث.
المرحلة ٤: بصمة الصوت، مقياس الصدق، وضع الغياب، كبسولة الزمن، وضع تعلم اللغة، القفل.
المرحلة ٥: صقل، اختبار على رسايل حقيقية، أداء الموبايل.

---

## ٢. التشغيل

```bash
npm install
npm run dev      # http://localhost:5173/hibr/
npm test         # 59 اختبار
npm run build    # tsc --noEmit + vite build → dist/
npm run preview  # يعرض dist على http://localhost:4173/hibr/
```

المشروع متظبط على `base: '/hibr/'` عشان GitHub Pages. لو هتنشره على دومين لوحده، غيّر `base` في `vite.config.ts` لـ `'/'`.

### المفتاح والمزوّدين

الإعدادات → المزوّد، وفيه تلات اختيارات:

| المزوّد | المفتاح منين | الموديل الافتراضي |
| --- | --- | --- |
| Anthropic (Claude) | console.anthropic.com | `claude-sonnet-5-5` |
| Google Gemini | aistudio.google.com (فيه طبقة مجانية) | `gemini-4-neon` |
| Proxy | وسيط بتاعك إنت | أي موديل |

المفتاح بيتخزن في IndexedDB على جهازك، وبيتبعت للمزوّد بس وقت الطلب. زر «اختبر الاتصال» بيبعت أصغر طلب ممكن ويتأكد إن المفتاح والموديل والـ CORS شغالين.

**الوسيط (اختياري، ومفيد لو مش عايز المفتاح في المتصفح):** أي وسيط بياخد `{system, user, model, temperature, maxTokens}` ويرجع `{text}`. مثال Cloudflare Worker:

```js
export default {
  async fetch(request, env) {
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const { system, user, model, temperature, maxTokens } = await request.json();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        system,
        max_tokens: maxTokens ?? 2600,
        temperature: temperature ?? 0.2,
        messages: [{ role: 'user', content: user }],
      }),
    });
    const data = await res.json();
    const text = (data.content ?? []).map((part) => part.text ?? '').join('\n');
    return new Response(JSON.stringify({ text }), {
      headers: { ...cors, 'content-type': 'application/json' },
    });
  },
};
```

---

## ٣. الخصوصية

- كل البيانات في IndexedDB على جهازك: مفيش حساب، مفيش سيرفر بيحفظ، مفيش تحليلات ولا سكربتات خارجية.
- وقت التحليل بس بيتبعت للمزوّد اللي تختاره: **نص الرسالة + اسم الصديق وبلده** (لو كتبتهم). الأرشيف والرسايل القديمة مش بيتبعتوا.
- المفتاح بيتخزن محليًا وبيتبعت للمزوّد بس.
- «امسح كل حاجة» في الإعدادات بيمسح الرسايل والترجمات والأصدقاء والمفتاح.
- تصدير/استيراد نسخة احتياطية JSON من الإعدادات (اختياري).
- ملاحظة أخلاقية: التحليل بيعتمد على كلام الناس نفسهم، وللاستخدام الشخصي، ومن غير مشاركة ملفات حد مع حد.

---

## ٤. الاختبارات

`npm test` — ٥٩ اختبار على ٩ ملفات:

- `tests/text.test.ts` — عد الكلمات، تقسيم الفقرات، الاختصار، الأيام.
- `tests/lang.test.ts` — كشف اللغة (عربي، إنجليزي، بولندي).
- `tests/i18n.test.ts` — صيغ الجمع العربي (١ / ٢ / ٣-١٠ / ١١+)، الأرقام العربية، نصوص الواجهة.
- `tests/schemas.test.ts` — مخططات Zod، تنضيف JSON من الموديل، سلامة بيانات المثال.
- `tests/prompts.test.ts` — برومبتات الترجمة والخلاصة والملاحظات (القواعد اللي مينفعش تتشال).
- `tests/client.test.ts` — شكل الطلب لكل مزوّد، الهيدرز، وتحويل الأخطاء (401 → auth، 429 → rate).
- `tests/run.test.ts` — التحقق من المخطط + محاولة إصلاح واحدة.
- `tests/analyze.test.ts` — خط التحليل كامل، مسار المثال بدون شبكة، رفض التحليل بدون مفتاح.
- `tests/db.test.ts` — الحفظ، الترتيب، الحذف المتسلسل، النسخ الاحتياطي.

---

## ٥. البنية

```
src/
  components/   Layout, ParagraphPair, DigestView, PenPalForm/Picker, ui, Icons
  pages/        Onboarding, Letters, Paste, LetterDetail, Friends, FriendDetail, Write, Settings
  db/           db.ts (Dexie + backup), seed.ts (بيانات المثال)
  ai/           client.ts (Anthropic/Gemini/Proxy), run.ts (تحقق + إصلاح), analyze.ts (الخط)
  ai/prompts/   translate.ts, digest.ts, observations.ts
  lib/          types, i18n, lang, text, demo
  hooks/        useSettings
tests/          ٩ ملفات Vitest
public/         manifest, sw.js, icons, fonts (Cairo)
```

---

## ٦. النشر

**GitHub Pages:** المشروع مبني على `base: '/hibr/'`، فمحتاج repo اسمه `hibr`:

```bash
npm run build
cd dist && git init && git add -A && git commit -m "build"
git branch -M gh-pages
git remote add origin https://github.com/<user>/hibr.git
git push -u origin gh-pages
# بعدها: Settings → Pages → Branch: gh-pages / (root)
```

**Netlify / Vercel:** Build command `npm run build`، Output `dist`. على دومين لوحده غيّر `base` لـ `'/'` الأول.

---

## ٧. حدود معروفة

- الترجمة والخلاصة محتاجين مفتاح API شغال وموديل متاح لحسابك؛ مسار المزوّد الحقيقي محتاج مفتاحك إنت (مش موجود معايا).
- المثال بيشتغل بدون مفتاح لأنه بيستخدم تحليل محفوظ مسبقًا، مش نداء موديل.
- وضع المفتاح في المتصفح مناسب للاستخدام الشخصي (BYOK). للاستخدام الجماعي استخدم الوسيط.
- استيراد النسخة الاحتياطية بيدمج البيانات، مش بيستبدلها.
