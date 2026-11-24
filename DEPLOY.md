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
