import type { Metadata } from 'next';
import { GameLink } from '@/_components/launcher/game-link';
import { RouteTint } from '@/_components/route-tint/route-tint';
import { publishedGameIds } from '@/games/game-catalog';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <>
      <RouteTint darkColor="#7c4dff" lightColor="#e6b8ff" />
      <section className="launcher" aria-labelledby="launcher-heading">
        <div className="launcher__hero">
          <p className="launcher__eyebrow">
            <span className="launcher__live-dot" aria-hidden="true" />
            Partyspiele
            <span className="launcher__equalizer" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
          </p>
          <h1 id="launcher-heading" className="launcher__title">
            Wähle ein{' '}
            <span className="launcher__title-accent gradient-text--brand">
              Spiel
            </span>
          </h1>
        </div>
        <div className="launcher__grid">
          {publishedGameIds.map((gameId) => (
            <GameLink key={gameId} gameId={gameId} />
          ))}
        </div>
      </section>
    </>
  );
}
