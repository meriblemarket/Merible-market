import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {EBOOKS} from '../ebook-config.js';
import {products} from '../catalog.js';
import {digitalStore} from '../digital-store.js';
const configured=EBOOKS.filter(b=>b.paymentLinkId);
test('every ebook has a distinct id, download route and return page',()=>{
 for(const key of ['id','apiPrefix','downloadPage'])assert.equal(new Set(EBOOKS.map(b=>b[key])).size,EBOOKS.length);
 for(const key of ['paymentLink','paymentLinkId','priceId'])assert.equal(new Set(configured.map(b=>b[key])).size,configured.length);
 for(const b of configured){assert.match(b.priceId,/^price_/);assert.match(b.paymentLinkId,/^plink_/);}
 for(const b of EBOOKS){assert.ok(Number.isInteger(b.price)&&b.price>0);assert.ok(b.downloadPage.includes('{CHECKOUT_SESSION_ID}'));}
});
test('every listed ebook is in the catalog with a cover, and every catalog ebook can be delivered',()=>{
 for(const b of EBOOKS.filter(b=>b.listed!==false))assert.ok(products.find(p=>p.id===b.id&&p.kind==='digital'&&p.coverImage),b.id);
 for(const p of products.filter(p=>p.kind==='digital'))assert.ok(EBOOKS.find(b=>b.id===p.id),p.id);
});
test('every promised ebook file is in private/ebooks',()=>{
 for(const b of EBOOKS)for(const [file] of Object.values(b.formats))assert.ok(existsSync(path.join('private','ebooks',file)),file);
});
test('a title without a payment link stays coming soon',async()=>{
 const book=EBOOKS.find(b=>!b.paymentLinkId);if(!book)return;
 const store=digitalStore({stripe:{},root:process.cwd(),live:true,book,formats:book.formats,apiPrefix:book.apiPrefix,downloadPage:book.downloadPage});
 assert.equal(await store.refresh(),false);
});
for(const book of configured)test(book.id+' requires its files, redirect and exact paid product',async()=>{
 const root=mkdtempSync(path.join(os.tmpdir(),'merible-books-'));
 try{
  const line={price:{id:book.priceId,currency:'usd',unit_amount:book.price},quantity:1,currency:'usd',amount_subtotal:book.price};
  const session={payment_link:book.paymentLinkId,mode:'payment',livemode:true,status:'complete',payment_status:'paid',created:Date.now()/1000,currency:'usd',amount_subtotal:book.price,amount_total:book.price,payment_intent:{status:'succeeded',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}};
  const link={url:book.paymentLink,active:true,livemode:true,automatic_tax:{enabled:true},after_completion:{type:'redirect',redirect:{url:book.downloadPage}}};
  const stripe={paymentLinks:{retrieve:async()=>link,listLineItems:async()=>({data:[line]})},checkout:{sessions:{retrieve:async()=>session,listLineItems:async()=>({data:[line]})}}};
  const store=digitalStore({stripe,root,live:true,book,formats:book.formats,apiPrefix:book.apiPrefix,downloadPage:book.downloadPage});
  assert.equal(await store.refresh(),false);
  mkdirSync(path.join(root,'private/ebooks'),{recursive:true});
  for(const [file] of Object.values(book.formats))writeFileSync(path.join(root,'private/ebooks',file),'fixture');
  assert.equal(await store.refresh(),true);
  const id='cs_live_'+'A'.repeat(40);assert.deepEqual((await store.verify(id)).formats,Object.keys(book.formats));
  session.payment_link=configured.find(b=>b.id!==book.id).paymentLinkId;
  await assert.rejects(store.verify(id),e=>e.status===403);
  link.after_completion.redirect.url='https://merible.com/';assert.equal(await store.refresh(),false);
 }finally{rmSync(root,{recursive:true,force:true});}
});
