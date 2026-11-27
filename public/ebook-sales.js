fetch('/api/catalog').then(r=>r.json()).then(data=>{
 const book=data.products.find(p=>p.id==='from-zero-to-live');
 if(!book)return;
 const section=document.createElement('section');section.id='website-guide';
 const heading=document.createElement('h2');heading.textContent='From Zero to Live';
 const description=document.createElement('p');description.textContent=book.description;
 const price=document.createElement('p');price.textContent='$9.99 · PDF + EPUB';
 const button=document.createElement('button');button.className='primary';button.textContent=data.ebookCheckoutEnabled?'Buy ebook — $9.99':'Checkout opening soon';button.disabled=!data.ebookCheckoutEnabled;
 const status=document.createElement('p');status.setAttribute('role','status');
 button.onclick=async()=>{button.disabled=true;status.textContent='Opening secure checkout…';try{const r=await fetch('/api/ebooks/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:book.id})});const d=await r.json();if(!r.ok)throw Error(d.error);location.assign(d.url);}catch(e){status.textContent=e.message;button.disabled=false;}};
 const policy=document.createElement('p');policy.textContent="Digital purchases are final, except where refunds are required by law. For download problems or duplicate charges, contact contact@merible.com.";
 section.append(heading,description,price,policy,button,status);document.getElementById('publishing').before(section);
}).catch(()=>{});
