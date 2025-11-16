import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    // In a real application, you'd add authentication/authorization here
    // to ensure only authorized users (e.g., admins) can access this route.
    const users = await User.find({}).select("-password"); // Exclude passwords from the result

    return NextResponse.json({ success: true, data: users }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
