import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";
import { authManager } from "@/lib/auth"; // Assuming authManager can verify admin status server-side

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { username, email, password, role, specialty } = await req.json();

    // Basic server-side authentication check for admin role
    // In a real application, this would involve token verification and role checking
    // For now, we'll simulate an admin check or rely on client-side routing.
    // A more robust solution would involve JWT verification on the server.

    // placeholder for admin authentication
    // const currentUser = authManager.getCurrentUser();
    // if (!currentUser || currentUser.role !== "admin") {
    //   return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    // }

    // Validate role
    if (!["admin", "therapist", "client"].includes(role)) {
      return NextResponse.json(
        { message: "Invalid role specified" },
        { status: 400 }
      );
    }

    // Validate that therapists have a specialty
    if (role === "therapist" && !specialty) {
      return NextResponse.json(
        { message: "Specialty is required for therapist accounts" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 400 }
      );
    }

    const userData: any = {
      username,
      email,
      password,
      role,
    };

    // Add specialty only for therapists
    if (role === "therapist" && specialty) {
      userData.specialty = specialty;
    }

    const newUser = await User.create(userData);

    return NextResponse.json(
      {
        message: `${
          role.charAt(0).toUpperCase() + role.slice(1)
        } account created successfully`,
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
