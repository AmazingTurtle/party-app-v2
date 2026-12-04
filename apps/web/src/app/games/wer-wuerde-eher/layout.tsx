import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { games } from '@/games/game-catalog';

const game = games['wer-wuerde-eher'];

export const metadata: Metadata = {
  title: game.title,
  alternates: { canonical: game.href },
};

export default function WerWuerdeEherLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
