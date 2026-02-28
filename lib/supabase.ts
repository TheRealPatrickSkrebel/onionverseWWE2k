import { createClient } from '@supabase/supabase-js'

// Create Supabase client on demand so we always read env at runtime (avoids stale client bundle)
let supabaseClient: ReturnType<typeof createClient> | null = null

function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient
  }

  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim()
  const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()

  // Normalize URL: remove trailing slash (can cause "Failed to fetch" with some requests)
  const supabaseUrl = rawUrl.replace(/\/+$/, '')
  const supabaseAnonKey = rawKey

  if (!supabaseUrl || supabaseUrl === 'your-project-url-here') {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured. Please set it in your environment variables.')
  }

  if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key-here') {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured. Please set it in your environment variables.')
  }

  try {
    const parsed = new URL(supabaseUrl)
    if (!parsed.protocol.startsWith('http')) {
      throw new Error('URL must use http or https')
    }
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not a valid URL.')
  }

  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: true },
    ...(typeof fetch !== 'undefined' && {
      global: { fetch },
    }),
  })
  return supabaseClient
}

// Export a getter that creates the client on demand
export const supabase = new Proxy({} as ReturnType<typeof createClient>, {
  get(_target, prop) {
    const client = getSupabaseClient()
    const value = (client as any)[prop]
    return typeof value === 'function' ? value.bind(client) : value
  }
})

// TypeScript interfaces for database tables
export interface Fighter {
  id: number
  name: string
  nickname?: string
  image_url?: string
  
  // Status
  status?: 'active' | 'retired' | 'injured' | 'suspended'
  
  // Core Record Stats
  wins: number
  losses: number
  total_fights: number
  win_percentage: number
  
  // Event Stats
  main_event_appearances: number
  main_event_percentage: number
  
  // Onion Championship Stats
  onion_championship_reigns: number
  onion_championship_days: number
  onion_championship_defenses: number
  
  // King of the Onion Stats
  king_of_the_onion_wins: number
  king_of_the_onion_defenses: number
  
  // Double Championship Stats
  double_championship_wins: number
  double_championship_defenses: number
  double_championship_days: number
  
  // Special Event Wins
  mito_briefcases: number // Money In The Onion
  onion_rumble_wins: number
  elimination_chamber_wins: number
  onion_mania_headlines: number
  night_of_champion_wins?: number // Night of the Champion wins (+15 pts each)
  
  // Current title holder (only one per title app-wide)
  is_current_onion_champion?: boolean
  is_current_king_champion?: boolean
  
  // Awards / notes (e.g. "Season 1 MVP")
  awards?: string | null
  
  // Season number for filtering (e.g. 1, 2)
  season?: number | null
  
  // Metadata
  created_at: string
  updated_at: string
}

export interface NewsItem {
  id: number
  title: string
  body: string | null
  type: string
  created_at: string
  updated_at: string
}

/** Per-season stats for a fighter (one row per fighter per season). */
export interface FighterSeasonStats {
  id: number
  fighter_id: number
  season: number
  wins: number
  losses: number
  main_event_appearances: number
  onion_championship_reigns: number
  onion_championship_days: number
  onion_championship_defenses: number
  king_of_the_onion_wins: number
  king_of_the_onion_defenses: number
  double_championship_wins: number
  double_championship_defenses: number
  double_championship_days: number
  mito_briefcases: number
  onion_rumble_wins: number
  elimination_chamber_wins: number
  night_of_champion_wins: number
  onion_mania_headlines: number
  created_at: string
  updated_at: string
}

