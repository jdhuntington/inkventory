# Inkventory

A fountain pen, ink, and paper tracking web app. Single Go binary with embedded React frontend and SQLite database.

## Architecture

- **Backend:** Go 1.23, `net/http` standard library router, SQLite via `modernc.org/sqlite` (pure Go, no CGO)
- **Frontend:** React 19 + TypeScript 5.7, Vite 6, TailwindCSS 4, React Router 7
- **UI components:** [Catalyst UI Kit](https://tailwindui.com/templates/catalyst) (Tailwind UI) — components live in `frontend/src/catalyst/`. Reference kit at `/Users/jedediah/projects/reference/catalyst-ui-kit/typescript/`
- **Auth:** Token-based, credentials via environment variables
- **Database:** Single SQLite file with WAL mode, foreign keys enabled

## Project structure

```
main.go                          # Entry point, embeds frontend/dist/
internal/api/                    # HTTP handlers & routing
internal/db/                     # Database layer, migrations, models
frontend/src/pages/              # React page components
frontend/src/components/         # Shared React components
frontend/src/catalyst/           # Catalyst UI Kit components
frontend/src/types.ts            # TypeScript interfaces
frontend/src/api.ts              # API client
```

## Development

```bash
# Frontend dev server (hot reload)
cd frontend && npm run dev

# Backend (separate terminal)
INKVENTORY_USER=admin INKVENTORY_PASS=password go run .

# Type-check frontend
cd frontend && npx tsc --noEmit
```

## Build & deploy

```bash
# Build Linux binary (includes frontend assets)
make deploy

# Copy to server & restart
scp inkventory-linux-amd64 yourhost:/tmp/
ssh yourhost 'sudo cp /tmp/inkventory-linux-amd64 /usr/local/bin/inkventory && sudo systemctl restart inkventory'
```

The frontend is embedded into the Go binary via `//go:embed frontend/dist/*`. You must run `cd frontend && npm run build` (or `make frontend`) before `go build` for the binary to include current frontend code.

## Database migrations

Migrations run automatically on startup in `internal/db/db.go` `migrate()`. Tables use `CREATE TABLE IF NOT EXISTS`. New columns are added with `ALTER TABLE ADD COLUMN` — errors are ignored since SQLite errors on duplicate columns, making it idempotent. No migration framework; just append new statements.

## Deployment details

- Binary: `/usr/local/bin/inkventory`
- Database: `/var/lib/inkventory/inkventory.db`
- Config: `/etc/default/inkventory` (INKVENTORY_USER, INKVENTORY_PASS)
- Service: `inkventory.service` (systemd)
- Default port: 9003 (production), 8080 (dev)

## Key conventions

- Go JSON tags use camelCase (`json:"penId"`)
- All tables use `TEXT NOT NULL DEFAULT ''` for optional string fields
- Fills with `cleaned_at = ''` are "active" (currently inked)
- Photos are stored as BLOBs in SQLite, associated via entity_type/entity_id
- Pens and inks have an optional `line` field for product lines (e.g., Pilot > Iroshizuku > Kon-Peki)
