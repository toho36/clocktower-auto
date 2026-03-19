import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Clocktower Auto',
  description: 'Remote-first multiplayer social deduction with an automatic storyteller',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-950 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
