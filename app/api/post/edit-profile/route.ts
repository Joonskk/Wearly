import { NextResponse } from 'next/server';
import { getClient } from "@/lib/mongodb";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

type UpdateUserFields = {
  name: string;
  height: string;
  weight: string;
  profileImage?: ImageInfo;
};

type ImageInfo = {
  public_id: string;
  url: string;
};

type CommentUpdateFields = {
  userName: string;
  profileImage?: string;
};

// POST: Sign Up / Initial User Registration
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const email = session.user.email;
  const formData = await req.formData();

  const name = formData.get("name") as string;
  const height = formData.get("height") as string;
  const weight = formData.get("weight") as string;
  const sex = formData.get("sex") as string;

  const followers: string[] = [];
  const following: string[] = [];
  const followersCount: number = 0;
  const followingCount: number = 0;

  const DEFAULT_PROFILE_IMAGE: ImageInfo = {
    public_id: "",
    url: "/profile-default.png"
  };

  if (!name || !height || !weight || !sex) {
    return NextResponse.json({ error: 'Please fill in every field.' }, { status: 400 });
  }

  try {
    const db = (await getClient()).db('wearly');

    const newUser = {
      name,
      height,
      weight,
      email,
      sex,
      profileImage: DEFAULT_PROFILE_IMAGE,
      followers,
      following,
      followersCount,
      followingCount,
    };

    const result = await db.collection('users').insertOne(newUser);

    // Return the created user object directly to the client
    return NextResponse.json({
      message: 'Sign-up complete.',
      user: { _id: result.insertedId.toString(), ...newUser }
    });
  } catch (error) {
    console.error('Error saving to DB:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

// PATCH: Edit Profile Information
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const email = session.user.email;
  const { name, height, weight, profileImage } = await req.json();

  if (!name || !height || !weight) {
    return NextResponse.json({ error: 'Please fill in every field.' }, { status: 400 });
  }

  try {
    const db = (await getClient()).db('wearly');

    const user = await db.collection("users").findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    if (profileImage && user.profileImage?.public_id) {
      await cloudinary.uploader.destroy(user.profileImage.public_id);
    }

    const updateFields: UpdateUserFields = {
      name,
      height,
      weight,
    };

    if (profileImage) updateFields.profileImage = profileImage;

    const result = await db.collection('users').updateOne(
      { email },
      { $set: updateFields }
    );

    const commentUpdateFields: CommentUpdateFields = {
      userName: name,
    };

    if (profileImage?.url) {
      commentUpdateFields.profileImage = profileImage.url;
    }

    await db.collection("comments").updateMany(
      { userEmail: email },
      { $set: commentUpdateFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: 'Nothing to update.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Profile updated.' });
  } catch (error) {
    console.error('Error updating DB:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}
