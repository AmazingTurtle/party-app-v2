'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
import { categoryIcons, MixControls } from './mix-controls';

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

  const CategoryIcon = prompt ? categoryIcons[prompt.category] : undefined;

  return (
    <>
      <RouteTint darkColor="#0c9a7e" lightColor="#9ff0dc" />
      <GameStage gameId="never-have-i-ever">
        <audio src="/sounds/pop.mp3" ref={popAudioRef} />
        <div className="nhie stagger">
          <div
            className="prompt-card nhie-card"
            data-category={prompt?.category}
            role="status"
            aria-atomic="true"
          >
            {prompt && (
              <span className="chip nhie-chip" data-category={prompt.category}>
                {CategoryIcon && <CategoryIcon aria-hidden="true" />}
                {categoryLabels[prompt.category]}
              </span>
            )}
            <p key={prompt?.id} className="prompt-card__text nhie-card__text">
              {prompt?.question ?? 'Inhalte werden geladen …'}
            </p>
          </div>
          <div className="nhie__actions">
            <button
              type="button"
              className="button button--lg nhie__next"
              disabled={prompt === undefined}
              onClick={handleNext}
            >
              Weiter
              <ArrowRight aria-hidden="true" />
            </button>
            <MixControls mix={mix} onApply={handleApplyMix} />
          </div>
        </div>
      </GameStage>
    </>
  );
}
