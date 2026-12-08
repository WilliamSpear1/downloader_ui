# Agent Context

## Project summary

This repository contains the React frontend for a video downloader service. It provides one route, `/`, with a form that submits download jobs to a separate backend through `POST /download`.

The backend is not part of this repository. The UI does not perform downloads itself; it submits JSON to the backend and reports submission success or browser/network errors.

## Tech stack

- React 19
- TypeScript 5.9 with strict application settings
- Vite 7
- React Router 7
- React Hook Form 7
- Zod 4
- Axios
- Tailwind CSS 4
- Radix UI primitives and shadcn-style components
- Lucide React
- nginx Alpine for production
- Docker Compose
- Jenkins

## Repository layout

- `src/main.tsx`: application entry point and React Router setup.
- `src/pages/form_page.tsx`: main download form and field composition.
- `src/pages/alert_page.tsx`: successful submission alert.
- `src/hooks/downloader_hook.ts`: submission state and `POST /download` behavior.
- `src/schemas/formSchema.ts`: Zod validation and form data types.
- `src/api/axiosInstance.ts`: shared Axios client with `VITE_API_URL` as its base URL.
- `src/components/ui/`: reusable UI primitives and shadcn-style components.
- `src/types/`, `src/lib/`: shared types and utilities.
- `src/index.css`: Tailwind imports and theme variables.
- `vite.config.ts`: Vite plugins, port `3000`, strict port, host, and `@` alias.
- `nginx.conf`: SPA routing and `/download` reverse proxy.
- `dockerfile`: Node build stage and nginx production stage.
- `docker-compose.yaml`: local production-style container configuration.
- `Jenkinsfile`: builds and pushes `downloader_ui` images.

## Runtime flow

1. `main.tsx` renders `Form` for `/`.
2. `Form` creates a React Hook Form instance and applies `formSchema`.
3. Valid submission calls `useDownloaderForm.handleOnSubmit`.
4. The hook posts the form data to `server.post("/download", data)`.
5. A successful response resets the form and shows `DownloadAlert` for five seconds.
6. 4xx/5xx responses and network/setup errors are written to the browser console.

The expected JSON shape is:

```json
{
  "url": "https://example.com/collection",
  "number_of_pages": 1,
  "parent_directory": "my-collection"
}
```

Validation:

- `url` must be a valid URL.
- `number_of_pages` is converted to a number and must be a positive integer.
- `parent_directory` is a string.

## Commands

```bash
npm ci
npm run dev
npm run build
npm run lint
npm run preview
```

- Use Node.js 20 or newer.
- The dev server is fixed at `http://localhost:3000`; it does not fall back to another port.
- `npm run build` runs `tsc -b` before Vite build.
- There is currently no test runner or test script.

## API and environment configuration

`src/api/axiosInstance.ts` uses `import.meta.env.VITE_API_URL`. Configure it with `.env.local` for local development:

```dotenv
VITE_API_URL=http://localhost:5000
```

For a same-origin deployment, use `VITE_API_URL=/` so requests go through nginx.

The nginx `/download` location expects a backend container named `downloader`, reachable on port `5000`. The Docker Compose file currently starts only the UI; add or run the backend on the same Docker network.

## Docker and Jenkins

The Docker build:

1. Runs `npm ci` and `npm run build` in a Node Alpine image.
2. Copies `dist/` into nginx.
3. Serves on port `8086`.
4. Runs nginx as the non-root `webuser` user.

Docker Compose publishes port `8086` and sets runtime variables. Jenkins builds `registry.spearmanwm.dev/downloader_ui:<BUILD_ID>`, then pushes both that tag and `prod`.

The runtime environment script in `src/env/env.sh` replaces assets containing variables prefixed by `APP_PREFIX`. Preserve it when changing Docker runtime configuration, and verify the prefix and placeholder names match the variables available to the Vite build.

## Code conventions

- Keep feature logic aligned with existing folders: route/page code in `src/pages`, reusable business hooks in `src/hooks`, validation in `src/schemas`, and API access in `src/api`.
- Import shared source modules with the `@/` alias.
- Prefer existing UI components from `src/components/ui/`.
- Keep React components and hooks strongly typed.
- Keep Zod schemas as the source of form validation and inferred TypeScript types.
- Use existing Tailwind and CSS-variable conventions; do not introduce a separate styling system.
- Preserve strict TypeScript, ESLint, and React Hooks behavior.
- Do not log or commit credentials or backend secrets.
- Keep Docker/nginx API routing changes synchronized with the Axios base URL.
- SPA routes must remain covered by nginx's `try_files` fallback.

## Change verification

Before considering a frontend change complete:

1. Run `npm run lint`.
2. Run `npm run build`.
3. When changing form/API behavior, verify the request payload and response handling.
4. When changing deployment behavior, build and start the Docker Compose service and confirm `http://localhost:8086`.

There are no automated tests in the repository yet. Report the absence rather than claiming tests passed.
