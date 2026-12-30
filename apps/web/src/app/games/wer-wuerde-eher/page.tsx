'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Pointer, Users } from 'lucide-react';
import { GameStage } from '@/_components/game-stage/game-stage';
import { RouteTint } from '@/_components/route-tint/route-tint';
import { getCaseInsensitiveContentKey } from '@/games/random-pool/random-pool';
import { useSessionRandomPool } from '@/games/random-pool/use-session-random-pool';
import contentJson from './content.json';

type Round =
  | { phase: 'idle' }
  | { phase: 'reading' | 'voting'; prompt: string }
  | { phase: 'counting'; prompt: string; seconds: number };

export default function WerWuerdeEherPage() {
  const draw = useSessionRandomPool(contentJson.questions, {
    getKey: getCaseInsensitiveContentKey,
    id: 'wer-wuerde-eher/questions',
  });
  const [round, setRound] = useState<Round>({ phase: 'idle' });
  const countdownPrompt = round.phase === 'counting' ? round.prompt : undefined;

  useEffect(() => {
    if (countdownPrompt === undefined) {
      return;
    }

    const timer = window.setInterval(() => {
      setRound((currentRound) => {
        if (
          currentRound.phase !== 'counting' ||
          currentRound.prompt !== countdownPrompt
        ) {
          return currentRound;
        }

        return currentRound.seconds === 1
          ? { phase: 'voting', prompt: currentRound.prompt }
          : { ...currentRound, seconds: currentRound.seconds - 1 };
      });
    }, 1_000);

    return () => {
      window.clearInterval(timer);
    };
  }, [countdownPrompt]);

  function handleNext() {
    if (draw !== undefined) {
      setRound({ phase: 'reading', prompt: draw() });
    }
  }

  function handleCountdown() {
    setRound((currentRound) =>
      currentRound.phase === 'reading'
        ? { phase: 'counting', prompt: currentRound.prompt, seconds: 3 }
        : currentRound,
    );
  }

  return (
    <>
      <RouteTint darkColor="#0b93c4" lightColor="#b3ecff" />
      <GameStage gameId="wer-wuerde-eher">
        <div className="wwe stagger" data-phase={round.phase}>
          <p className="wwe__hint">
            <Users aria-hidden="true" />
            Ab 3 Personen. Lest die Frage laut vor. Sobald „Jetzt zeigen!“
            erscheint, zeigt gleichzeitig auf die Person, die am besten passt.
          </p>
          {round.phase === 'idle' ? (
            <button
              type="button"
              className="prompt-card wwe-card"
              aria-label="Spiel starten"
              disabled={draw === undefined}
              onClick={handleNext}
            >
              <span className="wwe-card__idle" aria-hidden="true">
                <Pointer />
              </span>
            </button>
          ) : (
            <div className="prompt-card wwe-card">
              <h2
                className="prompt-card__text wwe-card__text"
                aria-live="polite"
              >
                <span key={round.prompt} className="wwe-card__prompt">
                  {round.prompt}
                </span>
              </h2>
            </div>
          )}
          <p className="wwe-count" role="status" aria-atomic="true">
            {round.phase === 'counting' ? (
              <span key={round.seconds} className="neon-text wwe-count__number">
                {round.seconds}
              </span>
            ) : round.phase === 'voting' ? (
              <span className="gradient-text wwe-count__reveal">
                Jetzt zeigen!
              </span>
            ) : (
              ''
            )}
          </p>
          <div className="wwe__actions">
            {(round.phase === 'reading' || round.phase === 'counting') && (
              <button
                className="button button--lg"
                type="button"
                onClick={handleCountdown}
                disabled={round.phase === 'counting'}
              >
                <Pointer aria-hidden="true" />
                Abstimmen
              </button>
            )}
            {round.phase !== 'counting' && (
              <button
                className={
                  round.phase === 'reading'
                    ? 'button button--lg button--secondary'
                    : 'button button--lg'
                }
                type="button"
                onClick={handleNext}
                disabled={draw === undefined}
              >
                {round.phase === 'idle'
                  ? 'Start'
                  : round.phase === 'voting'
                    ? 'Nächste Karte'
                    : 'Überspringen'}
                <ArrowRight aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </GameStage>
    </>
  );
}
