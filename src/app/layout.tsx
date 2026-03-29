import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hokm - Persian Card Game',
  description: 'Play Hokm (Court Piece) online with friends',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="felt-table">{children}</body>
    </html>
  );
}
