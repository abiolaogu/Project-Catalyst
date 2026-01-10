import type { Metadata } from 'next';
import './globals.css';
import SearchModal from '../components/SearchModal';

export const metadata: Metadata = {
  title: 'Brivas - Enterprise Messaging Platform',
  description: 'The unified messaging platform for SMS, WhatsApp, USSD, and 16+ channels',
};

import ToastProvider from '../components/ToastProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          {children}
          <SearchModal />
        </ToastProvider>
      </body>
    </html>
  );
}
