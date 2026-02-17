# Database Setup Instructions

Follow these steps to set up your new Supabase database for Onionverse Fighting Championship.

## Step 1: Run the Database Schema

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the contents of `scripts/create-database-simple.sql`
5. Click **Run** (or press Ctrl+Enter)
6. You should see "Success. No rows returned" - this means the tables were created successfully

## Step 2: Create Admin Account

### Option A: Via Supabase Dashboard (Recommended)

1. Go to **Authentication** > **Users** in your Supabase dashboard
2. Click **Add User** or **Invite User**
3. Enter:
   - **Email**: Your admin email (e.g., `admin@onionverse.com`)
   - **Password**: Choose a strong password
   - **Auto Confirm User**: ✅ Check this box
4. Click **Create User**

### Option B: Via Website Registration

1. Go to your website at `/auth/register`
2. Register with your admin email
3. The account will be created and you can login

## Step 3: Update Admin Check (Optional)

If you want to restrict admin access to a specific email, update `lib/supabase.ts`:

```typescript
async isAdmin(): Promise<boolean> {
  try {
    const user = await this.getCurrentUser()
    if (!user) return false
    
    // Update this email to match your admin email
    return user.email === 'your-admin-email@example.com' || user.user_metadata?.role === 'admin'
  } catch (error) {
    console.error('Error in isAdmin:', error)
    return false
  }
}
```

## Step 4: Update RLS Policies (If Needed)

If you want to restrict fighter management to only your admin account:

1. Go to **Authentication** > **Users** in Supabase
2. Find your admin user and copy their UUID
3. Go to **SQL Editor** and run:

```sql
-- Drop existing policy
DROP POLICY IF EXISTS "Admin can manage fighters" ON fighters;

-- Create new policy with your admin UUID
CREATE POLICY "Admin can manage fighters" ON fighters 
    FOR ALL USING (auth.uid() = 'YOUR-ADMIN-UUID-HERE');
```

Replace `YOUR-ADMIN-UUID-HERE` with your actual admin user UUID.

## Step 5: Test the Setup

1. Login at `/auth/login` with your admin credentials
2. You should be redirected to `/admin/dashboard`
3. You should see the sample fighters that were created
4. Try editing a fighter's stats to make sure everything works

## Database Schema Overview

### Fighters Table

The fighters table includes:
- **Basic Info**: name, nickname, image_url
- **Core Stats**: wins, losses, total_fights (auto-calculated), win_percentage (auto-calculated)
- **Event Stats**: main_event_appearances, main_event_percentage (auto-calculated)
- **Championship Stats**: onion_championship_reigns, onion_championship_days
- **Special Event Wins**: 
  - mito_briefcases (Money In The Onion)
  - king_of_the_onion_wins
  - onion_rumble_wins
  - elimination_chamber_wins
  - onion_gauntlet_wins

### Auto-Calculated Fields

The database automatically calculates:
- `total_fights` = wins + losses
- `win_percentage` = (wins / total_fights) * 100
- `main_event_percentage` = (main_event_appearances / total_fights) * 100

These are updated automatically whenever you update wins, losses, or main_event_appearances.

## Troubleshooting

### "Fighters table does not exist"
- Make sure you ran the SQL script from `create-database-simple.sql`
- Check that you're connected to the correct Supabase project

### "Access denied" or RLS errors
- Make sure you're logged in
- Check that the RLS policies are set up correctly
- Try updating the RLS policy to allow your admin user (see Step 4)

### Can't login
- Make sure you created the admin account
- Check that "Auto Confirm User" was checked when creating the account
- Try resetting your password in Supabase dashboard

## Next Steps

1. Add your fighters via the admin dashboard
2. Update their stats as matches happen
3. The public-facing pages will automatically show the updated data
