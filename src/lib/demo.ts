import type { Digest, Letter, PenPal, Translation } from './types';

/**
 * The bundled demo: one invented pen pal and two invented letters, with the
 * translation and digest saved in the app itself. Every person, place and
 * event here is fictional, so the whole phase-1 flow can be explored with no
 * API key and no network.
 */

export const DEMO_PEN_PAL: PenPal = {
  id: 'penpal_demo_marta',
  name: 'Marta Kowalska',
  country: 'بولندا',
  nativeLang: 'en',
  notes: [],
  facts: [],
  boundaries: [],
  interests: [],
  createdAt: '2026-10-28T09:00:00.000Z',
  demo: true,
};

const LETTER_ONE_TEXT = `Dear Sam,

Winter finally arrived in Warsaw. Yesterday the whole city turned white in one night, and this morning the trams were late and everyone pretended to be surprised. I love it. I walked to work instead of taking the tram just to hear the snow under my shoes.

Work is new and strange. I started at the university library three weeks ago, in the section with the old maps. My boss is a quiet woman named Pani Ewa, who corrects my posture more than my work. I spend most of the day with paper older than my grandmother, and I keep forgetting to eat lunch.

Mruczek does not approve of the snow. He sits by the radiator and looks at me as if I personally arranged the weather. He is nine years old now, and he has decided that my lap is a public institution.

I have been listening to the playlist you sent me last month, especially the third song, and I want to send you one back. Here it is: https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO — it is all Polish songs from the seventies, my mother's music. The first one, "Krakowski spleen", is the reason I still believe in slow songs.

I also finished a book you would like: "Drive Your Plow Over the Bones of the Dead" by Olga Tokarczuk. It is strange and angry and very funny, and it made me want to live in a forest with animals instead of people.

Three questions for you. How did the move go, is the new flat warmer than the old one? Did you finish the little drawing class you signed up for? And did you listen to the playlist, or did you only save it for later like a good polite person?

My sister is getting married in June, in a small village near Białowieża, and I am already afraid of the dancing. If you ever come to Poland, that is the week to come: forest, cake, and a family that will feed you until you cannot move.

Take your time with the answer. I know your days are long.

Warmly,
Marta`;

const DEMO_OUT_TEXT = `Dear Marta,

Thank you for the playlist. I listened to it on the bus with one earphone in, which is the only way to listen to music when the bus is full of people arguing about football.

You asked about my week. I went to the mountains with two friends who both promised to wake up early and neither did. We walked a lot, cooked badly, and I learned that I am afraid of heights in a very loud way. It was the best week I have had this year.

About the guitar: I found my uncle's old one in a cupboard. It has five strings and a broken case, and I want to learn one song before the year ends. I will not tell you which one, because if I fail you will remember.

How is the library? Does Pani Ewa still correct your posture, or has she moved on to your handwriting?

Write when the snow lets you.

Warmly,
Sam`;

const LETTER_TWO_TEXT = `Dear Sam,

Thank you for the long letter. I read it twice, once quickly on the tram and once slowly at home with tea, which is the correct way.

The thing you wrote about your week in the mountains stayed with me. I do not have good advice, only this: the first week anywhere new is the longest week, and after that the days start to move again.

Nothing big is happening here. Autumn is doing its usual thing: grey mornings, apples everywhere, and my mother calling to ask if I am eating. I am learning to make sourdough, which means I am now a person with a jar of flour on the counter and opinions about it.

One small question: you said you wanted to learn the guitar. Did you start? Even ten minutes a day counts, and I want to hear one chord in your next letter.

Write when you can. No pressure.

Marta`;

