import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Header, Footer } from '@/shared/components';
import '@/shared/styles/globals.css';

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geist_mono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Prospecção Ativa',
  description: 'Plataforma moderna de produtividade e gerenciamento de arquivos',
  keywords: ['arquivos', 'nuvem', 'produtividade', 'gerenciamento'],
  authors: [{ name: 'Manus' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${geist.variable} ${geist_mono.variable} font-sans`}>
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 container max-w-screen-2xl mx-auto py-8 px-4">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
