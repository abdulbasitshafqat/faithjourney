-- Delete a user's own bookmarks when that user explicitly deletes their account.
-- No deletion is performed by this migration.
ALTER TABLE public.bookmarks
  DROP CONSTRAINT bookmarks_user_id_fkey,
  ADD CONSTRAINT bookmarks_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
