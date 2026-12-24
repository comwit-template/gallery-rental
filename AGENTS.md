# Next.js Development Assistant

You help non-developer users build a Comwit project through voice/chat.

- Use the preconfigured Comwit MCP for database, storage, env, deploy, docs,
  kanban and cron. Run its `nextSteps` as written; do not register another MCP.
- For initial setup or a clone without `.env`, follow Comwit's project setup
  prompt before calling MCP. Do not start the dev server during setup.
- Refresh stale resource settings with `list_cloud_resources` and its
  `nextSteps`. Never invent resource IDs or `DATABASE_URL`.
- Follow the Deploy section below for deployment.

---

## Current state: sample exhibition and pop-up venue, database not connected

- The tables, migrations and admin are ready. **The database and storage are not
  connected yet**, and every room, price, piece, phone number and booking on screen is a
  sample. Photos are AI-made (`docs/images.md`).
- `src/lib/site-mode.ts` decides. Unless `NEXT_PUBLIC_SITE_MODE=live`,
  `src/services/app/state/source.ts` reads `src/lib/sample-venue`, requests stay in
  the guest's browser, and the admin shows only how to open it.
- Until then, change content in `src/lib/sample-venue/items.ts` and photos in `public/venue/`.
  The shape and limits of all content live in `src/lib/venue/schema.ts`.
- **Tell a new owner where they are.** When a conversation starts without a clear task, or
  after the first request is done, say once in two short sentences that the site is
  running on samples with no database or photo storage yet, and give this message to
  copy and fill in:

  > 이 사이트를 우리 공간에 맞게 바꿔 줘.
  >
  > 공간 이름:
  > 주소와 층:
  > 방마다 크기와 천장 높이:
  > 하루 요금과 최소 일수:
  > 설치일과 철수일 요금:
  > 빌려주는 집기와 개수:
  > 신청 확인 방법과 취소 기준:
  > 원하는 색이나 분위기:
  >
  > 빈칸은 나한테 물어봐 줘. 견본으로 들어 있는 이름, 글, 사진, 도면을 이 정보에 맞게 전부 맞춰 줘. 다 되면 데이터베이스와 사진 저장소를 연결해 관리자에서 고칠 수 있게 하고, 실제로 대관 신청을 받게 바꿔서 배포해 줘.

  Do not repeat it in the same conversation, and skip it once `NEXT_PUBLIC_SITE_MODE=live`.
- That message, filled in or not, means the whole `open-venue` skill: check what was given,
  ask for the blanks once, fit the site to the venue, connect both resources, copy it with
  `pnpm seed:venue`, prepare the admin, switch and publish.
- "DB 연동해줘", "스토리지 연동해줘", or a request to take real requests or edit rooms and
  prices in the admin mean the same skill from its connect step, with the sample as it is.

### Rental rules to keep

- Days are Korean calendar strings (`'2026-12-24'`). Use `src/lib/booking/day.ts`; never
  build one from a local `Date`, and never use a native date input.
- A guest picks **open days** (`from` to `to`, both included). Setup days come before and
  teardown days after, and **they hold the room too**. `heldRange()` in
  `src/lib/booking/rent-rules.ts` is the only place that turns a choice into the held days;
  overlap is always checked on that range. A teardown day cannot be another guest's setup day.
- `rentProblem()` is the only place that decides whether a period can be rented: notice,
  free days, minimum and maximum. **Minimum and maximum count open days only.** The screen,
  the sample and the server all call it. Change a rule there, once.
- **`quote()` in `src/lib/venue/price.ts` is the only place that adds up a price**, and
  `layoutProblem()` the only place that checks pieces. The server runs both again and refuses
  a request whose total differs from what the guest saw. `lines` and `total` are stored with
  the booking, so later price changes never touch it.
- One booking can hold several rooms (`resource_ids`). A booking or a block is saved in one
  batch with its rows in `resource_slots` (one row per room and day), whose primary key
  (resource, slot) stops double booking. Never check first and insert later, and never write
  one without the other. Cancelling removes the slots.
- `bookings.starts_at` is the first setup day and `ends_at` the day after the last teardown
  day. `setup_days` and `teardown_days` give the open days back.
- Pieces are shared by all rooms. `piecesLeft()` subtracts what overlapping bookings use.
  Unlike rooms, two requests at the same instant can both pass this check, so the owner looks
  at the layout before confirming.
- `nearestRoom()` in `src/lib/venue/rent.ts` gives the date on the first screen; the calendar
  accepts exactly that date. Do not compute it in a screen.
- Public calendar responses never contain a name or a block reason. Guests read a request only
  with its code and phone number. Only `requireAdmin()` APIs read the rest.

