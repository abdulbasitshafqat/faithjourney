# Faith Journey

Quran, prayer times, hadith, guides and two-minute lessons. Free, no ads, no account needed.
Next.js static export, hosted on Vercel, wrapped for Android with Capacitor.

## Run it

```bash
npm install
npm run dev
```

Sign-in and bookmarks need `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. Everything else works without them.

| Command | What it does |
|---|---|
| `npm test` | Tests streaks, zakat, Hijri dates, prayer alerts and content |
| `npm run check:refs` | Checks that every cited verse and hadith exists, and updates the links |
| `npm run build` | Checks references, then builds the site into `out/` |
| `npm run android:bundle` | Builds the signed Play Store bundle (raise `versionCode` first) |

## Where content lives

- `src/lib/data/guides.ts`: guides, plus mistakes, questions and sources for the older ones
- `src/lib/data/paths.ts`: lessons and quizzes
- `src/lib/data/daily-verses.ts`: verse of the day (then run `node scripts/build-daily-verses.mjs`)
- `src/lib/beta.ts`: tester group link, contact email, app version

Cite sources as `Bukhari 528`, `Muslim 482`, `Abu Dawud 1425` or `Quran 2:183`. Sahih Muslim uses the standard (Abd al-Baqi) numbering.

Progress (streak, lessons, journal, prayer tracker) is stored on the device in `localStorage` under `fj_journey_v1`.
