import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const mime = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary' };
const server = createServer(async (req,res)=>{ try{
  const u=new URL(req.url,'http://x'); const f=path.join(root,decodeURIComponent(u.pathname));
  res.writeHead(200,{'content-type':mime[path.extname(f)]??'application/octet-stream'});
  res.end(await readFile(f)); }catch{res.writeHead(404);res.end();} });
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const exe='/home/hatch/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const cam=JSON.parse(await readFile('projects/cofferdam-kitviz-full/camera.json','utf8'));
const page=await browser.newPage({viewport:{width:1080,height:1920}});
await page.route('**/out/words.json',r=>r.abort());
// Segmen kit shot 7-9 mengimpor modul dari CDN jsDelivr. Di VM ini chrome
// tidak bisa tunnel proxy ke jsDelivr, jadi URL CDN dipenuhi dari salinan
// lokal kit-final (terbukti identik md5 dengan CDN). Render GitHub Actions
// tidak lewat still.mjs dan mengambil CDN sungguhan.
await page.route('https://cdn.jsdelivr.net/gh/bangdogill/faceted-3d-studio-kit@main/**', async r=>{
  const rel=r.request().url().split('@main/')[1];
  try{ await r.fulfill({status:200,contentType:'application/javascript',
    body:await readFile('/home/hatch/workspace/kit-final/'+rel)}); }
  catch{ await r.fulfill({status:404,body:'tidak ada'}); }
});
page.on('pageerror',e=>console.log('ERR',e.message));
await page.goto(`http://127.0.0.1:${port}/projects/cofferdam-kitviz-full/index.html`,{waitUntil:'load'});
await page.waitForFunction(()=>window.__ready===true,null,{timeout:60000});
await page.waitForTimeout(1200);
await mkdir('projects/cofferdam-kitviz-full/stills',{recursive:true});
const only=process.argv.slice(2).map(Number);
for (let k=0;k<cam.shots.length;k++){
  if(only.length&&!only.includes(k+1))continue;
  const s=cam.shots[k], t=s.start+(s.end-s.start)*0.62;
  await page.evaluate(t=>window.__setTime(t),t);
  await page.waitForTimeout(250);
  const out=`projects/cofferdam-kitviz-full/stills/shot-${String(k+1).padStart(2,'0')}-${s.name}.png`;
  await page.screenshot({path:out});
  console.log('shot',k+1,s.name,'t=',t.toFixed(2),'->',out);
}
// Titik transisi segmen kit: tengah fade masuk shot 7 + tengah fade keluar shot 9
if(process.argv.includes('transisi')){
  for(const [nama,t] of [['transisi-6ke7',cam.shots[6].start+0.25],
                         ['transisi-9ke10',cam.shots[8].end-0.25]]){
    await page.evaluate(t=>window.__setTime(t),t);
    await page.waitForTimeout(250);
    const out=`projects/cofferdam-kitviz-full/stills/${nama}.png`;
    await page.screenshot({path:out});
    console.log(nama,'t=',t.toFixed(2),'->',out);
  }
}
await browser.close(); server.close();
