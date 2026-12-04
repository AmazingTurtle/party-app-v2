import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { RouteTint } from '@/_components/route-tint/route-tint';

export default function OfflinePage() {
  return (
    <main className="status-main">
      <RouteTint darkColor="#5a6b8c" lightColor="#d6dcf0" />
      <div className="status-panel status-panel--offline stagger">
        <span className="status-panel__icon">
          <WifiOff aria-hidden="true" />
        </span>
        <span className="status-panel__tube" aria-hidden="true" />
        <h1>Du bist gerade offline</h1>
        <p>
          Bereits geladene Spiele funktionieren weiterhin. Für neue Inhalte
          brauchst du wieder eine Internetverbindung.
        </p>
        <Link className="button button--lg" href="/">
          Zur Startseite
        </Link>
      </div>
    </main>
  );
}
