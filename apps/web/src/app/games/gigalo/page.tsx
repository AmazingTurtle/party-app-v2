import { Construction } from 'lucide-react';
import { GameStage } from '@/_components/game-stage/game-stage';
import { RouteTint } from '@/_components/route-tint/route-tint';

export default function GigaloPage() {
  return (
    <>
      <RouteTint darkColor="#ff3b30" lightColor="#ffc9c4" />
      <GameStage gameId="gigalo">
        <div className="status-panel status-panel--embedded stagger">
          <span className="status-panel__icon">
            <Construction aria-hidden="true" />
          </span>
          <span className="status-panel__tube" aria-hidden="true" />
          <p className="status-panel__lead">
            Das Spiel Gigalo gibt es leider noch nicht.
          </p>
        </div>
      </GameStage>
    </>
  );
}
