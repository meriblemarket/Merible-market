const id=new URLSearchParams(location.search).get('session_id');
for(const format of ['pdf','epub']){const link=document.getElementById(format);if(id&&/^cs_(test_|live_)[A-Za-z0-9]+$/.test(id))link.href='/api/ebooks/download/'+format+'?session_id='+encodeURIComponent(id);else link.textContent='Missing purchase reference. Contact contact@merible.com.';}
