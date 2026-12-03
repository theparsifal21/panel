// PANEL MangaDex adapter. Deploy separately to Cloudflare Workers.
const origin="https://theparsifal21.github.io";
export default {async fetch(req,env){
 const u=new URL(req.url), headers={"Access-Control-Allow-Origin":origin,"Content-Type":"application/json","Access-Control-Allow-Methods":"GET, OPTIONS","Access-Control-Allow-Headers":"Authorization"};
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="GET")return new Response("{}",{status:405,headers});
 if(u.pathname.startsWith("/panel-api/taddy/")){
 const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(!env.TADDY_USER_ID||!env.TADDY_API_KEY)return reply({error:"Taddy credentials not configured"},503);
 // Keep the credentialed provider private to requests from the PANEL browser origin.
 // Origin checks alone are not authentication; protect this route with a secret token.
 if(!env.PANEL_TADDY_TOKEN||req.headers.get("Authorization")!=="Bearer "+env.PANEL_TADDY_TOKEN)return reply({error:"Taddy access token required"},401);
 let query,variables;
 const id=u.searchParams.get("id")||"", term=(u.searchParams.get("title")||"").trim(), page=Number(u.searchParams.get("page")||1);
 if(u.pathname==="/panel-api/taddy/search"&&term&&term.length<=200){
 query="query($term:String){search(term:$term,filterForTypes:COMICSERIES,isSafeMode:true,limitPerPage:10){comicSeries{uuid name isBlocked}}}";variables={term};
 }else if(u.pathname==="/panel-api/taddy/series"&&/^[0-9a-f-]{36}$/i.test(id)&&Number.isInteger(page)&&page>=1&&page<=1000){
 query="query($id:ID,$page:Int){getComicSeries(uuid:$id){uuid name isBlocked totalIssuesCount issues(page:$page,limitPerPage:25,sortOrder:OLDEST){uuid name isRemoved isBlocked}}}";variables={id,page};
 }else if(u.pathname==="/panel-api/taddy/issue"&&/^[0-9a-f-]{36}$/i.test(id)){
 query="query($id:ID){getComicIssue(uuid:$id){uuid seriesUuid isRemoved isBlocked imageUrls}}";variables={id};
 }else return reply({error:"Invalid Taddy endpoint or parameters"},400);
 try{const r=await fetch("https://api.taddy.org",{method:"POST",headers:{"Content-Type":"application/json","X-USER-ID":env.TADDY_USER_ID,"X-API-KEY":env.TADDY_API_KEY},body:JSON.stringify({query,variables})});const j=await r.json();return reply(j,r.status)}catch{return reply({error:"Taddy unavailable"},502)}
 }
 const uuid="[0-9a-f-]{36}";
 const path=u.pathname.replace(/^\/panel-api/,"");
 if(!new RegExp("^(?:/manga|/manga/"+uuid+"/feed|/at-home/server/"+uuid+")$","i").test(path))return new Response("{}",{status:404,headers});
 try{const r=await fetch("https://api.mangadex.org"+path+u.search,{headers:{"Accept":"application/json","User-Agent":"PANEL/2.0 (theparsifal21.github.io/panel/)"}});return new Response(await r.text(),{status:r.status,headers});}catch{return new Response('{"error":"Provider unavailable"}',{status:502,headers});}
}};