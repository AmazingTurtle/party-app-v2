import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCaseInsensitiveContentKey } from '@/games/random-pool/random-pool';
import contentJson from './content.json';
import WerWuerdeEherPage from './page';

vi.mock('@/_components/route-tint/route-tint', () => ({
  RouteTint: () => null,
}));

function clickButton(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

async function advanceCountdown() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1_000);
  });
}

describe('Wer würde eher?', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('ships 80 distinct German questions', () => {
    const prompts = contentJson.questions;

    expect(prompts).toHaveLength(80);
    expect(new Set(prompts.map(getCaseInsensitiveContentKey)).size).toBe(80);
  });

  it('lets the group read before voting and keeps the prompt visible at the reveal', async () => {
    vi.useFakeTimers();
    render(<WerWuerdeEherPage />);

    expect(screen.getByText(/Ab 3 Personen/)).toBeInTheDocument();
    clickButton('Start');
    const prompt = screen.getByRole('heading', { level: 2 }).textContent;
    const status = screen.getByRole('status');
    await advanceCountdown();
    expect(status).toBeEmptyDOMElement();

    clickButton('Abstimmen');
    expect(status).toHaveTextContent(/^3$/);
    expect(screen.queryByRole('button', { name: 'Überspringen' })).toBeNull();
    await advanceCountdown();
    expect(status).toHaveTextContent(/^2$/);
    await advanceCountdown();
    expect(status).toHaveTextContent(/^1$/);
    await advanceCountdown();
    expect(status).toHaveTextContent('Jetzt zeigen!');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(prompt);
    expect(screen.queryByRole('button', { name: 'Überspringen' })).toBeNull();

    clickButton('Nächste Karte');
    expect(screen.getByRole('heading', { level: 2 }).textContent).not.toBe(
      prompt,
    );
    expect(status).toBeEmptyDOMElement();
  });

  it('starts from the card and allows skipping before voting', () => {
    render(<WerWuerdeEherPage />);

    clickButton('Spiel starten');
    expect(screen.queryByRole('button', { name: 'Spiel starten' })).toBeNull();
    const prompt = screen.getByRole('heading', { level: 2 }).textContent;
    clickButton('Überspringen');

    expect(screen.getByRole('heading', { level: 2 }).textContent).not.toBe(
      prompt,
    );
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
