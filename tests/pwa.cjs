const {chromium,webkit}=require("playwright-core");
const assert=require("node:assert/strict");
const path=require("node:path");
const serve=require("./pwa-server.cjs");
const safari=process.argv.includes("--webkit");
(async()=>{
  const browser=safari?await webkit.launch():await chromium.launch({channel:"msedge"});
  const {server,url}=await serve(process.argv.includes("--pages")?"/LOVE.PRO/":"/");
  try{
    const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
    const p=await ctx.newPage();
    p.setDefaultTimeout(12000);
    const errors=[];
    p.on("pageerror",e=>{errors.push(e.message);console.log(e.message.slice(0,140))});
    await p.goto(url);
    await p.tap("#confirmOrientation");
    await p.waitForSelector("#stepCount");
    assert.match(await p.locator("#board .state").first().getAttribute("aria-label"),/^6ª corda/);
    const tap=sel=>p.locator(sel).first().tap();
    const check=async()=>{
      const width=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
      assert(width[0]<=width[1]+1,JSON.stringify(width));
    };
    await check();
    for(const [i,f] of [[0,3],[3,0],[4,2],[5,3]]) await tap(`[data-i="${i}"][data-f="${f}"]`);
    assert.equal(await p.textContent("#symbol"),"G(♭5) (sem 3ª)");
    assert.equal(await p.textContent("#description"),"Sol com quinta diminuta, sem terça");
    assert.equal(await p.textContent("#play"),"Ouvir acorde");
    await check();
    assert.equal(await p.textContent("#symbol sup"),"(sem 3ª)");
    await tap("#save");
    await tap("#sendChord");
    assert.equal(await p.textContent(".step strong sup"),"(sem 3ª)");
    await tap("#progressions");assert.equal(await p.isVisible("#editor"),true);
    await tap("#progressions");assert.equal(await p.isHidden("#editor"),true);
    assert.equal(await p.textContent(".step strong sup"),"(sem 3ª)");
    await tap("#settings");await p.selectOption("#notation","international");await tap("#ok");
    assert.equal(await p.textContent("#symbol"),"G(♭5) (omit3)");
    assert.equal(await p.textContent(".step strong sup"),"(omit3)");
    await tap("#favorites");
    assert.equal(await p.textContent(".entry strong sup"),"(omit3)");
    await tap("#close");
    await p.waitForFunction(()=>localStorage.getItem("acordes.recent")?.includes("3,-1,-1,0,2,3"));
    await tap("#history");
    assert.equal(await p.textContent(".entry strong sup"),"(omit3)");
    await tap(".entry button");
    await tap("#settings");await p.selectOption("#notation","br");await tap("#ok");
    await tap("#expandSequence");await tap("#seqClear");await tap("#expandSequence");
    await tap("#arpeggio");
    assert.equal(await p.textContent("#leaveMap"),"Voltar ao acorde");
    await tap("#leaveMap");
    await tap("#clear");
    await tap("#installLove");
    await p.waitForSelector("#installPanel[open]");
    assert.match(await p.getAttribute("#installPanel a","href"),/LOVE\.PRO\/releases\/latest\/download\/Love-Windows-x64\.exe$/);
    await tap("#installIOS summary"); await check();
    await p.screenshot({path:path.join(process.env.TEMP,"love-install.png")});
    await tap("#installAndroid summary"); await check();
    await tap("#installPanel button");
    await tap("#settings");await p.waitForSelector("#offlineStatus");
    assert.equal(await p.isChecked("#flip"),true);
    assert.equal(await p.isChecked("#rightToLeft"),true);
    await p.setViewportSize({width:320,height:568});
    const top=await p.locator("#flip").boundingBox(),direction=await p.locator("#rightToLeft").boundingBox();
    assert.ok(Math.abs(top.x-direction.x)<1,"As caixas de seleção devem ficar alinhadas");
    await p.setViewportSize({width:390,height:844});
    await tap("#rightToLeft");
    await tap("#flip");
    await p.waitForFunction(()=>document.querySelector("#offlineStatus").textContent.includes("Disponível offline"));
    await tap("#ok");
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await p.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.scope)),url);
    const count=await p.evaluate(async()=>{
      const cache=await caches.open((await caches.keys()).find(x=>x.startsWith("acordes-static-")));
      return (await cache.keys()).length;
    });
    assert.equal(count,27);
    for(const font of ["750 24px Outfit","700 18px Onest","400 15px Figtree"]){
      assert.ok(await p.evaluate(async spec=>(await document.fonts.load(spec)).length>0,font),font);
    }
    console.log("Recursos em cache:",count);
    await p.fill("#lookup","Dm7");await p.press("#lookup","Enter");
    await tap("#sendChord");await tap("#save");
    await check();
    await p.screenshot({path:path.join(process.env.TEMP,"acordes-pwa-"+(safari?"webkit":"edge")+".png")});
    await p.close();
    await new Promise(done=>{server.close(done);server.closeAllConnections()});
    const offline=await ctx.newPage();offline.setDefaultTimeout(12000);
    offline.on("pageerror",e=>errors.push(e.message));
    await offline.goto(url);
    await offline.waitForSelector("#sequenceLine button");
    assert.match(await offline.locator("#board .state").first().getAttribute("aria-label"),/^1ª corda/);
    assert.equal(await offline.getAttribute("#board","dir"),"ltr");
    const icons=await offline.evaluate(async()=>{
      const app=await (await fetch(document.querySelector('link[rel=manifest]').href)).json();
      const urls=[document.querySelector('.brand img').src,document.querySelector('#installTitle img').src,
        ...Array.from(document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]'),el=>el.href),
        ...app.icons.map(icon=>new URL(icon.src,location.href).href)];
      return await Promise.all([...new Set(urls)].map(async url=>{
        const img=new Image();
        img.src=url;
        await img.decode();
        return [new URL(url).search,img.naturalWidth>0];
      }));
    });
    assert.equal(icons.length,4);
    assert.match(icons[0][0],/^\?v=[a-f0-9]{12}$/);
    assert.ok(icons.every(([query,decoded])=>query===icons[0][0] && decoded));
    console.log("Logo e ícones de instalação disponíveis offline.");
    assert.equal(await offline.textContent(".step strong"),"Dm7");
    await offline.tap("#favorites");assert.match(await offline.textContent("#content"),/Dm7/);await offline.tap("#close");
    for(const i of [1,2,3,4])await offline.tap('.cell[data-i="'+i+'"][data-f="2"]');
    assert.equal(await offline.textContent("#symbol"),"B7(4/9)");
    await offline.tap("#sendChord");await offline.tap("#expandSequence");
    for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[844,390],[932,430]]){
      await offline.setViewportSize({width,height});
      await offline.waitForTimeout(120);
      assert(await offline.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Largura "+width);
    }
    if(await offline.evaluate(()=>typeof AudioContext==="function")){
    await offline.tap("#runLoop");
    await offline.waitForSelector(".step.running",{timeout:5000}).catch(async e=>{
      console.log(await offline.evaluate(()=>[typeof AudioContext,document.querySelector("#seqError").textContent,document.querySelector("#runLoop").textContent,document.body.className]),errors);
      throw e;
    });await offline.tap("#runLoop");
    const n=await offline.evaluate(async()=>{
      const ctx=new AudioContext();
      const results=await Promise.all(Object.values(nylonSamples).map(b=>ctx.decodeAudioData(Uint8Array.from(atob(b),s=>s.charCodeAt(0)).buffer)));
      await ctx.close();return results.filter(b=>b.duration>0).length;
    });
    assert.equal(n,12);
    console.log("Reprodução e 12 amostras MP3 aprovadas.");
    }else{
      assert(safari);
      await offline.tap("#runLoop");
      await offline.waitForSelector("#toast.show");
      assert.match(await offline.textContent("#toast"),/áudio não está disponível/);
      console.log("Sem Web Audio neste ambiente. Reprodução não verificada.");
    }
    await offline.tap("#scales");await offline.waitForSelector("#scaleType");
    assert.deepEqual(errors,[]);
    console.log("Sem servidor: motor, posições, favoritos, progressão e escalas aprovados.");
  }finally{if(server.listening)server.close();await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,600),e.stack.split("\n").slice(-3));process.exitCode=1});
