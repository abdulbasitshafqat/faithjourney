-- FaithJourney: restrict private account data and privileged RPCs to the roles that need them.
-- No rows are modified or deleted by this migration.
ALTER FUNCTION public.handle_new_user() SET search_path TO '';
REVOKE ALL PRIVILEGES ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;

REVOKE ALL PRIVILEGES ON FUNCTION public.delete_own_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;

REVOKE ALL PRIVILEGES ON TABLE public.bookmarks, public.profiles, public.user_progress, public.user_streaks FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.bookmarks TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles, public.user_progress, public.user_streaks TO authenticated;

ALTER POLICY "Public profiles are viewable by everyone." ON public.profiles TO authenticated USING ((SELECT auth.uid()) = id);
ALTER POLICY "Public profiles are viewable by everyone." ON public.profiles RENAME TO "Users can view own profile.";
ALTER POLICY "Users can insert their own profile." ON public.profiles TO authenticated WITH CHECK ((SELECT auth.uid()) = id);
ALTER POLICY "Users can update own profile." ON public.profiles TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);

ALTER POLICY "Users can view their own bookmarks" ON public.bookmarks TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can insert their own bookmarks" ON public.bookmarks TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can delete their own bookmarks" ON public.bookmarks TO authenticated USING ((SELECT auth.uid()) = user_id);

ALTER POLICY "Users can view own progress." ON public.user_progress TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can insert own progress." ON public.user_progress TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can update own progress." ON public.user_progress TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);

ALTER POLICY "Users can view own streaks." ON public.user_streaks TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can insert own streaks." ON public.user_streaks TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Users can update own streaks." ON public.user_streaks TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
