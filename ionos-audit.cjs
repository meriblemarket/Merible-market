// Read-only IONOS connectivity probe. No DNS writes or public administrative routes.
const http = require('node:http');
const https = require('node:https');
const domain = 'merible.com';
function get(path) {
  return new Promise((resolve, reject) => {
    const req = https.get('https://api.hosting.ionos.com/dns/v1/' + path, {
      headers: { 'X-API-Key': process.env.IONOS_API_PREFIX + '.' + process.env.IONOS_API_SECRET, Accept: 'application/json', 'User-Agent': 'Merible-DNS-Audit/1.0' },
      timeout: 10000
    }, res => {
      let body = '';
      res.on('data', chunk => { body += chunk; if (body.length > 2000000) req.destroy(new Error('Response limit')); });
      res.on('error', reject);
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
        try { resolve(JSON.parse(body)); } catch { reject(new Error('Invalid JSON')); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('Timeout')));
    req.on('error', reject);
  });
}
async function probe() {
  if (!process.env.IONOS_API_PREFIX || !process.env.IONOS_API_SECRET) return console.log('[ionos] credentials missing');
  try {
    const zones = await get('zones');
    const zone = zones.find(z => String(z.name).toLowerCase().replace(/\.$/, '') === domain);
    if (!zone) return console.log('[ionos] authentication succeeded; merible.com zone not found');
    console.log('[ionos] authenticated; merible.com zone found');
    const detail = await get('zones/' + encodeURIComponent(zone.id));
    const records = Array.isArray(detail.records) ? detail.records : [];
    const mx = records.filter(r => r.type === 'MX' && String(r.name).toLowerCase().replace(/\.$/, '') === domain);
    console.log('[ionos] root MX records: ' + JSON.stringify(mx.map(r => ({target:r.content,priority:r.prio}))));
    console.log('[ionos] DNS audit complete; no changes made');
  } catch (e) {
    const msg = /^(HTTP \d+|Timeout|Invalid JSON|Response limit)$/.test(e.message) ? e.message : 'network or response error';
    console.log('[ionos] audit failed: ' + msg);
  }
}
// Control Center v0.1: read-only; no provider write methods or arbitrary URLs.
const crypto = require('node:crypto');
const dns = require('node:dns').promises;
const tls = require('node:tls');
const token = process.env.MERIBLE_ADMIN_TOKEN || '';
const enabled = token.length >= 32;
const digest = value => crypto.createHash('sha256').update(value).digest();
function authorized(req) {
  if (!enabled) return false;
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ') || header.length > 4096) return false;
  const supplied = Buffer.from(header.slice(6), 'base64').toString('utf8');
  return crypto.timingSafeEqual(digest(supplied), digest('admin:' + token));
}
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function ionosSnapshot() {
  if (!process.env.IONOS_API_PREFIX || !process.env.IONOS_API_SECRET) return {status:'Not configured', records:[]};
  try {
    const zones = await get('zones');
    const zone = zones.find(z => String(z.name).toLowerCase().replace(/\.$/, '') === domain);
    if (!zone) return {status:'Domain not found',records:[]};
    const detail = await get('zones/' + encodeURIComponent(zone.id));
    return {status:'Authenticated',records:(detail.records || []).filter(r => ['A','AAAA','CNAME','MX','CAA'].includes(r.type)).map(r => ({name:r.name,type:r.type,value:r.content,priority:r.prio ?? null}))};
  } catch { return {status:'API check failed',records:[]}; }
}
async function publicMail() {
  const resolver = new dns.Resolver({timeout:2500,tries:1});
  const results = await Promise.allSettled([
    resolver.resolveMx(domain), resolver.resolveTxt(domain), resolver.resolveTxt('_dmarc.'+domain)
  ]);
  const mx = results[0].status === 'fulfilled' ? results[0].value : [];
  const expected = [['mx.zoho.com',10],['mx2.zoho.com',20],['mx3.zoho.com',50]];
  const matches = mx.length === 3 && expected.every(([host,priority]) => mx.some(m => m.exchange.toLowerCase().replace(/\.$/,'')===host && m.priority===priority));
  const policy = (r,prefix) => r.status !== 'fulfilled' ? 'Not found or lookup failed' : r.value.some(parts=>parts.join('').toLowerCase().startsWith(prefix)) ? 'Present (not fully validated)' : 'Not found';
  return {mx, status:results[0].status !== 'fulfilled' ? 'Lookup failed' : matches ? 'Expected Zoho MX present' : 'MX differs from expected', spf:policy(results[1],'v=spf1'),dmarc:policy(results[2],'v=dmarc1'),delivery:'Not tested'};
}
function checkHttps(host) {
  return new Promise(resolve=>{
    const req=https.request({hostname:host,method:'HEAD',path:'/',timeout:5000},res=>{
      res.resume();
      resolve({host,status:'HTTP '+res.statusCode});
    });
    req.on('timeout',()=>req.destroy());
    req.on('error',()=>resolve({host,status:'HTTPS check failed'}));
    req.end();
  });
}
function checkCert(host) {
  return new Promise(resolve=>{
    const socket=tls.connect({host,port:443,servername:host,rejectUnauthorized:true,timeout:5000},()=>{
      const cert=socket.getPeerCertificate();
      const result={host,status:'Trusted TLS certificate',expires:cert.valid_to || null};
      socket.destroy();resolve(result);
    });
    socket.on('timeout',()=>{socket.destroy();resolve({host,status:'TLS timeout'});});
    socket.on('error',()=>{socket.destroy();resolve({host,status:'TLS verification failed'});});
  });
}
let cached, inFlight;
async function snapshot(){
  if(cached && Date.now()-Date.parse(cached.checkedAt)<60000) return cached;
  if(inFlight) return inFlight;
  inFlight=(async()=>{
    const [ionos,mail,website,render,certificate]=await Promise.all([
      ionosSnapshot(),publicMail(),checkHttps(domain),checkHttps('merible-market.onrender.com'),checkCert(domain)
    ]);
    cached={checkedAt:new Date().toISOString(),ionos,mail,website,render,certificate,mode:'read-only'};
    return cached;
  })().finally(()=>{inFlight=null;});
  return inFlight;
}
function page(s){
  const recordRows=s.ionos.records.map(r=>'<tr><td>'+safe(r.name)+'</td><td>'+safe(r.type)+'</td><td>'+safe(r.value)+'</td><td>'+safe(r.priority)+'</td></tr>').join('');
  const mxRows=s.mail.mx.map(m=>'<li>'+safe(m.exchange)+' · '+safe(m.priority)+'</li>').join('');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Merible Control Center</title><style>body{font:16px system-ui;background:#10151f;color:#edf2fa;margin:0}main{max-width:1050px;margin:auto;padding:24px}header{border-bottom:1px solid #374151;padding-bottom:16px}h1{margin:8px 0;font-size:30px}h2{font-size:19px}p,li{line-height:1.5}small{color:#b8c2d1}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px;margin:20px 0}section{background:#192231;border:1px solid #374151;border-radius:12px;padding:18px;overflow:auto}a{color:#a4d8ff}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:10px;border-bottom:1px solid #374151;text-align:left;overflow-wrap:anywhere}.tag{color:#a4d8ff;font-weight:600}</style></head><body><main><header><small>MERIBLE STUDIOS / OPERATIONS</small><h1>Control Center</h1><p class="tag">Read-only · Owner access</p><small>Checked '+safe(s.checkedAt)+' · refresh the page to check again (60-second cache)</small></header><div class="grid"><section><h2>IONOS DNS</h2><p>'+safe(s.ionos.status)+'</p></section><section><h2>Website</h2><p>merible.com: '+safe(s.website.status)+'</p><p>Render: '+safe(s.render.status)+'</p></section><section><h2>SSL / TLS</h2><p>'+safe(s.certificate.status)+'</p><small>Expires: '+safe(s.certificate.expires || 'Unavailable')+'</small></section><section><h2>Business email</h2><p>'+safe(s.mail.status)+'</p><ul>'+mxRows+'</ul><p>SPF: '+safe(s.mail.spf)+'<br>DMARC: '+safe(s.mail.dmarc)+'</p><small>Delivery: not tested. DKIM and mailbox login not checked.</small></section></div><section><h2>IONOS DNS inventory</h2><table><thead><tr><th>Name</th><th>Type</th><th>Value</th><th>Priority</th></tr></thead><tbody>'+recordRows+'</tbody></table><p><small>TXT records are intentionally omitted from this inventory.</small></p></section><p><a href="/api/status">Read-only JSON status</a> · <a href="/admin">Refresh</a></p><small>DNS writes, email administration, agent permissions and store management are not enabled.</small></main></body></html>';
}
http.createServer(async(req,res)=>{
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
  const send=(status,type,body,extra={})=>{res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(req.method==='HEAD'?'':body);};
  if(req.method!=='GET' && req.method!=='HEAD') return send(405,'text/plain','Method not allowed',{Allow:'GET, HEAD'});
  if(req.url==='/' || req.url==='/health') return send(200,'text/plain','Service online');
  if(req.url!=='/admin' && req.url!=='/api/status') return send(404,'text/plain','Not found');
  if(!enabled) return send(503,'text/plain','Admin access not configured');
  if(!authorized(req)) return send(401,'text/plain','Authentication required',{'WWW-Authenticate':'Basic realm="Merible Control Center", charset="UTF-8"'});
  console.log('[admin] authenticated read: '+req.url);
  try{
    const data=await snapshot();
    return req.url==='/api/status'?send(200,'application/json',JSON.stringify(data)):send(200,'text/html; charset=utf-8',page(data));
  } catch {return send(502,'text/plain','Status temporarily unavailable');}
}).listen(Number(process.env.PORT || 10000),'0.0.0.0',probe);
