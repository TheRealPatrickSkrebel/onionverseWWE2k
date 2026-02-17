# 🚀 Onionverse FC Setup Guide

This guide will help you fix the RLS policy errors and get your wrestling app working.

## 🛠️ Step 1: Fix Database Issues

### Run the Database Fix Script

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `scripts/fix-database.sql` 
4. **Run the script**

This will:
- ✅ Remove problematic RLS policies causing infinite recursion
- ✅ Fix the `user_id` column type from INTEGER to UUID
- ✅ Add missing columns (`weight_class`, `ranking`)
- ✅ Create proper non-recursive RLS policies
- ✅ Remove the conflicting `users` table

## 🔧 Step 2: Configure Environment Variables

### Create `.env.local` file

Create a `.env.local` file in your project root:

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your-actual-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
```

### Get Your Credentials

1. Go to **Supabase Dashboard** → **Settings** → **API**
2. Copy **Project URL** → replace `your-actual-supabase-url`
3. Copy **Public anon key** → replace `your-actual-anon-key`

## 🧪 Step 3: Test the Setup

### Option A: Use Debug Console
1. Visit `http://localhost:3000/debug`
2. Click **"Run Full Diagnostics"**
3. Check for any remaining issues

### Option B: Test Registration Flow
1. Visit `http://localhost:3000/auth/register`
2. Create a new account
3. Sign in at `http://localhost:3000/auth/login`
4. Go to dashboard: `http://localhost:3000/user/dashboard`

## 🎯 Expected Results

After setup, you should be able to:
- ✅ Register new users without errors
- ✅ Sign in successfully
- ✅ Access user dashboard without "Failed to load fighters" error
- ✅ Create fighters that save to database
- ✅ View created fighters in dashboard
- ✅ Admin can approve/reject fighters

## 🚨 Common Issues & Solutions

### Issue: "infinite recursion detected in policy"
**Solution:** Run the `scripts/fix-database.sql` script

### Issue: "NEXT_PUBLIC_SUPABASE_URL is not configured"
**Solution:** Create `.env.local` with your actual Supabase credentials

### Issue: "relation 'fighters' does not exist"
**Solution:** Run the database setup script: `scripts/create-database.sql`

### Issue: "Database access denied"
**Solution:** Check RLS policies are properly configured (run fix script)

## 🔄 Restart Development Server

After making changes:
```bash
npm run dev
# or
yarn dev
```

## 📞 Need Help?

If you're still having issues:
1. Check the browser console for specific error messages
2. Visit `/debug` page for detailed diagnostics
3. Ensure your Supabase project is active and properly configured

## 🎮 Test Flow

1. **Register** → Create account with email/password
2. **Login** → Sign in with your credentials  
3. **Dashboard** → Should load without errors
4. **Create Fighter** → Add a fighter with name/nickname/slogans
5. **View Fighter** → See your fighter in dashboard (status: pending)
6. **Admin Approval** → Admin can approve fighters at `/admin/dashboard`

Your wrestling league app should now be fully functional! 🥊 