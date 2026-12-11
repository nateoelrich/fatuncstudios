# Fat Unc Studios — booking setup

The site is statically generated (`@sveltejs/adapter-static`), so there is no
server to hold Google API credentials and no way to write to a calendar from
our own code. Booking therefore runs through a **hosted booking page** that the
site links to or iframes.

**Primary provider: Google Calendar appointment schedules**, on the Workspace
account for fatuncstudios.com. **Fallback: Cal.com** (`cal.com/fatuncstudios`),
kept wired up in the code because Google only allows two booking pages on
Business Standard and above — see [Step 0](#step-0-confirm-the-workspace-tier-first)
before doing anything else.

All wiring lives in the `booking` object at the bottom of
`src/lib/data/studio.ts`.

The studio account is **`nate@fatuncstudios.com`** (Google Workspace on
fatuncstudios.com). This replaced `nate.oelrich@gmail.com`, which is now only
the *personal portfolio* address — it is still used by
`src/lib/data/social-links.ts` for the portfolio footer and must not be changed
to the studio address.

## Current state

- `provider` is `'google'`, and both options' `googleScheduleUrl` are empty
  strings, so `bookingIsLive` is **`false`** and the page renders the prefilled
  mailto fallback plus a "calendar link coming soon" note. That is the correct
  state until the two appointment schedules exist — an empty iframe would be
  worse than an email link.
- Nothing is live on Cal.com either: the handle `fatuncstudios` is claimed
  (200) but `cal.com/fatuncstudios/rehearsal` and `.../production` both 404 —
  the event types were never created. So there is no working integration being
  replaced here.

The remaining work is **entirely in Google Calendar**, plus pasting two URLs
into `studio.ts`.

## Step 0: confirm the Workspace tier first

Everything below assumes **two** booking pages. That is a paid-tier feature:

> Personal Google Account or Workspace **Business Starter**: "you can create a
> single booking page."

Multiple appointment schedules require Google One Premium, Workspace
Individual, **Business Standard** or Plus, Enterprise Standard or Plus,
Education, or Nonprofits
(<https://support.google.com/calendar/answer/16287038>). Workspace Frontline,
Essentials, and discontinued older subscriptions **can't create appointment
schedules at all**.

So check before you build anything:

1. Open the Admin console as `nate@fatuncstudios.com`:
   **Menu → Billing → Subscriptions**, i.e.
   <https://admin.google.com/ac/billing/subscriptions>.
2. The subscription row shows the **edition name**. Click the subscription to
   see the payment plan (Flexible vs Annual/Fixed-Term).
   See <https://knowledge.workspace.google.com/admin/billing/which-edition-and-payment-plan-do-i-have>.
3. Read the edition literally:
   - **Business Standard / Business Plus / Enterprise** → proceed.
   - **Business Starter** → **stop.** One booking page only, and the
     double-booking protection below (*Check calendars for availability*) is
     also a premium feature. Either upgrade (Business Standard is
     $14/user/month on the annual plan, verified at
     <https://workspace.google.com/pricing>) or set
     `booking.provider = 'cal'` in `src/lib/data/studio.ts` and follow the
     [Cal.com fallback](#calcom-fallback-if-the-tier-is-business-starter)
     section instead. Nothing else in the repo has to change.

Requires the Billing management privilege on the account, which the account
that bought the subscription has.

## The two calendars

Two bookable things, on **separate calendars** so each writes somewhere
sensible and availability can be reasoned about:

| Calendar | What it's for | Who has to be free |
| --- | --- | --- |
| `Rehearsal` | Band or solo rehearsal; we supply the backline | The room |
| `Production` | Tracking / production time with Nate | The room **and** Nate |

Create both under `nate@fatuncstudios.com` in Google Calendar before creating
the schedules. Putting a schedule on a *secondary* calendar (anything other
than the account's own primary calendar) is itself a Business Standard-and-above
feature, per the premium feature list above — another reason Step 0 comes first.

## Google Calendar setup

Do this twice, once per session type. In Google Calendar on desktop:

1. **Create → Appointment schedule.** Name it exactly `Rehearsal` for the first
   and `Production Time` for the second (the name shows on the booking page;
   it does not have to match anything in the code).
2. **Step 1 — "Bookable appointment schedule" panel.** Set appointment
   duration, and the general availability windows (the days/hours the room is
   open for rehearsal; the narrower hours Nate can actually engineer for
   production).
3. **Calendars section (same panel):**
   - *"Select a primary or secondary calendar for your appointments"* — point
     `Rehearsal` at the `Rehearsal` calendar and `Production Time` at the
     `Production` calendar.
   - Tick **"Check calendars for availability"** and select **both** the
     `Rehearsal` and `Production` calendars. See
     [double-booking](#how-the-two-schedules-avoid-double-booking-the-room)
     below — this is the setting that matters most.
4. **Booked appointment settings (same panel):**
   - **Buffer time** — "Add time between appointments on your calendar."
     Use this for load-in/teardown; rehearsal wants the bigger buffer.
   - **Scheduling window** — "The maximum time in advance others can schedule"
     and "the minimum lead time you require." Minimum notice is what stops
     someone booking the room for twenty minutes from now.
   Settings quoted from <https://support.google.com/calendar/answer/10729749>.
5. **Click Next → Step 2, "booking page settings".**
   - **Booking form** — first name, last name, and email are required and
     always present. Add custom questions for:
     - *Band / project name*
     - *How many people are coming* (headcount — the room has a limit)
     - *What gear are you bringing* (so we know what's already set up vs what
       they're hauling in)
   - Optionally turn on automatic **email reminders** (premium, included on
     Standard).
6. **Save.**
7. **Copy the embed URL.** Hover the booking page in the Calendar sidebar →
   **Options → Sharing options → Website embed → Inline booking page**, then
   take the **`src` value out of the generated `<iframe>`**. It looks like:

   ```
   https://calendar.google.com/calendar/appointments/schedules/AcZssZ...?gv=true
   ```

   If the account is eligible for multiple booking pages, this dialog first
   asks whether to embed *all* booking pages or *a single* booking page — pick
   **a single booking page**, once per schedule. (Google's own note: "If your
   account isn't eligible to create multiple appointment schedules, you won't
   get the option to choose between all booking pages or a single booking
   page" — a useful second confirmation of the tier.)
   See <https://support.google.com/calendar/answer/10733297>.
8. **Paste each URL into `src/lib/data/studio.ts`**, into the matching option's
   `googleScheduleUrl`:

   ```ts
   { id: 'rehearsal',  googleScheduleUrl: 'https://calendar.google.com/calendar/appointments/schedules/...' }
   { id: 'production', googleScheduleUrl: 'https://calendar.google.com/calendar/appointments/schedules/...' }
   ```

   `bookingIsLive` flips to `true` only when **both** are filled, so the page
   stays on the mailto fallback through a half-finished setup rather than
   iframing one empty card. Then `npm run build` and confirm the cards show
   "SEE OPEN TIMES" instead of "EMAIL TO BOOK".

### Don't paste the short link

Google also offers a short link (**hover the booking page → Copy link**),
which looks like `https://calendar.app.google/<code>`. **It cannot be
iframed.** Verified by request: the short link answers `302` to the long
`calendar.google.com/calendar/appointments/schedules/<id>` URL *and* sends
`X-Frame-Options: SAMEORIGIN`, so the browser refuses to frame it — the card
would render an empty box. The long URL sends no `X-Frame-Options` and no CSP
`frame-ancestors`, which is why the plain iframe works without loading any
Google script. Use the short link for Instagram bios, not for `studio.ts`.

## How the two schedules avoid double-booking the room

This is the whole reason for two calendars, so get it right.

The setting is **"Check calendars for availability"**, in **Step 1** of the
appointment schedule editor, in the **Calendars** section — the same block
where you choose which calendar the bookings get written to. Google's wording:
"To avoid schedule conflicts, select **Check calendars for availability**"
(<https://support.google.com/calendar/answer/10729749>). Any event on a ticked
calendar removes the overlapping slots from the booking page.

**Tick both `Rehearsal` and `Production` on both schedules.** Then:

- A booked rehearsal writes to `Rehearsal`, which the production schedule is
  watching, so that time disappears from the production booking page.
- A booked production session writes to `Production`, which the rehearsal
  schedule is watching, so that time disappears from the rehearsal booking
  page.
- Nate's own blocking events (gigs, day job, holidays) can go on either
  calendar — or a third one, as long as it's also ticked on both schedules.

Checking availability **across multiple calendars** is listed as a premium
appointment-schedule feature
(<https://support.google.com/calendar/answer/16287038>). On a free/Starter
account each schedule can only self-check, which would leave the room
double-bookable — the second reason Step 0 is blocking.

## Deposits and payments — worth it?

"Accept payments for appointments" is a premium feature and needs a **Stripe**
account connected, configured under **"Payments & cancellation policy"** in
the schedule editor (<https://support.google.com/calendar/answer/10729749>).

Nate's call, but: rehearsal is "pay what you can", so charging at booking
fights the whole premise — leave payments **off** there. A small deposit on
*production time* is more defensible, since that's a block of Nate's own day
that a no-show wastes. Recommendation: ship without payments, and revisit only
if no-shows actually become a problem. It also drags Stripe fees and a refund
policy into a studio that currently has neither.

## How the URLs are built

```ts
// src/lib/data/studio.ts
bookingIsLive              // google: every option has a googleScheduleUrl
                           // cal:    calHandle !== ''
bookingUrlFor(option)      // google: option.googleScheduleUrl (verbatim)
                           // cal:    https://cal.com/<calHandle>/<eventSlug>
bookingEmbedUrlFor(option) // google: same URL + ?gv=true
                           // cal:    ...+ /embed?embed=&theme=dark
```

Google appointment-schedule URLs are **not composable**. Cal.com's are
`handle` + `slug`, which is why `BookingOption.eventSlug` exists; Google's are
opaque server-generated IDs that only the Calendar UI can hand you, so each
option carries its own full URL in `googleScheduleUrl`.

On `?gv=true`: that is what Google's *Website embed → Inline booking page*
snippet emits, and it is what the code appends. Measured against a real
appointment-schedule page, the plain URL and the `?gv=true` URL return **200
with byte-identical server HTML** (bar nonces and timestamps), so `gv` is
consumed client-side; it is appended to match Google's own output rather than
because the server needs it. Either form loads in the iframe.

Google exposes **no theme parameter** for these pages — the embed renders in
Google's own light UI inside our dark page. Cal.com's `theme=dark` has no
equivalent. If that clash looks bad, the fix is presentational (a light card
around the iframe), or switch to Google's **Button with popup** variant.

Rendering logic is in the `#book` section of `src/routes/+page.svelte`: if
`bookingIsLive`, show the inline-iframe toggle ("SEE OPEN TIMES"); otherwise
show the prefilled mailto fallback plus the "calendar link coming soon" note.
The iframe hard-codes `height: 620px` (720px under 768px), which is the usual
mobile pain point with embedded booking pages — Google's **Button with popup**
would sidestep it if it bites.

## Cal.com fallback (if the tier is Business Starter)

Kept documented and kept in the code. To use it, set
`booking.provider = 'cal'` in `src/lib/data/studio.ts` — `calHandle` is still
`'fatuncstudios'` and both options still carry their `eventSlug`, so the URLs
build themselves once the event types exist.

Cal.com's free tier allows as many event types as we need, which is exactly the
limit Business Starter imposes.

### Moving the Cal.com account to the Workspace email

The `fatuncstudios` handle is already claimed by the account that signed up on
the personal Gmail. **Change the email on that existing account** — do not
create a second account, which would leave the handle stranded on the first one.

Both are editable in **Settings → My account → Profile**
(<https://app.cal.com/settings/my-account/profile>), per
<https://cal.com/help/my-account/profile-settings>:

- *Email addresses*: "Your **Primary** email is where Cal.com sends booking
  emails and the address you sign in with." Click **Add email**, confirm the
  verification link, then **Make primary**.
- *Username*: "Changing it changes all your booking links." We are **not**
  changing it — `fatuncstudios` stays.
- *Connected accounts*: if the account was created with "Continue with Google"
  on the personal Gmail, that identity is listed here. **Set a password before
  disconnecting it**, or there is no way left to sign in.

Changing the primary email does not touch the Google Calendar app connection;
calendars are managed separately under **Settings → My account → Calendars**.

### Cal.com setup

Cal.com's current UI calls event types **Links**, with tabs *Basics*,
*Booking form*, *Availability*, and *Limits & buffers*.

1. **Settings → My account → Calendars** → **Add calendar** → **Google
   Calendar** → **Install**, and sign in as `nate@fatuncstudios.com`
   (<https://cal.com/help/quick-start/calendar>).
2. Under that connection, tick **Check for conflicts** on *both* `Rehearsal`
   and `Production`. Busy time on either then blocks both booking pages — the
   Cal.com equivalent of "Check calendars for availability".
3. Create two Links with these exact slugs, which are what
   `BookingOption.eventSlug` expects: `rehearsal` and `production`.
4. For each Link:
   - **Basics → Add to calendar**: point `rehearsal` at the `Rehearsal`
     calendar and `production` at the `Production` calendar.
   - **Availability**: its own schedule. Leave **Check for conflicts** on
     **Account** so both calendars keep applying; switching it to **Link**
     narrows it to one calendar and reintroduces the double-booking hole.
   - **Booking form**: band name, headcount, gear.
   - **Limits & buffers**: duration, before/after buffers, minimum notice.

The Cal.com embed URL shape is deliberate: embed mode comes from the **`/embed`
path segment** plus an **`embed=`** query param carrying the embed namespace
(empty for a single embed) — what Cal.com's own `embed.js` constructs. A
`?embed=true` query param on the normal booking URL does **not** work: the
server-rendered page still reports `isEmbed: false` and renders with full
Cal.com site chrome inside the iframe. Verified empirically; don't "simplify"
it away.

## Workspace-specific notes

- A Workspace admin can restrict which third-party OAuth apps reach Calendar
  data (**Admin console → Security → API controls**). The documented default is
  "Allow users to access any third-party apps", so Cal.com's OAuth should just
  work; if it is ever refused, allowlist Cal.com there as **Trusted**.
  See <https://knowledge.workspace.google.com/admin/apps/control-which-apps-access-google-workspace-data>.
- Google booking pages are public: "anyone with the link can view your booking
  page, profile photo, and account name"
  (<https://support.google.com/calendar/answer/10733297>). No viewer login, and
  nothing about the embed depends on Workspace vs Gmail — only the *number of*
  booking pages does.
- Business Standard's 2 TB/user (vs Starter's 30 GB pooled) is a second
  argument for the upgrade, since client stems and rough mixes fill 30 GB fast.

## Other Google Calendar options we are not using

- A read-only Google Calendar embed (Settings → *Integrate calendar* → "Embed
  code") is the option if we only want to **display** availability without
  taking bookings. See <https://support.google.com/calendar/answer/41207>.
- Writing bookings from our own code (Calendar API + service account) is
  blocked by architecture, not by Workspace: the private key can never ship to
  the browser, so it needs a server-side context — a serverless function or an
  Apps Script web app. Not worth building for one person with two bookable
  things.

## Contact form

`src/lib/components/ContactMe.svelte` is also mailto-based for the same reason —
no backend. It composes a prefilled message and opens the visitor's own mail
app; nothing is submitted from the page. It takes `email`, `heading`, `blurb`,
`subjectPrefix`, and a `topics` list, and inherits the studio CSS variables
when rendered inside the studio layout (with the same palette hardcoded as
fallbacks, so it's reusable on the portfolio side too). On the studio page it is
passed `studioInfo.contact.email`, i.e. the Workspace address.

## Verified vs unconfirmed

**Verified at Google's own docs** (URLs cited inline): the tier split on
multiple booking pages and the premium feature list (answer/16287038); the
appointment-schedule setting names and which step each lives on
(answer/10729749); the *Options → Sharing options → Website embed → Inline
booking page / Button with popup* path and the all-vs-single booking page
choice (answer/10733297); the Admin console billing path and URL
(knowledge.workspace.google.com); Business Standard pricing
(workspace.google.com/pricing).

**Verified by request against a live appointment-schedule page**: long schedule
URLs send no `X-Frame-Options` and no CSP `frame-ancestors`; `?gv=true` changes
nothing in the server response; `calendar.app.google` short links 302 to the
long URL but send `X-Frame-Options: SAMEORIGIN` and therefore cannot be
iframed.

**Not confirmed** (no studio schedule exists yet to test against, and no login
was used): that Google's generated snippet for *this* account emits exactly
`?gv=true` and nothing else — Google's help pages never print the literal
snippet, so trust whatever the Calendar UI hands you over the shape documented
here, and if it differs, paste Google's `src` verbatim into
`googleScheduleUrl`. Also unconfirmed: the actual subscription edition on
fatuncstudios.com (Step 0), and how the light Google booking UI reads inside
the dark studio page.
