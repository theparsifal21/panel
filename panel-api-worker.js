// PANEL MangaDex adapter. Deploy separately to Cloudflare Workers.
const origin="https://theparsifal21.github.io";
export default {async fetch(req){
 const u=new URL(req.url), headers={"Access-Control-Allow-Origin":origin,"Content-Type":"application/json","Access-Control-Allow-Methods":"GET, OPTIONS"};
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="GET")return new Response("{}",{status:405,headers});
 const uuid="[0-9a-f-]{36}";
 const path=u.pathname.replace(/^\/panel-api/,"");
 if(!new RegExp("^(?:/manga|/manga/"+uuid+"/feed|/at-home/server/"+uuid+")$","i").test(path))return new Response("{}",{status:404,headers});
 try{const r=await fetch("https://api.mangadex.org"+path+u.search,{headers:{"Accept":"application/json","User-Agent":"PANEL/2.0 (theparsifal21.github.io/panel/)"}});return new Response(await r.text(),{status:r.status,headers});}catch{return new Response('{"error":"Provider unavailable"}',{status:502,headers});}
}};