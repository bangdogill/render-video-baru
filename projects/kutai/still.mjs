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
page.on('pageerror',e=>console.log('ERR',e.message));
const sb=JSON.parse(await readFile('projects/kutai/storyboard.json','utf8'));
const words=JSON.parse(await readFile('projects/kutai/words.json','utf8'));
let i=0; const times=[];
for (const b of sb.beats){ const n=b.narration.split(/\s+/).length;
  times.push((words[i].start+words[i+n-1].end)/2); i+=n; }
await page.goto(`http://127.0.0.1:${port}/projects/kutai/index.html`,{waitUntil:'load'});
await page.waitForFunction(()=>window.__ready===true,null,{timeout:30000});
await page.waitForTimeout(2000);
for (let k=0;k<8;k++){
  await page.evaluate(t=>window.__setTime(t),times[k]);
  await page.waitForTimeout(300);
  await page.screenshot({path:`/home/hatch/workspace/your_files/kutai-babak-${k+1}.png`});
  console.log('jadi babak',k+1,sb.beats[k].id,'t=',times[k].toFixed(2));
}
await browser.close(); server.close();
