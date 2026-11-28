(async()=>{
const $=id=>document.getElementById(id),id=new URLSearchParams(location.search).get('id');
try{
 const r=await fetch('/api/catalog',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable. Please refresh.');
 const data=await r.json(),book=data.products.find(p=>p.id===id&&p.kind==='digital');if(!book)throw Error('Book not found. Browse our store to choose an ebook.');
 document.title=book.name+' | Merible';$('book-title').textContent=book.name;$('book-description').textContent=book.description;$('book-price').textContent=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(book.price/100)+' USD plus applicable tax';$('book-formats').textContent=book.editionNote||'Digital edition';
 if(book.coverImage){$('book-cover').src=book.coverImage;$('book-cover').alt=book.name+' — cover';$('book-cover').style.maxWidth='100%';$('book-cover').style.height='auto';$('book-cover').hidden=false;}
 if(book.status==='available'&&book.purchaseUrl&&new URL(book.purchaseUrl).origin==='https://buy.stripe.com'){$('book-buy').href=book.purchaseUrl;$('book-buy').removeAttribute('aria-disabled');$('book-buy').textContent='Buy ebook';$('book-status').textContent='Download after confirmed payment.';}else{$('book-buy').textContent='Checkout being prepared';$('book-status').textContent='This edition is being prepared for sale. Please check back shortly.';}
}catch(e){$('book-status').textContent=e.message;$('book-buy').hidden=true;}
})();
