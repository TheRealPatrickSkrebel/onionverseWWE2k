"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Newspaper, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { newsOperations, authHelpers } from "@/lib/supabase"
import type { NewsItem } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"

export const dynamic = 'force-dynamic'

export default function NewsPage() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    newsOperations.getAllNews().then(setItems).catch(() => setItems([])).finally(() => setLoading(false))
  }, [])
  useEffect(() => {
    authHelpers.getCurrentUser().then(setUser).catch(() => setUser(null))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold text-white">
                OnionVerse
              </Link>
              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                News
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/standings" className="text-white hover:text-red-400 transition-colors">
                Standings
              </Link>
              <Link href="/news" className="text-white hover:text-red-400 transition-colors">
                News
              </Link>
              {user ? (
                <>
                  <Link href="/admin/dashboard" className="text-white hover:text-red-400 transition-colors">
                    Admin
                  </Link>
                  <button
                    type="button"
                    onClick={async () => { await authHelpers.signOut(); window.location.href = "/" }}
                    className="text-white hover:text-red-400 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link href="/auth/login" className="text-white hover:text-red-400 transition-colors">
                  Login
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center text-white hover:text-red-400 transition-colors mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
        <h1 className="text-4xl font-bold text-white mb-2">News & Milestones</h1>
        <p className="text-gray-400 mb-8">Latest updates and milestones from the league.</p>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-red-500" />
          </div>
        ) : items.length === 0 ? (
          <Card className="bg-black/50 border-red-800/30">
            <CardContent className="py-12 text-center text-gray-400">
              No news yet. Check back later.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="bg-black/50 border-red-800/30">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <CardTitle className="text-white text-xl">{item.title}</CardTitle>
                    <Badge variant="outline" className="text-gray-400 border-gray-600 capitalize">
                      {item.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(item.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </p>
                </CardHeader>
                {item.body && (
                  <CardContent>
                    <p className="text-gray-300 whitespace-pre-wrap">{item.body}</p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
