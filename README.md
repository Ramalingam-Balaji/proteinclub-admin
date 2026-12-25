# Protein Club Admin

Admin panel for the EatProtein **Protein Club** module. It uses the same theme
as the website (teal `#006B63`, orange `#FF6A00`, green `#7CC242`, Manrope font).

## Run

```bash
npm install
npm run dev      # http://localhost:3100
npm run build    # production build in dist/
```

Demo login: **admin / admin123** (see `src/pages/Login.jsx`). Replace it with
the real admin auth API before going live.

## Pages

| Page | What admins do |
| --- | --- |
| Dashboard | KPIs, communities, member growth, quick actions, recent activity, moderation counts |
| Communities | Create, edit, hide, delete; assign leaders; approve member suggestions |
| Leader Requests | Review community leaders' changes (details, rules, posts, challenges, events, member removals and roles): see before/after, approve and publish, ask for changes, or reject with a note |
| Groups | Smaller circles inside communities; approve, edit, delete |
| Members | Search and filter; view profile; approve, suspend, block; make leader; adjust coins; export CSV |
| Posts & Discussions | Approve pending posts, hide/restore/delete, handle reports (keep, remove, suspend, block) |
| Challenges | Launch, end, duplicate challenges; edit the 21 days (video, activities, assignment); review assignment submissions |
| Family Game & Kits | Families and progress; kit orders (pack, ship with tracking, deliver, cancel, refund); QR code batches; kit price and offer |
| Events & Webinars | Schedule, publish, cancel, complete; registrations vs capacity |
| Experts & Coaches | Add and manage experts; community leaders; approve leader applications |
| Resources | Articles, videos, recipes, PDFs |
| Order History | Every kit order and reward redemption in one list; filter by type, status and date range; status-change log; per-customer totals; open an order to act on it; export CSV |
| Rewards & Coins | Reward catalogue, redemption requests (issue codes), manual coin adjustments |
| Announcements | Push / in-app messages to everyone, a community, a challenge or family players |
| Reports & Analytics | Growth, engagement, challenge completion, events, family stages, orders, goals |
| Settings | Coin rules, moderation, admin team and roles, general, reset sample data |

## Data

All data is sample data in `src/data/seed.js`, kept in the browser's
localStorage by `src/store/AdminStore.jsx`. To connect the backend, replace the
`create`, `update`, `remove` and `setSettings` functions in the store with calls
to the admin APIs (A1–A12 in the Protein Club backend flow document). The pages
only use those functions, so they do not need to change.

## Leader requests

Community leaders manage their community in the separate **Community Leader
Dashboard** (`proteinclub-leader`). Their public changes arrive in
**Leader Requests**; approved changes go live on the website straight away.
**Demo mode (default):** with `VITE_COMMUNITY_API_URL` unset, the page runs on
built-in sample requests (`src/api/mockCommunityApi.js`). Approve, ask for
changes and reject all work, and decisions are kept in this browser.
**Settings → General → Reset sample data** restores the original requests.

**Live mode:** set `VITE_COMMUNITY_API_URL` (for example `http://localhost:3200/api`,
served by the leader dashboard) to use the shared Community API instead.
See `proteinclub-leader/README.md`.

