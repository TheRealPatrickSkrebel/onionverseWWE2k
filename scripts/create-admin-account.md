# Creating Admin Account in Supabase

Since you're using Supabase for authentication, you'll need to create the admin account through Supabase's auth system. Here are the steps:

## Option 1: Create Admin via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** > **Users**
3. Click **Add User** or **Invite User**
4. Enter:
   - Email: `admin@onionverse.com` (or your preferred admin email)
   - Password: (choose a strong password)
   - Auto Confirm: ✅ (check this so you can login immediately)
5. Click **Create User**

## Option 2: Create Admin via SQL (if you have direct database access)

If you need to set admin metadata, you can run this SQL after creating the user:

```sql
-- Update the user's metadata to mark as admin
-- Replace 'your-admin-email@example.com' with your actual admin email
UPDATE auth.users 
SET raw_user_meta_data = jsonb_build_object('role', 'admin')
WHERE email = 'your-admin-email@example.com';
```

## Option 3: Sign Up via the Website

1. Go to `/auth/register` on your website
2. Register with your admin email
3. Then update the user metadata in Supabase dashboard to mark as admin

## After Creating Admin Account

Update your admin check in `lib/supabase.ts` to match your admin email:

```typescript
async isAdmin(): Promise<boolean> {
  try {
    const user = await this.getCurrentUser()
    if (!user) return false
    
    // Update this email to match your admin email
    return user.email === 'admin@onionverse.com' || user.user_metadata?.role === 'admin'
  } catch (error) {
    console.error('Error in isAdmin:', error)
    return false
  }
}
```

## Testing Admin Login

1. Go to `/auth/login`
2. Login with your admin credentials
3. You should be redirected to `/admin/dashboard`
