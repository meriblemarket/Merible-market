import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Stripe from "stripe";
import {products} from "./catalog.js";
import {installEbookDelivery, paymentUrl} from "./ebook-delivery.js";
import path from "node:path";
import {fileURLToPath} from "node:url";
const app=express();
const root=path.dirname(fileURLToPath(import.meta.url));
const key=process.env.STRIPE_SECRET_KEY||"";
const stripe=/^[sr]k_test_/.test(key)?new Stripe(key):null;
const enabled=Boolean(stripe && process.env.ENABLE_TEST_CHECKOUT==="true");
app.set("trust proxy",1);
app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","data:","https://thumb.wikimedia.org","https://upload.wikimedia.org"]}}}));
app.post("/api/stripe/webhook",express.raw({type:"application/json"}),(req,res)=>{
 if(!stripe||!process.env.STRIPE_WEBHOOK_SECRET)return res.sendStatus(503);
 try {const event=stripe.webhooks.constructEvent(req.body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET); 
 // Preview only: no order fulfillment. Do not use this as a production order ledger.
 if(event.type==="checkout.session.completed") console.info("Test checkout completed",event.id);
 return res.json({received:true});
 } catch {return res.sendStatus(400);}
});
app.use(express.json({limit:"16kb"}));
app.use("/api",rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
app.get("/health",(_req,res)=>res.json({ok:true}));
const ebookReady=installEbookDelivery(app,root);
const websiteBook={id:"ebook-website",name:"From Zero to Live",series:"Technology",mark:"WEB",coverTitle:"From Zero to Live",description:"A step-by-step guide to designing, deploying, and managing a website, including practical examples and ways to integrate AI. EPUB edition.",price:999,coverTheme:"blue",category:"eBooks",kind:"digital",status:ebookReady?"available":"coming-soon",icon:"▤",...(ebookReady?{paymentUrl}: {})};
app.get("/api/catalog",(_req,res)=>res.json({products:[websiteBook,...products],checkoutEnabled:enabled,contactEmail:process.env.CONTACT_EMAIL||""}));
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

