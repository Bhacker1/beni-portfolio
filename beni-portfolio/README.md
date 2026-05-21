# Old Saybrook IT Solutions — Marketing Site

Next.js 16 + Tailwind v4 + Framer Motion. Live Google Calendar booking.

## Develop

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Google Calendar booking — one-time setup

The contact form reads your real Google Calendar availability and books
events with Google Meet links. Setup is a 10-minute, one-time thing.

1. **Create a Google Cloud project** at
   <https://console.cloud.google.com/projectcreate>.
2. **Enable the Calendar API** for that project
   (APIs & Services → Library → "Google Calendar API" → Enable).
3. **Configure the OAuth consent screen**
   (APIs & Services → OAuth consent screen):
   - User type: **External**
   - Add yourself (`beni@…`) as a **Test user**
   - Scopes can be left default
   - You do **not** need to publish — test mode is fine for personal use.
4. **Create OAuth credentials**
   (APIs & Services → Credentials → Create Credentials → OAuth client ID):
   - Application type: **Web application**
   - Authorized redirect URIs: `http://localhost:53682/callback`
   - Download the client ID and secret.
5. Copy `.env.example` to `.env.local` and paste in
   `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`.
6. Run **`npm run google:auth`**.
   A browser opens, you grant access, and a refresh token prints in
   the terminal. Paste it into `.env.local` as
   `GOOGLE_OAUTH_REFRESH_TOKEN`.
7. Restart `npm run dev`. The contact form now reads live calendar
   availability and creates real bookings.

### Availability rules

- Weekdays (Mon–Fri): 4:15 PM – 8:00 PM ET
- Weekend (Sat–Sun): 11:00 AM – 6:00 PM ET
- Slot length: 15 minutes

Edit `lib/google-calendar.ts` (the `WINDOWS` map) to change these.

### Fallback behavior

If the env vars are missing or the API call fails, the route returns a
**rules-only** synthetic calendar so the UI keeps working — useful for
preview deploys and local exploration before setup.

## Deploy

When deploying to Vercel, copy the four env vars from `.env.local` into
the project's Environment Variables UI. The OAuth refresh token is
long-lived; you only need to redo step 6 if you revoke access.
