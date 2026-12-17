(()=>{
const status=document.getElementById('purchase-status'),files=document.getElementById('download-files'),retry=document.getElementById('retry-purchase');
const session=new URLSearchParams(location.search).get('session_id')||'';
const book=new URLSearchParams(location.search).get('book')||'from-zero-to-live';
const apiPrefixes={'from-zero-to-live':'/api','prospectors-guide':'/api/prospectors','side-business-autopilot':'/api/books/side-business-autopilot','build-your-own-linux':'/api/books/build-your-own-linux','ebook-vacant':'/api/books/ebook-vacant','build-it-to-learn-it':'/api/books/build-it-to-learn-it','sword-of-ashes':'/api/books/sword-of-ashes','broken-crown':'/api/books/broken-crown','ebook-networking':'/api/books/ebook-networking','ebook-python':'/api/books/ebook-python','ebook-rehab':'/api/books/ebook-rehab','ebook-tax':'/api/books/ebook-tax'};
const apiPrefix=Object.hasOwn(apiPrefixes,book)?apiPrefixes[book]:null;
const labels={pdf:'Download PDF',epub:'Download EPUB',code:'Download source code (ZIP)',starter:'Download starter code (ZIP)'};
async function check(){
 retry.hidden=true;files.hidden=true;files.replaceChildren();status.textContent='Checking your payment securely…';
 try{
  if(!apiPrefix)throw Error('Unknown ebook. Please contact support.');
  const r=await fetch(apiPrefix+'/purchase?'+new URLSearchParams({session_id:session}),{cache:'no-store',referrerPolicy:'no-referrer'});const data=await r.json();if(!r.ok)throw Error(data.error||'Could not verify payment. Please retry.');
  status.textContent='Payment confirmed. Your copy of '+data.title+' is ready.';
  for(const format of data.formats){if(!labels[format])continue;const a=document.createElement('a');a.className='primary';a.textContent=labels[format];a.href=apiPrefix+'/download/'+format+'?'+new URLSearchParams({session_id:session});a.setAttribute('download','');files.append(a);}files.hidden=false;
 }catch(e){status.textContent=e.message||'Verification is unavailable. Please retry or contact support.';retry.hidden=false;}
}
retry.onclick=check;check();
})();
