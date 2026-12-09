# Accessibility report

Target: WCAG 2.2 AA. This was not a formal audit and not an assistive-technology session.

Checked locally on 2026-11-26:

- Pages declare `lang="en"`, a skip link, one `h1`, and labeled controls.
- Consent and confirmation checkboxes render unchecked. The applicant form uses separate consents.
- Status text is in an `aria-live="polite"` region and is written with `textContent`.
- The stylesheet sets a visible focus outline and a 44px minimum control height. Body text uses `#3a1d2d` on `#fff7fb`.
- The layout narrows below 700px. Reduced-motion is requested for animation, and the pages do not animate.
- No camera, mouse-only, or AI-only step is required. Identity copy states that facial comparison is off and a manual path exists.
- The public, applicant, admin, and team pages loaded in a local browser at `http://127.0.0.1:8787`. A non-demo address received "Applications are not open." A labeled synthetic draft received "Synthetic local draft only. This is not a real application and not a verification." The session token was not written into the page text.
- No third-party analytics script is present.

Outstanding:

- Contrast was not measured with an automated contrast tool.
- Keyboard order was not walked with a desktop screen reader.
- The public-page link click in the browser tool focused the link and did not navigate; loading the portal URL directly worked.
- Generated PDF accessibility, captions, timeout warnings, and a staffed accommodation contact are not implemented because no operative document or support roster exists.
- Staging AT testing remains pending.
