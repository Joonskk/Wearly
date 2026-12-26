"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { navItems } from "@/app/components/navItems";

// Desktop-only sidebar. It sits just left of the centered 750px column,
// so the column (and its bottom sheets) stay centered on the screen.
const SideNav = () => {
    const pathname = usePathname();

    return (
        <aside className="hidden xl:flex fixed top-0 h-screen w-[240px] right-[calc(50%+375px)] flex-col px-6 py-8 border-r border-line bg-surface">
            <Link href="/" className="text-2xl font-bold tracking-tight">Wearly</Link>
            <p className="mt-1 text-sm text-muted">Find your next outfit</p>

            <nav className="mt-8 flex flex-col gap-1">
                {navItems.map(({ href, label, icon: Icon, match }) => {
                    const isActive = match(pathname);
                    return (
                        <Link
                            href={href}
                            key={href}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors ${isActive ? "bg-white font-semibold text-ink shadow-sm" : "text-muted hover:bg-white hover:text-ink"}`}
                        >
                            <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
                            {label}
                        </Link>
                    )
                })}
            </nav>

            <Link
                href="/mypage/newpost"
                className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-ink py-2.5 text-sm font-medium text-white transition hover:bg-black/80"
            >
                <Plus size={18} />
                New post
            </Link>

            <a
                href="https://github.com/Joonskk/Wearly"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto text-sm text-muted hover:text-ink"
            >
                Source on GitHub
            </a>
        </aside>
    )
}

export default SideNav;