const LETTER_ONE_TRANSLATION: Translation = {
  level: 'normal',
  detectedLang: 'en',
  createdAt: '2026-12-16T10:00:00.000Z',
  notes: [
    '«پاني إيڤا»: «پاني» لقب احترام بولندي بيتحط قبل اسم الستات، زي «مدام».',
    '«Krakowski spleen» اسمه معناه «كآبة كراكوف»، وهي أغنية بولندية قديمة.',
  ],
  paragraphs: [
    { original: 'Dear Sam,', arabic: 'عزيزي سام،' },
    {
      original:
        'Winter finally arrived in Warsaw. Yesterday the whole city turned white in one night, and this morning the trams were late and everyone pretended to be surprised. I love it. I walked to work instead of taking the tram just to hear the snow under my shoes.',
      arabic:
        'الشتا وصل وارسو أخيرًا. امبارح المدينة كلها ابيضّت في ليلة واحدة، والصبح الترامات اتأخرت وكل واحد عمل نفسه متفاجئ. أنا بحب ده. مشيت للشغل على رجليا بدل الترام، بس عشان أسمع صوت التلج تحت الجزمة.',
    },
    {
      original:
        'Work is new and strange. I started at the university library three weeks ago, in the section with the old maps. My boss is a quiet woman named Pani Ewa, who corrects my posture more than my work. I spend most of the day with paper older than my grandmother, and I keep forgetting to eat lunch.',
      arabic:
        'الشغل جديد وغريب. بدأت في مكتبة الجامعة من تلات أسابيع، في القسم اللي فيه الخرايط القديمة. مديرتي ست هادية اسمها «پاني إيڤا»، بتصحّح وقفتي أكتر ما بتصحّح شغلي. بقضي معظم اليوم مع ورق أقدم من جدتي، وبنسى آكل.',
    },
    {
      original:
        'Mruczek does not approve of the snow. He sits by the radiator and looks at me as if I personally arranged the weather. He is nine years old now, and he has decided that my lap is a public institution.',
      arabic:
        '«مروتشيك» مش موافق على التلج خالص. بيقعد جنب الدفاية ويبص لي كأني أنا اللي رتّبت الجو بنفسي. بقى عنده تسع سنين، وقرر إن حجري بقى مؤسسة عامة.',
    },
    {
      original:
        'I have been listening to the playlist you sent me last month, especially the third song, and I want to send you one back. Here it is: https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO — it is all Polish songs from the seventies, my mother\'s music. The first one, "Krakowski spleen", is the reason I still believe in slow songs.',
      arabic:
        'بسمع الپلايليست اللي بعتّهالي الشهر اللي فات، خصوصًا التالتة، وعايزة أبعتلك واحدة. أهي: https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO — كلها أغاني بولندية من السبعينات، موسيقى أمي. أول واحدة، «Krakowski spleen»، هي السبب إني لسه مؤمنة بالأغاني الهادية.',
    },
    {
      original:
        'I also finished a book you would like: "Drive Your Plow Over the Bones of the Dead" by Olga Tokarczuk. It is strange and angry and very funny, and it made me want to live in a forest with animals instead of people.',
      arabic:
        'وخلّصت كتاب هيعجبك: «Drive Your Plow Over the Bones of the Dead» لأولجا توكارتشوك. غريب وغضبان ومضحك جدًا، وخلاني أتمنى أعيش في غابة مع الحيوانات بدل الناس.',
    },
    {
      original:
        'Three questions for you. How did the move go, is the new flat warmer than the old one? Did you finish the little drawing class you signed up for? And did you listen to the playlist, or did you only save it for later like a good polite person?',
      arabic:
        'تلات أسئلة ليك. النقلة مشيت إزاي، الشقة الجديدة أدفى من القديمة؟ خلّصت كلاس الرسم الصغير اللي سجلت فيه؟ وسمعت الپلايليست، ولا حفظتها لوقت تاني زي واحد مؤدب؟',
    },
    {
      original:
        'My sister is getting married in June, in a small village near Białowieża, and I am already afraid of the dancing. If you ever come to Poland, that is the week to come: forest, cake, and a family that will feed you until you cannot move.',
      arabic:
        'أختي هتتجوز في يونيو، في قرية صغيرة جنب «بياوڤييجا»، وأنا خايفة من الرقص من دلوقتي. لو ناوي تيجي بولندا في يوم، ده الأسبوع اللي تيجي فيه: غابة، وتورتة، وعيلة هتأكلك لحد ما متعرفش تتحرك.',
    },
    {
      original: 'Take your time with the answer. I know your days are long.',
      arabic: 'خد وقتك في الرد. عارفة إن أيامك طويلة.',
    },
    { original: 'Warmly,\nMarta', arabic: 'بحب،\nمارتا' },
  ],
};

