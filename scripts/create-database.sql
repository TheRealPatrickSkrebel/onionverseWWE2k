-- Create database schema for Onionverse Fighting Championship

-- Note: Using Supabase auth system, so no custom users table needed
-- Users are managed by auth.users table with UUID primary keys

-- Organizations/Leagues table
CREATE TABLE IF NOT EXISTS organizations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    division VARCHAR(50) NOT NULL, -- RAW, SmackDown, NXT
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fighters table
CREATE TABLE IF NOT EXISTS fighters (
    id SERIAL PRIMARY KEY,
    user_id UUID, -- References auth.users(id) - Supabase auth user ID
    name VARCHAR(100) NOT NULL,
    nickname VARCHAR(100),
    height VARCHAR(20),
    weight VARCHAR(20),
    weight_class VARCHAR(50),
    hometown VARCHAR(100),
    finisher VARCHAR(100),
    biography TEXT, -- This stores the slogans separated by ' | '
    fighting_style VARCHAR(50),
    entrance VARCHAR(200),
    
    -- Stats (0-100)
    strength INTEGER DEFAULT 50 CHECK (strength >= 0 AND strength <= 100),
    speed INTEGER DEFAULT 50 CHECK (speed >= 0 AND speed <= 100),
    technique INTEGER DEFAULT 50 CHECK (technique >= 0 AND technique <= 100),
    charisma INTEGER DEFAULT 50 CHECK (charisma >= 0 AND charisma <= 100),
    endurance INTEGER DEFAULT 50 CHECK (endurance >= 0 AND endurance <= 100),
    
    -- Record
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    ranking INTEGER,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'suspended', 'rejected')),
    organization_id INTEGER REFERENCES organizations(id),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Championships/Belts table
CREATE TABLE IF NOT EXISTS championships (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    organization_id INTEGER REFERENCES organizations(id),
    current_holder_id INTEGER REFERENCES fighters(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Championship history table
CREATE TABLE IF NOT EXISTS championship_history (
    id SERIAL PRIMARY KEY,
    championship_id INTEGER REFERENCES championships(id),
    fighter_id INTEGER REFERENCES fighters(id),
    won_date DATE NOT NULL,
    lost_date DATE,
    days_held INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Matches table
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

-- Rankings table (calculated standings)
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

-- Content table (for videos, images, etc.)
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_fighters_user_id ON fighters(user_id);
CREATE INDEX IF NOT EXISTS idx_fighters_organization_id ON fighters(organization_id);
CREATE INDEX IF NOT EXISTS idx_fighters_status ON fighters(status);
CREATE INDEX IF NOT EXISTS idx_matches_fighter1_id ON matches(fighter1_id);
CREATE INDEX IF NOT EXISTS idx_matches_fighter2_id ON matches(fighter2_id);
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(match_date);
CREATE INDEX IF NOT EXISTS idx_rankings_organization_id ON rankings(organization_id);
CREATE INDEX IF NOT EXISTS idx_rankings_rank_position ON rankings(rank_position);

-- Enable Row Level Security (RLS) for all tables
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE championships ENABLE ROW LEVEL SECURITY;
ALTER TABLE championship_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE content ENABLE ROW LEVEL SECURITY;

-- RLS Policies for fighters table
CREATE POLICY "Users can view all fighters" ON fighters 
    FOR SELECT USING (true);

CREATE POLICY "Users can create their own fighters" ON fighters 
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fighters" ON fighters 
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own fighters" ON fighters 
    FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for organizations table
CREATE POLICY "Everyone can view organizations" ON organizations 
    FOR SELECT USING (true);

-- RLS Policies for other tables (basic read access)
CREATE POLICY "Everyone can view championships" ON championships 
    FOR SELECT USING (true);

CREATE POLICY "Everyone can view championship history" ON championship_history 
    FOR SELECT USING (true);

CREATE POLICY "Everyone can view matches" ON matches 
    FOR SELECT USING (true);

CREATE POLICY "Everyone can view rankings" ON rankings 
    FOR SELECT USING (true);

CREATE POLICY "Users can view content" ON content 
    FOR SELECT USING (true);

CREATE POLICY "Users can create their own content" ON content 
    FOR INSERT WITH CHECK (auth.uid() = created_by);
