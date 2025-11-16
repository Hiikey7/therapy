import dbConnect from "@/lib/mongodb";
import Appointment from "@/lib/models/Appointment";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await dbConnect();

  try {
    const { status } = await req.json();

    if (!status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400 }
      );
    }

    // Validate status
    const validStatuses = ["pending", "confirmed", "cancelled", "completed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    const appointment = await Appointment.findByIdAndUpdate(
      params.id,
      { status },
      { new: true }
    )
      .populate("client", "username email whatsApp")
      .populate("therapist", "username email specialty");

    if (!appointment) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 }
      );
    }

    console.log("Updated appointment client data:", {
      clientId: appointment.client?._id,
      username: appointment.client?.username,
      email: appointment.client?.email,
      whatsApp: appointment.client?.whatsApp,
    });

    const responseData = {
      _id: appointment._id.toString(),
      clientName: appointment.client?.username || "Unknown",
      clientEmail: appointment.client?.email || "",
      clientWhatsApp: appointment.client?.whatsApp || "",
      therapistName: appointment.therapist?.username || "Unknown",
      therapistEmail: appointment.therapist?.email || "",
      therapistSpecialty: appointment.therapist?.specialty || "",
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      issue: appointment.issue,
      videoCall: appointment.videoCall,
      notes: appointment.notes,
    };

    console.log("Sending response data:", responseData);

    return NextResponse.json(
      {
        success: true,
        message: `Appointment ${status} successfully`,
        data: responseData,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating appointment:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update appointment" },
      { status: 500 }
    );
  }
}
