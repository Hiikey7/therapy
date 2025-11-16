import dbConnect from "@/lib/mongodb";
import Appointment from "@/lib/models/Appointment";
import User from "@/lib/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { client, therapist, date, time, issue, videoCall, notes } =
      await req.json();

    if (!client || !therapist || !date || !time || !issue) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify client and therapist exist
    const clientUser = await User.findById(client);
    const therapistUser = await User.findById(therapist);

    if (!clientUser || !therapistUser) {
      return NextResponse.json(
        { message: "Client or therapist not found" },
        { status: 404 }
      );
    }

    if (therapistUser.role !== "therapist") {
      return NextResponse.json(
        { message: "Selected user is not a therapist" },
        { status: 400 }
      );
    }

    const newAppointment = await Appointment.create({
      client,
      therapist,
      date,
      time,
      issue,
      videoCall: videoCall || false,
      notes,
      status: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Appointment booked successfully!",
        data: newAppointment,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      { message: error.message || "Failed to book appointment" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get("client");
    const therapistId = searchParams.get("therapist");

    let query: any = {};

    if (clientId && clientId !== "undefined") {
      query.client = clientId;
    }

    if (therapistId && therapistId !== "undefined") {
      query.therapist = therapistId;
    }

    // If no valid query parameters, return empty array
    if (!query.client && !query.therapist) {
      return NextResponse.json(
        {
          success: true,
          data: [],
        },
        { status: 200 }
      );
    }

    const appointments = await Appointment.find(query)
      .populate("client", "username email whatsApp")
      .populate("therapist", "username email specialty")
      .sort({ date: -1, time: -1 });

    // Transform data for frontend
    const transformedAppointments = appointments.map((apt: any) => {
      console.log("Appointment client data:", {
        clientId: apt.client?._id,
        username: apt.client?.username,
        email: apt.client?.email,
        whatsApp: apt.client?.whatsApp,
      });

      return {
        _id: apt._id.toString(),
        clientName: apt.client?.username || "Unknown",
        clientEmail: apt.client?.email || "",
        clientWhatsApp: apt.client?.whatsApp || "",
        therapistName: apt.therapist?.username || "Unknown",
        therapistEmail: apt.therapist?.email || "",
        therapistSpecialty: apt.therapist?.specialty || "",
        date: apt.date,
        time: apt.time,
        status: apt.status,
        issue: apt.issue,
        videoCall: apt.videoCall,
        notes: apt.notes,
        createdAt: apt.createdAt,
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: transformedAppointments,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json(
      { message: error.message || "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}
