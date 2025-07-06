"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { User, Trophy, Plus, Calendar, TrendingUp, LogOut } from "lucide-react"
import Link from "next/link"

export default function UserDashboard() {
  const [user] = useState({
    username: "FighterPro2025",
    email: "user@example.com",
    joinDate: "2024-12-01",
  })

  const [fighters] = useState([
    {
      id: 1,
      name: "Thunder Strike",
      status: "Active",
      wins: 12,
      losses: 3,
      league: "RAW Division",
      rank: 5,
      image: "/placeholder.svg?height=80&width=80",
    },
    {
      id: 2,
      name: "Steel Crusher",
      status: "Pending Approval",
      wins: 0,
      losses: 0,
      league: "Unassigned",
      rank: null,
      image: "/placeholder.svg?height=80&width=80",
    },
  ])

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
              <Badge variant="outline" className="border-blue-500 text-blue-400">
                User Dashboard
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-white">Welcome, {user.username}</span>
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
          <h1 className="text-3xl font-bold text-white mb-2">Fighter Dashboard</h1>
          <p className="text-gray-400">Manage your fighters and track your progress</p>
        </div>

        <Tabs defaultValue="fighters" className="space-y-6">
          <TabsList className="bg-black/50 border border-red-800/30">
            <TabsTrigger value="fighters" className="data-[state=active]:bg-red-600">
              My Fighters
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fighters.map((fighter) => (
                <Card key={fighter.id} className="bg-black/50 border-red-800/30">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <img
                        src={fighter.image || "/placeholder.svg"}
                        alt={fighter.name}
                        className="w-16 h-16 rounded-full border-2 border-red-500"
                      />
                      <div className="flex-1">
                        <CardTitle className="text-white">{fighter.name}</CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant={fighter.status === "Active" ? "default" : "secondary"}
                            className={fighter.status === "Active" ? "bg-green-600" : "bg-yellow-600"}
                          >
                            {fighter.status}
                          </Badge>
                          {fighter.rank && (
                            <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                              Rank #{fighter.rank}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">League:</span>
                        <span className="text-white">{fighter.league}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Record:</span>
                        <span className="text-white">
                          <span className="text-green-400">{fighter.wins}W</span> -
                          <span className="text-red-400">{fighter.losses}L</span>
                        </span>
                      </div>
                      {fighter.wins + fighter.losses > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Win Rate:</span>
                            <span className="text-white">
                              {Math.round((fighter.wins / (fighter.wins + fighter.losses)) * 100)}%
                            </span>
                          </div>
                          <Progress value={(fighter.wins / (fighter.wins + fighter.losses)) * 100} className="h-2" />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
                  <div className="text-3xl font-bold text-white">12</div>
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
                  <div className="text-3xl font-bold text-white">80%</div>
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
                  <div className="text-3xl font-bold text-white">1</div>
                  <p className="text-sm text-gray-400">Currently competing</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Profile Settings</h2>

            <Card className="bg-black/50 border-red-800/30">
              <CardHeader>
                <CardTitle className="text-white">Account Information</CardTitle>
                <CardDescription className="text-gray-400">Your account details and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-400">Username</label>
                    <p className="text-white">{user.username}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Email</label>
                    <p className="text-white">{user.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Member Since</label>
                    <p className="text-white">{user.joinDate}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Role</label>
                    <Badge className="bg-blue-600">User</Badge>
                  </div>
                </div>
                <div className="pt-4">
                  <Button className="bg-red-600 hover:bg-red-700">Edit Profile</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
