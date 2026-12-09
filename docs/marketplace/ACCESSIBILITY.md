# Accessibility report

The local preview was reviewed in markup and in a browser session recorded in the evidence file.

Implemented:

- `lang="en"`, a skip link, one `h1`, and a named navigation landmark.
- Visible labels on filters, quantity, return reason, and admin fields.
- Native buttons and links, so the gallery operates without JavaScript. Content-Security-Policy uses `script-src 'none'`.
- Focus outlines of 3 pixels.
- Control height of at least 44 pixels.
- Reduced-motion handling that removes smooth scrolling, animation, and transitions.
- Text alternatives on the logo and gallery placeholder.
- No positive `tabindex`.

Contrast calculated by the test suite:

| Pair | Ratio |
| --- | --- |
| `#3a1d2d` on `#fff7fb` | 14.32 |
| `#5c3f4e` on `#fff7fb` | 8.76 |
| `#ffffff` on `#63295f` | 10.43 |
| `#ffffff` on `#7a6270` disabled button | 5.51 |
| `#fff7fb` on `#4d2148` banner | 12.26 |

These meet WCAG 2.2 AA for the text sizes used. This is not a formal audit and not a VPAT. A human accessibility review is still required before any public release.

The local browser session on `http://127.0.0.1:8791` confirmed the skip link, named navigation, one main heading, labeled collection filters, the Add to Cart control, and image alternatives. At a 390-pixel width the header, filters, and gallery stacked in one column. Gallery images reported a loaded size of 200 by 150. Image links also carry an `aria-label` with the piece title. Details are in `docs/marketplace/evidence/browser.txt`.
