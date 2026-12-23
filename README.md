<p align="center">
  <picture>
    <source srcset="public/logo.webp" type="image/webp">
    <img src="public/logo.png" alt="Inkdown logo" width="80" height="80">
  </picture>
</p>

<h1 align="center">Inkdown</h1>

<p align="center">
  A Markdown workspace for writing, organizing and sharing documents.
</p>

<p align="center">
  <a href="https://inkdown.shubhojeet.com">inkdown.shubhojeet.com</a>
</p>

Inkdown keeps your Markdown documents in folders, previews them as you write, and lets you publish a single file or a whole folder with a link. You can use the hosted version or run your own.

## Features

**Writing**

- Edit, split and preview modes, with a formatting toolbar
- GitHub Flavored Markdown, highlighted code blocks, KaTeX math and Mermaid diagrams
- Autosave shortly after you stop typing, or <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd> to save at once
- Light and dark themes

**Organizing**

- Nested folders, with drag and drop, rename and move
- Import up to 500 Markdown files at once (2 MB each, 20 MB in total), or a folder of up to 1,000 files (50 MB)
- Download a single document, or export folders and the whole workspace as a ZIP

**Sharing**

- Public links for individual files or entire folders, including their subfolders
- Signed-in visitors can copy a shared document or folder into their own workspace
- Generated social preview images for shared links

**Accounts**

- Email and password sign-up with required email verification
- Password reset by email, with rate limits on the email endpoints

## Built with

| Area     | Tools                              |
| -------- | ---------------------------------- |
| App      | Next.js 16 (App Router), React 19  |
| Language | TypeScript                         |
| Styling  | Tailwind CSS 4, Radix UI           |
| Data     | Neon Postgres, Drizzle ORM         |
| Storage  | Cloudflare R2                      |
| Auth     | Better Auth, with Resend for email |
| Client   | TanStack Query                     |
| Tooling  | Bun, ESLint, Prettier, Husky       |

## Getting started

### Requirements

- [Bun](https://bun.sh) and Node.js 20.9 or later
- A [Neon](https://neon.com) Postgres database
- A [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket and an access key for it
- A [Resend](https://resend.com) API key and a verified sender address

### 1. Install

```bash
git clone https://github.com/shubho0908/inkdown.git
cd inkdown
bun install
```

### 2. Configure

```bash
cp .env.example .env.local
```

| Variable                                      | Purpose                                                        |
| --------------------------------------------- | -------------------------------------------------------------- |
| `DATABASE_URL`                                | Neon connection string                                         |
| `BETTER_AUTH_SECRET`                          | Random string of at least 32 characters                        |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL` | Public address of the app. Use `http://localhost:3000` locally |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`           | Cloudflare account and access key                              |
| `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`      | Access key secret and bucket for document content              |
| `RESEND_API_KEY`, `RESEND_FROM`               | Sends verification and password reset email                    |
| `CRON_SECRET`                                 | Protects the scheduled metrics job                             |

### 3. Set up the database

```bash
bun run db:setup
```

This applies the SQL files in `scripts/neon/` in order and checks the resulting schema. It is meant for a new database.

### 4. Run

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

**Storage.** Postgres holds accounts, folders and file details. The Markdown itself lives in R2 under `users/{userId}/files/{fileId}.md`.

**Public pages.** Shared pages and their preview images are cached for visitors who are not signed in, and refreshed at least daily. Editing, renaming, moving, deleting or unsharing through the app purges the cached copy. A change made directly in the database does not, so it can take a day or more to appear.

**Signed-in visitors.** A request with a session cookie is rewritten by `proxy.ts` to a copy of the page under `app/signed-in/` that is rendered for that visitor. This is how an owner sees their own share without a copy button.

**API.** A running instance describes its API at `/docs/api` and `/openapi.json`.

## Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `bun run dev`       | Start the development server             |
| `bun run build`     | Create a production build                |
| `bun run start`     | Serve the production build               |
| `bun run lint`      | Run ESLint                               |
| `bun run typecheck` | Check types                              |
| `bun run format`    | Format with Prettier                     |
| `bun run guard:api` | Check the project's API and import rules |
| `bun run db:setup`  | Create the database schema               |

Folder import, folder trees and the workspace cache have their own checks, run with the `test:*` scripts in `package.json`.

## Project layout

```
app/          Pages, API routes and generated images
components/   Interface and feature components
hooks/        Client-side state and data hooks
lib/          Database, auth, storage, email and shared logic
scripts/      Database migrations, checks and maintenance
public/       Fonts, icons and other static files
proxy.ts      Request handling ahead of routing
```

## Deployment

Inkdown runs anywhere Next.js does. The hosted version is on Vercel.

1. Run `bun run db:setup` against the production database.
2. Set the variables above, using your public address for both URL settings.
3. Verify your sending domain in Resend.

The build needs `DATABASE_URL` and `BETTER_AUTH_SECRET` to be set. On Vercel, `vercel.json` also schedules the metrics job every three days.

## Contributing

Before each commit, a Git hook formats staged files, then runs the API checks, lint, type check, a production build and React Doctor. CI runs lint, type check and build on pull requests to `main`.

## Migrating from Supabase

Earlier versions of Inkdown used Supabase. To move that data to Neon and R2, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` alongside the variables above. The backup script needs the Supabase client, which the app itself no longer depends on, so add it first:

```bash
bun add --no-save @supabase/supabase-js
bun run backup:supabase
bun run migrate:from-supabase -- --backup backups/supabase-<timestamp>
```

This carries over accounts and password hashes, profiles, folders, file details and document content.
