-- Migration: per-season stats and Onion points system
-- Run after add-champions-awards-news.sql

-- Add Night of the Champion wins to fighters (for points: +15 each)
ALTER TABLE fighters
  ADD COLUMN IF NOT EXISTS night_of_champion_wins INTEGER DEFAULT 0 CHECK (night_of_champion_wins >= 0);

-- Per-season stats: one row per fighter per season (wins, losses, event stats for that season only)
CREATE TABLE IF NOT EXISTS fighter_season_stats (
  id SERIAL PRIMARY KEY,
  fighter_id INTEGER NOT NULL REFERENCES fighters(id) ON DELETE CASCADE,
  season INTEGER NOT NULL,
  wins INTEGER DEFAULT 0 CHECK (wins >= 0),
  losses INTEGER DEFAULT 0 CHECK (losses >= 0),
  main_event_appearances INTEGER DEFAULT 0 CHECK (main_event_appearances >= 0),
  onion_championship_reigns INTEGER DEFAULT 0 CHECK (onion_championship_reigns >= 0),
  onion_championship_days INTEGER DEFAULT 0 CHECK (onion_championship_days >= 0),
  onion_championship_defenses INTEGER DEFAULT 0 CHECK (onion_championship_defenses >= 0),
  king_of_the_onion_wins INTEGER DEFAULT 0 CHECK (king_of_the_onion_wins >= 0),
  king_of_the_onion_defenses INTEGER DEFAULT 0 CHECK (king_of_the_onion_defenses >= 0),
  double_championship_wins INTEGER DEFAULT 0 CHECK (double_championship_wins >= 0),
  double_championship_defenses INTEGER DEFAULT 0 CHECK (double_championship_defenses >= 0),
  double_championship_days INTEGER DEFAULT 0 CHECK (double_championship_days >= 0),
  mito_briefcases INTEGER DEFAULT 0 CHECK (mito_briefcases >= 0),
  onion_rumble_wins INTEGER DEFAULT 0 CHECK (onion_rumble_wins >= 0),
  elimination_chamber_wins INTEGER DEFAULT 0 CHECK (elimination_chamber_wins >= 0),
  night_of_champion_wins INTEGER DEFAULT 0 CHECK (night_of_champion_wins >= 0),
  onion_mania_headlines INTEGER DEFAULT 0 CHECK (onion_mania_headlines >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(fighter_id, season)
);

CREATE INDEX IF NOT EXISTS idx_fighter_season_stats_fighter_season ON fighter_season_stats(fighter_id, season);
CREATE INDEX IF NOT EXISTS idx_fighter_season_stats_season ON fighter_season_stats(season);

ALTER TABLE fighter_season_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view fighter_season_stats" ON fighter_season_stats FOR SELECT USING (true);
CREATE POLICY "Authenticated users can manage fighter_season_stats" ON fighter_season_stats FOR ALL USING (auth.uid() IS NOT NULL);
