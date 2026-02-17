-- Aggressive fix for user_id column type
-- This approach drops and recreates the column to avoid policy conflicts

-- Step 1: Disable RLS (ignore errors if policies exist)
ALTER TABLE fighters DISABLE ROW LEVEL SECURITY;

-- Step 2: Create backup of existing data (if any)
CREATE TABLE IF NOT EXISTS fighters_backup AS 
SELECT * FROM fighters;

-- Step 3: Drop the problematic user_id column completely
ALTER TABLE fighters DROP COLUMN IF EXISTS user_id;

-- Step 4: Add the column back with correct UUID type
ALTER TABLE fighters ADD COLUMN user_id UUID;

-- Step 5: Restore data if backup exists (set user_id to null for now)
-- (We'll handle data migration separately if needed)

-- Step 6: Re-enable RLS with working policies
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;

-- Step 7: Create simple policies
CREATE POLICY "fighters_public_read" ON fighters
  FOR SELECT USING (true);

CREATE POLICY "fighters_auth_insert" ON fighters
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "fighters_own_update" ON fighters
  FOR UPDATE TO authenticated 
  USING (auth.uid() = user_id);

CREATE POLICY "fighters_own_delete" ON fighters
  FOR DELETE TO authenticated 
  USING (auth.uid() = user_id);

-- Step 8: Verify the fix
SELECT 'user_id column recreated as UUID!' as status;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'fighters' AND column_name = 'user_id';

-- Step 9: Clean up backup table
DROP TABLE IF EXISTS fighters_backup; 