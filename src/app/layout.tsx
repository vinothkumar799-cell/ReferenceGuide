import { type Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import MainLayoutShell from '@/components/MainLayoutShell';
import { ToastProvider } from '@/components/ToastProvider';
import { SearchProvider } from '@/components/SearchContext';
import GlobalSearchModal from '@/components/GlobalSearchModal';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: "AI Developer's Reference Guide: From Idea to Production",
  description: 'Learn to build production-grade software with AI agents. 24 chapters, one complete project, zero prerequisites.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
            try {
              var t = localStorage.getItem('theme');
              if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
              document.documentElement.classList.toggle('dark', t === 'dark');
            } catch(e) {}
          `}}
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ToastProvider>
          <SearchProvider>
            <MainLayoutShell>
              {children}
            </MainLayoutShell>
            <GlobalSearchModal />
          </SearchProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
