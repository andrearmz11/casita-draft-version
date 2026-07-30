# Casita v9 — Casa Creative Agency Portal

A custom client portal for Casa Creative, built for Cindy Vargas. This is an internal tool — not a public product. It lives at a private URL and is password-protected by role.

---

## What this is

Casita is a React-based agency OS: one place for Cindy to manage her clients, track content calendars, run call notes, assign tasks, manage sponsorships, track ambassadors and creators, and give clients a window into their own work. Each client logs in and sees only their portal. Cindy sees everything.

It's intentionally lean — no backend complexity, no CMS, no third-party integrations yet. The goal was to get something real and usable live quickly, then layer in infrastructure as the agency scales.

---

## Why React

The decision to use React over a no-code tool or a CMS was deliberate.

Casita has a lot of moving parts — per-client tab visibility, role-based access, action items that flow from call notes into to-do lists, a master creator pool that filters by client, real-time state across modals and tabs. A no-code tool would have hit a ceiling fast and forced compromises on UX. React gives us full control over all of it, and the component structure means new features (new tabs, new client types, new role logic) can be added cleanly without touching unrelated code.

It also means Cindy isn't locked into a third-party platform's pricing, data ownership terms, or feature roadmap.

---

## How it's structured

```
src/
  App.jsx           — Root component: all global state lives here, routes between views
  main.jsx          — Vite entry point
  ui.jsx            — Shared UI primitives (Pill, Inp, TA, Sel, Modal, Card, ClientAvatar, AvatarPicker, etc.)
  modals.jsx        — Standalone modal components (each has its own useState at the top level)
  data/
    constants.js    — Static config: colors, statuses, roles, tab defaults, questionnaire structure
    defaults.js     — Seed data: passwords, clients, ambassadors, creators, welcome message
    helpers.js      — Pure helper functions (dates, client-type checks, avatar helpers, clientSuggestions)
    db.js           — The only file that touches localStorage (get/set/remove, "c9_" prefix)
  auth/
    LoginScreen.jsx — Password login screen
  layout/
    AppHeader.jsx   — Persistent top header (logo, breadcrumb, notifications, logout)
    ClientLayout.jsx— Per-client sidebar + all client-facing tabs (dashboard, journey, calendar,
                      strategy, analytics, events, ambassadors, creators, sponsors, notes, todos,
                      logistics, settings)
    PortalGrid.jsx  — Client picker for roles with more than one client
  modals/
    WelcomeModal.jsx— First-login welcome message modal
  views/
    ManagerDash.jsx — Manager's home dashboard (all panels: clients, calendar, tasks, sponsorships,
                      sponsor logins, reports, password vault, agency info)
    SponsorTracker.jsx — Pipeline/Confirmed sponsorship tracker (shared by the manager, the
                      CNE sponsorship role, per-client sponsor logins, and any client's Sponsors tab)
    AnalyticsTab.jsx   — Monthly analytics reporting (its own richer flow — not modals.jsx)
    LogisticsTab.jsx   — Outreach + hashtag set management
```

**Data layer:** `localStorage` with the prefix `c9_`, isolated entirely to `data/db.js`. This is intentional for now — no backend needed to test and iterate on your laptop.

**Production data layer (next phase):** Supabase (Postgres). The swap is isolated to `data/db.js` — replace the `get`/`set`/`remove` methods with Supabase client calls. See "What's next" below before starting that migration.

---

## Key rules that must be preserved

These are easy to accidentally break during refactoring, so flagging them clearly:

**Moni is Poderosa-only.** Her role only grants access to Poderosa, and she has ambassador edit access there. She appears as an "Assigned To" suggestion only on Poderosa tasks and call notes — never on any other client. This is enforced in `clientSuggestions()` in `data/helpers.js`. Do not generalize that function without checking this logic.

**No useState inside callbacks or IIFEs.** React's Rules of Hooks. Every component that needs state must be a named function at the module level. This bit us before and caused full black-screen crashes. All modals and all tabs (including `AmbassadorsTab`, `CreatorsTab`, and `SettingsTab` in `ClientLayout.jsx`) are named top-level components for this reason.

**Tab visibility is per-client, not per-client-type.** `DEFAULT_TABS` in `data/constants.js` sets the starting point by client type, but Cindy can override individual tabs per client in that client's Settings tab. These overrides are stored on the client object as `client.tabs`. Respect that object — don't derive tab visibility from `clientType` alone.

**`c9_` localStorage prefix.** If you see stale data appearing, check the prefix in `data/db.js`.

**Session persistence.** The logged-in role, selected client, and current tab are persisted to `localStorage` (see the three `session_*` keys in `App.jsx`) specifically so refreshing the page doesn't log anyone out. If you add new top-level navigation state, consider whether it should be persisted the same way.

