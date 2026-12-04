'use client';

import { useSyncExternalStore, type MouseEvent } from 'react';
import { MoonStar, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { flushSync } from 'react-dom';

export type ThemeMode = 'light' | 'dark';

/** Duration of the circular reveal, in milliseconds. */
export const themeRevealDuration = 300;

const themeSwitchAttribute = 'data-theme-switch';

function subscribeToHydration() {
  return () => undefined;
}

function getClientHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The reveal grows from the pointer. Keyboard activation reports no pointer
 * position (detail 0), so it grows from the button center instead.
 */
function getRevealOrigin(event: MouseEvent<HTMLButtonElement>) {
  if (event.detail === 0) {
    const bounds = event.currentTarget.getBoundingClientRect();

    return {
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
    };
  }

  return { x: event.clientX, y: event.clientY };
}

function clearThemeSwitchMarker() {
  document.documentElement.removeAttribute(themeSwitchAttribute);
}

/**
 * Single light/dark toggle. The page follows the system preference until the
 * first toggle stores an explicit choice. Before hydration the preference is
 * unknown, so the control renders the dark fallback that the server markup
 * also uses.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const isDark = !isHydrated || resolvedTheme !== 'light';

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    const nextTheme: ThemeMode = isDark ? 'light' : 'dark';

    // next-themes writes the root class in an effect; flushSync commits it
    // inside the view-transition update so the new snapshot shows the theme.
    function applyTheme() {
      flushSync(() => {
        setTheme(nextTheme);
      });
    }

    if (!('startViewTransition' in document) || prefersReducedMotion()) {
      applyTheme();
      return;
    }

    const { x, y } = getRevealOrigin(event);
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    function animateReveal() {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
          opacity: [0.4, 1],
        },
        {
          duration: themeRevealDuration,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    }

    document.documentElement.setAttribute(themeSwitchAttribute, '');
    const transition = document.startViewTransition(applyTheme);

    // A skipped transition rejects `ready`; the theme is already applied by
    // then, so only the decorative reveal is lost.
    transition.ready.then(animateReveal, clearThemeSwitchMarker);
    transition.finished.then(clearThemeSwitchMarker, clearThemeSwitchMarker);
  }

  return (
    <button
      type="button"
      aria-label="Dunkles Design"
      aria-pressed={isDark}
      className="theme-floater"
      onClick={handleToggle}
    >
      <Sun
        aria-hidden="true"
        className="theme-floater__icon theme-floater__sun"
      />
      <MoonStar
        aria-hidden="true"
        className="theme-floater__icon theme-floater__moon"
      />
    </button>
  );
}
