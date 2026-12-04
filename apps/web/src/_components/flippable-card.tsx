import { type ReactNode } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, type Transition } from 'framer-motion';
import {
  getCardAssetUrl,
  getCardLabel,
  type CardId,
} from '@/games/playing-cards';

export interface FlippableCardProps {
  card: CardId | undefined;
  children: ReactNode;
  isFlipped: boolean;
  /** Marks the card the next tap reveals, for a highlight. Presentation only. */
  isNext?: boolean;
}

// Both sides turn together; backface-visibility hides each past 90 degrees.
const flipTransition: Transition = {
  duration: 0.6,
  ease: [0.22, 1, 0.36, 1],
};

export function FlippableCard({
  card,
  children,
  isFlipped,
  isNext = false,
}: FlippableCardProps) {
  return (
    <span className="bus-card" data-next={isNext ? 'true' : undefined}>
      <AnimatePresence initial={false}>
        {!isFlipped && (
          <motion.span
            key="placeholder"
            className="bus-card__side bus-card__back"
            initial={{ rotateY: -180 }}
            animate={{ rotateY: 0 }}
            exit={{ rotateY: -180 }}
            transition={flipTransition}
          >
            <span className="bus-card__prompt">{children}</span>
          </motion.span>
        )}
        {isFlipped && (
          <motion.span
            key={card ?? 'empty-card'}
            className="bus-card__side bus-card__face"
            initial={{ rotateY: 180 }}
            animate={{ rotateY: 0 }}
            exit={{ rotateY: 180 }}
            transition={flipTransition}
          >
            {card === undefined ? null : (
              <span className="bus-card__art">
                <Image
                  src={getCardAssetUrl(card)}
                  alt={getCardLabel(card)}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 12rem"
                />
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