**Client identity is the `avatar` object, not `emoji`.** Every client has `avatar: { type: "initials" | "emoji" | "photo", value }`. Initials-in-a-colored-circle is the default for every client; Cindy can change any client to a photo or a professional emoji from that client's Settings tab. Render client identity with the shared `<ClientAvatar client={...} size={...}/>` component (in `ui.jsx`) — don't reintroduce a plain `emoji` field.

---

## Roles and access

| Role | Password | Sees |
|------|----------|------|
| manager | casita2026 | Everything — all clients, all tabs, all data |
| vicSerg | vicserg2026 | CNE Presents + Baila Habibi |
| cneSponsorship | sponsor123 | CNE Sponsorship Tracker only |
| poderosa | poderosa123 | Poderosa portal |
| moni | moni2026 | Poderosa portal (ambassador edit access) |
| dibze | dibze123 | Dibze portal |

Passwords are stored in state and persisted to localStorage. Cindy can change any of these from the Password Vault panel in the manager dashboard. She can also create additional, per-client sponsor logins from the "Logins" panel — those aren't listed here since they're created dynamically, not hardcoded. Change default passwords after launch.

*Mami Collective was removed as a client and role — that engagement has ended.*

---

## Ambassadors (Poderosa)

Poderosa's ambassador roster lives in `AMBASSADORS_DEFAULT` (`data/defaults.js`) and is managed from the Ambassadors tab, visible only on Poderosa. Both the manager and Moni can add, edit, and delete ambassadors there — this is Moni's whole reason for having a role separate from Poderosa's own client login.

## Creator database

All creators live in one master pool (`CREATORS_DEFAULT` in `data/defaults.js`). Each creator has a `clientIds` array that tags them to one or more clients. When a client has the Creators tab enabled, they see only creators tagged to them. The manager can view the full pool with the "Show all clients' creators" toggle in that tab. Adding a new creator from the UI lets Cindy select which clients to tag them to.

This was designed so that as Cindy adds creators for new clients, the pool stays unified and searchable rather than siloed.

---

## Supabase schema (when ready)

The data model maps closely to the current localStorage structure. Main tables to build:

- `clients` — client records with `tabs` and `avatar` JSON columns
- `posts` — content calendar entries, foreign key to client
- `analytics` — monthly analytics snapshots, foreign key to client
- `creators` — master pool with `client_ids` array column
- `ambassadors` — Poderosa ambassadors
- `pipeline` / `confirmed` — sponsorship records (used by CNE Sponsorship, any client's Sponsors tab, and dynamic sponsor logins)
- `call_notes` — per-client call records with action items JSON column
- `todos` — per-client tasks
- `journeys` — completion state per client
- `questionnaires` — per-client questionnaire responses
- `welcome_messages` — per-client custom welcome message (falls back to a default if not set)
- `sponsor_logins` — dynamically created per-client sponsor credentials

Row-level security should enforce role-based access at the database level — don't rely solely on the UI for access control once Supabase is live.

**Read this before starting the migration:** the UI layer (every component under `layout/`, `views/`, `modals.jsx`, `ui.jsx`) doesn't need to change — it only ever touches data through props and setter functions. What *does* change: every `db.get`/`db.set` call becomes asynchronous, so the app needs real loading states; the "rewrite the whole blob on every change" pattern needs to become real insert/update/delete calls per row; real-time sync (so one person's edit shows up for another without a refresh) is new code, not a config flip; and login needs to move off plain-text password comparison in the browser. Treat the migration as its own dedicated phase — don't mix it with feature work.

---

## Deployment

The app is built with Vite and deployed via Cloudflare Pages. Environment variables for the Supabase connection go in Cloudflare's dashboard under the project settings. The repo on GitHub connects directly to Cloudflare — pushes to `main` trigger a deploy.

No server, no backend infrastructure to maintain. Just Cloudflare Pages + Supabase free tier.

---

## What's next

1. Cindy reviews and approves this version.
2. Build out the Supabase schema and swap the data layer (see the migration note above — do this as its own phase, not alongside new features).
3. Set up real email notifications for action items assigned to clients (currently handled via in-portal badge only) — this depends on the Supabase migration being done first, since sending email needs a backend function.
4. Wire up Cloudflare Pages deployment.

Deliberately *not* planned: publishing directly to Instagram/TikTok from the app. Casita stays the planning/approval source of truth; final publishing goes through an existing scheduler (Meta Business Suite, Buffer, Later, etc.) — building and maintaining a custom publisher isn't worth the ongoing API-review overhead for a feature that isn't Casita's differentiator.

Questions → contact@cindyvargas.com
