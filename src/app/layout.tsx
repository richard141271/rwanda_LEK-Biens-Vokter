import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LEK-Biens Vokter",
  description: "Beekeeping platform / Urubuga rw'ubworozi bw'inzuki",
  manifest: "/manifest.json",
  themeColor: "#F79009",
};

export const viewport = {
  themeColor: "#F79009",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

import BottomNav from "@/components/BottomNav";
import DesktopNav from "@/components/DesktopNav";
import Header from "@/components/Header";
import ErrorBoundary from "@/components/ErrorBoundary";

import MainLayout from "@/components/MainLayout";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no">
      <head>
        <link rel="icon" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className={`${inter.className} bg-gray-50`}>
        <LanguageProvider>
        <DesktopNav />
        
        <MainLayout>
          <Header />
          {children}
        </MainLayout>
        
        <div className="md:hidden print:hidden">
          <BottomNav />
        </div>
        
        <footer className="py-4 text-center text-xs text-gray-400 pb-20 md:pl-64 print:hidden">
          v0.1.0
        </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
