import type { Metadata } from 'next';
import { Space_Mono } from 'next/font/google';
import './globals.css';

const spaceMono = Space_Mono({
  weight:   ['400', '700'],
  subsets:  ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title:       'ClawingMoney — Vault',
  description: 'Autonomous Treasury Management on Solana',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={spaceMono.variable}>
      <body>{children}</body>
    </html>
  );
}
