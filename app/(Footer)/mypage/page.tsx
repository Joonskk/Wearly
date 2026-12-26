"use client"

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { signOut } from "next-auth/react";
import { useUser } from "@/app/context/UserContext";
import LoginButton from '@/app/components/LoginButton';
import ProfileHeader from "@/app/components/ProfileHeader";
import InfiniteFeed, { type FeedCard } from "@/app/components/InfiniteFeed";
import { Menu, Plus } from "lucide-react";

export default function MyPage() {
    const router = useRouter();

    const { userData, userDataLoaded, email, session } = useUser();

    const [myPost, setMyPost] = useState<FeedCard[] | null>(null); // null = not loaded yet
    const [myCursor, setMyCursor] = useState<string | null>(null);
    const userId = userData?._id;

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLDivElement>(null);

    // Guard for unregistered users
    useEffect(() => {
        if (session && userDataLoaded && !userData) {
            router.replace("/mypage/signup");
        }
    }, [session, userData, userDataLoaded, router]);

    // Fetch logged user's post
    useEffect(() => {
        if (!session || !email || !userData) return;

        const fetchMyPosts = async () => {
            try {
                const response = await fetch(`/api/posts?author=${encodeURIComponent(email)}`);
                if (response.ok) {
                    const data = await response.json();
                    setMyPost(data.posts.map((p: { _id: string; images: { url: string }[] }) => ({ _id: p._id, imageUrl: p.images[0]?.url })));
                    setMyCursor(data.nextCursor);
                } else {
                    console.error('Failed to load user')
                }
            } catch (error) {
                console.error('API error:', error)
            }
        }

        fetchMyPosts();
    }, [session, email, userData])

    // My Page Menu
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                menuButtonRef.current &&
                !menuButtonRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };

        if (menuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuOpen]);

    // Edit Profile
    const handleEditClick = () => {
        if (!userData) return;
        router.push(`/mypage/settings/accounts/edit`);
    }

    // Google Login UI
    if (!session) {
        return (
            <div className="login-form flex flex-col justify-center items-center h-screen">
                <div className="font-bold text-[15px]">
                    Login to view My Page
                </div>
                <LoginButton />
            </div>
        )
    }

    return (
        <div className="min-h-screen relative">
            <div className="flex flex-col">
                <ProfileHeader
                    userId={userId ?? ""}
                    name={userData?.name}
                    imageUrl={userData?.profileImage?.url}
                    height={userData?.height}
                    weight={userData?.weight}
                    followersCount={userData?.followersCount}
                    followingCount={userData?.followingCount}
                    actions={
                        <>
                            <button
                                onClick={handleEditClick}
                                className="h-9 px-4 text-sm cursor-pointer font-semibold bg-surface border border-line hover:bg-line rounded-lg transition"
                            >
                                Edit profile
                            </button>
                            <button
                                onClick={() => signOut({ callbackUrl: "/home" })}
                                className="h-9 px-4 text-sm cursor-pointer font-semibold bg-surface border border-line hover:bg-line rounded-lg transition"
                            >
                                Log out
                            </button>
                        </>
                    }
                />
                <div className="flex absolute top-4 right-4">
                    <Link // 새 게시물 버튼
                        href="/mypage/newpost"
                        aria-label="New post"
                        className="flex items-center justify-center text-ink border-2 border-ink rounded-[8px] w-[30px] h-[30px] mr-[20px] opacity-60 hover:opacity-100 hover:bg-ink hover:text-white active:scale-90 transition"
                    >
                        <Plus size={20} strokeWidth={2.5} />
                    </Link>
                    <div // 메뉴창 토글 버튼
                        ref={menuButtonRef}
                        className="flex justify-center items-center cursor-pointer opacity-60 hover:opacity-100 active:scale-90 transition-all duration-100"
                        onClick={(e) => {
                            e.stopPropagation(); // 메뉴 버튼 클릭 이벤트가 외부로 안 퍼지게
                            setMenuOpen((prev) => !prev);
                        }}
                    >
                        <Menu size={25} aria-label="Menu" />
                    </div>
                    {menuOpen && (
                        <div
                            ref={menuRef}
                            className="absolute top-[40px] right-0 w-[250px] bg-white shadow-lg border border-gray-100 rounded-xl p-[10px] z-100"
                            onClick={(e) => e.stopPropagation()} // 메뉴 내부 클릭 시 닫힘 방지
                        >
                            <div
                                className="p-[15px] text-[15px] cursor-pointer bg-white hover:bg-gray-100 rounded-xl active:text-gray-500"
                                onClick={handleEditClick}
                            >
                                Settings
                            </div>
                            <div
                                className="p-[15px] text-[15px] cursor-pointer bg-white hover:bg-gray-100 rounded-xl active:text-gray-500"
                                onClick={() => router.push('/mypage/settings/accounts/edit')}
                            >
                                My activity
                            </div>
                            <div
                                className="p-[15px] text-[15px] cursor-pointer bg-white hover:bg-gray-100 rounded-xl active:text-gray-500"
                                onClick={() => router.push('/mypage/settings/accounts/edit')}
                            >
                                Switch mode
                            </div>
                            <div
                                className="p-[15px] text-[15px] cursor-pointer bg-white hover:bg-gray-100 rounded-xl active:text-gray-500"
                                onClick={() => signOut({ callbackUrl: "/home" })}
                            >
                                Log out
                            </div>
                        </div>
                    )}
                </div>
                <div className="mb-[60px]">
                    {myPost && email && (
                        <InfiniteFeed key={email} initialPosts={myPost} initialCursor={myCursor} query={`author=${encodeURIComponent(email)}`} />
                    )}
                </div>
            </div>
        </div>
    )
}