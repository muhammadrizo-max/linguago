# LinguaGo Telegram Mini App

Production-ready React + TypeScript Telegram Mini App for the LinguaGo English learning platform. Includes two role-based areas:

- **Learner area** (`/`, `/words`, `/tests`, `/saved`, `/status`, `/ielts`, `/mentor`, `/reminders`, `/languages`, `/premium`)
- **Teacher area** (`/teacher/*`) — accessible only when the backend returns `user.role === "teacher"`

The admin panel is intentionally excluded and hosted in a separate application.

## Backend Contract

All API routes, request bodies, and response types are documented in [`src/api/contract.ts`](./src/api/contract.ts) and validated at runtime with Zod in [`src/schemas/api.ts`](./src/schemas/api.ts).

Authentication uses the signed raw `Telegram.WebApp.initData` sent to `POST /auth/telegram`. JWT access tokens are kept in memory (Zustand) and never persisted to `localStorage`.

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=https://api.example.com/api
VITE_DEV_LOGIN=false
```

- `VITE_API_BASE_URL` (required): FastAPI backend base URL.
- `VITE_DEV_LOGIN` (optional, default `false`): When `true`, displays a developer sign-in form outside Telegram that calls `POST /auth/dev`. Never enable this in production.

## Install & Run Locally

```bash
npm install
npm run dev
```

The dev server starts on `http://0.0.0.0:3000`.

### Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Build static SPA into `/dist`
- `npm run preview` — Preview the production build locally
- `npm run typecheck` — Run strict TypeScript type checking (`tsc --noEmit`)
- `npm run lint` — Run ESLint checks

## Testing Inside Telegram

Telegram Mini Apps require a public **HTTPS** URL.

1. Start the local server:
   ```bash
   npm run dev
   ```
2. Expose port `3000` over HTTPS using a tunnel tool (for example Cloudflare Tunnel or ngrok):
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```
   Copy the generated `https://...` URL.
3. Open **@BotFather** in Telegram:
   - Run `/mybots` and choose your bot.
   - Open **Bot Settings → Menu Button → Configure menu button** (or use `/setmenubutton`).
   - Paste your HTTPS URL and give the button a title (e.g. `LinguaGo`).
4. Open your bot in Telegram and tap the Menu Button. Telegram will pass the signed `initData` automatically to `/auth/telegram`.
5. Ensure your FastAPI backend allows CORS requests from your Mini App origin.

## Build & Deploy (`/dist`)

Build the static bundle:

```bash
npm run typecheck && npm run lint && npm run build
```

Deploy the generated `/dist` folder to any HTTPS static host (Cloudflare Pages, Netlify, Vercel static, Nginx, or S3 + CloudFront). Configure SPA fallback routing so all paths (`/words/A1`, `/teacher/tests`, etc.) serve `index.html`.
