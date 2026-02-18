-- Simplified database schema for Onionverse Fighting Championship
-- This version is for a single admin user managing fighter stats

-- Fighters table with all required stats
CREATE TABLE IF NOT EXISTS fighters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    nickname VARCHAR(100),
    image_url VARCHAR(500), -- For headshot images
    
    -- Status
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'retired', 'injured', 'suspended')),
    
    -- Core Record Stats
    wins INTEGER DEFAULT 0 CHECK (wins >= 0),
    losses INTEGER DEFAULT 0 CHECK (losses >= 0),
    total_fights INTEGER DEFAULT 0 CHECK (total_fights >= 0),
    win_percentage DECIMAL(5,2) DEFAULT 0.00 CHECK (win_percentage >= 0 AND win_percentage <= 100),
    
    -- Event Stats
    main_event_appearances INTEGER DEFAULT 0 CHECK (main_event_appearances >= 0),
    main_event_percentage DECIMAL(5,2) DEFAULT 0.00 CHECK (main_event_percentage >= 0 AND main_event_percentage <= 100),
    
    -- Onion Championship Stats
    onion_championship_reigns INTEGER DEFAULT 0 CHECK (onion_championship_reigns >= 0),
    onion_championship_days INTEGER DEFAULT 0 CHECK (onion_championship_days >= 0),
    onion_championship_defenses INTEGER DEFAULT 0 CHECK (onion_championship_defenses >= 0),
    
    -- King of the Onion Stats
    king_of_the_onion_wins INTEGER DEFAULT 0 CHECK (king_of_the_onion_wins >= 0),
    king_of_the_onion_defenses INTEGER DEFAULT 0 CHECK (king_of_the_onion_defenses >= 0),
    
    -- Double Championship Stats
    double_championship_wins INTEGER DEFAULT 0 CHECK (double_championship_wins >= 0),
    double_championship_defenses INTEGER DEFAULT 0 CHECK (double_championship_defenses >= 0),
    double_championship_days INTEGER DEFAULT 0 CHECK (double_championship_days >= 0),
    
    -- Special Event Wins
    mito_briefcases INTEGER DEFAULT 0 CHECK (mito_briefcases >= 0), -- Money In The Onion
    onion_rumble_wins INTEGER DEFAULT 0 CHECK (onion_rumble_wins >= 0),
    elimination_chamber_wins INTEGER DEFAULT 0 CHECK (elimination_chamber_wins >= 0),
    onion_mania_headlines INTEGER DEFAULT 0 CHECK (onion_mania_headlines >= 0),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create function to automatically update calculated fields
CREATE OR REPLACE FUNCTION update_fighter_calculations()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate total_fights
    NEW.total_fights := NEW.wins + NEW.losses;
    
    -- Calculate win_percentage
    IF NEW.total_fights > 0 THEN
        NEW.win_percentage := ROUND((NEW.wins::DECIMAL / NEW.total_fights::DECIMAL) * 100, 2);
    ELSE
        NEW.win_percentage := 0.00;
    END IF;
    
    -- Calculate main_event_percentage
    IF NEW.total_fights > 0 THEN
        NEW.main_event_percentage := ROUND((NEW.main_event_appearances::DECIMAL / NEW.total_fights::DECIMAL) * 100, 2);
    ELSE
        NEW.main_event_percentage := 0.00;
    END IF;
    
    -- Update updated_at timestamp
    NEW.updated_at := CURRENT_TIMESTAMP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-calculate fields
CREATE TRIGGER fighter_calculations_trigger
    BEFORE INSERT OR UPDATE ON fighters
    FOR EACH ROW
    EXECUTE FUNCTION update_fighter_calculations();

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_fighters_name ON fighters(name);

-- Enable Row Level Security (RLS)
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Everyone can view fighters (public data)
CREATE POLICY "Everyone can view fighters" ON fighters 
    FOR SELECT USING (true);

-- Only authenticated admin can insert/update/delete
-- Note: You'll need to set up admin authentication in Supabase
-- For now, we'll allow authenticated users to manage fighters
-- You can restrict this further based on your admin setup
CREATE POLICY "Admin can manage fighters" ON fighters 
    FOR ALL USING (
        auth.uid() IS NOT NULL
        -- Add additional check here if you have a specific admin user ID
        -- AND auth.uid() = 'your-admin-uuid-here'
    );

-- Insert some sample fighters to get started
INSERT INTO fighters (name, nickname, wins, losses, main_event_appearances, onion_championship_reigns, onion_championship_days) VALUES
('Thunder Strike', 'The Lightning', 15, 2, 8, 2, 45),
('Iron Fist', 'The Unbreakable', 13, 3, 6, 1, 30),
('Steel Crusher', 'The Destroyer', 12, 4, 5, 0, 0),
('Lightning Bolt', 'The Flash', 11, 5, 4, 0, 0),
('Shadow Walker', 'The Night Stalker', 10, 6, 3, 0, 0)
ON CONFLICT (name) DO NOTHING;
