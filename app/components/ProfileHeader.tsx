import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

interface ProfileHeaderProps {
    userId: string;
    name?: string;
    imageUrl?: string;
    height?: string | number;
    weight?: string | number;
    followersCount?: number;
    followingCount?: number;
    actions?: ReactNode; // Follow button, or Edit profile / Log out on your own page
}

// Instagram-style profile header, shared by /user/[id] and /mypage.
// Phones: small avatar beside the name and counts, buttons full width below.
// Tablet and up: large avatar on the left, name + buttons on one row.
export default function ProfileHeader({ userId, name, imageUrl, height, weight, followersCount, followingCount, actions }: ProfileHeaderProps) {
    const stats = [height ? `${height}cm` : null, weight ? `${weight}kg` : null].filter(Boolean).join(" · ");

    const counts = (
        <div className="flex gap-6 text-[15px]">
            <Link href={`/user/${userId}/follows?tab=followers`} className="hover:opacity-70">
                <span className="font-semibold">{followersCount ?? 0}</span> followers
            </Link>
            <Link href={`/user/${userId}/follows?tab=following`} className="hover:opacity-70">
                <span className="font-semibold">{followingCount ?? 0}</span> following
            </Link>
        </div>
    );

    return (
        <section className="px-5 pt-6 pb-5 md:px-0 md:pt-10 md:pb-11 border-b border-line">
            <div className="flex items-center gap-6 md:gap-0">
                <div className="shrink-0 md:w-[290px] md:flex md:justify-center">
                    <Image
                        src={imageUrl || "/profile-default.png"}
                        width={150}
                        height={150}
                        alt={name ? `${name}'s profile photo` : "Profile photo"}
                        priority
                        className="rounded-full w-[77px] h-[77px] md:w-[150px] md:h-[150px] object-cover"
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        <h1 className="truncate text-xl">{name ?? "Loading..."}</h1>
                        {actions && <div className="hidden md:flex gap-2">{actions}</div>}
                    </div>
                    <div className="mt-2 md:mt-5">{counts}</div>
                    {stats && <p className="mt-1 md:mt-4 text-sm text-muted">{stats}</p>}
                </div>
            </div>
            {actions && <div className="mt-4 flex gap-2 md:hidden [&>*]:flex-1">{actions}</div>}
        </section>
    );
}
