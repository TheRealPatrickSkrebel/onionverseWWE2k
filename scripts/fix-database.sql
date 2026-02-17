-- Fix database schema for Onionverse Fighting Championship
-- This script fixes RLS policy issues and ensures proper setup

-- Drop any existing users table (we use Supabase auth instead)
DROP TABLE IF EXISTS users CASCADE;

-- Create missing tables FIRST before trying to modify policies
CREATE TABLE IF NOT EXISTS organizations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    division VARCHAR(50) NOT NULL, -- RAW, SmackDown, NXT
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS championships (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    organization_id INTEGER REFERENCES organizations(id),
    current_holder_id INTEGER REFERENCES fighters(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS championship_history (
    id SERIAL PRIMARY KEY,
    championship_id INTEGER REFERENCES championships(id),
    fighter_id INTEGER REFERENCES fighters(id),
    won_date DATE NOT NULL,
    lost_date DATE,
    days_held INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS matches (
    id SERIAL PRIMARY KEY,
    fighter1_id INTEGER REFERENCES fighters(id),
    fighter2_id INTEGER REFERENCES fighters(id),
    winner_id INTEGER REFERENCES fighters(id),
    match_type VARCHAR(50) NOT NULL, -- Singles, Tag Team, Championship, etc.
    match_date TIMESTAMP,
    organization_id INTEGER REFERENCES organizations(id),
    championship_id INTEGER REFERENCES championships(id), -- NULL if not a title match
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rankings (
    id SERIAL PRIMARY KEY,
    fighter_id INTEGER REFERENCES fighters(id),
    organization_id INTEGER REFERENCES organizations(id),
    rank_position INTEGER NOT NULL,
    points INTEGER DEFAULT 0,
    win_rate DECIMAL(5,2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(fighter_id, organization_id)
);

CREATE TABLE IF NOT EXISTS content (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) NOT NULL, -- video, image, article
    url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    fighter_id INTEGER REFERENCES fighters(id),
    organization_id INTEGER REFERENCES organizations(id),
    created_by UUID, -- References auth.users(id)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- DISABLE RLS COMPLETELY on all tables to avoid any policy conflicts
-- But first, explicitly drop the problematic policy we know exists
DROP POLICY IF EXISTS "fighters_own_create" ON fighters;
DROP POLICY IF EXISTS "fighters_own_update" ON fighters;
DROP POLICY IF EXISTS "fighters_own_delete" ON fighters;
DROP POLICY IF EXISTS "fighters_view_all" ON fighters;

-- Disable RLS only on tables that exist
DO $$
BEGIN
    -- Disable RLS on fighters table (we know this exists)
    ALTER TABLE fighters DISABLE ROW LEVEL SECURITY;
    
    -- Disable RLS on other tables only if they exist
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'organizations') THEN
        ALTER TABLE organizations DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'championships') THEN
        ALTER TABLE championships DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'championship_history') THEN
        ALTER TABLE championship_history DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'matches') THEN
        ALTER TABLE matches DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'rankings') THEN
        ALTER TABLE rankings DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'content') THEN
        ALTER TABLE content DISABLE ROW LEVEL SECURITY;
    END IF;
END
$$;

-- Ensure fighters table has correct schema
ALTER TABLE fighters ALTER COLUMN user_id TYPE UUID USING user_id::text::uuid;
ALTER TABLE fighters ALTER COLUMN user_id DROP NOT NULL; -- Make it optional for now

-- Add missing columns if they don't exist
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS weight_class VARCHAR(50);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS ranking INTEGER;
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS organization_id INTEGER REFERENCES organizations(id);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS height VARCHAR(20);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS weight VARCHAR(20);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS hometown VARCHAR(100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS finisher VARCHAR(100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS fighting_style VARCHAR(50);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS entrance VARCHAR(200);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS strength INTEGER DEFAULT 50 CHECK (strength >= 0 AND strength <= 100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS speed INTEGER DEFAULT 50 CHECK (speed >= 0 AND speed <= 100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS technique INTEGER DEFAULT 50 CHECK (technique >= 0 AND technique <= 100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS charisma INTEGER DEFAULT 50 CHECK (charisma >= 0 AND charisma <= 100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS endurance INTEGER DEFAULT 50 CHECK (endurance >= 0 AND endurance <= 100);
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS wins INTEGER DEFAULT 0;
ALTER TABLE fighters ADD COLUMN IF NOT EXISTS losses INTEGER DEFAULT 0;

-- Update the status constraint to include 'rejected'
ALTER TABLE fighters DROP CONSTRAINT IF EXISTS fighters_status_check;
ALTER TABLE fighters ADD CONSTRAINT fighters_status_check 
  CHECK (status IN ('pending', 'active', 'inactive', 'suspended', 'rejected'));

-- Create simple, non-recursive RLS policies
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read all fighters (for public viewing)
CREATE POLICY "Allow authenticated users to view fighters" ON fighters
  FOR SELECT TO authenticated USING (true);

-- Allow users to insert fighters with their own user_id
CREATE POLICY "Allow users to create their own fighters" ON fighters
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Allow users to update only their own fighters
CREATE POLICY "Allow users to update their own fighters" ON fighters
  FOR UPDATE TO authenticated 
  USING (auth.uid() = user_id);

-- Allow users to delete only their own fighters  
CREATE POLICY "Allow users to delete their own fighters" ON fighters
  FOR DELETE TO authenticated 
  USING (auth.uid() = user_id);

-- Allow service role (for admin functions) to do everything
CREATE POLICY "Allow service role full access to fighters" ON fighters
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Simple policies for other tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view organizations" ON organizations
  FOR SELECT USING (true);

ALTER TABLE championships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view championships" ON championships
  FOR SELECT USING (true);

ALTER TABLE championship_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view championship history" ON championship_history
  FOR SELECT USING (true);

ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view matches" ON matches
  FOR SELECT USING (true);

ALTER TABLE rankings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view rankings" ON rankings
  FOR SELECT USING (true);

ALTER TABLE content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow everyone to view content" ON content
  FOR SELECT USING (true);

CREATE POLICY "Allow users to create their own content" ON content
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = created_by);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_fighters_user_id ON fighters(user_id);
CREATE INDEX IF NOT EXISTS idx_fighters_organization_id ON fighters(organization_id);
CREATE INDEX IF NOT EXISTS idx_fighters_status ON fighters(status);
CREATE INDEX IF NOT EXISTS idx_matches_fighter1_id ON matches(fighter1_id);
CREATE INDEX IF NOT EXISTS idx_matches_fighter2_id ON matches(fighter2_id);
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date);
CREATE INDEX IF NOT EXISTS idx_rankings_organization_id ON rankings(organization_id);
CREATE INDEX IF NOT EXISTS idx_rankings_rank_position ON rankings(rank_position);

-- Enable real-time for fighters table
ALTER PUBLICATION supabase_realtime ADD TABLE fighters;

-- Create some sample data if tables are empty
INSERT INTO organizations (name, description, division) VALUES 
  ('WWE', 'World Wrestling Entertainment', 'RAW'),
  ('AEW', 'All Elite Wrestling', 'Dynamite'),
  ('NXT', 'WWE Development Brand', 'NXT')
ON CONFLICT DO NOTHING;

-- Verify the changes
SELECT 'Database tables created/updated successfully!' as status;
SELECT 'Fighters table schema:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'fighters' 
ORDER BY ordinal_position;

SELECT 'RLS policies on fighters:' as info;
SELECT schemaname, tablename, policyname, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'fighters'; 