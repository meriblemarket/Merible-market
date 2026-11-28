import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {grantsAccess, paymentLinkId, installEbookDelivery} from '../ebook-delivery.js';
const paid={payment_link:paymentLinkId,livemode:true,mode:'payment',status:'complete',payment_status:'paid'};
test('only a completed live payment for the website ebook unlocks delivery',()=>{
 assert.equal(grantsAccess(paid),true);
 for(const change of [{payment_link:'plink_another_book'},{livemode:false},{mode:'subscription'},{status:'open'},{payment_status:'unpaid'},{payment_status:'no_payment_required'}])assert.equal(grantsAccess({...paid,...change}),false);
 assert.equal(grantsAccess(null),false);
});
test('missing live credentials keep sales disabled and downloads closed',async()=>{
 const previous=process.env.STRIPE_SECRET_KEY;delete process.env.STRIPE_SECRET_KEY;
 const app=express();assert.equal(installEbookDelivery(app,process.cwd()),false);
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
 try{
  const base='http://127.0.0.1:'+server.address().port;
  assert.deepEqual(await(await fetch(base+'/api/ebook-status')).json(),{ready:false});
  const response=await fetch(base+'/ebook/download?session_id=forged&format=epub');
  assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal((await fetch(base+'/private/From_Zero_to_Live.epub')).status,404);
 }finally{await new Promise(resolve=>server.close(resolve));if(previous===undefined)delete process.env.STRIPE_SECRET_KEY;else process.env.STRIPE_SECRET_KEY=previous;}
});
