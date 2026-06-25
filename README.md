# sysShow

`sysShow` is a Vite + React dashboard for `sysDetector`.

It connects to the `sysDetector-server` HTTP API and displays service health,
process monitor rules, tracked processes, file-system events, realtime log panels,
and a lightweight activity trend.

## API dependency

Start `sysDetector-server` first. By default sysShow reads:

```bash
http://127.0.0.1:19090
```

Override the API base URL with:

```bash
cp .env.example .env.local
# edit VITE_SYSDETECTOR_API_BASE if needed
```

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Connected sysDetector routes

- `GET /api/v1/health`
- `GET /api/v1/proc/configs`
- `GET /api/v1/proc/tracked`
- `GET /api/v1/fs/configs`
- `GET /api/v1/fs/events`
- `POST /api/v1/proc/{id}/start`
- `POST /api/v1/proc/{id}/stop`

## Realtime refresh

The dashboard polls the sysDetector API every 3 seconds by default. Override it
with `VITE_SYSDETECTOR_REFRESH_MS` in `.env.local`.

## Project structure

- `src/api` - sysDetector HTTP API client
- `src/hooks` - realtime dashboard data hooks
- `src/types` - shared TypeScript contracts
- `src/utils` - API-to-UI transformers
- `src/components` - reusable visual components
- `src/pages` - top-level dashboard views
