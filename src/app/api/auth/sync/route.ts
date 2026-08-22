import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { firebaseUid, email, fullName, avatar } = await request.json();

    if (!firebaseUid || !email) {
      return NextResponse.json(
        { success: false, error: "Missing required parameters firebaseUid or email" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists by firebaseUid or email
    let user = await db.user.findFirst({
      where: {
        OR: [
          { firebaseUid },
          { email: normalizedEmail }
        ]
      }
    });

    if (!user) {
      // Create new user in database with profile
      user = await db.user.create({
        data: {
          firebaseUid,
          email: normalizedEmail,
          fullName: fullName || email.split("@")[0],
          name: fullName || email.split("@")[0], // for legacy compatibility
          avatar: avatar || null,
          role: "STUDENT",
          profile: {
            create: {} // Automatically create a blank Profile
          }
        }
      });
    } else {
      // Update existing user with firebaseUid if not present, and update avatar/name
      user = await db.user.update({
        where: { id: user.id },
        data: {
          firebaseUid: user.firebaseUid || firebaseUid,
          fullName: user.fullName || fullName || user.name,
          name: user.name || fullName || user.fullName,
          avatar: user.avatar || avatar || null,
        }
      });

      // Ensure profile exists for existing users
      const existingProfile = await db.profile.findUnique({
        where: { userId: user.id }
      });
      if (!existingProfile) {
        await db.profile.create({
          data: { userId: user.id }
        });
      }
    }

    const sessionUser = {
      id: user.id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      name: user.name,
      fullName: user.fullName,
      avatar: user.avatar,
      role: user.role,
    };

    // Set the cookie
    const cookieStore = await cookies();
    cookieStore.set("pp_session", JSON.stringify(sessionUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (error: any) {
    console.error("[Sync POST Error]:", error);
    return NextResponse.json({ success: false, error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
