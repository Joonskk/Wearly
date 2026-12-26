import { NextResponse } from "next/server";
import { getClient } from "@/lib/mongodb";

export async function POST(req: Request){

    const body = await req.json();
    const { postId, userEmail } = body;

    try {
        const db = (await getClient()).db('wearly');
        const bookmarks = db.collection('bookmarks');

        const existing = await bookmarks.findOne({postId, userEmail});

        if(existing){
            await bookmarks.deleteOne({ postId, userEmail });
            return NextResponse.json({ success: true, bookmarked: false });
        } else {
            await bookmarks.insertOne({ postId, userEmail });
            return NextResponse.json({ success: true, bookmarked: true });
        }
    } catch(err) {
        console.error('Error saving to DB:', err)
        return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
    }
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("postId");
    const userEmail = searchParams.get("userEmail");

    try {
        const db = (await getClient()).db('wearly');
        const bookmarks = db.collection('bookmarks');

        const isBookmarked = await bookmarks.findOne({ postId, userEmail });
        return NextResponse.json({ bookmarked: !!isBookmarked });
    } catch (err) {
        console.error("Error reading from DB:", err);
        return NextResponse.json({ error: 'Failed to load' }, { status: 500 });
    }
}