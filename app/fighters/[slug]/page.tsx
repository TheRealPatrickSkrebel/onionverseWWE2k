"use client"

import { use, useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Trophy, ArrowLeft, TrendingUp, Shield, Award } from "lucide-react"
import Link from "next/link"
import { Fighter, fighterOperations, authHelpers } from "@/lib/supabase"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function FighterProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [fighter, setFighter] = useState<Fighter | null>(null)
  const [loading, setLoading] = useState(true)
  const [canEdit, setCanEdit] = useState(false) // any logged-in user can set champions & awards
  const [championLoading, setChampionLoading] = useState<string | null>(null)
  const [awardsDraft, setAwardsDraft] = useState("")
  const [savingAwards, setSavingAwards] = useState(false)
  const [editingAwards, setEditingAwards] = useState(false)

  useEffect(() => {
    fetchFighter()
  }, [slug])

  useEffect(() => {
    authHelpers.getCurrentUser().then((u) => setCanEdit(!!u)).catch(() => setCanEdit(false))
  }, [])

  const fetchFighter = async () => {
    try {
      setLoading(true)
      // Convert slug back to name (e.g., "thunder-strike" -> "Thunder Strike")
      const name = slug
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

  const handleSetChampion = async (title: 'onion' | 'king') => {
    if (!fighter?.id) return
    setChampionLoading(title)
    try {
      await fighterOperations.setCurrentChampion(fighter.id, title)
      await fetchFighter()
    } catch (e) {
      console.error(e)
    } finally {
      setChampionLoading(null)
    }
  }

  const handleUnsetChampion = async (title: 'onion' | 'king') => {
    if (!fighter?.id) return
    setChampionLoading(title)
    try {
      await fighterOperations.unsetChampion(fighter.id, title)
      await fetchFighter()
    } catch (e) {
      console.error(e)
    } finally {
      setChampionLoading(null)
    }
  }

  const handleSaveAwards = async () => {
    if (!fighter?.id) return
    setSavingAwards(true)
    try {
      await fighterOperations.updateFighter(fighter.id, { awards: awardsDraft.trim() || null })
      setFighter((prev) => (prev ? { ...prev, awards: awardsDraft.trim() || undefined } : null))
      setEditingAwards(false)
    } catch (e) {
      console.error(e)
    } finally {
      setSavingAwards(false)
    }
  }

  const startEditingAwards = () => {
    setAwardsDraft(fighter?.awards ?? "")
    setEditingAwards(true)
  }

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
                  {fighter.is_current_onion_champion && (
                    <Badge className="bg-yellow-600 text-white border-yellow-400">Onion Champion</Badge>
                  )}
                  {fighter.is_current_king_champion && (
                    <Badge className="bg-amber-700 text-white border-amber-500">King of the Onion</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mt-2">
                  {fighter.onion_championship_reigns > 0 && (
                    <span className="text-yellow-400">🏆 {fighter.onion_championship_reigns} Championship Reigns</span>
                  )}
                  {fighter.main_event_appearances > 0 && (
                    <span>⭐ {fighter.main_event_appearances} Main Events</span>
                  )}
                  {fighter.season != null && (
                    <span>Season {fighter.season}</span>
                  )}
                </div>
                {!canEdit && (
                  <p className="text-gray-500 text-sm mt-4">Log in to set current champions and edit awards.</p>
                )}
                {canEdit && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {fighter.is_current_onion_champion ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-500/60 text-red-400 hover:bg-red-500/20"
                        disabled={!!championLoading}
                        onClick={() => handleUnsetChampion('onion')}
                      >
                        Remove Onion Championship
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-yellow-500 text-yellow-400 hover:bg-yellow-500/20"
                        disabled={!!championLoading}
                        onClick={() => handleSetChampion('onion')}
                      >
                        <Shield className="mr-1 h-4 w-4" />
                        Set as Onion Champion
                      </Button>
                    )}
                    {fighter.is_current_king_champion ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-500/60 text-red-400 hover:bg-red-500/20"
                        disabled={!!championLoading}
                        onClick={() => handleUnsetChampion('king')}
                      >
                        Remove King of the Onion
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-amber-500 text-amber-400 hover:bg-amber-500/20"
                        disabled={!!championLoading}
                        onClick={() => handleSetChampion('king')}
                      >
                        <Shield className="mr-1 h-4 w-4" />
                        Set as King of the Onion
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Awards & Notes */}
        <Card className="bg-black/50 border-yellow-800/30 mb-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-white flex items-center">
              <Award className="mr-2 h-5 w-5 text-yellow-500" />
              Awards & Notes
            </CardTitle>
            {canEdit && !editingAwards && (
              <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-400 hover:bg-yellow-500/20" onClick={startEditingAwards}>
                {fighter.awards ? "Edit" : "Add awards"}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {canEdit && editingAwards ? (
              <div className="space-y-3">
                <textarea
                  value={awardsDraft}
                  onChange={(e) => setAwardsDraft(e.target.value)}
                  placeholder={"e.g. Season 1 MVP\nOnion Championship\nKing of the Onion"}
                  className="w-full min-h-[120px] rounded-md border border-gray-700 bg-gray-800 text-white px-3 py-2 text-sm placeholder:text-gray-500"
                  disabled={savingAwards}
                />
                <div className="flex gap-2">
                  <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700" onClick={handleSaveAwards} disabled={savingAwards}>
                    {savingAwards ? "Saving..." : "Save"}
                  </Button>
                  <Button size="sm" variant="outline" className="border-gray-500" onClick={() => { setEditingAwards(false); setAwardsDraft(fighter?.awards ?? ""); }} disabled={savingAwards}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-gray-300 whitespace-pre-wrap">{fighter.awards || "No awards yet."}</p>
            )}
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
                  <div className="text-xs text-gray-400 mb-1">OnionMania Headlines</div>
                  <div className="text-lg font-bold text-white">{fighter.onion_mania_headlines}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
