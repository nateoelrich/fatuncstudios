# Fat Unc Studios — booking setup

The site is statically generated (`@sveltejs/adapter-static`), so there is no
server to hold Google API credentials and no way to write to a calendar from
our own code. Booking therefore runs through a **hosted booking page** that the
site links to or iframes. Cal.com is the provider we settled on, because a free
Google account only allows a single Google Calendar appointment schedule and we
need two independently bookable things.

All wiring lives in the `booking` object at the bottom of
`src/lib/data/studio.ts`.

The studio account is **`nate@fatuncstudios.com`** (Google Workspace on
fatuncstudios.com). This replaced `nate.oelrich@gmail.com`, which is now only
the *personal portfolio* address — it is still used by
`src/lib/data/social-links.ts` for the portfolio footer and must not be changed
to the studio address.

## Current state

- `provider` is `'cal'` and `calHandle` is `'fatuncstudios'`, so `bookingIsLive`
  is **`true`** and the page already renders the inline-iframe calendar toggle
  rather than the mailto fallback.
- `https://cal.com/fatuncstudios` returns **200** — the handle is claimed, with
  the profile name "Nathaniel Oelrich".
- `https://cal.com/fatuncstudios/rehearsal` and `.../production` both return
  **404**. **No event types exist yet**, so both booking cards currently iframe
  a 404 page.

So the remaining work is **entirely on Cal.com's side**, not in this repo: move
the Cal.com account onto the Workspace email, connect that account's Google
Calendar, and create the two event types. No further code change is needed once
those slugs exist.

## Moving the Cal.com account to the Workspace email

The `fatuncstudios` handle is already claimed by the account that signed up on
the personal Gmail. **Change the email on that existing account** — do not
create a second account, which would leave the handle stranded on the first one.

