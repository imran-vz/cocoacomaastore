---
name: verify
summary: Verify runtime changes with the project checks, disposable-PostgreSQL integration tests, and the running app.
---

# Verify runtime changes

1. Run the static checks and unit tests (lint, typecheck, Vitest):

   ```sh
   pnpm check
   ```

2. Run the integration tests against a disposable PostgreSQL container, never a shared `DATABASE_URL`. Use the image from `dev.compose.yml` on a random loopback port, and always remove the container afterwards:

   ```sh
   container=$(docker run -d --rm -e POSTGRES_PASSWORD=password -p 127.0.0.1::5432 postgres:17.6-alpine)
   trap 'docker rm -f "$container" >/dev/null' EXIT
   port=$(docker port "$container" 5432/tcp | head -1 | sed 's/.*://')
   until docker exec "$container" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
   TEST_DATABASE_URL="postgresql://postgres:password@127.0.0.1:$port/cocoacomaa_test" pnpm test:integration
   ```

   The runner requires a loopback host and the exact database name `cocoacomaa_test`. It creates that database through the container's default `postgres` database, pushes the schema, runs `*.integration.test.ts`, and drops it again.

3. For UI changes, start `pnpm dev` against a local database (see the README's fresh local setup), sign in, and exercise the affected screen: the changed flow, its empty and error states, and both narrow and wide layouts.

Do not substitute unit tests or typecheck for the runtime observation in steps 2 and 3 when the change touches the database or the UI.
