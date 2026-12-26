'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/context/UserContext'
import Image from 'next/image';
import HashtagSelector from '@/app/components/HashtagSelector';
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";

type ImageInfo = {
    public_id: string;
    url: string;
};

// Step 2: preview on the left (top on phones), caption and style tags on the right
export default function PostDescription({ images, onBack } : { images: File[]; onBack: () => void }){
    
    const router = useRouter();
    const { userData } = useUser();
    
    const [currentIndex, setCurrentIndex] = useState<number>(0);
    const [description, setDescription] = useState<string>("");
    const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
    const [imageInfos, setImageInfos] = useState<ImageInfo[]>([]);
    const [isUploadingImages, setIsUploadingImages] = useState<boolean>(true);
    const [isPosting, setIsPosting] = useState<boolean>(false);

    // One object URL per photo, created and freed in the same effect (safe under Strict Mode's double run)
    const [previews, setPreviews] = useState<string[]>([]);
    useEffect(() => {
        const urls = images.map((file) => URL.createObjectURL(file));
        setPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [images]);

    useEffect(() => {
        async function uploadImagesToCloudinary() {
            setIsUploadingImages(true);
            try {
                const uploaded: ImageInfo[] = [];
                for (const file of images) {
                    const formData = new FormData();
                    formData.append('file', file);
                    formData.append('upload_preset', 'wearly_images');
                    formData.append('folder', 'wearly_posts');

                    const res = await fetch('https://api.cloudinary.com/v1_1/wearly/image/upload', {
                        method: 'POST',
                        body: formData,
                    });

                    const data = await res.json();
                    if (data.secure_url) {
                        uploaded.push({
                            url: data.secure_url,
                            public_id: data.public_id,
                        });
                    }
                }
                setImageInfos(uploaded);
            } catch (err) {
                console.error('❌ Cloudinary upload error:', err);
            } finally {
                setIsUploadingImages(false);
            }
        }

        if (images.length > 0) {
            uploadImagesToCloudinary();
        }
    }, [images])

    const prevImage = () => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const nextImage = () => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    const handleSubmit = async () => {
        
        if (imageInfos.length === 0) {
            alert('Images are still uploading. Please wait a moment.');
            return;
        }
        
        setIsPosting(true);

        try {    
            // Posting to MongoDB
            const response = await fetch('/api/post/create-post',{
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    authorName: userData?.name,
                    sex: userData?.sex,
                    images: imageInfos,
                    description,
                    styles: selectedStyles,
                    items: [],
                    season: '',
                    likes: [],
                    likesCount: 0,
                }),
            })

            const result = await response.json();
            console.log("Post saved:", result);

            if (result.success) {
                router.push('/mypage');
            }

        } catch(err) {
            console.error("Error:", err);
            alert("Something went wrong while uploading.");
        } finally {
            setIsPosting(false);
        }
    }

    const currentImageUrl = imageInfos[0]?.url || null;

    const canShare = !isPosting && !isUploadingImages;

    return (
        <div className="mx-auto max-w-[880px] md:rounded-xl md:border md:border-line bg-white overflow-hidden">
            <header className="relative flex h-12 items-center justify-center border-b border-line">
                <button
                    onClick={onBack}
                    disabled={isPosting}
                    aria-label="Choose different photos"
                    className="absolute left-3 p-1 cursor-pointer disabled:opacity-40"
                >
                    <ArrowLeft size={22} />
                </button>
                <h1 className="text-[15px] font-semibold">New post</h1>
                <button
                    onClick={handleSubmit}
                    disabled={!canShare}
                    className="absolute right-4 text-sm font-semibold text-sky-500 hover:text-sky-700 cursor-pointer disabled:text-sky-200 disabled:cursor-not-allowed"
                >
                    {isPosting ? "Sharing..." : isUploadingImages ? "Uploading..." : "Share"}
                </button>
            </header>

            <div className="md:grid md:grid-cols-[minmax(0,1fr)_340px]">
                {/* Photo preview */}
                <div className="relative aspect-[3/4] bg-black">
                    {previews[currentIndex] && <Image
                        src={previews[currentIndex]}
                        fill
                        alt={`Photo ${currentIndex + 1} of ${images.length}`}
                        unoptimized // local blob: preview, nothing to optimize
                        className="object-cover"
                    />}
                    {images.length > 1 && (
                    <>
                        <button onClick={prevImage} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white hover:bg-black/70 cursor-pointer">
                            <ChevronLeft size={18} />
                        </button>
                        <button onClick={nextImage} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white hover:bg-black/70 cursor-pointer">
                            <ChevronRight size={18} />
                        </button>
                        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
                            {images.map((_, i) => (
                                <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === currentIndex ? "bg-white" : "bg-white/40"}`} />
                            ))}
                        </div>
                    </>
                    )}
                </div>

                {/* Caption and tags */}
                <div className="flex flex-col md:border-l md:border-line md:max-h-[453px] md:overflow-y-auto">
                    <div className="flex items-center gap-3 px-4 pt-4">
                        <Image
                            src={userData?.profileImage?.url || "/profile-default.png"}
                            width={28}
                            height={28}
                            alt=""
                            className="h-7 w-7 rounded-full object-cover"
                        />
                        <span className="text-sm font-semibold">{userData?.name}</span>
                    </div>
                    <textarea
                        placeholder="Write a caption..."
                        className="h-[140px] w-full resize-none px-4 py-3 text-[15px] focus:outline-none"
                        value={description}
                        onChange={(e)=>setDescription(e.target.value)}
                    />
                    <div className="border-t border-line px-4 py-3">
                        <HashtagSelector
                            imageUrl={currentImageUrl}
                            selectedTags={selectedStyles}
                            onChange={setSelectedStyles}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
