'use client';

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useTime } from 'framer-motion';
import { Flame, MessageCircleQuestionMark } from 'lucide-react';
import { GameStage } from '@/_components/game-stage/game-stage';
import { RouteTint } from '@/_components/route-tint/route-tint';
import { getCaseInsensitiveContentKey } from '@/games/random-pool/random-pool';
import { useSessionRandomPool } from '@/games/random-pool/use-session-random-pool';
import { playAudio } from '@/lib/audio';
import contentJson from './content.json';

const promptTranslation = {
  truth: 'Wahrheit',
  dare: 'Pflicht',
};

interface Prompt {
  type: keyof typeof promptTranslation;
  text: string;
}

/** Presentation only: long prompts get a smaller type step so they fit. */
function getPromptLength(text: string) {
  if (text.length > 220) {
    return 'long';
  }

  return text.length > 110 ? 'medium' : 'short';
}

export default function TruthOrDarePage() {
  const time = useTime();
  const transitionTime = 500;
  const [lastChange, setLastChange] = useState(-transitionTime);
  const getNextTruth = useSessionRandomPool(contentJson.truth, {
    getKey: getCaseInsensitiveContentKey,
    id: 'truth-or-dare/truth',
  });
  const getNextDare = useSessionRandomPool(contentJson.dare, {
    getKey: getCaseInsensitiveContentKey,
    id: 'truth-or-dare/dare',
  });

  const whoosh1AudioRef = useRef<HTMLAudioElement>(null);
  const whoosh2AudioRef = useRef<HTMLAudioElement>(null);

  const [prompt, setPrompt] = useState<Prompt | undefined>(undefined);

  const onClickNextTruth = useCallback(() => {
    if (
      getNextTruth === undefined ||
      lastChange + transitionTime > time.get()
    ) {
      return;
    }

    setLastChange(time.get());
    setPrompt({ type: 'truth', text: getNextTruth() });

    playAudio(whoosh1AudioRef.current);
  }, [getNextTruth, lastChange, time]);

  const onClickNextDare = useCallback(() => {
    if (getNextDare === undefined || lastChange + transitionTime > time.get()) {
      return;
    }

    setLastChange(time.get());
    setPrompt({ type: 'dare', text: getNextDare() });

    playAudio(whoosh2AudioRef.current);
  }, [getNextDare, lastChange, time]);

  const darkColor =
    prompt?.type === 'truth'
      ? '#1f8fff'
      : prompt?.type === 'dare'
        ? '#ff2f9a'
        : '#4a5cff';
  const lightColor =
    prompt?.type === 'truth'
      ? '#b5dcff'
      : prompt?.type === 'dare'
        ? '#ffc0e0'
        : '#c4ccff';

  return (
    <>
      <RouteTint darkColor={darkColor} lightColor={lightColor} />
      <GameStage gameId="truth-or-dare">
        <audio src="/sounds/whoosh.mp3" ref={whoosh1AudioRef} />
        <audio src="/sounds/whoosh2.mp3" ref={whoosh2AudioRef} />
        <div className="tod stagger">
          <div className="prompt-card tod-card" data-choice={prompt?.type}>
            <div className="tod-card__label">
              <AnimatePresence>
                {prompt && (
                  <motion.span
                    key={prompt.type}
                    initial={{ translateX: '-50%', opacity: 0 }}
                    animate={{ translateX: 0, opacity: 1 }}
                    exit={{ translateX: '50%', opacity: 0 }}
                    className="chip chip--solid tod-card__chip"
                  >
                    {promptTranslation[prompt.type]}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="tod-card__stack">
              <AnimatePresence>
                <motion.p
                  key={prompt?.text ?? 'choice'}
                  initial={{ translateX: '-50%', opacity: 0 }}
                  animate={{ translateX: 0, opacity: 1 }}
                  exit={{ translateX: '50%', opacity: 0 }}
                  className={
                    prompt
                      ? 'prompt-card__text tod-card__text'
                      : 'tod-card__idle gradient-text'
                  }
                  data-length={
                    prompt ? getPromptLength(prompt.text) : undefined
                  }
                >
                  {prompt?.text ?? 'Wahrheit oder Pflicht?'}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
          <div className="tod-choices">
            <button
              type="button"
              className="button button--truth tod-choice"
              disabled={getNextTruth === undefined}
              onClick={onClickNextTruth}
            >
              <MessageCircleQuestionMark aria-hidden="true" />
              Wahrheit
            </button>
            <span className="tod-choices__or">oder</span>
            <button
              type="button"
              className="button button--dare tod-choice"
              disabled={getNextDare === undefined}
              onClick={onClickNextDare}
            >
              <Flame aria-hidden="true" />
              Pflicht
            </button>
          </div>
        </div>
      </GameStage>
    </>
  );
}