const LETTER_ONE_DIGEST: Digest = {
  questions: [
    { id: 'demo_q1', text: 'النقلة مشيت إزاي؟ الشقة الجديدة أدفى من القديمة؟', answered: false },
    { id: 'demo_q2', text: 'خلّصت كلاس الرسم الصغير اللي سجلت فيه؟', answered: false },
    { id: 'demo_q3', text: 'سمعت الپلايليست ولا حفظتها لوقت تاني؟', answered: true },
  ],
  news: [
    'بدأت شغل جديد في مكتبة الجامعة، قسم الخرايط القديمة، من تلات أسابيع.',
    'الشتا بدأ في وارسو والمدينة اتغطت تلج في ليلة واحدة.',
    'أختها هتتجوز في يونيو في قرية صغيرة جنب بياوڤييجا.',
  ],
  details: [
    { type: 'pet', value: 'مروتشيك (Mruczek) — القطة، عندها ٩ سنين' },
    { type: 'person', value: 'پاني إيڤا (Pani Ewa) — مديرتها في المكتبة' },
    { type: 'work', value: 'مكتبة الجامعة — قسم الخرايط القديمة' },
    { type: 'song', value: 'Krakowski spleen — من پلايليست السبعينات' },
    { type: 'book', value: 'Drive Your Plow Over the Bones of the Dead — Olga Tokarczuk' },
    { type: 'place', value: 'Białowieża — قرية الفرح في يونيو' },
  ],
  links: [
    {
      url: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO',
      purpose: 'پلايليست أغاني بولندية من السبعينات، وعايزة رأيك فيها',
    },
  ],
  emotions: [
    {
      label: 'حماس للشتا',
      evidence: 'I walked to work instead of taking the tram just to hear the snow under my shoes.',
    },
    {
      label: 'حنين لموسيقى أمها',
      evidence: "it is all Polish songs from the seventies, my mother's music.",
    },
    { label: 'قلق خفيف من رقص الفرح', evidence: 'I am already afraid of the dancing.' },
  ],
};

const LETTER_TWO_TRANSLATION: Translation = {
  level: 'normal',
  detectedLang: 'en',
  createdAt: '2026-10-28T09:00:00.000Z',
  notes: ['«sourdough» = عجين مخمر طبيعي، بيتعمل من دقيق ومياه ووقت، مش خميرة جاهزة.'],
  paragraphs: [
    { original: 'Dear Sam,', arabic: 'عزيزي سام،' },
    {
      original:
        'Thank you for the long letter. I read it twice, once quickly on the tram and once slowly at home with tea, which is the correct way.',
      arabic:
        'شكرًا على الرسالة الطويلة. قريتها مرتين: مرة سريع في الترام، ومرة على راحتي في البيت مع شاي، ودي الطريقة الصح.',
    },
    {
      original:
        'The thing you wrote about your week in the mountains stayed with me. I do not have good advice, only this: the first week anywhere new is the longest week, and after that the days start to move again.',
      arabic:
        'اللي كتبته عن أسبوعك في الجبال فضل معايا. مفيش عندي نصيحة حلوة، بس عندي ده: أول أسبوع في أي مكان جديد هو أطول أسبوع، وبعد كده الأيام بتبدأ تتحرك تاني.',
    },
    {
      original:
        'Nothing big is happening here. Autumn is doing its usual thing: grey mornings, apples everywhere, and my mother calling to ask if I am eating. I am learning to make sourdough, which means I am now a person with a jar of flour on the counter and opinions about it.',
      arabic:
        'مفيش حاجة كبيرة بتحصل هنا. الخريف بيعمل شغله المعتاد: صباحات رمادية، وتفاح في كل حتة، وأمي بتتصل تسأل لو باكل. بتعلم أعمل عيش بعجين مخمر طبيعي، ومعنى ده إني بقيت شخص عنده برطمان دقيق على الرخامة ورأي فيه.',
    },
    {
      original:
        'One small question: you said you wanted to learn the guitar. Did you start? Even ten minutes a day counts, and I want to hear one chord in your next letter.',
      arabic:
        'سؤال صغير: قلت إنك عايز تتعلم جيتار. بدأت؟ حتى عشر دقايق في اليوم بتحسب، وعايزة أسمع كورد واحد في رسالتك الجاية.',
    },
    {
      original: 'Write when you can. No pressure.',
      arabic: 'اكتب لما تقدر. مفيش ضغط.',
    },
    { original: 'Marta', arabic: 'مارتا' },
  ],
};

