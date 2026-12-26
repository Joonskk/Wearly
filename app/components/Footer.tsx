"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, House, Search, UserRound } from "lucide-react";

const menuItems = [
    { href: "/home", label: "Home", icon: House, match: (p: string) => p === "/" || p.startsWith("/home") },
    { href: "/search", label: "Search", icon: Search, match: (p: string) => p.startsWith("/search") },
    { href: "/bookmarkTab/bookmark", label: "Saved", icon: Bookmark, match: (p: string) => p.startsWith("/bookmarkTab") },
    { href: "/mypage", label: "Profile", icon: UserRound, match: (p: string) => p.startsWith("/mypage") },
];

const Footer = () => {
    const pathname = usePathname();

    return (
        <div className="fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur z-40">
            <div className="max-w-[750px] mx-auto flex justify-around border-t border-x border-line">
                {menuItems.map(({ href, label, icon: Icon, match }) => {
                    const isActive = match(pathname);
                    return (
                        <Link
                            href={href}
                            key={href}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-1/4 h-[60px] flex flex-col items-center justify-center gap-1 transition-colors ${isActive ? "text-ink" : "text-subtle hover:text-muted"}`}
                        >
                            <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
                            <span className={`text-[11px] ${isActive ? "font-semibold" : ""}`}>{label}</span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export default Footer;
