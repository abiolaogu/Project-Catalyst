import Head from "next/head";
import ClientLayout from "./ClientLayout";
import "./globals.css";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "BRIVAS - Telecommunication",
  description: "Telecommunication App Authentication",
  icons: {
    icon: "/favicon.svg",   
    shortcut: "/favicon.png",       
    apple: "/favicon.png",         
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* <Head>
         <title>My App</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </Head> */}
      <body className="antialiased bg-gray-50 w-full">
      
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