/** Onion points system: compute standings points from any stats object. */
export function computeOnionPoints(stats: {
  wins?: number
  losses?: number
  main_event_appearances?: number
  onion_championship_reigns?: number
  onion_championship_days?: number
  onion_championship_defenses?: number
  king_of_the_onion_wins?: number
  king_of_the_onion_defenses?: number
  double_championship_wins?: number
  double_championship_defenses?: number
  double_championship_days?: number
  mito_briefcases?: number
  onion_rumble_wins?: number
  elimination_chamber_wins?: number
  night_of_champion_wins?: number
  onion_mania_headlines?: number
}): number {
  const w = stats.wins ?? 0
  const l = stats.losses ?? 0
  const me = stats.main_event_appearances ?? 0
  const ocReigns = stats.onion_championship_reigns ?? 0
  const ocDays = stats.onion_championship_days ?? 0
  const ocDef = stats.onion_championship_defenses ?? 0
  const kotWins = stats.king_of_the_onion_wins ?? 0
  const kotDef = stats.king_of_the_onion_defenses ?? 0
  const dcWins = stats.double_championship_wins ?? 0
  const dcDef = stats.double_championship_defenses ?? 0
  const dcDays = stats.double_championship_days ?? 0
  const mito = stats.mito_briefcases ?? 0
  const rumble = stats.onion_rumble_wins ?? 0
  const chamber = stats.elimination_chamber_wins ?? 0
  const nightChamp = stats.night_of_champion_wins ?? 0
  const mania = stats.onion_mania_headlines ?? 0
  return (
    w * 2 -
    l * 1 +
    me * 1 +
    ocReigns * 25 +
    ocDef * 10 +
    ocDays * 0.1 +
    kotWins * 20 +
    kotDef * 10 +
    dcWins * 35 +
    dcDef * 15 +
    dcDays * 0.2 +
    mito * 15 +
    rumble * 15 +
    chamber * 15 +
    nightChamp * 15 +
    mania * 30
  )
}

export interface Organization {
  id: number
  name: string
  description?: string
  division: string
  created_at: string
}

export interface Championship {
  id: number
  name: string
  description?: string
  organization_id?: number
  current_holder_id?: number
  created_at: string
}

export interface Match {
  id: number
  fighter1_id: number
  fighter2_id: number
  winner_id?: number
  match_type: string
  match_date?: string
  organization_id?: number
  championship_id?: number
  status: 'scheduled' | 'completed' | 'cancelled'
  created_at: string
}

export interface Ranking {
  id: number
  fighter_id: number
  organization_id: number
  rank_position: number
  points: number
  win_rate: number
  last_updated: string
}

