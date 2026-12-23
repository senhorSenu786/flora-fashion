import type { Metadata } from 'next';
import { Lora, Montserrat } from 'next/font/google';
import './globals.css';

const head = Lora({ subsets: ['latin'], variable: '--head' });
const body = Montserrat({ subsets: ['latin'], variable: '--body' });
export const metadata: Metadata = { title: 'Flora Fashion' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${head.variable} ${body.variable}`}><body>{children}</body></html>;
}
