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
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur px-6 border-b border-line">
            <div className="py-4 xl:hidden">
                <Link href="/" className="text-xl font-bold tracking-tight">Wearly</Link>
            </div>
            <div className="flex gap-5 text-[15px] font-semibold xl:pt-4">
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
