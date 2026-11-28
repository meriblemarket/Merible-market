const status=document.getElementById('delivery-status'),link=document.getElementById('download-link');
const id=new URLSearchParams(location.search).get('session_id');let attempts=0,timer;
async function check(){clearTimeout(timer);link.hidden=true;if(!id){status.textContent='Open the confirmation link provided after checkout.';return;}
 try{const r=await fetch('/api/digital/order?session_id='+encodeURIComponent(id),{cache:'no-store'});const d=await r.json();
 if(r.status===202){status.textContent='Waiting for verified payment confirmation. Delayed payment methods can take longer. You can return to this page later.';if(++attempts<20)timer=setTimeout(check,3000);return;}
 if(!r.ok)throw Error(d.error||'Unable to check this purchase.');link.href=d.url;link.hidden=false;status.textContent='Payment confirmed. Your ebook is ready.';
 }catch(e){status.textContent=e.message;}}
document.getElementById('delivery-retry').onclick=()=>{attempts=0;check();};check();
