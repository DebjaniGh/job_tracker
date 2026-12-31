# Job Tracker – Frontend

A React + TypeScript kanban board for tracking job applications. Jobs are stored by the FastAPI backend (see `../backend/README.md`). The board has three columns (**Applied**, **Interview**, **Offer**), and you move a job between them by dragging its card.

Built with Vite, React 19, TypeScript and [TanStack Query](https://tanstack.com/query).

## Getting started

1. Start the backend first (from `../backend`): `uvicorn app.main:app --reload`. It serves on `http://localhost:8000`.
2. Create `frontend/.env` with the API address:
   ```
   VITE_API_URL=http://localhost:8000
   ```
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```

| Script | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server with hot reload. |
| `npm run build` | Type-checks (`tsc -b`) and builds for production into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs ESLint. |

## How the files fit together

```
main.tsx ─► App.tsx ─► Board.tsx ─► BoardColumn.tsx
              │            │
              └────────────┴─► api/jobs.ts ─► backend (VITE_API_URL)
                  types.ts is shared by all of them
```

| File | What it does |
|---|---|
| `src/main.tsx` | Entry point. Mounts the app inside the TanStack Query provider. |
| `src/App.tsx` | Fetches the job list with `useQuery` (key `["jobs"]`) and shows loading and error states. Passes the jobs to `Board`. |
| `src/Board.tsx` | The board. Holds the "add job" form, the add and move mutations, and the drag-and-drop handlers. Renders one `BoardColumn` per status. |
| `src/BoardColumn.tsx` | One column. Shows its title, job count and cards. Cards are draggable, and the column accepts drops. |
| `src/api/jobs.ts` | Functions that call the backend: `fetchJobs`, `createJob`, `updateJobStatus`, `deleteJob`. They throw if the response is not OK. |
| `src/types.ts` | Shared types: `Job`, `JobInput`, `JobStatus` (`"applied" \| "interview" \| "offer"`) and `BoardCol`. |
| `.env` | Holds `VITE_API_URL`. |

## How it works

- **Loading data**: `App` calls `fetchJobs` through `useQuery`. The result is cached under the key `["jobs"]`.
- **Adding a job**: `useMutation` calls `createJob`. On success the `["jobs"]` cache is invalidated, so the list refetches by itself.
- **Moving a job** (drag and drop):
  1. Dragging a card stores its id in the drag event (`handleDragStart`).
  2. A column allows the drop (`handleDragOver`), then `handleDrop` looks up the job. If it was dropped on a different column, it calls the `moveJob` mutation.
  3. The update is **optimistic**. `onMutate` writes the new status straight into the cache, so the card moves immediately. If the server request fails, `onError` restores the saved copy and the card jumps back. `onSettled` refetches from the server either way.

## Backend calls used

| Action | Request |
|---|---|
| List jobs | `GET /jobs` |
| Add a job | `POST /jobs` |
| Move a job | `PATCH /jobs/{id}/status` with `{ "status": ... }` |
| Delete a job | `DELETE /jobs/{id}` (the API function exists, but the UI has no delete button yet) |

The backend must allow requests from the Vite dev origin (`http://localhost:5173`) through CORS.

## Linting

ESLint is configured in `eslint.config.js` with `typescript-eslint`, `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`. For stricter, type-aware rules, see the [typescript-eslint docs](https://typescript-eslint.io/getting-started/typed-linting).
