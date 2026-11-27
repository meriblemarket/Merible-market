import {existsSync} from 'node:fs';
import path from 'node:path';
export const book={id:'from-zero-to-live',name:'From Zero to Live',price:999,category:'eBooks',kind:'digital',series:'Technology',mark:'WEB',coverTitle:'From Zero to Live',coverTheme:'teal',description:'A step-by-step guide to designing, deploying and managing a website, with AI integration. Includes PDF and EPUB editions.'};
export function installDigitalSales(app,{stripe,env=process.env}){
 const files={pdf:env.EBOOK_PDF_PATH,epub:env.EBOOK_EPUB_PATH};
 const ready=()=>Boolean(stripe&&env.ENABLE_EBOOK_CHECKOUT==='true'&&Object.values(files).every(p=>p&&path.isAbsolute(p)&&existsSync(p)));
 const valid=async id=>{
  if(typeof id!=='string'||!/^cs_(test_|live_)[A-Za-z0-9]+$/.test(id))return false;
  const s=await stripe.checkout.sessions.retrieve(id,{expand:['line_items']});
  return s.status==='complete'&&s.payment_status==='paid'&&s.mode==='payment'&&s.metadata?.merible_product===book.id&&s.currency==='usd'&&s.amount_total===999&&s.livemode===/^[sr]k_live_/.test(env.STRIPE_SECRET_KEY||'')&&s.line_items?.data?.length===1&&s.line_items.data[0].quantity===1&&s.line_items.data[0].amount_total===999;
 };
 app.post('/api/ebooks/checkout',async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(!ready())return res.status(503).json({error:'Ebook checkout is not open yet.'});
  if(req.body?.id!==book.id)return res.status(400).json({error:'Invalid book.'});
  try{
   const base=new URL(env.PUBLIC_URL||'https://merible.com');
   if(base.protocol!=='https:')throw Error('HTTPS required');
   const s=await stripe.checkout.sessions.create({mode:'payment',payment_method_types:['card'],line_items:[{price_data:{currency:'usd',unit_amount:999,product_data:{name:book.name}},quantity:1}],metadata:{merible_product:book.id},success_url:base.origin+'/download.html?session_id={CHECKOUT_SESSION_ID}',cancel_url:base.origin+'/#shop'});
   res.json({url:s.url});
  }catch{res.status(502).json({error:'Checkout unavailable. Please try later.'});}
 });
 app.get('/api/ebooks/download/:format',async(req,res)=>{
  res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  const format=req.params.format;
  if(!Object.hasOwn(files,format))return res.sendStatus(404);
  if(!stripe||!files[format]||!existsSync(files[format]))return res.sendStatus(503);
  try{
   if(!await valid(req.query.session_id))return res.status(403).send('A completed payment is required. Contact contact@merible.com for help.');
   res.download(files[format],'From_Zero_to_Live.'+format);
  }catch{res.status(502).send('Unable to verify payment. Please retry or contact contact@merible.com.');}
 });
 return {ready,valid};
}
