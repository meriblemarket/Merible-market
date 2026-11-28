import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {downloadToken,verifyToken,paidDigitalSession,installDigital} from '../digital.js';
const secret='a'.repeat(64);
const config={id:'ebook-website',price:999,live:false,paymentLink:'plink_expected'};
const paid={id:'cs_test_example',mode:'payment',status:'complete',payment_status:'paid',livemode:false,metadata:{merible_product:'ebook-website'},currency:'usd',amount_subtotal:999};
test('download signatures reject tampering and expiration',()=>{const t=downloadToken(paid.id,secret,200);assert.equal(verifyToken(t,secret,100).session,paid.id);assert.equal(verifyToken(t+'x',secret,100),null);assert.equal(verifyToken(t,secret,200),null);assert.equal(verifyToken(t,'wrong',100),null);});
test('payment gates reject unpaid, wrong product, wrong amount, wrong mode and discounts',()=>{assert.equal(paidDigitalSession(paid,config),true);for(const change of [{payment_status:'unpaid'},{status:'open'},{livemode:true},{amount_subtotal:998},{metadata:{}},{total_details:{amount_discount:100}}])assert.equal(paidDigitalSession({...paid,...change},config),false);});
test('verified fulfillment is idempotent; pending orders and refunded downloads are blocked',async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'merible-'));const file=path.join(dir,'book.epub');await writeFile(file,'private-ebook');
 const orders=new Map();let refunded=false;
 const pool={query:async(sql,values)=>{if(sql.startsWith('INSERT'))orders.set(values[0],{product_id:values[1],livemode:values[2]});return {rows:sql.startsWith('SELECT')&&orders.has(values[0])?[orders.get(values[0])]:[]};}};
 const stripe={checkout:{sessions:{retrieve:async()=>({...paid,payment_intent:{latest_charge:{amount_refunded:refunded?999:0}}}),create:async()=>({url:'https://checkout.stripe.com/test'}),listLineItems:async()=>({has_more:false,data:[{price:{id:'price_expected'},quantity:1}]})}}};
 const app=express();app.use(express.json());const d=await installDigital(app,{stripe,pool,env:{STRIPE_SECRET_KEY:'rk_test_example',STRIPE_WEBHOOK_SECRET:'whsec_example',DOWNLOAD_SIGNING_SECRET:secret,EBOOK_FILE_PATH:file,EBOOK_PRICE_CENTS:'999',ENABLE_TEST_CHECKOUT:'true',EBOOK_PAYMENT_LINK_ID:'plink_expected',EBOOK_STRIPE_PRICE_ID:'price_expected'}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 try{
 assert.equal(d.enabled(),true);assert.equal((await fetch(base+'/api/digital/order?session_id='+paid.id)).status,202);
 assert.equal(await d.fulfill({...paid,payment_status:'unpaid'}),false);
 await d.fulfill(paid);await d.fulfill(paid);assert.equal(orders.size,1);
 const r=await fetch(base+'/api/digital/order?session_id='+paid.id);const body=await r.json();assert.equal(r.status,200);
 assert.equal(await (await fetch(base+body.url)).text(),'private-ebook');
 refunded=true;assert.equal((await fetch(base+body.url)).status,403);
 assert.equal((await fetch(base+'/api/digital/download?token=bad')).status,403);
 assert.equal(await d.fulfill({...paid,metadata:{},payment_link:'plink_other'}),false);
 assert.equal(await d.fulfill({...paid,metadata:{},payment_link:'plink_expected'}),true);
 }finally{await new Promise(r=>server.close(r));await rm(dir,{recursive:true});}
});
test('missing prerequisites leave checkout closed',async()=>{const app=express();const d=await installDigital(app,{stripe:null,pool:null,env:{ENABLE_LIVE_CHECKOUT:'true'}});assert.equal(d.enabled(),false);});
