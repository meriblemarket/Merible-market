# Deploy to Render
1. In Render dashboard select New > Blueprint and connect the meriblemarket/Merible-market repository. Use render.yaml at repository root. Alternatively create a Node web service, branch main, build npm install --omit=dev, start npm start, health /health.
2. Configure CONTACT_EMAIL to an actual monitored business email. Leave ENABLE_TEST_CHECKOUT=false and leave Stripe values blank if possible; alternatively use Stripe test keys only. Never commit secrets. If Blueprint prompts for values you do not have, use manual web-service setup and add them later.
3. Deploy; open the assigned onrender.com URL. Verify catalog, cart, service inquiry email and /health.
4. For Stripe sandbox testing, add STRIPE_SECRET_KEY (sk_test_...), enable ENABLE_TEST_CHECKOUT=true, and configure a test webhook at /api/stripe/webhook with its signing secret for checkout.session.completed. Use Stripe test card 4242 4242 4242 4242 and future expiry. Live keys are deliberately rejected.
5. Before launch: confirm supplier, real SKUs, images, stock, prices, shipping, taxes, returns, privacy and terms. Add durable order database, idempotent webhook processing, fulfillment integration and customer receipts. Configure Stripe Tax and Invoicing where required. Verify tax registration obligations and production checkout before accepting real money.
The quote form prepares an email in the visitor's email app; it does not store or send inquiries on the server. Sample products are not real inventory. No supplier API has been connected. No real orders can be placed.


## Preview catalog photos
Department navigation is generated from catalog.js categories. Reference images are linked from Wikimedia Commons with author, source and license shown on each card; they are illustrative and unmodified, not supplier SKU photos. Replace these with verified supplier-approved image URLs and update the image source policy before going live. If a photo cannot load, a product icon is displayed instead.

## eBooks (coming soon)
The catalog includes planned digital guide listings with indicative prices and typographic cover previews. None can be added to cart or purchased; the API rejects digital checkout independently of the UI. Before activating any title, complete and review the manuscript, verify applicable law and technical accuracy, produce accessible PDF and EPUB files, establish download/refund terms and digital tax treatment, and implement a separate digital checkout without shipping, verified paid webhook processing, durable order records, private storage, expiring authorized download links, and customer delivery/support. Do not place paid book files in public/.


## Storefront acceptance checklist
After deploy, test department tiles, header search (including no matches), sorting, product details, eBook topic filters, cart quantity and removal, contact inquiry, and narrow mobile layouts. Confirm no live checkout or eBook checkout is enabled. Reference photo URLs and actual supplier stock remain to be verified.

## Digital checkout and delivery (From Zero to Live)

Digital checkout now uses its own endpoints and readiness gates. The physical sample catalog stays test-only. The book costs $9.99 using the existing live price `price_1Ugc50QYLFF9CXvfgRTjwO1p`. Do not activate any other book.

Required configuration:
- `DATABASE_URL`: durable PostgreSQL connection URL. The application creates `digital_orders` with a unique Checkout Session ID; duplicate webhook deliveries are safe.
- `EBOOK_FILE_PATH`: absolute path to the finished EPUB, outside `public/`. Supply through private deployment storage or a Render secret file. Never expose the paid ebook as a public static asset.
- `EBOOK_PRICE_CENTS=999`
- `EBOOK_STRIPE_PRICE_ID=price_1Ugc50QYLFF9CXvfgRTjwO1p` (live only; test uses inline sandbox pricing).
- `EBOOK_PAYMENT_LINK_ID=plink_1Ugc8JQYLFF9CXvfVFRFFkMW`
- `STRIPE_SECRET_KEY`: a restricted key matching the chosen mode. Grant Checkout Sessions read/write and underlying permissions required by the integration, including read access to expanded PaymentIntents/charges for refund checks. Do not paste keys into chat or commit them.
- `STRIPE_WEBHOOK_SECRET`: endpoint signing secret for the same mode.
- `DOWNLOAD_SIGNING_SECRET`: a persistent random secret of at least 32 characters. Generate in Render. Rotating invalidates outstanding links.
- `PUBLIC_URL=https://merible.com`
- `ENABLE_TEST_CHECKOUT=true` with a sandbox key for testing. `ENABLE_LIVE_CHECKOUT=false` until launch verification is complete.

Register `https://merible.com/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`. Signatures are checked against the raw request body. Failed asynchronous payments grant no access. Paid events persist one order per session. Storage failures return 503 so Stripe retries. A success-page visit never grants access by itself.

After the endpoint is deployed and verified, update the existing Payment Link's after-completion redirect to `https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}`. The code recognizes that exact Payment Link and checks its line item's price and quantity. Existing links do not acquire the redirect automatically. Do not send customers to the current Payment Link until delivery is ready.

Downloads require both a stored paid order and a signed 24-hour URL. Each download rechecks Stripe for payment/refund/dispute state. The confirmation-page session ID is a bearer credential; keep it private. Returning to the confirmation page can issue a fresh signed URL. This version provides browser delivery, not automatic email delivery; customers must retain their confirmation page. Stripe receipts alone do not include ebook download links.

Before enabling live sales: place and open the actual EPUB; exercise sandbox checkout and signed webhook delivery, including delayed payments and webhook retries; verify persisted access across a service restart; verify download expiry and refunds; configure customer support and refund terms; verify the existing Payment Link's tax configuration and registrations before relying on tax collection. Website-created sessions do not enable automatic tax. Finish tax configuration before opening sales in jurisdictions where collection is required.
