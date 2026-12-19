const strings = {
  'app.name': ['حبر', 'Hibr'],
  'app.tagline': ['مساعد الرسائل البطيئة', 'A helper for slow letters'],
  'nav.letters': ['الرسائل', 'Letters'],
  'nav.friends': ['الأصدقاء', 'Friends'],
  'nav.write': ['كتابة', 'Write'],
  'nav.settings': ['الإعدادات', 'Settings'],

  'common.back': ['رجوع', 'Back'],
  'common.cancel': ['إلغاء', 'Cancel'],
  'common.save': ['حفظ', 'Save'],
  'common.delete': ['حذف', 'Delete'],
  'common.retry': ['جرّب تاني', 'Try again'],
  'common.close': ['تمام', 'Close'],
  'common.loading': ['لحظة…', 'One moment…'],
  'common.copy': ['نسخ', 'Copy'],
  'common.copied': ['اتنسخ', 'Copied'],
  'common.words': ['كلمة', 'words'],
  'common.optional': ['اختياري', 'optional'],
  'common.days': ['يوم', 'days'],
  'common.today': ['النهاردة', 'today'],
  'common.yesterday': ['امبارح', 'yesterday'],
  'common.demo': ['مثال', 'Demo'],

  'onboard.title': ['قبل ما تبدأ، اعرف إيه اللي بيحصل', 'Before you start: what happens to your letters'],
  'onboard.local.title': ['كل حاجة محفوظة عندك', 'Everything stays on your device'],
  'onboard.local.body': [
    'الرسايل والترجمات والخلاصات وملفات الأصدقاء بتتخزن في IndexedDB على جهازك. مفيش حساب، ومفيش سيرفر بيحفظ حاجة.',
    'Letters, translations, digests and pen-pal files are stored in IndexedDB on this device. No account, no server keeps a copy.',
  ],
  'onboard.api.title': ['اللي بيتبعت للـ API وقت التحليل بس', 'What is sent to the API, only while analysing'],
  'onboard.api.body': [
    'نص الرسالة اللي بتلصقها، واسم الصديق وبلده (لو كتبتهم). مش بيتبعت الأرشيف ولا الرسايل القديمة، ومفيش تحليلات أو تتبع.',
    'The letter text you paste, plus the pen pal name and country you entered. Never your archive or older letters. No analytics, no tracking.',
  ],
  'onboard.key.title': ['مفتاحك إنت', 'Your own key'],
  'onboard.key.body': [
    'المفتاح بيتخزن محليًا على جهازك، وبيروح لمزوّد الخدمة اللي تختاره وقت الطلب. مش بيتبعت لأي حد تاني.',
    'The key is stored locally on this device and goes only to the provider you choose, at request time. It is never sent anywhere else.',
  ],
  'onboard.demo': ['شوف مثال بدون مفتاح', 'Explore the demo without a key'],
  'onboard.start': ['فهمت، يلا نبدأ', 'Got it, let’s start'],
  'onboard.openSettings': ['أضف مفتاحي', 'Add my key'],

  'letters.title': ['الرسائل', 'Letters'],
  'letters.empty.title': ['لسه مفيش رسايل', 'No letters yet'],
  'letters.empty.body': [
    'الصق أول رسالة جاتلك وهنترجمها ونطلع منها الأسئلة والتفاصيل المهمة.',
    'Paste the first letter you received and we will translate it and pull out the questions and details that matter.',
  ],
  'letters.paste': ['الصق رسالة', 'Paste a letter'],
  'letters.start': ['ابدأ برسالة', 'Start a letter'],
  'letters.draft': ['مسودة محفوظة', 'Saved draft'],
  'letters.waiting': ['مستني رد', 'Waiting for a reply'],
  'letters.replied': ['وصل الرد', 'Reply arrived'],
  'letters.startHint': [
    'إنت اللي بتبدأ؟ اكتب أول رسالة واحفظها، ولما يرد الصديق الصق ردّه هنا.',
    'Starting the exchange yourself? Write the first letter, then paste their reply here when it arrives.',
  ],
  'letters.lastFrom': ['آخر رسالة من {n} يوم', 'Last letter {n} days ago'],
  'letters.from': ['من', 'From'],
  'letters.to': ['إلى', 'To'],
  'letters.out': ['رسالة منك', 'Your letter'],
  'letters.questions': ['{n} سؤال', '{n} questions'],
  'letters.newest': ['الأحدث', 'Newest'],

  'paste.title': ['رسالة جديدة', 'New letter'],
  'paste.letter': ['نص الرسالة', 'The letter'],
  'paste.placeholder': [
    'الصق الرسالة هنا زي ما هي…',
    'Paste the letter here, exactly as you got it…',
  ],
  'paste.detected': ['اللغة: {lang}', 'Language: {lang}'],
  'paste.penpal': ['الصديق', 'Pen pal'],
  'paste.choose': ['اختار صديق', 'Choose a pen pal'],
  'paste.newPenPal': ['صديق جديد', 'New pen pal'],
  'paste.name': ['الاسم', 'Name'],
  'paste.country': ['البلد', 'Country'],
  'paste.lang': ['لغة المراسلة', 'Correspondence language'],
  'paste.createPenPal': ['أضف الصديق', 'Add pen pal'],
  'paste.analyse': ['حلّل الرسالة', 'Analyse the letter'],
  'paste.demoFill': ['جرّب برسالة مثال', 'Try a sample letter'],
  'paste.needText': ['اكتب أو الصق الرسالة الأول', 'Paste the letter first'],
  'paste.needPenPal': ['اختار صديق أو أضف واحد جديد', 'Choose or add a pen pal'],
  'paste.step.translate': ['بنترجم ونقسم فقرات', 'Translating and splitting paragraphs'],
  'paste.step.digest': ['بنطلع الأسئلة والتفاصيل', 'Extracting questions and details'],
  'paste.done': ['خلصنا', 'Done'],
  'paste.noKey': [
    'محتاج مفتاح API الأول. افتح الإعدادات وحط مفتاحك، أو جرّب المثال الجاهز بدون مفتاح.',
    'You need an API key first. Open Settings and add your key, or try the built-in demo without one.',
  ],

  'letter.translation': ['الترجمة', 'Translation'],
  'letter.digest': ['الخلاصة', 'Digest'],
  'letter.original': ['الأصل', 'Original'],
  'letter.sideBySide': ['جنب بعض', 'Side by side'],
  'letter.arabicOnly': ['عربي بس', 'Arabic only'],
  'letter.simpler': ['ترجمة أبسط', 'Simpler'],
  'letter.closer': ['أقرب للأصل', 'Closer to original'],
  'letter.level.normal': ['ترجمة عادية', 'Normal'],
  'letter.level.simpler': ['أبسط', 'Simpler'],
  'letter.level.closer': ['أقرب للأصل', 'Closer'],
  'letter.notes': ['ملاحظات على الترجمة', 'Translation notes'],
  'letter.analysing': ['بنعمل الترجمة…', 'Translating…'],
  'letter.readingMode': ['قراءة مريحة', 'Comfortable reading'],
  'letter.yourWords': ['كلامك إنت', 'Your own words'],
  'letter.copyLetter': ['انسخ رسالتك', 'Copy your letter'],
  'letter.draftTitle': ['مسودة محفوظة على جهازك', 'Saved on this device as a draft'],
  'letter.draftBody': [
    'النسخ لوحده مش إرسال. علّم الرسالة لما تبعتها فعلاً من عندك، وساعتها بس تبقى «مستني رد».',
    'Copying is not sending. Mark the letter once you have actually sent it, and only then does it become “waiting for a reply”.',
  ],
  'letter.markSent': ['علّم إنها اتبعتت', 'Mark as sent'],
  'letter.sentOn': ['اتبعتت في {date}', 'Sent on {date}'],
  'letter.unmarkSent': ['رجّعها مسودة', 'Back to draft'],

  'thread.title': ['المحادثة', 'The exchange'],
  'thread.you': ['إنت', 'You'],
  'thread.replyTitle': ['وصل الرد؟', 'Did the reply arrive?'],
  'thread.replyBody': [
    'لما يرد، الصق ردّه هنا. هنترجمه ونطلع منه الأسئلة والتفاصيل.',
    'When the reply arrives, paste it here. We translate it and pull out the questions and details.',
  ],
  'thread.pasteReply': ['الصق رد الصديق', 'Paste their reply'],
  'thread.replyPlaceholder': ['الصق رد الصديق هنا زي ما هو…', 'Paste their reply here, exactly as it came…'],
  'thread.analyseReply': ['حلّل الرد', 'Analyse the reply'],
  'thread.isReply': ['ده رد على رسالتك', 'This replies to your letter'],
  'thread.openRoot': ['شوف الرسالة اللي بدأت بيها', 'See the letter you started with'],

  'digest.questions': ['الأسئلة اللي اتسألتها', 'Questions asked of you'],
  'digest.answered': ['اتجاوب', 'Answered'],
  'digest.unanswered': ['لم يُجَب', 'Not yet answered'],
  'digest.news': ['أخبار شاركتها', 'News they shared'],
  'digest.details': ['أسماء وتفاصيل', 'Names and details'],
  'digest.links': ['روابط وطلبات', 'Links and requests'],
  'digest.emotions': ['مشاعر ظاهرة', 'Emotions shown'],
  'digest.evidence': ['الدليل', 'Evidence'],
  'digest.empty': ['مفيش حاجة هنا في الرسالة دي', 'Nothing here in this letter'],
  'digest.type.pet': ['حيوان أليف', 'Pet'],
  'digest.type.song': ['أغنية', 'Song'],
  'digest.type.book': ['كتاب', 'Book'],
  'digest.type.place': ['مكان', 'Place'],
  'digest.type.person': ['شخص', 'Person'],
  'digest.type.study': ['دراسة', 'Study'],
  'digest.type.work': ['شغل', 'Work'],
  'digest.type.other': ['حاجة تانية', 'Other'],

  'friends.title': ['الأصدقاء', 'Friends'],
  'friends.empty': ['لسه مضفتش حد. أضف صديق مراسلة من صفحة اللصق.', 'No one added yet. Add a pen pal from the paste screen.'],
  'friends.letters': ['{n} رسالة', '{n} letters'],
  'friends.add': ['أضف صديق', 'Add a pen pal'],
  'friends.none': ['مفيش رسايل', 'No letters'],
  'friends.profileNext': [
    'ملف الصديق الكامل (تفاصيل، حدود، خط زمني، ملاحظات) جاي في المرحلة ٣.',
    'The full pen-pal profile (details, boundaries, timeline, observations) arrives in phase 3.',
  ],

  'start.title': ['ابدأ برسالة', 'Start a letter'],
  'start.subtitle': ['إنت اللي بتكتب الأول. لما يرد، نبدأ التحليل.', 'You write first. When they answer, the analysis starts.'],
  'start.letter': ['رسالتك', 'Your letter'],
  'start.placeholder': ['اكتب رسالتك هنا بصوتك…', 'Write your letter here, in your own words…'],
  'start.save': ['احفظ الرسالة', 'Save the letter'],
  'start.needText': ['اكتب الرسالة الأول', 'Write the letter first'],
  'start.noSend': [
    'حبر مش بيبعت حاجة بنفسه. بتنسخ الرسالة وتـبعتها إنت (Slowly أو أي مكان تاني).',
    'Hibr never sends anything itself. You copy the letter and send it yourself (Slowly or anywhere else).',
  ],
  'start.how.title': ['إزاي بتمشي', 'How it works'],
  'start.how.1': ['تكتب أول رسالة وتحفظها مع الصديق.', 'You write the first letter and save it with the pen pal.'],
  'start.how.2': ['تنسخها وتـبعتها إنت.', 'You copy it and send it yourself.'],
  'start.how.3': [
    'لما يرد، تلصق ردّه في نفس المراسلة، وساعتها تبدأ الترجمة والخلاصة.',
    'When the reply arrives, you paste it into the same exchange, and then the translation and digest start.',
  ],
  'start.next': [
    'المرحلة الجاية: أسئلة الرد ومسودة بصوتك ومراجعة قبل النسخ.',
    'Next: the reply interview, a draft in your own voice, and a checker before you copy.',
  ],

  'settings.title': ['الإعدادات', 'Settings'],
  'settings.ai': ['مزوّد الذكاء الاصطناعي', 'AI provider'],
  'settings.provider': ['المزوّد', 'Provider'],
  'settings.key': ['مفتاح الـ API', 'API key'],
  'settings.keyHint': [
    'بيتخزن على جهازك بس. لو استخدمت مزوّد مش متأكد منه، اعمله مفتاح مخصص للتطبيق.',
    'Stored on this device only. Use a key dedicated to this app.',
  ],
  'settings.model': ['الموديل', 'Model'],
  'settings.proxy': ['رابط الوسيط', 'Proxy URL'],
  'settings.proxyHint': [
    'وسيط صغير بيحتفظ بالمفتاح بعيد عن المتصفح (مثال Cloudflare Worker في الـ README).',
    'A tiny proxy that keeps the key off the browser (Cloudflare Worker example in the README).',
  ],
  'settings.test': ['اختبر الاتصال', 'Test connection'],
  'settings.testing': ['بنختبر…', 'Testing…'],
  'settings.testOk': ['الاتصال شغال ✅', 'Connection works ✅'],
  'settings.testFail': ['الاتصال مش شغال', 'Connection failed'],
  'settings.save': ['حفظ الإعدادات', 'Save settings'],
  'settings.saved': ['اتحفظ', 'Saved'],
  'settings.look': ['الشكل واللغة', 'Look and language'],
  'settings.uiLang': ['لغة الواجهة', 'Interface language'],
  'settings.theme': ['الثيم', 'Theme'],
  'settings.theme.paper': ['ورق', 'Paper'],
  'settings.theme.dark': ['حبر غامق', 'Dark ink'],
  'settings.privacy': ['الخصوصية', 'Privacy'],
  'settings.privacyBody': [
    'الرسايل والأصدقاء والترجمات محليين على جهازك. وقت التحليل بيتبعت نص الرسالة (واسم الصديق وبلده) لمزوّد الـ AI اللي تختاره. مفيش تحليلات ولا سيرفر بيحفظ.',
    'Letters, friends and translations live on your device. When analysing, the letter text (plus the pen pal name and country) goes to the AI provider you chose. No analytics, no server copy.',
  ],
  'settings.data': ['البيانات', 'Your data'],
  'settings.export': ['نزّل نسخة احتياطية (JSON)', 'Download a backup (JSON)'],
  'settings.import': ['استورد نسخة احتياطية', 'Restore a backup'],
  'settings.clear': ['امسح كل حاجة', 'Delete everything'],
  'settings.clearConfirm': [
    'هيتشال كل حاجة من على الجهاز: الرسايل، الترجمات، الخلاصات، الأصدقاء، والمفتاح. مفيش رجوع بعد كده.',
    'This removes everything on this device: letters, translations, digests, pen pals and the key. It cannot be undone.',
  ],
  'settings.clearDone': ['اتمسح كله', 'Everything deleted'],
  'settings.phases': ['حالة المراحل', 'Phase status'],
  'settings.demoData': [
    'في رسايل مثال محفوظة عشان تجرب بدون مفتاح. امسح كل حاجة لو مش عايزها.',
    'Sample letters are saved so you can explore without a key. Delete everything if you do not want them.',
  ],
  'settings.needKey': ['حط مفتاح الـ API الأول', 'Add an API key first'],
  'settings.keySaved': ['المفتاح محفوظ', 'Key saved'],

  'error.auth': ['المفتاح مرفوض. راجع المفتاح في الإعدادات.', 'The key was rejected. Check it in Settings.'],
  'error.rate': ['المزوّد مشغول أو وصلت حد الاستخدام. جرّب بعد شوية.', 'The provider is busy or you hit a rate limit. Try again shortly.'],
  'error.network': ['الشبكة مش متاحة. اتأكد من الإنترنت وجرّب تاني.', 'Network unavailable. Check your connection and retry.'],
  'error.format': ['الرد من الموديل مش بالمخطط المطلوب. جرّب تاني.', 'The model’s reply did not match the schema. Try again.'],
  'error.config': ['الإعدادات ناقصة.', 'Settings are incomplete.'],
  'error.unknown': ['حصلت مشكلة غير متوقعة.', 'Something unexpected went wrong.'],
} as const;

