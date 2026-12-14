import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const mime = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json' };
const server = createServer(async (req,res)=>{ try{
  const u=new URL(req.url,'http://x'); const f=path.join(root,decodeURIComponent(u.pathname));
  res.writeHead(200,{'content-type':mime[path.extname(f)]??'application/octet-stream'});
  res.end(await readFile(f)); }catch{res.writeHead(404);res.end();} });
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const exe='/home/hatch/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const cam=JSON.parse(await readFile('projects/canal-lock/camera.json','utf8'));
const page=await browser.newPage({viewport:{width:1080,height:1920}});
await page.route('**/out/words.json',r=>r.abort());
page.on('pageerror',e=>console.log('ERR',e.message));
await page.goto(`http://127.0.0.1:${port}/projects/canal-lock/index.html`,{waitUntil:'load'});
await page.waitForFunction(()=>window.__ready===true,null,{timeout:30000});
await page.waitForTimeout(1500);
for (let k=0;k<cam.shots.length;k++){
  const s=cam.shots[k], t=s.start+(s.end-s.start)*0.62;
  await page.evaluate(t=>window.__setTime(t),t);
  await page.waitForTimeout(250);
  await page.screenshot({path:`/tmp/canal-${String(k+1).padStart(2,'0')}.png`});
  console.log('shot',k+1,s.name,'t=',t.toFixed(2));
}
await browser.close(); server.close();