// Helper functions for database operations
export const fighterOperations = {
  // Get all fighters (for admin and public viewing)
  async getAllFighters(): Promise<Fighter[]> {
    try {
      console.log('Getting all fighters')
      
      const { data, error } = await supabase
        .from('fighters')
        .select('*')
        .order('wins', { ascending: false })
      
      if (error) {
        console.error('Supabase error:', error)
        
        if (error.message.includes('relation') && error.message.includes('does not exist')) {
          throw new Error('Fighters table does not exist. Please run the database setup script.')
        }
        
        throw new Error(`Failed to fetch fighters: ${error.message}`)
      }
      
      console.log('Fighters query result:', data)
      return data || []
    } catch (error) {
      console.error('Error in getAllFighters:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while fetching fighters')
    }
  },

  // Get fighter by ID
  async getFighterById(id: number): Promise<Fighter | null> {
    try {
      const { data, error } = await supabase
        .from('fighters')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) {
        console.error('Supabase error:', error)
        throw new Error(`Failed to fetch fighter: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error in getFighterById:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while fetching fighter')
    }
  },

  // Get fighter by name (for profile pages)
  async getFighterByName(name: string): Promise<Fighter | null> {
    try {
      // Try exact match first
      const { data, error } = await supabase
        .from('fighters')
        .select('*')
        .eq('name', name)
        .single()
      
      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return null
        }
        console.error('Supabase error:', error)
        throw new Error(`Failed to fetch fighter: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error in getFighterByName:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while fetching fighter')
    }
  },

  // Create a new fighter (admin only)
  async createFighter(fighter: Partial<Fighter>): Promise<Fighter> {
    try {
      console.log('Creating fighter:', fighter)
      
      // Ensure user is authenticated
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User must be logged in to create a fighter')
      }
      
      // Filter to only include valid fields from the schema
      const validFields: Partial<Fighter> = {
        name: fighter.name,
        nickname: fighter.nickname || null,
        image_url: fighter.image_url || null,
        status: fighter.status || 'active',
        wins: fighter.wins ?? 0,
        losses: fighter.losses ?? 0,
        main_event_appearances: fighter.main_event_appearances ?? 0,
        onion_championship_reigns: fighter.onion_championship_reigns ?? 0,
        onion_championship_days: fighter.onion_championship_days ?? 0,
        onion_championship_defenses: fighter.onion_championship_defenses ?? 0,
        king_of_the_onion_wins: fighter.king_of_the_onion_wins ?? 0,
        king_of_the_onion_defenses: fighter.king_of_the_onion_defenses ?? 0,
        double_championship_wins: fighter.double_championship_wins ?? 0,
        double_championship_defenses: fighter.double_championship_defenses ?? 0,
        double_championship_days: fighter.double_championship_days ?? 0,
        mito_briefcases: fighter.mito_briefcases ?? 0,
        onion_rumble_wins: fighter.onion_rumble_wins ?? 0,
        elimination_chamber_wins: fighter.elimination_chamber_wins ?? 0,
        onion_mania_headlines: fighter.onion_mania_headlines ?? 0,
        awards: fighter.awards ?? null,
        season: fighter.season ?? null,
      }
      
      const { data, error } = await supabase
        .from('fighters')
        .insert([validFields])
        .select()
        .single()
      
      if (error) {
        console.error('Supabase error:', error)
        
        if (error.message.includes('row-level security')) {
          throw new Error('Access denied. Please ensure you are logged in as admin.')
        }
        
        throw new Error(`Failed to create fighter: ${error.message}`)
      }
      
      console.log('Fighter created successfully:', data)
      return data
    } catch (error) {
      console.error('Error in createFighter:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while creating fighter')
    }
  },

  // Update fighter stats (admin only)
  async updateFighter(id: number, updates: Partial<Fighter>): Promise<Fighter> {
    try {
      console.log('Updating fighter:', id, updates)
      
      // Filter to only include valid fields from the schema
      const validFields: Partial<Fighter> = {}
      if (updates.name !== undefined) validFields.name = updates.name
      if (updates.nickname !== undefined) validFields.nickname = updates.nickname || null
      if (updates.image_url !== undefined) validFields.image_url = updates.image_url || null
      if (updates.status !== undefined) validFields.status = updates.status
      if (updates.wins !== undefined) validFields.wins = updates.wins
      if (updates.losses !== undefined) validFields.losses = updates.losses
      if (updates.main_event_appearances !== undefined) validFields.main_event_appearances = updates.main_event_appearances
      if (updates.onion_championship_reigns !== undefined) validFields.onion_championship_reigns = updates.onion_championship_reigns
      if (updates.onion_championship_days !== undefined) validFields.onion_championship_days = updates.onion_championship_days
      if (updates.onion_championship_defenses !== undefined) validFields.onion_championship_defenses = updates.onion_championship_defenses
      if (updates.king_of_the_onion_wins !== undefined) validFields.king_of_the_onion_wins = updates.king_of_the_onion_wins
      if (updates.king_of_the_onion_defenses !== undefined) validFields.king_of_the_onion_defenses = updates.king_of_the_onion_defenses
      if (updates.double_championship_wins !== undefined) validFields.double_championship_wins = updates.double_championship_wins
      if (updates.double_championship_defenses !== undefined) validFields.double_championship_defenses = updates.double_championship_defenses
      if (updates.double_championship_days !== undefined) validFields.double_championship_days = updates.double_championship_days
      if (updates.mito_briefcases !== undefined) validFields.mito_briefcases = updates.mito_briefcases
      if (updates.onion_rumble_wins !== undefined) validFields.onion_rumble_wins = updates.onion_rumble_wins
      if (updates.elimination_chamber_wins !== undefined) validFields.elimination_chamber_wins = updates.elimination_chamber_wins
      if (updates.onion_mania_headlines !== undefined) validFields.onion_mania_headlines = updates.onion_mania_headlines
      if (updates.is_current_onion_champion !== undefined) validFields.is_current_onion_champion = updates.is_current_onion_champion
      if (updates.is_current_king_champion !== undefined) validFields.is_current_king_champion = updates.is_current_king_champion
      if (updates.awards !== undefined) validFields.awards = updates.awards
      if (updates.season !== undefined) validFields.season = updates.season
      
      const { data, error } = await supabase
        .from('fighters')
        .update(validFields)
        .eq('id', id)
        .select()
        .single()
      
      if (error) {
        console.error('Supabase error:', error)
        throw new Error(`Failed to update fighter: ${error.message}`)
      }
      
      console.log('Fighter updated successfully:', data)
      return data
    } catch (error) {
      console.error('Error in updateFighter:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while updating fighter')
    }
  },

  // Delete fighter (admin only)
  async deleteFighter(id: number): Promise<void> {
    try {
      console.log('Deleting fighter:', id)
      
      const { error } = await supabase
        .from('fighters')
        .delete()
        .eq('id', id)
      
      if (error) {
        console.error('Supabase error:', error)
        throw new Error(`Failed to delete fighter: ${error.message}`)
      }
      
      console.log('Fighter deleted successfully')
    } catch (error) {
      console.error('Error in deleteFighter:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while deleting fighter')
    }
  },

  /** Set the current Onion Champion or King of the Onion. Unsets the previous holder. */
  async setCurrentChampion(fighterId: number, title: 'onion' | 'king'): Promise<Fighter> {
    const col = title === 'onion' ? 'is_current_onion_champion' : 'is_current_king_champion'
    const { error: clearError } = await supabase
      .from('fighters')
      .update({ [col]: false })
      .neq('id', 0) // clear all
    if (clearError) {
      console.error('Supabase error clearing champion:', clearError)
      throw new Error(`Failed to clear current champion: ${clearError.message}`)
    }
    const { data, error } = await supabase
      .from('fighters')
      .update({ [col]: true })
      .eq('id', fighterId)
      .select()
      .single()
    if (error) throw new Error(`Failed to set champion: ${error.message}`)
    return data as Fighter
  },

  /** Unassign a title from this fighter (they stop being current champion). */
  async unsetChampion(fighterId: number, title: 'onion' | 'king'): Promise<Fighter> {
    const col = title === 'onion' ? 'is_current_onion_champion' : 'is_current_king_champion'
    const { data, error } = await supabase
      .from('fighters')
      .update({ [col]: false })
      .eq('id', fighterId)
      .select()
      .single()
    if (error) throw new Error(`Failed to unset champion: ${error.message}`)
    return data as Fighter
  },

  /** Get current Onion Champion and King of the Onion (each null if none). */
  async getCurrentChampions(): Promise<{ onionChampion: Fighter | null; kingChampion: Fighter | null }> {
    const { data: fighters } = await supabase
      .from('fighters')
      .select('*')
      .or('is_current_onion_champion.eq.true,is_current_king_champion.eq.true')
    const list = (fighters ?? []) as Fighter[]
    const onionChampion = list.find(f => f.is_current_onion_champion === true) ?? null
    const kingChampion = list.find(f => f.is_current_king_champion === true) ?? null
    return { onionChampion, kingChampion }
  },

  /** Clear all current champion assignments (Onion and King). Use to start fresh. */
  async clearAllChampions(): Promise<void> {
    const { error } = await supabase
      .from('fighters')
      .update({ is_current_onion_champion: false, is_current_king_champion: false })
      .gte('id', 0)
    if (error) throw new Error(`Failed to clear champions: ${error.message}`)
  },
}

