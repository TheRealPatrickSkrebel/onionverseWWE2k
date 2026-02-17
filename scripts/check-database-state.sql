-- Check current database state to understand the issue

-- 1. Check if fighters table exists and its schema
SELECT 'Fighters table schema:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'fighters' 
ORDER BY ordinal_position;

-- 2. Check all current policies on fighters table
SELECT 'Current policies on fighters table:' as info;
SELECT schemaname, tablename, policyname, roles, cmd 
FROM pg_policies 
WHERE tablename = 'fighters';

-- 3. Check RLS status
SELECT 'RLS status:' as info;
SELECT schemaname, tablename, rowsecurity
FROM pg_tables 
WHERE tablename = 'fighters';

-- 4. Check if there are any fighters records and their user_id values
SELECT 'Current fighters data:' as info;
SELECT id, name, user_id, pg_typeof(user_id) as user_id_type
FROM fighters 
LIMIT 5;

-- 5. Check what type user_id column currently is
SELECT 'user_id column details:' as info;
SELECT column_name, data_type, character_maximum_length, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'fighters' AND column_name = 'user_id'; 