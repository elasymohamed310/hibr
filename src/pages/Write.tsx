import { Link } from 'react-router-dom';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card } from '../components/ui';
import { IconCheck, IconPen } from '../components/Icons';

const STEPS = [
  { ar: 'لصق الرسالة واختيار الصديق', en: 'Paste the letter, choose the pen pal' },
  { ar: 'ترجمة مصرية مقسمة فقرات، جنب بعض مع الأصل', en: 'Egyptian translation split by idea, side by side' },
  { ar: 'خلاصة: أسئلة، أخبار، أسماء، روابط، مشاعر بدليل', en: 'Digest: questions, news, names, links, emotions with evidence' },
  { ar: 'حفظ محلي ويفتح بدون إنترنت', en: 'Saved locally and readable offline' },
  { ar: 'أصدقاء وملفاتهم الأساسية', en: 'Friends and their basic files' },
];

const NEXT = [
  { ar: 'أسئلة الرد (٦ أسئلة بالعربي)', en: 'Reply interview (six questions)' },
  { ar: 'مسودة بصوتك: هيكل أو كاملة + ترجمة عكسية', en: 'Draft in your voice: skeleton or full, plus back-translation' },
  { ar: 'مراجع الرد قبل ما تنسخ', en: 'Reply checker before you copy' },
];

export function WritePage() {
  const { t, lang } = useSettings();

  return (
    <div>
      <PageHeader title={t('write.title')} subtitle={t('write.soon')} />

      <Card className="mb-3 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-seal/10 text-seal">
            <IconPen className="h-5 w-5" />
          </span>
          <p className="text-[15px] font-bold text-ink-800 dark:text-paper-50">{t('write.soon')}</p>
        </div>
        <p className="text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400">
          {t('write.body')}
        </p>
        <div className="mt-4 flex gap-2">
          <Link to="/letters" className="btn btn-ghost flex-1 text-[13px]">
            {t('nav.letters')}
          </Link>
          <Link to="/paste" className="btn btn-primary flex-1 text-[13px]">
            {t('letters.paste')}
          </Link>
        </div>
      </Card>

      <Card className="mb-3 p-4">
        <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('settings.phases')}
        </p>
        <ul className="space-y-1.5">
          {STEPS.map((step) => (
            <li key={step.en} className="flex items-start gap-2 text-[13.5px] text-ink-700 dark:text-paper-100">
              <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />
              {lang === 'ar' ? step.ar : step.en}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-4">
        <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {lang === 'ar' ? 'اللي جاي' : 'Next'}
        </p>
        <ul className="space-y-1.5">
          {NEXT.map((step) => (
            <li key={step.en} className="flex items-start gap-2 text-[13.5px] text-ink-500 dark:text-ink-400">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full border border-ink-400" />
              {lang === 'ar' ? step.ar : step.en}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
