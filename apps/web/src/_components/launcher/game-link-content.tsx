'use client';

import { type ReactNode } from 'react';
import { useLinkStatus } from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LoaderCircle } from 'lucide-react';

export interface GameLinkContentProps {
  description: string;
  icon: ReactNode;
  title: string;
}

export function GameLinkContent({
  description,
  icon,
  title,
}: GameLinkContentProps) {
  const { pending } = useLinkStatus();

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={pending ? 'pending' : 'ready'}
        className="game-link__content"
        transition={{ duration: 0.1 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {pending ? (
          <div className="game-link__pending" role="status">
            <span className="game-link__spinner" aria-hidden="true">
              <LoaderCircle className="size-6 animate-spin" />
            </span>
            Das Spiel wird gestartet...
          </div>
        ) : (
          <>
            <span className="game-link__icon">{icon}</span>
            <div className="game-link__body">
              <h2 className="game-link__title">{title}</h2>
              <p className="game-link__description">{description}</p>
            </div>
            <span className="game-link__action">
              Spielen
              <ArrowRight aria-hidden="true" className="game-link__arrow" />
            </span>
            <span className="game-link__watermark" aria-hidden="true">
              {icon}
            </span>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
