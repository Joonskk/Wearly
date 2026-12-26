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

// Avatar, name, body stats, follow counts and action buttons. Shared by /user/[id] and /mypage.
export default function ProfileHeader({ userId, name, imageUrl, height, weight, followersCount, followingCount, actions }: ProfileHeaderProps) {
    const stats = [height ? `${height}cm` : null, weight ? `${weight}kg` : null].filter(Boolean).join(" · ");

    return (
        <section className="flex items-center gap-5 sm:gap-8 px-5 sm:px-10 py-8 border-b border-line">
            <Image
                src={imageUrl || "/profile-default.png"}
                width={120}
                height={120}
                alt={name ? `${name}'s profile photo` : "Profile photo"}
                priority
                className="shrink-0 rounded-full w-[84px] h-[84px] sm:w-[120px] sm:h-[120px] object-cover"
            />
            <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-bold">{name ?? "Loading..."}</h1>
                {stats && <p className="text-sm text-muted">{stats}</p>}
                <div className="mt-2 flex gap-4 text-sm">
                    <Link href={`/user/${userId}/follows?tab=followers`} className="hover:opacity-70">
                        <span className="font-semibold">{followersCount ?? 0}</span> <span className="text-muted">followers</span>
                    </Link>
                    <Link href={`/user/${userId}/follows?tab=following`} className="hover:opacity-70">
                        <span className="font-semibold">{followingCount ?? 0}</span> <span className="text-muted">following</span>
                    </Link>
                </div>
                {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
            </div>
        </section>
    );
}
