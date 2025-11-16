"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import TherapistNav from "@/components/therapist/therapist-nav"
import { MessageSquare, Send } from "lucide-react"

interface Message {
  id: string
  clientName: string
  content: string
  timestamp: string
  read: boolean
}

export default function MessagesPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedChat, setSelectedChat] = useState<string | null>(null)
  const [reply, setReply] = useState("")
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "therapist") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Demo messages
      const demoMessages: Message[] = [
        {
          id: "m-1",
          clientName: "John Smith",
          content: "I would like to schedule an appointment for next week if possible",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: false,
        },
        {
          id: "m-2",
          clientName: "Emily Brown",
          content: "Thank you for your guidance in our last session. It really helped.",
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          read: true,
        },
      ]
      setMessages(demoMessages)
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  const handleSendReply = () => {
    if (!reply.trim() || !selectedChat) return
    setReply("")
    // In a real app, this would send the message
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TherapistNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Client Messages</h1>
          <p className="text-muted-foreground">Secure messaging with your clients</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
          {/* Message List */}
          <div className="bg-card rounded-xl border border-border overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Messages</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => setSelectedChat(msg.id)}
                  className={`w-full p-4 border-b border-border-light text-left hover:bg-muted/30 transition-colors ${
                    selectedChat === msg.id ? "bg-primary/10" : ""
                  }`}
                >
                  <p className="font-medium text-foreground text-sm">{msg.clientName}</p>
                  <p className="text-xs text-muted-foreground-light truncate mt-1">{msg.content}</p>
                  <p className="text-xs text-muted-foreground-light mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Chat View */}
          <div className="md:col-span-2 bg-card rounded-xl border border-border flex flex-col">
            {selectedChat ? (
              <>
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">
                    {messages.find((m) => m.id === selectedChat)?.clientName}
                  </h3>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="bg-muted/30 rounded-lg p-4 mb-4">
                    <p className="text-sm text-foreground">{messages.find((m) => m.id === selectedChat)?.content}</p>
                  </div>
                </div>
                <div className="p-4 border-t border-border flex gap-2">
                  <input
                    type="text"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-secondary text-sm"
                  />
                  <button
                    onClick={handleSendReply}
                    className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <MessageSquare className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">Select a message to reply</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
