"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LogOut, Edit, Plus, Shield, Loader2, Trash2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Fighter, fighterOperations, authHelpers } from "@/lib/supabase"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function AdminDashboard() {
  const [fighters, setFighters] = useState<Fighter[]>([])
  const [loading, setLoading] = useState(true)
  const [editingFighter, setEditingFighter] = useState<Fighter | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [formData, setFormData] = useState<Partial<Fighter>>({
    name: "",
    nickname: "",
    status: "active",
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
    onion_mania_headlines: 0,
    awards: "",
    season: undefined,
  })
  const [saving, setSaving] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const [sortBy, setSortBy] = useState<'overall' | 'season'>('overall')
  const [currentChampions, setCurrentChampions] = useState<{ onionChampion: Fighter | null; kingChampion: Fighter | null }>({ onionChampion: null, kingChampion: null })
  const [clearingChampions, setClearingChampions] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function checkAuthAndLoad() {
      try {
        const user = await authHelpers.getCurrentUser()
        if (cancelled) return
        if (!user) {
          window.location.href = "/auth/login"
          return
        }
        await fetchFighters()
        if (!cancelled) {
          const champs = await fighterOperations.getCurrentChampions().catch(() => ({ onionChampion: null, kingChampion: null }))
          setCurrentChampions(champs)
        }
      } catch {
        if (!cancelled) window.location.href = "/auth/login"
      } finally {
        if (!cancelled) setAuthChecking(false)
      }
    }
    checkAuthAndLoad()
    return () => { cancelled = true }
  }, [])

  const fetchFighters = async () => {
    try {
      setLoading(true)
      const data = await fighterOperations.getAllFighters()
      setFighters(data)
    } catch (error) {
      console.error('Error fetching fighters:', error)
      alert(`Failed to load fighters: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (fighter: Fighter) => {
    setEditingFighter(fighter)
    setFormData({
      name: fighter.name,
      nickname: fighter.nickname || "",
      image_url: fighter.image_url || "",
      status: fighter.status || "active",
      wins: fighter.wins,
      losses: fighter.losses,
      main_event_appearances: fighter.main_event_appearances,
      onion_championship_reigns: fighter.onion_championship_reigns,
      onion_championship_days: fighter.onion_championship_days,
      onion_championship_defenses: fighter.onion_championship_defenses || 0,
      king_of_the_onion_wins: fighter.king_of_the_onion_wins,
      king_of_the_onion_defenses: fighter.king_of_the_onion_defenses || 0,
      double_championship_wins: fighter.double_championship_wins || 0,
      double_championship_defenses: fighter.double_championship_defenses || 0,
      double_championship_days: fighter.double_championship_days || 0,
      mito_briefcases: fighter.mito_briefcases,
      onion_rumble_wins: fighter.onion_rumble_wins,
      elimination_chamber_wins: fighter.elimination_chamber_wins,
      onion_mania_headlines: fighter.onion_mania_headlines || 0,
      awards: fighter.awards ?? "",
      season: fighter.season ?? undefined,
    })
    setIsEditDialogOpen(true)
  }

  const getFighterSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')

  const handleClearAllChampions = async () => {
    if (!confirm('Clear all current champions (Onion & King)? You can then assign new ones from fighter profiles.')) return
    setClearingChampions(true)
    try {
      await fighterOperations.clearAllChampions()
      const champs = await fighterOperations.getCurrentChampions()
      setCurrentChampions(champs)
      await fetchFighters()
    } catch (e) {
      console.error(e)
      alert(e instanceof Error ? e.message : 'Failed to clear champions')
    } finally {
      setClearingChampions(false)
    }
  }

  const handleCreate = () => {
    setEditingFighter(null)
    setFormData({
      name: "",
      nickname: "",
      image_url: "",
      status: "active",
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
      onion_mania_headlines: 0,
      awards: "",
      season: undefined,
    })
    setIsCreateDialogOpen(true)
  }

  const sortedFighters = [...fighters].sort((a, b) => {
    if (sortBy === 'season') {
      const sa = a.season ?? 0
      const sb = b.season ?? 0
      if (sb !== sa) return sb - sa
    }
    return (b.wins ?? 0) - (a.wins ?? 0)
  })

  const handleSave = async () => {
    try {
      setSaving(true)
      
      if (editingFighter) {
        // Update existing fighter
        await fighterOperations.updateFighter(editingFighter.id, formData)
      } else {
        // Create new fighter
        await fighterOperations.createFighter(formData)
      }
      
      setIsEditDialogOpen(false)
      setIsCreateDialogOpen(false)
      await fetchFighters()
      alert('Fighter saved successfully!')
    } catch (error) {
      console.error('Error saving fighter:', error)
      alert(`Failed to save fighter: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return
    }

    try {
      await fighterOperations.deleteFighter(id)
      await fetchFighters()
      alert('Fighter deleted successfully!')
    } catch (error) {
      console.error('Error deleting fighter:', error)
      alert(`Failed to delete fighter: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const handleLogout = async () => {
    try {
      await authHelpers.signOut()
      window.location.href = "/auth/login"
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  if (authChecking || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-500 mx-auto mb-4" />
          <p className="text-white">{authChecking ? 'Checking sign-in...' : 'Loading dashboard...'}</p>
        </div>
      </div>
    )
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
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-yellow-500" />
                <span className="text-white font-semibold">Admin Dashboard</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-white hover:text-red-400 transition-colors">
                View Site
              </Link>
              <Link href="/admin/news" className="text-white hover:text-red-400 transition-colors">
                News
              </Link>
              <Link href="/admin/season-stats" className="text-white hover:text-red-400 transition-colors">
                Season Stats
              </Link>
              <Button onClick={handleLogout} variant="outline" className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Fighter Management</h1>
            <p className="text-gray-400">Manage all fighter stats and records</p>
          </div>
          <Button onClick={handleCreate} className="bg-red-600 hover:bg-red-700">
            <Plus className="mr-2 h-4 w-4" />
            Add Fighter
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-red-900/20 border-red-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-red-400">Total Fighters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{fighters.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-blue-900/20 border-blue-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-blue-400">Total Fights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {fighters.reduce((sum, f) => sum + (f.total_fights || 0), 0)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-900/20 border-yellow-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-yellow-400">Championship Reigns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {fighters.reduce((sum, f) => sum + (f.onion_championship_reigns || 0), 0)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-green-900/20 border-green-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-green-400">Main Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">
                {fighters.reduce((sum, f) => sum + (f.main_event_appearances || 0), 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Champions */}
        <Card className="bg-black/50 border-yellow-800/50 mb-6">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-white text-sm">Current Title Holders</CardTitle>
              <CardDescription className="text-gray-400 text-xs">Set on fighter profile: open fighter → Set as Champion</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-red-500 text-red-400 hover:bg-red-500/20"
              disabled={clearingChampions}
              onClick={handleClearAllChampions}
            >
              {clearingChampions ? 'Clearing...' : 'Clear all champions'}
            </Button>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            {currentChampions.onionChampion ? (
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-600 text-white">Onion Champion</Badge>
                <Link href={`/fighters/${getFighterSlug(currentChampions.onionChampion.name)}`} className="text-yellow-400 hover:text-yellow-300">
                  {currentChampions.onionChampion.name}
                </Link>
              </div>
            ) : (
              <span className="text-gray-500 text-sm">No Onion Champion</span>
            )}
            {currentChampions.kingChampion ? (
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-700 text-white">King of the Onion</Badge>
                <Link href={`/fighters/${getFighterSlug(currentChampions.kingChampion.name)}`} className="text-amber-400 hover:text-amber-300">
                  {currentChampions.kingChampion.name}
                </Link>
              </div>
            ) : (
              <span className="text-gray-500 text-sm">No King of the Onion</span>
            )}
          </CardContent>
        </Card>

        {/* Fighters Table */}
        <Card className="bg-black/50 border-red-800/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-white">All Fighters</CardTitle>
              <CardDescription className="text-gray-400">Click edit to update fighter stats. Sort by season or overall.</CardDescription>
            </div>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'overall' | 'season')}>
              <SelectTrigger className="w-[140px] bg-gray-800 border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="overall">Overall</SelectItem>
                <SelectItem value="season">By Season</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-4 px-4">
              <Table>
                <TableHeader>
                  <TableRow className="border-red-800/30">
                    <TableHead className="text-white">Name</TableHead>
                    <TableHead className="text-white">Season</TableHead>
                    <TableHead className="text-white">Wins</TableHead>
                    <TableHead className="text-white">Losses</TableHead>
                    <TableHead className="text-white">Win %</TableHead>
                    <TableHead className="text-white">Main Events</TableHead>
                    <TableHead className="text-white">Champ Reigns</TableHead>
                    <TableHead className="text-white">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedFighters.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-gray-400 py-8">
                        No fighters found. Click "Add Fighter" to create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedFighters.map((fighter) => (
                      <TableRow key={fighter.id} className="border-red-800/30">
                        <TableCell className="text-white font-semibold">
                          <div className="flex items-center space-x-2">
                            <span>{fighter.name}</span>
                            {fighter.nickname && (
                              <span className="text-gray-400 text-sm">"{fighter.nickname}"</span>
                            )}
                            {fighter.status && fighter.status !== 'active' && (
                              <Badge variant="outline" className="text-xs text-white border-gray-500 bg-gray-700/80 capitalize">
                                {fighter.status}
                              </Badge>
                            )}
                            {(fighter.is_current_onion_champion || fighter.is_current_king_champion) && (
                              <span className="text-yellow-400 text-xs">👑</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-400">{fighter.season ?? '—'}</TableCell>
                        <TableCell className="text-green-400">{fighter.wins}</TableCell>
                        <TableCell className="text-red-400">{fighter.losses}</TableCell>
                        <TableCell className="text-white">{fighter.win_percentage.toFixed(1)}%</TableCell>
                        <TableCell className="text-white">{fighter.main_event_appearances}</TableCell>
                        <TableCell className="text-yellow-400">{fighter.onion_championship_reigns}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => handleEdit(fighter)}
                              variant="outline"
                              size="sm"
                              className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white bg-transparent"
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              onClick={() => handleDelete(fighter.id, fighter.name)}
                              variant="outline"
                              size="sm"
                              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit/Update Dialog */}
      <Dialog open={isEditDialogOpen || isCreateDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open)
        setIsCreateDialogOpen(open)
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border-red-800/30">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl">
              {editingFighter ? `Edit ${editingFighter.name}` : "Create New Fighter"}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingFighter ? "Update fighter stats below" : "Enter fighter information"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="text-white">Fighter Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-gray-800 border-gray-700 text-white mt-1"
                  required
                />
              </div>
              <div>
                <Label htmlFor="nickname" className="text-white">Nickname</Label>
                <Input
                  id="nickname"
                  value={formData.nickname || ""}
                  onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                  className="bg-gray-800 border-gray-700 text-white mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="status" className="text-white">Status</Label>
                <Select
                  value={formData.status || "active"}
                  onValueChange={(value) => setFormData({ ...formData, status: value as Fighter['status'] })}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="retired">Retired</SelectItem>
                    <SelectItem value="injured">Injured</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="image_url" className="text-white">Image URL (Headshot)</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={formData.image_url || ""}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="bg-gray-800 border-gray-700 text-white mt-1"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="awards" className="text-white">Awards / Notes</Label>
                <textarea
                  id="awards"
                  value={formData.awards ?? ""}
                  onChange={(e) => setFormData({ ...formData, awards: e.target.value })}
                  className="w-full min-h-[80px] rounded-md border border-gray-700 bg-gray-800 text-white mt-1 px-3 py-2 text-sm"
                  placeholder="e.g. Season 1 MVP, Fighter of the Year"
                />
              </div>
              <div>
                <Label htmlFor="season" className="text-white">Season (optional)</Label>
                <Input
                  id="season"
                  type="number"
                  min="1"
                  value={formData.season ?? ""}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value ? parseInt(e.target.value) : undefined })}
                  className="bg-gray-800 border-gray-700 text-white mt-1"
                  placeholder="1, 2, 3..."
                />
              </div>
            </div>

            {/* Core Record Stats */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">Core Record</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="wins" className="text-white">Wins</Label>
                  <Input
                    id="wins"
                    type="number"
                    min="0"
                    value={formData.wins || 0}
                    onChange={(e) => setFormData({ ...formData, wins: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="losses" className="text-white">Losses</Label>
                  <Input
                    id="losses"
                    type="number"
                    min="0"
                    value={formData.losses || 0}
                    onChange={(e) => setFormData({ ...formData, losses: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Event Stats */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">Event Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="main_event_appearances" className="text-white">Main Event Appearances</Label>
                  <Input
                    id="main_event_appearances"
                    type="number"
                    min="0"
                    value={formData.main_event_appearances || 0}
                    onChange={(e) => setFormData({ ...formData, main_event_appearances: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Onion Championship Stats */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">Onion Championship</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="onion_championship_reigns" className="text-white">Reigns</Label>
                  <Input
                    id="onion_championship_reigns"
                    type="number"
                    min="0"
                    value={formData.onion_championship_reigns || 0}
                    onChange={(e) => setFormData({ ...formData, onion_championship_reigns: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="onion_championship_days" className="text-white">Days</Label>
                  <Input
                    id="onion_championship_days"
                    type="number"
                    min="0"
                    value={formData.onion_championship_days || 0}
                    onChange={(e) => setFormData({ ...formData, onion_championship_days: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="onion_championship_defenses" className="text-white">Defenses</Label>
                  <Input
                    id="onion_championship_defenses"
                    type="number"
                    min="0"
                    value={formData.onion_championship_defenses || 0}
                    onChange={(e) => setFormData({ ...formData, onion_championship_defenses: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            {/* King of the Onion Stats */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">King of the Onion</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="king_of_the_onion_wins" className="text-white">Wins</Label>
                  <Input
                    id="king_of_the_onion_wins"
                    type="number"
                    min="0"
                    value={formData.king_of_the_onion_wins || 0}
                    onChange={(e) => setFormData({ ...formData, king_of_the_onion_wins: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="king_of_the_onion_defenses" className="text-white">Defenses</Label>
                  <Input
                    id="king_of_the_onion_defenses"
                    type="number"
                    min="0"
                    value={formData.king_of_the_onion_defenses || 0}
                    onChange={(e) => setFormData({ ...formData, king_of_the_onion_defenses: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Double Championship Stats */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">Double Championship</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="double_championship_wins" className="text-white">Wins</Label>
                  <Input
                    id="double_championship_wins"
                    type="number"
                    min="0"
                    value={formData.double_championship_wins || 0}
                    onChange={(e) => setFormData({ ...formData, double_championship_wins: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="double_championship_defenses" className="text-white">Defenses</Label>
                  <Input
                    id="double_championship_defenses"
                    type="number"
                    min="0"
                    value={formData.double_championship_defenses || 0}
                    onChange={(e) => setFormData({ ...formData, double_championship_defenses: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="double_championship_days" className="text-white">Days</Label>
                  <Input
                    id="double_championship_days"
                    type="number"
                    min="0"
                    value={formData.double_championship_days || 0}
                    onChange={(e) => setFormData({ ...formData, double_championship_days: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Special Event Wins */}
            <div className="border-t border-gray-700 pt-4">
              <h3 className="text-white font-semibold mb-4">Special Event Wins</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="mito_briefcases" className="text-white">MITO Briefcases</Label>
                  <Input
                    id="mito_briefcases"
                    type="number"
                    min="0"
                    value={formData.mito_briefcases || 0}
                    onChange={(e) => setFormData({ ...formData, mito_briefcases: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="elimination_chamber_wins" className="text-white">Elimination Chamber Wins</Label>
                  <Input
                    id="elimination_chamber_wins"
                    type="number"
                    min="0"
                    value={formData.elimination_chamber_wins || 0}
                    onChange={(e) => setFormData({ ...formData, elimination_chamber_wins: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="onion_rumble_wins" className="text-white">Onion Rumble Wins</Label>
                  <Input
                    id="onion_rumble_wins"
                    type="number"
                    min="0"
                    value={formData.onion_rumble_wins || 0}
                    onChange={(e) => setFormData({ ...formData, onion_rumble_wins: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="onion_mania_headlines" className="text-white">Onion Mania Headlines</Label>
                  <Input
                    id="onion_mania_headlines"
                    type="number"
                    min="0"
                    value={formData.onion_mania_headlines || 0}
                    onChange={(e) => setFormData({ ...formData, onion_mania_headlines: parseInt(e.target.value) || 0 })}
                    className="bg-gray-800 border-gray-700 text-white mt-1"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-700">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false)
                  setIsCreateDialogOpen(false)
                }}
                className="border-gray-600 text-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !formData.name}
                className="bg-red-600 hover:bg-red-700"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Fighter"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
