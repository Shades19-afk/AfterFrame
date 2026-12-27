import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative, extname, isAbsolute } from 'node:path';
const root = fileURLToPath(new URL('../afterframe/', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg','.mp4':'video/mp4'};
createServer(async (req,res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const requested = pathname==='/' ? 'index.html' : pathname.slice(1);
    if (!/^(index\.html|app\.js|style\.css|assets\/[\w.-]+)$/.test(requested)) {res.writeHead(404).end('Not found');return;}
    const file = resolve(root,requested), rel=relative(root,file);
    if (rel.startsWith('..')||isAbsolute(rel)) {res.writeHead(403).end();return;}
    const info = await stat(file); if (!info.isFile()) {res.writeHead(404).end();return;}
    const headers={'Content-Type':types[extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
    let start=0,end=info.size-1,status=200;
    if(req.headers.range){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!match){res.writeHead(416,{'Content-Range':`bytes */${info.size}`}).end();return;}if(match[1]===''){const suffix=Number(match[2]);start=Math.max(0,info.size-suffix);}else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}if(start>end||start<0||end>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`}).end();return;}status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;}
    headers['Content-Length']=end-start+1;res.writeHead(status,headers);if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
  } catch {if(!res.headersSent)res.writeHead(404).end('Not found');else res.end();}
}).listen(port,'127.0.0.1',()=>console.log(`AFTERFRAME is ready at http://localhost:${port}`));
