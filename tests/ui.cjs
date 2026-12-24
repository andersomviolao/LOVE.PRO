const {chromium}=require("playwright-core");
const path = require("node:path");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
const browser=await chromium.launch({channel:"msedge"});
try {
 const page=await browser.newPage({viewport:{width:1280,height:800},offline:true});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const source = path.resolve("dist/index.html");
 await page.goto(pathToFileURL(source).href);
 await page.click("#confirmOrientation");
 page.setDefaultTimeout(2500);
 const click=async q=>page.locator(q).first().click();
 const symbol=async want=>assert.equal(await page.textContent("#symbol"),want);
 const cell=async(i,f)=>click('[data-i="'+i+'"][data-f="'+f+'"]');
 assert.ok(await page.locator(".brand img").evaluate(img=>img.complete && img.naturalWidth>0));
 const checkDirection=async rtl=>{
   const x=async q=>{
     const box=await page.locator(q).first().boundingBox();
     return box.x+box.width/2;
   };
   const order=await Promise.all([".stringName",".state",".nut",".cell[data-f='1']",".cell[data-f='2']"].map(x));
   assert.ok(order.every((n,i)=>!i || (rtl?n<order[i-1]:n>order[i-1])),JSON.stringify(order));
   assert.ok(Math.abs(await x(".fretNumbers span")-order[3])<1);
   assert.equal(await x("#raise")<await x("#lower"),rtl);
 };
 const startup=async(sixthOnTop=true,rtl=true)=>{
   await symbol("Monte um acorde");
   assert.equal(await page.locator(".cell[aria-pressed=true]").count(),0);
   assert.equal(await page.locator(".state .x").count(),6);
   assert.equal(await page.getAttribute("#metronome","aria-checked"),"false");
   assert.equal(await page.getAttribute("#tuner","aria-pressed"),"false");
   await click("#settings");
   assert.equal(await page.inputValue("#notation"),"br");
   assert.equal(await page.isChecked("#flip"),sixthOnTop);
   assert.equal(await page.isChecked("#rightToLeft"),rtl);
   assert.match(await page.locator("#board .state").first().getAttribute("aria-label"),sixthOnTop?/^6ª corda/:/^1ª corda/);
   await click("#ok");
   await checkDirection(rtl);
 };
 await startup();
 await click("#scales");
 await symbol("C");
 assert.equal(await page.locator("#scaleType option").count(),20);
 await page.selectOption("#scaleType","Menor harmônica");
 await page.selectOption("#scaleRoot","9");
 assert.equal(await page.locator("#tones strong").allTextContents().then(x=>x.join(" ")),"A B C D E F G#");
 await click("#raise");await symbol("Bb");
 await click("#lower");await symbol("A");
 await click("#play");
 await page.waitForSelector(".tone.sounding");
 assert.ok(await page.locator(".cell.sounding").count()>=6);
 await click("#leaveMap");
 await startup();
 for(const [i,f] of [[1,3],[2,5],[3,4],[4,5],[5,3]]) await cell(i,f);
 await symbol("C7M");
 await click("#arpeggio");
 assert.equal(await page.locator(".cell[aria-pressed=true]").count(),24);
 await click("#lower");await symbol("B7M");
 await click("#play");await click("#leaveMap");await symbol("C7M");
 await click("#raise"); await symbol("Db7M");
 await page.keyboard.press("ArrowRight"); await symbol("C7M");
 await page.selectOption("#range","13");
 assert.equal(await page.locator(".state .outside").first().textContent(),"3›");
 await click("#settings");await click("#rightToLeft");await click("#ok");
 assert.equal(await page.locator(".state .outside").first().textContent(),"‹3");
 await click(".state .outside");
 assert.equal(await page.inputValue("#range"),"2");
 await page.selectOption("#range","1");
 await checkDirection(false);await symbol("C7M");
 await page.keyboard.press("ArrowRight");await symbol("Db7M");
 await page.keyboard.press("ArrowLeft");await symbol("C7M");
 for(const [index,bass] of [[1,"E"],[2,"G"],[3,"B"]]) {
   const card=".invCard:nth-child("+index+")";
   await click(card+" .preview");
   assert.ok(await page.isVisible(card+" .playing"));
   await click(card+" .load");
   await symbol("C7M/"+bass);
   await click("#undo");
   await symbol("C7M");
 }
 await click("#clear"); await symbol("Monte um acorde");
 for(let i=1;i<=4;i++) await cell(i,2);
 await symbol("B7(4/9)");
 await click("#settings");await page.selectOption("#notation","international");await click("#ok");
 await symbol("B9sus4");
 assert.equal(await page.locator(".invCard .unavailable").count(),2);
 await click("#intervals"); assert.equal(await page.locator('[aria-pressed=true].cell[data-i="4"]').textContent(),"9M");
 await click("#symbol");await page.getByText("Aadd9/B",{exact:true}).click();await symbol("Aadd9/B");
 await click("#undo");await symbol("B9sus4");
 await click("#play");assert.ok(await page.isVisible("#play.playing"));
 await click("#save");
 await page.waitForTimeout(950);await page.reload();
 await startup(true,false);
 await click("#favorites");await click(".entry button");await symbol("B7(4/9)");
 await click("#clear");
 for (const [i,f] of [[1,3],[2,2],[3,0],[4,1],[5,0]]) await cell(i,f);
 await symbol("C");
 await click("#lower");await symbol("B");
 await click("#raise");await symbol("C");
 await click("#history");await click(".entry button");await symbol("B7(4/9)");
 await click("#tuning");await page.selectOption("#preset","Drop D");await click("#apply");
 assert.match(await page.textContent("#tuning"),/Drop D/);
 await page.selectOption("#range","13");await cell(0,24);
 await click("#settings");await click("#flip");await click("#help");
 assert((await page.textContent("#content")).includes("Love "+require("../package.json").version));
 assert.match(await page.textContent("#content details[open]"),/Am — Gm —/);
 await click("#example");await symbol("C7M");
 await click("#metronome");
 assert.equal(await page.getAttribute("#metronome","aria-checked"),"true");
 await page.fill("#bpm","350");await page.press("#bpm","Enter");
 assert.equal(await page.inputValue("#bpm"),"300");
 await click("#slower");
 assert.equal(await page.inputValue("#bpm"),"299");
 await click("#faster");
 await page.selectOption("#meter","2/4");
 assert.equal(await page.locator("#beats b").count(),2);
 await page.waitForFunction(()=>document.querySelector("#beats b:nth-child(2).on"));
 await page.selectOption("#meter","12/8");
 await click("#metronome");
 assert.equal(await page.getAttribute("#metronome","aria-checked"),"false");
 assert.equal(await page.locator("#beats .on").count(),0);
 for(const width of [320,350,360,390,540,600,768,800,836,915,926,1024,1081,1150,1280,1440,1920]) {
   await page.setViewportSize({width,height:850});
   await page.waitForTimeout(70);
   const overflow=await page.evaluate(()=>{
      const arr=[];
      for (const frets of [[-1,3,5,4,5,3],[0,0,1,0,2,1],[2,3,6,7,5,4],[-1,-1,-1,-1,-1,-1]]) {
        state={...state,frets}; render();
        for (const s of ["body","#result","#related","#cards",".toolbar",".metro",".under",".actions","#tuner",".bar",".practice"]) {
          const el=document.querySelector(s);
          if(el.scrollWidth>el.clientWidth+1) arr.push([s,el.scrollWidth-el.clientWidth]);
        }
      }
      return arr;
   });
   assert.deepEqual(overflow,[],String(width)+"px");
 }
 // A opção desmarcada pelo usuário deve prevalecer sobre o padrão na reabertura.
 await page.reload();
 await startup(false,false);
 // Quem já tinha preferências salvas recebe a nova direção sem mudar a corda do topo.
 await page.evaluate(()=>{
   const prefs=JSON.parse(localStorage.getItem("acordes.prefs"));
   delete prefs.rightToLeft;
   localStorage.setItem("acordes.prefs",JSON.stringify(prefs));
 });
 await page.reload();
 await startup(false,true);
 assert.deepEqual(errors,[]);
 console.log("Interface offline aprovada",source);
} finally {await browser.close();}
})();
