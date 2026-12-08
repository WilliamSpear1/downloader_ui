# Downloader UI

A browser-based interface for submitting video download jobs to a downloader backend. It collects a source URL, the number of pages to process, and an optional parent directory, then sends the job to `POST /download`.

## Tech stack

- React 19 and TypeScript
- Vite 7
- React Router 7
- React Hook Form and Zod
- Axios
- Tailwind CSS 4
- Radix UI and shadcn-style components
- Lucide React
- nginx for production serving
- Docker and Docker Compose
- Jenkins for container image build and publishing

## How it works

The application opens a single download form at `/`.

Each submission sends this JSON payload:

```json
{
  "url": "https://example.com/collection",
  "number_of_pages": 1,
  "parent_directory": "my-collection"
}
```

The fields are validated before submission:

- **Download URL**: a valid URL
- **Number of Pages**: a positive integer, starting at 1
- **Parent Directory**: an optional string

On success, the form resets and displays a success alert for five seconds. During startup and submission, the UI displays a loading spinner.

## API contract

The frontend calls:

```text
POST /download
```

The backend should accept the JSON fields shown above and return a successful HTTP status when the download job has been accepted. Axios-based 4xx/5xx and network errors are logged in the browser console.

The backend is not included in this repository. In local development, run it separately and configure `VITE_API_URL`. In a Docker deployment, nginx can proxy `/download` to a backend container named `downloader` on port `5000`.

## Local development

Requirements:

- Node.js 20 or newer
- npm
- A running backend that exposes `POST /download`

Install dependencies:

```bash
npm ci
```

Create a `.env.local` file in the project root:

```dotenv
VITE_API_URL=http://localhost:5000
```

Start the Vite development server:

```bash
npm run dev
```

The app is available at `http://localhost:3000`. Vite is configured to use port 3000 and fails rather than silently choosing another port.

Useful commands:

```bash
npm run dev      # Start the development server
npm run build    # Type-check and create dist/
npm run lint     # Run ESLint
npm run preview  # Preview the production build locally
```

## Docker deployment

Build and run the UI:

```bash
docker compose up --build
```

The production container serves the built application with nginx on `http://localhost:8086`.

The container image is a multi-stage build:

1. Builds the Vite application with Node.js.
2. Copies `dist/` into an nginx Alpine image.
3. Runs nginx as an unprivileged `webuser`.
4. Exposes port `8086`.

### Backend integration

The nginx configuration proxies:

```text
/download -> http://downloader:5000
```

The backend container must therefore:

- be named `downloader`
- listen on port `5000`
- share a Docker network with `downloader_ui`

The provided Compose file starts only `downloader_ui`; attach the backend to the same Compose network or add it to `docker-compose.yaml`.

The Compose file maps:

```yaml
ports:
  - "8086:8086"
```

## Environment variables

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_URL` | Axios base URL used during local development/build | `http://localhost:5000` or `/` |
| `APP_PREFIX` | Prefix used by the Docker entrypoint replacement script | `PREFIX_` |
| `ASSET_DIR` | Assets directory scanned by the Docker entrypoint script | `/app/www` |
| `PREFIX_API_URL` | Runtime API placeholder value used by the Docker asset replacement script | `http://downloader:5000` |

For a same-origin deployment, set `VITE_API_URL=/` when building. The nginx `/download` location then proxies the request to the backend. For a separate API host, set `VITE_API_URL` to that host.

## Documentation

- [Architecture](docs/architecture.md): application structure and runtime request flow
- [Development guide](docs/development.md): local setup, debugging, and deployment verification
- [Contributing](CONTRIBUTING.md): coding and pull request conventions
- [Agent context](AGENTS.md): concise repository context for AI coding agents
