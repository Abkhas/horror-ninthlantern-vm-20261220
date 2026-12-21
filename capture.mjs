import {createRequire} from 'node:module';const require=createRequire(import.meta.url);
const {chromium}=require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import http from 'node:http';import {createReadStream,existsSync,statSync} from 'node:fs';import {join,extname} from 'node:path';import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url)),gameDir=join(here,'game');
const server=http.createServer((req,res)=>{const u=decodeURIComponent(req.url.split('?')[0]);const p=join(gameDir,u==='/'?'index.html':u);if(!existsSync(p)){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(p)]||'text/plain'});createReadStream(p).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const browser=await chromium.launch({executablePath:'/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
for(let i of (process.argv[2]?process.argv[2].split(",").map(Number):[1,2,3,4])){const page=await browser.newPage({viewport:{width:1024,height:640}});const errs=[];page.on('pageerror',e=>errs.push(String(e)));await page.goto(`http://127.0.0.1:${port}/?shot=${i}`);await page.waitForTimeout(700);await page.screenshot({path:join(here,'screenshots',`0${i}-${['cover','death','refit','escape'][i-1]}.jpg`),type:'jpeg',quality:85});console.log(i,errs);await page.close()}
await browser.close();server.close();
