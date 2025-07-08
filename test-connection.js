// Test Supabase connection
const { createClient } = require('@supabase/supabase-js')

async function testConnection() {
  console.log('🔍 Testing Supabase connection...')
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  console.log('🌐 URL:', supabaseUrl)
  console.log('🔑 Key:', supabaseKey ? `${supabaseKey.substring(0, 20)}...` : 'NOT SET')
  
  if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not set correctly')
    return
  }
  
  if (!supabaseKey || supabaseKey.includes('your-anon-key-here')) {
    console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is not set correctly')
    return
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  try {
    // Test basic connection
    const { data, error } = await supabase.from('fighters').select('count').limit(1)
    
    if (error) {
      console.error('❌ Connection failed:', error.message)
      if (error.message.includes('relation "fighters" does not exist')) {
        console.log('📋 The fighters table does not exist. You need to create it first.')
        console.log('💡 Go to your Supabase dashboard → SQL Editor and run the SQL from scripts/create-database.sql')
      }
    } else {
      console.log('✅ Connection successful!')
      console.log('🎉 Ready to create fighters!')
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testConnection() 