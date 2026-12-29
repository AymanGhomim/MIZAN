# MIZAN — Next.js
Company routes: /company/1 and /company/2.
Arabic RTL demo, Next.js App Router, React, TypeScript, Tailwind CSS 4. Requires Node.js 20.9+.

```sh
npm install
npm run dev
npm run typecheck
npm run build
```
Open http://localhost:3000. Deploy the repository to Vercel using the Next.js preset. No environment variables required for the demo. Data is fictional and browser-local; no authentication or backend. Do not enter real financial data. The original demo CSS is retained to preserve the visual identity. Dependencies are not bundled.

Treasury: /company/1/treasury. Account and cash history support date filters (entries saved before this version have no per-account link).

8.0: npm run lint. Install: Android Chrome menu > Install app; iPhone Safari > Share > Add to Home Screen. No service worker or offline cache. Old history records are linked to an account only when unambiguous; others stay in the general history.

9.0: redesigned company page, balance history chart (demo series is labelled until real updates exist), collapsible sidebar.

10.0: privacy mode blocks print and CSV; self-hosted preloaded fonts; charts mount on scroll.

11.0: visual refinement of header, cards, treasury, sidebar, reports and settings; chart loading skeleton.

## Deploy to Vercel (11.1)
1. Push the project folder (without node_modules and .next) to a GitHub repository.
2. In Vercel: Add New > Project > Import the repository. Framework preset: Next.js. Keep the default build settings.
3. No environment variables are needed. Click Deploy.

## Browser tests
Needs Python 3: `pip install -r tests/requirements.txt && playwright install chromium`, then `npm run build && npm run test:e2e`.

## Demo sign-in screen
The public demo temporarily opens directly on the dashboard. To restore the preserved sign-in preview, set the build-time variable `NEXT_PUBLIC_MIZAN_DEMO_LOGIN=true` and redeploy. When enabled, the entry screen is explicitly labelled. Its demo fields start empty. Enter the sample credentials (demo@mizan.example / Mizan-2026) manually and submit to explore the dashboard; sign out using the header button. The entry state is stored only in sessionStorage and is **not** authentication, authorization or protection of financial data. Never enter real credentials or financial data.
