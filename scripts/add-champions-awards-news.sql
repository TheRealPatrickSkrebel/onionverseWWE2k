-- Migration: current champions, awards, season, news feed
-- Run in Supabase SQL Editor after add-new-stats-fields.sql

-- Current title holders (only one fighter per title at a time)
ALTER TABLE fighters
  ADD COLUMN IF NOT EXISTS is_current_onion_champion BOOLEAN DEFAULT false;

ALTER TABLE fighters
  ADD COLUMN IF NOT EXISTS is_current_king_champion BOOLEAN DEFAULT false;

-- Awards / free-form notes (e.g. "Season 1 MVP", "Fighter of the Year")
ALTER TABLE fighters
  ADD COLUMN IF NOT EXISTS awards TEXT;

-- Optional: season number for filtering (e.g. 1, 2, 3)
ALTER TABLE fighters
  ADD COLUMN IF NOT EXISTS season INTEGER;

-- Ensure only one Onion Champion and one King at a time (application enforces; this is a safeguard)
-- You can add a unique partial index if you want DB-level enforcement:
-- CREATE UNIQUE INDEX idx_one_onion_champion ON fighters (id) WHERE is_current_onion_champion = true;
-- (One row can have true; Supabase/Postgres don't support multi-row uniqueness this way easily, so we enforce in app.)

-- News / milestones feed
CREATE TABLE IF NOT EXISTS news (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  body TEXT,
  type VARCHAR(50) DEFAULT 'milestone',  -- e.g. 'milestone', 'news', 'announcement'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view news" ON news FOR SELECT USING (true);
CREATE POLICY "Authenticated users can manage news" ON news FOR ALL USING (auth.uid() IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_news_created_at ON news(created_at DESC);
