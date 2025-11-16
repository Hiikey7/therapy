"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import AdminNav from "@/components/admin/admin-nav"
import { Download, TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface SystemMetric {
  date: string
  activeUsers: number
  chatSessions: number
  appointments: number
}

export default function ReportsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [metrics, setMetrics] = useState<SystemMetric[]>([])
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Demo metrics data
      const demoMetrics: SystemMetric[] = [
        { date: "2024-12-01", activeUsers: 45, chatSessions: 120, appointments: 28 },
        { date: "2024-12-02", activeUsers: 48, chatSessions: 135, appointments: 32 },
        { date: "2024-12-03", activeUsers: 52, chatSessions: 145, appointments: 35 },
        { date: "2024-12-04", activeUsers: 55, chatSessions: 160, appointments: 40 },
        { date: "2024-12-05", activeUsers: 58, chatSessions: 175, appointments: 44 },
        { date: "2024-12-06", activeUsers: 62, chatSessions: 190, appointments: 48 },
        { date: "2024-12-07", activeUsers: 65, chatSessions: 205, appointments: 52 },
      ]
      setMetrics(demoMetrics)
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  const latestMetric = metrics[metrics.length - 1]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">System Reports</h1>
            <p className="text-muted-foreground">Monitor platform performance and usage</p>
          </div>
          <button className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Active Users (Today)</p>
            <p className="text-3xl font-bold text-foreground">{latestMetric?.activeUsers || 0}</p>
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +7% from yesterday
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Chat Sessions (Today)</p>
            <p className="text-3xl font-bold text-foreground">{latestMetric?.chatSessions || 0}</p>
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +8% from yesterday
            </p>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <p className="text-muted-foreground text-sm mb-2">Appointments (Today)</p>
            <p className="text-3xl font-bold text-foreground">{latestMetric?.appointments || 0}</p>
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +9% from yesterday
            </p>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-card rounded-xl border border-border p-6 mb-8">
          <h2 className="text-xl font-bold text-foreground mb-6">Weekly Activity</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={metrics}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground-light))" />
              <YAxis stroke="hsl(var(--muted-foreground-light))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.75rem",
                }}
              />
              <Line type="monotone" dataKey="activeUsers" stroke="hsl(var(--primary))" name="Active Users" />
              <Line type="monotone" dataKey="chatSessions" stroke="hsl(var(--secondary))" name="Chat Sessions" />
              <Line type="monotone" dataKey="appointments" stroke="hsl(var(--accent))" name="Appointments" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Session Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-border-light">
                <p className="text-muted-foreground">Avg. Session Duration</p>
                <p className="font-semibold text-foreground">28 min</p>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-border-light">
                <p className="text-muted-foreground">Total Chat Sessions</p>
                <p className="font-semibold text-foreground">1,170</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Session Completion Rate</p>
                <p className="font-semibold text-foreground">94%</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Appointment Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-border-light">
                <p className="text-muted-foreground">Total Appointments</p>
                <p className="font-semibold text-foreground">320</p>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-border-light">
                <p className="text-muted-foreground">Completed</p>
                <p className="font-semibold text-foreground">295</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">No-show Rate</p>
                <p className="font-semibold text-foreground">7.8%</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
