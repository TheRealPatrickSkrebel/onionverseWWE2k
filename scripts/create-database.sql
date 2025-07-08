-- Create database schema for Onionverse Fighting Championship

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, -- Made optional for now
    name VARCHAR(100) NOT NULL,
    nickname VARCHAR(100),
    height VARCHAR(20),
    weight VARCHAR(20),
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
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'suspended')),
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
    created_by INTEGER REFERENCES users(id),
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