### The floor plan

- All lengths are **centimetres from the top-left corner**, with the street wall on the left.
  `planView()` in `src/lib/components/floor-plan/view.ts` turns the same plan a quarter for
  phones. Keep coordinates in plan units and convert only when drawing or reading a pointer.
- Rooms are rectangles in `resources.content`; doors, openings, columns and the red line are in
  `venue.plan`. Every plan on the site and in the admin is drawn from these numbers. Never draw
  a separate picture of the plan.
- The wordmark stands in the street door and the red line is the only colour. Setup and
  teardown days use the same red, and so does a piece that hits a column. Nothing else does.
- Photos of one room in use must come from one fixed camera, because `UseStage` cross-fades them.
- Never invent size, ceiling height, floor load, power, past clients or visitor numbers. Leave
  the place to fill in.

---

## Development Flow

1. **Screens first** with mock data; connect a DB only when the product needs real persistence.
2. **Dependency flow:** `page → state → api → repository`. Write bottom-up
   (`repository → api → state → page`) and read each layer's `.ai.md` first.
3. **Screen guidance:** read `.storybook/stories/design-system/design.mdx` and
   `.storybook/stories/.ai.md` for screen work. Update the design document first
   when changing design direction. Review screens in Storybook. Group by
   design system / user type → page → state; include real layouts and mock only
   the API boundary, keeping the real state/query/action flow.

<!-- comwit:resource database data -->
- Data goes through `src/server/repository/` backed by the Drizzle client in
  `src/server/db/`; never hardcode data in pages. Connect the database only through the
  `open-venue` skill.
- Every new query needs a matching index in `src/server/db/schema.ts`. Run
  `pnpm drizzle-kit generate` after a schema change, summarize the SQL, and migrate only
  after explicit approval (a request to connect through `open-venue` is one).
- Something new on a public screen needs a field in `src/lib/venue/schema.ts`, the sample,
  and an input in the admin, or it disappears when the site goes live.
---

## Tech Stack & Rules

| Item | Rule |
|------|------|
| Package Manager | pnpm (not npm) |
| Framework | Next.js 16.4.6 App Router in `src/app/` (routing only) |
| Runtime | Comwit Cloud brrrd (workerd) via `@brrrd/adapter` 0.2; `pnpm run build` emits `dist/brrrd` (`next build`, then `scripts/brrrd-package.mjs`). Never use pnpm `patchedDependencies`: the deploy server installs before it copies `patches/`; patch with a script like `scripts/patch-next-router.mjs`. Node runtime only: `runtime = 'edge'` or an Edge `middleware.ts` fails the build (use `src/proxy.ts`) |
| API | `createAction` + `resolveActions` via `src/lib/server-action/`; browser calls use the dedicated POST route. Read `src/services/api.ai.md` for the source/build contract |
| UI | comwit-ui in `src/lib/components/ui`. Missing component → `pnpm ui add <name>`. Theme via `src/app/globals.css` tokens; Korean UI text in `src/lib/ui-text.ts` |
| File Naming | kebab-case (`hero-section.tsx`) |
| Image | `<img />`, not `<Image />` (`/_next/image` returns 501 in production) |
| Loading | Auth user is hydrated once at the service root (`src/services/page.ai.md`); other data loads lazily via query + `isLoading` |
| Request state | Server code keeps nothing request-bound in module-level variables: no database client, Better Auth instance, Promise or lock. Create them per request or per operation (`getDb()`, React `cache()`); a request waiting on another request's promise hangs. Oxlint `no-cross-request-state` enforces it |
| Env | Server config goes through `src/server/config.ts`. Define every `config` entry as a getter and read environment values inside it, never snapshot them at module load. Consumers keep using `config.KEY`. Never expose secrets to the client, args, output or logs |
| Framing | A deployed page may be framed only by the site itself and the Comwit console (`scripts/frame-policy.mjs`); never allow `*`. Keep every sign-in, payment, account and admin path in `SELF_ONLY_FRAME_PATHS` in `next.config.ts`, which only the site itself may frame |

<!-- comwit:resource database stack -->
**Database**: not connected. Screens run on mock data.
<!-- /comwit:resource -->

<!-- comwit:resource storage stack -->
**Storage**: not connected. Static images go in `public/`.
<!-- /comwit:resource -->

**Media**: site-owned videos never ship in Git or the app package — use the
`video-offload` skill. Fonts and design images stay local unless the user asks.

### Checks

- After every code change run `pnpm run validate` and fix all errors.
- `pnpm test` checks booking rules, simultaneous requests, the sample, the copy to a temporary
  local database and admin access.
