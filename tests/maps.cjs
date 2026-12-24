const {chromium}=require("playwright-core");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"msedge"});
 try {
 const page=await browser.newPage({offline:true});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const source=path.resolve("dist/index.html");
 await page.goto(pathToFileURL(source).href);
 await page.click("#confirmOrientation");
 await page.evaluate(()=>document.fonts.ready);
 const durations=await page.evaluate(async()=>{
   const ctx=new AudioContext();
   const decode=async text=>await ctx.decodeAudioData(Uint8Array.from(atob(text),x=>x.charCodeAt(0)).buffer);
   const decoded=await Promise.all(Object.values(nylonSamples).map(decode));
   await ctx.close();
   return decoded.map(b=>b.duration);
 });
 assert.equal(durations.length,12);
 assert.ok(durations.every(d=>d>0.85 && d<3.2));
 console.log("12 gravações decodificadas");
 const check=async mode=>{
  for (const width of [320,360,390,520,561,660,760,780,836,925,1000,1100,1161,1240,1440]){
   await page.setViewportSize({width,height:width>1100?900:820});
   await page.waitForTimeout(55);
   const issues=await page.evaluate(()=>{
     const a=[];
     for(const sel of ["body",".bar",".toolbar",".practice",".under","#result","#tones",".listen","#scaleChooser"]){
       const e=document.querySelector(sel);
       if(e.scrollWidth>e.clientWidth+2)a.push(sel+" "+(e.scrollWidth-e.clientWidth));
     }
     return a;
   });
   if(issues.length) errors.push([width,mode,issues]);
   if([390,1000,1440].includes(width))await page.screenshot({path:path.join(process.env.TEMP,"acordes-"+mode+width+".png"),fullPage:true});
  }
 };
 await page.evaluate(()=>change(demo));
 await check("chord");
 await page.click("#arpeggio");await check("arp");
 await page.click("#scales");await check("scale");
 await page.selectOption("#scaleType","Cromática");await check("chromatic");
 await page.click("#leaveMap");
 await page.click("#clear");
 await page.click('[data-i="0"][data-f="0"]');
 await page.click("#lower");await page.click("#octave");
 assert.equal(await page.textContent("#symbol"),"Eb");
 await page.click("#raise");assert.equal(await page.textContent("#symbol"),"E");
 assert.deepEqual(errors,[]);
 console.log("Mapas e limites do braço aprovados");
 } finally{await browser.close();}
})();
