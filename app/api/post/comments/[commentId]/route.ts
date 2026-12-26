import { getClient } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

type RouteParams = {
    params: Promise<{ commentId: string }>;
};

// DELETE: Delete Comment
export async function DELETE(req: NextRequest, {params} : RouteParams) {
  try {
    const { commentId } = await params;

    if (!commentId || !ObjectId.isValid(commentId)) {
      return NextResponse.json(
        { message: "Invalid Comment ID" },
        { status: 400 }
      );
    }

    const db = (await getClient()).db("wearly");
    const result = await db.collection("comments").deleteOne({
      _id: new ObjectId(commentId),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "Comment not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Comment deleted." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error deleting comment:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

// PATCH: Edit Comment
export async function PATCH(req: NextRequest, {params} : RouteParams) {
  try {
    const { commentId } = await params;
    const { text } = await req.json();

    if (!commentId || !ObjectId.isValid(commentId)) {
      return NextResponse.json(
        { message: "Invalid Comment ID" },
        { status: 400 }
      );
    }

    const db = (await getClient()).db("wearly");
    const result = await db.collection("comments").updateOne(
      { _id: new ObjectId(commentId) },
      { $set: { text } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Comment not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Comment updated." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error editing comment:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
