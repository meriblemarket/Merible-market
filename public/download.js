(()=>{
const status=document.getElementById('purchase-status'),files=document.getElementById('download-files'),retry=document.getElementById('retry-purchase');
const session=new URLSearchParams(location.search).get('session_id')||'';
const labels={pdf:'Download PDF',epub:'Download EPUB',starter:'Download starter code (ZIP)'};
async function check(){
 retry.hidden=true;files.hidden=true;files.replaceChildren();status.textContent='Checking your payment securely…';
 try{
  const r=await fetch('/api/purchase?'+new URLSearchParams({session_id:session}),{cache:'no-store',referrerPolicy:'no-referrer'});const data=await r.json();if(!r.ok)throw Error(data.error||'Could not verify payment. Please retry.');
  status.textContent='Payment confirmed. Your copy of '+data.title+' is ready.';
  for(const format of data.formats){if(!labels[format])continue;const a=document.createElement('a');a.className='primary';a.textContent=labels[format];a.href='/api/download/'+format+'?'+new URLSearchParams({session_id:session});a.setAttribute('download','');files.append(a);}files.hidden=false;
 }catch(e){status.textContent=e.message||'Verification is unavailable. Please retry or contact support.';retry.hidden=false;}
}
retry.onclick=check;check();
})();
