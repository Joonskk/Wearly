import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import Footer from '@/app/components/Footer'
import SideNav from '@/app/components/SideNav'
import { SessionProviderWrapper } from "./components/SessionProviderWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wearly",
  icons: "/WearlyLogo (Low File Capacity).png",
  description: "Wearly Website Layout",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased h-full`}>
        <SessionProviderWrapper>
          <SideNav />
          <div className="min-h-full md:pl-[72px] xl:pl-[244px]">
          <div className="flex flex-col min-h-full max-w-[935px] mx-auto relative">
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
          </div>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
