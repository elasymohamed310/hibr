import { useSettings } from '../hooks/useSettings';
import { IconPen } from '../components/Icons';

export function Onboarding() {
  const { t, update } = useSettings();

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-page flex-col justify-center px-5 py-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink-700 text-paper-50 dark:bg-ink-400 dark:text-ink-900">
          <IconPen className="h-6 w-6" />
        </div>
        <div>
          <p className="text-[20px] font-bold leading-tight text-ink-800 dark:text-paper-50">
            {t('app.name')}
          </p>
          <p className="text-[13px] text-ink-500 dark:text-ink-400">{t('app.tagline')}</p>
        </div>
      </div>

      <h1 className="mb-4 text-[24px] font-bold leading-snug text-ink-800 dark:text-paper-50">
        {t('onboard.title')}
      </h1>

      <div className="space-y-3">
        {(['local', 'api', 'key'] as const).map((key) => (
          <section key={key} className="card p-4">
            <h2 className="mb-1 text-[15px] font-bold text-ink-800 dark:text-paper-50">
              {t(`onboard.${key}.title` as never)}
            </h2>
            <p className="text-[14px] leading-relaxed text-ink-500 dark:text-ink-400">
              {t(`onboard.${key}.body` as never)}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <button
          type="button"
          className="btn btn-primary w-full py-3"
          onClick={() => void update({ onboarded: true })}
        >
          {t('onboard.start')}
        </button>
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={() => void update({ onboarded: true })}
        >
          {t('onboard.demo')}
        </button>
      </div>
    </div>
  );
}
