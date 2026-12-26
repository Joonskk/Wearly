'use client'

import ImageSelect from '@/app/(Footer)/mypage/newpost/ImageSelect';
import PostDescription from '@/app/(Footer)/mypage/newpost/PostDescription';
import { useState } from 'react';

// Two steps, like Instagram's "Create new post": pick photos, then write the caption and pick tags.
const NewPost = () => {
    const [images, setImages] = useState<File[]>([]);

    return (
        <div className="px-0 md:px-4 md:py-10 pb-24">
            {images.length === 0 ? (
                <ImageSelect onSelect={(files) => setImages(Array.from(files))} />
            ) : (
                <PostDescription images={images} onBack={() => setImages([])} />
            )}
        </div>
    );
}

export default NewPost;
