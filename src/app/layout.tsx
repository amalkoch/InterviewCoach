import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/* Monaspace Krypton — mechanical sans monospaced. Used for very small
   labels (numbered sections, model names, timer) where we want a distinct
   detail vs Geist Mono. */
const monaspaceKrypton = localFont({
  src: "../../public/fonts/MonaspaceKryptonVar.woff2",
  variable: "--font-mono-accent",
  display: "swap",
  weight: "200 800",
});

export const metadata: Metadata = {
  title: "Interview Coach",
  description: "A multi-agent interview practice tool.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${monaspaceKrypton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {children}
      </body>
    </html>
  );
}
