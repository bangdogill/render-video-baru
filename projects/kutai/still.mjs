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
const page=await browser.newPage({viewport:{width:1080,height:1920}});
page.on('pageerror',e=>console.log('ERR',e.message)); page.on('console',m=>console.log('LOG',m.text())); page.on('requestfailed',r=>console.log('REQFAIL',r.url()));
for (const [view,out] of [['utuh','kutai-jembatan-utuh.png'],['atas','kutai-tampak-atas.png']]) {
  await page.goto(`http://127.0.0.1:${port}/projects/kutai/index.html?view=${view}`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.__ready===true,null,{timeout:30000});
  await page.waitForTimeout(2500);
  await page.evaluate(()=>window.__setTime(0));
  await page.screenshot({path:'/home/hatch/workspace/your_files/'+out});
  console.log('jadi',out);
}
await browser.close(); server.close();
