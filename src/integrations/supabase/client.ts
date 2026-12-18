import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Values from .env (or the host's environment variables) win; otherwise use the
// production Supabase project. The publishable key is public by design.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://rgmwmymaoyiioqwvyfug.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_lFoJ-QsHckLM-vFQoNOREg_3JlrXgzf';

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  }
});
