"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Trophy, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { Fighter, fighterOperations, standingsOperations, authHelpers } from "@/lib/supabase"
import type { StandingsRow } from "@/lib/supabase"
import type { User } from "@supabase/supabase-js"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function StandingsPage() {
  const [standings, setStandings] = useState<StandingsRow[]>([])
  const [seasons, setSeasons] = useState<number[]>([1])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [seasonView, setSeasonView] = useState<number | null>(null) // null = Total
  const [listView, setListView] = useState<'active' | 'all'>('active')
  const [champions, setChampions] = useState<{ onionChampion: Fighter | null; kingChampion: Fighter | null }>({ onionChampion: null, kingChampion: null })

  useEffect(() => {
    standingsOperations.getSeasons().then(setSeasons).catch(() => setSeasons([1]))
  }, [])

  useEffect(() => {
    authHelpers.getCurrentUser().then(setUser).catch(() => setUser(null))
  }, [])

  useEffect(() => {
    fighterOperations.getCurrentChampions().then(setChampions).catch(() => setChampions({ onionChampion: null, kingChampion: null }))
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    standingsOperations
      .getStandings({ season: seasonView ?? undefined, activeOnly: listView === 'active' })
      .then((data) => {
        if (!cancelled) setStandings(data)
      })
      .catch(() => {
        if (!cancelled) setStandings([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [seasonView, listView])

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-600"
    if (rank <= 3) return "bg-gray-400"
    if (rank <= 5) return "bg-orange-600"
    return "bg-gray-600"
  }

  const getFighterSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-')
  }

  const avgWinRate =
    standings.length > 0
      ? Math.round(
          standings.reduce((acc, r) => acc + (r.fighter.total_fights ? (r.fighter.wins / r.fighter.total_fights) * 100 : 0), 0) / standings.length
        )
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
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-white hover:text-red-400 transition-colors mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">League Standings</h1>
              <p className="text-gray-400">
                {seasonView === null ? 'Total points (all seasons)' : `Season ${seasonView} points`} · {listView === 'active' ? 'Active only' : 'All fighters'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={seasonView === null ? 'total' : seasonView}
                onChange={(e) => {
                  const v = e.target.value
                  setSeasonView(v === 'total' ? null : parseInt(v, 10))
                }}
                className="rounded-md border border-gray-700 bg-gray-800 text-white px-3 py-2"
              >
                <option value="total">Total (all seasons)</option>
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    Season {s}
                  </option>
                ))}
              </select>
              <select
                value={listView}
                onChange={(e) => setListView(e.target.value as 'active' | 'all')}
                className="rounded-md border border-gray-700 bg-gray-800 text-white px-3 py-2"
              >
                <option value="active">Active fighters</option>
                <option value="all">All fighters</option>
              </select>
            </div>
          </div>
        </div>

        {/* Current Title Holders */}
        {(champions.onionChampion || champions.kingChampion) && (
          <Card className="bg-black/50 border-yellow-800/50 mb-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg">Current Champions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-6">
              {champions.onionChampion && (
                <div>
                  <Badge className="bg-yellow-600 text-white mb-1">Onion Champion</Badge>
                  <div>
                    <Link href={`/fighters/${getFighterSlug(champions.onionChampion.name)}`} className="text-yellow-400 hover:text-yellow-300 font-semibold">
                      {champions.onionChampion.name}
                    </Link>
                  </div>
                </div>
              )}
              {champions.kingChampion && (
                <div>
                  <Badge className="bg-amber-700 text-white mb-1">King of the Onion</Badge>
                  <div>
                    <Link href={`/fighters/${getFighterSlug(champions.kingChampion.name)}`} className="text-amber-400 hover:text-amber-300 font-semibold">
                      {champions.kingChampion.name}
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* League Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-red-900/20 border-red-800/30">
            <CardHeader>
              <CardTitle className="text-red-400">Fighters</CardTitle>
              <CardDescription className="text-gray-400">In this view</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{standings.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-blue-900/20 border-blue-800/30">
            <CardHeader>
              <CardTitle className="text-blue-400">Leader</CardTitle>
              <CardDescription className="text-gray-400">Top by Onion points</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-yellow-400">{standings[0]?.fighter.name ?? "—"}</div>
              <div className="text-sm text-gray-400">{standings[0] ? `${standings[0].points} pts` : ""}</div>
            </CardContent>
          </Card>

          <Card className="bg-yellow-900/20 border-yellow-800/30">
            <CardHeader>
              <CardTitle className="text-yellow-400">Avg Win Rate</CardTitle>
              <CardDescription className="text-gray-400">In this view</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{avgWinRate}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Standings list */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-red-500" />
          </div>
        ) : standings.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p>
              {seasonView != null
                ? `No season stats for Season ${seasonView}. Add stats in admin or view Total.`
                : listView === 'active'
                  ? 'No active fighters. Switch to "All fighters" or add fighters in the admin dashboard.'
                  : 'No fighters yet. Add fighters in the admin dashboard!'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {standings.map((row) => (
              <Link key={row.fighter.id} href={`/fighters/${getFighterSlug(row.fighter.name)}`}>
                <Card className="bg-black/50 border-red-800/30 hover:border-red-600/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-3">
                          <Badge className={`${getRankBadgeColor(row.rank)} text-white font-bold px-3 py-1`}>
                            #{row.rank}
                          </Badge>
                          {row.rank === 1 && <Trophy className="h-5 w-5 text-yellow-500" />}
                        </div>
                        <img
                          src={row.fighter.image_url || "/placeholder.svg"}
                          alt={row.fighter.name}
                          className="w-16 h-16 rounded-full border-2 border-gray-600"
                        />
                        <div>
                          <h3 className="text-xl font-bold text-white">{row.fighter.name}</h3>
                          {row.fighter.nickname && (
                            <p className="text-gray-400 text-sm">"{row.fighter.nickname}"</p>
                          )}
                          {row.fighter.status && row.fighter.status !== 'active' && (
                            <Badge variant="outline" className="text-xs text-white border-gray-500 bg-gray-700/80 capitalize mt-1">
                              {row.fighter.status}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-8">
                        <div className="text-center">
                          <div className="text-sm text-gray-400">Points</div>
                          <div className="text-xl font-bold text-yellow-400">{row.points}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-400">Record</div>
                          <div className="text-white font-semibold">
                            <span className="text-green-400">{row.seasonStats ? row.seasonStats.wins : row.fighter.wins}W</span> -
                            <span className="text-red-400">{row.seasonStats ? row.seasonStats.losses : row.fighter.losses}L</span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-400">Win Rate</div>
                          <div className="text-white font-semibold">
                            {row.seasonStats
                              ? (row.seasonStats.wins + row.seasonStats.losses > 0
                                ? ((row.seasonStats.wins / (row.seasonStats.wins + row.seasonStats.losses)) * 100).toFixed(1)
                                : "0.0") + "%"
                              : `${row.fighter.win_percentage?.toFixed(1) ?? 0}%`}
                          </div>
                          <Progress
                            value={
                              row.seasonStats
                                ? row.seasonStats.wins + row.seasonStats.losses > 0
                                  ? (row.seasonStats.wins / (row.seasonStats.wins + row.seasonStats.losses)) * 100
                                  : 0
                                : row.fighter.win_percentage ?? 0
                            }
                            className="w-16 h-2 mt-1"
                          />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-400">Total Fights</div>
                          <div className="text-white font-semibold">
                            {row.seasonStats
                              ? row.seasonStats.wins + row.seasonStats.losses
                              : row.fighter.total_fights ?? row.fighter.wins + row.fighter.losses}
                          </div>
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