Both are editable in **Settings → My account → Profile**
(<https://app.cal.com/settings/my-account/profile>), per
<https://cal.com/help/my-account/profile-settings>:

- *Email addresses*: "Your **Primary** email is where Cal.com sends booking
  emails and the address you sign in with." Click **Add email**, confirm the
  verification link, then **Make primary**. "When you change your primary
  email, Cal.com sends a verification link to the new address and only switches
  once you confirm it. You may be asked for your password."
- *Username*: "Changing it changes all your booking links, so update any links
  you've already shared." We are **not** changing it — `fatuncstudios` stays.
- *Connected accounts*: if the account was created with "Continue with Google"
  on the personal Gmail, that identity is listed here. **Set a password before
  disconnecting it**, or there is no way left to sign in — the docs note "If you
  haven't set a password yet, you're asked to create one first."

Changing the primary email does not touch the Google Calendar app connection;
calendars are managed separately under **Settings → My account → Calendars**.

## The two calendars

Two bookable things, on **separate Google Calendars** so availability doesn't
collide:

| Calendar | What it's for | Who has to be free |
| --- | --- | --- |
| `Rehearsal` | Band or solo rehearsal; we supply the backline | The room |
| `Production` | Tracking / production time with Nate | The room **and** Nate |

Create both under `nate@fatuncstudios.com` in Google Calendar first.

## Cal.com setup

Cal.com's current UI calls event types **Links**, with tabs *Basics*,
*Booking form*, *Availability*, and *Limits & buffers*.

1. **Settings → My account → Calendars** → **Add calendar** → **Google
   Calendar** → **Install**, and sign in as `nate@fatuncstudios.com`
   (<https://cal.com/help/quick-start/calendar>).
2. Under that connection, tick **Check for conflicts** on *both* `Rehearsal`
   and `Production`. Busy time on either then blocks both booking pages, which
   is what stops the room being double-booked.
3. Create two Links with these exact slugs (they're what the site builds its
   URLs from, via `BookingOption.eventSlug`):
   - `rehearsal`
   - `production`
4. For each Link:
   - **Basics → Add to calendar**: point `rehearsal` at the `Rehearsal`
     calendar and `production` at the `Production` calendar.
   - **Availability**: its own schedule (the room's hours for rehearsal; the
     hours Nate can actually engineer for production). Leave **Check for
     conflicts** on **Account** so both calendars keep applying; switching it
     to **Link** would narrow it to one calendar and reintroduce the
     double-booking hole.
   - **Booking form**: add questions for band name, headcount, and what gear
     they're bringing.
   - **Limits & buffers**: duration, before/after buffers (load-in and
     teardown), and minimum notice.

## How the URLs are built

```ts
// src/lib/data/studio.ts
bookingUrlFor(option)      // https://cal.com/<calHandle>/<eventSlug>
bookingEmbedUrlFor(option) // ...+ /embed?embed=&theme=dark
bookingIsLive              // provider === 'cal' && calHandle !== ''
```

The embed URL shape matters. Cal.com enters embed mode from the **`/embed` path
segment** plus an **`embed=`** query param carrying the embed namespace (empty
for a single embed) — that is what Cal.com's own `embed.js` constructs. A
`?embed=true` query param on the normal booking URL does **not** work: the
server-rendered page still reports `isEmbed: false` and renders with full
Cal.com site chrome inside the iframe.

Cal.com sends no `X-Frame-Options` and no CSP `frame-ancestors` on these pages,
so a plain iframe is allowed and we do not need to load their embed script.

Rendering logic is in the `#book` section of
`src/routes/+page.svelte`: if `bookingIsLive`, show the
inline-iframe toggle; otherwise show the prefilled mailto fallback plus a
"calendar link coming soon" note.

## Workspace-specific notes

- A Workspace admin can restrict which third-party OAuth apps reach Calendar
  data (**Admin console → Security → API controls**). The documented default is
  "Allow users to access any third-party apps", so Cal.com's OAuth should just
  work; if it is ever refused, allowlist Cal.com there as **Trusted**.
  See <https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data>.
- Nothing about the embed depends on the account being Workspace rather than
  Gmail. The booking page is public and requires no viewer login.

## Contact form

`src/lib/components/ContactMe.svelte` is also mailto-based for the same reason —
no backend. It composes a prefilled message and opens the visitor's own mail
app; nothing is submitted from the page. It takes `email`, `heading`, `blurb`,
`subjectPrefix`, and a `topics` list, and inherits the studio CSS variables
when rendered inside the studio layout (with the same palette hardcoded as
fallbacks, so it's reusable on the portfolio side too). On the studio page it is
passed `studioInfo.contact.email`, i.e. the Workspace address.

## If we ever move off Cal.com

`booking.provider` still accepts `'google'`, and as of Dec 2026 that is a
genuinely live option rather than a worse one. Two earlier claims in this doc
were wrong and are corrected here:

- **Multiple booking pages.** A personal Google account *or* Workspace
  **Business Starter** is capped at a single booking page — but Business
  Standard and above lift that, which is what we need for two independently
  bookable things. Premium tiers also add email reminders, availability checks
  across multiple calendars, appointment schedules on secondary calendars, and
  **payments for appointments** (i.e. deposits).
  See <https://support.google.com/calendar/answer/16287038>.
- **Iframing.** Google *officially supports* embedding these pages. Calendar →
  hover a booking page → **Options → Sharing options → Website embed** gives
  either an **Inline booking page** iframe (editable width/height) or a
  **Button with popup**. So the old "wants link-out buttons" advice was wrong.
  See <https://support.google.com/calendar/answer/10733297>.

The cost of switching is **Business Standard at $14/user/month annual**
(verified at <https://workspace.google.com/pricing>) versus Cal.com's free tier
— about $168/yr to drop a third-party dependency and gain deposit-taking.
Defensible once the studio is booking real sessions; hard to justify purely to
avoid Cal.com. Business Standard's 2 TB/user (vs Starter's 30 GB pooled) is a
second argument, since client stems and rough mixes fill 30 GB quickly.

The **Button with popup** variant is worth considering whichever provider we
land on: the current inline iframe hard-codes `height: 620px` (720px under
768px), which is the usual mobile pain point with embedded booking pages.

A read-only Google Calendar embed (Settings → *Integrate calendar* → "Embed
code") remains the option if we only want to **display** availability without
taking bookings through it.

Writing bookings from our own code (Calendar API + service account) is a
different matter and still blocked by architecture, not by Workspace: the
private key can never ship to the browser, so it needs a server-side context —
a serverless function or an Apps Script web app. Not worth building for one
person with two bookable things.
