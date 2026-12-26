import "@/styles/globals.css";
import Navbar from '@/app/components/Navbar';
import Filter from "@/app/components/Filter";
import IntroBanner from "@/app/components/IntroBanner";
import { Suspense } from "react";

export const viewport = {
  scrollRestoration: "manual",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative">
      <Navbar />
      <main className="mb-[100px] xl:mb-10">
        <IntroBanner />
        <Suspense fallback={<div className="h-[56px]" />}>
          <Filter />
        </Suspense>
        {children}
      </main>
    </div>
  );
}
