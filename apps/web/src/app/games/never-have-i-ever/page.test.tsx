import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getCaseInsensitiveContentKey } from '@/games/random-pool/random-pool';
import { categories } from './categorized-pool';
import contentJson from './content.json';
import NeverHaveIEverPage from './page';

vi.mock('@/_components/route-tint/route-tint', () => ({
  RouteTint: () => null,
}));

describe('Never Have I Ever', () => {
  it('publishes a populated deck per category with unique IDs and text', () => {
    const cards = categories.flatMap((category) => {
      expect(contentJson[category].length).toBeGreaterThan(1);
      return contentJson[category];
    });
    const ids = cards.map(({ id }) => id);
    const prompts = cards.map(({ question }) =>
      getCaseInsensitiveContentKey(question.trim()),
    );

    expect(new Set(ids).size).toBe(cards.length);
    expect(new Set(prompts).size).toBe(cards.length);
  });

  it('starts in Lame and resumes unseen history after remounting', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    const view = render(<NeverHaveIEverPage />);
    const card = screen.getByRole('status');
    const first = card.textContent;
    expect(within(card).getByText('Lame')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    const second = card.textContent;
    expect(second).not.toBe(first);
    view.unmount();

    render(<NeverHaveIEverPage />);
    expect(screen.getByRole('status').textContent).not.toBe(first);
    expect(screen.getByRole('status').textContent).not.toBe(second);
  });

  it('keeps adult cards off until confirmed, immediately removes them at zero, and resets consent on remount', async () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    const view = render(<NeverHaveIEverPage />);
    const card = screen.getByRole('status');
    await user.click(screen.getByText('Mix anpassen'));
    const adult = screen.getByRole('button', { name: 'Fucking naughty · 18+' });

    await user.click(adult);
    expect(within(card).getByText('Lame')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(adult).toHaveAttribute('aria-pressed', 'false');

    await user.click(adult);
    await user.click(
      screen.getByRole('button', { name: '18+ bestätigen und anwenden' }),
    );
    random.mockReturnValue(0.99);
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(within(card).getByText('Fucking naughty · 18+')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Lame' }));
    expect(within(card).getByText('Lame')).toBeVisible();
    expect(
      within(card).queryByText('Fucking naughty · 18+'),
    ).not.toBeInTheDocument();
    view.unmount();

    render(<NeverHaveIEverPage />);
    await user.click(screen.getByText('Mix anpassen'));
    await user.click(
      screen.getByRole('button', { name: 'Fucking naughty · 18+' }),
    );
    expect(
      screen.getByRole('button', { name: '18+ bestätigen und anwenden' }),
    ).toBeVisible();
  });
});
