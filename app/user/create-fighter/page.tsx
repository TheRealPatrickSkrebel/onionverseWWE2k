"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, User, Save } from "lucide-react"

export default function CreateFighterPage() {
  const [formData, setFormData] = useState({
    name: "",
    nickname: "",
    height: "",
    weight: "",
    hometown: "",
    finisher: "",
    biography: "",
    fightingStyle: "",
    entrance: "",
    // Stats (out of 100)
    strength: [75],
    speed: [70],
    technique: [80],
    charisma: [65],
    endurance: [70],
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Simulate fighter creation
    setTimeout(() => {
      setSuccess(true)
      setLoading(false)
    }, 2000)
  }

  const totalStats =
    formData.strength[0] + formData.speed[0] + formData.technique[0] + formData.charisma[0] + formData.endurance[0]

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center p-4">
        <Card className="bg-black/50 border-green-800/30 backdrop-blur-sm max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-green-400">Fighter Created!</CardTitle>
            <CardDescription className="text-gray-400">Your fighter has been submitted for approval</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-white">
              <strong>{formData.name}</strong> has been created and is pending admin approval.
            </p>
            <div className="space-y-2">
              <Link href="/user/dashboard">
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white">Back to Dashboard</Button>
              </Link>
              <Button
                variant="outline"
                className="w-full border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                Create Another Fighter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-6">
          <Link href="/user/dashboard" className="inline-flex items-center text-white hover:text-red-400 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>

        <Card className="bg-black/50 border-red-800/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white flex items-center">
              <User className="mr-2 h-6 w-6" />
              Create Your Fighter
            </CardTitle>
            <CardDescription className="text-gray-400">
              Design your custom WWE 2K fighter for the Onionverse Fighting Championship
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-red-800/30 pb-2">
                  Basic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white">Fighter Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="Enter fighter name"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="nickname" className="text-white">Nickname</Label>
                    <Input
                      id="nickname"
                      value={formData.nickname}
                      onChange={(e) => setFormData({...formData, nickname: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="The Rock, Stone Cold, etc."
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="height" className="text-white">Height</Label>
                    <Input
                      id="height"
                      value={formData.height}
                      onChange={(e) => setFormData({...formData, height: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="6'2\"" // Fixed unterminated string literal
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="weight" className="text-white">Weight</Label>
                    <Input
                      id="weight"
                      value={formData.weight}
                      onChange={(e) => setFormData({...formData, weight: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="250 lbs"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hometown" className="text-white">Hometown</Label>
                    <Input
                      id="hometown"
                      value={formData.hometown}
                      onChange={(e) => setFormData({...formData, hometown: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="Chicago, IL"
                    />
                  </div>
                </div>
              </div>

              {/* Fighting Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-red-800/30 pb-2">
                  Fighting Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fightingStyle" className="text-white">Fighting Style</Label>
                    <Select onValueChange={(value) => setFormData({...formData, fightingStyle: value})}>
                      <SelectTrigger className="bg-gray-900/50 border-gray-700 text-white">
                        <SelectValue placeholder="Select fighting style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="powerhouse">Powerhouse</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="high-flyer">High-Flyer</SelectItem>
                        <SelectItem value="brawler">Brawler</SelectItem>
                        <SelectItem value="submission">Submission Specialist</SelectItem>
                        <SelectItem value="all-rounder">All-Rounder</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="finisher" className="text-white">Finishing Move</Label>
                    <Input
                      id="finisher"
                      value={formData.finisher}
                      onChange={(e) => setFormData({...formData, finisher: e.target.value})}
                      className="bg-gray-900/50 border-gray-700 text-white"
                      placeholder="Rock Bottom, Stone Cold Stunner, etc."
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="entrance" className="text-white">Entrance Theme/Style</Label>
                  <Input
                    id="entrance"
                    value={formData.entrance}
                    onChange={(e) => setFormData({...formData, entrance: e.target.value})}
                    className="bg-gray-900/50 border-gray-700 text-white"
                    placeholder="Describe entrance music or style"
                  />
                </div>
              </div>

              {/* Fighter Stats */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white border-b border-red-800/30 pb-2">
                    Fighter Attributes
                  </h3>
                  <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                    Total: {totalStats}/500
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white">Strength</Label>
                        <span className="text-red-400 font-bold">{formData.strength[0]}</span>
                      </div>
                      <Slider
                        value={formData.strength}
                        onValueChange={(value) => setFormData({...formData, strength: value})}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-red-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white">Speed</Label>
                        <span className="text-blue-400 font-bold">{formData.speed[0]}</span>
                      </div>
                      <Slider
                        value={formData.speed}
                        onValueChange={(value) => setFormData({...formData, speed: value})}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white">Technique</Label>
                        <span className="text-green-400 font-bold">{formData.technique[0]}</span>
                      </div>
                      <Slider
                        value={formData.technique}
                        onValueChange={(value) => setFormData({...formData, technique: value})}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-green-500"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white">Charisma</Label>
                        <span className="text-purple-400 font-bold">{formData.charisma[0]}</span>
                      </div>
                      <Slider
                        value={formData.charisma}
                        onValueChange={(value) => setFormData({...formData, charisma: value})}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-purple-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-white">Endurance</Label>
                        <span className="text-yellow-400 font-bold">{formData.endurance[0]}</span>
                      </div>
                      <Slider
                        value={formData.endurance}
                        onValueChange={(value) => setFormData({...formData, endurance: value})}
                        max={100}
                        step={1}
                        className="[&_[role=slider]]:bg-yellow-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Biography */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white border-b border-red-800/30 pb-2">
                  Fighter Biography
                </h3>
                
                <div className="space-y-2">
                  <Label htmlFor="biography" className="text-white">Background Story</Label>
                  <Textarea
                    id="biography"
                    value={formData.biography}
                    onChange={(e) => setFormData({...formData, biography: e.target.value})}
                    className="bg-gray-900/50 border-gray-700 text-white min-h-[100px]"
                    placeholder="Tell the story of your fighter's background, motivations, and journey to the ring..."
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-red-800/30">
                <Button 
                  type="submit" 
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                  disabled={loading || !formData.name}
                >
                  {loading ? (
                    "Creating Fighter..."
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Create Fighter
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
