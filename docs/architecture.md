# Architecture

## Overview

Downloader UI is a single-page React application. It is a submission client for a separate downloader backend; it does not perform download work and does not communicate directly with video providers.

```text
Browser
  -> React form
  -> Zod validation
  -> React Hook Form submission
  -> Axios POST /download
  -> nginx (production) or Vite-configured API host
  -> downloader backend
```

## Application modules

| Module | Responsibility |
| --- | --- |
| `src/main.tsx` | Creates the React root and browser router |
| `src/pages/form_page.tsx` | Builds the form and coordinates form state |
| `src/pages/alert_page.tsx` | Displays the temporary success notification |
| `src/hooks/downloader_hook.ts` | Runs submission requests and manages loading/success state |
| `src/schemas/formSchema.ts` | Defines validation and the submitted TypeScript shape |
| `src/api/axiosInstance.ts` | Configures the shared Axios client |
| `src/components/ui/` | Provides reusable, shadcn-style UI primitives |
| `src/lib/utils.ts` | Provides shared utility functions |

## Submission flow

1. `main.tsx` registers `Form` for `/`.
2. `Form` creates a `UseFormReturn` instance with `formSchema` as its resolver.
3. React Hook Form prevents `handleOnSubmit` from running until Zod validation succeeds.
4. `useDownloaderForm` sends the resolved form value to `POST /download`.
5. The `VITE_API_URL` Axios base URL determines the target for local or built deployments.
6. A successful response resets the form and sets `showSuccess` for five seconds.
7. An HTTP or network error is logged by the hook with `axios.isAxiosError`.

The hook does not expose backend error details in the UI. Browser console logging is the current error presentation mechanism.

## Request and response contract

The frontend sends:

```json
{
  "url": "https://example.com/collection",
  "number_of_pages": 1,
  "parent_directory": "my-collection"
}
```

Zod transforms `number_of_pages` from form input into a JavaScript number. The resulting value must be an integer greater than zero.

The backend must expose `POST /download` and respond with an HTTP success status for an accepted job. No response body is required by the current frontend.

## Routing and deployment

Vite serves the application at port `3000` during development. The Vite configuration requires that port and will not silently fall back.

In the production container:

- nginx listens on port `8086`.
- `try_files` returns `index.html` for SPA routes.
- `/assets` receives a one-year cache lifetime.
- `/download` proxies to `http://downloader:5000`.
- the nginx process runs as the unprivileged `webuser` account.

The backend container must therefore share the Docker network with the UI and be addressable as `downloader`.