/** Standings row: fighter + computed Onion points + rank. When viewing a season, includes that season's stats. */
export interface StandingsRow {
  fighter: Fighter
  points: number
  rank: number
  /** When viewing by season, the stats used for points (and for wins/losses display). */
  seasonStats?: FighterSeasonStats | null
}

// Standings (Onion points system) and season stats
export const standingsOperations = {
  /** List season numbers that have stats (e.g. [1, 2, 3]). Returns at least [1] if table exists but empty. */
  async getSeasons(): Promise<number[]> {
    const { data, error } = await supabase
      .from('fighter_season_stats')
      .select('season')
    if (error) return [1]
    const seasons = [...new Set((data ?? []).map((r: { season: number }) => r.season))].sort((a, b) => a - b)
    return seasons.length > 0 ? seasons : [1]
  },

  /** Get standings: Total (season = null) uses fighters table; Season N uses fighter_season_stats. Sorted by points desc. */
  async getStandings(options: { season?: number | null; activeOnly?: boolean } = {}): Promise<StandingsRow[]> {
    const { season = null, activeOnly = false } = options
    if (season != null) {
      const { data: seasonRows, error: seasonError } = await supabase
        .from('fighter_season_stats')
        .select('*')
        .eq('season', season)
      if (seasonError) return []
      const statsList = (seasonRows ?? []) as FighterSeasonStats[]
      const fighterIds = [...new Set(statsList.map((s) => s.fighter_id))]
      if (fighterIds.length === 0) return []
      const { data: fighters, error: fightError } = await supabase
        .from('fighters')
        .select('*')
        .in('id', fighterIds)
      if (fightError) return []
      const fighterMap = new Map(((fighters ?? []) as Fighter[]).map((f) => [f.id, f]))
      const rows: StandingsRow[] = statsList.map((s) => {
        const fighter = fighterMap.get(s.fighter_id)
        if (!fighter) return null
        if (activeOnly && fighter.status && fighter.status !== 'active') return null
        const points = computeOnionPoints(s)
        return { fighter, points, rank: 0, seasonStats: s }
      }).filter((r): r is StandingsRow => r != null)
      rows.sort((a, b) => b.points - a.points)
      rows.forEach((r, i) => { r.rank = i + 1 })
      return rows
    }
    const { data: fighters, error } = await supabase.from('fighters').select('*').order('wins', { ascending: false })
    if (error) return []
    let list = (fighters ?? []) as Fighter[]
    if (activeOnly) list = list.filter((f) => f.status === 'active' || f.status == null)
    const rows: StandingsRow[] = list.map((f) => ({
      fighter: f,
      points: computeOnionPoints(f),
      rank: 0,
    }))
    rows.sort((a, b) => b.points - a.points)
    rows.forEach((r, i) => { r.rank = i + 1 })
    return rows
  },
}

