# Afterglow — standalone edition

This is a separate Next.js App Router application for Vercel, with Supabase Auth, PostgreSQL and private Storage. Vercel calls the deployed Supabase Edge Function through a server-only token; the function only executes the application’s fixed, parameterized queries and signed media operations. It preserves the Afterglow profile editor, demo profiles, supplied artwork and music, customization, publishing, engagement counters and owner admin dashboard. It does not rely on ChatGPT login.

## 1. Provision Supabase

Create a **new** project at https://supabase.com/dashboard. Keep the database password in your password manager; it does not need to be copied into Vercel. Open SQL Editor, paste the complete contents of `supabase/schema.sql`, and click Run. This creates the tables, indexes, and private media bucket. Row Level Security is enabled and direct browser access to the data tables is revoked. The server validates the authenticated Supabase user before writing account-owned data. Deploy the function in supabase/functions/afterglow-backend, using Supabase’s managed runtime credentials. For a fresh install, provision the private backend_auth table with a SHA-256 digest of a securely generated 32-byte hexadecimal token, and add only the token to Vercel’s encrypted server environment. Never commit the token or any managed key.

In Authentication → Providers, enable Email and keep confirmation enabled. For production, set a custom SMTP provider to deliver signup and reset messages to real visitors; default development email delivery has restrictions. Set an appropriate password policy (8+ characters) and configure Auth rate limits/CAPTCHA before open registration at scale.

## 2. Collect app configuration (do not put secrets in Git)

Use the Supabase project's Connect / API keys panels. For Vercel, set these environment variables in **Project → Settings → Environment Variables**:

| Variable | Value |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Your project's API URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Project publishable key (or legacy anon key) |
| AFTERGLOW_BACKEND_TOKEN | Server-only token for the Afterglow Edge Function |
| ADMIN_OWNER_EMAIL | Your verified account email; only this account can open /admin |

Use .env.example as a reference for local .env.local. Do not prefix AFTERGLOW_BACKEND_TOKEN with NEXT_PUBLIC_. The app does not expose unrestricted SQL or managed Supabase keys.

## 3. Deploy to Vercel

1. Create a private GitHub repository, upload these extracted project files (not the .zip or .env.local), and commit.
2. At https://vercel.com/new import that repo and select the Next.js framework preset.
3. Enter the four environment variables before deploying. Vercel runs npm install and npm run build.
4. If you own a domain, add it in Vercel Project Settings → Domains.
5. Record the final HTTPS URL, such as https://your-app.vercel.app.

For local development: Node.js 22+, `npm ci`, copy .env.example to .env.local and fill in values, then `npm run dev`. Visit http://localhost:3000.

## 4. Email confirmation and recovery

In Supabase Auth → URL Configuration set Site URL to your final Vercel HTTPS origin. Allow redirect URLs:

- `https://YOUR_DOMAIN/auth/callback**`
- `http://localhost:3000/auth/callback**` (local development only)

Use the exact domain rather than broad production wildcards. In the Confirm signup email template, set the link destination to:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=email&amp;next=/studio">Confirm your email</a>
```

In the Reset password template, use:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=recovery">Reset your password</a>
```

The backend verifies the token, establishes the session, and sends the user to the studio or password reset page. Normal PKCE callback also exists.

## 5. Google sign-in

Create a Google Cloud OAuth web application with the appropriate consent screen and intended audience. In Authorized redirect URIs add the exact callback shown by Supabase's Google provider, typically `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`. Copy the OAuth client ID and client secret directly into Supabase Auth's Google provider settings and enable Google. Never upload the Google client secret to GitHub or paste it into chat.

Useful references:
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/database/connecting-to-postgres
- https://vercel.com/docs/environment-variables/managing-environment-variables

## 6. Verify before real launch

- Create a new test account, verify the email, sign in, sign out, recover password.
- Test Google OAuth separately.
- Reserve a unique username, upload an avatar/audio/background, publish profile; test public link signed out and test media from a different account. Draft media must not be publicly available.
- Verify profile ownership with a second test account and ensure only ADMIN_OWNER_EMAIL can access the admin page/API.
- Confirm genuine event counters and admin-set presentation minimums remain separate.
- Confirm that the final callback URLs and production SMTP work. Review production rate limits, moderation/reporting, terms, privacy notice, abuse monitoring and storage quotas before broad promotion.

## Migration status and limitations

The existing ChatGPT-hosted public site remains running unmodified. Existing accounts, uploaded files and profile records have not been transferred. The two versions have different authentication/account identifiers. Users cannot safely be matched by guessing names or handles; migrate only with an authorized export and verified ownership mapping. The bundled demo assets are included.
Pro beta remains free as before; this edition does not yet include payment processing. The database schema and restricted backend are provisioned in the dedicated Afterglow project; the public authentication and Storage flow need the live integration tests above. Google configuration and a production SMTP provider require provider-specific setup. TypeScript and Next.js production build were checked locally. A Supabase project must be provisioned before the app can create actual accounts.

## Spotify Live Activity

This optional integration displays the current track's title, artist, unchanged album artwork, link and playback progress. It does not stream Spotify music. It requires a Spotify app with approved commercial Business access and the currently-playing scope available to it.

1. Register the exact production callback URL `https://aftergloww.vercel.app/api/spotify/callback` in the Spotify Developer app.
2. Configure `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REDIRECT_URI` and a separate 32-byte random hex `SPOTIFY_TOKEN_ENCRYPTION_KEY` in Vercel's Production environment. Never put either secret in GitHub. Keep a secure backup of the encryption key; changing it requires users to reconnect.
3. Apply `supabase/migrations/20261219_spotify_connections.sql` and redeploy the restricted Edge Function with the appended allowlisted queries. The existing production database already has this migration and newer function.
4. Redeploy from GitHub. Sign in, open Studio → Spotify, connect and authorize the read-only `user-read-currently-playing` scope, then opt in separately to public sharing. Publish the profile and open it signed out while music plays.
5. Pause or change tracks; the public card updates on the next poll. Toggle off public sharing or disconnect to remove the card; the connection stores no listening history. Users can revoke consent in Spotify's connected apps settings as well.

Only current playable songs are displayed; ads, local tracks, episodes, paused playback and no playback are treated as not listening. A per-connection database polling lease reduces provider request volume, and rate-limit responses are backed off. OAuth tokens are AES-256-GCM encrypted with an app-held server key. The integration is not active until all four configuration variables are present. End-to-end Spotify OAuth and API permissions must be validated with the approved app before broad launch.
