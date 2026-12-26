"use client";

import { useState, useEffect } from "react";
import { ALLOWED_STYLES, MAX_HASHTAGS_PER_POST } from "@/lib/constants";
import { Sparkles } from "lucide-react";

interface HashtagSelectorProps {
    imageUrl: string | null;
    selectedTags: string[];
    onChange: (tags: string[]) => void;
}

export default function HashtagSelector({imageUrl, selectedTags, onChange}: HashtagSelectorProps) {
    const [aiTags, setAiTags] = useState<string[]>([]);
    const [loadingAi, setLoadingAi] = useState(false);

    // Fetch AI tags whenever a new image is uploaded
    useEffect(() => {
    if (!imageUrl) {
        setAiTags([]);
        return;
    }

    async function fetchAiTags() {
        setLoadingAi(true);
        try {
            const res = await fetch("/api/ai/generate-tags", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageUrl }),
            });
            const result = await res.json();

            if (result.success && result.data?.styles) {
                setAiTags(result.data.styles.slice(0, 3));
            }
        } catch (err) {
            console.error("Failed to fetch AI tags:", err);
        } finally {
            setLoadingAi(false);
        }
    }

    fetchAiTags();
}, [imageUrl]);

const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
        onChange(selectedTags.filter((t) => t !== tag));
    } else {
        if (selectedTags.length < MAX_HASHTAGS_PER_POST) {
            onChange([...selectedTags, tag]);
        }
    }
};

const chip = (tag: string, key: string, suggested = false) => {
    const isSelected = selectedTags.includes(tag);
    const isFull = !isSelected && selectedTags.length >= MAX_HASHTAGS_PER_POST;
    return (
        <button
            key={key}
            type="button"
            onClick={() => toggleTag(tag)}
            disabled={isFull}
            aria-pressed={isSelected}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                suggested
                    ? "ai-chip"
                    : `border ${isSelected ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-subtle"}`
            }`}
        >
            #{tag}
        </button>
    );
};

return (
    <div className="space-y-4">
        {/* Suggested for this photo (filled in once the photo is uploaded) */}
        {(loadingAi || aiTags.length > 0) && (
            <div>
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-indigo-700">
                    <Sparkles size={13} />
                    Suggested for this photo
                </p>
                {loadingAi ? (
                    <div className="flex gap-1.5">
                        {[64, 80, 56].map((w) => (
                            <span key={w} style={{ width: w }} className="h-6 animate-pulse rounded-full bg-indigo-100" />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-1.5">{aiTags.map((tag) => chip(tag, `ai-${tag}`, true))}</div>
                )}
            </div>
        )}

        {/* All allowed styles */}
        <div>
            <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-ink">Style tags</p>
                <span className="text-xs text-muted">{selectedTags.length}/{MAX_HASHTAGS_PER_POST}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">{ALLOWED_STYLES.map((style) => chip(style, style))}</div>
        </div>
    </div>
  );
}