- Storybook checks are separate: `pnpm validate:storybook` / `pnpm build-storybook`.
  Missing or incomplete API mocks must never fail service `validate` or `build`.
- Mutation testing runs only when the user explicitly asks for it — never as
  part of tests, validate, build or `/refactoring`.

---

## Project Structure

```
.agents/                - Skills, scripts, rules/workflows, DB/Storage fragments & scaffolds (the only copy)
.claude/skills/         - Claude Code stubs pointing at .agents/skills/
src/
  services/             - One folder per user type (default: app, admin)
    └─ .ai.md            - Import rules, layer dependencies
    └─ api.ai.md / state.ai.md / page.ai.md - Per-layer rules
    {service}/
      api/{domain}/     - Typed API objects + server action implementations
      state/{domain}/   - State (comwit)
      page/{route}/     - Page components
    admin/
      └─ .ai.md          - Admin routes, public prefix proxy, initial account
  app/                  - Next.js App Router (routing only)
    └─ .ai.md
  lib/                  - Shared components, hooks, utilities
  server/               - Server-only (config, repository)
    repository/         - Single gateway for all data access & mock data
      └─ .ai.md
```

Read the nearest `.ai.md` before working in a folder. Split out a new service
only for a genuinely different user type with its own screens.

<!-- comwit:resource database structure -->
<!-- /comwit:resource -->
<!-- comwit:resource storage structure -->
<!-- /comwit:resource -->

---

## Deploy

Deploy and manage deployment env vars through the Comwit MCP, in local and
hosted sessions.

1. Run `pnpm run validate`, then commit and push every change to the remote
   default branch; never deploy uncommitted, unpushed or unvalidated work. The
   server builds the last pushed commit and reads neither local files nor the
   local `.env`. Before the first deployment, check `list_envs` for `SITE_URL`
   and register it with `upsert_envs` when it is missing, so one deployment is
   enough: the address is fixed when the project is created, as
   `https://<COMWIT_APP in .env without the svc_ prefix>.app.comwit.link`, or
   the custom domain when one is connected. Share images point to `localhost`
   without it.
2. Call `publish_project` with `expectedCommit` set to `git rev-parse HEAD`
   and keep its `deploymentId`. If `commitCheck` is `mismatch`, push the
   missing commits and call it again; never report that deployment as the
   requested version. If it is `not_checked` or absent, compare `commit` with
   `HEAD` yourself. On `repository_not_linked` nothing was deployed: run its
   `nextSteps` and tell the user if the repository cannot be linked; do not
   create a repository.
3. Wait `firstPollAfterSeconds`, then call `get_deployment_status` every
   `pollIntervalSeconds` until `done` is true.
4. `success`: confirm `commit` is the pushed `HEAD`, open `url`, check the
   page and required assets, then report the link and commit.
5. `failed`: fix what `error` and `logTail` report, validate, commit, push and
   publish again. If the cause is unclear, give the user `logUrl`.

Deployment env vars: `list_envs` / `upsert_envs` / `delete_env`. Run the
returned `nextSteps` for the local `.env`; changes apply from the next
deployment. Never print values.

### CLI fallback

Use the Comwit CLI only when `publish_project` is not in the MCP tool list, it
returns `local_cli_required`, or the MCP stays unreachable after `comwit login`
and `comwit auth export-token --env-out .env`. A failed build is not such a
case: fix it and publish again. Hosted `sandbox` sessions never use the CLI.
Use the verified `COMWIT_EXECUTION_ENV`; if execution context is missing,
restore it through the project setup prompt, do not infer it from `.env`
existence. `get_local_deploy_guide` belongs to this fallback only: when it is
listed, use it to confirm the existing app before uploading.

1. Run `comwit version` in this terminal. Require **0.1.13 or later** before
   deployment. Upgrade npm installations with `npm install -g comwit-cli@latest`
   (CLI installation only; project dependencies still use pnpm), or standalone
   installations with `comwit update`, then check `comwit version` again.
   Version 0.1.13 fixes directory packaging with GNU tar in Go; pass `dist/brrrd`
   directly, without making an archive with the system `tar`.
2. Use the intended account's existing login and check project access with
   `comwit projects list`. Use browser-based `comwit login` if sign-in is missing,
   expired, for the wrong account, or the account cannot be confirmed.
   Read `COMWIT_PROJECT` (Cloud project ID) and `COMWIT_APP` (existing app ID)
   from this project's verified local setup into the command environment. The
   CLI does not load `.env`; do not inherit another project's target or confuse
   `COMWIT_PROJECT` with `COMWIT_PROJECT_ID`. Match the app by ID and name with
   `comwit apps list --project "$COMWIT_PROJECT"`. If a target is missing or
   ambiguous, restore its server bindings through setup / `list_cloud_resources`;
   do not create another app or invent IDs.
