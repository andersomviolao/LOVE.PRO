const {chromium}=require("playwright-core");
const path=require("node:path"),{pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"msedge"});
 try{
 const page=await browser.newPage({offline:true,viewport:{width:1366,height:900}});
 const issues=[];
 page.on("pageerror",e=>{console.error(e);issues.push(e.message);});
 const source=path.resolve("dist/index.html");
 page.setDefaultTimeout(9000);
 await page.goto(pathToFileURL(source).href);
 await page.click("#confirmOrientation");
 const click=selector=>page.locator(selector).first().click();
 const checkEditor=async open=>{
   assert.equal(await page.isVisible("#editor"),open);
   for(const button of ["#progressions","#expandSequence"])
     assert.equal(await page.getAttribute(button,"aria-expanded"),String(open));
   assert.equal(await page.textContent("#expandSequence span"),open?"Recolher":"Editar");
 };
 const shot=async id=>{await page.waitForTimeout(200);await page.screenshot({path:path.join(process.env.TEMP,"acordes-"+id+".png"),fullPage:true});};
 async function checkProgressionLayout(width) {
  const result=await page.evaluate(()=>{
    const tempo=document.querySelector(".parameters span"),meter=document.querySelector("#seqMeter");
    const controls=document.querySelectorAll("#studio .sub,#studio select,.transport button,#addSymbols,.parameters span");
    const different=[...controls].filter(el=>el.offsetHeight && el.offsetHeight!==meter.offsetHeight);
    const timeline=document.querySelector("#timeline"),head=document.querySelector("#playhead");
    const bounds=()=>[timeline.scrollWidth,timeline.offsetHeight,document.querySelector(".transport").offsetTop];
    // O último quadro antes da volta pode durar menos que uma atualização da tela.
    const initial=head.style.left,start=bounds();
    head.style.left="99.99%";
    const end=bounds();
    head.style.left=initial;
    return {aligned:tempo.offsetTop===meter.offsetTop && tempo.offsetWidth<=tempo.parentElement.offsetWidth,
      different:different.map(el=>el.id||el.className),start,end};
  });
  assert(result.aligned,"BPM desalinhado em "+width+" px");
  assert.deepEqual(result.different,[],"Alturas dos controles em "+width+" px");
  assert.deepEqual(result.end,result.start,"Deslocamento no fim do loop em "+width+" px");
 }
 async function checkWidths(mode) {
  for(const width of [320,360,375,390,430,480,540,580,650,735,760,780,820,835,865,918,960,1024,1280,1366]){
   await page.setViewportSize({width,height:900});
   await page.waitForTimeout(50);
   const overflow=await page.evaluate(()=>{
     const list=[];
     for(const q of ["body",".bar",".practice",".toolbar","#result",".transport",".arrangement",".sequenceBar","#editBar","#addForm","#shapeFilters","#suggestions","#cards"]){
       const el=document.querySelector(q);
       if(el.scrollWidth>el.clientWidth+1) list.push([q,el.scrollWidth-el.clientWidth]);
     }
     return list;
   });
   if(overflow.length)issues.push([mode,width,overflow]);
   if(mode==="studio")await checkProgressionLayout(width);
   if(width===390||width===1366)await shot(mode+width);
  }
 }
 await shot("home");
 assert.equal(await page.isDisabled("#sendChord"),true);
 const fret=(i,n)=>click('.cell[data-i="'+i+'"][data-f="'+n+'"]');
 for(const i of [1,2,3,4])await fret(i,2);
 assert.equal(await page.textContent("#symbol"),"B7(4/9)");
 for(const view of ["shapes","subs","scales","inv"]){
   await click(`#related [data-view="${view}"] svg`);
   assert.equal(await page.getAttribute("#cards","data-view"),view);
   assert.equal(await page.getAttribute("#related [aria-pressed=true]","data-view"),view);
 }
 await click("#sendChord");
 assert.equal(await page.locator(".step strong").textContent(),"B7(4/9)");
 assert.equal(await page.locator(".cell[aria-pressed=true]").count(),4);
 await click("#raise");await click("#sendChord");
 assert.equal(await page.locator(".step").count(),2);
 await click("#clear");assert.equal(await page.isDisabled("#sendChord"),true);
 await click("#sequenceLine button");await click("#loadStep");
 assert.equal(await page.textContent("#symbol"),"B7(4/9)");
 assert.equal(await page.locator('.cell[data-f="2"][aria-pressed=true]').count(),4);
 await click("#improvise summary");await click("#studyToggle");await click("#leaveMap");
 assert.equal(await page.textContent("#symbol"),"B7(4/9)");
 await click("#seqClear");await click("#expandSequence");await click("#clear");
 const search=async s=>{await page.fill("#lookup",s);await page.press("#lookup","Enter");};
 await search("C7M(9)");
 assert.equal(await page.textContent("#symbol"),"C7M(9)");
 assert.equal(await page.locator(".positionCard").count(),6);
 await checkWidths("positions");
 await click("#nextPage");assert.match(await page.textContent("#pageText"),/^7/);
 await page.selectOption("#barre","no");
 await click(".positionCard .preview");await click(".positionCard .load");
 assert.equal(await page.textContent("#symbol"),"C7M(9)");
 await click('[data-view="subs"]');
 assert.ok(await page.locator(".positionCard").count()>0);
 await click('[data-view="scales"]');await click(".scaleResult");
 assert.equal(await page.inputValue("#scaleType"),"Maior");
 await click("#leaveMap");
 await search("C/E");assert.equal(await page.textContent("#symbol"),"C/E");
 await click("#sendChord");
 assert.equal(await page.locator(".instrument").isVisible(),true);
 assert.equal(await page.locator("#sequenceLine").isVisible(),true);
 await checkEditor(false);
 await click("#progressions");await checkEditor(true);
 await click("#progressions");await checkEditor(false);
 await click("#expandSequence");await checkEditor(true);
 await click("#progressions");await checkEditor(false);
 await click("#progressions");await checkEditor(true);
 assert.equal(await page.locator(".step strong").first().textContent(),"C/E");
 await click("#seqClear");
 await shot("emptyStudio");
 await page.fill("#addSymbols","G(♭5) (sem 3ª) Gm (omit5) G7 (sem 3ª) (sem 5ª)");
 await page.press("#addSymbols","Enter");
 assert.deepEqual(await page.locator(".step strong").allTextContents(),["G(♭5) (sem 3ª)","Gm (sem 5ª)","G7 (sem 3ª) (sem 5ª)"]);
 await click("#seqClear");
 await page.fill("#addSymbols","Dm7 G7 C7M");await page.press("#addSymbols","Enter");
 assert.equal(await page.locator(".step").count(),3);
 assert.equal(await page.locator("#studyScale option:checked").textContent(),"C · Maior");
 await click(".step:nth-child(2)");
 assert.ok((await page.textContent("#suggestions")).includes("Db7"));
 await checkWidths("studio");
 await page.fill("#seqTempo","240");await page.press("#seqTempo","Enter");
 await page.selectOption("#seqMeter","2/4");
 const pulse=page.locator("#pulse");
 await pulse.hover();
 const before=await pulse.boundingBox();
 await page.mouse.down();
 assert.deepEqual(await pulse.boundingBox(),before,"O botão se deslocou durante o clique");
 await page.mouse.up();
 const playWidth=()=>page.locator("#runLoop").evaluate(button=>button.offsetWidth);
 const initialWidth=await playWidth();
 await click("#runLoop");await shot("running");
 assert.equal(await playWidth(),initialWidth);
 await page.waitForSelector(".step:nth-child(2).running");
 const tops=await page.locator(".step strong").evaluateAll(labels=>labels.map(el=>el.getBoundingClientRect().top));
 assert.equal(new Set(tops).size,1,"A cifra em reprodução mudou de altura");
 await page.waitForSelector(".step:nth-child(3).running");
 await page.waitForSelector(".step:nth-child(1).running");
 await page.selectOption("#scope","each");
 await click('.cell[aria-pressed="true"]');
 await page.waitForSelector(".step:nth-child(2).running");
 await click("#runLoop");assert.equal(await playWidth(),initialWidth);
 await click("#duplicate");await click("#moveLeft");
 await click("#removeStep");await page.selectOption("#duration","3");
 await click("#replaceStep");await page.fill("#swap","Am");await click("#swapForm button");
 assert.equal(await page.locator('.step[aria-pressed="true"] strong').textContent(),"Am");
 await click("#seqUndo");await click("#ideas summary");await click("#suggestions section:last-child button");
 await click("#suggestions section:first-child button");
 assert.equal(await page.locator(".step").count(),4);
 await click("#expandSequence");await checkEditor(false);assert.equal(await page.textContent("#symbol"),"C/E");
 await page.reload();await click("#progressions");
 assert.equal(await page.locator(".step").count(),4);
 await click("#seqClear");await click(".starter button:last-child");
 assert.equal(await page.inputValue("#scope"),"each");
 await click("#loop");await page.selectOption("#mode","arp");await click("#runLoop");
 await page.waitForSelector(".step.running");await page.waitForSelector(".step.running",{state:"hidden"});
 assert.deepEqual(issues,[]);
 console.log("Busca, montagens, sugestões, escalas e reprodução aprovadas");
 }finally{await browser.close();}
})();
