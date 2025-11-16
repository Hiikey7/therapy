"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import TherapistNav from "@/components/therapist/therapist-nav"
import { Users, Calendar, MessageSquare, BarChart3 } from "lucide-react"

interface ClientSession {
  id: string
  clientName: string
  lastSession: string
  nextAppointment: string
  status: "active" | "inactive"
}

export default function TherapistDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [clients, setClients] = useState<ClientSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
    } else if (currentUser.role !== "therapist") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Load clients from localStorage
      const savedClients = localStorage.getItem(`therapist-clients-${currentUser.id}`)
      if (savedClients) {
        setClients(JSON.parse(savedClients))
      } else {
        // Demo data
        const demoClients: ClientSession[] = [
          {
            id: "client-1",
            clientName: "John Smith",
            lastSession: "2024-12-10",
            nextAppointment: "2024-12-17",
            status: "active",
          },
          {
            id: "client-2",
            clientName: "Emily Brown",
            lastSession: "2024-12-08",
            nextAppointment: "2024-12-15",
            status: "active",
          },
        ]
        setClients(demoClients)
        localStorage.setItem(`therapist-clients-${currentUser.id}`, JSON.stringify(demoClients))
      }
      setLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background">
      <TherapistNav user={user} onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Welcome back, Dr. {user?.name}</h1>
          <p className="text-muted-foreground">Manage your clients and sessions</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Active Clients</p>
            <p className="text-3xl font-bold text-foreground">{clients.filter((c) => c.status === "active").length}</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-secondary/10 mb-4">
              <Calendar className="w-6 h-6 text-secondary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">This Week</p>
            <p className="text-3xl font-bold text-foreground">5</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 mb-4">
              <MessageSquare className="w-6 h-6 text-accent" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Pending Messages</p>
            <p className="text-3xl font-bold text-foreground">3</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mb-2">Sessions This Month</p>
            <p className="text-3xl font-bold text-foreground">12</p>
          </div>
        </div>

        {/* Clients List */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-2xl font-bold text-foreground mb-6">Your Clients</h2>
          <div className="space-y-4">
            {clients.map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between p-4 rounded-lg hover:bg-muted/30 transition-colors border border-border-light"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{client.clientName}</h3>
                  <div className="flex flex-col md:flex-row gap-4 mt-2 text-sm text-muted-foreground">
                    <span>Last: {new Date(client.lastSession).toLocaleDateString()}</span>
                    <span>Next: {new Date(client.nextAppointment).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium">
                    View Notes
                  </button>
                  <button className="px-4 py-2 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors text-sm font-medium">
                    Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
