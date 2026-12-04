'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Outfit } from 'next/font/google';
import { GameStage } from '@/_components/game-stage/game-stage';
import { RouteTint } from '@/_components/route-tint/route-tint';
import type { RandomPoolState } from '@/games/random-pool/random-pool';
import { createSessionRandomPoolHistory } from '@/games/random-pool/use-session-random-pool';
import { playAudio } from '@/lib/audio';
import {
  categoryLabels,
  drawCategorizedQuestion,
  presets,
  type CategorizedQuestion,
  type MixWeights,
} from './categorized-pool';
import contentJson from './content.json';
import { MixControls } from './mix-controls';

const outfit = Outfit({ subsets: ['latin'] });

export default function NeverHaveIEverPage() {
  const historyRef =
    useRef<ReturnType<typeof createSessionRandomPoolHistory>>(undefined);
  const drawState = useRef<RandomPoolState>(undefined);
  const popAudioRef = useRef<HTMLAudioElement>(null);
  const [mix, setMix] = useState<MixWeights>(presets.lame);
  const [prompt, setPrompt] = useState<CategorizedQuestion>();

  const draw = useCallback((weights: MixWeights) => {
    const result = drawCategorizedQuestion(contentJson, weights, {
      ...(drawState.current === undefined ? {} : { state: drawState.current }),
    });
    drawState.current = result.state;
    historyRef.current?.write(result.state);
    setPrompt(result.card);
  }, []);

  useEffect(() => {
    if (historyRef.current === undefined) {
      historyRef.current = createSessionRandomPoolHistory(
        'never-have-i-ever/categorized-questions',
      );
      drawState.current = historyRef.current.read();
      draw(presets.lame);
    }
  }, [draw]);

  function handleNext() {
    draw(mix);
    playAudio(popAudioRef.current, 0.1);
  }

  function handleApplyMix(nextMix: MixWeights) {
    setMix(nextMix);

    if (prompt && nextMix[prompt.category] === 0) {
      draw(nextMix);
    }
  }

  return (
    <>
      <RouteTint darkColor="#194b4d" lightColor="#bcebea" />
      <GameStage gameId="never-have-i-ever">
        <audio src="/sounds/pop.mp3" ref={popAudioRef} />
        <div className="w-full max-w-2xl space-y-4 p-3 sm:p-5">
          <div
            className="flex min-h-44 flex-col items-center justify-center gap-3 text-center"
            role="status"
            aria-atomic="true"
          >
            {prompt && (
              <span className="rounded-full border border-(--border) px-3 py-1 text-xs font-medium">
                {categoryLabels[prompt.category]}
              </span>
            )}
            <p
              className={`${outfit.className} text-2xl wrap-break-word sm:text-3xl`}
            >
              {prompt?.question ?? 'Inhalte werden geladen …'}
            </p>
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              className="button"
              disabled={prompt === undefined}
              onClick={handleNext}
            >
              Weiter
            </button>
          </div>
          <MixControls mix={mix} onApply={handleApplyMix} />
        </div>
      </GameStage>
    </>
  );
}
