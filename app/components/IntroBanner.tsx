"use client"

import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { Sparkles } from "lucide-react";

// Short "what is this" card for visitors who aren't signed in
const IntroBanner = () => {
    const { status } = useSession();
    if (status !== "unauthenticated") return null; // hidden while loading and when signed in

    return (
        <section className="mx-5 mt-4 rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                <Sparkles size={14} />
                AI-tagged outfits
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug">Share your outfits. AI does the tagging.</h2>
            <p className="mt-1 text-sm text-muted">
                Each photo is tagged with its style, items, colors and season by a vision model.
                Those tags power search, filters and similar-outfit suggestions.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => signIn("google", { callbackUrl: "/mypage" })}
                    className="h-9 cursor-pointer rounded-full bg-ink px-4 text-sm font-medium text-white transition hover:bg-black/80"
                >
                    Sign in with Google
                </button>
                <Link
                    href="/search"
                    className="flex h-9 items-center rounded-full border border-line bg-white px-4 text-sm font-medium transition hover:border-subtle"
                >
                    Explore outfits
                </Link>
            </div>
        </section>
    )
}

export default IntroBanner;
