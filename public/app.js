const $=id=>document.getElementById(id);const usd=c=>c==null?"Price to be announced":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(c/100);
let catalog=[],enabled=false,email="",filter="All",ebookTopic="All",query="",sort="featured",cart={};
try{const raw=JSON.parse(localStorage.getItem("merible-cart")||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))cart=raw;}catch{}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function save(){try{localStorage.setItem("merible-cart",JSON.stringify(cart));}catch{}renderCart();}
function departments(){return ["All",...new Set(catalog.map(p=>p.category))];}
function setDepartment(category,scroll=false){if(!departments().includes(category))return;filter=category;ebookTopic="All";query="";$("search-input").value="";renderFilters();renderProducts();if(scroll)$("shop").scrollIntoView({block:"start"});}
function selectProducts(items,department,topic,term,order){
 const words=term.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const result=items.filter(p=>(department==="All"||p.category===department)&&(department!=="eBooks"||topic==="All"||p.series===topic)&&words.every(w=>[p.name,p.description,p.category,p.series||""].join(" ").toLowerCase().includes(w)));
 if(order==="price-asc")result.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(order==="price-desc")result.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 if(order==="name")result.sort((a,b)=>a.name.localeCompare(b.name));
 return result;
}
function renderDepartmentTiles(){
 const icons={Computing:"⌨",Accessories:"⌘",Audio:"♫",eBooks:"▤"};
 const hints={Computing:"Work & play",Accessories:"Power & connect",Audio:"Listen & create",eBooks:"Learn & explore"};
 const tiles=$("department-tiles");tiles.replaceChildren();
 for(const category of departments().filter(x=>x!=="All")){
 const b=el("button",undefined,"department-tile");b.type="button";
 const mark=el("span",icons[category]||"◇","department-mark");mark.setAttribute("aria-hidden","true");
 b.append(mark,el("strong",category),el("span",hints[category]||"Browse collection","department-hint"),el("span",catalog.filter(p=>p.category===category).length+" items","department-total"));
 b.onclick=()=>setDepartment(category,true);tiles.append(b);
 }
}
function openDetails(p){location.assign((p.kind==="digital"?"/books/":"/products/")+encodeURIComponent(p.id));}
function renderBooks(){
 const grid=$("book-grid");if(!grid)return;grid.replaceChildren();
 for(const p of catalog.filter(x=>x.kind==="digital")){const card=el("a",undefined,"book-card");card.href="/books/"+encodeURIComponent(p.id);const frame=el("div",undefined,"book-cover-frame");if(p.coverImage){const img=el("img");img.src=p.coverImage;img.alt=p.name+(p.author?" — "+p.author:"")+" book cover";img.loading="lazy";img.decoding="async";frame.append(img)}else{const cover=el("div",undefined,"book-cover-fallback");cover.append(el("span",p.series==="Fiction"?"D. R. ASHBORNE":"MERIBLE GUIDES"),el("strong",p.coverTitle||p.name),el("span",p.series||"Digital edition"));frame.append(cover)}card.append(frame,el("p",p.series||"Merible eBook","book-meta"),el("h3",p.name),el("p",p.description),el("div",p.purchaseUrl?("Available now · "+usd(p.price)):(p.status==="coming-soon"?"Coming soon":"Details & availability"),"book-meta"));const cta=el("div",undefined,"book-cta");cta.append(el("span","Open book page"),el("span","Read details"));card.append(cta);grid.append(card)}
}
function renderProducts(){
 const grid=$("products");grid.replaceChildren();
 const shown=selectProducts(catalog,filter,ebookTopic,query,sort);
 $("clear-search").hidden=!query;
 $("ebook-info").hidden=filter!=="eBooks";
 $("department-title").textContent=query?"Search results":filter==="All"?"All departments":filter;
 $("product-count").textContent=shown.length+" "+(shown.length===1?"item":"items");
 if(!shown.length){grid.append(el("p","No matching items. Try another search or department.","empty-products"));return;}
 for(const p of shown){
  const a=el("article",undefined,"product-card");
  const detailPath=(p.kind==="digital"?"/books/":"/products/")+encodeURIComponent(p.id);
  const media=el("div",undefined,p.kind==="digital"?"product-media ebook-media":"product-media");
  const fallback=el("div",p.icon||"◇","product-icon");fallback.setAttribute("aria-hidden","true");
  if(p.kind==="digital"&&p.coverImage){const img=el("img");img.src=p.coverImage;img.alt=p.name+(p.author?" — "+p.author:"")+" — book cover";img.loading="lazy";img.decoding="async";img.style.objectFit="contain";media.append(img);}else if(p.kind==="digital"){const cover=el("div",undefined,"ebook-cover theme-"+p.coverTheme);cover.setAttribute("aria-hidden","true");cover.append(el("span",p.series==="Fiction"?"D. R. ASHBORNE":"MERIBLE GUIDES","cover-brand"),el("span",p.mark,"cover-mark"),el("strong",p.coverTitle,"cover-title"),el("span",p.series,"cover-series"));media.append(cover);}else media.append(fallback);
  if(p.photo?.src){
   const img=el("img");img.alt=p.photo.caption;img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";
   img.onload=()=>{fallback.hidden=true;};img.onerror=()=>{img.remove();fallback.hidden=false;};img.src=p.photo.src;media.append(img);
  }
  const mediaLink=el("a",undefined,"product-media-link");mediaLink.href=detailPath;mediaLink.setAttribute("aria-label","View "+p.name);mediaLink.append(media);a.append(mediaLink);
  if(p.photo?.source){const credit=el("div",undefined,"photo-credit");credit.append(el("span",p.photo.caption+" · "));const source=el("a",p.photo.author);source.href=p.photo.source;source.target="_blank";source.rel="noopener noreferrer";const license=el("a",p.photo.licenseLabel);license.href=p.photo.license;license.target="_blank";license.rel="noopener noreferrer";credit.append(source,document.createTextNode(" · "),license);a.append(credit);}
  const heading=el("h3");const title=el("a",p.name);title.href=detailPath;heading.append(title);a.append(el("div",p.kind==="digital"?p.series+" · eBook":p.category,"product-category"),heading,el("p",p.description),el("div",p.price==null?usd(p.price):p.status==="coming-soon"?"Planned "+usd(p.price):usd(p.price),"price"));
  const detail=el("button",p.kind==="digital"?"Read book details":"View item details","detail-button");detail.type="button";detail.setAttribute("aria-label","View details for "+p.name);detail.onclick=()=>openDetails(p);a.append(detail);
  if(p.kind==="digital"&&p.purchaseUrl){const link=el("a","Buy ebook — "+usd(p.price),"primary");link.href=p.purchaseUrl;a.append(link);grid.append(a);continue;}
  if(p.id==="sword-of-ashes"){const link=el("a","Teaser & preorder information","primary");link.href="/sword-of-ashes.html";a.append(link);grid.append(a);continue;}
  if(p.id==="from-zero-to-live"){const link=el("a",p.status==="available"?"Get ebook — $9.99":"Explore the guide","primary");link.href="/from-zero-to-live.html";a.append(link);grid.append(a);continue;}
  if(p.kind==="digital"&&p.purchaseUrl){const link=el("a","Buy ebook — "+usd(p.price),"primary");link.href=p.purchaseUrl;a.append(link);grid.append(a);continue;}
  const b=el("button",p.status==="coming-soon"?"Coming soon":"Add to cart","primary");if(p.status==="coming-soon"){b.disabled=true;b.setAttribute("aria-label",p.name+" — coming soon");a.append(b);grid.append(a);continue;}b.setAttribute("aria-label","Add "+p.name+" to cart");b.onclick=()=>{cart[p.id]=Math.min(10,(cart[p.id]||0)+1);save();};a.append(b);grid.append(a);
 }
}
function renderFilters(){
 const f=$("filters"),select=$("department-select");f.replaceChildren();select.replaceChildren();
 for(const category of departments()){
  const label=category==="All"?"All departments":category;
  const count=catalog.filter(p=>category==="All"||p.category===category).length;
  const option=el("option",label+" ("+count+")");option.value=category;select.append(option);
  const b=el("button",label+" ("+count+")");b.type="button";b.setAttribute("aria-pressed",String(filter===category));b.onclick=()=>{setDepartment(category);const replacement=Array.from(f.children).find(node=>node.getAttribute("aria-pressed")==="true");replacement?.focus();};f.append(b);
 }
 select.value=filter;select.disabled=false;
 const topics=$("ebook-filters");topics.replaceChildren();for(const topic of ["All",...new Set(catalog.filter(p=>p.kind==="digital").map(p=>p.series))]){const b=el("button",topic==="All"?"All eBooks":topic);b.type="button";b.setAttribute("aria-pressed",String(ebookTopic===topic));b.onclick=()=>{ebookTopic=topic;renderFilters();renderProducts();Array.from(topics.children).find(node=>node.getAttribute("aria-pressed")==="true")?.focus();};topics.append(b);}
}
$("department-select").onchange=e=>setDepartment(e.target.value,true);
$("ebooks-link").onclick=e=>{if(catalog.length){e.preventDefault();document.getElementById("books").scrollIntoView({block:"start"});}};
document.querySelectorAll("[data-department]").forEach(a=>a.onclick=e=>{if(catalog.length){e.preventDefault();setDepartment(a.dataset.department,true);}});
$("site-search").onsubmit=e=>{e.preventDefault();query=$("search-input").value.trim();filter="All";ebookTopic="All";renderFilters();renderProducts();$("shop").scrollIntoView({block:"start"});};
$("clear-search").onclick=()=>{query="";$("search-input").value="";renderProducts();$("search-input").focus();};
$("sort-select").onchange=e=>{sort=e.target.value;renderProducts();};
$("detail-close").onclick=()=>$("product-detail").close();
function renderCart(){const list=$("cart-items");list.replaceChildren();let total=0,count=0;for(const p of catalog){const q=cart[p.id];if(p.kind==="digital"||p.status==="coming-soon"||!Number.isInteger(q)||q<1||q>10){delete cart[p.id];continue;}count+=q;total+=p.price*q;const r=el("div",undefined,"cart-row");r.append(el("span",p.name+" · "+usd(p.price*q)));const input=el("input");input.type="number";input.min=1;input.max=10;input.value=q;input.setAttribute("aria-label","Quantity for "+p.name);input.onchange=()=>{cart[p.id]=Math.max(1,Math.min(10,Math.trunc(Number(input.value)||1)));save();};const rm=el("button","Remove");rm.onclick=()=>{delete cart[p.id];save();};r.append(input,rm);list.append(r);}if(!count)list.append(el("p","Your cart is empty."));$("count").textContent=count;$("total").textContent="Subtotal: "+usd(total);$("checkout").disabled=!enabled||!count;if(!enabled)$("cart-status").textContent="Payments are disabled in preview mode.";}
$("cart-open").onclick=()=>$("cart").showModal();$("cart-close").onclick=()=>$("cart").close();
$("checkout").onclick=async()=>{const b=$("checkout");b.disabled=true;$("cart-status").textContent="Opening test checkout…";try{const res=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:catalog.filter(p=>cart[p.id]&&p.status!=="coming-soon").map(p=>({id:p.id,quantity:cart[p.id]}))})});const data=await res.json();if(!res.ok)throw Error(data.error);location.assign(data.url);}catch(e){$("cart-status").textContent=e.message;b.disabled=false;}};
document.querySelectorAll("[data-service]").forEach(a=>a.onclick=()=>{$("inquiry").elements.service.value=a.dataset.service;});
$("inquiry").onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);if(!email){$("inquiry-status").textContent="Contact email has not been configured. Your inquiry was not sent.";return;}const subject=encodeURIComponent("Merible Market inquiry: "+d.get("service"));const body=encodeURIComponent("Name: "+d.get("name")+"\nEmail: "+d.get("email")+"\n\n"+d.get("details"));location.href="mailto:"+email+"?subject="+subject+"&body="+body;$("inquiry-status").textContent="Review and send the message in your email app.";};
fetch("/api/catalog").then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{catalog=d.products;enabled=d.checkoutEnabled;email=d.contactEmail;document.querySelector(".notice").textContent=d.digitalCheckoutEnabled?"eBooks available · Check each listing for purchase availability":"Digital store opening soon · Physical products are previews";$("search-input").disabled=false;$("search-submit").disabled=false;$("sort-select").disabled=false;renderDepartmentTiles();renderFilters();renderBooks();renderProducts();renderCart();const result=new URLSearchParams(location.search).get("checkout");if(result==="success")document.querySelector(".notice").textContent="Returned from test checkout. Payment confirmation is not displayed by this preview.";if(result==="cancel")document.querySelector(".notice").textContent="Test checkout canceled. Your cart is retained.";}).catch(()=>{$("products").textContent="Catalog unavailable. Please refresh later.";});
