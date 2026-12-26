"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/app/context/UserContext";
import LoginButton from "@/app/components/LoginButton";
import ProfileHeader from "@/app/components/ProfileHeader";
import InfiniteFeed, { type FeedCard } from "@/app/components/InfiniteFeed";

type ImageInfo = {
    public_id: string;
    url: string;
};

type User = {
    _id: string;
    name: string;
    height?: string;
    weight?: string;
    email: string;
    profileImage?: ImageInfo;
    followersCount?: number;
    followingCount?: number;
};

interface UserPageClientProps {
    initialUser: User;
    initialPosts: FeedCard[];
    initialCursor: string | null;
    userId: string;
}

export default function UserPage({ initialUser, initialPosts, initialCursor, userId,}: UserPageClientProps) {
    const router = useRouter();
    const { email, session, refetchUserData } = useUser();

    const [userData, setUserData] = useState<User>(initialUser);
    const [isFollowed, setIsFollowed] = useState<boolean>(false);

    // Redirect to mypage if the viewing user is looking at their own profile
    useEffect(() => {
        if (session && userData.email === email) {
        router.push("/mypage");
        }
    }, [session, email, userData.email, router]);

    // Fetch follow status on load
    useEffect(() => {
        if (!email || !userData.email) return;

        const fetchFollowStatus = async () => {
        try {
            const res = await fetch(
            `/api/follow?sessionUserEmail=${email}&postAuthorEmail=${userData.email}`
            );
            if (res.ok) {
            const data = await res.json();
            setIsFollowed(data.isFollowing);
            }
        } catch (err) {
            console.error("API call error while checking follow status:", err);
        }
        };

        fetchFollowStatus();
    }, [userData.email, email]);

    const handleFollow = async () => {
        try {
        const res = await fetch("/api/follow", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            sessionUserEmail: email,
            postAuthorEmail: userData.email,
            }),
        });

        const data = await res.json();

        const updatedFollowed = data.isFollowing;
        setIsFollowed(updatedFollowed);

        setUserData((prev) => {
            const currentFollowers = prev.followersCount || 0;
            const newFollowersCount = updatedFollowed
            ? currentFollowers + 1
            : currentFollowers - 1;

            return {
            ...prev,
            followersCount: Math.max(0, newFollowersCount),
            };
        });

        refetchUserData();
        } catch (err) {
        console.error("Error during follow operation: ", err);
        }
    };

    if (!session) {
        return (
        <div className="login-form flex flex-col justify-center items-center h-screen">
            <div className="font-bold text-[15px]">Login to view My Page</div>
            <LoginButton />
        </div>
        );
    }

    return (
        <div className="h-screen">
        <div className="flex flex-col">
            <ProfileHeader
                userId={userId}
                name={userData.name}
                imageUrl={userData.profileImage?.url}
                height={userData.height}
                weight={userData.weight}
                followersCount={userData.followersCount}
                followingCount={userData.followingCount}
                actions={
                    <button
                        className={`h-8 px-5 rounded-lg text-sm font-semibold cursor-pointer transition ${
                            isFollowed ? "bg-surface text-ink hover:bg-line" : "bg-sky-500 text-white hover:bg-sky-600"
                        }`}
                        onClick={handleFollow}
                    >
                        {isFollowed ? "Following" : "Follow"}
                    </button>
                }
            />

            <div className="mb-[60px]">
            <InfiniteFeed
                key={userId}
                initialPosts={initialPosts}
                initialCursor={initialCursor}
                query={`author=${encodeURIComponent(initialUser.email)}`}
            />
            </div>
        </div>
        </div>
    );
}
