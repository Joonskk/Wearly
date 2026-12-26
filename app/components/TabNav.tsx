"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export interface Tab {
    href: string;
    label: string;
}

// Fixed top bar with the logo and a row of tabs (home feeds, saved/liked)
const TabNav = ({ tabs }: { tabs: Tab[] }) => {
    const pathname = usePathname();

    return (
        <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur px-5 md:px-0 border-b border-line">
            <div className="py-4 md:hidden">
                <Link href="/" className="text-xl font-bold tracking-tight">Wearly</Link>
            </div>
            <div className="flex gap-6 text-[15px] font-semibold md:pt-6 md:justify-center">
                {tabs.map((tab) => {
                    const isActive = pathname.startsWith(tab.href);
                    return (
                        <Link
                            href={tab.href}
                            key={tab.href}
                            className={`h-8 border-b-2 transition-colors ${isActive ? "border-ink text-ink" : "border-transparent text-subtle hover:text-muted"}`}
                        >
                            {tab.label}
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}

export default TabNav
