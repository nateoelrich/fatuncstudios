# Print collateral

Not part of the website build — nothing in here is served from
fatuncstudios.com. It lives in the repo so the flyer can be regenerated
instead of being re-laid-out by hand every time a rate or a phone number
changes.

```
./build-flyer.sh
```

writes both sheets — each one 8.5×11in, borderless, printed by headless
Chrome from `flyer.html.tmpl`:

| | |
|---|---|
| `fat-unc-studios-flyer.pdf` | Black field. The website's own look. |
| `fat-unc-studios-flyer-light.pdf` | White paper, for long runs or a low cartridge. |

Measured over the rendered page, the light sheet lays down **15% ink against
the dark sheet's 80%** — roughly a fifth as much. The saving is almost
entirely the two solid fills the dark sheet spends on decoration: the
full-bleed black field and the red footer band. Neither carries information,
so the light sheet drops the field and demotes the band to a rule, and keeps
every word, rule and highlight.

The QR mark is identical on both and is left alone — it's the densest thing
on either page and also the whole point of the page. Both sheets were
decoded from their own rendered output to confirm they still scan.

## Files

| | |
|---|---|
| `flyer.html.tmpl` | The layout, shared by both sheets. Edit this, not the PDFs. |
| `theme-light.css` | Colour-only overrides for the light sheet. No layout in here. |
| `assets/fat-unc-qr.jpg` | The circular QR mark. Encodes `https://qr.link/QI6yRT`. |
| `assets/fonts-inline.css` | Bebas Neue / Barlow Condensed / Rubik, base64'd. |
| `fat-unc-studios-flyer*.pdf` | The outputs. Committed so they can be handed to a printer without a build. |

The template's `__FONTS__`, `__QR__` and `__THEME__` placeholders are filled
in at build time, which keeps the ~2MB of base64 out of the file you actually
edit. Both sheets come from that one template, so copy only has to change
once; `__THEME__` is empty for the dark sheet and carries `theme-light.css`
for the light one. The
generated HTML lands in `build/` (gitignored) and is fully self-contained —
it renders the same on a machine with no network and no fonts installed.

## Printing

Print **borderless / "actual size"**, not "fit to page" — scaling to fit adds
a white margin and shrinks the QR. The art bleeds to all four edges by design.

The dark sheet is a heavy black page — for a long run, a copy shop beats a
home inkjet. The light sheet is the one to reach for when the cartridge is
low, and it photocopies better too.

## If the QR ever changes

`qr.link/QI6yRT` is a redirect, so the destination can be repointed without
touching the flyer. Only replace `assets/fat-unc-qr.jpg` if the short link
itself is retired — and if you do, re-run the build and scan the PDF with a
real phone before printing a stack.
