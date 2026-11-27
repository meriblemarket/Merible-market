const session=new URLSearchParams(location.search).get('session_id');
const status=document.getElementById('order-status'),retry=document.getElementById('retry-order');
async function check(){
 retry.hidden=true;document.getElementById('download-links').hidden=true;
 if(!session){status.textContent='Open the download page from your completed checkout. For a lost link, contact Merible with your receipt.';return;}
 status.textContent='Checking your payment…';
 try{const r=await fetch('/api/order?session_id='+encodeURIComponent(session),{cache:'no-store'});const d=await r.json();if(!r.ok)throw Error(d.error);for(const format of d.formats)document.getElementById('download-'+format).href='/api/download/'+format+'?session_id='+encodeURIComponent(session);document.getElementById('download-links').hidden=false;status.textContent='Payment confirmed. Your PDF and EPUB are ready.';try{localStorage.removeItem('merible-cart');}catch{}}
 catch(e){status.textContent=e.message||'Payment verification is temporarily unavailable.';retry.hidden=false;}
}
retry.onclick=check;check();
