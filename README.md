# Task Manager — Offline-First React Native App

A team task manager built for the Senior React Native take-home assessment. Tasks are created, filtered, and completed fully offline; changes sync to Supabase and reconcile automatically when connectivity returns.

## 1. Setup

```bash
# install dependencies
npm install

# iOS only
cd ios && pod install && cd ..

# environment variables — create a .env file (see below)
```

**Environment variables** (`.env`, not committed):
```
SUPABASE_URL=<your project URL>
SUPABASE_ANON_KEY=<your anon key>
```
No secrets are hardcoded — config is read at runtime via `react-native-dotenv` / `@env`.

**Run:**
```bash
npx expo run:ios     # or run:android
```
> WatermelonDB requires native modules, so this project needs a development build — it will not run inside Expo Go.

## 2. Backend — Supabase Schema & Seed Data

Two tables, `categories` and `tasks`.

```sql
create table categories (
  id text primary key,       -- text, not uuid — see "Persistence" note below
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table tasks (
  id text primary key,
  title text not null,
  description text,
  category_id text references categories(id),
  status text not null,        -- 'open' | 'done'
  priority text not null,      -- 'low' | 'medium' | 'high'
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

**Why `id` is `text`, not `uuid`:** task/category ids are generated on-device by WatermelonDB at creation time (so records exist and are usable fully offline, before ever touching the server). WatermelonDB's generated ids aren't in Postgres `uuid` format, so the column is typed `text` and the same id is used as the row's identity on both sides — no separate id-mapping table needed.

**Seed data:** 3 categories (Work, Personal, Errands) and 10 tasks distributed across them, inserted via the Supabase SQL editor / table UI for local testing.

**Row Level Security:** the brief doesn't require authentication, so RLS is left open for this assessment (or scoped to a single assumed user). In production this would be scoped via `auth.uid()` per row.

## 3. Architecture

```
View (screens)
   │  dispatches only — no queries, no filtering logic
   ▼
Redux Toolkit (thunks + store)
   │  calls repository functions, holds UI-facing state
   ▼
Repository layer (taskRepository / categoryRepository)
   │  all WatermelonDB queries — filter, sort, search live here
   ▼
