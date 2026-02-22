"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LogOut, ArrowLeft, Plus, Loader2, Trash2 } from "lucide-react"
import Link from "next/link"
import { newsOperations, authHelpers } from "@/lib/supabase"
import type { NewsItem } from "@/lib/supabase"

export const dynamic = 'force-dynamic'

export default function AdminNewsPage() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [authChecking, setAuthChecking] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [type, setType] = useState("milestone")

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const user = await authHelpers.getCurrentUser()
        if (!cancelled && !user) {
          window.location.href = "/auth/login"
          return
        }
        if (!cancelled) {
          const data = await newsOperations.getAllNews().catch(() => [])
          setItems(data)
        }
      } catch {
        if (!cancelled) window.location.href = "/auth/login"
      } finally {
        if (!cancelled) setAuthChecking(false)
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => { cancelled = true }
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    try {
      await newsOperations.createNews({ title: title.trim(), body: body.trim() || undefined, type })
      setTitle("")
      setBody("")
      const data = await newsOperations.getAllNews()
      setItems(data)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add news")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this item?")) return
    try {
      await newsOperations.deleteNews(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete")
    }
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/admin/dashboard" className="text-white hover:text-red-400">
                <ArrowLeft className="inline mr-2 h-4 w-4" />
                Dashboard
              </Link>
              <span className="text-white font-semibold">Admin – News</span>
            </div>
            <Button onClick={async () => { await authHelpers.signOut(); window.location.href = "/auth/login" }} variant="outline" className="border-red-500 text-red-400">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-2">News & Milestones</h1>
        <p className="text-gray-400 mb-6">Add milestones or news for the news feed.</p>

        <Card className="bg-black/50 border-red-800/30 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Add news item</CardTitle>
            <CardDescription className="text-gray-400">Title and optional body. Type: milestone, news, or announcement.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <Label htmlFor="title" className="text-white">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white mt-1"
                  placeholder="e.g. Season 1 Finals Complete"
                  required
                />
              </div>
              <div>
                <Label htmlFor="body" className="text-white">Body (optional)</Label>
                <textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full min-h-[100px] rounded-md border border-gray-700 bg-gray-800 text-white mt-1 px-3 py-2"
                  placeholder="Details..."
                />
              </div>
              <div>
                <Label htmlFor="type" className="text-white">Type</Label>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-md border border-gray-700 bg-gray-800 text-white mt-1 px-3 py-2"
                >
                  <option value="milestone">Milestone</option>
                  <option value="news">News</option>
                  <option value="announcement">Announcement</option>
                </select>
              </div>
              <Button type="submit" disabled={saving} className="bg-red-600 hover:bg-red-700">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                Add
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-black/50 border-red-800/30">
          <CardHeader>
            <CardTitle className="text-white">Recent items</CardTitle>
            <CardDescription className="text-gray-400">Shown on the public News page. Delete to remove.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin text-red-500" />
            ) : items.length === 0 ? (
              <p className="text-gray-400">No news items yet.</p>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 py-2 border-b border-gray-800 last:border-0">
                    <div>
                      <p className="text-white font-medium">{item.title}</p>
                      <p className="text-sm text-gray-500">{new Date(item.created_at).toLocaleDateString()}</p>
                      {item.body && <p className="text-gray-400 text-sm mt-1 line-clamp-2">{item.body}</p>}
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
