// supabaseClient.js
import { createClient } from '@supabase/supabase-js';

// TODO: replace with your Supabase project URL and anon key
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Example usage:
// await supabase.from('profiles').upsert({ id: userId, coins, xp, level });
