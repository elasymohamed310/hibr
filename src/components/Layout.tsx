import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSettings } from '../hooks/useSettings';
import { IconFriends, IconLetters, IconPen, IconSettings } from './Icons';

const TABS = [
  { to: '/letters', key: 'nav.letters' as const, Icon: IconLetters },
  { to: '/friends', key: 'nav.friends' as const, Icon: IconFriends },
  { to: '/write', key: 'nav.write' as const, Icon: IconPen },
  { to: '/settings', key: 'nav.settings' as const, Icon: IconSettings },
];

export function Layout() {
  const { t } = useSettings();
  const { pathname } = useLocation();

  // Opening a letter should start at its top, not at the scroll position of
  // the screen you came from.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] pb-24">
      <div className="mx-auto w-full max-w-page px-4 pb-6 pt-3">
        <Outlet />
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-paper-200 bg-paper-50/95 backdrop-blur dark:border-ink-700 dark:bg-ink-900/95"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label={t('app.name')}
      >
        <div className="mx-auto flex w-full max-w-page items-stretch px-1">
          {TABS.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  'flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition',
                  isActive
                    ? 'text-ink-700 dark:text-paper-50'
                    : 'text-ink-400 hover:text-ink-600 dark:text-ink-400 dark:hover:text-paper-200',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={
                      isActive
                        ? 'rounded-lg bg-ink-700/10 p-1 dark:bg-paper-50/10'
                        : 'rounded-lg p-1'
                    }
                  >
                    <Icon className="h-[22px] w-[22px]" />
                  </span>
                  {t(key)}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
