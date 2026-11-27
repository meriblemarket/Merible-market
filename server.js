import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import Stripe from 'stripe';
import {products} from './catalog.js';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
const root=path.dirname(fileURLToPath(import.meta.url));
export const BOOK='from-zero-to-live';
export function createApp({env=process.env,stripeClient}={}) {
 const app=express();
 const live=env.ENABLE_LIVE_CHECKOUT==='true';
 const key=env.STRIPE_SECRET_KEY||'';
 const stripe=stripeClient??(/^[sr]k_(test|live)_/.test(key)?new Stripe(key):null);
 const correctMode=live?/^[sr]k_live_/.test(key):/^[sr]k_test_/.test(key);
 const files={pdf:path.join(root,'private/books/From_Zero_to_Live.pdf'),epub:path.join(root,'private/books/From_Zero_to_Live.epub')};
 const enabled=Boolean(stripe&&correctMode&&env.STRIPE_BOOK_PRICE_ID&&env.PUBLIC_URL?.startsWith('https://')&&Object.values(files).every(existsSync)&&(live||env.ENABLE_TEST_CHECKOUT==='true')&&['true','false'].includes(env.STRIPE_AUTOMATIC_TAX));
 const base=(env.PUBLIC_URL||'https://merible.com').replace(/\/$/,'');
 app.set('trust proxy',1);
 app.use(helmet({referrerPolicy:{policy:'no-referrer'},contentSecurityPolicy:{directives:{imgSrc:["'self'",'data:','https://thumb.wikimedia.org','https://upload.wikimedia.org']}}}));
 // Stripe retains the durable payment record. Downloads recheck that record on every request.
 app.post('/api/stripe/webhook',express.raw({type:'application/json'}),(req,res)=>{
  if(!stripe||!env.STRIPE_WEBHOOK_SECRET)return res.sendStatus(503);
  try {stripe.webhooks.constructEvent(req.body,req.headers['stripe-signature'],env.STRIPE_WEBHOOK_SECRET);return res.json({received:true});}
  catch{return res.sendStatus(400);}
 });
 app.use(express.json({limit:'16kb'}));
 app.use('/api',rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
 app.get('/health',(_req,res)=>res.json({ok:true}));
 app.get('/api/catalog',(_req,res)=>res.json({products:products.map(p=>({...p,purchasable:p.id===BOOK&&enabled})),checkoutEnabled:enabled,checkoutMode:live?'live':'test',contactEmail:env.CONTACT_EMAIL||''}));
 app.post('/api/checkout',async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(!enabled)return res.status(503).json({error:'Checkout is being prepared. Please check back soon.'});
  const items=req.body?.items;
  if(!Array.isArray(items)||items.length!==1||items[0]?.id!==BOOK||items[0]?.quantity!==1)return res.status(400).json({error:'Only one From Zero to Live PDF + EPUB bundle can be purchased per order.'});
  try {
   const price=await stripe.prices.retrieve(env.STRIPE_BOOK_PRICE_ID);
   if(!price.active||price.currency!=='usd'||price.unit_amount!==999||price.type!=='one_time'||price.livemode!==live)throw Error('Price configuration mismatch');
   const session=await stripe.checkout.sessions.create({mode:'payment',line_items:[{price:price.id,quantity:1}],metadata:{merible_product:BOOK},automatic_tax:{enabled:env.STRIPE_AUTOMATIC_TAX==='true'},billing_address_collection:'auto',success_url:base+'/downloads.html?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+'/?checkout=cancel#shop'});
   return res.json({url:session.url});
  }catch(e){console.error('Checkout unavailable',e.type||'configuration');return res.status(502).json({error:'Checkout is temporarily unavailable. Please try again later.'});}
 });
 async function paidOrder(id){
  if(typeof id!=='string'||!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id))return null;
  const s=await stripe.checkout.sessions.retrieve(id,{expand:['line_items','payment_intent.latest_charge']});
  const lines=s.line_items?.data;
  const pi=s.payment_intent;
  const charge=typeof pi==='object'&&pi?.latest_charge;
  if(s.mode!=='payment'||s.status!=='complete'||s.payment_status!=='paid'||s.livemode!==live||s.metadata?.merible_product!==BOOK||s.currency!=='usd'||s.amount_subtotal!==999||s.line_items?.has_more||lines?.length!==1||lines[0].price?.id!==env.STRIPE_BOOK_PRICE_ID||lines[0].quantity!==1||!charge||typeof charge!=='object'||!charge.paid||charge.amount_refunded>0||charge.disputed)return null;
  return s;
 }
 app.get('/api/order',async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(!stripe)return res.status(503).json({error:'Order verification is temporarily unavailable.'});
  try {const s=await paidOrder(req.query.session_id);if(!s)return res.status(403).json({error:'A completed, paid order is required. If your payment is processing, try again shortly.'});return res.json({paid:true,product:'From Zero to Live',formats:['pdf','epub']});}
  catch(e){return res.status(e.type==='StripeInvalidRequestError'?403:503).json({error:'Could not verify this order. Check your purchase link or contact support.'});}
 });
 app.get('/api/download/:format',async(req,res)=>{
  res.set('Cache-Control','private, no-store');
  if(!Object.hasOwn(files,req.params.format))return res.sendStatus(404);
  if(!stripe)return res.sendStatus(503);
  try {if(!await paidOrder(req.query.session_id))return res.sendStatus(403);return res.download(files[req.params.format],'From_Zero_to_Live.'+req.params.format);}
  catch(e){return res.sendStatus(e.type==='StripeInvalidRequestError'?403:503);}
 });
 app.use(express.static(path.join(root,'public')));
 return app;
}
if(process.argv[1]===fileURLToPath(import.meta.url))createApp().listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Merible Market running'));
