// Cloudflare Pages advanced mode: serves the site and proxies /api/gemini/* with the secret key.
const UP='https://generativelanguage.googleapis.com/v1beta/';
async function proxy(request,env,path){
  if(!env.GEMINI_KEY)return json({error:{message:'Server key not configured'}},500);
  if(env.ACCESS_CODE&&!same(request.headers.get('x-access-code')||'',env.ACCESS_CODE))return json({error:{message:'Wrong passcode'}},401);
  // Only what the app uses: list models (GET) and generate text (POST). Nothing else reaches Google.
  const list=request.method==='GET'&&path==='models';
  const gen=request.method==='POST'&&/^models\/[A-Za-z0-9._-]+:(generateContent|streamGenerateContent)$/.test(path);
  if(!list&&!gen)return json({error:{message:'Not allowed'}},403);
  const url=new URL(request.url);
  url.searchParams.delete('key'); // a caller can never swap in their own key
  const body=request.method==='POST'?await request.arrayBuffer():undefined;
  if(body&&body.byteLength>12e6)return json({error:{message:'Too large'}},413);
  const r=await fetch(UP+path+url.search,{method:request.method,headers:{'content-type':'application/json','x-goog-api-key':env.GEMINI_KEY},body});
  const h=new Headers();for(const k of ['content-type','cache-control'])if(r.headers.get(k))h.set(k,r.headers.get(k));
  h.set('cache-control','no-store');
  return new Response(r.body,{status:r.status,headers:h});
}
const same=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}; // constant-time compare
const json=(o,s)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default {
  async fetch(request,env){
    const u=new URL(request.url);
    if(u.pathname.startsWith('/api/gemini/'))return proxy(request,env,u.pathname.slice('/api/gemini/'.length));
    if(u.pathname==="/worker.js"||u.pathname==="/wrangler.jsonc")return new Response("Not found",{status:404});
    return env.ASSETS.fetch(request);
  }
};
