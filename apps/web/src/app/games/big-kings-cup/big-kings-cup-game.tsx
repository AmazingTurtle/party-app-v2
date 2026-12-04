'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, type Transition } from 'framer-motion';
import { Crown, MousePointerClick } from 'lucide-react';
import { GameStage } from '@/_components/game-stage/game-stage';
import { RouteTint } from '@/_components/route-tint/route-tint';
import {
  getCardAssetUrl,
  getCardLabel,
  getCardRank,
  standardDeck,
  type CardId,
} from '@/games/playing-cards';
import { useSessionRandomPool } from '@/games/random-pool/use-session-random-pool';
import { playAudio } from '@/lib/audio';
import contentJson from './content.json';

// The drawn card flips up off the deck; the previous one is flung away.
const cardDealTransition: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 22,
  mass: 0.9,
};
const cardDiscardTransition: Transition = { duration: 0.24, ease: 'easeIn' };
const ruleTransition: Transition = { duration: 0.2, ease: 'easeInOut' };

function getCardKey(card: CardId) {
  return card;
}

export default function BigKingsCupGame() {
  const getNextCard = useSessionRandomPool(standardDeck, {
    getKey: getCardKey,
    id: 'big-kings-cup/cards',
  });

  const [card, setCard] = useState<CardId>();
  const hasInitialCardRef = useRef(false);
  const whooshAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (getNextCard === undefined || hasInitialCardRef.current) {
      return;
    }

    hasInitialCardRef.current = true;
    setCard(getNextCard());
  }, [getNextCard]);

  const onClickNext = useCallback(() => {
    if (getNextCard === undefined) {
      return;
    }

    setCard(getNextCard());

    playAudio(whooshAudioRef.current);
  }, [getNextCard]);

  const explanation =
    card === undefined ? undefined : contentJson.explain[getCardRank(card)];
  const cardLabel = card === undefined ? undefined : getCardLabel(card);

  return (
    <>
      <RouteTint darkColor="#8a4dff" lightColor="#dcc6ff" />
      <GameStage gameId="big-kings-cup">
        <audio src="/sounds/whoosh.mp3" ref={whooshAudioRef} />
        <div className="kings-game">
          <div className="kings-game__deck">
            <button
              type="button"
              className="kings-card"
              aria-label={
                cardLabel === undefined
                  ? 'Karten werden gemischt'
                  : `Nächste Karte ziehen. Aktuelle Karte: ${cardLabel}`
              }
              disabled={getNextCard === undefined}
              onClick={onClickNext}
            >
              <span className="kings-card__lift">
                <AnimatePresence initial={false} mode="wait">
                  {card !== undefined && (
                    <motion.span
                      key={card}
                      className="kings-card__face"
                      initial={{
                        x: '-6%',
                        y: '3%',
                        rotate: -5,
                        rotateY: 90,
                        scale: 0.94,
                      }}
                      animate={{
                        x: 0,
                        y: 0,
                        rotate: 0,
                        rotateY: 0,
                        scale: 1,
                        transition: cardDealTransition,
                      }}
                      exit={{
                        x: '135%',
                        y: '-6%',
                        rotate: 26,
                        opacity: 0,
                        transition: cardDiscardTransition,
                      }}
                    >
                      <Image
                        src={getCardAssetUrl(card)}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 50vw, 240px"
                        className="kings-card__image"
                      />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
            <span className="kings-game__hint">
              <MousePointerClick aria-hidden="true" />
              Karte antippen
            </span>
          </div>
          <div className="kings-rule" aria-live="polite">
            <Crown className="kings-rule__crown" aria-hidden="true" />
            <AnimatePresence mode="wait">
              {explanation === undefined ? (
                <p>Karten werden gemischt …</p>
              ) : (
                <motion.div
                  key={card}
                  className="kings-rule__content"
                  transition={ruleTransition}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <h2>{explanation.title}</h2>
                  <p>{explanation.text}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </GameStage>
    </>
  );
}