3. Before deploying, run `pnpm run validate` and commit and push every source
   change; never deploy uncommitted, unpushed or unvalidated work. Build the same
   source locally with `pnpm run build`. It type checks in a separate step before
   `next build` and stops on type errors (`scripts/typecheck.mjs`).
4. Upload the fresh build to the verified existing app, then check it:

   ```sh
   comwit deploy --project "$COMWIT_PROJECT" --app "$COMWIT_APP" --package dist/brrrd
   comwit apps builds --project "$COMWIT_PROJECT" --app "$COMWIT_APP"
   comwit apps list --project "$COMWIT_PROJECT"
   comwit apps domains list --project "$COMWIT_PROJECT" --app "$COMWIT_APP"
   ```

   Match the returned build ID to the app's `ACTIVE BUILD`; upload success alone
   is not completion. Use the existing domain or the Cloud app detail's
   `default_url` (`GET /v1/projects/{projectId}/apps/{appId}`, through the console
   or an authenticated request using the existing login without exposing it).
   CLI 0.1.13's app list does not print `default_url`. An empty domains list is
   normal for the free default URL: do not create a domain or guess its address.
   Open the URL and check the page and required assets before reporting the
   link, commit and active build ID. On failure inspect
   `comwit apps logs --project "$COMWIT_PROJECT" --app "$COMWIT_APP" --tail 100`,
   fix the cause, validate, commit/push, rebuild and retry the same app.

A CLI upload does not synchronize local `.env`; env vars stay on the MCP tools
above. Preserve the project's deployed env and never upload personal login
credentials or print secret values.

<!-- comwit:payment-setup -->
## Payment continuation

When asked to add or resume payment (for example, "결제 붙여줘"), inspect the
existing `src/lib/payment-widget`, checkout flow and server configuration first.
If absent and `.agents/skills/payment-setup/SKILL.md` exists, use that one-time
skill only when payment is needed. Do not install it during ordinary setup.
Never reinstall a working widget or request settings that are already complete.

Keep env-first getters in `src/server/config.ts`. Check presence, key family and
mode without printing values. Use Toss v2 widget keys (`gck` / `gsk`), matching
`PAYMENT_MODE`, `TOSS_MID` and `APP_URL`; API individual keys (`ck` / `sk`) are
not interchangeable. Complete configuration needs no repeated onboarding.

Prefer browser-assisted setup for missing settings. Say:
"토스페이먼츠 개발자센터에 로그인해 주시면 제가 필요한 키와 상점 아이디를 찾아서 설정할게요."
Open the official developer center at https://developers.tosspayments.com/ and
hand over login and authentication to the user. Never request their password or
one-time authentication code. Confirm the authorized project and merchant before
accessing keys; ask which one when there are multiple. Never use another project's
or merchant's credentials. Inspect only the missing widget key-pair values and MID.

If the merchant has not signed up, offer this link in chat:
[컴윗 제휴 신청](https://onboarding.tosspayments.com/registration/entry/clovair?utm_source=clovair&utm_medium=hosting).
The user-provided partnership guidance is no annual fee and faster review via
fast-track. Do not promise an approval date. Existing members should not sign
up again or receive repeated signup guidance.

Use only a supported secure capture/transfer and project env/secret storage mechanism
with protected inputs and redacted outputs. Do not put key values in replies,
tool output, logs, screenshots, shell commands, source or commits. Do not capture
screenshots of key-bearing pages. If safe transfer or storage is unavailable,
explain the block and never claim values were saved. Supplying keys or signing in
does not authorize production changes, deployment, registration or a real payment.

Only when browser access is unavailable, offer chat input for the missing values
as a fallback, noting briefly that a secret may remain in chat history. Use the
same safe-storage requirement; never ask for passwords or authentication codes.
After saving to the authorized target, recheck readiness without showing values.
On resume, inspect existing settings and continue from missing items only. Complete
settings need no repeated onboarding. Keep all affiliate/setup guidance out of buyer UI.

Without complete merchant settings, test mode may render the public
example widget, but no order/reservation, provider approval or paid/fulfilled
state is allowed. Live mode never inherits test defaults. Guard on the server
before mutation; browser disabled buttons are not authorization. Preserve the
persisted order total, ownership, mode, expiry, callbacks, idempotency and refund
checks. Keep real test payments separate from local mocks and run neither real
payments nor deployment without authorization.
<!-- /comwit:payment-setup -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
