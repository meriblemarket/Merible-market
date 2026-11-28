import path from 'node:path';
import {existsSync} from 'node:fs';
export const BOOK = Object.freeze({
 id:'from-zero-to-live', name:'From Zero to Live', price:999,
 priceId:'price_1Ugc50QYLFF9CXvfgRTjwO1p',
 paymentLinkId:'plink_1Ugc8JQYLFF9CXvfVFRFFkMW',
 paymentLink:'https://buy.stripe.com/fZu4gBgCE83D2MNe2c8k800'
});
const FORMATS = Object.freeze({pdf:['from-zero-to-live.pdf','application/pdf'],epub:['from-zero-to-live.epub','application/epub+zip'],starter:['northstar-starter.zip','application/zip']});
export function digitalStore({stripe,root,live,now=()=>Date.now()}) {
 const privateRoot=path.join(root,'private','ebooks');
 let ready=false;
 async function refresh(){
  ready=false;
  if(!stripe||!live||!Object.values(FORMATS).every(([file])=>existsSync(path.join(privateRoot,file))))return false;
  try {
   const link=await stripe.paymentLinks.retrieve(BOOK.paymentLinkId);
   const items=await stripe.paymentLinks.listLineItems(BOOK.paymentLinkId,{limit:2});
   const redirect=link.after_completion?.redirect?.url;
   ready=Boolean(link.active&&link.livemode&&link.url===BOOK.paymentLink&&link.automatic_tax?.enabled&&link.after_completion?.type==='redirect'&&redirect==='https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}'&&!items.has_more&&items.data.length===1&&items.data[0].price?.id===BOOK.priceId&&items.data[0].quantity===1&&items.data[0].price?.unit_amount===BOOK.price&&items.data[0].price?.currency==='usd');
  }catch{console.warn('Digital checkout configuration is not ready');}
  return ready;
 }
 async function verify(sessionId){
  if(!stripe||!live)throw Object.assign(Error('Downloads are temporarily unavailable. Please contact support.'),{status:503});
  if(typeof sessionId!=='string'||!/^cs_live_[A-Za-z0-9]{20,240}$/.test(sessionId))throw Object.assign(Error('A valid purchase link is required.'),{status:400});
  let session;
  try {session=await stripe.checkout.sessions.retrieve(sessionId,{expand:['payment_intent.latest_charge']});}
  catch(e){if(e.type==='StripeInvalidRequestError')throw Object.assign(Error('Purchase could not be found.'),{status:404});throw Object.assign(Error('Payment verification is temporarily unavailable. Please retry.'),{status:503});}
  if(session.payment_link!==BOOK.paymentLinkId||session.mode!=='payment'||!session.livemode)throw Object.assign(Error('This purchase does not include this ebook.'),{status:403});
  if(session.status!=='complete'||session.payment_status!=='paid')throw Object.assign(Error('Payment is not confirmed yet. Wait a moment and check again.'),{status:409});
  if(!session.created||session.created*1000>now()+60000||now()-session.created*1000>30*86400000)throw Object.assign(Error('This download link has expired. Contact support with your receipt for help.'),{status:410});
  const pi=session.payment_intent;
  const charge=typeof pi==='object'&&pi?.latest_charge;
  if(pi?.status!=='succeeded'||!charge||typeof charge!=='object'||charge.refunded||charge.amount_refunded>0||charge.disputed||charge.paid!==true)throw Object.assign(Error('This purchase is not eligible for download. Please contact support.'),{status:403});
  let items;
  try{items=await stripe.checkout.sessions.listLineItems(sessionId,{limit:2});}catch{throw Object.assign(Error('Purchase verification is temporarily unavailable. Please retry.'),{status:503});}
  if(items.has_more||items.data.length!==1||items.data[0].price?.id!==BOOK.priceId||items.data[0].quantity!==1||items.data[0].currency!=='usd'||items.data[0].amount_subtotal!==BOOK.price||session.amount_subtotal!==BOOK.price||session.currency!=='usd'||session.amount_total<BOOK.price)throw Object.assign(Error('This purchase does not match this ebook.'),{status:403});
  return {title:BOOK.name,formats:Object.keys(FORMATS)};
 }
 const noCache=(_req,res,next)=>{res.set({'Cache-Control':'no-store, private','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'});next();};
 function mount(app){
  app.get('/api/purchase',noCache,async(req,res)=>{try{res.json(await verify(req.query.session_id));}catch(e){res.status(e.status||503).json({error:e.message});}});
  app.get('/api/download/:format',noCache,async(req,res)=>{
   const file=Object.hasOwn(FORMATS,req.params.format)?FORMATS[req.params.format]:null;if(!file)return res.status(404).json({error:'Unknown file format.'});
   try{await verify(req.query.session_id);res.type(file[1]);res.download(path.join(privateRoot,file[0]),file[0],e=>{if(e&&!res.headersSent)res.status(503).end('Download unavailable. Please contact support.');});}catch(e){res.status(e.status||503).json({error:e.message});}
  });
 }
 return {refresh,verify,mount,get ready(){return ready;}};
}
