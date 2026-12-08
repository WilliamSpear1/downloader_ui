# Development guide

## Prerequisites

- Node.js 20 or newer
- npm
- A running downloader backend for end-to-end submissions

## Local setup

Install dependencies exactly from the lockfile:

```bash
npm ci
```

Create `.env.local`:

```dotenv
VITE_API_URL=http://localhost:5000
```

Start the UI:

```bash
npm run dev
```

Open `http://localhost:3000`.

For a same-origin setup, use `VITE_API_URL=/` and provide a reverse proxy or backend route for `/download`.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite on port `3000` |
| `npm run build` | Run the strict TypeScript build and create `dist/` |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Serve the production build locally |

There is currently no test runner or test script. Do not claim that automated tests pass.

## Debugging submissions

Open the browser developer console before submitting.

- Successful submissions reset the form and show a temporary success alert.
- Axios 4xx/5xx responses are logged as server errors.
- Network failures and setup errors are logged separately.

Also inspect the network request to confirm the payload:

```json
{
  "url": "https://example.com/collection",
  "number_of_pages": 1,
  "parent_directory": "my-collection"
}
```

## Docker verification

Build and start the UI:

```bash
docker compose up --build
```

Verify the application at `http://localhost:8086`.

Because Docker Compose currently defines only the UI, ensure the backend:

- runs on the same Docker network;
- has the container name `downloader`;
- listens on port `5000`;
- implements `POST /download`.

Stop the container when verification is complete:

```bash
docker compose down
```
