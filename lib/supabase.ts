import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Create Supabase client with fallback values to prevent build-time errors
// Actual validation will happen when the client is used
let supabaseClient: ReturnType<typeof createClient> | null = null

function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient
  }

  // Validate environment variables only when actually used (runtime)
  if (!supabaseUrl || supabaseUrl === 'your-project-url-here' || supabaseUrl === '') {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not configured. Please set it in your environment variables.')
  }

  if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key-here' || supabaseAnonKey === '') {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured. Please set it in your environment variables.')
  }

  // Validate URL format
  try {
    new URL(supabaseUrl)
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not a valid URL.')
  }

  supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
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
  
  // Metadata
  created_at: string
  updated_at: string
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
  }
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
