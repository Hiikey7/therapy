"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import TherapistNav from "@/components/therapist/therapist-nav"
import { Users, Search } from "lucide-react"

interface Client {
  id: string
  name: string
  email: string
  joinDate: string
  status: "active" | "inactive"
  nextAppointment?: string
}

export default function ClientsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState("")
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "therapist") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Demo data
      const demoClients: Client[] = [
        {
          id: "c-1",
          name: "John Smith",
          email: "john@example.com",
          joinDate: "2024-09-15",
          status: "active",
          nextAppointment: "2024-12-17",
        },
        {
          id: "c-2",
          name: "Emily Brown",
          email: "emily@example.com",
          joinDate: "2024-10-20",
          status: "active",
          nextAppointment: "2024-12-15",
        },
        {
          id: "c-3",
          name: "Michael Chen",
          email: "michael@example.com",
          joinDate: "2024-08-10",
          status: "inactive",
        },
      ]
      setClients(demoClients)
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  const filteredClients = clients.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()),
  )

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TherapistNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Your Clients</h1>
          <p className="text-muted-foreground">Manage and view all your clients</p>
        </div>

        <div className="mb-6 relative">
          <Search className="absolute left-4 top-3 w-5 h-5 text-muted-foreground-light pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-muted placeholder-muted-foreground-light focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        <div className="space-y-4">
          {filteredClients.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No clients found</p>
            </div>
          ) : (
            filteredClients.map((client) => (
              <div
                key={client.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-1">{client.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{client.email}</p>
                    <div className="flex flex-col md:flex-row gap-4 text-sm text-muted-foreground-light">
                      <span>Joined: {new Date(client.joinDate).toLocaleDateString()}</span>
                      <span>
                        Status:{" "}
                        <span className={client.status === "active" ? "text-primary" : "text-muted-foreground"}>
                          {client.status}
                        </span>
                      </span>
                      {client.nextAppointment && (
                        <span>Next: {new Date(client.nextAppointment).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors text-sm font-medium">
                      View Profile
                    </button>
                    <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium">
                      Message
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
