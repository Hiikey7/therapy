"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import TherapistNav from "@/components/therapist/therapist-nav";
import {
  Calendar,
  Clock,
  UserIcon,
  Video,
  FileText,
  Check,
  X,
  MessageCircle,
} from "lucide-react";

interface Appointment {
  _id: string;
  clientName: string;
  clientEmail: string;
  clientWhatsApp?: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  issue: string;
  videoCall: boolean;
  notes?: string;
}

export default function AppointmentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || currentUser.role !== "therapist") {
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchAppointments(currentUser.id);
    }
  }, [router]);

  const fetchAppointments = async (therapistId: string) => {
    try {
      const response = await fetch(
        `/api/appointments?therapist=${therapistId}`
      );
      const data = await response.json();
      if (data.success) {
        console.log("Fetched appointments:", data.data); // Debug log
        setAppointments(data.data);
      } else {
        console.error("Failed to fetch appointments:", data.message);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setPageLoading(false);
    }
  };

  const handleStatusUpdate = async (
    appointmentId: string,
    newStatus: "confirmed" | "cancelled"
  ) => {
    setUpdatingStatus(appointmentId);
    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        console.log("Update response:", data.data); // Debug log
        // Update local state with full appointment data from API response
        setAppointments((prev) =>
          prev.map((apt) => {
            if (apt._id === appointmentId) {
              const updated = {
                ...apt,
                status: newStatus,
                clientWhatsApp: data.data.clientWhatsApp || apt.clientWhatsApp,
              };
              console.log("Updated appointment:", updated); // Debug log
              return updated;
            }
            return apt;
          })
        );
      } else {
        alert(data.message || "Failed to update appointment");
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      alert("Failed to update appointment");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleWhatsAppClick = (apt: Appointment) => {
    if (!apt.clientWhatsApp) {
      alert("Client hasn't provided a WhatsApp number");
      return;
    }
    // Remove any non-digit characters and ensure it starts with country code
    const cleanNumber = apt.clientWhatsApp.replace(/\D/g, "");

    // Create pre-filled message about the appointment
    const formattedDate = new Date(apt.date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const message = `Hello ${apt.clientName},\n\nThis is regarding your therapy appointment that has been confirmed for ${formattedDate} at ${apt.time}.\n\nI'm looking forward to our session. Please let me know if you have any questions or need to make any changes.\n\nBest regards`;

    const encodedMessage = encodeURIComponent(message);
    window.open(
      `https://wa.me/${cleanNumber}?text=${encodedMessage}`,
      "_blank"
    );
  };

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  if (pageLoading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "pending" || a.status === "confirmed"
  );
  const completedAppointments = appointments.filter(
    (a) => a.status === "completed"
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TherapistNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Your Appointments
          </h1>
          <p className="text-muted-foreground">
            Manage your therapy sessions schedule
          </p>
        </div>

        {/* Upcoming */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Upcoming Appointments
          </h2>
          <div className="space-y-4">
            {upcomingAppointments.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  No upcoming appointments
                </p>
              </div>
            ) : (
              upcomingAppointments.map((apt) => (
                <div
                  key={apt._id}
                  className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <UserIcon className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-foreground">
                        {apt.clientName}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.status === "confirmed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {apt.status.charAt(0).toUpperCase() +
                          apt.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {apt.clientEmail}
                    </p>

                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(apt.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {apt.time}
                      </div>
                      {apt.videoCall && (
                        <div className="flex items-center gap-2 text-blue-600">
                          <Video className="w-4 h-4" />
                          Video Call
                        </div>
                      )}
                    </div>

                    <div className="bg-muted/50 rounded-lg p-3 mt-3">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground mb-1">
                            Issue:
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {apt.issue}
                          </p>
                        </div>
                      </div>
                      {apt.notes && (
                        <div className="mt-2 pt-2 border-t border-border">
                          <p className="text-xs font-medium text-foreground mb-1">
                            Additional Notes:
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {apt.notes}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action buttons for pending appointments */}
                    {apt.status === "pending" && (
                      <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                        <button
                          onClick={() =>
                            handleStatusUpdate(apt._id, "confirmed")
                          }
                          disabled={updatingStatus === apt._id}
                          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <Check className="w-4 h-4" />
                          {updatingStatus === apt._id
                            ? "Accepting..."
                            : "Accept"}
                        </button>
                        <button
                          onClick={() =>
                            handleStatusUpdate(apt._id, "cancelled")
                          }
                          disabled={updatingStatus === apt._id}
                          className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                          {updatingStatus === apt._id
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </div>
                    )}

                    {/* WhatsApp button - shows for confirmed appointments */}
                    {apt.status === "confirmed" && (
                      <div className="mt-4 pt-4 border-t border-border">
                        {apt.clientWhatsApp ? (
                          <button
                            onClick={() => {
                              console.log("WhatsApp click - apt:", apt); // Debug log
                              handleWhatsAppClick(apt);
                            }}
                            className="w-full bg-green-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Contact via WhatsApp
                          </button>
                        ) : (
                          <div className="w-full bg-gray-100 text-gray-500 py-2 px-4 rounded-lg text-center text-sm">
                            No WhatsApp number available (Debug:{" "}
                            {JSON.stringify(apt.clientWhatsApp)})
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Completed Appointments
          </h2>
          <div className="space-y-4">
            {completedAppointments.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  No completed appointments
                </p>
              </div>
            ) : (
              completedAppointments.map((apt) => (
                <div
                  key={apt._id}
                  className="bg-card rounded-xl border border-border p-6 opacity-75"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-5 h-5 text-secondary" />
                      <h3 className="text-lg font-semibold text-foreground">
                        {apt.clientName}
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary/10 text-secondary">
                      Completed
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>
                      {new Date(apt.date).toLocaleDateString()} at {apt.time}
                    </span>
                    {apt.videoCall && (
                      <span className="flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        Video
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
