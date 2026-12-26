"use client"

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@/app/context/UserContext";
import { X, ArrowUp } from "lucide-react";
import Image from "next/image";
import PostMenu from "./PostMenu";
import SimilarPosts from "@/app/components/SimilarPosts";
import { AiStatus } from "@/lib/constants";
import { ArrowLeft, Bookmark, Ellipsis, EllipsisVertical, Heart, Link2, MessageCircle } from "lucide-react";

type Post = {
    _id: string;
    userEmail: string;
    images: ImageInfo[];
    description: string;
    likes: string[];
    likesCount: number;
    createdAt: string;
    aiStatus?: AiStatus;
    styles?: string[];
    items?: string[];
}

type ImageInfo = {
    public_id: string;
    url: string;
};

type User = {
    _id: string;
    name: string;
    height?: string;
    weight?: string;
    email?: string;
    profileImage: ImageInfo;
    following?: string[];
    follower?: string[];
}

type Comment = {
    _id?: string;
    postId?: string;
    userId: string;
    userEmail?: string;
    userName: string;
    profileImage?: string;
    text: string;
    createdAt: string;
}

interface PostViewProps {
    initialPost: Post;
    initialAuthor: User | null;
}

export default function PostView({initialPost, initialAuthor} : PostViewProps) {

    const router = useRouter();
    const params = useParams();
    const postId = (params?.postId as string) || initialPost._id;

    const { userData, email, refetchUserData } = useUser();

    const [post] = useState<Post>(initialPost);
    const [user] = useState<User | null>(initialAuthor);
    const [images] = useState<ImageInfo[]>(initialPost.images || []);
    const [likesCount, setLikesCount] = useState<number>(initialPost.likesCount || 0);
    const [createdAt] = useState<string>(initialPost.createdAt || "");
    const tags = [...(initialPost.styles ?? []), ...(initialPost.items ?? [])];

    const [liked, setLiked] = useState<boolean>(
        email ? initialPost.likes?.includes(email) : false
    );
    const [showComments, setShowComments] = useState<boolean>(false);
    const [comment, setComment] = useState<string>("");
    const [commentsList, setCommentsList] = useState<Comment[]>([]);
    const [isEditingComment, setIsEditingComment] = useState<boolean>(false);
    const [bookmarked, setBookmarked] = useState<boolean>(false);
    const [isFollowed, setIsFollowed] = useState<boolean>(false);
    const [copied, setCopied] = useState<boolean>(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const [commentId, setCommentId] = useState<string | undefined>("");
    const [showCommentMenu, setShowCommentMenu] = useState<{[key : string] : boolean}>({});
    const [showPostMenu, setShowPostMenu] = useState<boolean>(false);
    const [currentIndex, setCurrentIndex] = useState<number>(0);

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const moveToUserPage = () => {
        if (user?._id) {
            router.push(`/user/${user._id}`);
        }
    }

    const moveToCommentUserPage = (userId: string) => {
        if (userId) {
            router.push(`/user/${userId}`);
        }
    }

    const prevImage = () => {
        setCurrentIndex((prev) => (prev === 0 ? 0 : prev - 1));
    };

    const nextImage = () => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? images.length - 1 : prev + 1));
    };

    const toggleLike = async () => {
        if(!userData){
            router.push("/mypage");
            return;
        }

        const likedAfterAction = !liked;
        setLiked(likedAfterAction);
        setLikesCount(likedAfterAction ? likesCount + 1 : likesCount - 1);

        try{
            const res = await fetch('/api/post/toggle-likes',{
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    postId,
                }),
            })

            const data = await res.json();
            setLikesCount(data.likesCount);
        } catch(err) {
            console.error("Failed to toggle likes: ", err)
            setLiked(!likedAfterAction);
            setLikesCount(likedAfterAction ? likesCount - 1 : likesCount + 1);
        }
    }

    const toggleComment = () => {
        setShowComments((prev)=>!prev);
    }

    const toggleBookmark = async () => {
        if(!userData){
            router.push("/mypage");
            return;
        }
        
        try{
            const res = await fetch('/api/post/toggle-bookmarks',{
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    postId,
                    userEmail: email,
                }),
            })

            const data = await res.json();
            setBookmarked(data.bookmarked);
        } catch(err) {
            console.error("Failed to toggle bookmarks: ", err)
        }
    }

    const copyURL = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);

            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            timerRef.current = setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch (err) {
            console.error("Failed to copy URL", err);
        }
    }

    const handleInput = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";
            const minHeight = "36px";
            textarea.style.height = minHeight;
            textarea.style.height = `${textarea.scrollHeight}px`;
            setComment(textarea.value);
        }
    };

    const deleteInput = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.value = ""
        }
        setComment("");
    }

    const handleSubmit = async (e : React.FormEvent) => {
        e.preventDefault();

        if(!userData){
            router.push("/mypage");
            return;
        }

        const textarea = textareaRef.current;
        
        try {
            const res = await fetch('/api/post/comments', {
                method: "POST",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    postId,
                    userId: userData._id,
                    userEmail: email,
                    profileImage: userData.profileImage?.url || "/profile-default.png",
                    userName: userData.name,
                    text: comment,
                })
            })

            const result = await res.json();

            if (result.success) {
                if(textarea) textarea.value = "";
                setComment("");
                setCommentsList(prev => [...prev, result.comment]);
                setShowComments(true);
                router.refresh();
            }
            
        } catch(err) {
            console.error("Error:", err);
            alert("Something went wrong while uploading.");
        }
    }

    const handleEditSubmit = async (e : React.FormEvent) => {
        e.preventDefault();
        if (!userData || !email) return;
        
        const textarea = textareaRef.current;

        try {
            const res = await fetch(`/api/post/comments/${commentId}`,{
                method: "PATCH",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: comment }),
            });

            if(res.ok) {
                if(textarea) textarea.value = "";
                setComment("");
                const editedCommentWithInfo : Comment = {
                    _id: commentId,
                    postId,
                    userId: userData._id,
                    userEmail: email,
                    userName: userData.name,
                    profileImage: userData.profileImage?.url || "/profile-default.png",
                    text: comment,
                    createdAt: "now",
                };
            
                setCommentsList(prev => prev.map(comment => comment._id === editedCommentWithInfo._id ? editedCommentWithInfo : comment));
                setShowComments(true);
                router.refresh();
            }

        } catch(err) {
            console.error('Error editing comment:', err);
        } finally {
            setIsEditingComment(false);
        }
    }

    const getTimeAgo = (dateStr: string) => {
        if(dateStr === "now") return "now";

        const now = new Date();
        const past = new Date(dateStr);
        const diffMs = now.getTime() - past.getTime();
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHrs = Math.floor(diffMin / 60);
        const diffDays = Math.floor(diffHrs / 24);
    
        if (diffSec < 60) return `${diffSec}s`;
        if (diffMin < 60) return `${diffMin}m`;
        if (diffHrs < 24) return `${diffHrs}h`;
        if (diffDays < 2) return `${diffDays} day`;
        if (diffDays < 7) return `${diffDays} days`;
    
        const year = past.getFullYear();
        const month = String(past.getMonth() + 1).padStart(2, '0');
        const day = String(past.getDate()).padStart(2, '0');

        return `${year}.${month}.${day}`;
    };

    const toggleCommentMenu = (key : string | undefined) => {  
        if(!key) return;

        setShowCommentMenu((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    }

    const deleteComment = async (commentId : string | undefined) => {
        try {
            const res = await fetch(`/api/post/comments/${commentId}`,{
                method: "DELETE",
            });

            if (!res.ok) {
                throw new Error('Failed to delete comment');
            }

            if (res.ok) {
                setCommentsList((prev) => prev.filter(c => c._id !== commentId));
            }
        } catch(err) {
            console.error('Error deleting comment:', err);
        } finally {
            router.refresh();
        }
    }

    const clickEdit = (commentId : string | undefined, originalText : string) => {
        toggleCommentMenu(commentId);
        setIsEditingComment(true);

        const textarea = textareaRef.current;
        if(textarea){
            textarea.focus();
            textarea.value = originalText;
            setComment(originalText);
            textarea.style.height = "auto";
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }

    const handleFollow = async () => {
        if(!userData){
            router.push("/mypage");
            return;
        }

        try {
            const res = await fetch('/api/follow', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionUserEmail: email,
                    postAuthorEmail: post.userEmail,
                })
            })

            const data = await res.json();
            setIsFollowed(data.isFollowing);
            refetchUserData();
        } catch(err) {
            console.error("Error following user: ", err)
        }
    }

    useEffect(() => {
        if (!email) return;

        setLiked(post.likes?.includes(email) ?? false);

        const fetchBookmark = async () => {
            try {
                const response = await fetch(`/api/post/toggle-bookmarks?postId=${postId}&userEmail=${email}`);
                const data = await response.json();
                setBookmarked(data.bookmarked);
            } catch (err) {
                console.error("Bookmark fetch error:", err);
            }
        };

        const fetchFollow = async () => {
            if (!post.userEmail) return;
            try {
                const res = await fetch(`/api/follow?sessionUserEmail=${email}&postAuthorEmail=${post.userEmail}`);
                if (res.ok) {
                    const data = await res.json();
                    setIsFollowed(data.isFollowing);
                }
            } catch (err) {
                console.error("Follow fetch error:", err);
            }
        };

        fetchBookmark();
        fetchFollow();
    }, [email, postId, post.userEmail, post.likes]);

    useEffect(() => {
        const fetchComments = async () => {
            try {
                const res = await fetch("/api/post/comments");
                if (res.ok) {
                    const data = await res.json();
                    const foundComments: Comment[] = data.comments.filter((c: Comment) => c.postId === postId);
                    setCommentsList(foundComments);
                }
            } catch (err) {
                console.error("Comments fetch error:", err);
            }
        };

        fetchComments();
    }, [postId]);

    return (
        <div className="flex flex-col w-full relative mb-[60px] md:mt-8 md:px-4">
            <button 
                onClick={() => router.back()}
                aria-label="Go back"
                className="relative cursor-pointer mt-[20px] mb-[10px] ml-[20px] w-[30px] h-[30px] flex justify-center items-center md:hidden"
            >
                <ArrowLeft size={26} />
            </button>
            {/* Phones: one column. Tablet and up: photo on the left, details on the right (like Instagram) */}
            <div className="md:grid md:grid-cols-[minmax(0,1fr)_335px] md:grid-rows-[auto_1fr] md:border md:border-line md:rounded-md md:overflow-hidden">
                {/* Author Info */}
                <div className="relative w-full h-[60px] flex items-center md:col-start-2 md:row-start-1 md:border-b md:border-line">
                    <Image src={user?.profileImage?.url || "/profile-default.png"} 
                        width={36} 
                        height={36} 
                        alt="User Profile Image" 
                        className="rounded-full m-[10px] w-[36px] h-[36px] cursor-pointer object-cover" 
                        onClick={moveToUserPage} 
                    />
                    <div>
                        <div className="font-bold text-[16px] h-[22px] cursor-pointer" onClick={moveToUserPage}>
                            {user?.name || "unknown user"}
                        </div>
                        <div className="text-[13px] h-[20px]">
                            {user?.height}cm · {user?.weight}kg
                        </div>
                    </div>
                    {
                        user?.email === email ?
                        <div className="flex absolute right-4">
                            <button
                                aria-label="Post options"
                                className="flex justify-center items-center cursor-pointer text-muted hover:text-ink transition-colors"
                                onClick={()=>setShowPostMenu(!showPostMenu)}
                            >
                                <Ellipsis size={24} />
                            </button>
                        </div>
                        :
                        <button 
                            className={`ml-auto mr-[10px] cursor-pointer 
                                        ${isFollowed ? "bg-surface text-ink hover:bg-line" : "bg-sky-500 text-white hover:bg-sky-600"} 
                                        font-semibold text-[13px] px-[14px] py-[6px] rounded-lg transition`}
                            onClick={handleFollow}
                        >
                            {isFollowed ? "Following" : "Follow"}
                        </button>
                    }
                </div>

                {/* Images */}
                <div className="relative w-full aspect-[3/4] mx-auto flex items-center justify-center bg-black md:col-start-1 md:row-start-1 md:row-span-2">
                    {images[currentIndex] ? (
                    <Image
                        src={images[currentIndex].url}
                        fill
                        alt={`Preview ${currentIndex}`}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority
                        className="w-full h-full object-cover"
                    />
                    ) : (
                        <div>No Image</div>
                    )}
                    {images.length > 1 && (
                    <>
                        <button 
                            onClick={prevImage} 
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white opacity-20 hover:opacity-80 text-black font-bold px-1 py-1 rounded-full shadow"
                        >
                            ◀
                        </button>
                        <button 
                            onClick={nextImage} 
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white opacity-20 hover:opacity-80 text-black font-bold px-1 py-1 rounded-full shadow"
                        >
                            ▶
                        </button>
                    </>
                    )}
                </div>

                {/* Actions, likes and caption: under the photo on phones, right column on wider screens */}
                <div className="md:col-start-2 md:row-start-2 md:flex md:flex-col md:pb-4">
                {/* Engagement Bar */}
                <div className="w-full h-[50px] flex items-center md:border-t md:border-line">
                    <button aria-label={liked ? "Unlike" : "Like"} aria-pressed={liked} className="ml-[20px] cursor-pointer transition-transform active:scale-90" onClick={toggleLike}>
                        <Heart size={25} className={liked ? "fill-red-500 text-red-500" : ""} />
                    </button>
                    <button aria-label="Comments" className="ml-[22px] cursor-pointer" onClick={toggleComment}>
                        <MessageCircle size={25} />
                    </button>
                    <button aria-label="Copy link" className="ml-[22px] cursor-pointer" onClick={copyURL}>
                        <Link2 size={25} />
                    </button>
                    <button aria-label={bookmarked ? "Remove from saved" : "Save"} aria-pressed={bookmarked} className="ml-auto mr-[20px] cursor-pointer" onClick={toggleBookmark}>
                        <Bookmark size={25} className={bookmarked ? "fill-ink" : ""} />
                    </button>
                </div>

                <div className="ml-[20px] font-bold text-[15px]">
                    {likesCount} likes
                </div>

                {/* Post Caption */}
                <div className="ml-[20px] mr-[20px] md:order-first md:flex-1 md:pt-4">
                    <div className="font-bold inline-block mr-[10px]">{user?.name}</div>
                    <div className="inline">{post?.description}</div>
                    <div className="text-gray-400">{createdAt && getTimeAgo(createdAt)}</div>
                    {(post?.aiStatus === "pending" || post?.aiStatus === "processing") && (
                        <div className="text-gray-400 text-[13px]">✨ AI is tagging this outfit…</div>
                    )}
                    {tags.length > 0 && (
                        <div className="mt-1 text-sm text-sky-800">{tags.map((t) => `#${t}`).join(" ")}</div>
                    )}
                </div>
                </div>
            </div>

            {/* Recommendations Grid */}
            <div className="px-4 pb-10">
                <SimilarPosts currentPostId={postId} />
            </div>

            <PostMenu showPostMenu={showPostMenu} setShowPostMenu={setShowPostMenu} copyURL={copyURL} />

            {/* Comments Overlay Drawer */}
            <div className="fixed inset-0 z-50 flex justify-center items-end pointer-events-none md:pl-[72px] xl:pl-[244px]">
                <div
                    className={`absolute inset-0 bg-black transition-opacity duration-300 ${
                    showComments ? "opacity-50 pointer-events-auto" : "opacity-0"
                    }`}
                    onClick={() => {
                        toggleComment();
                        toggleCommentMenu(commentId);
                    }}
                />
                <div
                    className={`relative bg-white rounded-t-xl w-full max-w-[750px] h-[70%] p-[20px] transform transition-transform duration-300 ${
                    showComments ? "translate-y-0" : "translate-y-full"
                    } pointer-events-auto`}
                >
                    <div className="h-[30px] flex items-center font-bold text-[18px] w-[98%] mx-auto mb-4">
                        <span className="mr-1">Comments</span>
                        <span className="text-[16px] align-middle leading-none">({commentsList.length})</span>
                    </div>

                    <div className="flex-1 overflow-y-scroll h-[calc(100%-100px)] space-y-3 mb-4 w-[98%] mx-auto">
                    {
                        commentsList.map((comment, index) => (
                            <div key={comment._id || index} className="text-sm text-gray-700 w-full mb-[20px]">
                                <div className="flex">
                                    <Image 
                                        src={comment.profileImage || "/profile-default.png"} 
                                        width={35} 
                                        height={35} 
                                        alt="User Profile Image" 
                                        className="rounded-full w-[35px] h-[35px] cursor-pointer object-cover mr-[10px]" 
                                        onClick={() => moveToCommentUserPage(comment.userId)} 
                                    />
                                    <div className="flex-1">
                                        <div className="flex">
                                            <span className="font-bold">{comment.userName}</span>
                                            <div className="ml-[10px]" >
                                                {getTimeAgo(comment.createdAt)}
                                            </div>
                                        </div>
                                        <div>
                                            {comment.text}
                                        </div>
                                    </div>
                                    <div className="w-[40px] relative">
                                        { comment.userEmail === email &&
                                        <button
                                            aria-label="Comment options"
                                            className={`cursor-pointer hover:opacity-100 ${showCommentMenu[comment._id ?? ""] ? "opacity-100" : "opacity-50"}`}
                                            onClick={() => {
                                                toggleCommentMenu(comment._id)
                                                setCommentId(comment._id)
                                            }}
                                        >
                                            <EllipsisVertical size={16} />
                                        </button>
                                        }
                                        { showCommentMenu[comment._id ?? ""] &&
                                        <div className="absolute right-[10px] z-5 w-[45px] h-[60px] flex flex-col justify-center items-center bg-white border border-gray-300 rounded text-[12px]">
                                            <button 
                                            className="cursor-pointer w-full h-full hover:bg-gray-200 duration-200"
                                            onClick={()=>{clickEdit(comment._id, comment.text)}}
                                            >
                                                Edit
                                            </button>
                                            <button
                                            className="cursor-pointer w-full h-full hover:bg-gray-200 duration-200"
                                            onClick={()=>{deleteComment(comment._id)}}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                        }
                                    </div>
                                </div>
                            </div>
                        ))
                    }
                    </div>

                    <form
                    onSubmit={isEditingComment ? handleEditSubmit : handleSubmit}
                    className="w-[calc(100%-40px)] absolute bottom-[14px]"
                    >
                        <div className="relative w-full">
                            <textarea
                                ref={textareaRef}
                                onInput={handleInput}
                                rows={1}
                                required
                                className="w-full border rounded-md p-2 pr-17 text-sm resize-none h-[36px] min-h-[36px] focus:outline-none"
                                placeholder="Add a comment..."
                            />
                            {comment ?
                            (
                            <div>
                                <div className="absolute right-[40px] bottom-[14px] w-[20px] h-[20px] rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">
                                    <X size={12} className="text-white cursor-pointer" onClick={deleteInput} />
                                </div>

                                <button type="submit" className="absolute right-[10px] bottom-[14px] w-[20px] h-[20px] rounded-full bg-black flex items-center justify-center cursor-pointer">
                                    <ArrowUp size={12} className="text-white" />
                                </button>
                            </div>
                            ) :
                            (
                            <div className="absolute right-[10px] bottom-[14px] w-[20px] h-[20px] rounded-full bg-gray-200 flex items-center justify-center">
                                <ArrowUp size={12} className="text-white" />
                            </div>
                            )
                            }
                        </div>
                    </form>
                </div>
            </div>
            
            {/* Link Copied Notification */}
            <div className={`fixed left-1/2 -translate-x-1/2 bottom-[80px] w-[90%] max-w-[700px] h-[50px] flex justify-center items-center bg-black/80 text-white text-sm px-2 py-1 rounded transition-all duration-300 ${
                copied
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4 pointer-events-none"
                }`}
            >
                Link Copied.
            </div>
        </div>
    );
}
