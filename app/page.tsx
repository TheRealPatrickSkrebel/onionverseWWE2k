import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Users, Calendar, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const recentWinners = [
    { name: "The Rock", belt: "WWE Championship", date: "2024-12-15", image: "/placeholder.svg?height=60&width=60" },
    {
      name: "Roman Reigns",
      belt: "Universal Championship",
      date: "2024-12-10",
      image: "/placeholder.svg?height=60&width=60",
    },
    {
      name: "Cody Rhodes",
      belt: "Intercontinental Championship",
      date: "2024-12-05",
      image: "/placeholder.svg?height=60&width=60",
    },
  ]

  const topFighters = [
    { rank: 1, name: "John Cena", wins: 25, losses: 3, organization: "RAW" },
    { rank: 2, name: "Seth Rollins", wins: 22, losses: 5, organization: "SmackDown" },
    { rank: 3, name: "Drew McIntyre", wins: 20, losses: 7, organization: "RAW" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900">
      {/* Header */}
      <header className="border-b border-red-800/30 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-red-500">
                <span className="text-white">ONIONVERSE</span> FIGHTING CHAMPIONSHIP
              </div>
              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                2025
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/standings" className="text-white hover:text-red-400 transition-colors">
                Standings
              </Link>
              <Link href="/fighters" className="text-white hover:text-red-400 transition-colors">
                Fighters
              </Link>
              <Link href="/belts" className="text-white hover:text-red-400 transition-colors">
                Championships
              </Link>
              <Link href="/auth/login" className="text-white hover:text-red-400 transition-colors">
                Login
              </Link>
              <Link href="/auth/register">
                <Button className="bg-red-600 hover:bg-red-700 text-white">Join League</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-6xl md:text-8xl font-black text-white mb-4 tracking-wider">ONIONVERSE</h1>
            <h2 className="text-3xl md:text-5xl font-bold text-red-500 mb-6">FIGHTING CHAMPIONSHIP</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              The ultimate WWE 2K league experience. Register your fighter, climb the rankings, and become the next
              champion in the most competitive wrestling league.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg">
                <Users className="mr-2 h-5 w-5" />
                Register Fighter
              </Button>
            </Link>
            <Link href="/standings">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-black px-8 py-4 text-lg bg-transparent"
              >
                <Trophy className="mr-2 h-5 w-5" />
                View Standings
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-black/30">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="bg-red-900/20 border-red-800/30 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-red-400">
                  <Users className="mr-2 h-5 w-5" />
                  Active Fighters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">247</div>
                <p className="text-sm text-gray-400">Registered fighters</p>
              </CardContent>
            </Card>

            <Card className="bg-blue-900/20 border-blue-800/30 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-blue-400">
                  <Calendar className="mr-2 h-5 w-5" />
                  Matches This Week
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">18</div>
                <p className="text-sm text-gray-400">Scheduled matches</p>
              </CardContent>
            </Card>

            <Card className="bg-yellow-900/20 border-yellow-800/30 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-yellow-400">
                  <Trophy className="mr-2 h-5 w-5" />
                  Championships
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12</div>
                <p className="text-sm text-gray-400">Active belts</p>
              </CardContent>
            </Card>

            <Card className="bg-green-900/20 border-green-800/30 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-green-400">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  Total Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">1,247</div>
                <p className="text-sm text-gray-400">All time</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Recent Winners */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Recent Champions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentWinners.map((winner, index) => (
              <Card key={index} className="bg-gradient-to-br from-gray-900/90 via-black/80 to-gray-900/90 border-2 border-yellow-500/50 shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 hover:scale-105 transition-all duration-300 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <img
                      src={winner.image || "/placeholder.svg"}
                      alt={winner.name}
                      className="w-16 h-16 rounded-full border-2 border-yellow-500"
                    />
                    <div>
                      <CardTitle className="text-white">{winner.name}</CardTitle>
                      <CardDescription className="text-yellow-400">{winner.belt}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Won on {winner.date}</span>
                    <Trophy className="h-5 w-5 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Top Fighters */}
      <section className="py-16 px-4 bg-black/30">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Top Fighters</h3>
          <div className="max-w-4xl mx-auto">
            {topFighters.map((fighter, index) => (
              <Card key={index} className="mb-4 bg-gray-900/50 border-gray-700/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl font-bold text-yellow-500">#{fighter.rank}</div>
                      <div>
                        <h4 className="text-xl font-bold text-white">{fighter.name}</h4>
                        <p className="text-gray-400">{fighter.organization}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-bold">{fighter.wins}W</div>
                      <div className="text-red-400">{fighter.losses}L</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-red-800/30 py-8 px-4">
        <div className="container mx-auto text-center">
          <div className="text-2xl font-bold text-red-500 mb-4">ONIONVERSE FIGHTING CHAMPIONSHIP 2025</div>
          <p className="text-gray-400">The premier WWE 2K league experience. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
