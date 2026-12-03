# Feltalálók frontend

React researcher and invention directory connected to `render-mongodb-app` with cookie sessions and
CSRF protection. Requires Node.js 22 or newer.

## Local setup

1. Configure **`../render-mongodb-app/.env`**, using that folder's `.env.example`.
   This is the only local env file for both apps. The Atlas credentials have been
   merged into it. Set the MongoDB connection and a random `SESSION_SECRET`.
2. In `render-mongodb-app`, run `npm install` and `npm run dev`.
3. In this folder, run `npm install` and `npm run dev`.
4. Open **http://localhost:5173**. Log in using an existing account in
   `feltalalok.felhasznalok` (not the Atlas database username/password).

Vite reads the shared backend env file and proxies `/api` to `API_PROXY_TARGET`
(default `http://localhost:3000`). Use the same hostname throughout development.
Restart both servers after changing the env file. Do not put credentials in any
`VITE_` variable: those variables are public and included in browser bundles.

## App flow

- Login obtains a CSRF token; a saved session restores through `GET /me`.
- `GET /feltalalok` loads `kutato`, `talalmany`, and `kapcsol` together.
- Both roles can search records and read their related researchers/inventions.
- Accounts with `admim: true` can add, edit, and delete records. Forms select
  related records; the backend maintains `kapcsol` and removes links on deletion.
- Numeric codes (`fkod`, `tkod`) are entered on creation and cannot be edited.
- Regular users have no editing controls; the backend also rejects their writes.
- Log out revokes the session. No passwords or session tokens enter local storage.

## Production

Run `npm run build`; the static output is `dist`. `npm run preview` previews
that output locally, including the local API proxy.

For a separately deployed frontend, set **`VITE_API_BASE_URL`** to the backend's
HTTPS origin in the frontend hosting build environment, then build. Configure
`FRONTEND_ORIGIN` on the backend to the frontend's exact origin. No sibling env
file is required in hosting when variables are configured there.

The deployed static host does not run Vite's proxy. Either provide the backend
URL or configure a same-origin reverse proxy for `/api`. Cross-site cookie auth
requires backend `NODE_ENV=production`, `SESSION_SAME_SITE=none`, HTTPS, and the
correct `TRUST_PROXY_HOPS`. Third-party cookie restrictions can still block it;
prefer same-site custom domains or a same-origin proxy. See the backend README
for session settings and endpoint details.
