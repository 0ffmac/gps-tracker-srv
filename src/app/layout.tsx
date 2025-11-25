import type { Metadata } from "next";
import "./globals.css";
import { Inter, Roboto_Mono } from "next/font/google";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";

// Use Inter as the main sans font
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Use Roboto Mono as your monospace font
const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Guardian GPS Tracker",
  description: "Advanced GPS tracking and family safety app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${robotoMono.variable}`}>
      <body className="antialiased">
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
