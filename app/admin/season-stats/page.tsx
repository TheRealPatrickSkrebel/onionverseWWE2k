"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LogOut, ArrowLeft, Loader2, Save } from "lucide-react"
import Link from "next/link"
import {
  Fighter,
  fighterOperations,
  seasonStatsOperations,
  standingsOperations,
  authHelpers,
  computeOnionPoints,
} from "@/lib/supabase"
import type { FighterSeasonStats } from "@/lib/supabase"

export const dynamic = "force-dynamic"

const DEFAULT_SEASON_STATS = (fighterId: number, season: number): Partial<FighterSeasonStats> & { fighter_id: number; season: number } => ({
  fighter_id: fighterId,
  season,
  wins: 0,
  losses: 0,
  main_event_appearances: 0,
  onion_championship_reigns: 0,
  onion_championship_days: 0,
  onion_championship_defenses: 0,
  king_of_the_onion_wins: 0,
  king_of_the_onion_defenses: 0,
  double_championship_wins: 0,
  double_championship_defenses: 0,
  double_championship_days: 0,
  mito_briefcases: 0,
  onion_rumble_wins: 0,
  elimination_chamber_wins: 0,
  night_of_champion_wins: 0,
  onion_mania_headlines: 0,
})

export default function AdminSeasonStatsPage() {
  const [fighters, setFighters] = useState<Fighter[]>([])
  const [seasonStatsMap, setSeasonStatsMap] = useState<Map<number, FighterSeasonStats>>(new Map())
  const [seasons, setSeasons] = useState<number[]>([1, 2, 3])
  const [season, setSeason] = useState(1)
  const [loading, setLoading] = useState(true)
  const [authChecking, setAuthChecking] = useState(true)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [edits, setEdits] = useState<Map<number, Partial<FighterSeasonStats> & { fighter_id: number; season: number }>>(new Map())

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
          const [fightList, seasonsList] = await Promise.all([
            fighterOperations.getAllFighters().catch(() => []),
            standingsOperations.getSeasons().catch(() => [1, 2, 3]),
          ])
          setFighters(fightList)
          setSeasons([...new Set([1, 2, 3, ...seasonsList])].sort((a, b) => a - b))
        }
      } catch {
        if (!cancelled) window.location.href = "/auth/login"
      } finally {
        if (!cancelled) setAuthChecking(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!season) return
    setLoading(true)
    seasonStatsOperations
      .getBySeason(season)
      .then((rows) => {
        const map = new Map<number, FighterSeasonStats>()
        rows.forEach((r) => map.set(r.fighter_id, r))
        setSeasonStatsMap(map)
        setEdits(new Map())
      })
      .catch(() => setSeasonStatsMap(new Map()))
      .finally(() => setLoading(false))
  }, [season])

  const getRowData = (f: Fighter) => {
    const existing = seasonStatsMap.get(f.id) ?? edits.get(f.id)
    if (existing) {
      return {
        fighter_id: f.id,
        season,
        wins: existing.wins ?? 0,
        losses: existing.losses ?? 0,
        main_event_appearances: existing.main_event_appearances ?? 0,
        onion_championship_reigns: existing.onion_championship_reigns ?? 0,
        onion_championship_days: existing.onion_championship_days ?? 0,
        onion_championship_defenses: existing.onion_championship_defenses ?? 0,
        king_of_the_onion_wins: existing.king_of_the_onion_wins ?? 0,
        king_of_the_onion_defenses: existing.king_of_the_onion_defenses ?? 0,
        double_championship_wins: existing.double_championship_wins ?? 0,
        double_championship_defenses: existing.double_championship_defenses ?? 0,
        double_championship_days: existing.double_championship_days ?? 0,
        mito_briefcases: existing.mito_briefcases ?? 0,
        onion_rumble_wins: existing.onion_rumble_wins ?? 0,
        elimination_chamber_wins: existing.elimination_chamber_wins ?? 0,
        night_of_champion_wins: existing.night_of_champion_wins ?? 0,
        onion_mania_headlines: existing.onion_mania_headlines ?? 0,
      }
    }
    return { ...DEFAULT_SEASON_STATS(f.id, season), ...edits.get(f.id) } as Partial<FighterSeasonStats> & {
      fighter_id: number
      season: number
    }
  }

  const updateEdit = (fighterId: number, field: keyof FighterSeasonStats, value: number) => {
    const row = getRowData(fighters.find((f) => f.id === fighterId)!)
    setEdits((prev) => {
      const next = new Map(prev)
      next.set(fighterId, { ...row, [field]: value })
      return next
    })
  }

  const handleSave = async (fighterId: number) => {
    const f = fighters.find((x) => x.id === fighterId)
    if (!f) return
    const row = getRowData(f)
    setSavingId(fighterId)
    try {
      await seasonStatsOperations.upsert(row)
      const updated = await seasonStatsOperations.getForFighter(fighterId, season)
      if (updated) {
        setSeasonStatsMap((prev) => new Map(prev).set(fighterId, updated))
        setEdits((prev) => {
          const next = new Map(prev)
          next.delete(fighterId)
          return next
        })
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setSavingId(null)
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
              <span className="text-white font-semibold">Admin – Season Stats</span>
            </div>
            <Button
              onClick={async () => {
                await authHelpers.signOut()
                window.location.href = "/auth/login"
              }}
              variant="outline"
              className="border-red-500 text-red-400"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-white mb-2">Season Stats</h1>
        <p className="text-gray-400 mb-6">
          Add or edit stats per season. These feed the standings when viewers select a season. Total uses fighter lifetime stats.
        </p>

        <Card className="bg-black/50 border-red-800/30 mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-white">Season</CardTitle>
            <CardDescription className="text-gray-400">Choose which season to edit (1, 2, 3…). Add more by saving stats for that number.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            <div>
              <Label className="text-gray-400 text-sm">Season number</Label>
              <select
                value={season}
                onChange={(e) => setSeason(parseInt(e.target.value, 10))}
                className="ml-2 rounded-md border border-gray-700 bg-gray-800 text-white px-3 py-2"
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    Season {s}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/50 border-red-800/30">
          <CardHeader>
            <CardTitle className="text-white">Fighters – Season {season}</CardTitle>
            <CardDescription className="text-gray-400">Edit stats and click Save. Points use the Onion points system.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-red-500" />
              </div>
            ) : fighters.length === 0 ? (
              <p className="text-gray-400">No fighters. Add fighters on the main dashboard first.</p>
            ) : (
              <div className="overflow-x-auto space-y-4">
                {fighters.map((f) => {
                  const row = getRowData(f)
                  const points = computeOnionPoints(row)
                  return (
                    <div
                      key={f.id}
                      className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 items-end border-b border-gray-800 pb-4"
                    >
                      <div className="col-span-2 md:col-span-4 lg:col-span-1">
                        <Label className="text-gray-400 text-xs">Fighter</Label>
                        <p className="text-white font-medium truncate">{f.name}</p>
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">W</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.wins}
                          onChange={(e) => updateEdit(f.id, "wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">L</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.losses}
                          onChange={(e) => updateEdit(f.id, "losses", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Main Event</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.main_event_appearances}
                          onChange={(e) => updateEdit(f.id, "main_event_appearances", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">OC Reigns</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.onion_championship_reigns}
                          onChange={(e) => updateEdit(f.id, "onion_championship_reigns", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">OC Days</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.onion_championship_days}
                          onChange={(e) => updateEdit(f.id, "onion_championship_days", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">OC Def</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.onion_championship_defenses}
                          onChange={(e) => updateEdit(f.id, "onion_championship_defenses", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">King W</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.king_of_the_onion_wins}
                          onChange={(e) => updateEdit(f.id, "king_of_the_onion_wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">King Def</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.king_of_the_onion_defenses}
                          onChange={(e) => updateEdit(f.id, "king_of_the_onion_defenses", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Double W</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.double_championship_wins}
                          onChange={(e) => updateEdit(f.id, "double_championship_wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Double Def</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.double_championship_defenses}
                          onChange={(e) => updateEdit(f.id, "double_championship_defenses", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Double Days</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.double_championship_days}
                          onChange={(e) => updateEdit(f.id, "double_championship_days", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">MITO</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.mito_briefcases}
                          onChange={(e) => updateEdit(f.id, "mito_briefcases", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Rumble</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.onion_rumble_wins}
                          onChange={(e) => updateEdit(f.id, "onion_rumble_wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Chamber</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.elimination_chamber_wins}
                          onChange={(e) => updateEdit(f.id, "elimination_chamber_wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Night Champ</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.night_of_champion_wins}
                          onChange={(e) => updateEdit(f.id, "night_of_champion_wins", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Mania</Label>
                        <Input
                          type="number"
                          min={0}
                          value={row.onion_mania_headlines}
                          onChange={(e) => updateEdit(f.id, "onion_mania_headlines", parseInt(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white h-9"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-yellow-400 text-sm font-medium">{points} pts</span>
                        <Button
                          size="sm"
                          className="bg-red-600 hover:bg-red-700"
                          disabled={savingId === f.id}
                          onClick={() => handleSave(f.id)}
                        >
                          {savingId === f.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
