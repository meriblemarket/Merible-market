import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Stripe from "stripe";
import pg from "pg";
import {installDigital} from "./digital.js";
import {products} from "./catalog.js";
import path from "node:path";
import {fileURLToPath} from "node:url";
const app=express();
const root=path.dirname(fileURLToPath(import.meta.url));
const key=process.env.STRIPE_SECRET_KEY||"";
const stripe=/^[sr]k_(test|live)_/.test(key)?new Stripe(key):null;
const pool=process.env.DATABASE_URL?new pg.Pool({connectionString:process.env.DATABASE_URL}):null;
let digital;
const enabled=Boolean(stripe && /^[sr]k_test_/.test(key) && process.env.ENABLE_TEST_CHECKOUT==="true");
app.set("trust proxy",1);
app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","data:","https://thumb.wikimedia.org","https://upload.wikimedia.org"]}}}));
app.post("/api/stripe/webhook",express.raw({type:"application/json"}),async(req,res)=>{
 if(!stripe||!process.env.STRIPE_WEBHOOK_SECRET)return res.sendStatus(503);
 let event;
 try {event=stripe.webhooks.constructEvent(req.body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET);}catch{return res.sendStatus(400);}
 try {
  if(["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type)){
   const session=event.data.object;
   if((session.metadata?.merible_product==="ebook-website"||session.payment_link===digital.config.paymentLink)&&session.payment_status==="paid"){
    if(!await digital.fulfill(session))return res.sendStatus(503);
   }
  }
  return res.json({received:true});
 }catch{return res.sendStatus(503);}
});
app.use(express.json({limit:"16kb"}));
app.use("/api",rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
digital=await installDigital(app,{stripe,pool});
app.get("/health",(_req,res)=>res.json({ok:true}));
app.get("/api/catalog",(_req,res)=>res.json({products:products.map(p=>p.id===digital.config.id?{...p,price:Number.isSafeInteger(digital.config.price)&&digital.config.price>0?digital.config.price:null,status:digital.enabled()?"available":"coming-soon"}:p),checkoutEnabled:enabled,digitalCheckoutEnabled:digital.enabled(),contactEmail:process.env.CONTACT_EMAIL||""}));
app.post("/api/checkout",async(req,res)=>{
 if(!enabled)return res.status(503).json({error:"Checkout is not enabled. This is a preview store."});
 const items=req.body?.items;
 if(!Array.isArray(items)||items.length<1||items.length>20)return res.status(400).json({error:"Invalid cart"});
 const seen=new Set(); const lines=[];
 for(const item of items){
 const p=products.find(x=>x.id===item?.id);
 if(!p||p.kind==="digital"||p.status==="coming-soon"||seen.has(p.id)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>10)return res.status(400).json({error:"Invalid item or quantity"});
 seen.add(p.id);lines.push({price_data:{currency:"usd",product_data:{name:p.name},unit_amount:p.price},quantity:item.quantity});
 }
 const base=(process.env.PUBLIC_URL||process.env.RENDER_EXTERNAL_URL||"http://localhost:3000").replace(/\/$/,"");
 try{
 const session=await stripe.checkout.sessions.create({mode:"payment",line_items:lines,success_url:base+"/?checkout=success",cancel_url:base+"/?checkout=cancel",shipping_address_collection:{allowed_countries:["US"]}});
 res.json({url:session.url});
 }catch(e){console.error("Checkout error",e.type||"unknown");res.status(502).json({error:"Checkout unavailable. Try again later."});}
});
app.use(express.static(path.join(root,"public")));
app.listen(process.env.PORT||3000,"0.0.0.0",()=>console.log("Merible Market running"));
