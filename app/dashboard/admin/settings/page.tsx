"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import AdminNav from "@/components/admin/admin-nav"
import { Save } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [pageLoading, setPageLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [settings, setSettings] = useState({
    platformName: "TherapyHub",
    maxSessionDuration: "60",
    appointmentBuffer: "15",
    maintenanceMode: false,
    maxChatMessages: "100",
  })

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "admin") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      const savedSettings = localStorage.getItem("platform-settings")
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings))
      }
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  const handleSaveSettings = () => {
    localStorage.setItem("platform-settings", JSON.stringify(settings))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AdminNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">System Settings</h1>
          <p className="text-muted-foreground">Configure platform settings and preferences</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-8 space-y-6">
          {/* Platform Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground-light mt-1">The name displayed throughout the platform</p>
          </div>

          {/* Session Settings */}
          <div className="pt-6 border-t border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Session Settings</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Max Session Duration (minutes)</label>
                <input
                  type="number"
                  value={settings.maxSessionDuration}
                  onChange={(e) => setSettings({ ...settings, maxSessionDuration: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Appointment Buffer Time (minutes)
                </label>
                <input
                  type="number"
                  value={settings.appointmentBuffer}
                  onChange={(e) => setSettings({ ...settings, appointmentBuffer: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Max Chat Messages per Session</label>
                <input
                  type="number"
                  value={settings.maxChatMessages}
                  onChange={(e) => setSettings({ ...settings, maxChatMessages: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="pt-6 border-t border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">System Status</h2>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border-light">
              <div>
                <p className="font-medium text-foreground">Maintenance Mode</p>
                <p className="text-sm text-muted-foreground">Disable user access for maintenance</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          {/* Security */}
          <div className="pt-6 border-t border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Security</h2>
            <button className="w-full px-4 py-3 rounded-lg border border-red-300 bg-red-50 text-red-700 hover:bg-red-100 transition-colors font-medium">
              Reset All Passwords
            </button>
          </div>

          {saved && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-200">
              <p className="text-sm text-green-700">Settings saved successfully</p>
            </div>
          )}

          <button
            onClick={handleSaveSettings}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </main>
    </div>
  )
}
