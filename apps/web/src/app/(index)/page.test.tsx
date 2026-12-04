import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HomePage from './page';

vi.mock('@/_components/route-tint/route-tint', () => ({
  RouteTint: () => null,
}));

describe('home page', () => {
  it('links to every available party game and hides unavailable games', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { name: 'Wähle ein Spiel' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Ich hab noch nie/i }),
    ).toHaveAttribute('href', '/games/never-have-i-ever');
    expect(
      screen.getByRole('link', { name: /Wahrheit oder Pflicht/i }),
    ).toHaveAttribute('href', '/games/truth-or-dare');
    expect(
      screen.getByRole('link', { name: /Big Kings Cup/i }),
    ).toHaveAttribute('href', '/games/big-kings-cup');
    expect(
      screen.queryByRole('link', { name: /Gigalo/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bus Fahrer/i })).toHaveAttribute(
      'href',
      '/games/bus-driver',
    );
    expect(
      screen.getByRole('link', { name: /5 Sekunden Regel/i }),
    ).toHaveAttribute('href', '/games/five-seconds');
    expect(
      screen.getByRole('link', { name: /Wer würde eher\?/i }),
    ).toHaveAttribute('href', '/games/wer-wuerde-eher');
  });
});
