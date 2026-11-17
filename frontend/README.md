# Daymark Task Workspace

A responsive React 19 task-management frontend connected to the Task Tracker REST API. It includes account registration/login, protected routes, task CRUD, server-side search and filters, pagination, a dashboard, keyboard-accessible dialogs, and light/dark appearance preferences.

## Technology

Vite, React 19, React Router, Tailwind CSS 4, Axios, React Hook Form, Zod, React Hot Toast, Lucide React, Recharts, Vitest, and React Testing Library.

## Structure

```text
src/
  components/common/  error boundary and confirmation dialog
  components/layout/ authenticated navigation shell
  components/tasks/  task form modal, table, and loading rows
  context/           authentication context
  hooks/             auth and abortable task-list hooks
  pages/              dashboard, auth, tasks, detail, settings, not found
  routes/             protected/public route boundaries
  services/           Axios client and API service modules
  test/               mocked component and page tests
  validations/        Zod auth/task schemas
  AppRouter.jsx       lazy route configuration
  main.jsx            application providers and entry
  App.css             design tokens and responsive component styles
```

## Requirements and Setup

- Node.js 20.19+ (Vite 8 requirement)
- The Task Tracker backend and MongoDB for live API functionality

From this directory:

```sh
npm install
```

Copy `.env.example` to `.env`. Set `VITE_API_BASE_URL` to the backend API origin, including `/api/v1`. The default matches the backend's local port: `http://localhost:3000/api/v1`. Frontend environment variables are bundled into the browser; never put secrets in `VITE_*` variables.

Start the backend with its own configured `.env`, then run:

```sh
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. The backend's `CORS_ORIGIN` must include that exact origin.

## Authentication and API Integration

The API client in `src/services/api.js` is the only Axios instance. Auth and task services own endpoint details. The current backend returns JWT bearer access tokens and does not provide HttpOnly-cookie or refresh-token support, so the client stores the token in tab-scoped `sessionStorage` (not `localStorage`), attaches it through an Axios request interceptor, and clears it on a 401. Logout revokes the token server-side and clears the browser session. For stronger browser credential isolation, add same-site HttpOnly cookie and CSRF support to both client and backend before switching to cookie auth.

Routes use `/api/v1/auth/register`, `/login`, `/me`, `/logout` and `/api/v1/tasks`. Task search, status, priority, sort, and pagination are sent to the server; list responses use `data` and `meta`. The frontend maps failed requests to concise messages and does not show stack traces or arbitrary transport details.

## Development and Quality

```sh
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

Vitest uses JSDOM and mocked service modules, so the frontend suite runs without MongoDB or a live API. Tests cover authentication forms, protected routes, dashboard summaries, task creation/edit/status/delete, search/filter queries, loading/empty views, and service errors.

## Production Build and Deployment

Create the static production bundle with `npm run build`; preview it locally with `npm run preview`. Deploy `dist/` to a static host or CDN with SPA fallback routing enabled so direct navigation to `/tasks/:id` resolves to `index.html`. Set `VITE_API_BASE_URL` at build time to the public HTTPS API base URL, configure backend CORS for the deployed frontend origin, and serve both over HTTPS. Rebuild whenever the API base URL changes. There are no API credentials or signing secrets in this client.

Before release, run lint, tests, and build in CI; verify the deployed frontend against the deployed API, test expired-token and offline states, review keyboard/focus behavior with assistive technology, and configure appropriate CSP/security headers at the static host. The UI is not considered production-ready solely because the bundle builds.