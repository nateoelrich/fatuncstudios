# Print collateral

Not part of the website build — nothing in here is served from
fatuncstudios.com. It lives in the repo so the flyer can be regenerated
instead of being re-laid-out by hand every time a rate or a phone number
changes.

```
./build-flyer.sh
```

writes `fat-unc-studios-flyer.pdf` — one 8.5×11in page, borderless, printed
by headless Chrome from `flyer.html.tmpl`.

## Files

| | |
|---|---|
| `flyer.html.tmpl` | The layout. Edit this, not the PDF. |
| `assets/fat-unc-qr.jpg` | The circular QR mark. Encodes `https://qr.link/QI6yRT`. |
| `assets/fonts-inline.css` | Bebas Neue / Barlow Condensed / Rubik, base64'd. |
| `fat-unc-studios-flyer.pdf` | The output. Committed so it can be handed to a printer without a build. |

The template's `__FONTS__` and `__QR__` placeholders are filled in at build
time, which keeps the ~2MB of base64 out of the file you actually edit. The
generated HTML lands in `build/` (gitignored) and is fully self-contained —
it renders the same on a machine with no network and no fonts installed.

## Printing

Print **borderless / "actual size"**, not "fit to page" — scaling to fit adds
a white margin and shrinks the QR. The art bleeds to all four edges by design.

It is a heavy black page. For a long xerox run, printing it at a copy shop is
cheaper than a home inkjet.

## If the QR ever changes

`qr.link/QI6yRT` is a redirect, so the destination can be repointed without
touching the flyer. Only replace `assets/fat-unc-qr.jpg` if the short link
itself is retired — and if you do, re-run the build and scan the PDF with a
real phone before printing a stack.
