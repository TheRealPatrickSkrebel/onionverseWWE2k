"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Calendar, Loader2 } from "lucide-react"
import Link from "next/link"
import { Fighter, fighterOperations, authHelpers } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function HomePage() {
  const [fighters, setFighters] = useState<Fighter[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [champions, setChampions] = useState<{ onionChampion: Fighter | null; kingChampion: Fighter | null }>({ onionChampion: null, kingChampion: null })

  useEffect(() => {
    fetchFighters()
  }, [])

  useEffect(() => {
    fighterOperations.getCurrentChampions().then(setChampions).catch(() => setChampions({ onionChampion: null, kingChampion: null }))
  }, [])

  useEffect(() => {
    authHelpers.getCurrentUser().then(setUser).catch(() => setUser(null))
  }, [])

  const fetchFighters = async () => {
    try {
      const data = await fighterOperations.getAllFighters()
      const sorted = data.sort((a, b) => b.wins - a.wins)
      setFighters(sorted)
    } catch (error) {
      console.error('Error fetching fighters:', error)
    } finally {
      setLoading(false)
    }
  }

  // Top 5 fighters by wins
  const topFighters = fighters
    .slice(0, 5)
    .map((fighter, index) => ({
      rank: index + 1,
      name: fighter.name,
      wins: fighter.wins,
      losses: fighter.losses,
      image: fighter.image_url || "/placeholder.svg?height=60&width=60"
    }))

  // Upcoming pay-per-view events
  const upcomingEvents = [
    { name: "OnionMania", date: "2025-01-15", type: "Pay-Per-View" },
    { name: "Royal Onion Rumble", date: "2025-02-10", type: "Pay-Per-View" },
    { name: "WrestleOnion", date: "2025-03-20", type: "Pay-Per-View" },
    { name: "SummerOnion Slam", date: "2025-07-15", type: "Pay-Per-View" },
    { name: "Survivor Onion Series", date: "2025-11-20", type: "Pay-Per-View" },
  ]

  const getFighterSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      {/* Header */}
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-white">
                OnionVerse
              </div>
              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                2025
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/standings">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  <Trophy className="mr-2 h-4 w-4" />
                  View Standings
                </Button>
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

      {/* Current Champions Section - uses assigned title holders from database */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Current Champions</h3>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Card className="bg-gradient-to-br from-gray-900/90 via-black/80 to-gray-900/90 border-2 border-yellow-500/50 shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 hover:scale-105 transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <img
                      src={champions.onionChampion?.image_url || "/placeholder.svg"}
                      alt={champions.onionChampion?.name ?? "Onion Champion"}
                      className="w-16 h-16 rounded-full border-2 border-yellow-500"
                    />
                    <div>
                      <CardTitle className="text-white">{champions.onionChampion?.name ?? "—"}</CardTitle>
                      <CardDescription className="text-yellow-400">Onion Championship</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">
                      {champions.onionChampion ? `Won on ${new Date(champions.onionChampion.updated_at).toLocaleDateString()}` : "No champion assigned"}
                    </span>
                    <Trophy className="h-5 w-5 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-gray-900/90 via-black/80 to-gray-900/90 border-2 border-yellow-500/50 shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 hover:scale-105 transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <img
                      src={champions.kingChampion?.image_url || "/placeholder.svg"}
                      alt={champions.kingChampion?.name ?? "King of the Onion"}
                      className="w-16 h-16 rounded-full border-2 border-yellow-500"
                    />
                    <div>
                      <CardTitle className="text-white">{champions.kingChampion?.name ?? "—"}</CardTitle>
                      <CardDescription className="text-yellow-400">King of the Onion Championship</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">
                      {champions.kingChampion ? `Won on ${new Date(champions.kingChampion.updated_at).toLocaleDateString()}` : "No champion assigned"}
                    </span>
                    <Trophy className="h-5 w-5 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Top 5 Fighters */}
      <section className="py-16 px-4 bg-black/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Top 5 Fighters</h3>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : topFighters.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <p>No fighters yet. Add fighters in the admin dashboard!</p>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {topFighters.map((fighter, index) => (
              <Link key={index} href={`/fighters/${fighter.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <Card className="mb-4 bg-gray-900/50 border-gray-700/50 hover:border-red-500/50 hover:scale-[1.02] transition-all cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-yellow-500">#{fighter.rank}</div>
                        <img
                          src={fighter.image || "/placeholder.svg"}
                          alt={fighter.name}
                          className="w-12 h-12 rounded-full border-2 border-gray-600"
                        />
                        <div>
                          <h4 className="text-xl font-bold text-white">{fighter.name}</h4>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-green-400 font-bold">{fighter.wins}W</div>
                        <div className="text-red-400">{fighter.losses}L</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Upcoming Events</h3>
          <div className="max-w-4xl mx-auto">
            <div className="space-y-4">
              {upcomingEvents.map((event, index) => (
                <Card key={index} className="bg-gradient-to-r from-gray-900/90 via-black/80 to-gray-900/90 border-2 border-red-500/30 hover:border-red-500/60 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Calendar className="h-8 w-8 text-red-500" />
                        <div>
                          <h4 className="text-xl font-bold text-white">{event.name}</h4>
                          <p className="text-gray-400">{event.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-red-400">{new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                        <div className="text-sm text-gray-400">{new Date(event.date).toLocaleDateString('en-US', { year: 'numeric' })}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-red-800/30 py-8 px-4">
        <div className="container mx-auto text-center">
          <div className="text-2xl font-bold text-red-500 mb-4">OnionVerse 2025</div>
          <p className="text-gray-400">The premier WWE 2K league experience. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
