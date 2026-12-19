import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
}) {
  const Tag = as;
  return <Tag className={`card ${className}`}>{children}</Tag>;
}

export function PageHeader({
  title,
  subtitle,
  action,
  back,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <header className="mb-4 mt-1 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {back}
          <h1 className="truncate text-[22px] font-bold tracking-tight text-ink-800 dark:text-paper-50">
            {title}
          </h1>
        </div>
        {subtitle ? (
          <p className="mt-0.5 text-[13px] text-ink-500 dark:text-ink-400">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </header>
  );
}

export function SectionTitle({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <h2 className="mb-2 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
      {children}
      {typeof count === 'number' ? (
        <span className="rounded-full bg-paper-200 px-1.5 text-[11px] font-bold text-ink-600 dark:bg-ink-700 dark:text-paper-200">
          {count}
        </span>
      ) : null}
    </h2>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      {icon ? <div className="text-seal">{icon}</div> : null}
      <h2 className="text-[17px] font-bold text-ink-800 dark:text-paper-50">{title}</h2>
      {body ? (
        <p className="max-w-sm text-[14px] leading-relaxed text-ink-500 dark:text-ink-400">{body}</p>
      ) : null}
      {action}
    </div>
  );
}

export function ErrorNote({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-seal/30 bg-seal/10 px-3.5 py-3 text-[13px] leading-relaxed text-seal dark:text-[#e8b79c]">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <path d="M12 4 2.8 20h18.4z" strokeLinejoin="round" />
            <path d="M12 10v4.5M12 17.5h.01" strokeLinecap="round" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p>{message}</p>
          {action ? <div className="mt-2">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'seal' | 'ink' }) {
  const tones: Record<string, string> = {
    default: '',
    seal: 'border-seal/30 bg-seal/10 text-seal dark:text-[#e8b79c]',
    ink: 'border-ink-500/25 bg-ink-500/10 text-ink-600 dark:text-paper-200',
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

export function Divider() {
  return <div className="my-4 h-px w-full bg-paper-200 dark:bg-ink-700" />;
}
