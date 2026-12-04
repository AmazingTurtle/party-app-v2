import { act } from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle, themeRevealDuration } from './theme-toggle';

const theme = vi.hoisted(() => ({
  getResolvedTheme: vi.fn(() => 'dark'),
  setTheme: vi.fn(),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({
    resolvedTheme: theme.getResolvedTheme(),
    setTheme: theme.setTheme,
  }),
}));

function getToggle() {
  return screen.getByRole('button', { name: 'Dunkles Design' });
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    theme.getResolvedTheme.mockReset();
    theme.getResolvedTheme.mockReturnValue('dark');
    theme.setTheme.mockClear();
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('switches directly between light and dark without a system option', async () => {
    const user = userEvent.setup();
    const view = render(<ThemeToggle />);

    expect(getToggle()).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'System' })).toBeNull();
    await user.click(getToggle());
    expect(theme.setTheme).toHaveBeenLastCalledWith('light');

    theme.getResolvedTheme.mockReturnValue('light');
    view.rerender(<ThemeToggle />);
    expect(getToggle()).toHaveAttribute('aria-pressed', 'false');
    await user.click(getToggle());
    expect(theme.setTheme).toHaveBeenLastCalledWith('dark');
  });

  it('grows the new theme from the click point in a view transition', async () => {
    const animate = vi.fn();
    const update = vi.fn();
    Object.defineProperty(document.documentElement, 'animate', {
      configurable: true,
      value: animate,
    });
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: false }),
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (callback: () => void) => {
        update.mockImplementation(callback);
        update();
        return { ready: Promise.resolve(), finished: Promise.resolve() };
      },
    });
    render(<ThemeToggle />);

    fireEvent.click(getToggle(), { clientX: 40, clientY: 60, detail: 1 });

    expect(update).toHaveBeenCalledTimes(1);
    expect(theme.setTheme).toHaveBeenCalledWith('light');
    await waitFor(() => expect(animate).toHaveBeenCalledTimes(1));
    const [keyframes, options] = animate.mock.calls[0] ?? [];
    expect(keyframes).toMatchObject({
      clipPath: [
        'circle(0px at 40px 60px)',
        expect.stringMatching(/^circle\([\d.]+px at 40px 60px\)$/),
      ],
    });
    expect(options).toMatchObject({
      duration: themeRevealDuration,
      pseudoElement: '::view-transition-new(root)',
    });
    await waitFor(() =>
      expect(document.documentElement).not.toHaveAttribute('data-theme-switch'),
    );
  });

  it('renders the dark fallback on the server and hydrates without errors', async () => {
    theme.getResolvedTheme.mockReturnValue('light');
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ThemeToggle />);
    const rendered = within(container);

    expect(
      rendered.getByRole('button', { name: 'Dunkles Design' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const root = hydrateRoot(container, <ThemeToggle />);

    await waitFor(() =>
      expect(
        rendered.getByRole('button', { name: 'Dunkles Design' }),
      ).toHaveAttribute('aria-pressed', 'false'),
    );
    expect(consoleError).not.toHaveBeenCalled();

    act(() => {
      root.unmount();
    });
  });
});
