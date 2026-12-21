import { createClient } from '@supabase/supabase-js';

// Without keys (a fresh clone or a preview build) everything except sign-in still works.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://not-configured.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "not-configured";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) console.warn("Supabase keys are missing: sign-in and bookmarks are off in this build.");

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
