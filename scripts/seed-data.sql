-- Seed data for Onionverse Fighting Championship

-- Insert default organizations
INSERT INTO organizations (name, description, division) VALUES
('Monday Night RAW', 'The flagship show of WWE featuring the biggest superstars', 'RAW'),
('Friday Night SmackDown', 'The longest-running weekly episodic TV show in history', 'SmackDown'),
('Wednesday Night NXT', 'The developmental brand showcasing future stars', 'NXT');

-- Insert admin user
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@ofc.com', '$2b$10$example_hash_here', 'admin');

-- Insert sample users
INSERT INTO users (username, email, password_hash, role) VALUES
('FighterPro2025', 'user1@example.com', '$2b$10$example_hash_here', 'user'),
('IronWarrior', 'user2@example.com', '$2b$10$example_hash_here', 'user'),
('NightCrawler', 'user3@example.com', '$2b$10$example_hash_here', 'user'),
('SpeedDemon', 'user4@example.com', '$2b$10$example_hash_here', 'user'),
('PowerHouse', 'user5@example.com', '$2b$10$example_hash_here', 'user');

-- Insert sample fighters
INSERT INTO fighters (
    user_id, name, nickname, height, weight, hometown, finisher, 
    fighting_style, strength, speed, technique, charisma, endurance,
    wins, losses, status, organization_id
) VALUES
-- RAW Division Fighters
(2, 'Thunder Strike', 'The Lightning', '6''2"', '245 lbs', 'Chicago, IL', 'Thunder Slam', 'powerhouse', 85, 70, 75, 80, 85, 15, 2, 'active', 1),
(3, 'Iron Fist', 'The Steel Warrior', '6''0"', '230 lbs', 'Detroit, MI', 'Iron Crusher', 'brawler', 90, 65, 70, 75, 80, 13, 3, 'active', 1),
(4, 'Steel Crusher', 'The Demolisher', '6''4"', '260 lbs', 'Pittsburgh, PA', 'Steel Drop', 'powerhouse', 95, 60, 65, 70, 90, 12, 4, 'active', 1),
(5, 'Lightning Bolt', 'The Flash', '5''10"', '200 lbs', 'Miami, FL', 'Lightning Strike', 'high-flyer', 60, 95, 85, 85, 70, 11, 5, 'active', 1),

-- SmackDown Division Fighters  
(2, 'Shadow Walker', 'The Night Stalker', '6''1"', '220 lbs', 'Seattle, WA', 'Shadow Bomb', 'technical', 70, 80, 90, 75, 75, 10, 6, 'active', 2),
(3, 'Apex Predator', 'The Hunter', '6''3"', '250 lbs', 'Atlanta, GA', 'Predator Pounce', 'all-rounder', 85, 75, 80, 90, 85, 14, 1, 'active', 2),
(4, 'Venom Strike', 'The Poison', '5''11"', '215 lbs', 'Phoenix, AZ', 'Venom Bite', 'submission', 70, 85, 95, 80, 80, 12, 3, 'active', 2),

-- NXT Division Fighters
(5, 'Rising Star', 'The Future', '6''0"', '210 lbs', 'Orlando, FL', 'Star Crusher', 'all-rounder', 75, 80, 85, 90, 75, 10, 1, 'active', 3),
(2, 'Future Shock', 'The Next Gen', '5''9"', '195 lbs', 'Austin, TX', 'Shock Wave', 'high-flyer', 65, 90, 80, 85, 70, 9, 2, 'active', 3);

-- Insert championships
INSERT INTO championships (name, description, organization_id, current_holder_id) VALUES
('WWE Championship', 'The most prestigious title in sports entertainment', 1, 1),
('Universal Championship', 'The top championship of Friday Night SmackDown', 2, 6),
('Intercontinental Championship', 'A prestigious mid-card championship', 1, 2),
('United States Championship', 'Representing the pride of America', 2, 7),
('NXT Championship', 'The top title of the NXT brand', 3, 8),
('NXT North American Championship', 'A prestigious NXT championship', 3, 9);

-- Insert championship history
INSERT INTO championship_history (championship_id, fighter_id, won_date, days_held) VALUES
(1, 1, '2024-12-01', 15),
(2, 6, '2024-11-15', 30),
(3, 2, '2024-11-20', 25),
(4, 7, '2024-12-05', 10),
(5, 8, '2024-11-10', 35),
(6, 9, '2024-12-08', 7);

-- Insert sample matches
INSERT INTO matches (fighter1_id, fighter2_id, winner_id, match_type, match_date, organization_id, status) VALUES
(1, 2, 1, 'Singles Match', '2024-12-01 20:00:00', 1, 'completed'),
(3, 4, 3, 'Singles Match', '2024-12-02 20:00:00', 1, 'completed'),
(6, 7, 6, 'Championship Match', '2024-11-15 20:00:00', 2, 'completed'),
(8, 9, 8, 'Singles Match', '2024-11-10 20:00:00', 3, 'completed'),
(1, 4, NULL, 'Singles Match', '2024-12-20 20:00:00', 1, 'scheduled'),
(2, 3, NULL, 'Championship Match', '2024-12-25 19:30:00', 1, 'scheduled');

-- Calculate and insert initial rankings
INSERT INTO rankings (fighter_id, organization_id, rank_position, points, win_rate) VALUES
-- RAW Division Rankings
(1, 1, 1, 1520, 88.24),
(2, 1, 2, 1485, 81.25),
(3, 1, 3, 1420, 75.00),
(4, 1, 4, 1380, 68.75),

-- SmackDown Division Rankings  
(6, 2, 1, 1580, 93.33),
(7, 2, 2, 1460, 80.00),
(5, 2, 3, 1340, 62.50),

-- NXT Division Rankings
(8, 3, 1, 1350, 90.91),
(9, 3, 2, 1320, 81.82);
