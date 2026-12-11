# Fat Unc Studios

The Fat Unc Studios site — a single static page served at
[fatuncstudios.com](https://fatuncstudios.com).

Split out of the `my-portfolia` portfolio repo (where it lived at
`/fat-unc-studios`) so it can own its own domain.

## Stack

- SvelteKit 2 / Svelte 5 (runes), TypeScript
- Tailwind CSS 4 (most of the page is hand-written scoped CSS; Tailwind is only
  loaded via `src/routes/layout.css`)
- `@sveltejs/adapter-static` — prerendered to `build/`, no server

## Develop

```sh
npm install
npm run dev
```

## Build

```sh
npm run build     # -> build/
npm run preview
```

Other scripts: `npm run check` (svelte-check), `npm run lint`
(prettier + eslint), `npm run format`.

## Layout

| Path                                      | What                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| `src/routes/+page.svelte`                 | the whole studio page (hero, manifesto, rates, gear, booking, contact) |
| `src/routes/+layout.svelte`               | studio header/nav, fonts, CSS custom properties                        |
| `src/routes/+layout.js`                   | `prerender = true`                                                     |
| `src/lib/data/studio.ts`                  | all copy, rates, gear and the booking config                           |
| `src/lib/components/ContactMe.svelte`     | mailto-based contact form (no backend)                                 |
| `src/lib/components/SEO.svelte`           | title + description tags                                               |
| `src/lib/actions/intersectionObserver.ts` | scroll-reveal action                                                   |
| `static/CNAME`                            | `fatuncstudios.com` — required for the GitHub Pages custom domain      |

## Booking

Booking is a hosted third-party page (Cal.com) because the site is static and
has nowhere to keep Google API credentials. Everything is configured in the
`booking` object at the bottom of `src/lib/data/studio.ts`; the full setup is in
[`docs/studio-booking-setup.md`](docs/studio-booking-setup.md).

## Deploy

Push to `main`. `.github/workflows/deploy.yml` runs `npm ci && npm run build`
and publishes `build/` to GitHub Pages. Pages must be set to the **GitHub
Actions** build type with `fatuncstudios.com` as the custom domain.
