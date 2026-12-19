import { useEffect, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider, useSettings } from './hooks/useSettings';
import { seedDemoData } from './db/seed';
import { Layout } from './components/Layout';
import { Onboarding } from './pages/Onboarding';
import { LettersPage } from './pages/Letters';
import { PastePage } from './pages/Paste';
import { LetterDetailPage } from './pages/LetterDetail';
import { FriendsPage } from './pages/Friends';
import { FriendDetailPage } from './pages/FriendDetail';
import { WritePage } from './pages/Write';
import { SettingsPage } from './pages/Settings';
import { Spinner } from './components/ui';

function Shell() {
  const { settings, ready, update, t } = useSettings();
  const seeding = useRef(false);

  useEffect(() => {
    if (!ready || settings.seeded || seeding.current) return;
    seeding.current = true;
    void seedDemoData()
      .then(() => update({ seeded: true }))
      .catch(() => {
        seeding.current = false;
      });
  }, [ready, settings.seeded, update]);

  if (!ready) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 text-ink-500 dark:text-ink-400">
        <Spinner className="h-6 w-6" />
        <p className="text-[13px]">{t('app.name')}</p>
      </div>
    );
  }

  if (!settings.onboarded) return <Onboarding />;

  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/letters" element={<LettersPage />} />
          <Route path="/paste" element={<PastePage />} />
          <Route path="/letter/:id" element={<LetterDetailPage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/friends/:id" element={<FriendDetailPage />} />
          <Route path="/write" element={<WritePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/letters" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  );
}
