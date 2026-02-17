"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { ArrowLeft, Bug, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { debugSupabase, checkEnvironment } from "@/lib/debug"
import { supabase, authHelpers, fighterOperations } from "@/lib/supabase"

export default function DebugPage() {
  const [debugResults, setDebugResults] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const runDiagnostics = async () => {
    setLoading(true)
    setDebugResults([])
    
    // Clear console and capture logs
    console.clear()
    
    const originalLog = console.log
    const logs: string[] = []
    
    console.log = (...args) => {
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ')
      logs.push(message)
      originalLog(...args)
    }

    try {
      await debugSupabase()
      setDebugResults([...logs])
    } catch (error) {
      logs.push(`FATAL ERROR: ${error}`)
      setDebugResults([...logs])
    } finally {
      console.log = originalLog
      setLoading(false)
    }
  }

  const envCheck = checkEnvironment()

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-blue-900 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-white hover:text-red-400 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <Card className="bg-black/50 border-red-800/30 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-white flex items-center justify-center">
              <Bug className="mr-3 h-8 w-8" />
              Supabase Debug Console
            </CardTitle>
            <CardDescription className="text-gray-400 text-lg">
              Diagnose configuration and connectivity issues
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Environment Check */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Environment Check</h3>
              
              <Alert className={`border-${envCheck.valid ? 'green' : 'red'}-500/50 bg-${envCheck.valid ? 'green' : 'red'}-900/20`}>
                <div className="flex items-center">
                  {envCheck.valid ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400" />
                  )}
                  <AlertDescription className={`ml-2 text-${envCheck.valid ? 'green' : 'red'}-400`}>
                    {envCheck.valid ? 'Environment variables are configured' : envCheck.error}
                  </AlertDescription>
                </div>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-gray-900/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-white">SUPABASE_URL</span>
                      <Badge variant={process.env.NEXT_PUBLIC_SUPABASE_URL ? 'default' : 'destructive'}>
                        {process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET'}
                      </Badge>
                    </div>
                    {process.env.NEXT_PUBLIC_SUPABASE_URL && (
                      <p className="text-xs text-gray-400 mt-1 break-all">
                        {process.env.NEXT_PUBLIC_SUPABASE_URL === 'your-project-url-here' 
                          ? 'PLACEHOLDER VALUE' 
                          : process.env.NEXT_PUBLIC_SUPABASE_URL}
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-gray-900/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-white">SUPABASE_ANON_KEY</span>
                      <Badge variant={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'default' : 'destructive'}>
                        {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET'}
                      </Badge>
                    </div>
                    {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && (
                      <p className="text-xs text-gray-400 mt-1">
                        {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === 'your-anon-key-here' 
                          ? 'PLACEHOLDER VALUE' 
                          : `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 20)}...`}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Diagnostics Button */}
            <div className="text-center">
              <Button 
                onClick={runDiagnostics}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {loading ? (
                  <>
                    <AlertCircle className="mr-2 h-4 w-4 animate-spin" />
                    Running Diagnostics...
                  </>
                ) : (
                  <>
                    <Bug className="mr-2 h-4 w-4" />
                    Run Full Diagnostics
                  </>
                )}
              </Button>
            </div>

            {/* Debug Results */}
            {debugResults.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white">Diagnostic Results</h3>
                
                <Card className="bg-gray-900/50">
                  <CardContent className="p-4">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap overflow-x-auto max-h-96 overflow-y-auto">
                      {debugResults.join('\n')}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Quick Fixes */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Quick Fixes</h3>
              
              <div className="grid grid-cols-1 gap-4">
                <Alert className="border-blue-500/50 bg-blue-900/20">
                  <AlertCircle className="h-4 w-4 text-blue-400" />
                  <AlertDescription className="text-blue-400">
                    <strong>Environment Variables Not Set:</strong><br />
                    Create a <code>.env.local</code> file in your project root with:
                    <pre className="mt-2 text-xs">
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
                    </pre>
                  </AlertDescription>
                </Alert>

                <Alert className="border-yellow-500/50 bg-yellow-900/20">
                  <AlertCircle className="h-4 w-4 text-yellow-400" />
                  <AlertDescription className="text-yellow-400">
                    <strong>Database Table Missing:</strong><br />
                    Run the database setup script in your Supabase SQL editor from <code>scripts/create-database.sql</code>
                  </AlertDescription>
                </Alert>

                <Alert className="border-purple-500/50 bg-purple-900/20">
                  <AlertCircle className="h-4 w-4 text-purple-400" />
                  <AlertDescription className="text-purple-400">
                    <strong>Schema Mismatch:</strong><br />
                    Update your fighters table schema to use UUID for user_id instead of INTEGER
                  </AlertDescription>
                </Alert>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center space-x-4 pt-6">
              <Link href="/auth/login">
                <Button variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white bg-transparent">
                  Try Login
                </Button>
              </Link>
              <Link href="/user/dashboard">
                <Button variant="outline" className="border-green-500 text-green-400 hover:bg-green-500 hover:text-white bg-transparent">
                  User Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 