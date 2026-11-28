import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {after} from 'node:test';
import {digitalStore,BOOK} from '../digital-store.js';
const root=mkdtempSync(path.join(tmpdir(),'merible-delivery-test-'));
mkdirSync(path.join(root,'private','ebooks'),{recursive:true});
for(const [file] of Object.values(BOOK.formats))writeFileSync(path.join(root,'private','ebooks',file),file.endsWith('.pdf')?'%PDF-test-fixture':'PK-test-fixture');
after(()=>rmSync(root,{recursive:true,force:true}));
const id='cs_live_'+'A'.repeat(40),now=1795900000000;
function fixture(overrides={}){
 const session={id,mode:'payment',payment_link:BOOK.paymentLinkId,livemode:true,status:'complete',payment_status:'paid',created:now/1000-60,currency:'usd',amount_subtotal:999,amount_total:1059,payment_intent:{status:'succeeded',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}},...overrides};
 const line={price:{id:BOOK.priceId,unit_amount:999,currency:'usd'},quantity:1,currency:'usd',amount_subtotal:999};
 const link={active:true,livemode:true,url:BOOK.paymentLink,automatic_tax:{enabled:true},after_completion:{type:'redirect',redirect:{url:'https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}'}}};
 const stripe={checkout:{sessions:{retrieve:async()=>session,listLineItems:async()=>({data:[line],has_more:false})}},paymentLinks:{retrieve:async()=>link,listLineItems:async()=>({data:[line],has_more:false})}};
 return {session,line,link,stripe,store:digitalStore({stripe,root,live:true,now:()=>now})};
}
test('completed matching paid purchase gets every purchased format',async()=>{const {store}=fixture();assert.deepEqual(await store.verify(id),{title:BOOK.name,formats:['pdf','epub','starter']});});
for(const [label,overrides,status] of [
 ['unpaid',{payment_status:'unpaid'},409],['open checkout',{status:'open'},409],['other product link',{payment_link:'plink_other'},403],['sandbox',{livemode:false},403],['subscription',{mode:'subscription'},403],['expired',{created:now/1000-31*86400},410],['future date',{created:now/1000+1000},410],['wrong subtotal',{amount_subtotal:1},403],['wrong currency',{currency:'eur'},403]
])test('rejects '+label,async()=>{await assert.rejects(fixture(overrides).store.verify(id),e=>e.status===status);});
for(const [label,changes] of [['refunded',{refunded:true}],['partial refund',{amount_refunded:1}],['disputed',{disputed:true}],['unpaid charge',{paid:false}]])test('rejects '+label,async()=>{const f=fixture();Object.assign(f.session.payment_intent.latest_charge,changes);await assert.rejects(f.store.verify(id),e=>e.status===403);});
test('rejects wrong price and additional line items',async()=>{const f=fixture();f.line.price.id='price_other';await assert.rejects(f.store.verify(id),e=>e.status===403);f.line.price.id=BOOK.priceId;f.stripe.checkout.sessions.listLineItems=async()=>({data:[f.line],has_more:true});await assert.rejects(f.store.verify(id),e=>e.status===403);});
test('invalid IDs never contact Stripe',async()=>{const f=fixture();f.stripe.checkout.sessions.retrieve=()=>assert.fail('must not call Stripe');for(const s of ['',id.replace('live','test'),'../../private/file',null])await assert.rejects(f.store.verify(s),e=>e.status===400);});
test('missing live credentials fail closed',async()=>{await assert.rejects(digitalStore({stripe:null,root,live:false}).verify(id),e=>e.status===503);});
test('readiness requires correct redirect, tax and purchased price',async()=>{const f=fixture();assert.equal(await f.store.refresh(),true);f.link.after_completion.redirect.url='https://elsewhere.example';assert.equal(await f.store.refresh(),false);f.link.after_completion.redirect.url='https://merible.com/download.html?session_id={CHECKOUT_SESSION_ID}';f.link.automatic_tax.enabled=false;assert.equal(await f.store.refresh(),false);});
test('Stripe lookup failure does not unlock checkout',async()=>{const f=fixture();f.stripe.paymentLinks.retrieve=async()=>{throw Error('network');};assert.equal(await f.store.refresh(),false);});
test('HTTP downloads require payment, send private cache headers and exact bytes',async()=>{
 const f=fixture(),app=express();f.store.mount(app);const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const denied=await fetch(base+'/api/download/pdf?session_id=bad');assert.equal(denied.status,400);assert.equal(denied.headers.get('cache-control'),'no-store, private');
  const ok=await fetch(base+'/api/download/pdf?session_id='+id);assert.equal(ok.status,200);assert.match(ok.headers.get('content-type'),/application\/pdf/);assert.match(ok.headers.get('content-disposition'),/attachment/);assert.match(Buffer.from(await ok.arrayBuffer()).subarray(0,5).toString(),/%PDF-/);
  for(const format of ['epub','starter']){const r=await fetch(base+'/api/download/'+format+'?session_id='+id);assert.equal(r.status,200);assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0,2).toString(),'PK');}
  f.session.payment_status='unpaid';const unpaid=await fetch(base+'/api/download/pdf?session_id='+id);assert.equal(unpaid.status,409);
  const wrong=await fetch(base+'/api/download/unknown?session_id='+id);assert.equal(wrong.status,404);
 }finally{await new Promise(r=>server.close(r));}
});

test('a second book unlocks only its EPUB and uses its own price',async()=>{
 const f=fixture();const second={id:'second',name:'Second book',price:499,priceId:'price_second',paymentLinkId:'plink_second',paymentLink:'https://buy.stripe.com/second',formats:{epub:['second.epub','application/epub+zip']}};
 writeFileSync(path.join(root,'private','ebooks','second.epub'),'PK-second-book');
 f.session.payment_link=second.paymentLinkId;f.session.amount_subtotal=499;f.session.amount_total=499;f.line.price.id=second.priceId;f.line.amount_subtotal=499;
 const store=digitalStore({stripe:f.stripe,root,live:true,books:[BOOK,second],now:()=>now});
 assert.deepEqual(await store.verify(id),{title:'Second book',formats:['epub']});
 const app=express();store.mount(app);const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 try{const denied=await fetch(base+'/api/download/pdf?session_id='+id);assert.equal(denied.status,404);const epub=await fetch(base+'/api/download/epub?session_id='+id);assert.equal(await epub.text(),'PK-second-book');}finally{await new Promise(r=>server.close(r));}
 f.line.price.id=BOOK.priceId;await assert.rejects(store.verify(id),e=>e.status===403);
});
test('readiness is tracked per book and a pending title cannot disable the existing ebook',async()=>{const f=fixture();assert.equal(await f.store.refresh(),true);assert.equal(f.store.readyFor(BOOK.id),true);assert.equal(f.store.readyFor('sword-of-ashes'),false);});
