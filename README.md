# Wink Travel — Wix App

A Wix App that integrates [Wink Travel](https://wink.travel) web components into any Wix website. Site owners configure their API credentials once in a dashboard settings panel, then drag-and-drop any of the six provided widgets onto their pages.

## What's included

| Package | Purpose |
|---------|---------|
| `backend/` | Node.js/TypeScript backend functions — OAuth2 token exchange and inventory layout list |
| `dashboard/` | React dashboard settings panel — Client ID and Client Secret configuration |
| `widgets/` | Six React wrapper widgets, one per Wink web component |

### Widgets

| Widget | Web Component | Use Case |
|--------|---------------|----------|
| WinkContent | `<wink-content-loader>` | Property / destination content pages |
| WinkLookup | `<wink-lookup>` | Home page inventory lookup |
| WinkSearch | `<wink-search>` | Full travel search with filters |
| WinkAccount | `<wink-account>` | Member account management |
| WinkItinerary | `<wink-itinerary>` | Trip itinerary builder |
| WinkCart | `<wink-cart>` | Booking cart and checkout |

---

## Prerequisites

- **Node.js 20+** — `node --version` should print `v20.x.x` or higher
- **Wix CLI** — `npm install -g @wix/cli`
- **A Wix Developer Center account** — create one at https://dev.wix.com
- **Wink Travel API credentials** — obtain a Client ID and Client Secret from https://app.wink.travel/settings/api

---

## Setting up a Wix Developer account and creating an App

1. Go to https://dev.wix.com and sign in (or create a free account).
2. Click **Create New App** in the dashboard.
3. Give the app a name (e.g. "Wink Travel") and click **Create**.
4. Copy the **App ID** from the app overview page and paste it into `wix.config.json` in place of `REPLACE_WITH_YOUR_APP_ID`.
5. In the app's **OAuth** section, note the **App Secret** — you will need it during the Wix CLI login step.

---

## Installation

Install dependencies for each workspace separately:

```bash
# Backend
cd backend && npm install

# Dashboard
cd ../dashboard && npm install

# Widgets (type-checking only, no runtime deps)
cd ../widgets && npm install
```

---

## Local development

Run all three workspaces together with the Wix CLI:

```bash
# From the project root
wix dev
```

`wix dev` does the following:

- Starts a local development tunnel so the Wix editor can call your backend functions.
- Hot-reloads the dashboard React app whenever you change files in `dashboard/src/`.
- Serves widget previews in the Wix editor at `localhost`.
- Watches `backend/src/` for TypeScript changes and re-compiles automatically.

Open the Wix editor URL printed in the terminal to preview your app inside a test site.

### Backend-only development

```bash
cd backend
npm run build        # compile TypeScript once
npm run test:watch   # run tests in watch mode
```

### Dashboard-only development

```bash
cd dashboard
npm run dev          # Vite dev server at http://localhost:5173
npm run test:watch   # Vitest in watch mode
```

---

## Running tests

### Backend

```bash
cd backend
npm test                  # run all tests once
npm run test:coverage     # run with coverage report
```

### Dashboard

```bash
cd dashboard
npm test                  # run all tests once
npm run test:coverage     # run with coverage report
```

Coverage thresholds are set to **80%** for all metrics (lines, functions, branches, statements).

---

## Project structure

```
backend/
  src/
    auth.ts           — fetchAccessToken() using client_credentials grant
    inventory.ts      — fetchLayoutTypes() from Wink API
    http/
      token.ts        — Wix backend function: token exchange handler
      layouts.ts      — Wix backend function: layouts list handler
    __tests__/
      auth.test.ts
      inventory.test.ts
      http/token.test.ts
      http/layouts.test.ts
  tsconfig.json
  package.json

dashboard/
  src/
    components/
      SettingsPanel.tsx     — Client ID + Secret form with save and test
      LayoutPicker.tsx      — Reusable layout dropdown
    App.tsx
    index.tsx
    __tests__/
      setup.ts
      SettingsPanel.test.tsx
      LayoutPicker.test.tsx
  tsconfig.json
  package.json
  vite.config.ts

widgets/
  src/
    shared/
      types.ts        — Shared TypeScript interfaces
      winkLoader.ts   — CDN asset injection utility
    WinkContent/
      widget.tsx
      settings.tsx
    WinkLookup/
      widget.tsx
      settings.tsx
    WinkSearch/
      widget.tsx
      settings.tsx
    WinkAccount/
      widget.tsx
      settings.tsx
    WinkItinerary/
      widget.tsx
      settings.tsx
    WinkCart/
      widget.tsx
      settings.tsx
  tsconfig.json
  package.json

wix.config.json   — App manifest (widget definitions, permissions)
.gitignore
README.md
```

---

## Security: where secrets are stored

| Data | Storage | Accessible from |
|------|---------|----------------|
| Client ID | Wix KV store | Backend functions only |
| Client Secret | Wix Secrets Manager | Backend functions only |
| Access token | Returned to frontend per request | Never persisted |

**The Client Secret never reaches the browser.** The SettingsPanel sends it to a Wix backend function via a server-side call, which stores it directly in Wix Secrets Manager. All subsequent API calls use backend functions to obtain fresh access tokens.

---

## Configuring environment variables in Wix Dev Center

The app uses Wix's built-in secret management — no `.env` files are needed.

1. In Wix Dev Center, open your app and go to **Secrets Manager**.
2. Create a secret named `WINK_CLIENT_SECRET` (the backend function reads this exact name).
3. The Client ID is stored at runtime in the Wix KV store by the settings panel — no manual setup required.

For local development, `wix dev` automatically connects to your app's Wix Secrets Manager, so the same secrets are used locally.

---

## Deploying

```bash
# From the project root
wix build    # compile all workspaces and validate the manifest
wix deploy   # upload to Wix and create a new app version
```

After deploying, go to Wix Dev Center to:

1. Review the new version.
2. Publish it to the **Wix App Market** (see next section).

---

## Submitting to the Wix App Market

1. Ensure your app is deployed and has at least one published version.
2. In Wix Dev Center, navigate to **App Market** > **Submit for Review**.
3. Fill in:
   - App description and screenshots
   - Privacy policy URL
   - Support URL
   - Pricing (free or paid via Wix billing)
4. Click **Submit** — Wix will review the app within a few business days.
5. Once approved, the app will appear publicly in the Wix App Market.

---

## CDN URLs

| Environment | URL |
|-------------|-----|
| Production | https://elements.wink.travel |
| Staging | https://staging-elements.wink.travel |

The active CDN is selected per widget via the `environment` prop (defaults to `production`).

---

## Wink Travel API reference

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `https://iam.wink.travel/oauth2/token` | POST | None (credentials in body) | Obtain access token |
| `https://api.wink.travel/api/reference/layout-types` | GET | Bearer token | List available layout types |

Grant type: `client_credentials`
Scope: `inventory.read`

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/my-feature`.
3. Make your changes and add tests.
4. Ensure all tests pass: `npm test` in each workspace.
5. Submit a pull request.
