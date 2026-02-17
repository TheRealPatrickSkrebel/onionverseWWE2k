"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, TrendingUp, TrendingDown, Minus, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { Fighter, fighterOperations } from "@/lib/supabase"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function StandingsPage() {
  const [fighters, setFighters] = useState<Fighter[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFighters()
  }, [])

  const fetchFighters = async () => {
    try {
      const data = await fighterOperations.getAllFighters()
      // Sort by wins descending, then by win percentage
      const sorted = data.sort((a, b) => {
        if (b.wins !== a.wins) return b.wins - a.wins
        return b.win_percentage - a.win_percentage
      })
      setFighters(sorted)
    } catch (error) {
      console.error('Error fetching fighters:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-600"
    if (rank <= 3) return "bg-gray-400"
    if (rank <= 5) return "bg-orange-600"
    return "bg-gray-600"
  }

  const getFighterSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-')
  }

  const avgWinRate = fighters.length > 0
    ? Math.round(fighters.reduce((acc, f) => acc + f.win_percentage, 0) / fighters.length)
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      {/* Header */}
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold text-white">
                OnionVerse
              </Link>
              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                Standings
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/fighters" className="text-white hover:text-red-400 transition-colors">
                Fighters
              </Link>
              <Link href="/belts" className="text-white hover:text-red-400 transition-colors">
                Championships
              </Link>
              <Link href="/auth/login" className="text-white hover:text-red-400 transition-colors">
                Login
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-white hover:text-red-400 transition-colors mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">League Standings</h1>
          <p className="text-gray-400">Current rankings for all fighters</p>
        </div>

        {/* League Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-red-900/20 border-red-800/30">
            <CardHeader>
              <CardTitle className="text-red-400">Active Fighters</CardTitle>
              <CardDescription className="text-gray-400">Total competitors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{fighters.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-blue-900/20 border-blue-800/30">
            <CardHeader>
              <CardTitle className="text-blue-400">Current Champion</CardTitle>
              <CardDescription className="text-gray-400">Top ranked fighter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-yellow-400">{fighters[0]?.name || "N/A"}</div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-900/20 border-yellow-800/30">
            <CardHeader>
              <CardTitle className="text-yellow-400">Avg Win Rate</CardTitle>
              <CardDescription className="text-gray-400">League average</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{avgWinRate}%</div>
            </CardContent>
          </Card>
        </div>

        {/* All Fighters Standings */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-red-500" />
          </div>
        ) : fighters.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p>No fighters yet. Add fighters in the admin dashboard!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {fighters.map((fighter, index) => (
              <Link key={fighter.id} href={`/fighters/${getFighterSlug(fighter.name)}`}>
                <Card className="bg-black/50 border-red-800/30 hover:border-red-600/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-3">
                          <Badge className={`${getRankBadgeColor(index + 1)} text-white font-bold px-3 py-1`}>
                            #{index + 1}
                          </Badge>
                          {index === 0 && <Trophy className="h-5 w-5 text-yellow-500" />}
                        </div>
                        <img
                          src={fighter.image_url || "/placeholder.svg"}
                          alt={fighter.name}
                          className="w-16 h-16 rounded-full border-2 border-gray-600"
                        />
                        <div>
                          <h3 className="text-xl font-bold text-white">{fighter.name}</h3>
                          {fighter.nickname && (
                            <p className="text-gray-400 text-sm">"{fighter.nickname}"</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-8">
                        <div className="text-center">
                          <div className="text-sm text-gray-400">Record</div>
                          <div className="text-white font-semibold">
                            <span className="text-green-400">{fighter.wins}W</span> -
                            <span className="text-red-400">{fighter.losses}L</span>
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="text-sm text-gray-400">Win Rate</div>
                          <div className="text-white font-semibold">{fighter.win_percentage.toFixed(1)}%</div>
                          <Progress value={fighter.win_percentage} className="w-16 h-2 mt-1" />
                        </div>

                        <div className="text-center">
                          <div className="text-sm text-gray-400">Total Fights</div>
                          <div className="text-white font-semibold">{fighter.total_fights}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
