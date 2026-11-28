import path from 'node:path';
import {existsSync} from 'node:fs';
import {BOOKS} from './digital-books.js';
export const BOOK = BOOKS[0];
export function digitalStore({stripe,root,live,now=()=>Date.now(),books=BOOKS}) {
 const privateRoot=path.join(root,'private','ebooks');
 const available=new Set();
 const redirectUrl='https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}';
 async function refresh(){
  if(!stripe||!live){available.clear();return false;}
  const checked=await Promise.all(books.map(async book=>{
   if(!book.paymentLinkId||!book.priceId||!Object.values(book.formats).every(([file])=>existsSync(path.join(privateRoot,file))))return null;
   try{
    const [link,items]=await Promise.all([stripe.paymentLinks.retrieve(book.paymentLinkId),stripe.paymentLinks.listLineItems(book.paymentLinkId,{limit:2})]);
    return link.active&&link.livemode&&link.url===book.paymentLink&&link.automatic_tax?.enabled&&link.after_completion?.type==='redirect'&&link.after_completion.redirect?.url===redirectUrl&&!items.has_more&&items.data.length===1&&items.data[0].price?.id===book.priceId&&items.data[0].quantity===1&&items.data[0].price?.unit_amount===book.price&&items.data[0].price?.currency==='usd'?book.id:null;
   }catch{console.warn('Digital checkout configuration is not ready:',book.id);return null;}
  }));
  available.clear();for(const id of checked)if(id)available.add(id);
  return available.size>0;
 }
 async function verifyPurchase(sessionId){
  if(!stripe||!live)throw Object.assign(Error('Downloads are temporarily unavailable. Please contact support.'),{status:503});
  if(typeof sessionId!=='string'||!/^cs_live_[A-Za-z0-9]{20,240}$/.test(sessionId))throw Object.assign(Error('A valid purchase link is required.'),{status:400});
  let session;
  try {session=await stripe.checkout.sessions.retrieve(sessionId,{expand:['payment_intent.latest_charge']});}
  catch(e){if(e.type==='StripeInvalidRequestError')throw Object.assign(Error('Purchase could not be found.'),{status:404});throw Object.assign(Error('Payment verification is temporarily unavailable. Please retry.'),{status:503});}
  const book=books.find(b=>b.paymentLinkId&&b.paymentLinkId===session.payment_link);
  if(!book||session.mode!=='payment'||!session.livemode)throw Object.assign(Error('This purchase does not include this ebook.'),{status:403});
  if(session.status!=='complete'||session.payment_status!=='paid')throw Object.assign(Error('Payment is not confirmed yet. Wait a moment and check again.'),{status:409});
  if(!session.created||session.created*1000>now()+60000||now()-session.created*1000>30*86400000)throw Object.assign(Error('This download link has expired. Contact support with your receipt for help.'),{status:410});
  const pi=session.payment_intent;
  const charge=typeof pi==='object'&&pi?.latest_charge;
  if(pi?.status!=='succeeded'||!charge||typeof charge!=='object'||charge.refunded||charge.amount_refunded>0||charge.disputed||charge.paid!==true)throw Object.assign(Error('This purchase is not eligible for download. Please contact support.'),{status:403});
  let items;
  try{items=await stripe.checkout.sessions.listLineItems(sessionId,{limit:2});}catch{throw Object.assign(Error('Purchase verification is temporarily unavailable. Please retry.'),{status:503});}
  if(items.has_more||items.data.length!==1||items.data[0].price?.id!==book.priceId||items.data[0].quantity!==1||items.data[0].currency!=='usd'||items.data[0].amount_subtotal!==book.price||session.amount_subtotal!==book.price||session.currency!=='usd'||session.amount_total<book.price)throw Object.assign(Error('This purchase does not match this ebook.'),{status:403});
  return book;
 }
 async function verify(sessionId){const book=await verifyPurchase(sessionId);return {title:book.name,formats:Object.keys(book.formats)};}
 const noCache=(_req,res,next)=>{res.set({'Cache-Control':'no-store, private','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'});next();};
 function mount(app){
  app.get('/api/purchase',noCache,async(req,res)=>{try{res.json(await verify(req.query.session_id));}catch(e){res.status(e.status||503).json({error:e.message});}});
  app.get('/api/download/:format',noCache,async(req,res)=>{
   if(!books.some(book=>Object.hasOwn(book.formats,req.params.format)))return res.status(404).json({error:'Unknown file format.'});
   try{const book=await verifyPurchase(req.query.session_id);const file=Object.hasOwn(book.formats,req.params.format)?book.formats[req.params.format]:null;if(!file)return res.status(404).json({error:'This format is not included in your purchase.'});res.type(file[1]);res.download(path.join(privateRoot,file[0]),file[0],e=>{if(e&&!res.headersSent)res.status(503).end('Download unavailable. Please contact support.');});}catch(e){res.status(e.status||503).json({error:e.message});}
  });
 }
 return {refresh,verify,mount,readyFor:id=>available.has(id),get ready(){return available.size>0;}};
}
