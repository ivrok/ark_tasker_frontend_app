# Running the project

## Prerequisites
- Node.js 18+ and npm
- Environment variables: copy `.env.example` to `.env` and set:
  - `VITE_TASKER_WEB_APP_URL` (e.g., `http://web.ark-tasker.local:5174`)
  - `VITE_TASKER_API_URL` (e.g., `http://api.ark-tasker.local:8080`)
- Host entries for local domains if using custom hosts (e.g., `web.ark-tasker.local`, `api.ark-tasker.local`)

> **Recommendation:** To avoid conflicts, use the following addresses:
> - API address: `http://api.ark-tasker.local:8080`
> - Web application: `http://web.ark-tasker.local:5174`

## Install dependencies
```
npm install
```

## Start development server
```
npm run dev
```
The dev server binds to the host/port from `VITE_TASKER_WEB_APP_URL`.

## Build for production
```
npm run build
```

## Preview production build
```
npm run preview
```

## Notes
- Vite loads env vars at startup; restart the dev server after changing `.env`.
- Ensure the API is reachable at `VITE_TASKER_API_URL` and CORS allows the web origin.

