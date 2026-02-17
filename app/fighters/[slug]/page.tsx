"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, ArrowLeft, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Fighter, fighterOperations } from "@/lib/supabase"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function FighterProfilePage({ params }: { params: { slug: string } }) {
  const [fighter, setFighter] = useState<Fighter | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFighter()
  }, [params.slug])

  const fetchFighter = async () => {
    try {
      setLoading(true)
      // Convert slug back to name (e.g., "thunder-strike" -> "Thunder Strike")
      const name = params.slug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
      
      const fighterData = await fighterOperations.getFighterByName(name)
      setFighter(fighterData)
    } catch (error) {
      console.error('Error fetching fighter:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white">Loading fighter profile...</p>
        </div>
      </div>
    )
  }

  if (!fighter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Fighter not found</p>
          <Link href="/standings" className="text-red-400 hover:text-red-300">
            Back to Standings
          </Link>
        </div>
      </div>
    )
  }

  const winRate = fighter.win_percentage || 0
  const totalMatches = fighter.total_fights || 0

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
                Fighter Profile
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/standings" className="text-white hover:text-red-400 transition-colors">
                Standings
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Link href="/standings" className="inline-flex items-center text-white hover:text-red-400 transition-colors mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Standings
        </Link>

        {/* Fighter Header */}
        <Card className="bg-black/50 border-red-800/30 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-6">
              <img
                src={fighter.image_url || "/placeholder.svg?height=120&width=120"}
                alt={fighter.name}
                className="w-32 h-32 rounded-full border-4 border-yellow-500"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-2">
                  <h1 className="text-4xl font-bold text-white">{fighter.name}</h1>
                  {fighter.nickname && (
                    <Badge className="bg-red-600 text-white">"{fighter.nickname}"</Badge>
                  )}
                </div>
                <div className="flex items-center space-x-6 text-sm text-gray-400 mt-2">
                  {fighter.onion_championship_reigns > 0 && (
                    <span className="text-yellow-400">🏆 {fighter.onion_championship_reigns} Championship Reigns</span>
                  )}
                  {fighter.main_event_appearances > 0 && (
                    <span>⭐ {fighter.main_event_appearances} Main Events</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Record Stats */}
          <Card className="bg-black/50 border-red-800/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Trophy className="mr-2 h-5 w-5 text-yellow-500" />
                Record & Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-400">{fighter.wins}</div>
                  <div className="text-sm text-gray-400">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-400">{fighter.losses}</div>
                  <div className="text-sm text-gray-400">Losses</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">{totalMatches}</div>
                  <div className="text-sm text-gray-400">Total</div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Win Rate</span>
                  <span className="text-white font-semibold">{winRate}%</span>
                </div>
                <Progress value={winRate} className="h-3" />
              </div>
            </CardContent>
          </Card>

          {/* Championship & Event Stats */}
          <Card className="bg-black/50 border-red-800/30">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-red-500" />
                Championships & Events
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Onion Championship Reigns</span>
                  <span className="text-white font-semibold">{fighter.onion_championship_reigns}</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Championship Days Held</span>
                  <span className="text-white font-semibold">{fighter.onion_championship_days}</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Main Event Appearances</span>
                  <span className="text-white font-semibold">{fighter.main_event_appearances}</span>
                </div>
                <Progress value={fighter.main_event_percentage || 0} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-700">
                <div>
                  <div className="text-xs text-gray-400 mb-1">MITO Briefcases</div>
                  <div className="text-lg font-bold text-white">{fighter.mito_briefcases}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">King of the Onion Wins</div>
                  <div className="text-lg font-bold text-white">{fighter.king_of_the_onion_wins}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">Onion Rumble Wins</div>
                  <div className="text-lg font-bold text-white">{fighter.onion_rumble_wins}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">Elimination Chamber Wins</div>
                  <div className="text-lg font-bold text-white">{fighter.elimination_chamber_wins}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1">Onion Gauntlet Wins</div>
                  <div className="text-lg font-bold text-white">{fighter.onion_gauntlet_wins}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
