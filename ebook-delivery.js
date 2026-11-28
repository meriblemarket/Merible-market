import fs from 'node:fs';
import path from 'node:path';
import Stripe from 'stripe';
export const paymentLinkId = 'plink_1Ugc8JQYLFF9CXvfVFRFFkMW';
export const paymentUrl = 'https://buy.stripe.com/fZu4gBgCE83D2MNe2c8k800';
export function grantsAccess(session) {
  return session?.payment_link === paymentLinkId && session.livemode === true && session.mode === 'payment' && session.status === 'complete' && session.payment_status === 'paid';
}
export function installEbookDelivery(app, root) {
  const key = process.env.STRIPE_SECRET_KEY || '';
  const client = /^[sr]k_live_/.test(key) ? new Stripe(key) : null;
  const file = path.join(root, 'private', 'From_Zero_to_Live.epub');
  const ready = Boolean(client && fs.existsSync(file));
  app.get('/api/ebook-status', (_req, res) => res.json({ready}));
  const privateHeaders = (_req, res, next) => {
    res.set({'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer', 'X-Robots-Tag':'noindex, nofollow'});
    next();
  };
  app.get('/ebook/download', privateHeaders, async (req, res) => {
    if (!ready) return res.status(503).type('text').send('Downloads are being configured. Contact contact@merible.com with your payment receipt.');
    const id = req.query.session_id;
    if (typeof id !== 'string' || !/^cs_live_[A-Za-z0-9]{16,250}$/.test(id)) return res.status(400).type('text').send('Open the download link shown after your purchase.');
    try {
      const session = await client.checkout.sessions.retrieve(id);
      if (!grantsAccess(session)) return res.status(403).type('text').send('A completed payment for this ebook is required. If payment is processing, try again later.');
      if (req.query.format === 'epub') return res.download(file, 'From_Zero_to_Live.epub');
      res.type('html').send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your Merible ebook</title></head><body><main><h1>Your ebook is ready</h1><p>Thank you for purchasing From Zero to Live.</p><p><a href="/ebook/download?session_id=${encodeURIComponent(id)}&amp;format=epub">Download EPUB</a></p><p>Save this page's address to download again. Keep it private: anyone with the link can access your copy.</p><p>Need help? contact@merible.com</p></main></body></html>`);
    } catch (error) {
      const status = error?.type === 'StripeInvalidRequestError' ? 404 : 502;
      res.status(status).type('text').send('Unable to verify this purchase. Please try again or contact contact@merible.com with your receipt.');
    }
  });
  return ready && process.env.ENABLE_EBOOK_SALES === 'true';
}
