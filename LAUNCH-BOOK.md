# From Zero to Live — $9.99 PDF + EPUB

Prepared product page: `/from-zero-to-live.html`. Only this bundle is eligible for Checkout. All other listings remain previews. Book files live outside the public directory in this private repository.

## Required before enabling live sales

1. Confirm the merchant's sales-tax collection choice. If collecting, configure Stripe Tax settings/registrations and confirm an appropriate ebook tax code. Create a one-time USD Price for 999 cents; supply its ID below. Confirm inclusive/exclusive tax behavior with the merchant.
2. In Render's Merible-market environment, set `STRIPE_SECRET_KEY` securely (live key with Prices read, Checkout Sessions write/read, PaymentIntents/Charges read for verification). The ChatGPT Stripe authorization does not supply this server credential. Never put it in git or chat.
3. Set `STRIPE_BOOK_PRICE_ID`, `PUBLIC_URL=https://merible.com`, `STRIPE_AUTOMATIC_TAX=true` or `false` according to the confirmed decision, and `CONTACT_EMAIL=contact@merible.com`. Set `ENABLE_LIVE_CHECKOUT=true` only after checks. `ENABLE_TEST_CHECKOUT` enables test keys only when live checkout is false.
4. Confirm the payout destination in the Stripe Dashboard. Review customer support and refund handling before opening sales.
5. Validate with a corresponding test-mode Price and key first, including paid/unpaid download checks, then configure live values. Do not enter test card numbers into live checkout.

Checkout checks that the configured Price is active, USD, one-time, 999 cents and in the correct mode. The order must have the exact configured price, quantity one, paid status, matching product metadata and a successful non-refunded, undisputed charge before either file can download. Pending asynchronous payments show a retry prompt.

Stripe Checkout Sessions and Charges provide the durable order record; no ephemeral filesystem order ledger is used. Webhook acknowledgement is optional and never grants download access. No email delivery is implemented: the buyer downloads on return from Checkout and bookmarks their private page. If a buyer loses that page, support can recover the Checkout Session ID from Stripe and supply the site's download-page link privately. Download links are bearer secrets; there is no customer login. Referrer and cache headers prevent routine leaking/caching. Do not publish session IDs in analytics or support threads.

Automated validation: `npm test` covers blocked catalog items, quantities, configuration, mode mismatch, unpaid/mismatched/refunded orders, direct-file protection, and both verified file formats. A real Stripe test payment and visual review are still required before launch.
