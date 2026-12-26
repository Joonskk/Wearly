"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createItem, navItems } from "@/app/components/navItems";

// Instagram-style left rail: icons only on tablets, icons + labels on wide screens.
// Hidden on phones, where the bottom tab bar (Footer) is used instead.
const SideNav = () => {
    const pathname = usePathname();

    return (
        <aside className="hidden md:flex fixed left-0 top-0 z-40 h-screen w-[72px] xl:w-[244px] flex-col border-r border-line bg-white px-3 pt-7 pb-5">
            <Link href="/" className="mb-8 flex h-10 items-center px-3">
                <span className="text-2xl font-bold tracking-tight xl:hidden">W</span>
                <span className="hidden text-2xl font-bold tracking-tight xl:inline">Wearly</span>
            </Link>

            <nav className="flex flex-col gap-1">
                {[...navItems, createItem].map(({ href, label, icon: Icon, match }) => {
                    const isActive = match(pathname);
                    return (
                        <Link
                            href={href}
                            key={href}
                            title={label}
                            aria-current={isActive ? "page" : undefined}
                            className={`group flex items-center gap-4 rounded-lg p-3 text-[15px] transition-colors hover:bg-surface ${isActive ? "font-bold" : ""}`}
                        >
                            <Icon size={24} strokeWidth={isActive ? 2.5 : 1.8} className="transition-transform group-hover:scale-105" />
                            <span className="hidden xl:inline">{label}</span>
                        </Link>
                    )
                })}
            </nav>
        </aside>
    )
}

export default SideNav;
