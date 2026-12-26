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
        <nav className="fixed top-0 left-0 right-0 z-50 max-w-[750px] mx-auto bg-white/95 backdrop-blur px-6 border-x border-line border-b">
            <div className="py-4">
                <Link href="/" className="text-xl font-bold tracking-tight">Wearly</Link>
            </div>
            <div className="flex gap-5 text-[15px] font-semibold">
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
