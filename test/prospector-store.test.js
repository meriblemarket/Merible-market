import test from 'node:test';
import assert from 'node:assert/strict';
import {digitalStore,BOOK} from '../digital-store.js';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import os from 'node:os';import path from 'node:path';
const root=mkdtempSync(path.join(os.tmpdir(),'merible-prospectors-'));
mkdirSync(path.join(root,'private/ebooks'),{recursive:true});
writeFileSync(path.join(root,'private/ebooks/guide.epub'),'PK');
test.after(()=>rmSync(root,{recursive:true,force:true}));
const book={id:'prospectors-guide',name:'Prospector guide',price:999,priceId:'price_guide',paymentLinkId:'plink_guide',paymentLink:'https://buy.stripe.com/guide'};
const formats={epub:['guide.epub','application/epub+zip']};
const now=Date.now(),id='cs_live_'+'A'.repeat(40);
function fixture(){
 const session={mode:'payment',payment_link:book.paymentLinkId,livemode:true,status:'complete',payment_status:'paid',created:now/1000-60,currency:'usd',amount_subtotal:999,amount_total:999,payment_intent:{status:'succeeded',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}};
 const line={price:{id:book.priceId,unit_amount:999,currency:'usd'},quantity:1,currency:'usd',amount_subtotal:999};
 const stripe={checkout:{sessions:{retrieve:async()=>session,listLineItems:async()=>({data:[line],has_more:false})}},paymentLinks:{retrieve:async()=>({active:true,livemode:true,url:book.paymentLink,automatic_tax:{enabled:true},after_completion:{type:'redirect',redirect:{url:'https://merible.com/download.html?book=prospectors-guide&session_id={CHECKOUT_SESSION_ID}'}}}),listLineItems:async()=>({data:[line],has_more:false})}};
 return {session,line,store:digitalStore({stripe,root,live:true,book,formats,now:()=>now,apiPrefix:'/api/prospectors',downloadPage:'https://merible.com/download.html?book=prospectors-guide&session_id={CHECKOUT_SESSION_ID}'})};
}
test('guide returns only its EPUB and validates readiness',async()=>{const f=fixture();assert.deepEqual(await f.store.verify(id),{title:book.name,formats:['epub']});assert.equal(await f.store.refresh(),true);});
test('existing ebook purchase cannot unlock guide',async()=>{const f=fixture();f.session.payment_link=BOOK.paymentLinkId;await assert.rejects(f.store.verify(id),e=>e.status===403);});
test('wrong price cannot unlock guide',async()=>{const f=fixture();f.line.price.id=BOOK.priceId;await assert.rejects(f.store.verify(id),e=>e.status===403);});
for(const [label,mutate,status] of [
 ['unpaid',f=>f.session.payment_status='unpaid',409],
 ['refunded',f=>f.session.payment_intent.latest_charge.refunded=true,403],
 ['expired',f=>f.session.created=now/1000-31*86400,410]
])test(label+' guide purchases are rejected',async()=>{const f=fixture();mutate(f);await assert.rejects(f.store.verify(id),e=>e.status===status);});
test('guide routes use separate prefix',()=>{const routes=[];fixture().store.mount({get:(route)=>routes.push(route)});assert.deepEqual(routes,['/api/prospectors/purchase','/api/prospectors/download/:format']);});
