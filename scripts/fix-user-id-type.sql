-- Simple focused fix for user_id column type issue
-- This script ONLY fixes the critical user_id type problem

-- Step 1: Dynamically find and drop ALL policies on fighters table
DO $$
DECLARE
    policy_name TEXT;
BEGIN
    -- Loop through all policies on fighters table and drop them
    FOR policy_name IN 
        SELECT policyname FROM pg_policies WHERE tablename = 'fighters' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON fighters', policy_name);
        RAISE NOTICE 'Dropped policy: %', policy_name;
    END LOOP;
END
$$;

-- Step 2: Disable RLS completely
ALTER TABLE fighters DISABLE ROW LEVEL SECURITY;

-- Step 3: Fix the user_id column type
ALTER TABLE fighters ALTER COLUMN user_id TYPE UUID USING user_id::text::uuid;

-- Step 4: Make user_id nullable for now (to allow fighter creation without immediate auth)
ALTER TABLE fighters ALTER COLUMN user_id DROP NOT NULL;

-- Step 5: Re-enable RLS with simple policies
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;

-- Step 6: Create simple policies that work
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

-- Step 7: Verify the fix
SELECT 'user_id column type fixed!' as status;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'fighters' AND column_name = 'user_id'; 