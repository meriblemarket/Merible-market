# From Zero to Live launch preparation

Approved: USD 9.99 one-time purchase, PDF and EPUB, contact@merible.com.

This branch prepares hosted checkout and payment-verified downloads. It does not enable live sales or promise email delivery. The download page can be bookmarked privately. Stripe is the payment record; each file request rechecks the session, amount, product, mode and payment status. Download URLs are bearer links and should not be shared.

Before activation:
- Install the PDF and EPUB outside public/ on durable private hosting available to this service. Set absolute EBOOK_PDF_PATH and EBOOK_EPUB_PATH.
- Configure a server-side Stripe test key and PUBLIC_URL=https://merible.com. Never put keys in the browser or repository.
- Set ENABLE_EBOOK_CHECKOUT=true only in the test environment, complete a test purchase and verify both downloads and denied unpaid access.
- Publish privacy notice and purchase terms. The approved refund policy is displayed beside the ebook buy button.

Approved refund policy: Digital purchases are final, except where refunds are required by law. For download problems or duplicate charges, contact contact@merible.com.
- Confirm the live account can accept charges. Configure its server-side key securely and enable only after the test and policy review.

No ebook bytes are committed to this branch. Existing physical-goods checkout remains restricted to test keys. Other catalog products remain preview items.

Source PDF: From_Zero_to_Live.pdf, 980495 bytes, SHA256 54b4d96280035c68fdfc79899ceaf4fa16d48e0a3e958b3b6343ca820e72c937.
Source EPUB: From_Zero_to_Live(1).epub, 673876 bytes, SHA256 0ecdf28ce6544d9285b3c3c934d6b14eaf316adc476e19579cde09f91982a297.
