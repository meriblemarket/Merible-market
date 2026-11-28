(async()=>{
 const button=document.getElementById('buy-ebook'),status=document.getElementById('digital-status');
 try{const r=await fetch('/api/catalog',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();const book=d.products.find(p=>p.id==='from-zero-to-live');
 if(d.digitalCheckoutEnabled&&book?.status==='available'&&book.purchaseUrl==='https://buy.stripe.com/fZu4gBgCE83D2MNe2c8k800'){
 button.href=book.purchaseUrl;button.removeAttribute('aria-disabled');button.textContent='Buy ebook — $9.99';status.textContent='PDF + EPUB + starter code · Download after payment';
 }else{button.textContent='Available soon';status.textContent='Checkout is being prepared. Please check back shortly.';}
 }catch{button.textContent='Check back shortly';status.textContent='Availability could not be checked. Please refresh or contact support.';}
})();
