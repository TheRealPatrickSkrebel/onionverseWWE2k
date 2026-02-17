import { supabase } from './supabase'

export const debugSupabase = async () => {
  console.log('=== SUPABASE DEBUG INFO ===')
  
  // Check environment variables
  console.log('Environment Variables:')
  console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET')
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'SET' : 'NOT SET')
  
  // Check if URLs look valid
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (url) {
    console.log('URL format check:', url.includes('supabase.co') ? 'VALID' : 'INVALID')
    console.log('URL value:', url === 'your-project-url-here' ? 'PLACEHOLDER' : 'CONFIGURED')
  }
  
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (key) {
    console.log('Key format check:', key.startsWith('eyJ') ? 'VALID JWT' : 'INVALID FORMAT')
    console.log('Key value:', key === 'your-anon-key-here' ? 'PLACEHOLDER' : 'CONFIGURED')
  }
  
  // Test connection
  try {
    console.log('Testing Supabase connection...')
    const { data, error } = await supabase.auth.getUser()
    
    if (error) {
      console.log('Connection test result: ERROR')
      console.log('Error details:', error)
    } else {
      console.log('Connection test result: SUCCESS')
      console.log('User data:', data)
    }
  } catch (error) {
    console.log('Connection test result: FAILED')
    console.log('Error:', error)
  }
  
  // Test database access
  try {
    console.log('Testing database access...')
    const { data, error } = await supabase
      .from('fighters')
      .select('count(*)')
      .limit(1)
    
    if (error) {
      console.log('Database test result: ERROR')
      console.log('Error details:', error)
      
      if (error.message.includes('relation') && error.message.includes('does not exist')) {
        console.log('DIAGNOSIS: fighters table does not exist - run database setup script')
      } else if (error.message.includes('column') && error.message.includes('user_id')) {
        console.log('DIAGNOSIS: database schema is outdated - update the schema')
      }
    } else {
      console.log('Database test result: SUCCESS')
      console.log('Query result:', data)
    }
  } catch (error) {
    console.log('Database test result: FAILED')
    console.log('Error:', error)
  }
  
  console.log('=== END DEBUG INFO ===')
}

// Quick environment check that can be called inline
export const checkEnvironment = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!url || url === 'your-project-url-here') {
    return {
      valid: false,
      error: 'NEXT_PUBLIC_SUPABASE_URL is not configured'
    }
  }
  
  if (!key || key === 'your-anon-key-here') {
    return {
      valid: false,
      error: 'NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured'
    }
  }
  
  return { valid: true }
} 