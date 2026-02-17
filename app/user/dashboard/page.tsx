"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { User, Trophy, Plus, Calendar, TrendingUp, LogOut, Loader2 } from "lucide-react"
import Link from "next/link"
import { supabase, Fighter, fighterOperations, authHelpers } from "@/lib/supabase"
import { debugSupabase, checkEnvironment } from "@/lib/debug"

// Force dynamic rendering to prevent build-time errors
export const dynamic = 'force-dynamic'

export default function UserDashboard() {
  const [user, setUser] = useState<any>(null)
  const [fighters, setFighters] = useState<Fighter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Ensure component is mounted before showing client-side content
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    async function fetchUserData() {
      try {
        console.log('Starting to fetch user data...')
        
        // Run debug check first
        await debugSupabase()
        
        // Quick environment check
        const envCheck = checkEnvironment()
        if (!envCheck.valid) {
          setError(envCheck.error)
          setLoading(false)
          return
        }
        
        // Get current user
        const currentUser = await authHelpers.getCurrentUser()
        console.log('Current user:', currentUser)
        
        if (!currentUser) {
          setError("Please log in to view your dashboard")
          setLoading(false)
          return
        }

        setUser(currentUser)

        console.log('Fetching all fighters')
        // Fetch all fighters (since there's only one admin managing all fighters)
        const fightersData = await fighterOperations.getAllFighters()
        console.log('Fighters data:', fightersData)
        setFighters(fightersData)
      } catch (error) {
        console.error('Error details:', error)
        console.error('Error message:', error instanceof Error ? error.message : String(error))
        console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
        
        let errorMessage = "Failed to load fighters"
        
        if (error instanceof Error) {
          if (error.message.includes('Invalid API key') || error.message.includes('supabaseUrl')) {
            errorMessage = "Supabase configuration error. Please check your environment variables."
          } else if (error.message.includes('relation') || error.message.includes('does not exist')) {
            errorMessage = "Database table not found. Please run the database setup script."
          } else if (error.message.includes('column') && error.message.includes('user_id')) {
            errorMessage = "Database schema needs to be updated. Please update the fighters table schema."
          } else {
            errorMessage = `Database error: ${error.message}`
          }
        }
        
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [mounted])

  const handleLogout = async () => {
    try {
      await authHelpers.signOut()
      window.location.href = '/auth/login'
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-600'
      case 'pending':
        return 'bg-yellow-600'
      case 'rejected':
        return 'bg-red-600'
      case 'suspended':
        return 'bg-gray-600'
      default:
        return 'bg-gray-600'
    }
  }

  const getStatusText = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'Active'
      case 'pending':
        return 'Pending Approval'
      case 'rejected':
        return 'Rejected'
      case 'suspended':
        return 'Suspended'
      default:
        return 'Unknown'
    }
  }

  // Calculate stats from fighters
  const totalWins = fighters.reduce((sum, fighter) => sum + (fighter.wins || 0), 0)
  const totalLosses = fighters.reduce((sum, fighter) => sum + (fighter.losses || 0), 0)
  const totalMatches = totalWins + totalLosses
  const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0
  const activeFighters = fighters.length // All fighters are active in the new schema

  const upcomingMatches = [
    {
      id: 1,
      opponent: "Lightning Bolt",
      date: "2024-12-20",
      time: "8:00 PM",
      league: "RAW Division",
      type: "Singles Match",
    },
    {
      id: 2,
      opponent: "Iron Fist",
      date: "2024-12-25",
      time: "7:30 PM",
      league: "RAW Division",
      type: "Championship Match",
    },
  ]

  // Show loading state until component is mounted and data is loaded
  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-500 mx-auto mb-4" />
          <p className="text-white">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Link href="/auth/login">
            <Button className="bg-red-600 hover:bg-red-700">
              Go to Login
            </Button>
          </Link>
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
              <Badge variant="outline" className="border-blue-500 text-blue-400">
                User Dashboard
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">Welcome, {user?.email}</span>
              <Button
                variant="outline"
                size="sm"
                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                onClick={handleLogout}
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
          <h1 className="text-3xl font-bold text-white mb-2">Fighter Dashboard</h1>
          <p className="text-gray-400">Manage your fighters and track your progress</p>
        </div>

        <Tabs defaultValue="fighters" className="space-y-6">
          <TabsList className="bg-black/50 border border-red-800/30">
            <TabsTrigger value="fighters" className="data-[state=active]:bg-red-600">
              My Fighters ({fighters.length})
            </TabsTrigger>
            <TabsTrigger value="matches" className="data-[state=active]:bg-red-600">
              Upcoming Matches
            </TabsTrigger>
            <TabsTrigger value="stats" className="data-[state=active]:bg-red-600">
              Statistics
            </TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-red-600">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="fighters" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Your Fighters</h2>
              <Link href="/user/create-fighter">
                <Button className="bg-red-600 hover:bg-red-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Fighter
                </Button>
              </Link>
            </div>

            {fighters.length === 0 ? (
              <Card className="bg-black/50 border-red-800/30">
                <CardContent className="p-8 text-center">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Fighters Yet</h3>
                  <p className="text-gray-400 mb-4">Create your first fighter to get started!</p>
                  <Link href="/user/create-fighter">
                    <Button className="bg-red-600 hover:bg-red-700">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Fighter
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fighters.map((fighter) => (
                  <Card key={fighter.id} className="bg-black/50 border-red-800/30">
                    <CardHeader>
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-blue-500 rounded-full flex items-center justify-center border-2 border-red-500">
                          <span className="text-white font-bold text-lg">
                            {fighter.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-white">{fighter.name}</CardTitle>
                          {fighter.nickname && (
                            <p className="text-gray-400 text-sm">"{fighter.nickname}"</p>
                          )}
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="border-green-500 text-green-400">
                              Active
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Record:</span>
                          <span className="text-white">
                            <span className="text-green-400">{fighter.wins || 0}W</span> -
                            <span className="text-red-400">{fighter.losses || 0}L</span>
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Total Fights:</span>
                          <span className="text-white">{fighter.total_fights || 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Win Rate:</span>
                          <span className="text-white">{fighter.win_percentage?.toFixed(1) || 0}%</span>
                        </div>
                        {fighter.main_event_appearances > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Main Events:</span>
                            <span className="text-white">{fighter.main_event_appearances}</span>
                          </div>
                        )}
                        {fighter.onion_championship_reigns > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Championship Reigns:</span>
                            <span className="text-yellow-400">{fighter.onion_championship_reigns}</span>
                          </div>
                        )}
                        {fighter.total_fights > 0 && (
                          <div className="space-y-1 mt-2">
                            <Progress value={fighter.win_percentage || 0} className="h-2" />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="matches" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Upcoming Matches</h2>

            <div className="space-y-4">
              {upcomingMatches.map((match) => (
                <Card key={match.id} className="bg-black/50 border-blue-800/30">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white">vs {match.opponent}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                          <span className="flex items-center">
                            <Calendar className="mr-1 h-4 w-4" />
                            {match.date} at {match.time}
                          </span>
                          <Badge variant="outline" className="border-blue-500 text-blue-400">
                            {match.type}
                          </Badge>
                        </div>
                        <p className="text-gray-300">{match.league}</p>
                      </div>
                      <Button
                        variant="outline"
                        className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                      >
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Your Statistics</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-green-900/20 border-green-800/30">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center text-green-400">
                    <Trophy className="mr-2 h-5 w-5" />
                    Total Wins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">{totalWins}</div>
                  <p className="text-sm text-gray-400">Across all fighters</p>
                </CardContent>
              </Card>

              <Card className="bg-red-900/20 border-red-800/30">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center text-red-400">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Win Rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">{winRate}%</div>
                  <p className="text-sm text-gray-400">Overall performance</p>
                </CardContent>
              </Card>

              <Card className="bg-blue-900/20 border-blue-800/30">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center text-blue-400">
                    <User className="mr-2 h-5 w-5" />
                    Active Fighters
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">{activeFighters}</div>
                  <p className="text-sm text-gray-400">Ready to compete</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Profile Settings</h2>

            <Card className="bg-black/50 border-red-800/30">
              <CardHeader>
                <CardTitle className="text-white">Account Information</CardTitle>
                <CardDescription className="text-gray-400">
                  Your account details and settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Email</label>
                  <p className="text-white">{user?.email}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Member Since</label>
                  <p className="text-white">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Total Fighters</label>
                  <p className="text-white">{fighters.length}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
