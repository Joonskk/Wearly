"use client"

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Search, Users } from "lucide-react";

type User = {
    _id: string;
    name: string;
    email: string;
    profileImage: ImageInfo;
}

type ImageInfo = {
    public_id: string;
    url: string;
};

type Tab = "followers" | "following";

const Follows = () => {

    const router = useRouter();
    const params = useParams();
    const userId = params?.userId as string;
    const searchParams = useSearchParams();
    // The URL is the source of truth for the tab, so links, back/forward and refresh all agree.
    const tab: Tab = searchParams.get("tab") === "following" ? "following" : "followers";

    const [userName, setUserName] = useState<string>("");
    const [followers, setFollowers] = useState<User[]>([]);
    const [following, setFollowing] = useState<User[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        if(!userId) return;

        const fetchFollow = async () => {
            try {
                const res = await fetch(`/api/follow/list?userId=${userId}`);
                if(res.ok) {
                    const data = await res.json();
                    setUserName(data.userName);
                    setFollowers(data.followers);
                    setFollowing(data.following);
                }
            } catch(err) {
                console.error('API error:', err);
            } finally {
                setLoaded(true);
            }
        }

        fetchFollow();
    }, [userId])

    const selectTab = (next: Tab) => {
        setFilter("");
        router.replace(`/user/${userId}/follows?tab=${next}`, { scroll: false });
    };

    const list = tab === "followers" ? followers : following;
    const q = filter.trim().toLowerCase();
    const shown = q ? list.filter((u) => u.name?.toLowerCase().includes(q)) : list;

    const tabs: { key: Tab; label: string; count: number }[] = [
        { key: "followers", label: "followers", count: followers.length },
        { key: "following", label: "following", count: following.length },
    ];

    return (
        <div className="max-w-[600px] mx-auto pb-28 md:pb-12">
            {/* Header */}
            <div className="relative flex items-center h-14 px-2 md:mt-4">
                <button
                onClick={() => router.back()}
                className="cursor-pointer w-10 h-10 flex justify-center items-center rounded-full hover:bg-surface z-[1]">
                    <ArrowLeft size={24} aria-label="Go back" />
                </button>
                <h1 className="absolute inset-x-0 text-center font-semibold text-base pointer-events-none">{userName}</h1>
            </div>

            {/* Tabs */}
            <div role="tablist" className="flex border-b border-line">
                {tabs.map(({ key, label, count }) => {
                    const active = tab === key;
                    return (
                        <button
                        key={key}
                        role="tab"
                        aria-selected={active}
                        onClick={() => selectTab(key)}
                        className={`relative flex-1 h-12 text-sm cursor-pointer transition-colors ${active ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
                        >
                            {loaded ? <><span className="font-semibold">{count}</span> {label}</> : label.charAt(0).toUpperCase() + label.slice(1)}
                            {active && <span className="absolute left-0 right-0 -bottom-px h-px bg-ink" />}
                        </button>
                    );
                })}
            </div>

            {/* Filter box */}
            <div className="px-4 pt-4 pb-2">
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
                    <input
                    type="text"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Search"
                    aria-label={`Search ${tab}`}
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface text-sm placeholder:text-subtle focus:outline-none"
                    />
                </div>
            </div>

            {/* List */}
            {!loaded ? (
                <ul className="px-4">
                    {[...Array(5)].map((_, i) => (
                        <li key={i} className="flex items-center gap-3 py-2">
                            <div className="w-11 h-11 rounded-full bg-surface animate-pulse" />
                            <div className="h-3 w-32 rounded bg-surface animate-pulse" />
                        </li>
                    ))}
                </ul>
            ) : shown.length === 0 ? (
                <div className="text-center py-16 px-6">
                    <div className="w-16 h-16 mx-auto rounded-full border-2 border-ink flex items-center justify-center">
                        <Users className="w-7 h-7" strokeWidth={1.5} />
                    </div>
                    <p className="mt-4 font-semibold">
                        {q ? "No users found" : tab === "followers" ? "No followers yet" : "Not following anyone yet"}
                    </p>
                    {!q && (
                        <p className="mt-1 text-sm text-muted">
                            {tab === "followers" ? "People who follow this account will show up here." : "Accounts this user follows will show up here."}
                        </p>
                    )}
                </div>
            ) : (
                <ul className="px-2">
                    {shown.map((user) => (
                        <li key={user._id}>
                            <Link
                            href={`/user/${user._id.toString()}`}
                            className="flex items-center justify-between gap-3 px-2 py-2 rounded-lg hover:bg-surface transition-colors"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="relative w-11 h-11 shrink-0 rounded-full overflow-hidden bg-surface">
                                        <Image
                                            src={user.profileImage?.url || "/profile-default.png"}
                                            alt=""
                                            fill
                                            sizes="44px"
                                            className="object-cover"
                                        />
                                    </div>
                                    <span className="text-sm font-semibold truncate">{user.name}</span>
                                </div>
                                <span className="shrink-0 h-8 px-4 inline-flex items-center rounded-lg bg-surface text-sm font-semibold">
                                    View
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default Follows;