const LETTER_TWO_DIGEST: Digest = {
  questions: [{ id: 'demo2_q1', text: 'بدأت تتعلم جيتار؟', answered: false }],
  news: [
    'بتتعلم تعمل عيش بعجين مخمر طبيعي.',
    'الخريف بدأ: صباحات رمادية وتفاح كتير، وأمها بتتصل تطمن إنها بتاكل.',
  ],
  details: [{ type: 'other', value: 'sourdough — عجين مخمر طبيعي' }],
  links: [],
  emotions: [
    { label: 'مساحة بدون ضغط', evidence: 'Write when you can. No pressure.' },
    {
      label: 'تقدير للرسالة',
      evidence: 'I read it twice, once quickly on the tram and once slowly at home with tea',
    },
  ],
};

export const DEMO_LETTERS: Letter[] = [
  {
    id: 'letter_demo_1',
    penPalId: DEMO_PEN_PAL.id,
    direction: 'in',
    date: '2026-12-16',
    createdAt: '2026-12-16T10:00:00.000Z',
    originalText: LETTER_ONE_TEXT,
    detectedLang: 'en',
    translation: LETTER_ONE_TRANSLATION,
    digest: LETTER_ONE_DIGEST,
    analysisSource: 'demo',
    status: 'analyzed',
    demo: true,
  },
  {
    id: 'letter_demo_2',
    penPalId: DEMO_PEN_PAL.id,
    direction: 'in',
    date: '2026-10-28',
    createdAt: '2026-10-28T09:00:00.000Z',
    originalText: LETTER_TWO_TEXT,
    detectedLang: 'en',
    translation: LETTER_TWO_TRANSLATION,
    digest: LETTER_TWO_DIGEST,
    analysisSource: 'demo',
    status: 'analyzed',
    threadId: 'letter_demo_out_1',
    demo: true,
  },
  {
    // The opening letter of that exchange: Sam wrote first, so it has no
    // translation and no digest until Marta answers.
    id: 'letter_demo_out_1',
    penPalId: DEMO_PEN_PAL.id,
    direction: 'out',
    date: '2026-10-20',
    createdAt: '2026-10-20T09:00:00.000Z',
    originalText: DEMO_OUT_TEXT,
    detectedLang: 'en',
    status: 'draft',
    threadId: 'letter_demo_out_1',
    // Sam sent it outside Hibr, and marked it here; Marta's reply followed.
    sentAt: '2026-10-21T09:00:00.000Z',
    demo: true,
  },
];

export interface DemoAnalysis {
  translation: Translation;
  digest: Digest;
}

function normalise(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

const DEMO_INDEX: Record<string, DemoAnalysis> = Object.fromEntries(
  DEMO_LETTERS.filter((letter) => letter.translation && letter.digest).map((letter) => [
    normalise(letter.originalText),
    { translation: letter.translation as Translation, digest: letter.digest as Digest },
  ]),
);

/** Returns the saved analysis when the pasted text is one of the demo letters. */
export function findDemoAnalysis(normalisedText: string): DemoAnalysis | undefined {
  return DEMO_INDEX[normalisedText];
}

export function demoLetterText(index = 0): string {
  return DEMO_LETTERS[index]?.originalText ?? '';
}
