import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getCaseInsensitiveContentKey } from '@/games/random-pool/random-pool';
import { categories } from './categorized-pool';
import contentJson from './content.json';
import NeverHaveIEverPage from './page';

vi.mock('@/_components/route-tint/route-tint', () => ({
  RouteTint: () => null,
}));

// jsdom has no modal dialog support; mirror the open-attribute contract.
Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  configurable: true,
  value(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  },
});

Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  configurable: true,
  value(this: HTMLDialogElement) {
    this.removeAttribute('open');
  },
});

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

  it('applies presets from the mix dialog at once, adult cards included, and removes them at zero', async () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    render(<NeverHaveIEverPage />);
    const card = screen.getByRole('status');
    expect(screen.queryByRole('dialog')).toBeNull();

    let dialog = await openMix(user);
    const adult = within(dialog).getByRole('button', {
      name: 'Fucking naughty · 18+',
    });
    await user.click(adult);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(adult).toHaveAttribute('aria-pressed', 'true');

    random.mockReturnValue(0.99);
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(within(card).getByText('Fucking naughty · 18+')).toBeVisible();

    dialog = await openMix(user);
    await user.click(within(dialog).getByRole('button', { name: 'Lame' }));
    expect(within(card).getByText('Lame')).toBeVisible();
    expect(
      within(card).queryByText('Fucking naughty · 18+'),
    ).not.toBeInTheDocument();
  });

  it('discards an unapplied slider draft when the dialog closes', async () => {
    const user = userEvent.setup();
    render(<NeverHaveIEverPage />);

    let dialog = await openMix(user);
    fireEvent.change(within(dialog).getByRole('slider', { name: 'Lame' }), {
      target: { value: '0' },
    });
    expect(
      within(dialog).getByRole('button', { name: 'Mix anwenden' }),
    ).toBeDisabled();
    expect(
      within(dialog).getByText('Wähle mindestens eine Kategorie.'),
    ).toBeVisible();

    await user.click(within(dialog).getByRole('button', { name: 'Schließen' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    dialog = await openMix(user);
    expect(within(dialog).getByRole('slider', { name: 'Lame' })).toHaveValue(
      '100',
    );
  });
});

async function openMix(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Mix anpassen' }));
  return screen.getByRole('dialog', { name: 'Mix anpassen' });
}
