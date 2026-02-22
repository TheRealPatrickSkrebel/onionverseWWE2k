# Local Development Setup

If your local site isn't showing stats but the live site works, you're likely missing environment variables.

## Quick Fix

1. **Create a `.env.local` file** in the root of your project (same folder as `package.json`)

2. **Add your Supabase credentials:**
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Get your Supabase credentials:**
   - Go to your Supabase project dashboard
   - Click **Settings** → **API**
   - Copy the **Project URL** → use for `NEXT_PUBLIC_SUPABASE_URL`
   - Copy the **anon public** key → use for `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Restart your dev server:**
   ```bash
   # Stop the server (Ctrl+C)
   # Then restart:
   npm run dev
   # or
   pnpm dev
   ```

## Verify It's Working

1. Open your browser's developer console (F12)
2. Check for any error messages
3. The homepage should load fighters from your database

## Common Issues

### "NEXT_PUBLIC_SUPABASE_URL is not configured"
- Make sure `.env.local` exists in the project root
- Make sure the variable names are exactly `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart your dev server after creating/updating `.env.local`

### "Invalid URL" error
- Check that your Supabase URL starts with `https://`
- Make sure there are no extra spaces or quotes in your `.env.local` file

### "Failed to fetch" (TypeError in console)
- This means the app cannot reach Supabase. Usually caused by:
  1. **Missing `.env.local`** – Create it with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  2. **Wrong or placeholder values** – Use the real Project URL and anon key from Supabase → Settings → API
  3. **Dev server not restarted** – After changing `.env.local`, stop and run `npm run dev` again
  4. **Supabase project paused** – Free-tier projects pause after inactivity; open the Supabase dashboard to resume

### Env is correct and Supabase isn’t paused, but still "Failed to fetch"
Try these in order:
- **No trailing slash on the URL** – In `.env.local`, use `https://xxxx.supabase.co` with **no** slash at the end. The app now strips it automatically, but fix it if you had one.
- **Test the URL in the browser** – Open your `NEXT_PUBLIC_SUPABASE_URL` in a new tab (e.g. `https://your-project.supabase.co`). If it doesn’t load, the block is network-side (firewall, VPN, DNS).
- **Browser extensions** – Disable ad blockers or privacy extensions for `localhost` and your Supabase domain, or try in an **Incognito/Private** window.
- **Clear build cache and restart** – Stop the dev server, delete the `.next` folder, then run `npm run dev` again so the client bundle picks up the latest env.
- **Different browser** – Rule out browser-specific blocking or security settings.

### Fighter images (Supabase Storage)
To use your own images for fighters:

1. In Supabase dashboard go to **Storage** and create a new bucket, e.g. `fighter-images`.
2. Set the bucket to **Public** if you want images viewable without auth (typical for headshots).
3. Upload images to the bucket (or use the Storage UI to get a public URL after upload).
4. Copy the **public URL** of each image (e.g. `https://xxx.supabase.co/storage/v1/object/public/fighter-images/filename.jpg`).
5. In **Admin Dashboard** → Edit a fighter → paste the URL into **Image URL (Headshot)** and save.

The fighter profile and standings will show that image. You can also use any other image host and paste the image URL into the fighter’s Image URL field.

### Still not working?
- Check the browser console for specific error messages
- Make sure you're using the same Supabase project as your live site
- Verify your database has the `fighters` table created
