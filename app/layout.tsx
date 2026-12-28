import './globals.css';
import type { Metadata } from 'next';
import { Bowlby_One, DM_Sans, Outfit } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from '@/components/ui/sonner';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

// Only the logo uses this one.
const bowlby = Bowlby_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bowlby',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Qrevix Admin', template: '%s · Qrevix Admin' },
  description: 'Admin panel for the Qrevix wholesale marketplace',
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#16A34A',
          colorText: '#1A2E1A',
          colorBackground: '#FAFDF7',
          borderRadius: '0.75rem',
          fontFamily: 'var(--font-dm-sans), system-ui, sans-serif',
        },
      }}
    >
      <html lang="en" className={`${dmSans.variable} ${outfit.variable} ${bowlby.variable}`}>
        <body className="font-sans antialiased">
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
