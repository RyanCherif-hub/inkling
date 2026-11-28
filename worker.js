// Cloudflare Pages advanced mode: serves the site and proxies /api/gemini/* with the secret key.
const UP='https://generativelanguage.googleapis.com/v1beta/';
async function proxy(request,env,path){
  if(!env.GEMINI_KEY)return json({error:{message:'Server key not configured'}},500);
  if(env.ACCESS_CODE&&request.headers.get('x-access-code')!==env.ACCESS_CODE)return json({error:{message:'Wrong passcode'}},401);
  if(!/^models(\/[A-Za-z0-9._:\-]+)?$/.test(path))return json({error:{message:'Not allowed'}},403);
  if(request.method!=='GET'&&request.method!=='POST')return json({error:{message:'Method not allowed'}},405);
  const url=new URL(request.url);
  const body=request.method==='POST'?await request.arrayBuffer():undefined;
  if(body&&body.byteLength>12e6)return json({error:{message:'Too large'}},413);
  const r=await fetch(UP+path+url.search,{method:request.method,headers:{'content-type':'application/json','x-goog-api-key':env.GEMINI_KEY},body});
  const h=new Headers();for(const k of ['content-type','cache-control'])if(r.headers.get(k))h.set(k,r.headers.get(k));
  h.set('cache-control','no-store');
  return new Response(r.body,{status:r.status,headers:h});
}
const json=(o,s)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default {
  async fetch(request,env){
    const u=new URL(request.url);
    if(u.pathname.startsWith('/api/gemini/'))return proxy(request,env,u.pathname.slice('/api/gemini/'.length));
    if(u.pathname==="/worker.js"||u.pathname==="/wrangler.jsonc")return new Response("Not found",{status:404});
    return env.ASSETS.fetch(request);
  }
};
