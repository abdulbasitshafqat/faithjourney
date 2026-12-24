import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';

// These are public browser credentials, not a service-role secret. Keeping the
// Faith Journey project fallback here prevents native builds from silently
// disabling accounts when a local Android build does not inherit Vercel env vars.
const FAITH_JOURNEY_SUPABASE_URL = 'https://npewxaqlflgizqrxwasu.supabase.co';
const FAITH_JOURNEY_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5wZXd4YXFsZmxnaXpxcnh3YXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MzEzNzUsImV4cCI6MjA3OTIwNzM3NX0.jBQZNByUpEximix0Ja4OJb3L4C9M6JbyjxdzlfHyYmw';

const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || FAITH_JOURNEY_SUPABASE_URL;
const configuredAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || FAITH_JOURNEY_SUPABASE_ANON_KEY;

/**
 * Reading, prayer times, duas, and other core worship tools must remain usable
 * when cloud configuration is unavailable. A syntactically valid `.invalid`
 * endpoint keeps the shared client from throwing during module evaluation;
 * optional account/sync calls then fail normally without crashing app startup.
 */
export const isSupabaseConfigured = Boolean(configuredUrl && configuredAnonKey);

const supabaseUrl = configuredUrl || 'https://offline.invalid';
const supabaseAnonKey = configuredAnonKey || 'offline-anon-key';

const isNativeRuntime = typeof window !== 'undefined' && Capacitor.isNativePlatform();

const isAuthCallbackPage = typeof window !== 'undefined' && window.location.pathname.startsWith('/auth/callback');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        // The callback page exchanges the sign-in code itself. The code works
        // once, so if the client used it first the page would report an error.
        detectSessionInUrl: !isNativeRuntime && !isAuthCallbackPage,
        storageKey: 'faithjourney-auth',
    },
});
