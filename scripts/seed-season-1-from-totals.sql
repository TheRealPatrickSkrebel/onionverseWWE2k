-- Optional: Seed Season 1 from current fighter totals (run after add-season-stats-and-points.sql)
-- This copies each fighter's current stats into fighter_season_stats for season 1 so "Season 1" view has data.

INSERT INTO fighter_season_stats (
  fighter_id,
  season,
  wins,
  losses,
  main_event_appearances,
  onion_championship_reigns,
  onion_championship_days,
  onion_championship_defenses,
  king_of_the_onion_wins,
  king_of_the_onion_defenses,
  double_championship_wins,
  double_championship_defenses,
  double_championship_days,
  mito_briefcases,
  onion_rumble_wins,
  elimination_chamber_wins,
  night_of_champion_wins,
  onion_mania_headlines
)
SELECT
  id,
  1,
  wins,
  losses,
  main_event_appearances,
  onion_championship_reigns,
  onion_championship_days,
  onion_championship_defenses,
  king_of_the_onion_wins,
  king_of_the_onion_defenses,
  double_championship_wins,
  double_championship_defenses,
  double_championship_days,
  mito_briefcases,
  onion_rumble_wins,
  elimination_chamber_wins,
  COALESCE(night_of_champion_wins, 0),
  onion_mania_headlines
FROM fighters
ON CONFLICT (fighter_id, season) DO NOTHING;
