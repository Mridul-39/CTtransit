Testing email locally with vercel dev

  1. npm run dev:api → opens on http://localhost:3000
  2. Log in (admin@cttransit.com / cttransit2026)
  3. Open a second tab at http://localhost:3000/subscribe
  4. Enter your own email, pick a route, Subscribe → check the Network tab for 200 OK from
  /api/subscribe
  5. Back in the admin: Create Alert → fill it in, make sure "Email & SMS Subscribers" is toggled ON
  → submit
  6. Check your inbox — you should get the styled email

  If you don't have a Resend key yet, skip step 5–6. The "Delivery status" page from the alert kebab
  will show Failed: RESEND_API_KEY not configured and the other channels as Sent.

  ---
  Vercel deploy steps

  # 1. Add env vars to Vercel project (do this BEFORE deploying):
  vercel env add RESEND_API_KEY        # paste your re_... key when prompted; choose "Production" +
  "Preview" + "Development"
  vercel env add RESEND_FROM_EMAIL     # e.g. onboarding@resend.dev
  vercel env add RESEND_FROM_NAME      # e.g. CTtransit Alerts

  # 2. Deploy a preview
  vercel

  # 3. When happy, deploy to production
  vercel --prod

  Alternative (GitHub-driven):
  1. Push the repo to GitHub
  2. https://vercel.com/new → Import → pick the repo → Deploy (Vercel auto-detects Vite)
  3. In Vercel project Settings → Environment Variables, add the 3 vars above
  4. Trigger a redeploy

  ---
  ⚠️  Important caveats (you already know these — restating)

  1. In-memory store on serverless — api/_store.ts is a Map. It works in vercel dev (one persistent
  process) but in production each invocation can be a cold start with empty state. Subscribers WILL
  be lost between calls. For an actual demo URL, follow the Supabase recipe at the bottom of
  api/_store.ts — about 6 lines of code per endpoint to swap.
  2. AppContext (frontend mock state) ≠ _store (backend state) — they're separate. The Channels page
  reads channel enabled state from React Context; the /api/publish endpoint reads subscribers from
  _store. That's why the seed reach: 8430 on the Email channel doesn't reflect real subscribers; with
   Supabase you'd query the subscriber count and patch it into the UI.
  3. CORS / port mismatch — if npm run dev (Vite alone on 5173) hits /api/subscribe, it'll 404. Use
  npm run dev:api (vercel dev on 3000) for end-to-end testing.
  4. /subscribe is open to the public, no rate limiting — fine for a demo, but if you push the URL
  anywhere, someone can spam it. Easy fix later: add a Cloudflare Turnstile token check or basic
  IP-based rate limit.
  5. Existing screens untouched — I added one section to AlertForm and one kebab item to AlertCard.
  Every other existing screen is unchanged.

  Refresh http://localhost:5173/ to see the new Channels nav item and Subscribe page (it'll work in
  frontend-only mode but POST will 404 until you start vercel dev). Ready when you want to test the
  email flow.


  
  - URL: https://ct-transit.vercel.app
  - Target: Production
  - Status: READY
  - Framework: Vite
  - Build Duration: 16s (cached)
