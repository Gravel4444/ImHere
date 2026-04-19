# imhere — Next.js

Rotating-QR attendance check-in (실시간 QR 출석).

## Quick start

1. **Rename the placeholder route folders** (bracket chars `[id]` can't be written by our tooling, so they're shipped as `__id__`):

   - macOS / Linux:
     ```bash
     bash setup.sh
     ```
   - Windows (PowerShell):
     ```powershell
     ./setup.ps1
     ```

2. **Install + dev**
   ```bash
   npm install
   npm run dev
   ```

Open http://localhost:3000

## Routes

| Path | Role | Description |
|---|---|---|
| `/` | Host | Create a new event |
| `/host/[id]` | Host | Live projector view — big QR + attendee list |
| `/host/[id]/settings` | Host | Event settings (QR interval, name format, etc.) |
| `/j/[id]?t=<token>` | Participant | Scan landing → name entry → checked in |

## What's real vs. still a prototype

**Already wired:**
- All screens (host setup / live / settings, participant 4 states)
- Bilingual KR/EN with word-order-safe templates
- Real QR codes via the `qrcode` library
- Rotating token (client-side demo — rotates every N seconds)
- Name format regex validation
- In-memory attendee store (Zustand)

**Still needed for production (not included):**
- **Backend.** Hook `lib/session-store.ts` up to Supabase or Firebase so multiple devices see the same session in real-time.
- **Signed tokens.** The rotating QR token must be signed/verified server-side — otherwise anyone with the event id can forge one. Recommended: HMAC with a per-event secret, 8-second TTL.
- **Persistence + CSV export.** Currently a no-op; wire to the backend and stream as `text/csv`.
- **Auth for hosts.** Anyone can currently create/see any event.

## Deploying

### Vercel (recommended)
1. Push this folder to a GitHub repo
2. Import the repo at https://vercel.com/new
3. Done — builds and deploys on every push

### Or, static export (no backend)
```bash
npm run build
```
The prototype works as a fully static site; `.next/` output or `out/` (if you add `output: 'export'` to `next.config.mjs`) can go on Netlify / Cloudflare Pages.

## Fonts

Uses **Pretendard** for Korean + Latin, and **Geist Mono** for numbers/PIN/mono
bits (Geist Mono cleanly delegates Korean glyphs to Pretendard).
