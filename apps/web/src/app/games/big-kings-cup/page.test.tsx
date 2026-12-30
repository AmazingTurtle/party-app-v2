import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BigKingsCupGame from './big-kings-cup-game';

vi.mock('@/_components/route-tint/route-tint', () => ({
  RouteTint: () => null,
}));

describe('Big Kings Cup', () => {
  it('draws the next card through the accessible card control', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();

    const { container } = render(<BigKingsCupGame />);

    const firstCard = screen.getByRole('button', {
      name: 'Nächste Karte ziehen. Aktuelle Karte: Ass Kreuz',
    });
    expect(container.querySelectorAll('img[src*="/cards/"]')).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: 'Weiter' }),
    ).not.toBeInTheDocument();

    await user.click(firstCard);

    expect(
      await screen.findByRole('button', {
        name: 'Nächste Karte ziehen. Aktuelle Karte: König Pik',
      }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Hofnarr' })).toBeVisible();
    });
    expect(
      screen.getByText(
        'Du hast 15 Sekunden Zeit, mindestens eine andere Person zum Lachen zu bringen. Schaffst du es nicht, trinkst du selbst 3 Schlucke!',
      ),
    ).toBeVisible();
    expect(container.querySelectorAll('img[src*="/cards/"]')).toHaveLength(1);
  });

  it('distributes one sip per player when drawing a ten', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.7);
    render(<BigKingsCupGame />);

    expect(
      screen.getByRole('button', {
        name: 'Nächste Karte ziehen. Aktuelle Karte: Zehn Kreuz',
      }),
    ).toBeVisible();
    expect(
      await screen.findByRole('heading', { name: 'Schlucke verteilen' }),
    ).toBeVisible();
    expect(
      screen.getByText(
        'Verteile so viele Schlucke an deine Mitspieler, wie ihr Personen in der Runde seid. Ihr seid zu sechst? Dann darfst du 6 Schlucke beliebig verteilen!',
      ),
    ).toBeVisible();
  });
});
