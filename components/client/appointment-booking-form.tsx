"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authManager, User } from "@/lib/auth";

interface Therapist {
  _id: string;
  username: string;
  specialty?: string;
}

interface AppointmentBookingFormProps {
  onAppointmentBooked?: () => void;
}

export function AppointmentBookingForm({
  onAppointmentBooked,
}: AppointmentBookingFormProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState("");
  const [therapistId, setTherapistId] = useState("");
  const [issue, setIssue] = useState("");
  const [videoCall, setVideoCall] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [therapists, setTherapists] = useState<Therapist[]>([]);

  useEffect(() => {
    const currentUser = authManager.getCurrentUser();
    if (!currentUser) {
      router.push("/auth/login");
    } else {
      setUser(currentUser);
      fetchTherapists();
    }
  }, [router]);

  const fetchTherapists = async () => {
    try {
      const response = await fetch("/api/users?role=therapist"); // Assuming an API endpoint to filter users by role
      const data = await response.json();
      if (data.success) {
        setTherapists(data.data);
      } else {
        console.error("Failed to fetch therapists:", data.message);
      }
    } catch (error) {
      console.error("Error fetching therapists:", error);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    for (let i = 9; i < 17; i++) {
      // 9 AM to 5 PM
      slots.push(`${i.toString().padStart(2, "0")}:00`);
      slots.push(`${i.toString().padStart(2, "0")}:30`);
    }
    return slots;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!user) {
      setError("User not authenticated.");
      setLoading(false);
      return;
    }

    if (!date || !time || !therapistId || !issue.trim()) {
      setError("Please fill in all required fields.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client: user.id,
          therapist: therapistId,
          date: date.toISOString(),
          time,
          issue,
          videoCall,
          notes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message || "Appointment booked successfully!");
        setDate(undefined);
        setTime("");
        setTherapistId("");
        setIssue("");
        setVideoCall(false);
        setNotes("");

        // Call the callback if provided
        if (onAppointmentBooked) {
          setTimeout(() => {
            onAppointmentBooked();
          }, 1000);
        }
      } else {
        setError(data.message || "Failed to book appointment.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-card rounded-xl shadow-lg border border-border">
      <h2 className="text-2xl font-bold text-foreground mb-6">
        Book an Appointment
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Select Date
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Select Time
          </label>
          <Select onValueChange={setTime} value={time}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a time slot" />
            </SelectTrigger>
            <SelectContent>
              {generateTimeSlots().map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Select Therapist
          </label>
          <Select onValueChange={setTherapistId} value={therapistId}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a therapist" />
            </SelectTrigger>
            <SelectContent>
              {therapists.map((therapist) => (
                <SelectItem key={therapist._id} value={therapist._id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{therapist.username}</span>
                    {therapist.specialty && (
                      <span className="text-xs text-muted-foreground">
                        {therapist.specialty}
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            What brings you here? <span className="text-red-500">*</span>
          </label>
          <Textarea
            placeholder="Describe the issue or concern you'd like to discuss..."
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            rows={3}
            required
            className="w-full rounded-lg border border-border bg-muted placeholder-muted-foreground-light focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>

        <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg border border-border">
          <input
            type="checkbox"
            id="videoCall"
            checked={videoCall}
            onChange={(e) => setVideoCall(e.target.checked)}
            className="w-5 h-5 rounded border-border text-primary focus:ring-2 focus:ring-primary cursor-pointer"
          />
          <label
            htmlFor="videoCall"
            className="text-sm font-medium text-foreground cursor-pointer flex-1"
          >
            Request video call session
            <p className="text-xs text-muted-foreground mt-1">
              Enable this if you'd prefer a video consultation instead of
              in-person
            </p>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Additional Notes (Optional)
          </label>
          <Textarea
            placeholder="Any other information you'd like to share..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-muted placeholder-muted-foreground-light focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>

        {error && (
          <p className="text-sm text-red-500 flex items-center gap-2">
            {error}
          </p>
        )}
        {success && (
          <p className="text-sm text-green-500 flex items-center gap-2">
            {success}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Booking..." : "Book Appointment"}
        </Button>
      </form>
    </div>
  );
}
