# Design-token decision

`public/site.css` contains three historical layers: the original warm paper and wine palette, a later blue-gray override, and the 2026-11-21 pink-led palette. The marketplace does not copy those layers.

The local marketplace uses one token set, aligned with the latest public palette and the logo's purple, gold, and pink:

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#fff7fb` | Page |
| `--surface` | `#fff0f6` | Cards |
| `--ink` | `#3a1d2d` | Primary text |
| `--muted` | `#5c3f4e` | Secondary text |
| `--line` | `#e4bfd0` | Borders |
| `--rose` | `#9b1b5a` | Wordmark and emphasis |
| `--plum` | `#63295f` | Buttons and header band |
| `--gold` | `#8a5a2b` | Status accent |
| `--focus` | `#6b2148` | Focus ring |
| Disabled button | `#7a6270` | Disabled control with white text |

Typography is Georgia for reading text and Arial for controls. The voice remains "Art that carries meaning." The verified logo file `public/nyahs-ark-logo.svg` is served unchanged. The public contact line `nyahsark@gmail.com` is preserved, with the existing statement that the link opens an email application and that card details must not be emailed.

Listing labels stay separate from publication and inventory:

- `Available to buy` is a published sale-eligible piece with quantity above zero.
- `Display only` stays visible and cannot be added to a cart.
- `Sold out` is derived when a published sale piece has zero available quantity, and the card remains in the gallery.

Measured contrast against the stated backgrounds is at least 4.5:1 for text and controls, and at least 7:1 for the primary ink. The calculation is executed in `marketplace/test/marketplace.test.mjs`.
