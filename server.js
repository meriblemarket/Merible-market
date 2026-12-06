import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Stripe from "stripe";
import {products} from "./catalog.js";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {EBOOKS} from "./ebook-config.js";
import {digitalStore} from "./digital-store.js";
const app=express();
const root=path.dirname(fileURLToPath(import.meta.url));
const key=process.env.STRIPE_SECRET_KEY||"";
const stripe=/^[sr]k_(test|live)_/.test(key)?new Stripe(key,{timeout:10000,maxNetworkRetries:1}):null;
const live=/^[sr]k_live_/.test(key);
const stores=new Map(EBOOKS.map(book=>[book.id,{book,store:digitalStore({stripe,root,live,book,formats:book.formats,apiPrefix:book.apiPrefix,downloadPage:book.downloadPage})}]));
const refreshStores=()=>Promise.all([...stores.values()].map(({store})=>store.refresh()));
void refreshStores();
const refreshTimer=setInterval(()=>{void refreshStores();},60000);refreshTimer.unref();
const enabled=Boolean(stripe && !live && process.env.ENABLE_TEST_CHECKOUT==="true");
app.set("trust proxy",1);
app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","data:","https://thumb.wikimedia.org","https://upload.wikimedia.org"] ,mediaSrc:["'self'","https://merible-market.blushturaco9.chatgpt.site"]}}}));
app.post("/api/stripe/webhook",express.raw({type:"application/json"}),(req,res)=>{
 if(!stripe||!process.env.STRIPE_WEBHOOK_SECRET)return res.sendStatus(503);
 try {const event=stripe.webhooks.constructEvent(req.body,req.headers["stripe-signature"],process.env.STRIPE_WEBHOOK_SECRET); 
 // Downloads verify payment directly against Stripe; webhook retries have no fulfillment side effects.
 if(event.type==="checkout.session.completed") console.info("Checkout completed",event.id);
 return res.json({received:true});
 } catch {return res.sendStatus(400);}
});
app.use(express.json({limit:"16kb"}));
app.use("/api",rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
app.get("/health",(_req,res)=>res.json({ok:true}));
for(const {store} of stores.values())store.mount(app);
const FORMAT_LABELS={pdf:"PDF",epub:"EPUB",code:"source code (ZIP)",starter:"starter code (ZIP)"};
const usdText=c=>"$"+(c/100).toFixed(2);
function editionNote(book,ready){
 const formats=Object.keys(book.formats).map(f=>FORMAT_LABELS[f]||f).join(" + ");
 return ready?formats+". "+usdText(book.price)+" USD plus applicable tax. Download right after payment.":formats+". Checkout for this title is being prepared.";
}
app.get("/api/catalog",(_req,res)=>res.json({products:products.map(p=>{const entry=stores.get(p.id);return entry?{...p,price:entry.book.price,status:entry.store.ready?"available":"coming-soon",purchaseUrl:entry.store.ready?entry.book.paymentLink:null,editionNote:editionNote(entry.book,entry.store.ready)}:p;}),checkoutEnabled:enabled,digitalCheckoutEnabled:[...stores.values()].some(({store})=>store.ready),contactEmail:process.env.CONTACT_EMAIL||"contact@merible.com"}));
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
 const session=await stripe.checkout.sessions.create({mode:"payment",line_items:lines,success_url:base+"/thank-you/",cancel_url:base+"/?checkout=cancel",shipping_address_collection:{allowed_countries:["US"]}});
 res.json({url:session.url});
 }catch(e){console.error("Checkout error",e.type||"unknown");res.status(502).json({error:"Checkout unavailable. Try again later."});}
});

app.get("/books/:id", (req,res) => {
 const book=products.find(p=>p.id===req.params.id&&p.kind==="digital");
 if(!book)return res.sendStatus(404);
 res.sendFile(path.join(root,"public","detail-page.html"));
});
app.get("/products/:id", (req,res) => {
 const product=products.find(p=>p.id===req.params.id&&p.kind!=="digital");
 if(!product)return res.sendStatus(404);
 res.sendFile(path.join(root,"public","detail-page.html"));
});
app.use(express.static(path.join(root,"public")));
app.listen(process.env.PORT||3000,"0.0.0.0",()=>console.log("Merible Market running"));
