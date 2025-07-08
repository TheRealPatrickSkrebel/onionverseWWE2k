"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Users, Trophy, Calendar, Check, X, Edit, Plus, LogOut, Shield, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function AdminDashboard() {
  const [pendingFighters, setPendingFighters] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [activeFighters] = useState([
    {
      id: 1,
      name: "Thunder Strike",
      username: "FighterPro2025",
      league: "RAW Division",
      wins: 12,
      losses: 3,
      rank: 5,
      status: "Active",
    },
    {
      id: 2,
      name: "Iron Fist",
      username: "IronWarrior",
      league: "SmackDown Division",
      wins: 15,
      losses: 2,
      rank: 2,
      status: "Active",
    },
    {
      id: 3,
      name: "Shadow Walker",
      username: "NightCrawler",
      league: "NXT Division",
      wins: 8,
      losses: 5,
      rank: 12,
      status: "Active",
    },
  ])

  const [championships] = useState([
    {
      id: 1,
      name: "WWE Championship",
      holder: "Thunder Strike",
      division: "RAW",
      wonDate: "2024-12-01",
    },
    {
      id: 2,
      name: "Universal Championship",
      holder: "Iron Fist",
      division: "SmackDown",
      wonDate: "2024-11-15",
    },
    {
      id: 3,
      name: "Intercontinental Championship",
      holder: "Shadow Walker",
      division: "NXT",
      wonDate: "2024-12-10",
    },
  ])

  const [editingFighter, setEditingFighter] = useState<any>(null)
  const [newRecord, setNewRecord] = useState({ wins: 0, losses: 0 })

  // Fetch pending fighters from database
  useEffect(() => {
    fetchPendingFighters()
  }, [])

  const fetchPendingFighters = async () => {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { data, error } = await supabase
        .from('fighters')
        .select(`
          *,
          users:user_id (username, email)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching pending fighters:', error)
        return
      }

      setPendingFighters(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveFighter = async (fighterId: number) => {
    try {
      const { supabase } = await import('@/lib/supabase')
      const { error } = await supabase
        .from('fighters')
        .update({ status: 'active' })
        .eq('id', fighterId)

      if (error) {
        console.error('Error approving fighter:', error)
        alert('Failed to approve fighter')
        return
      }

      // Remove from pending list
      setPendingFighters(prev => prev.filter(f => f.id !== fighterId))
      alert('Fighter approved successfully!')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to approve fighter')
    }
  }

  const handleRejectFighter = async (fighterId: number) => {
    const confirmed = confirm('Are you sure you want to reject this fighter? This action cannot be undone.')
    if (!confirmed) return

    try {
      const { supabase } = await import('@/lib/supabase')
      const { error } = await supabase
        .from('fighters')
        .delete()
        .eq('id', fighterId)

      if (error) {
        console.error('Error rejecting fighter:', error)
        alert('Failed to reject fighter')
        return
      }

      // Remove from pending list
      setPendingFighters(prev => prev.filter(f => f.id !== fighterId))
      alert('Fighter rejected and removed.')
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to reject fighter')
    }
  }

  const handleUpdateRecord = (fighter: any) => {
    setEditingFighter(fighter)
    setNewRecord({ wins: fighter.wins, losses: fighter.losses })
  }

  const saveRecord = () => {
    console.log(`Updating ${editingFighter.name} record to ${newRecord.wins}W-${newRecord.losses}L`)
    setEditingFighter(null)
    // Implementation would update database and recalculate standings
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      {/* Header */}
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold text-red-500">
                <span className="text-white">ONIONVERSE</span> FC
              </Link>
              <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                <Shield className="mr-1 h-3 w-3" />
                Admin Dashboard
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">Admin Panel</span>
              <Button
                variant="outline"
                size="sm"
                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage fighters, leagues, and championships</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-blue-900/20 border-blue-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-blue-400">
                <Users className="mr-2 h-5 w-5" />
                Pending Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{pendingFighters.length}</div>
              <p className="text-sm text-gray-400">Fighters awaiting approval</p>
            </CardContent>
          </Card>

          <Card className="bg-green-900/20 border-green-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-green-400">
                <TrendingUp className="mr-2 h-5 w-5" />
                Active Fighters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{activeFighters.length}</div>
              <p className="text-sm text-gray-400">Currently competing</p>
            </CardContent>
          </Card>

          <Card className="bg-yellow-900/20 border-yellow-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-yellow-400">
                <Trophy className="mr-2 h-5 w-5" />
                Championships
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{championships.length}</div>
              <p className="text-sm text-gray-400">Active belts</p>
            </CardContent>
          </Card>

          <Card className="bg-red-900/20 border-red-800/30">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center text-red-400">
                <Calendar className="mr-2 h-5 w-5" />
                This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">18</div>
              <p className="text-sm text-gray-400">Scheduled matches</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="bg-black/50 border border-red-800/30">
            <TabsTrigger value="pending" className="data-[state=active]:bg-red-600">
              Pending Approvals ({pendingFighters.length})
            </TabsTrigger>
            <TabsTrigger value="fighters" className="data-[state=active]:bg-red-600">
              Manage Fighters
            </TabsTrigger>
            <TabsTrigger value="championships" className="data-[state=active]:bg-red-600">
              Championships
            </TabsTrigger>
            <TabsTrigger value="leagues" className="data-[state=active]:bg-red-600">
              Leagues & Matches
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Pending Fighter Approvals</h2>
            </div>

            <div className="space-y-4">
              {loading ? (
                <Card className="bg-black/50 border-gray-800/30">
                  <CardContent className="p-6 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-2"></div>
                    <p className="text-gray-400">Loading pending fighters...</p>
                  </CardContent>
                </Card>
              ) : pendingFighters.length === 0 ? (
                <Card className="bg-black/50 border-gray-800/30">
                  <CardContent className="p-6 text-center">
                    <p className="text-gray-400">No pending fighters at the moment.</p>
                  </CardContent>
                </Card>
              ) : (
                pendingFighters.map((fighter) => (
                  <Card key={fighter.id} className="bg-black/50 border-yellow-800/30">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div>
                            <h3 className="text-xl font-bold text-white">{fighter.name}</h3>
                            {fighter.nickname && (
                              <p className="text-lg text-yellow-400">"{fighter.nickname}"</p>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span>User: {fighter.users?.username || 'Unknown'}</span>
                            <Badge variant="outline" className="border-blue-500 text-blue-400">
                              Pending Approval
                            </Badge>
                            <span>Submitted: {new Date(fighter.created_at).toLocaleDateString()}</span>
                          </div>
                          
                          {fighter.biography && (
                            <div className="space-y-1">
                              <p className="text-sm font-semibold text-gray-300">Slogans:</p>
                              {fighter.biography.split(' | ').filter(s => s.trim()).map((slogan: string, index: number) => (
                                <p key={index} className="text-sm text-gray-400 italic">"{slogan}"</p>
                              ))}
                            </div>
                          )}
                          
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-red-400">STR: {fighter.strength}</span>
                            <span className="text-blue-400">SPD: {fighter.speed}</span>
                            <span className="text-green-400">TEC: {fighter.technique}</span>
                            <span className="text-purple-400">CHA: {fighter.charisma}</span>
                            <span className="text-yellow-400">END: {fighter.endurance}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col space-y-2 ml-4">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleApproveFighter(fighter.id)}
                          >
                            <Check className="mr-1 h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                            onClick={() => handleRejectFighter(fighter.id)}
                          >
                            <X className="mr-1 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="fighters" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Active Fighters</h2>
              <Button className="bg-red-600 hover:bg-red-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Fighter
              </Button>
            </div>

            <Card className="bg-black/50 border-red-800/30">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-red-800/30">
                      <TableHead className="text-white">Fighter</TableHead>
                      <TableHead className="text-white">League</TableHead>
                      <TableHead className="text-white">Record</TableHead>
                      <TableHead className="text-white">Rank</TableHead>
                      <TableHead className="text-white">Status</TableHead>
                      <TableHead className="text-white">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeFighters.map((fighter) => (
                      <TableRow key={fighter.id} className="border-red-800/30">
                        <TableCell className="text-white font-medium">{fighter.name}</TableCell>
                        <TableCell className="text-gray-300">{fighter.league}</TableCell>
                        <TableCell className="text-gray-300">
                          <span className="text-green-400">{fighter.wins}W</span> -
                          <span className="text-red-400">{fighter.losses}L</span>
                        </TableCell>
                        <TableCell className="text-yellow-400">#{fighter.rank}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-600">{fighter.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white bg-transparent"
                              onClick={() => handleUpdateRecord(fighter)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="championships" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Championship Belts</h2>
              <Button className="bg-yellow-600 hover:bg-yellow-700">
                <Trophy className="mr-2 h-4 w-4" />
                Create New Belt
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {championships.map((belt) => (
                <Card
                  key={belt.id}
                  className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/20 border-yellow-600/30"
                >
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <Trophy className="mr-2 h-5 w-5 text-yellow-500" />
                      {belt.name}
                    </CardTitle>
                    <CardDescription className="text-yellow-400">{belt.division} Division</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Current Champion:</span>
                        <span className="text-white font-semibold">{belt.holder}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Won Date:</span>
                        <span className="text-gray-300">{belt.wonDate}</span>
                      </div>
                      <Button size="sm" className="w-full bg-red-600 hover:bg-red-700">
                        Transfer Belt
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="leagues" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Leagues & Match Management</h2>
              <div className="flex space-x-2">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Create League
                </Button>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule Match
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-red-900/20 border-red-800/30">
                <CardHeader>
                  <CardTitle className="text-red-400">RAW Division</CardTitle>
                  <CardDescription className="text-gray-400">Monday Night RAW</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Active Fighters:</span>
                      <span className="text-white">12</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Matches This Week:</span>
                      <span className="text-white">6</span>
                    </div>
                    <Button size="sm" className="w-full mt-3 bg-red-600 hover:bg-red-700">
                      Manage League
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-blue-900/20 border-blue-800/30">
                <CardHeader>
                  <CardTitle className="text-blue-400">SmackDown Division</CardTitle>
                  <CardDescription className="text-gray-400">Friday Night SmackDown</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Active Fighters:</span>
                      <span className="text-white">10</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Matches This Week:</span>
                      <span className="text-white">5</span>
                    </div>
                    <Button size="sm" className="w-full mt-3 bg-blue-600 hover:bg-blue-700">
                      Manage League
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-yellow-900/20 border-yellow-800/30">
                <CardHeader>
                  <CardTitle className="text-yellow-400">NXT Division</CardTitle>
                  <CardDescription className="text-gray-400">Wednesday Night NXT</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Active Fighters:</span>
                      <span className="text-white">8</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Matches This Week:</span>
                      <span className="text-white">4</span>
                    </div>
                    <Button size="sm" className="w-full mt-3 bg-yellow-600 hover:bg-yellow-700">
                      Manage League
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Edit Fighter Record Dialog */}
        <Dialog open={!!editingFighter} onOpenChange={() => setEditingFighter(null)}>
          <DialogContent className="bg-black/90 border-red-800/30 text-white">
            <DialogHeader>
              <DialogTitle>Update Fighter Record</DialogTitle>
              <DialogDescription className="text-gray-400">
                Update the win/loss record for {editingFighter?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="wins" className="text-white">
                    Wins
                  </Label>
                  <Input
                    id="wins"
                    type="number"
                    value={newRecord.wins}
                    onChange={(e) => setNewRecord({ ...newRecord, wins: Number.parseInt(e.target.value) || 0 })}
                    className="bg-gray-900/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="losses" className="text-white">
                    Losses
                  </Label>
                  <Input
                    id="losses"
                    type="number"
                    value={newRecord.losses}
                    onChange={(e) => setNewRecord({ ...newRecord, losses: Number.parseInt(e.target.value) || 0 })}
                    className="bg-gray-900/50 border-gray-700 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingFighter(null)}>
                  Cancel
                </Button>
                <Button className="bg-red-600 hover:bg-red-700" onClick={saveRecord}>
                  Update Record
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
