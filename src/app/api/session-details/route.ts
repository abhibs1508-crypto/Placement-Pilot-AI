import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getSessionDetails } from "@/lib/services/interview";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing session ID" }, { status: 400 });
    }

    const sessionDetails = await getSessionDetails(session.user.id, id);
    if (!sessionDetails) {
      return NextResponse.json({ success: false, error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, session: sessionDetails });
  } catch (error: any) {
    console.error("[Session Details API Error]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
