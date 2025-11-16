"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import ClientNav from "@/components/client/client-nav"
import { TrendingUp, Download } from "lucide-react"

interface ProgressReport {
  id: string
  date: string
  mood: number
  notes: string
  sessionCount: number
}

export default function ProgressPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [reports, setReports] = useState<ProgressReport[]>([])
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "user") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Load reports from localStorage
      const savedReports = localStorage.getItem(`progress-${currentUser.id}`)
      if (savedReports) {
        setReports(JSON.parse(savedReports))
      } else {
        // Demo data
        const demoReports: ProgressReport[] = [
          {
            id: "rpt-1",
            date: "2024-12-01",
            mood: 7,
            notes: "Feeling more optimistic about work challenges",
            sessionCount: 4,
          },
          {
            id: "rpt-2",
            date: "2024-11-01",
            mood: 5,
            notes: "Started meditation practice",
            sessionCount: 3,
          },
        ]
        setReports(demoReports)
        localStorage.setItem(`progress-${currentUser.id}`, JSON.stringify(demoReports))
      }
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  const avgMood = reports.length > 0 ? Math.round(reports.reduce((sum, r) => sum + r.mood, 0) / reports.length) : 0

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ClientNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Your Progress</h1>
          <p className="text-muted-foreground">Track your wellness journey</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Total Reports</p>
            <p className="text-3xl font-bold text-foreground">{reports.length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Average Mood</p>
            <p className="text-3xl font-bold text-primary">{avgMood}/10</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Total Sessions</p>
            <p className="text-3xl font-bold text-secondary">{reports.reduce((sum, r) => sum + r.sessionCount, 0)}</p>
          </div>
        </div>

        {/* Reports */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Reports</h2>
            <button className="flex items-center gap-2 text-primary hover:text-primary-dark transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

          {reports.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <TrendingUp className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No progress reports yet</p>
            </div>
          ) : (
            reports.map((report) => (
              <div
                key={report.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {new Date(report.date).toLocaleDateString()}
                    </h3>
                    <p className="text-sm text-muted-foreground">{report.sessionCount} session(s) this month</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Mood</p>
                    <p className="text-2xl font-bold text-accent">{report.mood}/10</p>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm">{report.notes}</p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
