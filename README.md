# TuneUp
Artist link-in-bio and music smart links, designed for mobile sharing. Independent of Kemokem. Original public design guided by the Stitch-oriented [DESIGN.md](DESIGN.md).

## Deploy to Vercel
1. Import this repository, framework preset **Other**. Build command `npm run build`; output directory `public` (already in vercel.json). Node 22 or newer.
2. Deploy. Root redirects to `/mehak`. The default profile links to the supplied Spotify and YouTube Music artist pages. No database is required to use this read-only mode.
3. For editing and analytics, create a Supabase project, **run db/schema.sql** in SQL Editor, then configure Vercel environment variables:
   - `SUPABASE_URL`: project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: secret service-role API key, never expose it in client code
   - `TUNEUP_ADMIN_TOKEN`: random token, 24+ characters (e.g. `openssl rand -hex 32`)
   - `PUBLIC_ORIGIN`: https://your-custom-domain.example (optional; otherwise Vercel production URL is used)
4. Redeploy after setting variables. Visit `/studio`, enter the token, add your artist artwork and verified song links, then Save changes. Published URLs update immediately. Export a JSON backup before bulk changes.
5. Add the desired custom domain to Vercel. Share the artist URL or individual release URL directly.

Do not place tokens in GitHub. Enable provider-level rate limiting on Studio and event endpoints if exposing this at high traffic. Studio is a single-owner token model, not a multi-user SaaS; the token stays in browser memory. The database is server-only, with row-level security and no anonymous read/write access.

## Routes
- `/mehak`: profile and music catalogue
- `/mehak/<release-slug>`: release smart link, rendered server-side with social preview metadata
- `/studio`: edit artists, releases, artwork, platform links, featured release; import/export JSON; 30-day request/click totals
- `/api/admin`: GET/PUT catalogue (Bearer admin token). Suitable for later Kemokem integration; GET includes aggregate stats. No posting or automatic song discovery.
- `/go/<artist>/<release-or-profile>/<platform>`: checked outbound redirect. Only stored HTTPS URLs are accepted.

Analytics records aggregated day/artist/release/platform counts without storing IPs, device fingerprints or user identities. Counters include bot traffic and are not streams or unique visitors. It is not a marketing attribution system. Add bot filtering and rate limits before public high-volume campaigns.

## Development
`npm run dev` (http://localhost:3000), `npm test`, `npm run build`. No external npm runtime dependencies. To test Supabase locally, export variables from .env.example before running.

The initial artwork refers to the existing Mehak portfolio media URL; the fallback is a typographic record sleeve if the image cannot load. No song-specific URLs are guessed. Add real releases in Studio. The seed website is the existing Mehak portfolio URL. Studio persistence and analytics require configured Supabase; QR codes, automated platform matching, pre-save and multi-user authentication are not implemented.
