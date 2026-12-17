# Merible Market deployment

Render service: existing meriblemarket/Merible-market checkout, `main` branch.
Build: `npm install --omit=dev`. Start: `npm start`. Node 22.

## Digital ebook launch

Eleven ebooks are listed; each sells through its own Stripe Payment Link once that link is configured. See [EBOOKS.md](EBOOKS.md) for the catalog, which titles still need a Payment Link, and how to add one. From Zero to Live is no longer listed; keep its configuration only so recent buyers can still download, and deactivate its Payment Link in Stripe.

The server requires STRIPE_SECRET_KEY (a live secret or restricted key with read access to Payment Links, Checkout Sessions and line items, PaymentIntents and Charges) for verified downloads. Never commit the key. CONTACT_EMAIL should be `contact@merible.com`. PUBLIC_URL should be `https://merible.com`.

Keep paid files in `private/ebooks/`, never under `public/`. The private GitHub repository is the deployment source for these files. Do not make the repository public with paid assets in its history. Public static routes cannot serve these files.

Each Stripe Payment Link must redirect after completion to exactly its book's `downloadPage` in `ebook-config.js`, for example:
`https://merible.com/download.html?book=build-your-own-linux&session_id={CHECKOUT_SESSION_ID}`

Checkout appears only after the server verifies the active live link, automatic tax, price, quantity, redirect and every local file promised for that book. Availability refreshes every minute. If configuration or Stripe access is missing, the Buy button stays unavailable.

Every download checks the Checkout Session directly with Stripe, requiring the exact live Payment Link and price, a completed paid one-time payment, expected USD subtotal, and a succeeded charge without refunds or disputes. Links expire 30 days after purchase. The session ID is a private bearer credential: keep it out of analytics, access-log exports, and shared screenshots. Responses use `no-store` and `no-referrer` headers. The download page loads no third-party scripts.

Stripe remains the transaction record. There is no local order database or email delivery service. Delivery is immediate on the return page after verified payment. Enable Stripe payment receipt emails in the dashboard and handle recovery requests at contact@merible.com. A webhook is not required to authorize downloads; the optional signed webhook endpoint acknowledges events without fulfillment side effects.

## Launch checks

- Confirm Stripe identity requirements, bank account and payout readiness.
- Confirm the product tax category and the business's actual tax registrations; automatic tax alone does not create registrations.
- Review the published delivery, refund, privacy and use policies with the business owner.
- Verify the live key and payment-link return URL, then the availability API and mobile landing page.
- Test successful payment and all delivered files through sandbox before advertising. Local automated tests use mocked Stripe records and do not charge a card. A real end-to-end payment has not been performed by those tests.

## Preview catalog and services

All other ebooks and physical product concepts remain previews. Physical checkout is available only with a test key and ENABLE_TEST_CHECKOUT=true; live physical checkout is disabled. There is no supplier or dropshipping integration. Contact forms prepare drafts in the customer's email application, which the customer must send.

## Verification

`npm test` verifies eligible and ineligible purchases, refund/dispute rejection, expiry, exact product matching, failure behavior, private HTTP responses and all three file downloads. `node --check` can validate browser and server JavaScript. The teaser at `/media/sword-of-ashes-teaser.mp4` is the user-supplied 42-second opening animatic, remuxed for progressive playback.
