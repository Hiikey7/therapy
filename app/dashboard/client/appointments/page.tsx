"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authManager, type User } from "@/lib/auth";
import ClientNav from "@/components/client/client-nav";
import { Calendar, Clock, PlusCircle } from "lucide-react";
import { AppointmentBookingForm } from "@/components/client/appointment-booking-form";

interface Appointment {
  _id: string;
  therapistName: string;
  therapistSpecialty?: string;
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
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || currentUser.role !== "client") {
      // Corrected role check
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchAppointments(currentUser.id);
    }
  }, [router]);

  const fetchAppointments = async (userId: string) => {
    try {
      const response = await fetch(`/api/appointments?client=${userId}`);
      const data = await response.json();
      if (data.success) {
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

  const handleLogout = () => {
    authManager.logout();
    router.push("/auth/login");
  };

  const handleAppointmentBooked = () => {
    if (user) {
      fetchAppointments(user.id); // Refresh appointments after booking
    }
    setShowBookingForm(false);
  };

  if (pageLoading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ClientNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Your Appointments
            </h1>
            <p className="text-muted-foreground">
              Manage your therapy sessions
            </p>
          </div>
          <button
            onClick={() => setShowBookingForm(true)}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            Schedule Session
          </button>
        </div>

        {showBookingForm && (
          <div className="mb-8">
            <AppointmentBookingForm
              onAppointmentBooked={handleAppointmentBooked}
            />
            <button
              onClick={() => setShowBookingForm(false)}
              className="mt-4 w-full bg-muted text-foreground py-3 rounded-lg font-semibold hover:bg-muted-foreground/10 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <Calendar className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-2">
                No appointments scheduled
              </p>
              <p className="text-sm text-muted-foreground-light mb-4">
                Schedule your first therapy session
              </p>
              <button
                onClick={() => setShowBookingForm(true)}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                Book Now
              </button>
            </div>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt._id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {apt.therapistName}
                    </h3>
                    {apt.therapistSpecialty && (
                      <p className="text-sm text-muted-foreground">
                        {apt.therapistSpecialty}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      apt.status === "confirmed"
                        ? "bg-green-100 text-green-700"
                        : apt.status === "completed"
                        ? "bg-secondary/10 text-secondary"
                        : apt.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    {new Date(apt.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    {apt.time}
                  </div>
                  {apt.videoCall && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                      Video Call
                    </div>
                  )}
                </div>

                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs font-medium text-foreground mb-1">
                    Your Concern:
                  </p>
                  <p className="text-sm text-muted-foreground">{apt.issue}</p>
                  {apt.notes && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="text-xs font-medium text-foreground mb-1">
                        Notes:
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {apt.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
