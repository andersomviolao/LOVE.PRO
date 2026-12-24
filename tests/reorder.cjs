const assert=require("node:assert/strict");
const {chromium}=require("playwright-core");
const path=require("node:path");
const serve=require("./pwa-server.cjs");
(async()=>{
  const local=process.argv.includes("--live")?null:await serve("/LOVE.PRO/");
  const url=local?.url||process.env.LOVE_URL||"https://love.pro.br/";
  const browser=await chromium.launch({channel:"msedge"});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
    p.setDefaultTimeout(6000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    const tap=s=>p.locator(s).first().tap();
    const steps=()=>p.locator(".step strong").allTextContents();
    const panel=async name=>p.locator("#studio").screenshot({path:path.join(process.env.TEMP,"acordes-"+name+".png")});
    const center=async n=>{
      const b=await p.locator(".step").nth(n).boundingBox();
      return {x:b.x+b.width/2,y:b.y+b.height/2};
    };
    const cdp=await p.context().newCDPSession(p);
    const touch=(type,...touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
    async function drag(from,to,cancel=false){
      const a=await center(from),b=await center(to);
      await touch("touchStart",a);
      await p.waitForSelector(".stepGhost",{state:"attached",timeout:1800});
      await touch("touchMove",b);
      await touch(cancel?"touchCancel":"touchEnd");
      await p.waitForSelector(".stepGhost",{state:"detached"});
    }
    await p.goto(url);
    await tap("#confirmOrientation");
    await tap("#expandSequence");
    await p.selectOption("#seqMeter","2/4");
    await p.fill("#addSymbols","C | Am | G | F");await p.press("#addSymbols","Enter");
    await p.waitForSelector(".step");
    await tap(".step:nth-child(4)");
    await p.selectOption("#duration","2");
    await p.evaluate(()=>document.querySelector("#studio").scrollIntoView({block:"center"}));
    await drag(3,0);
    assert.deepEqual(await steps(),["F","C","Am","G"]);
    assert.equal(await p.textContent(".step span"),"2 tempos");
    assert.equal(await p.inputValue("#duration"),"2");
    await tap("#seqUndo");assert.deepEqual(await steps(),["C","Am","G","F"]);
    await drag(0,3,true);assert.deepEqual(await steps(),["C","Am","G","F"]);
    await tap("#seqRedo");assert.deepEqual(await steps(),["F","C","Am","G"]);
    await tap("#seqUndo");
    await p.selectOption("#duration","1");
    await drag(0,2);
    assert.deepEqual(await steps(),["Am","G","C","F"]);
    await p.reload();await tap("#expandSequence");
    assert.deepEqual(await steps(),["Am","G","C","F"]);
    await p.evaluate(()=>document.querySelector("#studio").scrollIntoView({block:"center"}));
    const before=await p.evaluate(()=>window.scrollY),origin=await center(1);
    await touch("touchStart",origin);
    for(let i=1;i<=5;i++)await touch("touchMove",{x:origin.x,y:origin.y-i*16});
    await touch("touchEnd");await p.waitForTimeout(380);
    assert.notEqual(await p.evaluate(()=>window.scrollY),before,"Deslize rápido deve rolar a tela");
    assert.equal(await p.locator(".stepGhost").count(),0);
    await tap("#runLoop");await p.waitForSelector(".step.running");
    await p.evaluate(()=>document.querySelector("#studio").scrollIntoView({block:"center"}));
    await drag(0,2);
    assert.deepEqual(await steps(),["G","C","Am","F"]);
    assert.equal(await p.textContent("#runLoop"),"Pausar");
    await tap("#stopSequence");
    await p.fill("#addSymbols","Dm7 G7 C7M Bm7(b5)");await p.press("#addSymbols","Enter");
    assert(await p.evaluate(()=>document.getElementById("timeline").scrollWidth>document.getElementById("timeline").clientWidth));
    await tap("#ideas summary");await tap("#improvise summary");
    for(const width of [320,360,375,390,414,430,568,768,820,844]){
      await p.setViewportSize({width,height:844});
      const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll("body,#studio,.sequenceBar,#editBar,.stepProperties,.parameters,.transport,#suggestions,#studyBar")).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]));
      assert.deepEqual(overflow,[],width+" "+JSON.stringify(overflow));
      if(width===390||width===320)await panel("timeline"+width);
    }
    assert.deepEqual(errors,[]);
    console.log("Toque, arraste durante reprodução, duração, desfazer, refazer, cancelamento, rolagem, persistência e 10 larguras aprovados.");
  }finally{
    await browser.close();
    if(local){local.server.close();local.server.closeAllConnections();}
  }
})().catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1});
