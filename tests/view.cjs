const {chromium}=require("playwright-core");
const path = require("node:path");
const {pathToFileURL}=require("node:url");
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try {
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e));
 await page.goto(pathToFileURL(path.resolve("dist/index.html")).href);
 await page.click("#confirmOrientation");
 await page.evaluate(()=>document.fonts.ready);
 for(let [width,height] of [[1440,900],[1280,720],[390,844],[1024,768],[1920,1080]]) {
   await page.setViewportSize({width,height});
   await page.waitForTimeout(150);
   await page.screenshot({path:path.join(process.env.TEMP,'acordes-'+width+'.png'),fullPage:true});
 }
} finally{await browser.close()}
})();
