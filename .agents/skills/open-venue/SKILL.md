---
name: open-venue
description: Turn the sample exhibition and pop-up venue site into the owner's own rental site. Fits the name, wordmark, colors, copy, floor plan, rooms, daily prices, setup and teardown days, pieces to lend, photos, contact details, tab titles and share image to the venue, connects database and storage, copies the rooms, prices, questions, venue details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their venue details, asks to fit the site to their gallery, pop-up space or another space rented by the day, connect a database or storage ("DB 연동해줘"), receive real rental requests, edit rooms, prices, the floor plan, pieces or photos in the admin, or asks why the admin does not open or a request was not received.
---

# Open the venue

The tables, migrations and admin already exist; only the database and storage are
not connected. What guests see now is a sample from `src/lib/sample-venue`, and
rental requests stay in their own browser. This skill makes that sample the owner's
venue, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with venue details, or "우리 공간에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:venue` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-venue/items.ts`. Note what is filled in, what is blank and what still
   says 베이컨트, VACANT or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark (up to 12 letters), a floor plan or each room's
   width and depth with where the street door, openings and columns are, daily price by weekday,
   shortest and longest number of open days, how many setup and teardown days are allowed and what
   they cost, each piece with its size, count and price, measured ceiling height, floor load and
   power, phone number, refund terms, map link, owner and business number, a logo and photos if they
   have any, rentals already promised elsewhere, and the admin email and password (step 9). Do not
   ask again for what was given. If the owner says to decide or leaves something open, keep the
   sample there and list it at the end. Keep working on what is already known.
3. **Fit the site to the venue.** Change every place in the table below, then open the
   home, `/rooms`, `/uses`, `/pieces`, `/plan`, `/price`, `/reserve` and `/location` at 1440px and
   390px, and check one total by hand. `pnpm vitest run tests/sample-venue.test.ts` catches rooms
   that overlap, layouts that hit a column and missing photos.
   `grep -rniE "베이컨트|vacant" src public docs/brand` must find only the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the venue.** Run `pnpm seed:venue`. It uploads the photos and registers the
   rooms, prices, questions and venue details. The sample bookings are made
   up, so they are not copied: every day starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken days.** Block every rental already promised elsewhere, with its setup and
   teardown days, and repairs in 관리자 → 요금과 막기. **Do not switch to live while a day already
   promised elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the plan and the calendar with
   what you checked in step 3 (or the sample). Send one request with a few pieces, open it in
   관리자 → 대관 신청, compare the plan and the total with the owner's price list, confirm it,
   cancel it and delete it. Check that the days before setup and after teardown stay open. Run
   `pnpm run validate` and `pnpm test`, commit, push, publish and open the live site.

## What to change for the venue

Use only what the owner gave. Never invent size, ceiling height, floor load, power, past
clients, visitor numbers or reviews; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Wordmark, Korean name, first-screen text, contact, address, business number | `venue` in `src/lib/sample-venue/items.ts`. The wordmark stretches to fill the street door |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Floor plan | `venue.plan` and each room's `place`, in centimetres from the top-left with **the street wall on the left**. Turn the owner's drawing until the street door is on the left. Neighbouring rooms share the same wall number. `openings` cut walls, `columns` are centre points, `walk` is the red line from the door through the openings to the date, `note` is an empty corner outside the rooms for the date. With `note: null` the date shows on phones and on the calendar only |
| Rooms: daily price, minimum and maximum open days | `rooms` in `items.ts`. `rates` runs from Sunday to Saturday. One room is fine. The first one is nearest the street |
| Setup and teardown, notice, months ahead | `booking` in `venue`. `setupPercent: 50` is half the daily price, `0` is free. `maxSetup: 0` hides setup days |
| Pieces | `pieces`: real width, depth and height, count, price, `per: 'rent'` once or `'day'` for every open day. `price: 0` reads as included. An empty list hides the plan tool on the home; then also remove `/pieces` and `/plan` from `menu.ts` and `tab-bar.tsx` |
| Ways to use | `uses`: one 4:5 photo of the empty room and one per use from the same camera. Arrange `layout` on `/plan`, copy the address, and turn `plan=` into the list. After moving walls or columns, redo every layout |
| Closed days | `closures`. `12-25` repeats every year, `2027-02-07` is that day only. Ask for 설날 and 추석: they move each year |
| Refund terms, price note, measurements, house rules | `refunds`, `priceNote`, `specs`, `guides` |
| What guests are asked | `questions` in the same file |
| Another space rented by the day | `grep -rnE "전시|팝업|대관|집기" src/services src/app src/lib/sample-venue`. Prices and periods work as they are |
| Colors | The `:root` block under "베이컨트 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more. `--pencil` is the one accent |
| Wordmark font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-draft` |
| Photos | `public/venue/`, with a 640px copy named `-s`. Room photos 3:2, uses 4:5, pieces 1:1, street 3:2. `window` and `mobileWindow` are the photos inside the plan: pick the shape of the free area of the room, which turns sideways on phones. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html` (it holds a copy of the plan), open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:venue` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "공간 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: rooms, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day cannot be picked | Check in this order: closed days, the room's weekdays, 요금과 막기, whether setup, the minimum open days and teardown all fit in a row, then the notice days. With several rooms, every room must be free. |
| A piece cannot be placed or sent | It is outside the chosen rooms, on a column, or used by an overlapping rental. |
| "그 사이 요금이 바뀌었어요" | The guest opened the page before a price changed. Reloading shows the new total. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, measurements and prices the owner did not give.
- The live site looks like the one just checked, except that every day not blocked is open.
  Give the full admin address and say where things are: 대관 신청 to look at the layout and confirm,
  요금과 막기 for single-day prices, repairs and rentals taken by phone, 방과 요금 for prices and
  room photos, 공간 정보와 도면 for the plan, setup and teardown, pieces and every text.
- A request is not a confirmed rental. Nobody is notified automatically. The owner opens 대관 신청,
  confirms, and calls or texts the guest with how to pay. There is no online payment.
- Rentals taken by phone or on another service are not synced. Block those days right away.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-venue` to change a live site. Use the admin.
- Do not delete `src/lib/sample-venue` or `public/venue`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
