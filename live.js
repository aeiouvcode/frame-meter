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
 await p.setViewport({width:412,height:915,deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
 await p.goto(URL,{waitUntil:'load'});
 await sleep(800);
 await p.screenshot({path:'live-idle-412.png'});
 await p.click('#start');
 await p.waitForFunction(()=>document.body.getAttribute('data-state')==='result',{timeout:120000,polling:400});
 await sleep(800);
 await p.screenshot({path:'live-result-412.png'});
 const pass1=await p.evaluate(()=>({kicker:document.getElementById('rKicker').textContent,fps:document.getElementById('rFps').textContent,median:document.getElementById('rMedian').textContent,p05:document.getElementById('rP05').textContent,p95:document.getElementById('rP95').textContent,jank:document.getElementById('rJank').textContent,frames:document.getElementById('rFrames').textContent,view:document.getElementById('rView').textContent,ua:document.getElementById('rUa').textContent}));
 await p.click('#heavy');
 await p.waitForFunction(()=>document.getElementById('rKicker').textContent.indexOf('Pass 2')===0,{timeout:120000,polling:400});
 await sleep(800);
 await p.screenshot({path:'live-result-heavy-412.png'});
 const pass2=await p.evaluate(()=>({kicker:document.getElementById('rKicker').textContent,fps:document.getElementById('rFps').textContent,median:document.getElementById('rMedian').textContent,p95:document.getElementById('rP95').textContent,jank:document.getElementById('rJank').textContent,frames:document.getElementById('rFrames').textContent,log:document.getElementById('log').innerText}));
 const fit=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight,ih:window.innerHeight}));
 console.log(JSON.stringify({url:URL,pass1,pass2,fit,errs},null,2));
 await b.close();
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
