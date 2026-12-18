const puppeteer=require('puppeteer-core');
const URL='https://aeiouvcode.github.io/micro-tools/frame-meter.html';
const UA='Mozilla/5.0 (Linux; Android 14; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
   args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars']});
 const p=await b.newPage(); const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.setUserAgent(UA);
 await p.setViewport({width:320,height:568,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await p.goto(URL,{waitUntil:'load'});
 await sleep(800);
 await p.click('#start');
 await p.waitForFunction(()=>document.body.getAttribute('data-state')==='result',{timeout:120000,polling:400});
 await sleep(900);
 const m=await p.evaluate(()=>{
   const ks=[...document.querySelectorAll('#result .grid .k')].map(e=>Math.round(e.getBoundingClientRect().height));
   const vs=[...document.querySelectorAll('#result .grid .v')].map(e=>Math.round(e.getBoundingClientRect().top));
   const grid=document.querySelector('#result .grid').getBoundingClientRect();
   const k3=document.querySelectorAll('#result .grid .k')[2].getBoundingClientRect();
   const v3=document.querySelectorAll('#result .grid .v')[2].getBoundingClientRect();
   return {kHeights:ks, vTops:vs, gridHeight:Math.round(grid.height),
     labelClearsDividerBy: Math.round(v3.top-k3.bottom),
     sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth,
     sh:document.documentElement.scrollHeight, ih:window.innerHeight,
     fps:document.getElementById('rFps').textContent, median:document.getElementById('rMedian').textContent,
     p05:document.getElementById('rP05').textContent, p95:document.getElementById('rP95').textContent,
     jank:document.getElementById('rJank').textContent, frames:document.getElementById('rFrames').textContent};
 });
 await p.screenshot({path:'live-320-result.png'});
 await p.screenshot({path:'live-320-result-full.png',fullPage:true});
 console.log(JSON.stringify({m,errs},null,2));
 await b.close();
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
