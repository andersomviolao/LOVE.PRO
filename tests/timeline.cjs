const {chromium}=require("playwright-core");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({channel:"msedge"});
  try{
    const source=pathToFileURL(path.resolve("dist/index.html")).href;
    const page=await browser.newPage({viewport:{width:1240,height:900},offline:true,colorScheme:"dark"});
    const errors=[];
    page.setDefaultTimeout(5000);
    page.on("pageerror",e=>errors.push(e.message));
    const click=q=>page.locator(q).first().click();
    const clips=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("acordes.sequence")).clips.map(c=>[c.start,c.ticks,!!c.shape]));
    const position=()=>page.evaluate(()=>parseFloat(document.querySelector("#playhead").style.left));
    await page.goto(source);
    await click('label:has([value=right])');
    await click('label:has([value=bottom])');
    assert.match(await page.getAttribute("#neckPreview","aria-label"),/esquerda.*embaixo/);
    await click("#confirmOrientation");
    await page.reload();
    await page.waitForSelector("#board .state");
    assert.equal(await page.isVisible("#welcome"),false);
    assert.match(await page.locator("#board .state").first().getAttribute("aria-label"),/^1ª/);
    assert.equal(await page.getAttribute("#board","dir"),"ltr");
    await page.fill("#lookup","C/E");await page.press("#lookup","Enter");
    await page.evaluate(()=>{
      window.starts=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        window.starts.push({when:args[0],now:this.context.currentTime,src:this});
        return start.apply(this,args);
      };
    });
    await click("#play");await click("#play");
    await page.waitForFunction(()=>window.starts.length>=6);
    assert.equal(await page.textContent("#play"),"Ouvir acorde");
    assert.equal(await page.evaluate(()=>window.starts.length),2*await page.locator(".cell[aria-pressed=true],.state .ring:not(.ghost)").count());
    await click("#expandSequence");
    await page.fill("#addSymbols","Am — Gm —");await page.press("#addSymbols","Enter");
    const original=await clips();
    assert.deepEqual(original,[[0,96,true],[96,96,false],[192,96,true],[288,96,false]]);
    async function drag(q,delta){
      const el=page.locator(q).first();
      await el.scrollIntoViewIfNeeded();
      const b=await el.boundingBox(),w=(await page.locator(".slot").first().boundingBox()).width;
      const [x,y]=[b.x+b.width/2,b.y+b.height/2];
      await page.mouse.move(x,y);await page.mouse.down();
      await page.mouse.move(x+w*delta,y,{steps:10});await page.mouse.up();
    }
    await drag(".step [data-edge=right]",1);
    assert.deepEqual(await clips(),[[0,192,true],...original.slice(2)]);
    await drag(".step [data-edge=right]",1);
    assert.match(await page.textContent("#seqError"),/ocupado/);
    assert.deepEqual(await clips(),[[0,192,true],...original.slice(2)]);
    await click("#seqUndo");assert.deepEqual(await clips(),original);
    await click("#seqRedo");
    await drag(".step [data-edge=left]",1);
    assert.deepEqual((await clips())[0],[96,96,true]);
    await drag(".step strong",-1);
    assert.deepEqual((await clips())[0],[0,96,true]);
    await click(".slot:enabled");await page.fill("#swap","D/F#");await click("#swapForm button");
    assert.equal(await page.textContent(".step:nth-child(2) strong"),"D/F#");
    await click("#addBar");
    assert.equal(await page.locator(".slot").count(),8);
    await click("#removeBar");
    assert.equal(await page.locator(".slot").count(),4);
    await click("#addRest");await page.selectOption("#duration","2");
    assert.deepEqual((await clips()).at(-1),[384,192,false]);
    await click("#removeBar");await click("#confirmBar");
    assert.equal((await clips()).length,4);
    await click("#seqClear");
    await page.fill("#addSymbols","C/E D/F#");await page.press("#addSymbols","Enter");
    await page.selectOption("#seqMeter","6/8");
    assert.equal(await page.locator(".slot").count(),4);
    await click(".step:nth-child(2)");await page.selectOption("#duration","5");
    assert.deepEqual(await clips(),[[0,192,true],[192,480,true]]);
    await page.selectOption("#instrument","bass");
    assert.equal(await page.inputValue("#mode"),"root");
    await page.selectOption("#mode","arp4");
    await page.selectOption("#rhythm","samba");
    await click("#ruler button:nth-child(3)");
    assert.equal(await position(),25);
    await click("#runLoop");await page.waitForSelector(".step:nth-child(2).running");
    await click("#expandSequence");
    const a=await position();
    await page.waitForTimeout(250);
    assert(await position()>a);
    await click("#expandSequence");
    await click("#duplicate");
    assert.equal(await page.textContent("#runLoop"),"Pausar");
    assert(await position()>10);
    await page.selectOption("#instrument","wah");
    await page.selectOption("#rhythm","blues");
    await page.waitForTimeout(150);await click("#runLoop");
    const paused=await position();await page.waitForTimeout(220);
    assert.equal(await position(),paused);
    await click("#runLoop");await page.waitForTimeout(150);
    assert(await position()>paused);
    await click("#stopSequence");assert.equal(await position(),0);
    await page.reload();await click("#expandSequence");
    assert.equal(await page.inputValue("#instrument"),"wah");
    assert.equal(await page.inputValue("#rhythm"),"blues");
    assert.equal(await page.inputValue("#seqMeter"),"6/8");
    assert.equal((await clips()).length,3);
    const report=await page.evaluate(async()=>{
      const saved=read("sequence",null);
      const [first,last]=saved.clips.map(c=>c.shape);
      const chords=[first,last].map(s=>identify(s).find(c=>c.root===s.root));
      const config=Rhythm.settings({},120,"4/4");
      const variants=new Set();
      for(const style of Object.keys(Rhythm.styles)){
        const events=Rhythm.arrange({...saved,clips:[{start:0,ticks:768,shape:first}]},chords,{...config,rhythm:style});
        variants.add(JSON.stringify(events));
      }
      let checked=0;
      const context=new AudioContext();
      for(const group of Object.values(instrumentSamples))for(const data of Object.values(group)){
        const b=await context.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
        if(b.duration>1 && b.getChannelData(0).some(x=>Math.abs(x)>.02))checked++;
      }
      await context.close();
      const bass=chords.map(c=>Object.keys(Rhythm.modes("bass")).map(mode=>Rhythm.bassNotes(c,mode)));
      const signatures=["2/4","3/4","4/4","6/8","9/8","12/8"].map(meter=>{
        const {bar}=Sequence.meter(meter);
        const track={clips:[{start:0,ticks:bar,shape:first},{start:bar,ticks:bar,shape:null}],bars:0,meter};
        return [bar,...[45,120,300].map(bpm=>{
          const ev=Rhythm.arrange(track,chords,{...config,meter,bpm,click:true});
          if(ev.some(e=>!e.click && e.tick+e.duration>bar))throw Error("Nota sobre a pausa");
          return ev.filter(e=>e.click).length;
        })];
      });
      localStorage.setItem("acordes.sequence",JSON.stringify([first,{...last,beats:3}]));
      localStorage.setItem("acordes.transport",JSON.stringify({bpm:150,meter:"6/8",rhythm:"arp",loop:false}));
      return {variants:variants.size,checked,bass,signatures};
    });
    assert.equal(report.variants,12);assert.equal(report.checked,64);
    for(const [i,group] of report.bass.entries())for(const pitches of group){
      assert.equal(pitches[0]%12,i?6:4);
      assert(pitches.every(n=>n>=28 && n<=63));
    }
    assert.deepEqual(report.signatures,[[192,4,4,4],[288,6,6,6],[384,8,8,8],[192,12,12,12],[288,18,18,18],[384,24,24,24]]);
    await page.reload();await click("#expandSequence");
    assert.equal(await page.inputValue("#mode"),"arp");
    assert.equal(await page.getAttribute("#loop","aria-pressed"),"false");
    assert.deepEqual(await page.locator(".step span").allTextContents(),["2 tempos","1 tempo"]);
    await click("#loop");await click("#seqClear");
    await page.fill("#addSymbols","C/E | D/F#");await page.press("#addSymbols","Enter");
    await page.selectOption("#instrument","upright");
    await page.fill("#seqTempo","300");await page.press("#seqTempo","Enter");
    await page.evaluate(()=>{
      window.times=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        window.times.push([args[0],this.context.currentTime]);
        return start.apply(this,args);
      };
    });
    await click("#runLoop");
    await page.waitForFunction(()=>window.times.length>=8);
    const times=await page.evaluate(()=>window.times);
    for(let i=1;i<times.length;i++)assert(Math.abs(times[i][0]-times[i-1][0]-.2)<.00001);
    assert(times.every(([t,now])=>t>=now));
    await click("#stopSequence");
    assert.deepEqual(errors,[]);
    console.log("Orientação, sobreposição de cliques, grade, edição ao vivo, transporte, loop, migração, 12 estilos e 64 novas amostras aprovados.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
