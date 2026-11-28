# Ebook checkout and delivery

`ebook-config.js` maps all seven user-provided individual Stripe Payment Links to their verified product prices ($9.99 USD), private files, download API routes and expected return URLs.

The catalog exposes a Buy button only after the live server verifies the active link, exact price and quantity, automatic-tax configuration, correct post-payment redirect, and every promised local file. A configured link alone does not make a title available.

Present deployment files: From Zero to Live (PDF, EPUB, starter ZIP), Build Your Own Linux (EPUB), and Prospector’s Guide to Gold and Diamonds (EPUB).

Pending deployment files: Abandoned to Sold, Build It to Learn It, The Sword of Ashes and The Broken Crown. Their checkout mappings are prepared but they must remain unavailable until their files and return URLs pass verification. Do not publish the retired all-seven bundle: it has no bundle fulfillment flow.

Each link's Stripe `after_completion.redirect.url` must equal its `downloadPage` in `ebook-config.js`. The existing live read key must have the permissions in DEPLOY.md. Download verification checks the exact paid product, refunds, disputes and expiry. No email delivery system is configured.

Validation: `npm test` covers 35 cases including all seven configurations, missing files, wrong redirects, cross-book purchase rejection and authenticated HTTP downloads. Mocked payment tests do not constitute a real customer payment test.
