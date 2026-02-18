-- Migration to add new stats fields based on requirements
-- Run this after the initial create-database-simple.sql

-- Add status field
ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' 
CHECK (status IN ('active', 'retired', 'injured', 'suspended'));

-- Add new championship defense fields
ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS onion_championship_defenses INTEGER DEFAULT 0 CHECK (onion_championship_defenses >= 0);

ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS king_of_the_onion_defenses INTEGER DEFAULT 0 CHECK (king_of_the_onion_defenses >= 0);

-- Add double championship fields
ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS double_championship_wins INTEGER DEFAULT 0 CHECK (double_championship_wins >= 0);

ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS double_championship_defenses INTEGER DEFAULT 0 CHECK (double_championship_defenses >= 0);

ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS double_championship_days INTEGER DEFAULT 0 CHECK (double_championship_days >= 0);

-- Add onion mania headlines
ALTER TABLE fighters 
ADD COLUMN IF NOT EXISTS onion_mania_headlines INTEGER DEFAULT 0 CHECK (onion_mania_headlines >= 0);

-- Remove onion_gauntlet_wins if it exists (not in requirements)
-- ALTER TABLE fighters DROP COLUMN IF EXISTS onion_gauntlet_wins;
