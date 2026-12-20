# UWAK Command Center (Phase 1–2 foundation)

Status: written but NOT yet installed, built, or tested. Run the checklist below first.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env`; set `DATABASE_URL` (new Neon database/branch), `SESSION_SECRET`, and `OWNER_PASSWORD_HASH` (`npm run hash -- "your-password"`).
3. `npm run db:generate && npm run db:migrate`
4. `npm run dev` → http://localhost:3000

## Deploy (Railway, existing project)
Add a service from the new GitHub repo; set the same three variables. Build: `npm run build`, start: `npm start`. Run migrations from your machine against the Neon URL.

## Test checklist
- Unauthenticated `/` and `/api/layout` redirect/401.
- Customize → drag, resize (S/M/L/XL), hide, rename, recolor → Save → refresh → persisted.
- Resize the window across lg/md/sm: each breakpoint keeps its own layout.
- Cancel reverts; Reset restores defaults; clock ticks, 12/24h toggles.

## Not built yet
Wallet/reminders/notes/contacts widgets (Phase 3), Tailwind + shadcn/ui, dnd-kit (react-grid-layout handles drag/resize), add/duplicate widget, integrations.
