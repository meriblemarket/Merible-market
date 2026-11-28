import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {EBOOKS} from '../ebook-config.js';
import {products} from '../catalog.js';
import {digitalStore} from '../digital-store.js';
test('all seven checkout products have distinct download routes and links',()=>{
 assert.equal(EBOOKS.length,7);
 for(const key of ['id','paymentLink','paymentLinkId','apiPrefix','downloadPage'])assert.equal(new Set(EBOOKS.map(b=>b[key])).size,7);
 for(const b of EBOOKS){assert.ok(products.find(p=>p.id===b.id));assert.equal(b.price,999);assert.match(b.priceId,/^price_/);}
});
for(const book of EBOOKS)test(book.id+' requires its files, redirect and exact paid product',async()=>{
 const root=mkdtempSync(path.join(os.tmpdir(),'merible-books-'));
 try{
  const line={price:{id:book.priceId,currency:'usd',unit_amount:999},quantity:1,currency:'usd',amount_subtotal:999};
  const session={payment_link:book.paymentLinkId,mode:'payment',livemode:true,status:'complete',payment_status:'paid',created:Date.now()/1000,currency:'usd',amount_subtotal:999,amount_total:999,payment_intent:{status:'succeeded',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}};
  const link={url:book.paymentLink,active:true,livemode:true,automatic_tax:{enabled:true},after_completion:{type:'redirect',redirect:{url:book.downloadPage}}};
  const stripe={paymentLinks:{retrieve:async()=>link,listLineItems:async()=>({data:[line]})},checkout:{sessions:{retrieve:async()=>session,listLineItems:async()=>({data:[line]})}}};
  const store=digitalStore({stripe,root,live:true,book,formats:book.formats,apiPrefix:book.apiPrefix,downloadPage:book.downloadPage});
  assert.equal(await store.refresh(),false);
  mkdirSync(path.join(root,'private/ebooks'),{recursive:true});
  for(const [file] of Object.values(book.formats))writeFileSync(path.join(root,'private/ebooks',file),'fixture');
  assert.equal(await store.refresh(),true);
  const id='cs_live_'+'A'.repeat(40);assert.deepEqual((await store.verify(id)).formats,Object.keys(book.formats));
  session.payment_link=EBOOKS.find(b=>b.id!==book.id).paymentLinkId;
  await assert.rejects(store.verify(id),e=>e.status===403);
  link.after_completion.redirect.url='https://merible.com/';assert.equal(await store.refresh(),false);
 }finally{rmSync(root,{recursive:true,force:true});}
});
