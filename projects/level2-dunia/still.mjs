import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const mime = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.glb':'model/gltf-binary' };
const server = createServer(async (req,res)=>{ try{
  const u=new URL(req.url,'http://x'); const f=path.join(root,decodeURIComponent(u.pathname));
  res.writeHead(200,{'content-type':mime[path.extname(f)]??'application/octet-stream'});
  res.end(await readFile(f)); }catch{res.writeHead(404);res.end();} });
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const exe='/home/hatch/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const out='bukti/level-2'; await mkdir(out,{recursive:true});
const page=await browser.newPage({viewport:{width:1080,height:1920}});
page.on('pageerror',e=>console.log('ERR',e.message));
page.on('console',m=>{if(m.text().startsWith('FAIL'))console.log(m.text());});
for(const world of ['konstruksi','sungai','ladang']){
 for(const shot of ['atas','1','2','3','4','5']){
  await page.goto(`http://127.0.0.1:${port}/projects/level2-dunia/index.html?world=${world}&shot=${shot}`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.__ready===true,null,{timeout:60000});
  await page.waitForTimeout(400);
  await page.screenshot({path:`${out}/${world}-${shot}.png`});
  console.log(world,shot,'ok');
 }
}
await browser.close(); server.close();
