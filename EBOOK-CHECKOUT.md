# Ebook checkout activation

This change prepares From Zero to Live at $9.99 using the existing live Payment Link. It does not activate sales by default.

1. Set STRIPE_SECRET_KEY in Render's Merible-market service to a live key with Checkout Sessions read access. Keep the key out of chat and source control.
2. Deploy and verify /api/ebook-status returns ready:true.
3. Set the existing Payment Link plink_1Ugc8JQYLFF9CXvfVFRFFkMW after-completion redirect to https://merible.com/ebook/download?session_id={CHECKOUT_SESSION_ID}.
4. Test the full flow in a separate test-mode fixture before enabling live sales. The production access gate intentionally rejects test-mode sessions.
5. Set ENABLE_EBOOK_SALES=true in Render, deploy, and verify the Buy ebook button.

The server validates paid, completed, live Checkout Sessions belonging to this exact Payment Link before delivering the private EPUB. An unpaid or unrelated session cannot unlock the file. The download URL is a private bearer link. Customers must save it; receipt-email delivery is not implemented. Delayed payment methods can require returning after payment completes. Refund revocation is not implemented.

Existing physical-item checkout remains in preview/test mode. Existing Stripe tax settings are unchanged. No charges were made during validation.

Validation: npm test (access-control and unconfigured-service tests), plus node --check on changed JavaScript. End-to-end Stripe validation is pending live server credentials and redirect configuration.