export type TKey = keyof typeof strings;
export type UiLang = 'ar' | 'en';

export function translate(lang: UiLang, key: TKey, vars?: Record<string, string | number>): string {
  const entry = strings[key];
  let out: string = entry[lang === 'ar' ? 0 : 1];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      out = out.split(`{${k}}`).join(String(v));
    }
  }
  return out;
}

export const LANG_LABELS: Record<string, { ar: string; en: string }> = {
  en: { ar: 'إنجليزي', en: 'English' },
  ar: { ar: 'عربي', en: 'Arabic' },
  pl: { ar: 'بولندي', en: 'Polish' },
  de: { ar: 'ألماني', en: 'German' },
  fr: { ar: 'فرنسي', en: 'French' },
  es: { ar: 'إسباني', en: 'Spanish' },
  it: { ar: 'إيطالي', en: 'Italian' },
  tr: { ar: 'تركي', en: 'Turkish' },
  pt: { ar: 'برتغالي', en: 'Portuguese' },
  ru: { ar: 'روسي', en: 'Russian' },
  ja: { ar: 'ياباني', en: 'Japanese' },
  zh: { ar: 'صيني', en: 'Chinese' },
  unknown: { ar: 'مش معروف', en: 'Unknown' },
};

export function langLabel(code: string, lang: UiLang): string {
  const raw = (code || '').trim().toLowerCase();
  if (!raw || raw === 'unknown') return LANG_LABELS.unknown[lang];
  const key = raw.slice(0, 2);
  return LANG_LABELS[key]?.[lang] ?? code;
}