WatermelonDB (SQLite) ── source of truth ── Sync Engine ── Supabase
```

- **Views** only dispatch Redux thunks (`fetchTasks`, `toggleComplete`, `toggleStar`, etc.) and render whatever's in the store. No screen ever imports WatermelonDB or filters an array in the render tree.
- **Redux** owns UI-facing state (`items`, `filters`, `loading`, `syncing`) and re-fetches from the repository after any mutation or sync — it is a cache of the local DB, not a second source of truth.
- **Repositories** are the only place `Q.where()` / `Q.sortBy()` queries are built. Screens pass a plain filter object (`{ queries: [{ key, value }], sortBy }`); the repository translates that into the actual query.
- **Sync engine** is independent of both — it reads/writes through the same repositories, never through Redux.

## 4. Sync Strategy

**Trigger points** (one manager component, mounted once at the app root — never called from individual screens):
- App launch
- Network reconnect (offline → online transition, via `NetInfo`)
- App returning to foreground

**Flow**, on every `runSync()` call:
1. **Push categories**, then **push tasks** — every locally dirty (unsynced) row is sent up first.
2. **Pull categories**, then **pull tasks** — anything changed on the server since `lastSyncedAt` is fetched down.
3. `lastSyncedAt` is updated once, at the end, and stored via `AsyncStorage`.

Push runs before pull so that, in the common case, a device's own pending edits are already resolved by the time it starts pulling — pull then mostly just picks up genuinely new remote changes.

**Conflict resolution — last-write-wins, per record:**
- Compare `updatedAt` on the local row vs. the current server row.
- Whichever is newer wins the *whole record*; equal timestamps favor the server (keeps resolution deterministic — no possibility of two devices both "winning" and looping pushes at each other).
- Applied identically on both push (is my local edit newer than what's on the server right now?) and pull (did the server change while I also have an unsynced local edit?) via one shared `resolveConflict()` function.

**Conflict scenario walkthrough** (task, edited on two "sides"):
1. Device A is offline. User edits a task's title locally → local row marked dirty, `updatedAt` set to now.
2. Meanwhile the same task's `status` is changed directly on the server (simulating a teammate's edit).
3. Device A reconnects, `runSync()` fires. `pushTasks()` finds the dirty row, fetches the server's current version, and compares `updatedAt`.
4. Whichever edit happened later wins the entire record — either the local title edit is pushed and stored, or it's discarded and the server's version (including the status change) overwrites local.
5. Either outcome, the local-only `starred` flag is untouched, because sync code never reads or writes that field.

**Second scenario handled:** task deleted locally while offline (marked `pendingDelete` + dirty) — on next sync, a `DELETE` is sent to Supabase; the local row is only permanently removed once that delete succeeds, so an offline delete isn't lost if the sync fails mid-flight.

## 5. Local-Field Preservation (`starred`)

`starred` is local-only by construction, not by a runtime guard:
- It has no corresponding column on the Supabase `tasks` table at all.
- Every function that writes server data into a local record (`insertFromServer`, `overwriteFromServer`) simply never mentions `starred` in the fields it sets.

Tested by: creating a task, starring it locally, then forcing a server-driven overwrite of that same row (simulating a remote change) and asserting the local `starred` value is unchanged afterward.

## 6. Persistence Choice — WatermelonDB

**Chosen over the alternatives:**
- **Raw SQLite** — would require hand-writing a query/mapping layer for every model; WatermelonDB gives schema-based models and a query builder (`Q.where`, `Q.sortBy`) out of the box, which is directly usable for the repository-layer requirement.
- **Realm** — comparable offline-first capability, but a heavier setup and steeper learning curve than justified by the assessment's time budget.
- **WatermelonDB** — built on SQLite under the hood, designed for offline-first apps, model/schema-based querying instead of raw row access, and a large enough ecosystem/community to move fast within the time constraints.

## 7. State Management — Redux Toolkit

Local WatermelonDB is the actual source of truth; Redux is a **cache of query results**, not a parallel store of the same data. Screens dispatch thunks, thunks call the repository and put the result in the store, screens render the store. This keeps a strict one-way flow and enforces the repository-layer separation requirement structurally (a screen literally cannot filter tasks itself — it never has direct DB access).

Optimistic updates (task completion) are written to the local DB first and reflected in Redux state immediately, before any network call. If that edit later loses a sync conflict, the same overwrite-from-server mechanism used for regular conflicts naturally reverts it — no separate rollback code path was needed.

## 8. Testing Approach

Minimum 4 tests, covering:
1. **Sync/merge logic** — `starred` survives a server-driven overwrite (see section 5)
2. **Repository filter/sort logic** — `getFilteredTasks()` returns correct results for category/status/priority combinations and respects `sortBy`
3. **Conflict resolver** — `resolveConflict()` picks the correct winner given local/remote timestamp pairs, including the tie-breaks-to-remote case
4. **Search debounce** — the 300ms debounce timer fires once for rapid keystrokes, not once per keystroke

## 9. Known Limitations

- **Conflict resolution is whole-record, not per-field** — if two different fields are edited concurrently on two devices, one edit is fully discarded rather than merged. Chosen for scope/time; a per-field merge would be the next iteration.
- **Category sync skips conflict resolution** — local always wins by default and re-pushes on the next cycle. Acceptable given categories are low-frequency, low-conflict edits and the assessment weights task sync correctness far higher.
- **Sync does one network round trip per dirty row** (a `select` to check for conflicts, then an `upsert`/`delete`) rather than batching. Fine at seed-data scale; would be the first thing to fix at 10,000+ rows — batch the conflict-check into a single `select .in('id', [...])` and batch writes.
- **No authentication** — RLS is left open per the "no login required" reading of the brief; see section 2.

## 10. What I'd Do Differently With Another Week

- Per-field merge for conflict resolution instead of whole-record last-write-wins
- Batch sync network calls to avoid the N+1 pattern noted above
- Extend the pending-delete/offline-safety pattern to categories, not just tasks
- Add a visible conflict log/history in the UI for debugging sync issues during the demo

## 11. AI Usage

AI (Claude) was used throughout for: initial architecture planning and requirement breakdown, generating first drafts of the repository/sync-engine/Redux layers, and debugging two conflict-resolution logic bugs (an inverted `isSynced` condition in the pull functions, and a copy-paste error calling the wrong repository's `markSynced`). Schema/field decisions (e.g., dropping several sync-bookkeeping columns down to just `is_dirty` and `pending_delete`, and switching Supabase's `id` column from `uuid` to `text`) were made after questioning the AI's initial, more complex suggestions. All conflict-resolution logic was reviewed line-by-line before being accepted, since correctness there is the assessment's highest-weighted criterion.
