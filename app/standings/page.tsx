import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Trophy, TrendingUp, TrendingDown, Minus, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function StandingsPage() {
  const rawStandings = [
    { rank: 1, name: "Thunder Strike", wins: 15, losses: 2, winRate: 88.2, trend: "up", points: 1520 },
    { rank: 2, name: "Iron Fist", wins: 13, losses: 3, winRate: 81.3, trend: "up", points: 1485 },
    { rank: 3, name: "Steel Crusher", wins: 12, losses: 4, winRate: 75.0, trend: "same", points: 1420 },
    { rank: 4, name: "Lightning Bolt", wins: 11, losses: 5, winRate: 68.8, trend: "down", points: 1380 },
    { rank: 5, name: "Shadow Walker", wins: 10, losses: 6, winRate: 62.5, trend: "up", points: 1340 },
    { rank: 6, name: "Fire Storm", wins: 9, losses: 7, winRate: 56.3, trend: "down", points: 1290 },
    { rank: 7, name: "Rock Solid", wins: 8, losses: 8, winRate: 50.0, trend: "same", points: 1250 },
    { rank: 8, name: "Quick Strike", wins: 7, losses: 9, winRate: 43.8, trend: "down", points: 1200 },
  ]

  const smackdownStandings = [
    { rank: 1, name: "Apex Predator", wins: 14, losses: 1, winRate: 93.3, trend: "up", points: 1580 },
    { rank: 2, name: "Venom Strike", wins: 12, losses: 3, winRate: 80.0, trend: "up", points: 1460 },
    { rank: 3, name: "Titan Force", wins: 11, losses: 4, winRate: 73.3, trend: "same", points: 1400 },
    { rank: 4, name: "Storm Breaker", wins: 10, losses: 5, winRate: 66.7, trend: "up", points: 1360 },
    { rank: 5, name: "Night Fury", wins: 9, losses: 6, winRate: 60.0, trend: "down", points: 1320 },
    { rank: 6, name: "Bone Crusher", wins: 8, losses: 7, winRate: 53.3, trend: "same", points: 1280 },
    { rank: 7, name: "Wild Card", wins: 6, losses: 9, winRate: 40.0, trend: "down", points: 1180 },
    { rank: 8, name: "Last Stand", wins: 5, losses: 10, winRate: 33.3, trend: "down", points: 1120 },
  ]

  const nxtStandings = [
    { rank: 1, name: "Rising Star", wins: 10, losses: 1, winRate: 90.9, trend: "up", points: 1350 },
    { rank: 2, name: "Future Shock", wins: 9, losses: 2, winRate: 81.8, trend: "up", points: 1320 },
    { rank: 3, name: "Next Level", wins: 8, losses: 3, winRate: 72.7, trend: "same", points: 1280 },
    { rank: 4, name: "Breakout", wins: 7, losses: 4, winRate: 63.6, trend: "up", points: 1240 },
    { rank: 5, name: "Rookie Rage", wins: 6, losses: 5, winRate: 54.5, trend: "down", points: 1200 },
    { rank: 6, name: "New Blood", wins: 5, losses: 6, winRate: 45.5, trend: "same", points: 1160 },
  ]

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-400" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-400" />
      default:
        return <Minus className="h-4 w-4 text-gray-400" />
    }
  }

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-yellow-600"
    if (rank <= 3) return "bg-gray-400"
    if (rank <= 5) return "bg-orange-600"
    return "bg-gray-600"
  }

  const StandingsTable = ({ standings, division }: { standings: any[]; division: string }) => (
    <div className="space-y-4">
      {standings.map((fighter, index) => (
        <Card key={index} className="bg-black/50 border-red-800/30 hover:border-red-600/50 transition-colors">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <Badge className={`${getRankBadgeColor(fighter.rank)} text-white font-bold px-3 py-1`}>
                    #{fighter.rank}
                  </Badge>
                  {fighter.rank === 1 && <Trophy className="h-5 w-5 text-yellow-500" />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{fighter.name}</h3>
                  <p className="text-gray-400">{division} Division</p>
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
                  <div className="text-white font-semibold">{fighter.winRate}%</div>
                  <Progress value={fighter.winRate} className="w-16 h-2 mt-1" />
                </div>

                <div className="text-center">
                  <div className="text-sm text-gray-400">Points</div>
                  <div className="text-white font-semibold">{fighter.points}</div>
                </div>

                <div className="text-center">
                  <div className="text-sm text-gray-400">Trend</div>
                  <div className="flex justify-center mt-1">{getTrendIcon(fighter.trend)}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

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
          <p className="text-gray-400">Current rankings across all divisions</p>
        </div>

        {/* Division Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-red-900/20 border-red-800/30">
            <CardHeader>
              <CardTitle className="text-red-400">RAW Division</CardTitle>
              <CardDescription className="text-gray-400">Monday Night RAW</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Active Fighters:</span>
                  <span className="text-white">{rawStandings.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Champion:</span>
                  <span className="text-yellow-400">{rawStandings[0].name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg Win Rate:</span>
                  <span className="text-white">
                    {Math.round(rawStandings.reduce((acc, f) => acc + f.winRate, 0) / rawStandings.length)}%
                  </span>
                </div>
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
                  <span className="text-white">{smackdownStandings.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Champion:</span>
                  <span className="text-yellow-400">{smackdownStandings[0].name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg Win Rate:</span>
                  <span className="text-white">
                    {Math.round(smackdownStandings.reduce((acc, f) => acc + f.winRate, 0) / smackdownStandings.length)}%
                  </span>
                </div>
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
                  <span className="text-white">{nxtStandings.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Champion:</span>
                  <span className="text-yellow-400">{nxtStandings[0].name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Avg Win Rate:</span>
                  <span className="text-white">
                    {Math.round(nxtStandings.reduce((acc, f) => acc + f.winRate, 0) / nxtStandings.length)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="raw" className="space-y-6">
          <TabsList className="bg-black/50 border border-red-800/30">
            <TabsTrigger value="raw" className="data-[state=active]:bg-red-600">
              RAW Division
            </TabsTrigger>
            <TabsTrigger value="smackdown" className="data-[state=active]:bg-blue-600">
              SmackDown Division
            </TabsTrigger>
            <TabsTrigger value="nxt" className="data-[state=active]:bg-yellow-600">
              NXT Division
            </TabsTrigger>
          </TabsList>

          <TabsContent value="raw">
            <StandingsTable standings={rawStandings} division="RAW" />
          </TabsContent>

          <TabsContent value="smackdown">
            <StandingsTable standings={smackdownStandings} division="SmackDown" />
          </TabsContent>

          <TabsContent value="nxt">
            <StandingsTable standings={nxtStandings} division="NXT" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