/** Arabic-Indic digits in the Arabic UI, Latin digits in English. */
export function fmtNum(n: number, lang: UiLang): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB').format(n);
}

type PluralKind = 'questions' | 'letters' | 'days' | 'words';

/**
 * Arabic counts do not take a plain number plus noun: 1, 2, 3-10 and 11+ each
 * need their own form. Getting this wrong is the first thing a native reader
 * notices, so every count in the UI goes through here.
 */
export function pluralLabel(kind: PluralKind, n: number, lang: UiLang): string {
  const digits = fmtNum(n, lang);
  if (lang === 'en') {
    switch (kind) {
      case 'questions':
        return `${digits} ${n === 1 ? 'question' : 'questions'}`;
      case 'letters':
        return `${digits} ${n === 1 ? 'letter' : 'letters'}`;
      case 'days':
        return `${digits} ${n === 1 ? 'day' : 'days'}`;
      case 'words':
        return `${digits} ${n === 1 ? 'word' : 'words'}`;
    }
  }
  switch (kind) {
    case 'questions':
      if (n === 1) return 'سؤال واحد';
      if (n === 2) return 'سؤالين';
      if (n >= 3 && n <= 10) return `${digits} أسئلة`;
      return `${digits} سؤال`;
    case 'letters':
      if (n === 1) return 'رسالة واحدة';
      if (n === 2) return 'رسالتين';
      if (n >= 3 && n <= 10) return `${digits} رسائل`;
      return `${digits} رسالة`;
    case 'days':
      if (n === 1) return 'يوم واحد';
      if (n === 2) return 'يومين';
      if (n >= 3 && n <= 10) return `${digits} أيام`;
      return `${digits} يوم`;
    case 'words':
      if (n === 1) return 'كلمة واحدة';
      if (n === 2) return 'كلمتين';
      if (n >= 3 && n <= 10) return `${digits} كلمات`;
      return `${digits} كلمة`;
  }
}

/** "من ٣ أيام" / "3 days ago" as one phrase, used on letter and friend cards. */
export function sincePhrase(n: number, lang: UiLang): string {
  if (n === 0) return lang === 'ar' ? 'النهاردة' : 'today';
  return lang === 'ar' ? `من ${pluralLabel('days', n, lang)}` : `${pluralLabel('days', n, lang)} ago`;
}

/** The calm "when was the last letter" line: information, never a red counter. */
export function lastLetterPhrase(n: number, lang: UiLang): string {
  if (lang === 'ar') return `آخر رسالة ${sincePhrase(n, lang)}`;
  return n === 0 ? 'Last letter: today' : `Last letter: ${sincePhrase(n, lang)}`;
}
