"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import AdminNav from "@/components/admin/admin-nav"
import { UserPlus, Mail, Calendar } from "lucide-react"

interface Therapist {
  id: string
  name: string
  email: string
  specialty: string
  createdAt: string
}

export default function TherapistsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [therapists, setTherapists] = useState<Therapist[]>([])
  const [pageLoading, setPageLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    specialty: "",
  })

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Load therapists from localStorage
      const savedTherapists = localStorage.getItem("therapists")
      if (savedTherapists) {
        setTherapists(JSON.parse(savedTherapists))
      }
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  const handleCreateTherapist = (e: React.FormEvent) => {
    e.preventDefault()

    const newTherapist: Therapist = {
      id: `therapist-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      specialty: formData.specialty,
      createdAt: new Date().toISOString(),
    }

    // Also create user account for therapist
    const result = authManager.register(formData.email, "tempPassword123", formData.name)

    if (result.success) {
      const updated = [...therapists, newTherapist]
      setTherapists(updated)
      localStorage.setItem("therapists", JSON.stringify(updated))

      // Update the user role to therapist
      const allUsers = authManager.getAllUsers()
      const therapistUser = allUsers.find((u) => u.email === formData.email)
      if (therapistUser) {
        therapistUser.role = "therapist"
        localStorage.setItem("therapy-platform-users", JSON.stringify(allUsers))
      }

      setFormData({ name: "", email: "", specialty: "" })
      setShowModal(false)
    }
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Therapist Management</h1>
            <p className="text-muted-foreground">Create and manage therapist accounts</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Create Therapist
          </button>
        </div>

        <div className="space-y-4">
          {therapists.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <UserPlus className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-2">No therapists created yet</p>
              <p className="text-sm text-muted-foreground-light mb-4">Create a new therapist account to get started</p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-block bg-secondary text-secondary-foreground px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Create Therapist
              </button>
            </div>
          ) : (
            therapists.map((therapist) => (
              <div
                key={therapist.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground">Dr. {therapist.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{therapist.specialty}</p>
                    <div className="flex flex-col md:flex-row gap-4 text-sm text-muted-foreground-light">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {therapist.email}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Created: {new Date(therapist.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium">
                      Edit
                    </button>
                    <button className="px-4 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors text-sm font-medium">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Create Therapist Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-foreground mb-6">Create Therapist Account</h2>
            <form onSubmit={handleCreateTherapist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-secondary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-secondary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Specialty</label>
                <input
                  type="text"
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  placeholder="e.g., Anxiety, Depression, Couples Therapy"
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-secondary"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-secondary text-secondary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-muted text-foreground py-3 rounded-lg font-semibold hover:bg-muted-foreground/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
