import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { email, password } = await req.json();

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    console.log("User found:", user);
    const isMatch = await user.matchPassword(password);
    console.log("Password match:", isMatch);

    if (!isMatch) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // In a real application, you would generate a JWT here
    // For now, we'll return a simplified user object
    const userObject = user.toObject();
    delete userObject.password;

    // Map _id to id for frontend compatibility
    const userResponse = {
      id: userObject._id.toString(),
      email: userObject.email,
      name: userObject.username,
      role: userObject.role,
      specialty: userObject.specialty,
      createdAt: userObject.createdAt,
    };

    return NextResponse.json(
      { message: "Login successful", user: userResponse },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
