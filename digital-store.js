import path from 'node:path';
import {existsSync} from 'node:fs';
export const BOOK = Object.freeze({
 id:'from-zero-to-live', name:'From Zero to Live', price:999,
 priceId:'price_1Ugc50QYLFF9CXvfgRTjwO1p',
 paymentLinkId:'plink_1Ugc8JQYLFF9CXvfVFRFFkMW',
 paymentLink:'https://buy.stripe.com/fZu4gBgCE83D2MNe2c8k800'
});
const FORMATS = Object.freeze({pdf:['from-zero-to-live.pdf','application/pdf'],epub:['from-zero-to-live.epub','application/epub+zip'],starter:['northstar-starter.zip','application/zip']});
export function digitalStore({stripe,root,live,now=()=>Date.now(),book=BOOK,formats=FORMATS,apiPrefix='/api',downloadPage='https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}'}) {
 const privateRoot=path.join(root,'private','ebooks');
 let ready=false;
 async function refresh(){
  ready=false;
  if(!stripe||!live||!book.priceId||!book.paymentLinkId||!book.paymentLink||!Object.values(formats).every(([file])=>existsSync(path.join(privateRoot,file))))return false;
  try {
   const link=await stripe.paymentLinks.retrieve(book.paymentLinkId);
   const items=await stripe.paymentLinks.listLineItems(book.paymentLinkId,{limit:2});
   const redirect=link.after_completion?.redirect?.url;
   ready=Boolean(link.active&&link.livemode&&link.url===book.paymentLink&&link.automatic_tax?.enabled&&link.after_completion?.type==='redirect'&&redirect===downloadPage&&!items.has_more&&items.data.length===1&&items.data[0].price?.id===book.priceId&&items.data[0].quantity===1&&items.data[0].price?.unit_amount===book.price&&items.data[0].price?.currency==='usd');
  }catch{console.warn('Digital checkout configuration is not ready');}
  return ready;
 }
 async function verify(sessionId){
  if(!stripe||!live)throw Object.assign(Error('Downloads are temporarily unavailable. Please contact support.'),{status:503});
  if(typeof sessionId!=='string'||!/^cs_live_[A-Za-z0-9]{20,240}$/.test(sessionId))throw Object.assign(Error('A valid purchase link is required.'),{status:400});
  let session;
  try {session=await stripe.checkout.sessions.retrieve(sessionId,{expand:['payment_intent.latest_charge']});}
  catch(e){if(e.type==='StripeInvalidRequestError')throw Object.assign(Error('Purchase could not be found.'),{status:404});throw Object.assign(Error('Payment verification is temporarily unavailable. Please retry.'),{status:503});}
  if(session.payment_link!==book.paymentLinkId||session.mode!=='payment'||!session.livemode)throw Object.assign(Error('This purchase does not include this ebook.'),{status:403});
  if(session.status!=='complete'||session.payment_status!=='paid')throw Object.assign(Error('Payment is not confirmed yet. Wait a moment and check again.'),{status:409});
  if(!session.created||session.created*1000>now()+60000||now()-session.created*1000>30*86400000)throw Object.assign(Error('This download link has expired. Contact support with your receipt for help.'),{status:410});
  const pi=session.payment_intent;
  const charge=typeof pi==='object'&&pi?.latest_charge;
  if(pi?.status!=='succeeded'||!charge||typeof charge!=='object'||charge.refunded||charge.amount_refunded>0||charge.disputed||charge.paid!==true)throw Object.assign(Error('This purchase is not eligible for download. Please contact support.'),{status:403});
  let items;
  try{items=await stripe.checkout.sessions.listLineItems(sessionId,{limit:2});}catch{throw Object.assign(Error('Purchase verification is temporarily unavailable. Please retry.'),{status:503});}
  if(items.has_more||items.data.length!==1||items.data[0].price?.id!==book.priceId||items.data[0].quantity!==1||items.data[0].currency!=='usd'||items.data[0].amount_subtotal!==book.price||session.amount_subtotal!==book.price||session.currency!=='usd'||session.amount_total<book.price)throw Object.assign(Error('This purchase does not match this ebook.'),{status:403});
  return {title:book.name,formats:Object.keys(formats)};
 }
 const noCache=(_req,res,next)=>{res.set({'Cache-Control':'no-store, private','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'});next();};
 function mount(app){
  app.get(apiPrefix+'/purchase',noCache,async(req,res)=>{try{res.json(await verify(req.query.session_id));}catch(e){res.status(e.status||503).json({error:e.message});}});
  app.get(apiPrefix+'/download/:format',noCache,async(req,res)=>{
   const file=Object.hasOwn(formats,req.params.format)?formats[req.params.format]:null;if(!file)return res.status(404).json({error:'Unknown file format.'});
   try{await verify(req.query.session_id);res.type(file[1]);res.download(path.join(privateRoot,file[0]),file[0],e=>{if(e&&!res.headersSent)res.status(503).end('Download unavailable. Please contact support.');});}catch(e){res.status(e.status||503).json({error:e.message});}
  });
 }
 return {refresh,verify,mount,get ready(){return ready;}};
}
