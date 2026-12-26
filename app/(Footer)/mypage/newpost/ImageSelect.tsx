'use client'

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ImagePlus, X } from 'lucide-react';

// Step 1: choose photos, by button or by dropping them on the card
const ImageSelect = ({ onSelect }: { onSelect: (files: FileList) => void }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    return (
        <div className="mx-auto max-w-[540px] md:rounded-xl md:border md:border-line bg-white overflow-hidden">
            <header className="relative flex h-12 items-center justify-center border-b border-line">
                <h1 className="text-[15px] font-semibold">Create new post</h1>
                <Link href="/mypage" aria-label="Cancel" className="absolute left-3 p-1 text-muted hover:text-ink">
                    <X size={22} />
                </Link>
            </header>

            <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    if (e.dataTransfer.files.length > 0) onSelect(e.dataTransfer.files);
                }}
                className={`flex aspect-square flex-col items-center justify-center gap-4 px-6 text-center transition-colors ${dragging ? "bg-sky-50" : ""}`}
            >
                <ImagePlus size={72} strokeWidth={1} className="text-ink" />
                <p className="text-xl">Drag photos here</p>
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="h-9 cursor-pointer rounded-lg bg-sky-500 px-4 text-sm font-semibold text-white transition hover:bg-sky-600"
                >
                    Select from device
                </button>
                <input
                    type="file"
                    accept="image/*"
                    multiple
                    ref={inputRef}
                    onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) onSelect(e.target.files);
                    }}
                    className="hidden"
                />
            </div>
        </div>
    );
};

export default ImageSelect;
