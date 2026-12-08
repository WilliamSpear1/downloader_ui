# Contributing

## Before changing code

Read [Agent Context](AGENTS.md) and [Architecture](docs/architecture.md). Preserve existing folder boundaries and use the `@/` alias for source imports.

Keep changes focused:

- route and page behavior belongs in `src/pages/`;
- reusable state or submission behavior belongs in `src/hooks/`;
- validation and inferred form types belong in `src/schemas/`;
- API clients belong in `src/api/`;
- reusable UI primitives belong in `src/components/ui/`.

## Coding conventions

- Use TypeScript with strict typing.
- Keep Zod schemas authoritative for form validation.
- Prefer existing UI components and Tailwind/CSS-variable conventions.
- Avoid `any`, unnecessary casts, and duplicated validation logic.
- Preserve React Hooks and React Fast Refresh behavior.
- Do not commit credentials or backend secrets.
- Add comments only when intent or a non-obvious constraint would otherwise be unclear.

## Documentation conventions

Use [README.md](README.md) for project setup and primary usage.

Use `docs/` for longer-lived implementation or operational documentation:

- `docs/architecture.md` for system structure and data flow;
- `docs/development.md` for setup and verification.

Update directly related documentation when behavior or configuration changes. Exported hooks and utilities should use TSDoc comments when their purpose or contract is not apparent from the name and types.

Do not document implementation details that tests or linting can verify, and avoid duplicating command or configuration documentation across several files.

## Verification

Run both checks before submitting changes:

```bash
npm run lint
npm run build
```

For form or API changes, verify:

- validation behavior;
- the request method and URL;
- the JSON payload;
- success reset/alert behavior;
- 4xx/5xx and network error handling.

For Docker or nginx changes, build and start the Compose service and verify `http://localhost:8086`.
