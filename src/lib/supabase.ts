import { createClient } from '@supabase/supabase-js'

// The publishable key is meant to ship in the browser bundle: row-level
// security and the database functions decide what each user can do.
// Defaults let Netlify build without extra environment variables.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://dintfcutieeptvwdfizs.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_BjfZzWdJquDVovcAmahS3w_6osXON7q'

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true },
})
