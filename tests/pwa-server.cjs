const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const base=path.resolve(__dirname,"../docs");
const types={html:"text/html",webmanifest:"application/manifest+json",js:"text/javascript",css:"text/css",png:"image/png",svg:"image/svg+xml",woff2:"font/woff2",webp:"image/webp",txt:"text/plain"};
function serve(prefix='/'){
  const server=http.createServer((req,res)=>{
    const target=new URL(req.url,"http://localhost").pathname;
    if(!target.startsWith(prefix)){res.writeHead(404);res.end();return;}
    const name=target===prefix?"/index.html":"/"+target.slice(prefix.length);
    const type=types[name.split(".").pop()];
    if(!type||!/^\/(?:src\/|assets\/)?[\w-]+\.[a-z0-9]+$/.test(name)){
      res.writeHead(404);res.end();return;
    }
    fs.readFile(path.join(base,name),(err,body)=>{
      if(err){res.writeHead(404);res.end();return;}
      res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-store"});res.end(body);
    });
  });
  return new Promise(resolve=>server.listen(0,"127.0.0.1",()=>resolve({server,url:"http://127.0.0.1:"+server.address().port+prefix})));
}
module.exports=serve;
if(require.main===module)serve().then(({url})=>console.log(url));
