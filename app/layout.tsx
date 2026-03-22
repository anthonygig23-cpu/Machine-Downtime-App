import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Downtime Tracker',
  description: 'Factory machine downtime logging and analytics'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
