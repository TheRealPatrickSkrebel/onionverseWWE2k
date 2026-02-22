// Quick script to check if environment variables are set
// Run with: node scripts/check-env.js

console.log('Checking environment variables...\n')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || supabaseUrl === '' || supabaseUrl === 'your-project-url-here') {
  console.log('❌ NEXT_PUBLIC_SUPABASE_URL is NOT set')
  console.log('   Expected format: https://xxxxx.supabase.co')
} else {
  console.log('✅ NEXT_PUBLIC_SUPABASE_URL is set')
  console.log('   Value:', supabaseUrl.substring(0, 30) + '...')
}

if (!supabaseKey || supabaseKey === '' || supabaseKey === 'your-anon-key-here') {
  console.log('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is NOT set')
  console.log('   Expected format: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...')
} else {
  console.log('✅ NEXT_PUBLIC_SUPABASE_ANON_KEY is set')
  console.log('   Value:', supabaseKey.substring(0, 30) + '...')
}

console.log('\n💡 To fix: Create a .env.local file in your project root with:')
console.log('   NEXT_PUBLIC_SUPABASE_URL=your-url-here')
console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here')
