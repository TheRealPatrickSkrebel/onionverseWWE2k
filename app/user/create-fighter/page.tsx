"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, User, Save, Plus, X } from "lucide-react"
import { fighterOperations, authHelpers } from "@/lib/supabase"

export default function CreateFighterPage() {
  const [formData, setFormData] = useState({
    name: "",
    nickname: "",
    slogans: [""]
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Get current user
      const currentUser = await authHelpers.getCurrentUser()
      
      if (!currentUser) {
        alert("Please log in to create a fighter")
        setLoading(false)
        return
      }

      // Filter out empty slogans and join them
      const filteredSlogans = formData.slogans.filter(s => s.trim())
      const slogansText = filteredSlogans.join(' | ')
      
      // Create fighter using helper function
      const fighterData = {
        name: formData.name.trim(),
        nickname: formData.nickname.trim() || null,
        biography: slogansText || null,
        status: 'pending' as const,
        // Default stats
        strength: 50,
        speed: 50,
        technique: 50,
        charisma: 50,
        endurance: 50,
        wins: 0,
        losses: 0
      }

      const createdFighter = await fighterOperations.createFighter(fighterData)
      console.log('Fighter created successfully:', createdFighter)
      setSuccess(true)
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"
      alert(`Failed to create fighter: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  const addSlogan = () => {
    if (formData.slogans.length < 5) {
      setFormData({
        ...formData,
        slogans: [...formData.slogans, ""]
      })
    }
  }

  const removeSlogan = (index: number) => {
    if (formData.slogans.length > 1) {
      const newSlogans = formData.slogans.filter((_, i) => i !== index)
      setFormData({
        ...formData,
        slogans: newSlogans
      })
    }
  }

  const updateSlogan = (index: number, value: string) => {
    const newSlogans = [...formData.slogans]
    newSlogans[index] = value
    setFormData({
      ...formData,
      slogans: newSlogans
    })
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 flex items-center justify-center p-4">
        <Card className="bg-black/50 border-green-800/30 backdrop-blur-sm max-w-lg w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-green-400">Fighter Created!</CardTitle>
            <CardDescription className="text-gray-400">Your fighter has been submitted for approval</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-gray-900/50 p-4 rounded-lg">
              <h3 className="text-xl font-bold text-white">{formData.name}</h3>
              {formData.nickname && (
                <p className="text-lg text-yellow-400">"{formData.nickname}"</p>
              )}
              {formData.slogans.filter(s => s.trim()).length > 0 && (
                <div className="mt-3 space-y-1">
                  {formData.slogans.filter(s => s.trim()).map((slogan, index) => (
                    <p key={index} className="text-sm text-gray-300 italic">"{slogan}"</p>
                  ))}
                </div>
              )}
            </div>
            <p className="text-white">
              Your fighter is pending admin approval and will appear in the league soon!
            </p>
            <div className="space-y-2">
              <Link href="/user/dashboard">
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white">Back to Dashboard</Button>
              </Link>
              <Button
                variant="outline"
                className="w-full border-white text-white hover:bg-white hover:text-black bg-transparent"
                onClick={() => {
                  setSuccess(false)
                  setFormData({ name: "", nickname: "", slogans: [""] })
                }}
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
      <div className="container mx-auto max-w-2xl">
        <div className="mb-6">
          <Link href="/user/dashboard" className="inline-flex items-center text-white hover:text-red-400 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>

        <Card className="bg-black/50 border-red-800/30 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-white flex items-center justify-center">
              <User className="mr-3 h-8 w-8" />
              Create Your Fighter
            </CardTitle>
            <CardDescription className="text-gray-400 text-lg">
              Enter your fighter's details to join the Onionverse Fighting Championship
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Fighter Name */}
              <div className="space-y-3">
                <Label htmlFor="name" className="text-white text-xl font-semibold">Fighter Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-gray-900/50 border-gray-700 text-white text-lg h-14 text-center font-bold"
                  placeholder="Enter your fighter's name"
                  required
                />
                <p className="text-sm text-gray-500 text-center">This will be your fighter's ring name</p>
              </div>

              {/* Fighter Nickname */}
              <div className="space-y-3">
                <Label htmlFor="nickname" className="text-white text-xl font-semibold">Nickname</Label>
                <Input
                  id="nickname"
                  value={formData.nickname}
                  onChange={(e) => setFormData({...formData, nickname: e.target.value})}
                  className="bg-gray-900/50 border-gray-700 text-white text-lg h-14 text-center"
                  placeholder="The Rock, Stone Cold, The Undertaker, etc."
                />
                <p className="text-sm text-gray-500 text-center">Optional - gives your fighter personality</p>
              </div>

              {/* Fighter Slogans */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-white text-xl font-semibold">Fighter Slogans</Label>
                  <Badge variant="outline" className="border-yellow-500 text-yellow-400">
                    {formData.slogans.filter(s => s.trim()).length}/5 slogans
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {formData.slogans.map((slogan, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Input
                        value={slogan}
                        onChange={(e) => updateSlogan(index, e.target.value)}
                        className="bg-gray-900/50 border-gray-700 text-white"
                        placeholder={`Slogan ${index + 1} (optional)`}
                      />
                      {formData.slogans.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeSlogan(index)}
                          className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  
                  {formData.slogans.length < 5 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addSlogan}
                      className="w-full border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white bg-transparent"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Another Slogan
                    </Button>
                  )}
                </div>
                
                <p className="text-sm text-gray-500 text-center">
                  Create memorable catchphrases for your fighter (up to 5)
                </p>
              </div>

              {/* Fighter Preview */}
              <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4 text-center">Fighter Preview</h3>
                <div className="text-center space-y-2">
                  <h4 className="text-2xl font-bold text-red-400">
                    {formData.name || "Your Fighter Name"}
                  </h4>
                  {formData.nickname && (
                    <p className="text-lg text-yellow-400">"{formData.nickname}"</p>
                  )}
                  <div className="mt-4 space-y-1">
                    {formData.slogans.filter(s => s.trim()).map((slogan, index) => (
                      <p key={index} className="text-sm text-gray-300 italic">
                        "{slogan}"
                      </p>
                    ))}
                    {formData.slogans.filter(s => s.trim()).length === 0 && (
                      <p className="text-sm text-gray-500 italic">No slogans yet</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <Button 
                  type="submit" 
                  className="w-full bg-red-600 hover:bg-red-700 text-white h-14 text-lg font-semibold"
                  disabled={loading || !formData.name.trim()}
                >
                  {loading ? (
                    <>
                      <Save className="mr-2 h-5 w-5 animate-spin" />
                      Creating Fighter...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-5 w-5" />
                      Create Fighter
                    </>
                  )}
                </Button>
                <p className="text-sm text-gray-500 text-center mt-2">
                  Your fighter will be submitted for admin approval
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
