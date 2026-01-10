import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { Toaster } from "react-hot-toast";
import Head from "next/head";


export const metadata: Metadata = {
  title: "BRIVAS - Authentication",
  description: "Telecommunication App Authentication",
  //   icons: {
  //   icon: "/favicon.svg", // This sets the favicon
  //   shortcut: "/favicon.png", // Optional fallback
  //   apple: "/favicon.png",    // Optional for Apple devices
  // },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* <Head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </Head> */}
      <body className="antialiased">
        <Toaster position="top-right" reverseOrder={true} />
        <div className="">
          <main className="">{children}</main>
        </div>
      </body>
    </html>
  );
}