// Season stats CRUD (for admin to edit per-season stats)
export const seasonStatsOperations = {
  async getBySeason(season: number): Promise<FighterSeasonStats[]> {
    const { data, error } = await supabase
      .from('fighter_season_stats')
      .select('*')
      .eq('season', season)
    if (error) throw new Error(`Failed to fetch season stats: ${error.message}`)
    return (data ?? []) as FighterSeasonStats[]
  },
  async getForFighter(fighterId: number, season: number): Promise<FighterSeasonStats | null> {
    const { data, error } = await supabase
      .from('fighter_season_stats')
      .select('*')
      .eq('fighter_id', fighterId)
      .eq('season', season)
      .maybeSingle()
    if (error) throw new Error(`Failed to fetch season stats: ${error.message}`)
    return data as FighterSeasonStats | null
  },
  async upsert(stats: Partial<FighterSeasonStats> & { fighter_id: number; season: number }): Promise<FighterSeasonStats> {
    const row = {
      fighter_id: stats.fighter_id,
      season: stats.season,
      wins: stats.wins ?? 0,
      losses: stats.losses ?? 0,
      main_event_appearances: stats.main_event_appearances ?? 0,
      onion_championship_reigns: stats.onion_championship_reigns ?? 0,
      onion_championship_days: stats.onion_championship_days ?? 0,
      onion_championship_defenses: stats.onion_championship_defenses ?? 0,
      king_of_the_onion_wins: stats.king_of_the_onion_wins ?? 0,
      king_of_the_onion_defenses: stats.king_of_the_onion_defenses ?? 0,
      double_championship_wins: stats.double_championship_wins ?? 0,
      double_championship_defenses: stats.double_championship_defenses ?? 0,
      double_championship_days: stats.double_championship_days ?? 0,
      mito_briefcases: stats.mito_briefcases ?? 0,
      onion_rumble_wins: stats.onion_rumble_wins ?? 0,
      elimination_chamber_wins: stats.elimination_chamber_wins ?? 0,
      night_of_champion_wins: stats.night_of_champion_wins ?? 0,
      onion_mania_headlines: stats.onion_mania_headlines ?? 0,
    }
    const { data, error } = await supabase
      .from('fighter_season_stats')
      .upsert(row, { onConflict: 'fighter_id,season' })
      .select()
      .single()
    if (error) throw new Error(`Failed to upsert season stats: ${error.message}`)
    return data as FighterSeasonStats
  },
}

