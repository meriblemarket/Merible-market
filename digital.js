import {createHmac, timingSafeEqual, randomBytes} from 'node:crypto';
import {access} from 'node:fs/promises';
import path from 'node:path';

export function downloadToken(session, secret, expires = Math.floor(Date.now()/1000)+86400) {
 const payload=Buffer.from(JSON.stringify({session,expires})).toString('base64url');
 return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');
}
export function verifyToken(token,secret,now=Math.floor(Date.now()/1000)) {
 try { const [payload,signature,...extra]=token.split('.');
 const expected=createHmac('sha256',secret).update(payload).digest();
 const supplied=Buffer.from(signature,'base64url');
 if(extra.length||supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return null;
 const value=JSON.parse(Buffer.from(payload,'base64url').toString());
 return typeof value.session==='string'&&Number.isInteger(value.expires)&&value.expires>now?value:null;
 }catch{return null;}
}
export function paidDigitalSession(s,config){
 return s.mode==='payment'&&s.status==='complete'&&s.payment_status==='paid'&&s.livemode===config.live&&(s.metadata?.merible_product===config.id||s.payment_link===config.paymentLink)&&s.currency==='usd'&&s.amount_subtotal===config.price&&!(s.total_details?.amount_discount);
}
export async function installDigital(app,{stripe,pool,env=process.env}) {
 const config={id:'ebook-website',price:Number(env.EBOOK_PRICE_CENTS),paymentLink:env.EBOOK_PAYMENT_LINK_ID||'plink_1Ugc8JQYLFF9CXvfVFRFFkMW',live:/^[sr]k_live_/.test(env.STRIPE_SECRET_KEY||'')};
 const base=(env.PUBLIC_URL||env.RENDER_EXTERNAL_URL||'http://localhost:3000').replace(/\/$/,'');
 const file=env.EBOOK_FILE_PATH?path.resolve(env.EBOOK_FILE_PATH):'';
 const secret=env.DOWNLOAD_SIGNING_SECRET||'';
 let ready=false;
 if(stripe&&pool&&(!config.live||env.EBOOK_STRIPE_PRICE_ID)&&env.STRIPE_WEBHOOK_SECRET&&secret.length>=32&&Number.isSafeInteger(config.price)&&config.price>0&&file&&!file.startsWith(path.resolve('public')+path.sep)){
  try {await access(file);await pool.query(`CREATE TABLE IF NOT EXISTS digital_orders (session_id TEXT PRIMARY KEY, product_id TEXT NOT NULL, livemode BOOLEAN NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);ready=true;}catch{console.error('Digital storage is not ready');}
 }
 const enabled=()=>ready&&(config.live?env.ENABLE_LIVE_CHECKOUT==='true':env.ENABLE_TEST_CHECKOUT==='true');
 async function fulfill(session){
  if(!ready||!paidDigitalSession(session,config))return false;
  if(session.payment_link===config.paymentLink){const lines=await stripe.checkout.sessions.listLineItems(session.id);if(lines.has_more||lines.data.length!==1||lines.data[0].price?.id!==env.EBOOK_STRIPE_PRICE_ID||lines.data[0].quantity!==1)return false;}
  await pool.query('INSERT INTO digital_orders(session_id,product_id,livemode) VALUES($1,$2,$3) ON CONFLICT(session_id) DO NOTHING',[session.id,config.id,config.live]);return true;
 }
 app.post('/api/digital/checkout',async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(!enabled())return res.status(503).json({error:'Ebook checkout is not ready yet.'});
  if(req.body?.productId!==config.id)return res.status(400).json({error:'Unknown ebook'});
  try {const s=await stripe.checkout.sessions.create({mode:'payment',integration_identifier:'merible_'+randomBytes(8).toString('hex').replace(/[0-9]/g,'a'),metadata:{merible_product:config.id},line_items:config.live?[{price:env.EBOOK_STRIPE_PRICE_ID,quantity:1}]:[{price_data:{currency:'usd',unit_amount:config.price,product_data:{name:'From Zero to Live',metadata:{merible_product:config.id}}},quantity:1}],success_url:base+'/download.html?session_id={CHECKOUT_SESSION_ID}',cancel_url:base+'/#shop'});res.json({url:s.url});}
  catch{res.status(502).json({error:'Checkout unavailable. Please try again.'});}
 });
 app.get('/api/digital/order',async(req,res)=>{
  res.set('Cache-Control','no-store');
  if(!ready)return res.status(503).json({error:'Delivery is not configured.'});
  const id=req.query.session_id;
  if(typeof id!=='string'||!/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(id))return res.status(400).json({error:'Invalid checkout reference'});
  try {const result=await pool.query('SELECT product_id,livemode FROM digital_orders WHERE session_id=$1',[id]);
   if(!result.rows.length)return res.status(202).json({pending:true});
   if(result.rows[0].product_id!==config.id||result.rows[0].livemode!==config.live)return res.sendStatus(404);
   res.json({url:'/api/digital/download?token='+encodeURIComponent(downloadToken(id,secret))});
  }catch{res.status(503).json({error:'Delivery temporarily unavailable'});}
 });
 app.get('/api/digital/download',async(req,res)=>{
  res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  if(!ready)return res.sendStatus(503);
  const token=typeof req.query.token==='string'?verifyToken(req.query.token,secret):null;
  if(!token)return res.status(403).send('This download link is invalid or expired. Reopen your purchase confirmation page.');
  try {const result=await pool.query('SELECT product_id,livemode FROM digital_orders WHERE session_id=$1',[token.session]);
   if(!result.rows.length||result.rows[0].product_id!==config.id||result.rows[0].livemode!==config.live)return res.sendStatus(403);
   const session=await stripe.checkout.sessions.retrieve(token.session,{expand:['payment_intent.latest_charge']});
   const charge=session.payment_intent?.latest_charge;
   if(!paidDigitalSession(session,config)||charge?.amount_refunded>0||charge?.disputed)return res.sendStatus(403);
   res.download(file,'From_Zero_to_Live.epub',error=>{if(error&&!res.headersSent)res.status(503).send('Download temporarily unavailable');});
  }catch{if(!res.headersSent)res.status(503).send('Download temporarily unavailable');}
 });
 return {enabled,fulfill,config};
}
