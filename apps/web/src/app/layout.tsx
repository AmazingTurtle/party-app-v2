// sort-imports-ignore
// Stylesheet import order is the cascade order: tokens, shell, primitives,
// surfaces, game identity, shared stage, launcher, content pages, per-game
// styles, theme control, then Tailwind. Alphabetical sorting would break it.
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Unbounded } from 'next/font/google';
import { AppProviders } from '@/_components/app-providers';
import { SiteFooter } from '@/_components/shell/site-footer';
import { SiteHeader } from '@/_components/shell/site-header';
import '@/styles/foundation.css';
import '@/styles/shell.css';
import '@/styles/primitives.css';
import '@/styles/surfaces.css';
import '@/styles/game-identity.css';
import '@/styles/game-stage.css';
import '@/styles/launcher/launcher.css';
import '@/styles/launcher/game-link.css';
import '@/styles/content.css';
import '@/styles/games/bus-driver.css';
import '@/styles/games/five-seconds.css';
import '@/styles/games/kings-cup.css';
import '@/styles/games/kings-cup-rule.css';
import '@/styles/games/never-have-i-ever.css';
import '@/styles/games/never-have-i-ever-mix.css';
import '@/styles/games/never-have-i-ever-weights.css';
import '@/styles/games/truth-or-dare.css';
import '@/styles/games/wer-wuerde-eher.css';
import '@/styles/theme-control.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const unbounded = Unbounded({
  subsets: ['latin'],
  variable: '--font-unbounded',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://new.thepartyapp.xyz'),
  applicationName: 'The Party App',
  title: {
    default: 'The Party App',
    template: '%s | The Party App',
  },
  description: 'Eine Party App für die Party People',
  icons: ['/logo-1024x1024.png'],
  appleWebApp: {
    title: 'Party App',
    capable: true,
    statusBarStyle: 'black-translucent',
    startupImage: '/logo-1024x1024.png',
  },
  openGraph: {
    title: 'Party App',
    description: 'Eine Party App für die Party People',
    type: 'website',
    images: [
      {
        type: 'image/png',
        width: 1024,
        height: 1024,
        url: 'https://new.thepartyapp.xyz/logo-1024x1024.png',
      },
      {
        type: 'image/png',
        width: 512,
        height: 512,
        url: 'https://new.thepartyapp.xyz/logo-512x512.png',
      },
      {
        type: 'image/png',
        width: 192,
        height: 192,
        url: 'https://new.thepartyapp.xyz/logo-192x192.png',
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f2ff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0614' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // `dark` is the fallback when the theme script cannot run. With JavaScript,
  // next-themes replaces it with the stored choice or the system preference
  // before the first paint.
  return (
    <html lang="de" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.className} ${inter.variable} ${unbounded.variable} relative`}
      >
        <AppProviders>
          <div className="site-shell">
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
