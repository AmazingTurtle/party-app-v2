'use client';

import { useEffect, useState } from 'react';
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
      <RouteTint darkColor="#263d66" lightColor="#dbeafe" />
      <GameStage gameId="wer-wuerde-eher">
        <div className="flex w-full max-w-2xl flex-col items-center gap-6 text-center">
          <p className="text-sm">
            Ab 3 Personen. Lest die Frage laut vor. Sobald „Jetzt zeigen!“
            erscheint, zeigt gleichzeitig auf die Person, die am besten passt.
          </p>
          {round.phase !== 'idle' && (
            <h2 className="text-xl font-bold sm:text-3xl" aria-live="polite">
              {round.prompt}
            </h2>
          )}
          <p
            className="min-h-10 text-2xl font-bold tabular-nums"
            role="status"
            aria-atomic="true"
          >
            {round.phase === 'counting'
              ? round.seconds
              : round.phase === 'voting'
                ? 'Jetzt zeigen!'
                : ''}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {(round.phase === 'reading' || round.phase === 'counting') && (
              <button
                className="button"
                type="button"
                onClick={handleCountdown}
                disabled={round.phase === 'counting'}
              >
                Abstimmen
              </button>
            )}
            {round.phase !== 'counting' && (
              <button
                className={
                  round.phase === 'reading'
                    ? 'button button--secondary'
                    : 'button'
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
              </button>
            )}
          </div>
        </div>
      </GameStage>
    </>
  );
}
