import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getClient } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import StyleCard from "@/app/components/StyleCard";

interface ImageInfo {
    public_id: string;
    url: string;
}

interface Post {
    _id: string;
    userEmail: string;
    sex: string;
    images: ImageInfo[];
    description?: string;
    likes?: string[];
    likesCount?: number;
}

interface BookmarkPageProps {
    searchParams: Promise<{ sex?: string }>;
}

export default async function BookmarkPage({ searchParams }: BookmarkPageProps) {
    const { sex } = await searchParams;

    // 1. Get authenticated session
    const session = await getServerSession(authOptions);
    const userEmail = session?.user?.email;

    if (!userEmail) {
        redirect("/mypage");
    }

    // 2. Connect to MongoDB
    const client = await getClient();
    const db = client.db("wearly");

    // 3. Query the 'bookmarks' collection using the user's email
    const userBookmarks = await db
        .collection("bookmarks")
        .find({ userEmail })
        .toArray();

    if (userBookmarks.length === 0) {
        return (
        <div className="p-8 text-center text-gray-500">
            You haven&apos;t saved any posts yet.
        </div>
        );
    }

    // 4. Extract string postIds and convert them to ObjectIds for the posts query
    const postObjectIds = userBookmarks
        .map((b) => b.postId)
        .filter((id) => id && ObjectId.isValid(id))
        .map((id) => new ObjectId(id));

    // 5. Build query for posts
    const query: Record<string, unknown> = {
        _id: { $in: postObjectIds },
    };

    if (sex && sex !== "all") {
        query.sex = sex;
    }

    // 6. Fetch bookmarked posts from 'posts' collection
    const rawPosts = await db
        .collection("posts")
        .find(query, {
        projection: { _id: 1, userEmail: 1, sex: 1, images: 1, description: 1, likes: 1, likesCount: 1, createdAt: 1 },
        })
        .sort({ createdAt: -1 })
        .toArray();

    const posts: Post[] = rawPosts.map((post) => ({
        _id: post._id.toString(),
        userEmail: post.userEmail,
        sex: post.sex,
        images: post.images,
        description: post.description,
        likes: post.likes || [],
        likesCount: post.likesCount || 0,
    }));

    return (
        <div>
        <div className="grid grid-cols-3 gap-1 mt-4">
            {posts.map((post, index) => (
            <div key={post._id}>
                {post.images[0]?.url ? (
                <StyleCard 
                    postImageURL={post.images[0].url} 
                    postID={post._id} 
                    priority={index === 0} 
                />
                ) : (
                <div className="w-full aspect-[3/4] bg-surface text-muted text-sm flex items-center justify-center">
                    No image
                </div>
                )}
            </div>
            ))}
        </div>
        </div>
    );
}
