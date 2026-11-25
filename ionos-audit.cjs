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
http.createServer((req,res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  if (req.url !== '/' && req.url !== '/health') { res.writeHead(404); return res.end(); }
  res.writeHead(200, {'Content-Type':'text/plain','Cache-Control':'no-store'});
  res.end('Service online');
}).listen(Number(process.env.PORT || 10000), '0.0.0.0', probe);
