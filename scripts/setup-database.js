const { createClient } = require('@supabase/supabase-js')

async function setupDatabase() {
  // Check if environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not set or still contains placeholder')
    console.log('Please update your .env.local file with your actual Supabase URL')
    return
  }
  
  if (!supabaseKey || supabaseKey.includes('your-anon-key-here')) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is not set or still contains placeholder')
    console.log('Please update your .env.local file with your actual Supabase anon key')
    return
  }
  
  console.log('✅ Environment variables are set')
  console.log('🔗 Supabase URL:', supabaseUrl)
  
  // Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  try {
    // Test connection by trying to create the fighters table
    console.log('📋 Setting up fighters table...')
    
    const { data, error } = await supabase.rpc('create_fighters_table', {}, {
      count: 'exact'
    })
    
    if (error) {
      console.log('⚠️  RPC call failed, trying direct SQL...')
      
      // Try to create a simple test fighter entry
      const { data: testData, error: testError } = await supabase
        .from('fighters')
        .select('count')
        .limit(1)
        .single()
      
      if (testError) {
        console.error('❌ Database connection failed:', testError.message)
        console.log('🚨 Make sure your Supabase project is set up and the fighters table exists')
        return
      }
    }
    
    console.log('✅ Database connection successful!')
    console.log('🎉 Ready to create fighters!')
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message)
    console.log('🚨 Please check your Supabase credentials and make sure your project exists')
  }
}

// Run the setup
setupDatabase() 