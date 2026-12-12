# Booking setup — quick steps

Paused for now. Pick this up when you want booking live on the site.

Full detail and the Cal.com fallback are in `studio-booking-setup.md`.
This file is just the checklist.

---

## Before you start

Sign in to Google Calendar as **nate@fatuncstudios.com**.

Check the avatar top-right says that address, not your personal Gmail. The
personal account is capped at one booking page and will silently fail.

---

## 1. Calendars — done ✅

`Rehearsal` and `Production` already exist.

---

## 2. Create the Rehearsal schedule

In Google Calendar:

1. **Create** (top-left red button) → **Appointment schedule**
   - Not "Event". Not "New calendar".
2. **Title**: `Rehearsal`
3. **Appointment duration**: how long one slot is (e.g. 2 hours)
4. **General availability**: set the bookable blocks — e.g. Mon–Thu 6pm–10pm,
   Sat 12pm–8pm. Only these times can be booked.
5. **Calendars** section:
   - Set the schedule's calendar to **Rehearsal**
   - Tick **Check calendars for availability**
   - Select **both** `Rehearsal` and `Production` ← this is what stops
     double-booking the room
6. **Booked appointment settings**: buffer time (load-in/teardown) and minimum
   lead time
7. **Next** → **Booking form** → add questions:
   - Band name
   - How many people
   - What gear you're bringing
8. **Save**

---

## 3. Create the Production schedule

Same as step 2, with these changes:

- **Title**: `Production`
- Schedule's calendar → **Production**
- Narrower hours — only when you can actually engineer
- Still tick **both** calendars under *Check calendars for availability*

---

## 4. Get the two embed links

For each booking page:

1. Hover it in Calendar → **Options** → **Sharing options**
2. **Website embed** → **Inline booking page** → **a single booking page**
3. Copy the iframe's **`src`** value

**Check you have the right link:**

| Looks like | Verdict |
| --- | --- |
| `.../calendar/appointments/schedules/AcZssZ...` | ✅ correct |
| `.../calendar/embed?src=...` | ❌ read-only calendar, can't book |
| `calendar.app.google/...` | ❌ won't load in an iframe |

---

## 5. Turn it on

Paste each link into `src/lib/data/studio.ts`:

```ts
googleScheduleUrl: 'https://calendar.google.com/calendar/appointments/schedules/...'
```

- `rehearsal` option → Rehearsal link
- `production` option → Production link

Both must be filled — the site stays on the email fallback until then.

Then commit and push. The site rebuilds and booking is live.

---

## Notes

- **Visitors book without leaving the site.** The embed is a working booking
  widget, not a display — they pick a slot, fill the form, and it writes to
  your calendar.
- **Google's widget is light-themed** and has no theme option, so it will look
  light inside the dark page. If that bothers you, the **Button with popup**
  variant (same Sharing options menu) keeps your styling and opens the booker
  in an overlay.
- **Deposits** are possible (Payments & cancellation policy, needs Stripe).
  Probably skip for rehearsal — it works against "pay what you can".
- Two schedules need **Business Standard**, which you have.
