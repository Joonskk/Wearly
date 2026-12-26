import Link from "next/link";
import Image from "next/image";

interface StyleCardProps {
    postImageURL: string;
    postID: string;
    priority?: boolean;
}

// One tile in a 3-column grid (feeds, profiles, saved). 3:4 like an outfit photo.
export default function StyleCard({postImageURL, postID, priority = false} : StyleCardProps) {
    return (
        <Link href={`/post/${postID}`} className="group relative block aspect-[3/4] overflow-hidden bg-surface">
            <Image 
                src={postImageURL} 
                fill 
                sizes="(max-width: 768px) 33vw, 310px" 
                alt="Outfit photo" 
                priority={priority}
                loading={priority ? "eager" : "lazy"}
                className="object-cover" 
            />
            <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" />
        </Link>
    )
}
