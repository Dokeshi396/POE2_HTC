import React, { Suspense, lazy } from 'react';
import { Toaster } from './components/ui/toaster';
import EngineLab from './features/engine/EngineLab';
import { version } from '../package.json';
import { useIsGuide } from './lib/guideRoute';
import LeagueNotice from './features/engine/LeagueNotice';
import notices from '../data/notice.json';

// The guide is loaded only when opened. The crafting workspace stays mounted underneath it so a
// long-running solve and the user's current work are not discarded while they read.
const GuidePage = lazy(() => import('./features/guide/GuidePage'));

export default function App() {
  const showGuide = useIsGuide();

  return (
    <div className="min-h-screen text-foreground bg-background">
      <header className="border-b border-border bg-gradient-to-r from-[oklch(0.20_0_0)] to-[oklch(0.24_0_0)]">
        <div className="container flex items-center justify-between gap-3 py-2.5 px-3 sm:px-4">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">EXILE CRAFT</h1>
            <p className="hidden sm:block text-[10px] sm:text-xs text-muted-foreground">
              Path of Exile 2 · Crafting workspace
            </p>
          </div>
          <span
            className="shrink-0 rounded-md border border-border/70 bg-background/40 px-2 py-1 font-mono text-[11px] text-muted-foreground"
            aria-label={`Application version ${version}`}
            title={`Version ${version}`}
          >
            v{version}
          </span>
        </div>
      </header>

      <main className="container py-3 sm:py-4 px-3 sm:px-4 space-y-3">
        {/* Current game notices stay visible: they can affect crafting assumptions and data freshness. */}
        <LeagueNotice />
        <LeagueNotice notice={notices.update} />

        {showGuide && (
          <Suspense fallback={<p className="text-xs text-muted-foreground">Loading the guide…</p>}>
            <GuidePage />
          </Suspense>
        )}

        {/* Keep the workspace mounted while the guide is open. A solve can take minutes, and its
            state belongs to EngineLab; unmounting it would discard the player's work. */}
        <div hidden={showGuide} className={showGuide ? 'hidden' : undefined}>
          <EngineLab />
        </div>
      </main>

      <Toaster />
    </div>
  );
}