// News feed operations
export const newsOperations = {
  async getAllNews(): Promise<NewsItem[]> {
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw new Error(`Failed to fetch news: ${error.message}`)
    return (data ?? []) as NewsItem[]
  },
  async createNews(item: { title: string; body?: string; type?: string }): Promise<NewsItem> {
    const { data, error } = await supabase
      .from('news')
      .insert([{ title: item.title, body: item.body ?? null, type: item.type ?? 'milestone' }])
      .select()
      .single()
    if (error) throw new Error(`Failed to create news: ${error.message}`)
    return data as NewsItem
  },
  async updateNews(id: number, updates: Partial<NewsItem>): Promise<NewsItem> {
    const { data, error } = await supabase
      .from('news')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error(`Failed to update news: ${error.message}`)
    return data as NewsItem
  },
  async deleteNews(id: number): Promise<void> {
    const { error } = await supabase.from('news').delete().eq('id', id)
    if (error) throw new Error(`Failed to delete news: ${error.message}`)
  },
}

// Authentication helpers
export const authHelpers = {
  // Get current user
  async getCurrentUser() {
    try {
      console.log('Getting current user')
      
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error) {
        console.error('Supabase auth error:', error)
        throw new Error(`Failed to get user: ${error.message}`)
      }
      
      console.log('Current user result:', user)
      return user
    } catch (error) {
      console.error('Error in getCurrentUser:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while getting current user')
    }
  },

  // Sign up user
  async signUp(email: string, password: string, metadata?: any) {
    try {
      console.log('Signing up user:', email)
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })
      
      if (error) {
        console.error('Supabase auth error:', error)
        throw new Error(`Failed to sign up: ${error.message}`)
      }
      
      console.log('User signed up successfully:', data)
      return data
    } catch (error) {
      console.error('Error in signUp:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while signing up')
    }
  },

  // Sign in user
  async signIn(email: string, password: string) {
    try {
      console.log('Signing in user:', email)
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) {
        console.error('Supabase auth error:', error)
        throw new Error(`Failed to sign in: ${error.message}`)
      }
      
      console.log('User signed in successfully:', data)
      return data
    } catch (error) {
      console.error('Error in signIn:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while signing in')
    }
  },

  // Sign out
  async signOut() {
    try {
      console.log('Signing out user')
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Supabase auth error:', error)
        throw new Error(`Failed to sign out: ${error.message}`)
      }
      
      console.log('User signed out successfully')
    } catch (error) {
      console.error('Error in signOut:', error)
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Unknown error occurred while signing out')
    }
  },

  // Check if user is admin (you can customize this logic)
  async isAdmin(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser()
      if (!user) return false
      
      // Check if user email is admin email or has admin role in metadata
      return user.email === 'admin@ofc.com' || user.user_metadata?.role === 'admin'
    } catch (error) {
      console.error('Error in isAdmin:', error)
      return false
    }
  }
}

// Real-time subscriptions
export const subscriptions = {
  // Subscribe to fighter changes
  subscribeFighters(callback: (payload: any) => void) {
    return supabase
      .channel('fighters')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'fighters' },
        callback
      )
      .subscribe()
  },

  // Subscribe to user's fighters
  subscribeUserFighters(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel('user_fighters')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'fighters',
          filter: `user_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  }
}
