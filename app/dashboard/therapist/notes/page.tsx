"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authManager, type User } from "@/lib/auth"
import TherapistNav from "@/components/therapist/therapist-nav"
import { FileText, Save, Plus } from "lucide-react"

interface SessionNote {
  id: string
  clientName: string
  date: string
  title: string
  content: string
}

export default function NotesPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [notes, setNotes] = useState<SessionNote[]>([])
  const [selectedNote, setSelectedNote] = useState<SessionNote | null>(null)
  const [editContent, setEditContent] = useState("")
  const [pageLoading, setPageLoading] = useState(true)
  const [showNewNoteForm, setShowNewNoteForm] = useState(false)

  useEffect(() => {
    const currentUser = authManager.getCurrentUser()
    if (!currentUser || currentUser.role !== "therapist") {
      router.push("/auth/login")
    } else {
      setUser(currentUser)
      // Demo notes
      const demoNotes: SessionNote[] = [
        {
          id: "note-1",
          clientName: "John Smith",
          date: "2024-12-10",
          title: "Session Progress",
          content: "Client showed improvement in anxiety management techniques. Discussed workplace stress strategies.",
        },
        {
          id: "note-2",
          clientName: "Emily Brown",
          date: "2024-12-08",
          title: "Behavioral Observations",
          content: "Positive response to cognitive reframing exercises. Client working well with homework assignments.",
        },
      ]
      setNotes(demoNotes)
      setPageLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    authManager.logout()
    router.push("/auth/login")
  }

  const handleSelectNote = (note: SessionNote) => {
    setSelectedNote(note)
    setEditContent(note.content)
  }

  const handleSaveNote = () => {
    if (!selectedNote) return
    const updated = notes.map((n) => (n.id === selectedNote.id ? { ...n, content: editContent } : n))
    setNotes(updated)
    setSelectedNote({ ...selectedNote, content: editContent })
    localStorage.setItem(`therapist-notes-${user?.id}`, JSON.stringify(updated))
  }

  if (pageLoading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TherapistNav user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Session Notes</h1>
            <p className="text-muted-foreground">Manage summarized client transcripts and session outcomes</p>
          </div>
          <button
            onClick={() => setShowNewNoteForm(true)}
            className="bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
          {/* Notes List */}
          <div className="bg-card rounded-xl border border-border overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Notes</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  className={`w-full p-4 border-b border-border-light text-left hover:bg-muted/30 transition-colors ${
                    selectedNote?.id === note.id ? "bg-secondary/10" : ""
                  }`}
                >
                  <p className="font-medium text-foreground text-sm">{note.clientName}</p>
                  <p className="text-xs text-muted-foreground-light mt-1">{note.title}</p>
                  <p className="text-xs text-muted-foreground-light mt-1">{new Date(note.date).toLocaleDateString()}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Note Editor */}
          <div className="md:col-span-2 bg-card rounded-xl border border-border flex flex-col">
            {selectedNote ? (
              <>
                <div className="p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground">{selectedNote.clientName}</h3>
                  <p className="text-sm text-muted-foreground">{selectedNote.title}</p>
                </div>
                <div className="flex-1 p-4">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    placeholder="Session notes..."
                    className="w-full h-full p-3 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
                  />
                </div>
                <div className="p-4 border-t border-border">
                  <button
                    onClick={handleSaveNote}
                    className="w-full bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition-opacity font-medium flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Note
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                <div>
                  <FileText className="w-12 h-12 text-muted-foreground-light mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">Select a note to edit</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
