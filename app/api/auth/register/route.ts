import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { username, email, password, whatsApp } = await req.json();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 400 }
      );
    }

    const newUser = await User.create({
      username,
      email,
      password,
      whatsApp,
      role: "client",
    });

    // Map _id to id for frontend compatibility
    const userResponse = {
      id: newUser._id.toString(),
      email: newUser.email,
      name: newUser.username,
      role: newUser.role,
      whatsApp: newUser.whatsApp,
      createdAt: newUser.createdAt,
    };

    return NextResponse.json(
      { message: "User registered successfully", user: userResponse },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
