import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Nmap Command Builder — Generador defensivo de comandos',
  description:
    'Genera comandos Nmap paso a paso para análisis autorizado, administración de red y seguridad defensiva. Sin backend, sin envío de datos externos.',
  robots: 'noindex, nofollow',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Prevent dark-mode flash on load */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                try{
                  var t=localStorage.getItem('ncb-theme')||'dark';
                  document.documentElement.classList.toggle('dark',t==='dark');
                }catch(e){}
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
