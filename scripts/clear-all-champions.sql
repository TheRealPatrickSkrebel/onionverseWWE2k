-- Run in Supabase SQL Editor to clear all current champion assignments.
-- After this, no one will be Onion Champion or King of the Onion. You can then assign from fighter profiles.

UPDATE fighters
SET is_current_onion_champion = false,
    is_current_king_champion = false
WHERE true;
