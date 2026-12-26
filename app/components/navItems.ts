import { Bookmark, House, Search, UserRound } from "lucide-react";

// Main sections, shared by the mobile bottom bar (Footer) and the desktop SideNav
export const navItems = [
    { href: "/home", label: "Home", icon: House, match: (p: string) => p === "/" || p.startsWith("/home") },
    { href: "/search", label: "Search", icon: Search, match: (p: string) => p.startsWith("/search") },
    { href: "/bookmarkTab/bookmark", label: "Saved", icon: Bookmark, match: (p: string) => p.startsWith("/bookmarkTab") },
    { href: "/mypage", label: "Profile", icon: UserRound, match: (p: string) => p.startsWith("/mypage") },
];
