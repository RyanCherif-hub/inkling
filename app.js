(()=>{
'use strict';
const VERSION='1.0.0';
/* never render null/undefined/false children (optional elements) */
for(const m of ['append','prepend','replaceChildren']){const o=Element.prototype[m];Element.prototype[m]=function(...a){return o.apply(this,a.filter(x=>x!=null&&x!==false))}}
let animT=null;
function pulseAnim(ms=1000){document.body.classList.add('anim');clearTimeout(animT);animT=setTimeout(()=>document.body.classList.remove('anim'),ms)}
const IS_ELECTRON=/Electron\//.test(navigator.userAgent);
const wide=()=>window.matchMedia('(min-width:1000px)').matches;

/* ============ tiny toolkit ============ */
const NS='http://www.w3.org/2000/svg';
const $=(s,r=document)=>r.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const DAY=864e5;
const PAL=['#e4572e','#2f3e9e','#3f8f6b','#d9a21b','#a64ca6','#1c8fb5','#8a5a44'];
const AFTER=new Set(['value','checked','selected','disabled']);
function h(tag,attrs,...kids){
  const svg=tag.startsWith('svg:');
  const e=svg?document.createElementNS(NS,tag.slice(4)):document.createElement(tag);
  const late=[];
  for(const k in (attrs||{})){
    const v=attrs[k]; if(v==null||v===false)continue;
    if(k==='class')e.setAttribute('class',v);
    else if(k==='style'&&typeof v==='object'){for(const sk in v){if(sk.startsWith('--'))e.style.setProperty(sk,v[sk]);else e.style[sk]=v[sk]}}
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
    else if(k==='text')e.textContent=v;
    else if(AFTER.has(k)&&!svg)late.push([k,v]);
    else e.setAttribute(k,v===true?'':v);
  }
  for(const x of kids.flat(3)){ if(x==null||x===false)continue; e.append(x.nodeType?x:document.createTextNode(x)); }
  for(const [k,v] of late)e[k]=v;
  return e;
}
const S_=(t,a,...c)=>h('svg:'+t,a,...c);
const ICONS={
 back:'<path d="M15 5l-7 7 7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 photo:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10.5" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5L21 16"/>',
 tag:'<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="8" cy="8" r="1.3"/>',
 ai:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 notes:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
 chart:'<path d="M4 20V4M4 20h16"/><path d="M8 15l4-5 3 3 4-6"/>',
 sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
 front:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>',
 bold:'<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>',italic:'<path d="M10 5h7M7 19h7M14 5l-4 14"/>',
 list:'<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="4.5" cy="7" r=".9"/><circle cx="4.5" cy="12" r=".9"/><circle cx="4.5" cy="17" r=".9"/>',
 todo:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.2l2.5 2.5 4.5-5"/>',
 head:'<path d="M6 5v14M18 5v14M6 12h12"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',
 pin:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 rot:'<path d="M20 12a8 8 0 11-2.4-5.7M20 4v5h-5"/>',rsz:'<path d="M9 15l6-6M10 9h5v5"/>',frame:'<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M5 16h14"/>',
 cap:'<path d="M5 8h14M5 12h14M5 16h8"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 scan:'<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M7 12h10"/>',
 share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',key:'<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5L20 3M16 7l3 3"/>',
 music:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',review:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>'
};
function ic(n,sz=22){const s=document.createElement('span');s.className='ic';s.innerHTML=`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||''}</svg>`;return s}
const fmt=n=>{n=+n;return isFinite(n)?String(+n.toFixed(2)):'–'};
const dShort=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const dLong=d=>d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ago=t=>{const d=Math.floor((Date.now()-t)/DAY);return d<=0?'Today':d===1?'Yesterday':d<7?d+' days ago':dShort(t)};
const toast=(m)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
const b2d=b=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=()=>rej(f.error);f.readAsDataURL(b)});
const d2b=d=>{const [m,b]=d.split(',');const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:(m.match(/:(.*?);/)||[])[1]||'image/jpeg'})};

/* ============ storage (IndexedDB, graceful fallback) ============ */
const DB={idb:null,mem:{notes:new Map(),photos:new Map(),meta:new Map()},
 async open(){
  try{this.idb=await new Promise((res,rej)=>{const r=indexedDB.open('inkling',1);
   r.onupgradeneeded=()=>{for(const s of ['notes','photos','meta'])r.result.createObjectStore(s,{keyPath:'id'})};
   r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'));setTimeout(()=>rej(new Error('timeout')),2500)})}
  catch(e){this.idb=null}
 },
 run(s,mode,fn){return new Promise((res,rej)=>{try{const t=this.idb.transaction(s,mode),rq=fn(t.objectStore(s));t.oncomplete=()=>res(rq&&rq.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)}catch(e){rej(e)}})},
 async all(s){if(this.idb){try{return await this.run(s,'readonly',st=>st.getAll())}catch(e){}}return [...this.mem[s].values()]},
 async get(s,id){if(this.mem[s].has(id))return this.mem[s].get(id);if(this.idb){try{return await this.run(s,'readonly',st=>st.get(id))}catch(e){}}return null},
 async put(s,o){this.mem[s].set(o.id,o);if(this.idb){try{await this.run(s,'readwrite',st=>st.put(o))}catch(e){}}},
 async del(s,id){this.mem[s].delete(id);if(this.idb){try{await this.run(s,'readwrite',st=>st.delete(id))}catch(e){}}}
};
const getMeta=async k=>{const r=await DB.get('meta',k);return r?r.value:null};
const setMeta=(k,v)=>DB.put('meta',{id:k,value:v});
const urls=new Map();
async function photoURL(id){if(urls.has(id))return urls.get(id);const r=await DB.get('photos',id);if(!r||!r.blob)return '';const u=URL.createObjectURL(r.blob);urls.set(id,u);return u}

/* ============ state & model ============ */
const S={notes:[],labels:[],plan:[],showDone:false,pdue:'today',prefs:{theme:'auto',paper:'ruled',aiModel:'',textSize:'normal'},view:'notes',q:'',filter:null,cur:null,entry:false};
const TYPES={
 number:{name:'Number',viz:['none','ring','bar']},series:{name:'Series',viz:['line','bars','spark']},
 text:{name:'Text',viz:['none']},date:{name:'Date',viz:['none','countdown']},check:{name:'Check',viz:['none']},rating:{name:'Rating',viz:['none']}};
const VIZ={none:'Plain',ring:'Ring',bar:'Progress bar',line:'Line',bars:'Bars',spark:'Sparkline',countdown:'Countdown'};
const newVar=(o={})=>Object.assign({id:uid(),label:'',type:'number',unit:'',viz:'none',color:PAL[0],value:0,max:100,points:[]},o);
const newNote=(o={})=>Object.assign({id:uid(),title:'',body:'',vars:[],stickers:[],pinned:false,color:PAL[Math.floor(Math.random()*PAL.length)],paper:null,activity:[],created:Date.now(),updated:Date.now()},o);
const persist=n=>DB.put('notes',n);
const saveLabels=()=>setMeta('labels',S.labels);
const savePrefs=()=>setMeta('prefs',S.prefs);
const savePlan=()=>setMeta('plan',S.plan);
const OK=new Set(['B','STRONG','I','EM','U','DIV','P','BR','UL','OL','LI','H2','BLOCKQUOTE','SPAN']);
function cleanHTML(html){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html'),out=document.createElement('div');
  (function walk(src,dst){for(const n of src.childNodes){if(n.nodeType===3)dst.append(n.textContent);else if(n.nodeType===1){if(OK.has(n.tagName)){const e=document.createElement(n.tagName);
    if(n.tagName==='UL'&&n.classList.contains('cl'))e.className='cl';if(n.tagName==='LI'&&n.classList.contains('done'))e.className='done';
    walk(n,e);dst.append(e)}else if(!['SCRIPT','STYLE','IFRAME','OBJECT','EMBED'].includes(n.tagName))walk(n,dst)}}})(d.body,out);
  return out.innerHTML;
}
const plain=html=>{const d=document.createElement('div');d.innerHTML=cleanHTML(html||'');d.querySelectorAll('div,p,li,h2,br,blockquote').forEach(e=>e.append(' '));return d.textContent.replace(/\s+/g,' ').trim()};
const words=n=>{const t=plain(n.body);return t?t.split(' ').length:0};
const lastVal=v=>v.type==='series'?(v.points.length?v.points[v.points.length-1].v:null):v.value;
function mdOf(note){
  const lines=[];lines.push('# '+(note.title||'Untitled'),'');
  const d=document.createElement('div');d.innerHTML=cleanHTML(note.body||'');
  (function walk(el,pre){for(const n of el.childNodes){
    if(n.nodeType===3){if(n.textContent.trim())lines.push(pre+n.textContent.trim());continue}
    const t=n.tagName;
    if(t==='H2')lines.push('','## '+n.textContent.trim());
    else if(t==='UL'||t==='OL'){const cl=n.classList.contains('cl');[...n.children].forEach((li,i)=>lines.push((cl?`- [${li.classList.contains('done')?'x':' '}] `:t==='OL'?`${i+1}. `:'- ')+li.textContent.trim()))}
    else if(t==='BLOCKQUOTE')n.textContent.split('\n').forEach(l=>lines.push('> '+l.trim()));
    else if(t==='BR')lines.push('');
    else if(t==='DIV'||t==='P'){if(n.querySelector('ul,ol,h2,blockquote'))walk(n,pre);else lines.push(n.textContent.trim())}
    else lines.push(n.textContent.trim());}})(d,'');
  if(note.music)lines.push('','Music: '+note.music);
  if((note.vars||[]).length){lines.push('','## Variables','','| Label | Value |','|---|---|');
    for(const v of note.vars){const val=v.type==='series'?v.points.map(p=>fmt(p.v)).join(', '):v.type==='check'?(v.value?'yes':'no'):String(v.value);lines.push(`| ${v.label} | ${val}${v.unit?' '+v.unit:''} |`)}}
  return lines.join('\n').replace(/\n{3,}/g,'\n\n');
}

/* ============ charts (hand-rolled SVG) ============ */
function curve(P){let d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);for(let i=1;i<P.length;i++){const mx=(P[i-1][0]+P[i][0])/2;d+=` C${mx.toFixed(1)} ${P[i-1][1].toFixed(1)} ${mx.toFixed(1)} ${P[i][1].toFixed(1)} ${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)}`}return d}
function ring(val,max,color,size=64,sw=7){const r=size/2-sw/2-1,c=2*Math.PI*r,p=clamp((+val||0)/(max||100),0,1);
 return S_('svg',{viewBox:`0 0 ${size} ${size}`,width:size,height:size,style:'flex:none'},
  S_('circle',{cx:size/2,cy:size/2,r,fill:'none',stroke:'var(--rule)','stroke-width':sw}),
  S_('circle',{class:'rg',cx:size/2,cy:size/2,r,fill:'none',stroke:color,'stroke-width':sw,'stroke-linecap':'round','stroke-dasharray':`${(c*p).toFixed(1)} ${c.toFixed(1)}`,transform:`rotate(-90 ${size/2} ${size/2})`}))}
function spark(vals,color,w=60,hh=20){const svg=lineSmall(vals,color,w,hh,false);svg.removeAttribute('class');svg.setAttribute('width',w);svg.setAttribute('height',hh);return svg}
function lineSmall(vals,color,w=150,hh=54,area=true){
  if(!vals.length)return S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart'});
  const pad=4,n=vals.length;let lo=Math.min(...vals),hi=Math.max(...vals);if(lo===hi){lo-=1;hi+=1}
  const X=i=>pad+(n===1?(w-2*pad)/2:i*(w-2*pad)/(n-1)),Y=v=>hh-pad-(v-lo)/(hi-lo)*(hh-2*pad);
  const P=vals.map((v,i)=>[X(i),Y(v)]),gid='g'+uid();
  const svg=S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart'});
  if(area&&n>1){svg.append(S_('defs',{},S_('linearGradient',{id:gid,x1:0,y1:0,x2:0,y2:1},S_('stop',{offset:'0','stop-color':color,'stop-opacity':.32}),S_('stop',{offset:'1','stop-color':color,'stop-opacity':0}))));
   svg.append(S_('path',{d:curve(P)+` L${P[n-1][0]} ${hh} L${P[0][0]} ${hh}Z`,fill:`url(#${gid})`}))}
  if(n>1)svg.append(S_('path',{class:'draw',pathLength:1,d:curve(P),fill:'none',stroke:color,'stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round'}));
  const l=P[n-1];svg.append(S_('circle',{cx:l[0],cy:l[1],r:3.4,fill:color,stroke:'var(--card)','stroke-width':1.5}));
  return svg}
function barsSmall(vals,color,w=150,hh=54){
  const n=vals.length,pad=3,max=Math.max(...vals,1),gap=n>8?2:4,bw=(w-pad*2-gap*(n-1))/Math.max(n,1);
  const svg=S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart bars'});
  vals.forEach((v,i)=>{const bh=Math.max(2,(Math.max(v,0)/max)*(hh-pad*2));svg.append(S_('rect',{x:(pad+i*(bw+gap)).toFixed(1),y:(hh-pad-bh).toFixed(1),width:Math.max(bw,1).toFixed(1),height:bh.toFixed(1),rx:Math.min(3,bw/2),fill:color,opacity:i===n-1?1:.45}))});
  return svg}
function bigLine(pts,color,w=340,hh=160){
  const L=36,B=22,T=10,R=10,vals=pts.map(p=>p.v);let lo=Math.min(...vals),hi=Math.max(...vals);if(lo===hi){lo-=1;hi+=1}const pd=(hi-lo)*.14;lo-=pd;hi+=pd;
  const t0=pts[0].t,span=pts[pts.length-1].t-t0,n=pts.length;
  const X=(p,i)=>L+(span>0?(p.t-t0)/span:(n===1?.5:i/(n-1)))*(w-L-R),Y=v=>T+(1-(v-lo)/(hi-lo))*(hh-T-B);
  const P=pts.map((p,i)=>[X(p,i),Y(p.v)]),gid='g'+uid();
  const svg=S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart'});
  svg.append(S_('defs',{},S_('linearGradient',{id:gid,x1:0,y1:0,x2:0,y2:1},S_('stop',{offset:'0','stop-color':color,'stop-opacity':.3}),S_('stop',{offset:'1','stop-color':color,'stop-opacity':0}))));
  for(let i=0;i<3;i++){const y=T+i*(hh-T-B)/2,val=hi-(hi-lo)*i/2;
   svg.append(S_('line',{x1:L,x2:w-R,y1:y,y2:y,stroke:'var(--line)','stroke-dasharray':'2 4'}),S_('text',{x:L-6,y:y+3.5,'text-anchor':'end','font-size':9.5,'font-family':'JetBrains Mono,monospace',fill:'var(--mute)'},fmt(val)))}
  svg.append(S_('text',{x:L,y:hh-5,'font-size':9.5,'font-family':'JetBrains Mono,monospace',fill:'var(--mute)'},dShort(pts[0].t)),S_('text',{x:w-R,y:hh-5,'text-anchor':'end','font-size':9.5,'font-family':'JetBrains Mono,monospace',fill:'var(--mute)'},dShort(pts[n-1].t)));
  if(n>1){svg.append(S_('path',{d:curve(P)+` L${P[n-1][0]} ${hh-B} L${P[0][0]} ${hh-B}Z`,fill:`url(#${gid})`}),S_('path',{class:'draw',pathLength:1,d:curve(P),fill:'none',stroke:color,'stroke-width':2.6,'stroke-linecap':'round','stroke-linejoin':'round'}))}
  P.forEach((p,i)=>svg.append(S_('circle',{cx:p[0],cy:p[1],r:i===n-1?4.6:3,fill:i===n-1?color:'var(--paper)',stroke:color,'stroke-width':2})));
  return svg}
function bigBars(items,color,w=340,hh=150,fmtLabel=x=>x){
  const L=8,B=24,T=14,n=items.length,max=Math.max(...items.map(i=>i.v),1),gap=8,bw=(w-L*2-gap*(n-1))/n;
  const svg=S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart bars'});
  svg.append(S_('line',{x1:L,x2:w-L,y1:hh-B,y2:hh-B,stroke:'var(--line)'}));
  items.forEach((it,i)=>{const bh=Math.max(3,(it.v/max)*(hh-B-T)),x=L+i*(bw+gap),c=it.color||color;
   svg.append(S_('rect',{x:x.toFixed(1),y:(hh-B-bh).toFixed(1),width:bw.toFixed(1),height:bh.toFixed(1),rx:Math.min(5,bw/2),fill:c,opacity:it.dim?.4:1}));
   if(it.show!==false)svg.append(S_('text',{x:x+bw/2,y:hh-B-bh-4,'text-anchor':'middle','font-size':9.5,'font-family':'JetBrains Mono,monospace',fill:'var(--ink)'},fmt(it.v)));
   if(it.l!=null)svg.append(S_('text',{x:x+bw/2,y:hh-8,'text-anchor':'middle','font-size':9,'font-family':'JetBrains Mono,monospace',fill:'var(--mute)'},fmtLabel(it.l)))});
  return svg}
function heatmap(map,weeks=16){
  const cell=17,gap=4,L=22,T=4,w=L+weeks*(cell+gap),hh=T+7*(cell+gap);
  const today=new Date(new Date().toDateString()),dow=(today.getDay()+6)%7;
  const start=new Date(today.getTime()-(dow+(weeks-1)*7)*DAY);
  const svg=S_('svg',{viewBox:`0 0 ${w} ${hh}`,class:'chart',style:'min-width:300px'});
  ['M','W','F'].forEach((d,i)=>svg.append(S_('text',{x:0,y:T+i*2*(cell+gap)+cell-4+(cell+gap)*0,'font-size':9,'font-family':'JetBrains Mono,monospace',fill:'var(--mute)'},d)));
  for(let c=0;c<weeks;c++)for(let r=0;r<7;r++){
    const d=new Date(start.getTime()+(c*7+r)*DAY);if(d>today)continue;
    const n=map.get(dayKey(d))||0;
    svg.append(S_('rect',{x:L+c*(cell+gap),y:T+r*(cell+gap),width:cell,height:cell,rx:5,fill:n?'var(--acc)':'var(--rule)',opacity:n?Math.min(1,.3+n*.22):1}));
  }
  return svg}

/* ============ variable cards ============ */
function varCard(v,onOpen,onChange){
  const c=v.color||PAL[0],el=h('div',{class:'vcard',style:{'--vc':c},onclick:onOpen}),unit=v.unit?h('small',{text:v.unit}):null;
  el.append(h('div',{class:'vl',text:v.label||'Untitled'}));
  if(v.type==='number'){
    const val=+v.value||0,max=+v.max||100;
    if(v.viz==='ring')el.append(h('div',{class:'vring'},ring(val,max,c,62),h('div',{},h('div',{class:'vnum'},fmt(val),unit),h('div',{class:'vsub',text:'of '+fmt(max)}))));
    else if(v.viz==='bar')el.append(h('div',{class:'vnum'},fmt(val),unit),h('div',{class:'vbar'},h('i',{style:{width:clamp(val/max*100,0,100)+'%'}})),h('div',{class:'vsub',text:Math.round(val/max*100)+'% of '+fmt(max)}));
    else el.append(h('div',{class:'vnum'},fmt(val),unit));
  }else if(v.type==='series'){
    const vals=v.points.map(p=>p.v),last=vals[vals.length-1],prev=vals[vals.length-2];
    el.append(h('div',{class:'vnum'},last==null?'–':fmt(last),unit));
    if(prev!=null){const d=last-prev;el.append(h('div',{class:'vsub '+(d>=0?'up':'down'),text:(d>=0?'▲ ':'▼ ')+fmt(Math.abs(d))+' vs last'}))}else el.append(h('div',{class:'vsub',text:vals.length?'1 entry':'no entries'}));
    if(vals.length)el.append(v.viz==='bars'?barsSmall(vals.slice(-10),c):lineSmall(vals,c,150,v.viz==='spark'?30:54,v.viz!=='spark'));
  }else if(v.type==='text')el.append(h('div',{class:'vtext',text:v.value||'—'}));
  else if(v.type==='date'){
    const d=v.value?new Date(v.value+'T00:00:00'):null;
    if(!d||isNaN(d))el.append(h('div',{class:'vtext',text:'—'}));
    else{const days=Math.round((d-new Date(new Date().toDateString()))/DAY);
     if(v.viz==='countdown')el.append(h('div',{class:'vnum'},String(Math.abs(days)),h('small',{text:days<0?'days ago':days===0?'today':'days left'})),h('div',{class:'vsub',text:d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}));
     else el.append(h('div',{class:'vtext',text:d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}),h('div',{class:'vsub',text:days===0?'today':days>0?'in '+days+' days':Math.abs(days)+' days ago'}))}
  }else if(v.type==='check'){
    const b=h('button',{class:'vchk'+(v.value?' on':''),'aria-label':'Toggle',onclick:e=>{e.stopPropagation();if(!onChange)return;v.value=!v.value;onChange(v);}},v.value?ic('check',20):null);
    el.append(h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},b,h('div',{class:'vsub',text:v.value?'done':'not yet'})));
  }else if(v.type==='rating'){
    el.append(h('div',{class:'dots'},[1,2,3,4,5].map(i=>h('i',{class:+v.value>=i?'on':''}))),h('div',{class:'vsub',text:(+v.value||0)+' / 5'}));
  }
  return el;
}
function miniVar(v){
  const c=v.color||PAL[0],val=lastVal(v);
  if(v.type==='series'&&v.points.length>1)return h('span',{class:'mini'},spark(v.points.map(p=>p.v),c,34,16),fmt(val)+(v.unit?' '+v.unit:''));
  if(v.type==='number'&&v.viz==='ring')return h('span',{class:'mini'},ring(val,v.max||100,c,20,4),fmt(val)+(v.unit?' '+v.unit:''));
  if(v.type==='number'||v.type==='series')return h('span',{class:'mini txt'},v.label+' '+(val==null?'–':fmt(val))+(v.unit?' '+v.unit:''));
  if(v.type==='check')return h('span',{class:'mini txt',style:{opacity:v.value?1:.6}},(v.value?'✓ ':'○ ')+v.label);
  if(v.type==='rating')return h('span',{class:'mini txt'},'★'.repeat(+v.value||0)+' '+v.label);
  if(v.type==='date'&&v.value){const d=Math.round((new Date(v.value+'T00:00:00')-new Date(new Date().toDateString()))/DAY);return h('span',{class:'mini txt'},v.label+' '+(d>=0?'in '+d+'d':Math.abs(d)+'d ago'))}
  return h('span',{class:'mini txt'},v.label+(v.value?': '+String(v.value).slice(0,14):''));
}

/* ============ sheets ============ */
const sheetOpen=()=>$('#sheet').classList.contains('on');
function openSheet(...nodes){const sh=$('#sheet');sh.replaceChildren(h('div',{class:'sxw'},h('button',{class:'sx','aria-label':'Close',onclick:closeSheet},ic('close',18))),h('div',{class:'grab'}),...nodes);sh.style.transform='';sh.style.transition='';$('#scrim').classList.add('on');sh.classList.add('on');sh.scrollTop=0}
(function swipeToClose(){
  const sh=$('#sheet'),sc=$('#scrim');let y0=0,dy=0,drag=false,t0=0;
  sh.addEventListener('touchstart',e=>{if(!sheetOpen()||e.touches.length!==1||e.target.closest('input,textarea,select')){y0=0;return}if(sh.scrollTop>0){y0=0;return}y0=e.touches[0].clientY;dy=0;drag=false;t0=Date.now()},{passive:true});
  sh.addEventListener('touchmove',e=>{if(!y0)return;const d=e.touches[0].clientY-y0;
    if(!drag){if(d>8&&sh.scrollTop<=0){drag=true;sh.style.transition='none'}else return}
    dy=Math.max(0,d);sh.style.transform=wide()?`translate(-50%,${dy}px)`:`translateY(${dy}px)`;sc.style.opacity=String(Math.max(0,1-dy/450));e.preventDefault()},{passive:false});
  const end=()=>{if(!y0)return;y0=0;if(!drag)return;drag=false;const fast=dy/Math.max(1,Date.now()-t0)>.55&&dy>40;sh.style.transition='';sh.style.transform='';sc.style.opacity='';if(dy>110||fast)closeSheet();dy=0};
  sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);
})();
function closeSheet(){$('#scrim').classList.remove('on');$('#sheet').classList.remove('on');if(S.onSheetClose){const f=S.onSheetClose;S.onSheetClose=null;try{f()}catch(e){}}}
$('#scrim').addEventListener('click',closeSheet);
function confirmSheet(title,sub,label,fn){openSheet(h('h3',{text:title}),h('p',{class:'sheetsub',text:sub}),h('div',{class:'foot'},h('button',{class:'btn ghost',onclick:closeSheet,text:'Cancel'}),h('button',{class:'btn acc',onclick:()=>{closeSheet();fn()},text:label})))}

/* ============ variable / label editor ============ */
function previewOf(v){
  const p=Object.assign(newVar(),JSON.parse(JSON.stringify(v)));let sample=false;
  if(!p.label)p.label='Label';
  if(p.type==='number'&&(p.viz==='ring'||p.viz==='bar')&&!(+p.value)){p.value=(+p.max||100)*.65;sample=true}
  else if(p.type==='number'&&!(+p.value)){p.value=42;sample=true}
  if(p.type==='series'&&p.points.length<2){const b=[5,7,6,8,7,9,8.4],now=Date.now();p.points=b.map((x,i)=>({t:now-(6-i)*DAY,v:x}));sample=true}
  if(p.type==='text'&&!p.value){p.value='Your text here';sample=true}
  if(p.type==='date'&&!p.value){p.value=new Date(Date.now()+12*DAY).toISOString().slice(0,10);sample=true}
  if(p.type==='rating'&&!(+p.value)){p.value=4;sample=true}
  return {p,sample};
}
function varEditor({v:src,mode,isNew,onSave,onDelete}){
  const v=Object.assign(newVar(),JSON.parse(JSON.stringify(src||{})));
  if(!Array.isArray(v.points))v.points=[];
  let remember=true;
  const pvBox=h('div',{class:'pvbox'});
  const pv=()=>{const {p,sample}=previewOf(v);pvBox.replaceChildren(varCard(p,null,null),h('div',{class:'pvnote'},h('b',{text:'Preview'}),h('span',{text:sample?'Example data until you add yours.':'Your data.'})))};
  const known=[...new Set([...S.labels.map(l=>l.label),...S.notes.flatMap(n=>(n.vars||[]).map(x=>x.label))].filter(Boolean))];
  const lab=h('input',{class:'inp big',placeholder:'Weight, Budget, Mood…',list:'lbls',value:v.label,oninput:()=>{v.label=lab.value;pv()}});
  const dl=h('datalist',{id:'lbls'},known.map(k=>h('option',{value:k})));
  const libRow=h('div',{class:'chips'});
  const typeRow=h('div',{class:'chips'}),dyn=h('div',{}),colRow=h('div',{class:'sw'});
  function paint(){
    typeRow.replaceChildren(...Object.keys(TYPES).map(k=>h('button',{class:'chip'+(v.type===k?' on':''),onclick:()=>{v.type=k;if(!TYPES[k].viz.includes(v.viz))v.viz=TYPES[k].viz[0];paint()},text:TYPES[k].name})));
    colRow.replaceChildren(...PAL.map(c=>h('button',{class:v.color===c?'on':'',style:{background:c},'aria-label':'Color '+c,onclick:()=>{v.color=c;paint()}})));
    const out=[];
    const vz=TYPES[v.type].viz;
    if(vz.length>1){out.push(h('label',{class:'lbl',text:'Show as'}),h('div',{class:'chips'},vz.map(k=>h('button',{class:'chip'+(v.viz===k?' on':''),onclick:()=>{v.viz=k;paint()},text:VIZ[k]}))))}
    if(v.type==='number'||v.type==='series'){
      const unit=h('input',{class:'inp',placeholder:'kg, €, km, %',value:v.unit,oninput:()=>{v.unit=unit.value;pv()}});
      const row=[h('div',{},h('label',{class:'lbl',text:'Unit'}),unit)];
      if(v.type==='number'&&(v.viz==='ring'||v.viz==='bar')){const mx=h('input',{class:'inp',type:'number',inputmode:'decimal',value:v.max,oninput:()=>{v.max=+mx.value||100;pv()}});row.push(h('div',{},h('label',{class:'lbl',text:'Goal / max'}),mx))}
      out.push(h('div',{class:'two'},row));
    }
    if(mode==='note'){
      if(v.type==='number'){const i=h('input',{class:'inp',type:'number',inputmode:'decimal',step:'any',value:v.value,oninput:()=>{v.value=+i.value||0;pv()}});out.push(h('label',{class:'lbl',text:'Value'}),i)}
      else if(v.type==='text'){const i=h('input',{class:'inp',value:v.value||'',placeholder:'Anything…',oninput:()=>{v.value=i.value;pv()}});out.push(h('label',{class:'lbl',text:'Value'}),i)}
      else if(v.type==='date'){const i=h('input',{class:'inp',type:'date',value:v.value||'',oninput:()=>{v.value=i.value;pv()}});out.push(h('label',{class:'lbl',text:'Date'}),i)}
      else if(v.type==='check'){out.push(h('label',{class:'lbl',text:'Status'}),h('div',{class:'chips'},h('button',{class:'chip'+(v.value?' on':''),onclick:()=>{v.value=!v.value;paint()},text:v.value?'✓ Done':'Not yet'})))}
      else if(v.type==='rating'){out.push(h('label',{class:'lbl',text:'Rating'}),h('div',{class:'chips'},[1,2,3,4,5].map(i=>h('button',{class:'chip'+(+v.value===i?' on':''),onclick:()=>{v.value=i;paint()},text:'★'.repeat(i)}))))}
      else if(v.type==='series'){
        const pin=h('input',{class:'inp',inputmode:'decimal',placeholder:'72   or   70, 71.5, 69',style:{flex:1}});
        const add=()=>{const nums=pin.value.split(/[;,\s]+/).filter(Boolean).map(Number).filter(x=>isFinite(x));if(!nums.length){toast('Type a number');return}
          const now=Date.now();nums.forEach((x,i)=>v.points.push({t:now-(nums.length-1-i)*DAY*(nums.length>1?1:0),v:x}));pin.value='';paint()};
        pin.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
        out.push(h('label',{class:'lbl',text:'Data points ('+v.points.length+')'}),h('div',{style:{display:'flex',gap:'8px'}},pin,h('button',{class:'btn sm acc',onclick:add,text:'Add'})),
         h('div',{class:'pts'},v.points.slice(-24).map((p,idx,arr)=>h('button',{class:'chip',title:'Remove',onclick:()=>{v.points.splice(v.points.length-arr.length+idx,1);paint()},text:fmt(p.v)+' ×'}))));
      }
    }
    dyn.replaceChildren(...out);pv();
  }
  if(mode==='note'&&isNew&&S.labels.length){
    libRow.replaceChildren(...S.labels.slice(0,14).map(l=>h('button',{class:'chip',onclick:()=>{Object.assign(v,{label:l.label,type:l.type,unit:l.unit,viz:l.viz,color:l.color,max:l.max});lab.value=l.label;paint()},text:l.label})));
  }
  paint();
  const remBox=mode==='note'&&isNew?h('div',{class:'opt',style:{borderBottom:0}},h('div',{},h('b',{text:'Remember this label'}),h('small',{text:'Saves it to your library for other notes'})),(()=>{const sw=h('button',{class:'sw2 on','aria-label':'Remember',onclick:()=>{remember=!remember;sw.classList.toggle('on',remember)}});return sw})()):null;
  const foot=h('div',{class:'foot'},
    !isNew&&onDelete?h('button',{class:'btn danger',onclick:()=>{closeSheet();onDelete(v)},text:'Delete'}):null,
    h('button',{class:'btn acc',onclick:()=>{if(!v.label.trim()){toast('Give it a label first');return}v.label=v.label.trim();onSave(v,remember);closeSheet()},text:isNew?(mode==='note'?'Add to note':'Create label'):'Save'}));
  openSheet(h('h3',{text:mode==='note'?(isNew?'New variable':'Edit variable'):(isNew?'New label':'Edit label')}),
    h('p',{class:'sheetsub',text:mode==='note'?'A label, a value, and — if it helps — a graphic.':'A reusable template for variables.'}),pvBox,
    libRow.children.length?h('div',{},h('label',{class:'lbl',text:'From your library'}),libRow):null,
    h('label',{class:'lbl',text:'Label'}),lab,dl,h('label',{class:'lbl',text:'Type'}),typeRow,dyn,h('label',{class:'lbl',text:'Colour'}),colRow,remBox,foot);
  if(isNew)setTimeout(()=>{try{lab.focus()}catch(e){}},350);
}

/* ============ AI: Gemini (free key) with Claude as the in-Claude fallback ============ */
const DEFAULT_MODEL='gemini-3.5-flash-lite';
const PROXY=window.MARGIN_PROXY||'';
const GEM=PROXY||'https://generativelanguage.googleapis.com/v1beta';
const authH=k=>PROXY?{'x-access-code':AI.code||''}:{'x-goog-api-key':k};
let sampleFn;
async function getSample(){
  if(sampleFn!==undefined)return sampleFn;
  try{sampleFn=(window.claude&&window.claude.use)?await window.claude.use('sample'):null}catch(e){sampleFn=null}
  return sampleFn;
}
async function gfetch(url,init){
  try{return await fetch(url,init)}
  catch(e){
    const CH=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.CapacitorHttp;
    if(!CH||(init.signal&&init.signal.aborted)||e.name==='AbortError')throw e;
    const r=await CH.request({url,method:init.method||'GET',headers:init.headers||{},data:init.body?JSON.parse(init.body):undefined,responseType:'text'});
    return new Response(typeof r.data==='string'?r.data:JSON.stringify(r.data),{status:r.status,headers:{'content-type':'application/json'}});
  }
}
async function httpErr(res){
  let msg='',data=null;try{data=await res.json();msg=(data&&data.error&&data.error.message)||''}catch(e){}
  let code='http';
  if(res.status===429)code='rate';else if(res.status===401||res.status===403||(res.status===400&&/api key/i.test(msg)))code='auth';else if(res.status===404)code='model';
  return Object.assign(new Error(msg||('HTTP '+res.status)),{code});
}
const gText=d=>((d&&d.candidates&&d.candidates[0]&&d.candidates[0].content&&d.candidates[0].content.parts)||[]).map(p=>p.text||'').join('');
function pickModels(list){
  const names=list.filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>String(m.name).replace(/^models\//,''))
    .filter(n=>/^gemini/.test(n)&&!/(image|tts|live|embedding|aqa|robotics|computer|audio|vision|customtools|thinking|exp)/.test(n));
  const ver=n=>+((n.match(/gemini-(\d+(?:\.\d+)?)/)||[0,0])[1]);
  const tier=n=>/flash-lite/.test(n)?1:/flash/.test(n)?0:2;
  const uniq=[...new Set(names)];
  uniq.sort((a,b)=>(tier(a)-tier(b))||(/latest/.test(a)-/latest/.test(b))||(ver(b)-ver(a))||a.localeCompare(b));
  if(!uniq.includes(DEFAULT_MODEL))uniq.unshift(DEFAULT_MODEL);else{uniq.splice(uniq.indexOf(DEFAULT_MODEL),1);uniq.unshift(DEFAULT_MODEL)}
  return uniq;
}
const AI={key:'',code:'',model:DEFAULT_MODEL,models:[],
  async load(){this.code=(await getMeta('aicode'))||'';this.key=PROXY?'proxy':((await getMeta('aikey'))||'');this.models=(await getMeta('aimodels'))||[];this.model=(S.prefs.aiModel&&S.prefs.aiModel!=='gemini-flash-latest'&&S.prefs.aiModel!=='gemini-flash-lite-latest')?S.prefs.aiModel:DEFAULT_MODEL},
  async provider(){return this.key?'gemini':((await getSample())?'claude':null)},
  async run(o){
    const p=await this.provider();
    if(!p){toast('Set up Inkpal first (More → Inkpal)');aiSetupSheet();throw Object.assign(new Error('noai'),{handled:true})}
    try{return p==='gemini'?await geminiCall(o):await claudeCall(o)}
    catch(e){if(!e.handled&&e.name!=='AbortError')explain(e);e.handled=true;throw e}
  }
};
function explain(e){
  const m={auth:PROXY?'Wrong passcode — enter it in More → Inkpal':'Gemini rejected the key — check it in More → Inkpal',rate:'Free-tier limit reached. Wait a minute and try again',model:'That model isn’t available — pick another in More → Inkpal',blocked:'Gemini declined that content',network:'Can’t reach Gemini. Check your connection',noaudio:'Voice notes need Inkpal set up with Gemini',noimg:'Photo AI isn’t available here'}[e.code];
  toast(m||(String(e.message||'AI hiccup').slice(0,90)));
}
async function blobB64(b){return (await b2d(b)).split(',')[1]}
async function geminiCall(o){
  const parts=[];
  for(const im of o.images||[])parts.push({inlineData:{mimeType:(im.type||'image/jpeg').split(';')[0],data:await blobB64(im)}});
  if(o.audio)parts.push({inlineData:{mimeType:(o.audio.type||'audio/wav').split(';')[0],data:await blobB64(o.audio)}});
  parts.push({text:o.prompt});
  const body={contents:[{role:'user',parts}]};
  if(o.system)body.systemInstruction={parts:[{text:o.system}]};
  const gc={};if(o.json)gc.responseMimeType='application/json';if(o.temperature!=null)gc.temperature=o.temperature;if(Object.keys(gc).length)body.generationConfig=gc;
  const url=GEM+'/models/'+encodeURIComponent(AI.model),headers=Object.assign({'Content-Type':'application/json'},authH(AI.key)),payload=JSON.stringify(body);
  const blocked=()=>Object.assign(new Error('blocked'),{code:'blocked'});
  if(o.onText){
    try{
      const res=await gfetch(url+':streamGenerateContent?alt=sse',{method:'POST',headers,body:payload,signal:o.signal});
      if(!res.ok)throw await httpErr(res);
      let acc='';
      const feed=line=>{line=line.trim();if(!line.startsWith('data:'))return;const j=line.slice(5).trim();if(!j||j==='[DONE]')return;let d;try{d=JSON.parse(j)}catch(e){return}
        const t=gText(d);if(!t&&d.promptFeedback&&d.promptFeedback.blockReason)throw blocked();if(t){acc+=t;o.onText({text:acc,delta:t})}};
      if(res.body&&res.body.getReader){const rd=res.body.getReader(),dec=new TextDecoder();let buf='';for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const lines=buf.split('\n');buf=lines.pop();lines.forEach(feed)}buf.split('\n').forEach(feed)}
      else (await res.text()).split('\n').forEach(feed);
      if(!acc)throw blocked();
      return acc;
    }catch(e){if(e.code||e.name==='AbortError')throw e}  // network-level failure → fall through to the plain request
  }
  let res;try{res=await gfetch(url+':generateContent',{method:'POST',headers,body:payload,signal:o.signal})}catch(e){if(e.name==='AbortError')throw e;throw Object.assign(new Error('network'),{code:'network'})}
  if(!res.ok)throw await httpErr(res);
  const d=await res.json(),t=gText(d);
  if(!t)throw blocked();
  if(o.onText)o.onText({text:t,delta:t});
  return t;
}
async function claudeCall(o){
  const sm=await getSample();
  if(o.audio)throw Object.assign(new Error('noaudio'),{code:'noaudio'});
  if(o.images&&o.images.length){const l=sm.limits?await sm.limits():null;if(!l||!l.images)throw Object.assign(new Error('noimg'),{code:'noimg'})}
  const r=await sm((o.system?o.system+'\n\n':'')+o.prompt,{cache:false,modelTier:o.tier||'default',onText:o.onText,images:o.images&&o.images.length?o.images:undefined,signal:o.signal});
  return r.text;
}
function parseJSONLoose(t){
  t=String(t).replace(/^```(?:json)?/i,'').replace(/```$/,'').trim();
  try{return JSON.parse(t)}catch(e){}
  const a=Math.min(...['[','{'].map(c=>{const i=t.indexOf(c);return i<0?1e9:i})),b=Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'));
  if(a>=1e9||b<a)throw new Error('no json');return JSON.parse(t.slice(a,b+1));
}
async function listModels(key){
  let res;try{res=await gfetch(GEM+'/models?pageSize=200',{method:'GET',headers:authH(key)})}catch(e){throw Object.assign(new Error('network'),{code:'network'})}
  if(!res.ok)throw await httpErr(res);
  const d=await res.json();return pickModels(d.models||[]);
}
function aiSetupSheet(){
  if(PROXY)return proxySheet();
  const keyIn=h('input',{class:'inp',type:'password',placeholder:AI.key?'Paste a new key to replace':'Paste your Gemini API key',autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':'Gemini API key'});
  const status=h('div',{class:'sheetsub',style:{marginTop:'12px',marginBottom:0}},AI.key?'Key saved on this device (…'+AI.key.slice(-4)+').':'No key yet.');
  const modelBox=h('div',{});
  const paintModels=()=>{
    const list=AI.models.length?AI.models:[DEFAULT_MODEL];
    const sel=h('select',{class:'inp','aria-label':'Model',onchange:()=>{AI.model=sel.value;S.prefs.aiModel=sel.value;savePrefs()},value:AI.model},list.map(m=>h('option',{value:m,text:m+(m==='gemini-flash-latest'?'  (auto-updating)':'')})));
    if(!list.includes(AI.model)){sel.prepend(h('option',{value:AI.model,text:AI.model}));sel.value=AI.model}
    modelBox.replaceChildren(h('label',{class:'lbl',text:'Model'}),sel);
  };
  paintModels();
  const go=h('button',{class:'btn acc',text:'Save & test'});
  go.addEventListener('click',async()=>{
    const k=keyIn.value.trim()||AI.key;if(!k){toast('Paste your key first');return}
    go.disabled=true;go.replaceChildren(h('span',{class:'spin'}));
    try{
      const ms=await listModels(k);AI.key=k;AI.models=ms;await setMeta('aikey',k);await setMeta('aimodels',ms);
      if(!S.prefs.aiModel||!ms.includes(S.prefs.aiModel)){const best=ms.includes(DEFAULT_MODEL)?DEFAULT_MODEL:(ms.find(m=>/flash-lite/.test(m)&&!/latest/.test(m))||ms.find(m=>/flash/.test(m)&&!/latest/.test(m))||ms[0]);S.prefs.aiModel=best;AI.model=best;savePrefs()}
      keyIn.value='';keyIn.placeholder='Paste a new key to replace';status.textContent='Connected ✓  ('+ms.length+' models available). Key saved on this device (…'+k.slice(-4)+').';paintModels();toast('Gemini connected');if(S.view==='more')renderMore();
    }catch(e){status.textContent=({auth:'Google says that key isn’t valid.',network:'Couldn’t reach Google. Check your connection.',rate:'Rate limited — try again in a minute.'})[e.code]||('Error: '+String(e.message).slice(0,120))}
    finally{go.disabled=false;go.textContent='Save & test'}
  });
  const rm=AI.key?h('button',{class:'btn danger',onclick:async()=>{AI.key='';await DB.del('meta','aikey');closeSheet();toast('Key removed');if(S.view==='more')renderMore()},text:'Remove key'}):null;
  openSheet(h('h3',{text:'Inkpal'}),h('p',{class:'sheetsub',text:'Inkpal runs on Google Gemini. Get a free key from Google AI Studio. It stays on this device and is only sent to Google.'}),
    h('label',{class:'lbl',text:'1 · Get a free key'}),
    h('div',{class:'code'},h('span',{text:'aistudio.google.com/apikey'}),h('button',{class:'btn sm ghost',onclick:async()=>{try{await navigator.clipboard.writeText('https://aistudio.google.com/apikey');toast('Link copied')}catch(e){toast('Type it in your browser')}},text:'Copy'}),h('a',{class:'btn sm ghost',href:'https://aistudio.google.com/apikey',target:'_blank',rel:'noopener',text:'Open'})),
    h('label',{class:'lbl',text:'2 · Paste it here'}),keyIn,status,modelBox,h('div',{class:'foot'},rm,go));
}

function proxySheet(){
  const inp=h('input',{class:'inp',type:'password',placeholder:AI.code?'Passcode saved — type to replace':'Passcode',autocomplete:'off','aria-label':'Passcode'});
  const status=h('div',{class:'sheetsub',style:{marginTop:'12px',marginBottom:0}},'Gemini runs through your private server. The API key never touches this device.');
  const go=h('button',{class:'btn acc',text:'Save & test'});
  go.addEventListener('click',async()=>{
    const old=AI.code;AI.code=inp.value.trim()||AI.code;go.disabled=true;go.replaceChildren(h('span',{class:'spin'}));
    try{const ms=await listModels();AI.models=ms;await setMeta('aicode',AI.code);await setMeta('aimodels',ms);
      if(!S.prefs.aiModel||!ms.includes(S.prefs.aiModel)){const best=ms.includes(DEFAULT_MODEL)?DEFAULT_MODEL:(ms.find(m=>/flash-lite/.test(m)&&!/latest/.test(m))||ms.find(m=>/flash/.test(m)&&!/latest/.test(m))||ms[0]);S.prefs.aiModel=best;AI.model=best;savePrefs()}
      status.textContent='Connected ✓ ('+ms.length+' models).';toast('Gemini connected');if(S.view==='more')renderMore()}
    catch(e){AI.code=old;status.textContent=({auth:'Wrong passcode.',network:'Can’t reach the server.',rate:'Rate limited — try again soon.'})[e.code]||('Error: '+String(e.message).slice(0,120))}
    finally{go.disabled=false;go.textContent='Save & test'}});
  const sel=h('select',{class:'inp','aria-label':'Model',onchange:()=>{AI.model=sel.value;S.prefs.aiModel=sel.value;savePrefs()}},(AI.models.length?AI.models:[DEFAULT_MODEL]).map(m=>h('option',{value:m,text:m})));
  if(![...sel.options].some(o=>o.value===AI.model))sel.prepend(h('option',{value:AI.model,text:AI.model}));sel.value=AI.model;
  openSheet(h('h3',{text:'Inkpal'}),h('p',{class:'sheetsub',text:'Inkpal runs on Gemini through your private server. Enter your passcode (leave blank if you didn’t set one).'}),h('label',{class:'lbl',text:'Passcode'}),inp,status,h('label',{class:'lbl',text:'Model'}),sel,h('div',{class:'foot'},go));
}

/* ---- AI helpers shared by the sheets ---- */
const noteText=n=>{const vs=(n.vars||[]).map(v=>`${v.label}: ${v.type==='series'?v.points.map(p=>p.v).join(', '):v.value}${v.unit?' '+v.unit:''}`).join('; ');return `# ${n.title||'Untitled'}\n${plain(n.body)}${vs?'\n[Variables] '+vs:''}`};
const SYS_NOTEBOOK='You are Inkpal, the friendly assistant inside the Inkling notebook app. If asked who you are, say you are Inkpal. Be concise, concrete and warm. Reply in the same language as the user’s notes unless asked otherwise. Never use markdown symbols like ** or #.';
function mkVarFromAI(o){
  const t=TYPES[o.type]?o.type:'text';
  const v=newVar({label:String(o.label||'').slice(0,40),type:t,unit:String(o.unit||'').slice(0,12),color:PAL[Math.floor(Math.random()*PAL.length)],max:+o.max||100});
  if(t==='series'){const a=(Array.isArray(o.value)?o.value:[o.value]).map(Number).filter(isFinite);const now=Date.now();v.points=a.map((x,i)=>({t:now-(a.length-1-i)*DAY,v:x}))}
  else if(t==='number')v.value=+o.value||0;else if(t==='check')v.value=!!o.value;else if(t==='rating')v.value=clamp(+o.value||0,0,5);else v.value=String(o.value==null?'':o.value);
  v.viz=TYPES[t].viz.includes(o.viz)?o.viz:TYPES[t].viz[0];return v;
}
function streamBox(){const r=h('div',{class:'res'},h('span',{class:'spin'}),' Inkpal is thinking…');return {el:r,set:t=>{r.textContent=t},fail:()=>r.remove()}}

/* ---- voice recording → WAV ---- */
function encodeWav(buf){
  const ch=buf.getChannelData(0),sr=buf.sampleRate,tr=16000,ratio=sr/tr,len=Math.floor(ch.length/ratio),out=new DataView(new ArrayBuffer(44+len*2));
  const ws=(o,s)=>{for(let i=0;i<s.length;i++)out.setUint8(o+i,s.charCodeAt(i))};
  ws(0,'RIFF');out.setUint32(4,36+len*2,true);ws(8,'WAVE');ws(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,tr,true);out.setUint32(28,tr*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);ws(36,'data');out.setUint32(40,len*2,true);
  for(let i=0;i<len;i++){const s=clamp(ch[Math.floor(i*ratio)]||0,-1,1);out.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true)}
  return new Blob([out],{type:'audio/wav'});
}
async function toWav(blob){
  try{const AC=window.AudioContext||window.webkitAudioContext;const ctx=new AC();const ab=await blob.arrayBuffer();
    const buf=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)});try{ctx.close()}catch(e){}
    return encodeWav(buf)}catch(e){return blob}
}
function voiceSheet({title='Voice note',onDone}){
  let rec=null,stream=null,chunks=[],t0=0,tick=null,stopped=false;
  const timer=h('div',{class:'timer',text:'0:00'}),hint=h('p',{class:'sheetsub',style:{textAlign:'center',margin:0},text:'Tap the mic, talk, tap again. Gemini turns it into clean text.'});
  const out=h('div',{});
  const mic=h('button',{class:'mic','aria-label':'Record'},ic('mic',38));
  const cleanup=()=>{clearInterval(tick);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}};
  S.onSheetClose=()=>{stopped=true;try{rec&&rec.state!=='inactive'&&rec.stop()}catch(e){}cleanup()};
  async function start(){
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){hint.textContent='Microphone access was blocked. Allow it in your device settings.';return}
    const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
    try{rec=new MediaRecorder(stream,mt?{mimeType:mt}:undefined)}catch(e){hint.textContent='Recording isn’t supported here.';cleanup();return}
    chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onstop=async()=>{cleanup();if(stopped)return;mic.replaceChildren(ic('mic',38));mic.classList.remove('rec');
      const raw=new Blob(chunks,{type:rec.mimeType||mt||'audio/webm'});if(!raw.size){hint.textContent='Nothing was recorded.';return}
      out.replaceChildren(h('div',{class:'res'},h('span',{class:'spin'}),' Transcribing…'));
      try{const wav=await toWav(raw);
        const text=await AI.run({system:SYS_NOTEBOOK,prompt:'Transcribe this voice note. Keep the speaker’s language (it may mix French, Arabic and English). Add punctuation and paragraph breaks, remove filler words. Return only the transcript, no quotes. If there is no speech, return an empty string.',audio:wav,tier:'quick'});
        const tx=text.trim();if(!tx){out.replaceChildren(h('div',{class:'res'},'I couldn’t hear any speech in that. Try again a bit closer to the mic.'));return}
        out.replaceChildren(h('div',{class:'res'},tx),h('div',{class:'foot'},h('button',{class:'btn acc',onclick:()=>{closeSheet();onDone(tx)},text:'Use this'})));
      }catch(e){out.replaceChildren()}};
    rec.start();t0=Date.now();mic.classList.add('rec');mic.replaceChildren(ic('stop',34));hint.textContent='Listening…';
    tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);timer.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=180)stop()},250);
  }
  function stop(){try{rec&&rec.state!=='inactive'&&rec.stop()}catch(e){}}
  mic.addEventListener('click',()=>{if(rec&&rec.state==='recording')stop();else if(!rec||rec.state==='inactive'){out.replaceChildren();timer.textContent='0:00';start()}});
  openSheet(h('h3',{text:title}),h('div',{class:'micwrap'},mic,timer),hint,out);
}

/* ---- AI inside a note ---- */
function aiSheet(note,api){
  const out=h('div',{});
  const act=(icon,title,sub,fn,cls)=>{const b=h('button',{class:'aibtn '+(cls||'')},ic(icon,20),h('div',{},h('b',{text:title}),h('span',{text:sub})));b.addEventListener('click',async()=>{b.style.opacity=.6;try{await fn()}catch(e){}b.style.opacity=1});return b};
  const busy=()=>out.replaceChildren(h('div',{class:'res'},h('span',{class:'spin'}),' Inkpal is thinking…'));
  const ctx=()=>noteText(note).slice(0,6000);
  const finish=(btns)=>out.append(h('div',{class:'foot'},btns));
  const stream=async(prompt,btnsFn,tier)=>{const sb=streamBox();out.replaceChildren(sb.el);
    let t;try{t=await AI.run({system:SYS_NOTEBOOK,prompt,tier:tier||'default',onText:({text})=>sb.set(text)})}catch(e){out.replaceChildren();throw e}
    sb.set(t);finish(btnsFn(t))};
  const grid=h('div',{class:'aibtns'},
   act('tag','Pull out variables','Numbers, dates & goals become cards',async()=>{
     busy();
     const p=`Extract trackable variables from this note. Return ONLY a JSON array (no prose) of up to 8 objects: {"label":short Title Case string,"type":"number"|"series"|"text"|"date"|"check"|"rating","value":number|string|boolean|number[] (series = array of numbers in order),"unit":string,"viz":"none"|"ring"|"bar"|"line"|"bars"|"spark","max":number|null}. Use ring or bar only for a number with a natural max (percent = 100). Use line/bars/spark only for a series with 2+ numbers. Dates as YYYY-MM-DD. Rating is 1-5. Skip anything not in the note.\n\n${ctx()}`;
     let arr;try{arr=parseJSONLoose(await AI.run({prompt:p,json:true,tier:'default'}))}catch(e){out.replaceChildren(e.handled?undefined:h('div',{class:'res'},'Could not find clean variables in this note.'));return}
     if(!Array.isArray(arr))arr=arr&&arr.variables?arr.variables:[];
     const props=arr.slice(0,8).map(mkVarFromAI).filter(v=>v.label);
     if(!props.length){out.replaceChildren(h('div',{class:'res'},'Nothing trackable found yet — add a few numbers or dates to the note and try again.'));return}
     const picked=new Set(props.map(p=>p.id));
     out.replaceChildren(...props.map(p=>h('div',{class:'prop'},varCard(p),h('div',{class:'tx'},p.label+' · '+TYPES[p.type].name),(()=>{const s=h('button',{class:'sw2 on','aria-label':'Include '+p.label,onclick:()=>{picked.has(p.id)?picked.delete(p.id):picked.add(p.id);s.classList.toggle('on',picked.has(p.id))}});return s})())),
      h('div',{class:'foot'},h('button',{class:'btn acc',onclick:()=>{const add=props.filter(p=>picked.has(p.id));add.forEach(api.addVar);closeSheet();toast(add.length+' variable'+(add.length===1?'':'s')+' added')},text:'Add selected'})));
   }),
   act('cap','Summarise','Three crisp bullets to pin on top',()=>stream(`Summarise this note in at most 3 short bullet points, plain text, one per line, each starting with "• ".\n\n${ctx()}`,t=>[h('button',{class:'btn acc',onclick:()=>{api.prepend(t);closeSheet()},text:'Pin to top'})],'quick')),
   act('ai','Tidy my writing','Fix typos and flow, keep your voice',async()=>{
     const src=plain(note.body);if(!src){toast('Write something first');return}
     await stream(`Fix typos, grammar and flow in the text below. Keep the author's voice, language and meaning. Return only the revised text, paragraphs separated by blank lines.\n\n${src.slice(0,6000)}`,t=>[h('button',{class:'btn ghost',onclick:()=>{api.append(t);closeSheet()},text:'Insert below'}),h('button',{class:'btn acc',onclick:()=>{api.replace(t);closeSheet()},text:'Replace text'})])}),
   act('todo','Make a plan','Turn this page into steps with dates',async()=>{const p=await planFromText(ctx(),note.title);out.replaceChildren(p.out);await p.run()}),
   act('globe','Translate','English · Français · العربية',async()=>{
     const src=plain(note.body);if(!src){toast('Write something first');return}
     const langs=['English','Français','العربية (Arabic)'];
     out.replaceChildren(h('div',{class:'chips',style:{marginTop:'12px'}},langs.map(l=>h('button',{class:'chip',onclick:()=>stream(`Translate the text below into ${l}. Keep meaning, tone and line breaks. Return only the translation.\n\n${src.slice(0,6000)}`,t=>[h('button',{class:'btn ghost',onclick:()=>{api.append(t);closeSheet()},text:'Insert below'}),h('button',{class:'btn acc',onclick:()=>{api.replace(t);closeSheet()},text:'Replace text'})]).catch(()=>{}),text:l}))))}),
   act('search','Ask about this note','Questions, ideas, next steps',async()=>{
     const q=h('input',{class:'inp',placeholder:'e.g. What should I do next?'}),go=h('button',{class:'btn acc sm',text:'Ask'}),box=h('div',{});
     out.replaceChildren(h('div',{style:{display:'flex',gap:'8px',marginTop:'12px'}},q,go),box);
     const run=async()=>{if(!q.value.trim())return;const sb=streamBox();box.replaceChildren(sb.el);try{const t=await AI.run({system:SYS_NOTEBOOK,prompt:`Answer the question about this note. Be concise and specific.\n\nQuestion: ${q.value}\n\n${ctx()}`,onText:({text})=>sb.set(text)});sb.set(t)}catch(e){box.replaceChildren()}};
     go.onclick=run;q.addEventListener('keydown',e=>{if(e.key==='Enter')run()});q.focus()}),
   act('mic','Voice note','Talk — it lands in this page as text',async()=>{voiceSheet({onDone:t=>api.append(t)})}),
   (note.stickers.length?act('scan','Photos','Select a photo, then tap ✦ to caption or ⌗ to read its text',async()=>{closeSheet();toast('Tap a photo, then use the buttons below')},'wide'):null));
  openSheet(h('h3',{text:'Inkpal'}),h('p',{class:'sheetsub',text:'Works on this page only. Nothing is sent unless you tap one of these.'}),grid,out);
}

/* ---- AI across the notebook ---- */
function homeAISheet(){
  const tile=(icon,t,sub,fn)=>h('button',{class:'aibtn wide',onclick:fn},ic(icon,22),h('div',{},h('b',{text:t}),h('span',{text:sub})));
  openSheet(h('h3',{text:'Inkpal'}),h('p',{class:'sheetsub',text:'Ask, log and review — across everything you’ve written.'}),
    h('div',{class:'aibtns'},
      tile('bolt','Quick log','“ran 6 km, slept 7h, coffee 3€” → charts',quickLogSheet),
      tile('search','Ask your notebook','“How is my running trending?”',askAll),
      tile('todo','Plan it for me','Describe a goal — get small steps with dates',()=>planAISheet()),
      tile('review','Weekly review','A short read on your numbers',weeklyReview),
      tile('mic','Voice note','Speak a new page into existence',()=>voiceSheet({onDone:t=>{createNote({title:'Voice note',body:'<div>'+t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/\n+/g,'</div><div>')+'</div>'})}})),
      tile('key','Inkpal settings','Key or passcode, and model',aiSetupSheet)));
}
function askAll(){
  const q=h('input',{class:'inp',placeholder:'e.g. How is my running trending?'}),go=h('button',{class:'btn acc sm',text:'Ask'}),box=h('div',{});
  const run=async()=>{if(!q.value.trim())return;const sb=streamBox();box.replaceChildren(sb.el);
    const ctx=S.notes.map(noteText).join('\n\n---\n\n').slice(0,14000);
    try{const t=await AI.run({system:SYS_NOTEBOOK,prompt:`Using only the notes below, answer the question concisely. If the notes don't say, say so.\n\nQuestion: ${q.value}\n\nNOTES:\n${ctx}`,onText:({text})=>sb.set(text)});sb.set(t)}catch(e){box.replaceChildren()}};
  go.onclick=run;q.addEventListener('keydown',e=>{if(e.key==='Enter')run()});
  const sugg=['What changed this week?','Which goals am I behind on?','Summarise my notebook'];
  openSheet(h('h3',{text:'Ask your notebook'}),h('p',{class:'sheetsub',text:'Inkpal reads your notes and variables to answer.'}),h('div',{style:{display:'flex',gap:'8px'}},q,go),h('div',{class:'chips',style:{marginTop:'10px'}},sugg.map(s=>h('button',{class:'chip',onclick:()=>{q.value=s;run()},text:s}))),box);
  setTimeout(()=>{try{q.focus()}catch(e){}},350);
}
async function weeklyReview(){
  const gs=groups().slice(0,8).map(g=>`${g.label}${g.unit?' ('+g.unit+')':''}: ${g.pts.slice(-10).map(p=>dShort(p.t)+'='+fmt(p.v)).join(', ')}`).join('\n');
  const heads=S.notes.slice().sort((a,b)=>b.updated-a.updated).slice(0,8).map(n=>`- ${n.title||'Untitled'}: ${plain(n.body).slice(0,120)}`).join('\n');
  const sb=streamBox();
  openSheet(h('h3',{text:'Weekly review'}),h('p',{class:'sheetsub',text:'Trends, wins and one thing to do next.'}),sb.el);
  try{const t=await AI.run({system:SYS_NOTEBOOK,prompt:`Write a short weekly review (max 150 words, 3 short paragraphs: what is trending, what went well, one concrete next step). Base it only on the data below. Today is ${dayKey(Date.now())}.\n\nNUMBERS:\n${gs||'(none yet)'}\n\nRECENT NOTES:\n${heads||'(none)'}`,onText:({text})=>sb.set(text)});sb.set(t)}catch(e){sb.fail()}
}
function quickLogSheet(){
  const ta=h('textarea',{class:'inp txt',placeholder:'ran 6.1 km, slept 7.5 h, mood 4, spent 12€ on coffee…'}),out=h('div',{});
  const go=h('button',{class:'btn acc',text:'Log it'});
  const known=groups().map(g=>({label:g.label,unit:g.unit,kind:g.kind})).slice(0,25);
  const run=async()=>{
    if(!ta.value.trim()){toast('Type what you did');return}
    go.disabled=true;go.replaceChildren(h('span',{class:'spin'}));
    try{
      const t=await AI.run({prompt:`Turn this casual log message into structured numeric entries. Existing labels (reuse these exact names when they fit): ${JSON.stringify(known)}. Return ONLY a JSON array of {"label":string,"value":number,"unit":string}. Today is ${dayKey(Date.now())}. Only include measurable numbers.\n\nMESSAGE: ${ta.value}`,json:true,tier:'quick'});
      let arr=parseJSONLoose(t);if(!Array.isArray(arr))arr=arr&&arr.entries?arr.entries:[];
      arr=arr.filter(e=>e&&e.label&&isFinite(+e.value)).slice(0,10);
      if(!arr.length){out.replaceChildren(h('div',{class:'res'},'I couldn’t find any numbers in that. Try something like “ran 5 km, slept 7h”.'));return}
      const picked=new Set(arr.map((_,i)=>i));
      out.replaceChildren(...arr.map((e,i)=>{const tgt=findLogTarget(e.label);return h('div',{class:'prop log'},h('div',{class:'tx'},e.label+' · '+fmt(e.value)+(e.unit?' '+e.unit:''),h('small',{text:tgt?'→ '+(tgt.note.title||'Untitled'):'→ Daily log (new variable)'})),(()=>{const s=h('button',{class:'sw2 on','aria-label':'Include '+e.label,onclick:()=>{picked.has(i)?picked.delete(i):picked.add(i);s.classList.toggle('on',picked.has(i))}});return s})())}),
        h('div',{class:'foot'},h('button',{class:'btn acc',onclick:async()=>{const n=await applyLog(arr.filter((_,i)=>picked.has(i)));closeSheet();toast(n+' entr'+(n===1?'y':'ies')+' logged')},text:'Add to my notes'})));
    }catch(e){if(!e.handled)out.replaceChildren(h('div',{class:'res'},'Couldn’t read that one. Try rephrasing.'));else out.replaceChildren()}
    finally{go.disabled=false;go.textContent='Log it'}
  };
  go.addEventListener('click',run);
  const mic=h('button',{class:'btn ghost',onclick:()=>voiceSheet({title:'Say what you did',onDone:t=>{quickLogSheet();$('#sheet textarea').value=t}})},ic('mic',18),'Dictate');
  openSheet(h('h3',{text:'Quick log'}),h('p',{class:'sheetsub',text:'Say it like a human. Numbers land in the right notes and charts update.'}),ta,h('div',{class:'foot'},mic,go),out);
  setTimeout(()=>{try{ta.focus()}catch(e){}},350);
}
function findLogTarget(label){
  const k=String(label).trim().toLowerCase();
  for(const n of S.notes.slice().sort((a,b)=>b.updated-a.updated))for(const v of n.vars||[])if(v.label.trim().toLowerCase()===k&&(v.type==='series'||v.type==='number'))return {note:n,v};
  return null;
}
async function applyLog(entries){
  let count=0,daily=null;
  for(const e of entries){
    const tgt=findLogTarget(e.label),val=+e.value;
    if(tgt){if(tgt.v.type==='series')tgt.v.points.push({t:Date.now(),v:val});else tgt.v.value=val;tgt.note.updated=Date.now();markActive(tgt.note);await persist(tgt.note);count++;continue}
    if(!daily){daily=S.notes.find(n=>(n.title||'').toLowerCase()==='daily log');if(!daily){daily=newNote({title:'Daily log',color:PAL[3]});S.notes.push(daily)}}
    const lib=S.labels.find(l=>l.label.toLowerCase()===String(e.label).toLowerCase());
    daily.vars.push(newVar({label:String(e.label).slice(0,40),type:'series',unit:String(e.unit||(lib&&lib.unit)||'').slice(0,12),viz:'line',color:(lib&&lib.color)||PAL[daily.vars.length%PAL.length],points:[{t:Date.now(),v:val}]}));
    daily.updated=Date.now();markActive(daily);await persist(daily);count++;
  }
  renderAll();return count;
}
function markActive(n){const k=dayKey(Date.now());n.activity=n.activity||[];if(!n.activity.includes(k)){n.activity.push(k);if(n.activity.length>400)n.activity.shift()}}

/* ============ images ============ */
async function shrink(file,max=1400){
  let src,w,h_;
  try{src=await createImageBitmap(file);w=src.width;h_=src.height}catch(e){src=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)});w=src.naturalWidth;h_=src.naturalHeight}
  const k=Math.min(1,max/Math.max(w,h_)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h_*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));return {blob,ratio:c.height/c.width};
}

function spotifyEmbed(u){
  const m=String(u||'').match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(?:embed\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/)||String(u||'').match(/spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]+)/);
  return m?{src:`https://open.spotify.com/embed/${m[1]}/${m[2]}`,kind:m[1]}:null;
}
/* ============ editor ============ */
function openNote(id){
  const note=S.notes.find(n=>n.id===id);if(!note)return;
  if(S.cur)S.cur.destroy();
  note.vars=note.vars||[];note.stickers=note.stickers||[];
  let saveT=null,sel=null,zTop=note.stickers.reduce((m,s)=>Math.max(m,s.z||1),1),listT=null,closed=false;
  const flush=()=>{clearTimeout(saveT);saveT=null;persist(note)};
  const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{saveT=null;persist(note)},300)};
  const touch=()=>{note.updated=Date.now();markActive(note);save();meta();if(wide()&&S.view==='notes'){clearTimeout(listT);listT=setTimeout(renderGrid,500)}};
  const host=$('#editor-host');host.replaceChildren();
  const ed=h('div',{id:'editor'});host.append(ed);
  S.curId=id;pulseAnim(1100);
  const title=h('input',{class:'ntitle',placeholder:'Untitled',value:note.title,'aria-label':'Title',oninput:()=>{note.title=title.value;touch()}});
  const body=h('div',{class:'body',contenteditable:'true','data-ph':'Start writing…',spellcheck:'true',role:'textbox','aria-label':'Note'});
  body.innerHTML=cleanHTML(note.body||'');
  const metaEl=h('div',{class:'nmeta'});
  const musicEl=h('div',{class:'music'});
  const varsRow=h('div',{class:'vars'});
  const layer=h('div',{class:'stickers'});
  const paper=h('div',{class:'paper p-'+(note.paper||S.prefs.paper||'ruled')},title,metaEl,musicEl,varsRow,body,layer);
  const scroll=h('div',{class:'ed-scroll'},paper);
  function meta(){const w=words(note);metaEl.textContent=`${dShort(note.created)} · ${w} word${w===1?'':'s'}${note.stickers.length?' · '+note.stickers.length+' photo'+(note.stickers.length===1?'':'s'):''}`}
  const syncBody=()=>{note.body=body.innerHTML;touch()};
  body.addEventListener('input',syncBody);
  body.addEventListener('paste',e=>{const cd=e.clipboardData;if(cd&&cd.files&&cd.files.length&&[...cd.files].some(f=>f.type.startsWith('image/'))){e.preventDefault();addFiles(cd.files);return}e.preventDefault();const t=cd?cd.getData('text/plain'):'';document.execCommand('insertText',false,t)});
  body.addEventListener('click',e=>{const li=e.target.closest&&e.target.closest('ul.cl > li');if(li&&body.contains(li)){const r=li.getBoundingClientRect();if(e.clientX<r.left+30){li.classList.toggle('done');syncBody()}}});
  function renderMusic(){
    musicEl.replaceChildren();const e=spotifyEmbed(note.music);if(!e)return;
    musicEl.append(h('iframe',{src:e.src,height:152,loading:'lazy',title:'Spotify',allow:'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',style:{width:'100%',border:0,borderRadius:'14px',colorScheme:'normal'}}),h('button',{class:'btn sm ghost',onclick:musicSheet,text:'Change music'}));
  }
  function musicSheet(){
    const inp=h('input',{class:'inp',placeholder:'Paste a Spotify link',value:note.music||'',autocapitalize:'off',autocorrect:'off','aria-label':'Spotify link'});
    const msg=h('div',{class:'sheetsub',style:{marginTop:'10px',marginBottom:0}},'In Spotify: tap ⋯ on a song, album or playlist → Share → Copy link.');
    const save=h('button',{class:'btn acc',text:'Save',onclick:()=>{const v=inp.value.trim();if(!spotifyEmbed(v)){msg.textContent='That doesn’t look like a Spotify link.';return}note.music=v;renderMusic();touch();closeSheet();toast('Music added')}});
    openSheet(h('h3',{text:'Music'}),h('p',{class:'sheetsub',text:'Pair a Spotify song, album or playlist with this page.'}),inp,msg,
      h('div',{class:'foot'},note.music?h('button',{class:'btn danger',onclick:()=>{delete note.music;renderMusic();touch();closeSheet()},text:'Remove'}):null,save));
    setTimeout(()=>{try{inp.focus()}catch(e){}},350);
  }
  /* variables */
  const commitVar=v=>{const i=note.vars.findIndex(x=>x.id===v.id);if(i>=0)note.vars[i]=v;else note.vars.push(v);renderVars();touch()};
  function renderVars(){
    varsRow.replaceChildren(...note.vars.map(v=>varCard(v,function(){const card=this;card.classList.add('sel');varsRow.classList.add('has-sel');varEditor({v,mode:'note',isNew:false,onSave:x=>commitVar(x),onDelete:x=>{note.vars=note.vars.filter(y=>y.id!==x.id);renderVars();touch()}});S.onSheetClose=()=>{card.classList.remove('sel');varsRow.classList.remove('has-sel')}},x=>{commitVar(x)})),
      h('button',{class:'vadd',onclick:addVarFlow},ic('plus',20),h('span',{text:'variable'})));
  }
  function addVarFlow(){varEditor({v:null,mode:'note',isNew:true,onSave:(v,rem)=>{commitVar(v);if(rem&&!S.labels.some(l=>l.label.toLowerCase()===v.label.toLowerCase())){S.labels.push({id:uid(),label:v.label,type:v.type,unit:v.unit,viz:v.viz,color:v.color,max:v.max});saveLabels()}}})}
  /* stickers */
  const nextZ=()=>++zTop;
  function pos(el,s){el.style.left=(s.x*100)+'%';el.style.top=s.y+'px';el.style.width=(s.w*100)+'%';el.style.transform=`rotate(${s.rot}deg)`;el.style.zIndex=s.z||1}
  function fitPage(){const pw=paper.clientWidth;let m=0;for(const s of note.stickers)m=Math.max(m,s.y+s.w*pw*(s.ar||.75)+70);paper.style.minHeight=Math.max(m,scroll.clientHeight-24)+'px'}
  const bar=h('div',{class:'skbar'});
  function renderBar(){
    if(!sel){bar.classList.remove('on');tools.style.display='flex';return}
    const s=sel.s;tools.style.display='none';bar.classList.add('on');
    const cap=h('input',{placeholder:'Caption…',value:s.cap||'','aria-label':'Caption',oninput:()=>{s.cap=cap.value;sel.el.querySelector('.cap').textContent=cap.value;touch()}});
    bar.replaceChildren(cap,
      h('button',{class:'tb','aria-label':'Frame style',onclick:()=>{const o=['polaroid','taped','clean'];s.style=o[(o.indexOf(s.style)+1)%3];sel.el.className='stk s-'+s.style+' sel';touch();toast(s.style[0].toUpperCase()+s.style.slice(1)+' style')}},ic('frame')),
      h('button',{class:'tb','aria-label':'Bring to front',onclick:()=>{s.z=nextZ();pos(sel.el,s);touch()}},ic('front')),
      h('button',{class:'tb','aria-label':'AI caption',onclick:aiCaption},ic('ai')),
      h('button',{class:'tb','aria-label':'Read text in photo',onclick:aiScan},ic('scan')),
      h('button',{class:'tb','aria-label':'Remove photo',onclick:()=>{const g=sel.s;note.stickers=note.stickers.filter(x=>x.id!==g.id);sel.el.remove();DB.del('photos',g.photoId);urls.delete(g.photoId);sel=null;renderBar();fitPage();touch()}},ic('trash')),
      h('button',{class:'tb','aria-label':'Done',onclick:()=>select(null)},ic('check')));
  }
  async function aiCaption(){
    const s=sel&&sel.s,el=sel&&sel.el;if(!s)return;const r=await DB.get('photos',s.photoId);if(!r)return;toast('Looking at the photo…');
    try{const t=await AI.run({prompt:'Write a short, warm caption (max 7 words) for this photo. Return only the caption, no quotes.',images:[r.blob],tier:'quick'});
      s.cap=t.trim().replace(/^["“]|["”]$/g,'').slice(0,60);el.querySelector('.cap').textContent=s.cap;if(sel&&sel.s===s)renderBar();touch()}catch(e){}
  }
  async function aiScan(){
    const s=sel&&sel.s;if(!s)return;const r=await DB.get('photos',s.photoId);if(!r)return;toast('Reading the photo…');
    try{const t=await AI.run({prompt:'Transcribe all readable text in this image exactly, keeping line breaks. If there is no text, describe the image in one sentence. Return only that.',images:[r.blob],tier:'quick'});
      api.append(t.trim());toast('Text added to the page')}catch(e){}
  }
  function select(x){if(sel){sel.el.classList.remove('sel')}sel=x;layer.classList.toggle('has-sel',!!x);if(x){x.el.classList.add('sel');x.el.classList.remove('pop');void x.el.offsetWidth;x.el.classList.add('pop');if(!S.hinted){S.hinted=true;toast('Drag to move · pull the corner to resize · ↻ to rotate')}}renderBar()}
  function mkSticker(s){
    const img=h('img',{alt:s.cap||'photo',draggable:'false'});photoURL(s.photoId).then(u=>{if(u)img.src=u});
    const el=h('div',{class:'stk s-'+s.style,'data-id':s.id},h('i',{class:'tape'}),h('div',{class:'pol'},img,h('div',{class:'cap',text:s.cap||''})),h('i',{class:'crn tl'}),h('i',{class:'crn tr'}),h('i',{class:'crn bl'}),h('i',{class:'stem'}),h('div',{class:'hdl rot'},ic('rot',15)),h('div',{class:'hdl rsz'},ic('rsz',15)));
    pos(el,s);
    let mode=null,sx,sy,ox,oy,ow,rot0,cx,cy,a0,moved=false;
    el.addEventListener('pointerdown',e=>{
      mode=e.target.closest('.rot')?'rot':e.target.closest('.rsz')?'rsz':'move';
      if(!sel||sel.s!==s)select({s,el});
      try{el.setPointerCapture(e.pointerId)}catch(_){}
      sx=e.clientX;sy=e.clientY;ox=s.x;oy=s.y;ow=s.w;rot0=s.rot;moved=false;
      if(mode==='rot'){const r=el.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;a0=Math.atan2(e.clientY-cy,e.clientX-cx)}
      el.classList.add('drag');e.preventDefault();e.stopPropagation();
    });
    el.addEventListener('pointermove',e=>{
      if(!mode)return;const dx=e.clientX-sx,dy=e.clientY-sy,pw=paper.clientWidth;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
      if(mode==='move'){s.x=clamp(ox+dx/pw,-.12,1.12-s.w);s.y=Math.max(-8,oy+dy)}
      else if(mode==='rsz'){const a=rot0*Math.PI/180,d=dx*Math.cos(a)+dy*Math.sin(a);s.w=clamp(ow+d/pw,.16,1)}
      else{let r=rot0+(Math.atan2(e.clientY-cy,e.clientX-cx)-a0)*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r)<4)r=0;s.rot=+r.toFixed(1)}
      pos(el,s);fitPage();
    });
    const end=()=>{if(mode&&moved)touch();mode=null;el.classList.remove('drag')};
    el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
    return {s,el};
  }
  function renderStickers(){layer.replaceChildren();sel=null;for(const s of note.stickers){const o=mkSticker(s);layer.append(o.el)}renderBar();fitPage()}
  paper.addEventListener('pointerdown',e=>{if(!e.target.closest('.stk')&&sel)select(null)});
  async function addFiles(files,at){
    const imgs=[...files].filter(f=>f.type&&f.type.startsWith('image/'));if(!imgs.length){toast('That is not an image');return}
    toast('Sticking '+imgs.length+' photo'+(imgs.length>1?'s':'')+'…');
    const added=[];
    for(let i=0;i<imgs.length;i++){
      try{const {blob,ratio}=await shrink(imgs[i]);const pid=uid();await DB.put('photos',{id:pid,blob});
        const w=imgs.length>1?.44:.52,pw=paper.clientWidth,top=Math.max(40,scroll.scrollTop-paper.offsetTop+120);
        const s={id:uid(),photoId:pid,x:at?clamp(at.x-w/2,0,1-w):clamp(.2+i*.1,0,1-w),y:at?Math.max(0,at.y-w*pw*ratio/2):top+i*38,w,ar:ratio,rot:+(Math.random()*10-5).toFixed(1),style:i%2?'taped':'polaroid',cap:'',z:nextZ()};
        note.stickers.push(s);const o=mkSticker(s);layer.append(o.el);added.push(o)}catch(e){toast('Could not read one photo')}
    }
    fitPage();touch();if(added.length)select(added[added.length-1]);
  }
  ed.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();ed.classList.add('dropping')}});
  ed.addEventListener('dragleave',e=>{if(e.target===ed||!ed.contains(e.relatedTarget))ed.classList.remove('dropping')});
  ed.addEventListener('drop',e=>{e.preventDefault();ed.classList.remove('dropping');const r=paper.getBoundingClientRect();addFiles(e.dataTransfer.files,{x:(e.clientX-r.left)/r.width,y:e.clientY-r.top})});
  const fileIn=h('input',{type:'file',accept:'image/*',multiple:true,style:{display:'none'},onchange:()=>{if(fileIn.files.length)addFiles(fileIn.files);fileIn.value=''}});
  /* toolbar */
  const cmd=(c,v)=>{body.focus();document.execCommand(c,false,v||null);syncBody()};
  function checklist(){
    body.focus();const selo=window.getSelection();let li=selo&&selo.anchorNode&&(selo.anchorNode.nodeType===1?selo.anchorNode:selo.anchorNode.parentElement);li=li&&li.closest?li.closest('ul.cl'):null;
    if(li){document.execCommand('insertUnorderedList');syncBody();return}
    document.execCommand('insertUnorderedList');
    const s2=window.getSelection(),n=s2&&s2.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement),ul=el&&el.closest?el.closest('ul'):null;
    if(ul&&body.contains(ul))ul.classList.add('cl');syncBody();
  }
  const tbtn=(icon,label,fn,cls)=>h('button',{class:'tb '+(cls||''),'aria-label':label,title:label,onpointerdown:e=>e.preventDefault(),onclick:fn},ic(icon,20));
  const tools=h('div',{class:'ed-tools'},
    tbtn('bold','Bold',()=>cmd('bold')),tbtn('italic','Italic',()=>cmd('italic')),
    tbtn('head','Heading',()=>{const b=document.queryCommandValue('formatBlock');cmd('formatBlock',/h2/i.test(b)?'div':'h2')}),tbtn('list','Bullets',()=>cmd('insertUnorderedList')),tbtn('todo','Checklist',checklist),
    h('i',{class:'tsep'}),tbtn('photo','Add photo',()=>fileIn.click()),tbtn('tag','Add variable',addVarFlow),tbtn('music','Music',musicSheet),tbtn('ai','Inkpal',()=>aiSheet(note,api),'acc'));
  const topbar=h('div',{class:'ed-top'},h('button',{class:'ibtn','aria-label':'Back',onclick:()=>closeEditor()},ic('back')),h('div',{class:'sp'}),
    h('button',{class:'ibtn','aria-label':'Pin',onclick:()=>{note.pinned=!note.pinned;touch();toast(note.pinned?'Pinned':'Unpinned')}},ic('pin',20)),
    h('button',{class:'ibtn','aria-label':'Share',onclick:()=>shareNote(note)},ic('share',20)),
    h('button',{class:'ibtn','aria-label':'More',onclick:moreSheet},ic('more')));
  ed.append(topbar,scroll,h('div',{class:'ed-bottom'},bar,tools),h('div',{class:'drophint',text:'Drop to stick'}),fileIn);
  const api={
    addVar:v=>{note.vars.push(v);renderVars();touch()},
    prepend:t=>{const q=h('blockquote',{},...t.split('\n').filter(Boolean).flatMap((l,i)=>i?[h('br'),l]:[l]));body.prepend(q);syncBody()},
    append:t=>{t.split(/\n{1,}/).filter(Boolean).forEach(p=>body.append(h('div',{text:p})));syncBody()},
    replace:t=>{body.replaceChildren(...t.split(/\n{1,}/).filter(Boolean).map(p=>h('div',{text:p})));syncBody()}};
  function moreSheet(){
    const pp=['ruled','grid','dots','plain'];
    openSheet(h('h3',{text:'This page'}),
      h('label',{class:'lbl',text:'Paper'}),h('div',{class:'chips'},pp.map(k=>h('button',{class:'chip'+((note.paper||S.prefs.paper)===k?' on':''),onclick:()=>{note.paper=k;paper.className='paper p-'+k;touch();closeSheet()},text:k[0].toUpperCase()+k.slice(1)}))),
      h('div',{class:'foot'},h('button',{class:'btn ghost',onclick:()=>{closeSheet();dup()},text:'Duplicate'}),h('button',{class:'btn danger',onclick:()=>confirmSheet('Delete this note?','Its photos go with it. This can’t be undone.','Delete',async()=>{closed=true;await removeNote(note.id);closeEditor(true)}),text:'Delete'})));
  }
  async function dup(){const c=JSON.parse(JSON.stringify(note));c.id=uid();c.title=(note.title||'Untitled')+' copy';c.created=c.updated=Date.now();c.vars.forEach(v=>v.id=uid());
    for(const s of c.stickers){const r=await DB.get('photos',s.photoId);const pid=uid();if(r)await DB.put('photos',{id:pid,blob:r.blob});s.photoId=pid;s.id=uid()}
    S.notes.push(c);await persist(c);toast('Duplicated');closeEditor()}
  /* lifecycle */
  function closeUI(skipSave){
    if(closed&&!skipSave){}
    clearTimeout(listT);if(!skipSave&&!closed)flush();closed=true;
    ed.classList.remove('open');if(S.cur&&S.cur.id===id){S.cur=null;S.curId=null}
    setTimeout(()=>{if(host.firstChild===ed)host.replaceChildren()},400);renderAll();
  }
  function closeEditor(skipSave){
    if(S.entry){S.entry=false;try{history.back()}catch(e){}}
    closeUI(skipSave);
  }
  S.cur={id,flush:()=>{if(!closed)flush()},destroy:()=>{if(!closed)flush();closed=true;clearTimeout(listT)},close:viaPop=>{if(viaPop)S.entry=false;closeUI()}};
  if(!S.entry){try{history.pushState({margin:1},'');S.entry=true}catch(e){S.entry=false}}
  renderVars();renderStickers();renderMusic();meta();
  if(wide()&&S.view==='notes')renderGrid();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ed.classList.add('open');fitPage()}));
  if(!note.title&&!note.body&&!wide())setTimeout(()=>{try{title.focus()}catch(e){}},450);
}
async function shareNote(note){
  const md=mdOf(note);
  try{if(navigator.share){await navigator.share({title:note.title||'Inkling note',text:md});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(md);toast('Copied as Markdown')}catch(e){
    const ta=h('textarea',{class:'inp',readonly:true,value:md,onfocus:()=>ta.select()});openSheet(h('h3',{text:'Markdown'}),ta)}
}
async function removeNote(id){const n=S.notes.find(x=>x.id===id);if(!n)return;for(const s of n.stickers||[]){await DB.del('photos',s.photoId);urls.delete(s.photoId)}await DB.del('notes',id);S.notes=S.notes.filter(x=>x.id!==id)}

/* ============ templates & creating notes ============ */
const TPL=[
 {id:'daily',name:'Daily log',sub:'Mood, sleep, water',color:PAL[3],title:'Daily log',body:'<h2>Today</h2><div>How did it go?</div>',vars:()=>[newVar({label:'Mood',type:'rating',value:3,color:PAL[3]}),newVar({label:'Sleep',type:'series',unit:'h',viz:'bars',color:PAL[5]}),newVar({label:'Water',type:'number',unit:'glasses',viz:'ring',value:0,max:8,color:PAL[1]})]},
 {id:'workout',name:'Workout',sub:'Distance, time, effort',color:PAL[0],title:'Workout log',body:'<div>What I did, how it felt.</div>',vars:()=>[newVar({label:'Distance',type:'series',unit:'km',viz:'line',color:PAL[0]}),newVar({label:'Duration',type:'series',unit:'min',viz:'bars',color:PAL[1]}),newVar({label:'Effort',type:'rating',value:3,color:PAL[3]})]},
 {id:'trip',name:'Trip',sub:'Budget, date, packing',color:PAL[1],title:'New trip',body:'<h2>Plan</h2><ul class="cl"><li>Book flights</li><li>Find a place to stay</li><li>Pack</li></ul>',vars:()=>[newVar({label:'Budget',type:'number',unit:'€',viz:'bar',value:0,max:500,color:PAL[2]}),newVar({label:'Departure',type:'date',viz:'countdown',value:'',color:PAL[4]})]},
 {id:'study',name:'Study plan',sub:'Chapters, mock scores',color:PAL[3],title:'Study plan',body:'<h2>This week</h2><ul class="cl"><li>Revise chapter</li><li>Past paper</li></ul>',vars:()=>[newVar({label:'Chapters',type:'number',unit:'/12',viz:'ring',value:0,max:12,color:PAL[3]}),newVar({label:'Mock score',type:'series',unit:'%',viz:'bars',color:PAL[1]}),newVar({label:'Exam',type:'date',viz:'countdown',value:'',color:PAL[0]})]},
 {id:'money',name:'Money month',sub:'Spent, saved, goal',color:PAL[2],title:'Money — this month',body:'<div>What went out, what I kept.</div>',vars:()=>[newVar({label:'Spent',type:'number',unit:'€',viz:'bar',value:0,max:800,color:PAL[0]}),newVar({label:'Saved',type:'series',unit:'€',viz:'line',color:PAL[2]})]},
 {id:'book',name:'Book',sub:'Pages, rating',color:PAL[4],title:'Book notes',body:'<h2>Quotes & ideas</h2><div></div>',vars:()=>[newVar({label:'Pages',type:'number',unit:'p',viz:'ring',value:0,max:300,color:PAL[4]}),newVar({label:'Rating',type:'rating',value:0,color:PAL[3]}),newVar({label:'Finished',type:'check',value:false,color:PAL[2]})]}
];
function createNote(tpl){
  const n=newNote(tpl?{title:tpl.title||'',body:tpl.body||'',vars:tpl.vars?tpl.vars():[],color:tpl.color||PAL[Math.floor(Math.random()*PAL.length)]}:{});
  if(tpl&&tpl.vars)for(const v of n.vars)if(!S.labels.some(l=>l.label.toLowerCase()===v.label.toLowerCase()))S.labels.push({id:uid(),label:v.label,type:v.type,unit:v.unit,viz:v.viz,color:v.color,max:v.max});
  saveLabels();
  S.notes.push(n);persist(n);openNote(n.id);
}
function newPageSheet(){
  const existing=S.notes.find(n=>(n.title||'').toLowerCase()==='daily log');
  openSheet(h('h3',{text:'New page'}),h('p',{class:'sheetsub',text:'Start blank, or begin with labels already set up.'}),
    h('div',{class:'tpls'},
      h('button',{class:'tpl blank',style:{'--c':'var(--acc)'},onclick:()=>{closeSheet();createNote()}},h('b',{text:'Blank page'}),h('span',{text:'Just you and the paper'})),
      TPL.map(t=>h('button',{class:'tpl',style:{'--c':t.color},onclick:()=>{closeSheet();if(t.id==='daily'&&existing){openNote(existing.id)}else createNote(t)}},h('b',{text:t.name}),h('span',{text:t.sub})))),
    h('div',{class:'foot'},h('button',{class:'btn ghost',onclick:()=>{closeSheet();voiceSheet({onDone:t=>createNote({title:'Voice note',body:'<div>'+t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/\n+/g,'</div><div>')+'</div>'})})},text:'Voice note'},ic('mic',18),'Voice note'),h('button',{class:'btn ghost',onclick:()=>{closeSheet();quickLogSheet()}},ic('bolt',18),'Quick log')));
}

/* ============ home ============ */
function noteCard(n,i){
  const first=(n.stickers||[])[0];
  const card=h('article',{class:'ncard'+(S.curId===n.id?' active':''),style:{'--c':n.color,'--i':Math.min(+i||0,10)},onclick:()=>openNote(n.id),onkeydown:e=>{if(e.key==='Enter')openNote(n.id)},tabindex:0,role:'button'},
    h('div',{class:'spine'}),n.pinned?h('span',{class:'pin'},ic('pin',16)):null,
    h('h3',{text:n.title||'Untitled'}),
    h('p',{text:plain(n.body).slice(0,140)||'Empty page'}),
    h('div',{class:'minis'},(n.vars||[]).slice(0,3).map(miniVar)),
    h('div',{class:'when',text:ago(n.updated)+(n.music?'  ♪':'')}));
  if(first){const im=h('img',{class:'nthumb',alt:''});photoURL(first.photoId).then(u=>{if(u)im.src=u});card.append(im)}
  return card;
}
function renderGrid(){
  const g=$('#ngrid');if(!g)return;g.replaceChildren();
  const q=S.q.trim().toLowerCase();
  let list=S.notes.filter(n=>!q||(n.title||'').toLowerCase().includes(q)||plain(n.body).toLowerCase().includes(q)||(n.vars||[]).some(v=>v.label.toLowerCase().includes(q)));
  if(S.filter)list=list.filter(n=>(n.vars||[]).some(v=>v.label.toLowerCase()===S.filter));
  list.sort((a,b)=>(b.pinned-a.pinned)||(b.updated-a.updated));
  if(!S.notes.length){g.append(emptyState());return}
  if(!list.length){g.append(h('div',{class:'empty'},h('p',{text:'Nothing matches that. Try another word or clear the filter.'})));return}
  const pins=list.filter(n=>n.pinned),rest=list.filter(n=>!n.pinned);
  if(pins.length)g.append(h('div',{class:'sec',text:'Pinned'}),h('div',{class:'grid'},pins.map(noteCard)));
  if(rest.length)g.append(h('div',{class:'sec',text:pins.length?'Everything else':'Your pages'}),h('div',{class:'grid'},rest.map(noteCard)));
}
function emptyState(){
  return h('div',{class:'empty'},
    S_('svg',{viewBox:'0 0 120 90',width:150,height:112},S_('rect',{x:20,y:10,width:78,height:70,rx:4,fill:'var(--paper)',stroke:'var(--line)','stroke-width':2}),S_('rect',{x:20,y:10,width:9,height:70,fill:'var(--acc)'}),S_('path',{d:'M40 30h46M40 42h46M40 54h28',stroke:'var(--line)','stroke-width':3,'stroke-linecap':'round'}),S_('rect',{x:70,y:44,width:38,height:32,rx:2,fill:'#fffdf7',stroke:'var(--line)',transform:'rotate(8 89 60)'}),S_('circle',{cx:84,cy:58,r:5,fill:'var(--hi)',transform:'rotate(8 89 60)'})),
    h('h2',{text:'A blank page.'}),h('p',{text:'Write, stick photos, and give your numbers labels that turn into charts.'}),
    h('div',{class:'row'},h('button',{class:'btn acc',onclick:newPageSheet},ic('plus',18),'New page'),h('button',{class:'btn ghost',onclick:loadDemo,text:'Load demo notebook'})));
}
function renderNotes(){
  const v=$('#v-notes');v.replaceChildren();
  const q=h('input',{type:'search',id:'q',placeholder:'Search notes, labels…',value:S.q,'aria-label':'Search',oninput:()=>{S.q=q.value;renderGrid()}});
  const labels=[...new Set(S.notes.flatMap(n=>(n.vars||[]).map(x=>x.label.trim().toLowerCase())).filter(Boolean))].slice(0,12);
  v.append(h('header',{class:'vh'},h('div',{},h('div',{class:'kick',text:dLong(new Date())}),h('h1',{class:'logo','aria-label':'Inkling'},'Inkl',h('span',{class:'di'},'ı'),'ng')),h('button',{class:'round','aria-label':'Inkpal',onclick:homeAISheet},ic('ai'))),
    h('div',{class:'search'},ic('search',18),q),
    labels.length?h('div',{class:'fchips'},labels.map(l=>h('button',{class:'chip'+(S.filter===l?' on':''),onclick:()=>{S.filter=S.filter===l?null:l;renderNotes()},text:'# '+l}))):null,
    h('div',{id:'ngrid'}));
  renderGrid();
}

/* ============ insights ============ */
function groups(){
  const g=new Map();
  for(const n of S.notes)for(const v of n.vars||[]){
    if(v.type!=='series'&&v.type!=='number')continue;const k=(v.label||'').trim().toLowerCase();if(!k)continue;
    const o=g.get(k)||{label:v.label,unit:v.unit,color:v.color,pts:[],kind:'number',notes:[]};
    if(v.type==='series'){o.kind='series';v.points.forEach(p=>o.pts.push({t:p.t,v:p.v,n:n.title||'Untitled'}))}else o.pts.push({t:n.updated,v:+v.value||0,n:n.title||'Untitled'});
    o.notes.push(n.title||'Untitled');g.set(k,o);
  }
  const arr=[...g.values()].filter(x=>x.pts.length);arr.forEach(x=>x.pts.sort((a,b)=>a.t-b.t));
  return arr.sort((a,b)=>b.pts.length-a.pts.length);
}
function activityMap(){
  const m=new Map(),add=k=>m.set(k,(m.get(k)||0)+1);
  for(const n of S.notes){
    const set=new Set(n.activity||[]);set.add(dayKey(n.created));set.add(dayKey(n.updated));
    for(const v of n.vars||[])if(v.type==='series')for(const p of v.points)set.add(dayKey(p.t));
    set.forEach(add);
  }
  return m;
}
function streak(map){let s=0,d=new Date(new Date().toDateString()).getTime();if(!map.get(dayKey(d)))d-=DAY;while(map.get(dayKey(d))){s++;d-=DAY}return s}
function renderInsights(){
  const v=$('#v-insights');v.replaceChildren();
  const photos=S.notes.reduce((a,n)=>a+(n.stickers||[]).length,0),vars=S.notes.reduce((a,n)=>a+(n.vars||[]).length,0),amap=activityMap(),st=streak(amap);
  v.append(h('header',{class:'vh'},h('div',{},h('div',{class:'kick',text:'Across all pages'}),h('h1',{},'Insights',h('i',{text:'.'})),h('p',{text:'Every labelled number, drawn for you.'}))));
  v.append(h('div',{class:'stats'},[['Notes',S.notes.length],['Photos',photos],['Variables',vars],['Day streak',st]].map(([l,n])=>h('div',{class:'stat'},h('b',{text:String(n)}),h('span',{text:l})))));
  v.append(h('button',{class:'askcard',onclick:homeAISheet},ic('ai',30),h('div',{},h('b',{text:'Ask, log, review'}),h('span',{text:'Quick-log numbers in plain words, or get a weekly review from your data.'}))));
  if(!S.notes.length){v.append(h('div',{class:'empty'},h('p',{text:'Charts appear here once your notes have variables.'})));return}
  v.append(h('div',{class:'icard'},h('h4',{text:'Activity'}),h('div',{class:'sub',text:'The last 16 weeks · '+st+'-day streak'}),h('div',{class:'heatwrap'},heatmap(amap))));
  for(const g of groups()){
    const vals=g.pts.map(p=>p.v),sum=vals.reduce((a,b)=>a+b,0),first=vals[0],last=vals[vals.length-1];
    const card=h('div',{class:'icard'},h('h4',{text:g.label+(g.unit?' · '+g.unit:'')}),h('div',{class:'sub',text:g.kind==='series'?`${g.pts.length} entries across ${new Set(g.notes).size} note${new Set(g.notes).size>1?'s':''}`:`Compared across ${g.pts.length} notes`}));
    if(g.kind==='series'&&g.pts.length>1)card.append(bigLine(g.pts,g.color));
    else if(g.pts.length>1)card.append(bigBars(g.pts.slice(-8).map(p=>({v:p.v,l:p.n.slice(0,6)})),g.color,340,150));
    else card.append(h('div',{class:'vnum',style:{fontSize:'44px',margin:'6px 0'}},fmt(last),g.unit?h('small',{text:g.unit}):null));
    card.append(h('div',{class:'mm'},h('span',{},'last ',h('b',{text:fmt(last)})),h('span',{},'avg ',h('b',{text:fmt(sum/vals.length)})),h('span',{},'min ',h('b',{text:fmt(Math.min(...vals))})),h('span',{},'max ',h('b',{text:fmt(Math.max(...vals))})),vals.length>1?h('span',{class:last>=first?'up':'down'},(last>=first?'▲ ':'▼ ')+fmt(Math.abs(last-first))):null));
    v.append(card);
  }
  const use=new Map();for(const n of S.notes)for(const x of n.vars||[]){const k=x.label.trim();if(!k)continue;const o=use.get(k.toLowerCase())||{l:k,c:0,color:x.color};o.c++;use.set(k.toLowerCase(),o)}
  const top=[...use.values()].sort((a,b)=>b.c-a.c).slice(0,7),tot=top.reduce((a,b)=>a+b.c,0);
  if(top.length)v.append(h('div',{class:'icard'},h('h4',{text:'Labels in use'}),h('div',{class:'sub',text:'How your variables are spread'}),h('div',{class:'stack'},top.map(t=>h('i',{style:{width:(t.c/tot*100)+'%',background:t.color}}))),h('div',{class:'legend'},top.map(t=>h('span',{},h('i',{style:{background:t.color}}),t.l+' · '+t.c)))));
}


/* ============ work plan ============ */
const todayK=()=>dayKey(Date.now());
const addDays=(n)=>dayKey(Date.now()+n*DAY);
const dKey=k=>new Date(k+'T00:00:00');
function dueLabel(k){
  if(!k)return '';const diff=Math.round((dKey(k)-dKey(todayK()))/DAY);
  if(diff===0)return 'Today';if(diff===1)return 'Tomorrow';if(diff===-1)return 'Yesterday';
  if(diff<0)return Math.abs(diff)+' days late';if(diff<7)return dKey(k).toLocaleDateString(undefined,{weekday:'long'});
  return dShort(dKey(k));
}
const PRIO=['Normal','Important','Urgent'];
function toggleTask(t){t.done=!t.done;t.doneAt=t.done?Date.now():null;savePlan();renderPlan()}
function taskRow(t){
  const late=!t.done&&t.due&&t.due<todayK();
  return h('div',{class:'ptask'+(t.done?' done':''),role:'listitem'},
    h('button',{class:'pchk'+(t.done?' on':''),'aria-label':t.done?'Mark not done':'Mark done',onclick:()=>toggleTask(t)},t.done?ic('check',20):null),
    h('button',{class:'ptext',onclick:()=>taskSheet(t)},h('span',{text:t.text}),t.prio?h('i',{class:'pprio p'+t.prio,title:PRIO[t.prio]}):null),
    t.due?h('span',{class:'pdue'+(late?' late':''),text:dueLabel(t.due)}):null);
}
function taskSheet(t){
  const isNew=!t;const x=Object.assign({id:uid(),text:'',due:'',prio:0,done:false,created:Date.now()},t||{});
  const txt=h('input',{class:'inp big',value:x.text,placeholder:'What needs doing?','aria-label':'Task',oninput:()=>{x.text=txt.value}});
  const date=h('input',{class:'inp',type:'date',value:x.due||'',oninput:()=>{x.due=date.value}});
  const pr=h('div',{class:'chips'});const paint=()=>pr.replaceChildren(...PRIO.map((l,i)=>h('button',{class:'chip'+(x.prio===i?' on':''),onclick:()=>{x.prio=i;paint()},text:l})));paint();
  const quick=h('div',{class:'chips',style:{marginTop:'8px'}},[['Today',0],['Tomorrow',1],['Next week',7]].map(([l,n])=>h('button',{class:'chip',onclick:()=>{x.due=addDays(n);date.value=x.due},text:l})),h('button',{class:'chip',onclick:()=>{x.due='';date.value=''},text:'No date'}));
  openSheet(h('h3',{text:isNew?'New task':'Edit task'}),h('label',{class:'lbl',text:'Task'}),txt,h('label',{class:'lbl',text:'Due'}),date,quick,h('label',{class:'lbl',text:'How important?'}),pr,
    h('div',{class:'foot'},!isNew?h('button',{class:'btn danger',onclick:()=>{S.plan=S.plan.filter(y=>y.id!==x.id);savePlan();closeSheet();renderPlan()},text:'Delete'}):null,
      h('button',{class:'btn acc',onclick:()=>{if(!x.text.trim()){toast('Write the task first');return}x.text=x.text.trim();const i=S.plan.findIndex(y=>y.id===x.id);if(i>=0)S.plan[i]=x;else S.plan.push(x);savePlan();closeSheet();renderPlan()},text:'Save'})));
  if(isNew)setTimeout(()=>{try{txt.focus()}catch(e){}},350);
}
async function planFromText(goal,title){
  const out=h('div',{});
  const run=async()=>{
    out.replaceChildren(h('div',{class:'res'},h('span',{class:'spin'}),' Planning…'));
    let arr;
    try{arr=parseJSONLoose(await AI.run({prompt:`Turn this goal or note into a simple, realistic work plan of 4 to 10 small, clear tasks anyone can follow. Use short everyday words. Return ONLY a JSON array of {"text":string (max 70 chars),"dayOffset":integer days from today (0 = today),"priority":0|1|2}. Write the tasks in the same language as the goal. Today is ${todayK()}.\n\nGOAL: ${goal.slice(0,5000)}`,json:true,tier:'quick'}))}
    catch(e){out.replaceChildren(e.handled?undefined:h('div',{class:'res'},'I couldn’t make a plan from that. Try describing the goal in a sentence.'));return}
    if(!Array.isArray(arr))arr=arr&&arr.tasks?arr.tasks:[];
    arr=arr.filter(a=>a&&a.text).slice(0,12).map(a=>({id:uid(),text:String(a.text).slice(0,90),due:addDays(clamp(Math.round(+a.dayOffset)||0,0,365)),prio:clamp(Math.round(+a.priority)||0,0,2),done:false,created:Date.now()}));
    if(!arr.length){out.replaceChildren(h('div',{class:'res'},'No tasks came back. Try again with a bit more detail.'));return}
    const picked=new Set(arr.map(a=>a.id));
    out.replaceChildren(...arr.map(a=>h('div',{class:'prop log'},h('div',{class:'tx'},a.text,h('small',{text:dueLabel(a.due)})),(()=>{const sw=h('button',{class:'sw2 on','aria-label':'Include',onclick:()=>{picked.has(a.id)?picked.delete(a.id):picked.add(a.id);sw.classList.toggle('on',picked.has(a.id))}});return sw})())),
      h('div',{class:'foot'},h('button',{class:'btn acc',onclick:()=>{const add=arr.filter(a=>picked.has(a.id));S.plan.push(...add);savePlan();closeSheet();setView('plan');toast(add.length+' task'+(add.length===1?'':'s')+' added')},text:'Add to my plan'})));
  };
  return {out,run};
}
function planAISheet(preset){
  const ta=h('textarea',{class:'inp txt',placeholder:'e.g. Pass my exam in 4 weeks, or plan a birthday party, or clean the garage',value:preset||''});
  const go=h('button',{class:'btn acc',text:'Build my plan'});const box=h('div',{});
  go.addEventListener('click',async()=>{if(!ta.value.trim()){toast('Say what you want to achieve');return}go.disabled=true;const p=await planFromText(ta.value);box.replaceChildren(p.out);await p.run();go.disabled=false});
  openSheet(h('h3',{text:'Plan it for me'}),h('p',{class:'sheetsub',text:'Tell me the goal. I’ll break it into small steps with dates.'}),ta,h('div',{class:'foot'},go),box);
  setTimeout(()=>{try{ta.focus()}catch(e){}},350);
}
function renderPlan(){
  const v=$('#v-plan');v.replaceChildren();
  const T=todayK(),open=S.plan.filter(t=>!t.done),done=S.plan.filter(t=>t.done).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));
  const overdue=open.filter(t=>t.due&&t.due<T).sort((a,b)=>a.due<b.due?-1:1),today=open.filter(t=>t.due===T),soon=open.filter(t=>t.due&&t.due>T).sort((a,b)=>a.due<b.due?-1:1),nodate=open.filter(t=>!t.due);
  const byPrio=(a,b)=>b.prio-a.prio;[overdue,today,nodate].forEach(l=>l.sort(byPrio));
  const doneToday=done.filter(t=>t.doneAt&&dayKey(t.doneAt)===T).length,total=overdue.length+today.length+doneToday;
  v.append(h('header',{class:'vh'},h('div',{},h('div',{class:'kick',text:dLong(new Date())}),h('h1',{},'Plan',h('i',{text:'.'}))),h('button',{class:'round','aria-label':'Plan it for me',onclick:()=>planAISheet()},ic('ai'))));
  v.append(h('div',{class:'icard pprog'},ring(doneToday,total||1,PAL[0],72,8),h('div',{},h('b',{text:total?(doneToday+' of '+total+' done today'):'Nothing due today'}),h('span',{text:total?(doneToday===total?'All done. Well played.':'One small step at a time.'):'Add a task below, or let the ✦ build a plan for you.'}))));
  const input=h('input',{class:'inp big',placeholder:'Add a task…','aria-label':'New task',enterkeyhint:'done'});
  const add=()=>{const tx=input.value.trim();if(!tx)return;const due=S.pdue==='today'?T:S.pdue==='tomorrow'?addDays(1):S.pdue==='week'?addDays(7):'';S.plan.push({id:uid(),text:tx,due,prio:0,done:false,created:Date.now()});savePlan();renderPlan();setTimeout(()=>{const i=$('#v-plan input');if(i)i.focus()},50)};
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
  v.append(h('div',{class:'padd'},input,h('button',{class:'btn acc',onclick:add,'aria-label':'Add task'},ic('plus',22))),
    h('div',{class:'chips',style:{marginBottom:'6px'}},[['today','Today'],['tomorrow','Tomorrow'],['week','Next week'],['none','No date']].map(([k,l])=>h('button',{class:'chip'+(S.pdue===k?' on':''),onclick:()=>{S.pdue=k;renderPlan()},text:l}))));
  const sec=(label,list,cls)=>list.length?h('div',{role:'list'},h('div',{class:'sec '+(cls||''),text:label}),list.map(taskRow)):null;
  v.append(...[sec('Late',overdue,'late'),sec('Today',today),sec('Coming up',soon),sec('Someday',nodate)].filter(Boolean));
  if(!S.plan.length)v.append(h('div',{class:'empty'},h('p',{text:'Your plan is empty. Type a task above, or tap ✦ and describe a goal. I’ll split it into steps.'})));
  if(done.length)v.append(h('button',{class:'btn ghost sm',style:{marginTop:'18px'},onclick:()=>{S.showDone=!S.showDone;renderPlan()},text:(S.showDone?'Hide':'Show')+' done ('+done.length+')'}),...(S.showDone?[h('div',{role:'list'},done.slice(0,40).map(taskRow),h('button',{class:'btn ghost sm',style:{marginTop:'10px'},onclick:()=>{S.plan=S.plan.filter(t=>!t.done);savePlan();renderPlan()},text:'Clear done'}))]:[]));
}

/* ============ labels library ============ */
const STARTER=[
 {label:'Weight',type:'series',unit:'kg',viz:'line',color:PAL[1]},{label:'Budget',type:'number',unit:'€',viz:'bar',color:PAL[2],max:500},
 {label:'Mood',type:'rating',unit:'',viz:'none',color:PAL[3]},{label:'Progress',type:'number',unit:'%',viz:'ring',color:PAL[0],max:100},
 {label:'Deadline',type:'date',unit:'',viz:'countdown',color:PAL[4]},{label:'Sleep',type:'series',unit:'h',viz:'bars',color:PAL[5]}];
function sampleFor(l){
  const v=newVar(Object.assign({},l));
  if(l.type==='number')v.value=(l.max||100)*.64;else if(l.type==='series'){const b=[5,7,6,8,7,9,8.4];v.points=b.map((x,i)=>({t:Date.now()-(6-i)*DAY,v:+(x*(l.unit==='kg'?9:l.unit==='h'?.9:1)).toFixed(1)}))}
  else if(l.type==='rating')v.value=4;else if(l.type==='check')v.value=true;else if(l.type==='date')v.value=new Date(Date.now()+12*DAY).toISOString().slice(0,10);else v.value='Sample';
  return v;
}
function renderLabels(){
  const v=$('#v-labels');v.replaceChildren();
  v.append(h('header',{class:'vh'},h('div',{},h('div',{class:'kick',text:'Your library'}),h('h1',{},'Labels',h('i',{text:'.'})),h('p',{text:'Create a label once. Drop it into any note as a card — with its chart.'}))));
  v.append(h('div',{class:'row',style:{justifyContent:'flex-start',marginBottom:'6px'}},h('button',{class:'btn acc',onclick:()=>varEditor({v:null,mode:'label',isNew:true,onSave:l=>{S.labels.push({id:uid(),label:l.label,type:l.type,unit:l.unit,viz:l.viz,color:l.color,max:l.max});saveLabels();renderLabels()}})},ic('plus',18),'New label'),
    S.labels.length?null:h('button',{class:'btn ghost',onclick:()=>{STARTER.forEach(s=>S.labels.push(Object.assign({id:uid(),max:100},s)));saveLabels();renderLabels();toast('Starter pack added')},text:'Add starter pack'})));
  if(!S.labels.length){v.append(h('div',{class:'empty'},h('p',{text:'No labels yet. Make one, or grab the starter pack — Weight, Budget, Mood, Progress, Deadline, Sleep.'})));return}
  const usage=l=>S.notes.filter(n=>(n.vars||[]).some(x=>x.label.toLowerCase()===l.label.toLowerCase())).length;
  v.append(h('div',{class:'sec',text:S.labels.length+' label'+(S.labels.length>1?'s':'')}),h('div',{class:'lgrid'},S.labels.map(l=>
    h('div',{class:'lcard'},varCard(sampleFor(l),()=>varEditor({v:l,mode:'label',isNew:false,onSave:x=>{Object.assign(l,{label:x.label,type:x.type,unit:x.unit,viz:x.viz,color:x.color,max:x.max});saveLabels();renderLabels()},onDelete:()=>{S.labels=S.labels.filter(y=>y.id!==l.id);saveLabels();renderLabels()}})),
      h('div',{class:'lmeta'},h('span',{text:TYPES[l.type].name}),h('span',{text:'used in '+usage(l)}))))));
}

/* ============ more ============ */
function seg(opts,cur,fn){const w=h('div',{class:'seg'});const paint=c=>{w.replaceChildren(...opts.map(([k,l])=>h('button',{class:c===k?'on':'',onclick:()=>{paint(k);fn(k)},text:l})))};paint(cur);return w}
const sysDark=()=>window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
function applyTheme(){try{localStorage.inkTheme=S.prefs.theme}catch(e){}document.documentElement.style.zoom=({large:'1.12',xl:'1.26'})[S.prefs.textSize]||'';const t=S.prefs.theme==='auto'?(sysDark()?'ink':'paper'):S.prefs.theme;document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='ink'?'#0e1117':'#ece4d3'}
try{window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.prefs.theme==='auto')applyTheme()})}catch(e){}
function renderMore(){
  const v=$('#v-more');v.replaceChildren();
  v.append(h('header',{class:'vh'},h('div',{},h('div',{class:'kick',text:'Settings'}),h('h1',{},'More',h('i',{text:'.'})))));
  v.append(h('div',{class:'opt'},h('div',{},h('b',{text:'Appearance'}),h('small',{text:'Auto follows your device'})),seg([['auto','Auto'],['paper','Paper'],['ink','Ink']],S.prefs.theme,k=>{S.prefs.theme=k;applyTheme();savePrefs()})));
  v.append(h('div',{class:'opt'},h('div',{},h('b',{text:'Text size'}),h('small',{text:'Bigger is easier on the eyes'})),seg([['normal','A'],['large','A+'],['xl','A++']],S.prefs.textSize,k=>{S.prefs.textSize=k;applyTheme();savePrefs()})));
  v.append(h('div',{class:'opt'},h('div',{},h('b',{text:'Label library'}),h('small',{text:'Reusable names for numbers, dates and ratings'})),h('button',{class:'btn sm ghost',onclick:()=>setView('labels'),text:'Open'})));
  v.append(h('div',{class:'opt',style:{display:'block'}},h('b',{text:'Default paper'}),h('div',{class:'chips',style:{marginTop:'12px'}},['ruled','grid','dots','plain'].map(k=>h('button',{class:'chip'+(S.prefs.paper===k?' on':''),onclick:()=>{S.prefs.paper=k;savePrefs();renderMore()},text:k[0].toUpperCase()+k.slice(1)})))));
  v.append(h('div',{class:'sec',text:'Inkpal'}),
    h('div',{class:'opt'},h('div',{},h('b',{text:'Inkpal'}),h('small',{id:'aistat',text:PROXY?'Private server · '+AI.model:AI.key?'Connected · '+AI.model:'Add your free Gemini key to wake Inkpal up'})),h('button',{class:'btn sm '+(AI.key?'ghost':'acc'),onclick:aiSetupSheet,text:AI.key?'Manage':'Set up'})));
  getSample().then(s=>{const el=$('#aistat');if(el&&!AI.key&&s)el.textContent='Using Claude here · add a Gemini key for your own'});
  v.append(h('div',{class:'sec',text:'Your data'}),
    h('div',{class:'opt'},h('div',{},h('b',{text:'Backup'}),h('small',{text:'Everything as a file or text, photos included.'})),h('button',{class:'btn sm ghost',onclick:backupSheet,text:'Backup'})),
    h('div',{class:'opt'},h('div',{},h('b',{text:'Restore'}),h('small',{text:'Paste or open a backup from another device.'})),h('button',{class:'btn sm ghost',onclick:restoreSheet,text:'Restore'})),
    h('div',{class:'opt'},h('div',{},h('b',{text:'Demo notebook'}),h('small',{text:'Four sample pages with photos and charts.'})),h('button',{class:'btn sm ghost',onclick:loadDemo,text:'Load'})),
    h('div',{class:'opt',style:{borderBottom:0}},h('div',{},h('b',{text:'Erase everything'}),h('small',{text:'Notes, photos and labels on this device.'})),h('button',{class:'btn sm danger',onclick:()=>confirmSheet('Erase everything?','All notes, photos and labels on this device will be removed.','Erase',eraseAll),text:'Erase'})));
  if(wide())v.append(h('div',{class:'sec',text:'Shortcuts'}),h('p',{style:{font:'400 14px/1.9 var(--read)',color:'var(--mute)',margin:0}},h('span',{class:'kbd',text:'Ctrl/⌘ N'}),' new page   ',h('span',{class:'kbd',text:'Ctrl/⌘ K'}),' search   ',h('span',{class:'kbd',text:'Esc'}),' close page'));
  v.append(h('p',{style:{textAlign:'center',color:'var(--mute)',font:'italic 14px var(--serif)',marginTop:'28px'}},'Inkling '+VERSION+' · made for Cipher'));
}
async function backupText(){
  const photos={};const ids=new Set(S.notes.flatMap(n=>(n.stickers||[]).map(s=>s.photoId)));
  for(const id of ids){const r=await DB.get('photos',id);if(r&&r.blob)photos[id]=await b2d(r.blob)}
  return JSON.stringify({app:'inkling',v:1,notes:S.notes,labels:S.labels,plan:S.plan,prefs:Object.assign({},S.prefs,{aiModel:undefined}),photos});
}
async function backupSheet(){
  const txt=await backupText();
  const ta=h('textarea',{class:'inp',readonly:true,value:txt,onfocus:()=>ta.select()});
  const file=async()=>{
    const f=new File([txt],'inkling-backup-'+dayKey(Date.now())+'.json',{type:'application/json'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Inkling backup'});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{const a=h('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove();toast('Saved '+f.name)}catch(e){toast('Use Copy instead')}
  };
  openSheet(h('h3',{text:'Backup'}),h('p',{class:'sheetsub',text:Math.round(txt.length/1024)+' KB — includes your photos. Your Gemini key is never included.'}),ta,h('div',{class:'foot'},h('button',{class:'btn ghost',onclick:file,text:'Save file'}),h('button',{class:'btn acc',onclick:async()=>{try{await navigator.clipboard.writeText(txt);toast('Copied')}catch(e){ta.focus();ta.select();toast('Select all and copy')}},text:'Copy'})));
}
function restoreSheet(){
  const ta=h('textarea',{class:'inp',placeholder:'Paste backup here…'});
  const pick=h('input',{type:'file',accept:'.json,application/json',style:{display:'none'},onchange:async()=>{const f=pick.files[0];if(f)ta.value=await f.text()}});
  openSheet(h('h3',{text:'Restore'}),h('p',{class:'sheetsub',text:'Pages with the same id are replaced; the rest are kept.'}),ta,pick,h('div',{class:'foot'},h('button',{class:'btn ghost',onclick:()=>pick.click(),text:'Open file'}),h('button',{class:'btn acc',onclick:async()=>{
    try{const d=JSON.parse(ta.value);if(d.app!=='inkling'&&d.app!=='margin')throw 0;
      for(const [id,u] of Object.entries(d.photos||{}))await DB.put('photos',{id,blob:d2b(u)});
      for(const n of d.notes||[]){const i=S.notes.findIndex(x=>x.id===n.id);if(i>=0)S.notes[i]=n;else S.notes.push(n);await persist(n)}
      for(const l of d.labels||[])if(!S.labels.some(x=>x.id===l.id||x.label.toLowerCase()===l.label.toLowerCase()))S.labels.push(l);saveLabels();
      for(const t of d.plan||[]){const i=S.plan.findIndex(x=>x.id===t.id);if(i>=0)S.plan[i]=t;else S.plan.push(t)}savePlan();
      closeSheet();renderAll();toast('Restored')}catch(e){toast('That does not look like an Inkling backup')}},text:'Restore'})));
}
async function eraseAll(){for(const n of [...S.notes])await removeNote(n.id);S.labels=[];saveLabels();S.plan=[];savePlan();renderAll();toast('Clean slate')}

/* ============ demo content ============ */
function art(kind){
  const P={sunrise:['#ffd29a','#ff7a61','#3a2a6b'],sea:['#c5ece4','#4fb0c6','#14405c'],forest:['#eef3cf','#6aa36b','#1f4a3a'],plant:['#f8ecd5','#9cc08a','#2d5a3d'],coffee:['#f6e3c6','#c58a5a','#4a2c1d'],city:['#cfc9ff','#7a6df0','#1d1a4d']}[kind]||['#eee','#999','#333'];
  const c=document.createElement('canvas');c.width=720;c.height=540;const g=c.getContext('2d');
  const sk=g.createLinearGradient(0,0,0,540);sk.addColorStop(0,P[0]);sk.addColorStop(.6,P[1]);sk.addColorStop(1,P[2]);g.fillStyle=sk;g.fillRect(0,0,720,540);
  g.fillStyle='#fff8';g.beginPath();g.arc(kind==='coffee'?520:230,190,70,0,7);g.fill();g.fillStyle='#fff3';g.beginPath();g.arc(kind==='coffee'?520:230,190,105,0,7);g.fill();
  for(let l=0;l<4;l++){g.beginPath();g.moveTo(0,540);const y0=300+l*60,a=26+l*8,f=.008+l*.004,ph=l*1.7+kind.length;for(let x=0;x<=720;x+=8)g.lineTo(x,y0+Math.sin(x*f+ph)*a);g.lineTo(720,540);g.closePath();g.fillStyle=`color-mix(in srgb, ${P[2]} ${25+l*22}%, ${P[1]})`;g.fill()}
  return new Promise(r=>c.toBlob(r,'image/jpeg',.85));
}
async function loadDemo(){
  const now=Date.now(),day=n=>now-n*DAY;
  const lbls=STARTER.map(s=>Object.assign({id:uid(),max:100},s));
  lbls.push({id:uid(),label:'Distance',type:'series',unit:'km',viz:'line',color:PAL[0],max:100});
  for(const l of lbls)if(!S.labels.some(x=>x.label.toLowerCase()===l.label.toLowerCase()))S.labels.push(l);saveLabels();
  const ser=(arr,spacing=2)=>arr.map((x,i)=>({t:now-(arr.length-1-i)*spacing*DAY,v:x}));
  const ph=async(kind)=>{const id=uid();await DB.put('photos',{id,blob:await art(kind)});return id};
  const st=async(kind,x,y,w,rot,style,cap)=>({id:uid(),photoId:await ph(kind),x,y,w,ar:.75,rot,style,cap,z:1});
  const demo=[
   newNote({title:'Morning run log',color:PAL[0],pinned:true,updated:day(0),created:day(14),
    body:'<div>Legs felt light today. Kept the first 2 km easy, then pushed along the river.</div><div><br></div><ul class="cl"><li class="done">Stretch for 10 minutes</li><li>Book a physio check-up</li><li>Try the hill route on Sunday</li></ul><div>Goal this month: 40 km total and a sub-30 5K by the end of the term.</div>',
    vars:[newVar({label:'Distance',type:'series',unit:'km',viz:'line',color:PAL[0],points:ser([3.2,4.1,3.8,5,5.6,6.2,6.8],2)}),newVar({label:'Monthly goal',type:'number',unit:'km',viz:'ring',value:31,max:40,color:PAL[2]}),newVar({label:'Mood',type:'rating',value:4,color:PAL[3]}),newVar({label:'Sleep',type:'series',unit:'h',viz:'bars',color:PAL[5],points:ser([6.5,7,7.5,6,8,7.5,7.8],1)})],
    stickers:[await st('sunrise',.06,600,.5,-4,'polaroid','River at 6:40'),await st('forest',.5,700,.44,5,'taped','Trail loop')]}),
   newNote({title:'Lisbon in March',color:PAL[1],updated:day(1),created:day(9),
    body:'<h2>Plan</h2><div>Flights booked. Still need a place near Alfama and a day trip to Sintra. Pastéis de nata every morning, no negotiation.</div>',
    vars:[newVar({label:'Budget',type:'number',unit:'€',viz:'bar',value:340,max:500,color:PAL[2]}),newVar({label:'Departure',type:'date',viz:'countdown',value:new Date(now+19*DAY).toISOString().slice(0,10),color:PAL[4]}),newVar({label:'Passport ready',type:'check',value:true,color:PAL[2]})],
    stickers:[await st('sea',.1,400,.52,3,'polaroid','Somewhere blue'),await st('coffee',.48,490,.42,-6,'taped','Morning ritual')]}),
   newNote({title:'BI exam — study plan',color:PAL[3],updated:day(2),created:day(21),
    body:'<div>Chapters 1–7 done. Dimensional modelling and ETL next, then past papers on weekends. Afternoon sessions work better for me than mornings.</div>',
    vars:[newVar({label:'Chapters',type:'number',unit:'/12',viz:'ring',value:7,max:12,color:PAL[3]}),newVar({label:'Mock score',type:'series',unit:'%',viz:'bars',color:PAL[1],points:ser([62,68,71,79,84],3)}),newVar({label:'Exam',type:'date',viz:'countdown',value:new Date(now+27*DAY).toISOString().slice(0,10),color:PAL[0]})],
    stickers:[await st('city',.28,330,.46,-3,'taped','Library nights')]}),
   newNote({title:'Plant diary',color:PAL[2],updated:day(4),created:day(30),
    body:'<div>Monstera is finally unfurling a new leaf. Watering every 6 days seems to be the sweet spot.</div>',
    vars:[newVar({label:'Height',type:'series',unit:'cm',viz:'line',color:PAL[2],points:ser([31,32,34,35.5,38,40],4)}),newVar({label:'Soil moisture',type:'series',unit:'%',viz:'spark',color:PAL[5],points:ser([42,38,30,55,44,36,29],1)})],
    stickers:[await st('plant',.2,300,.5,4,'polaroid','New leaf')]})
  ];
  for(const n of demo){S.notes.push(n);await persist(n)}
  closeSheet();renderAll();toast('Demo notebook loaded');
}

/* ============ shell ============ */
const TABS=[['notes','notes','Notes'],['plan','todo','Plan'],['add','plus','New page'],['insights','chart','Insights'],['more','sliders','More']];
function buildTabs(){
  const nav=$('#tabs');nav.replaceChildren(...TABS.map(([k,i,l])=>h('button',{class:'tab'+(k==='add'?' add':''),'data-k':k,'aria-label':l,title:l,onclick:()=>k==='add'?newPageSheet():setView(k)},ic(i,22))));
}
function setView(k){pulseAnim(1100);S.view=k;document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+k));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.k===k));renderAll();$('#main').scrollTop=0}
function renderAll(){({notes:renderNotes,plan:renderPlan,insights:renderInsights,labels:renderLabels,more:renderMore})[S.view]()}
/* back button / swipe-back: closes the open page (or a sheet) instead of leaving the app */
window.addEventListener('popstate',()=>{
  if(sheetOpen()){closeSheet();if(S.cur){try{history.pushState({margin:1},'');S.entry=true}catch(e){S.entry=false}}return}
  S.entry=false;if(S.cur)S.cur.close(true);
});
document.addEventListener('keydown',e=>{
  const mod=e.metaKey||e.ctrlKey;
  if(e.key==='Escape'){if(sheetOpen())closeSheet();else if(S.cur)S.cur.close(false)}
  else if(mod&&e.key.toLowerCase()==='n'){e.preventDefault();newPageSheet()}
  else if(mod&&e.key.toLowerCase()==='k'){e.preventDefault();if(S.view!=='notes')setView('notes');const q=$('#q');if(q)q.focus()}
});
if(window.visualViewport){const upd=()=>{const vv=window.visualViewport;document.documentElement.style.setProperty('--kb',Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop))+'px')};window.visualViewport.addEventListener('resize',upd);window.visualViewport.addEventListener('scroll',upd)}
async function boot(){
  buildTabs();
  await DB.open();
  try{
    S.notes=(await DB.all('notes')).filter(n=>n&&n.id);
    S.labels=(await getMeta('labels'))||[];
    S.plan=(await getMeta('plan'))||[];
    S.prefs=Object.assign({theme:'auto',paper:'ruled',aiModel:'',textSize:'normal'},(await getMeta('prefs'))||{});
    if(S.prefs.theme!=='auto'&&S.prefs.theme!=='paper'&&S.prefs.theme!=='ink')S.prefs.theme='auto';
    await AI.load();
    const m=PROXY?null:location.hash.match(/[#&]key=([^&]+)/);
    if(m){const k=decodeURIComponent(m[1]).trim();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
      if(k){AI.key=k;await setMeta('aikey',k);try{AI.models=await listModels(k);await setMeta('aimodels',AI.models);const best=AI.models.includes(DEFAULT_MODEL)?DEFAULT_MODEL:(AI.models.find(x=>/flash-lite/.test(x)&&!/latest/.test(x))||AI.models[0]);if(best&&!S.prefs.aiModel){S.prefs.aiModel=best;AI.model=best;savePrefs()}toast('Gemini connected')}catch(e){toast('Key saved, but Google did not accept it yet')}}}
  }catch(e){}
  applyTheme();
  const intro=$('#intro');
  if(intro){const done=()=>{if(!intro.isConnected||intro.classList.contains('out'))return;intro.classList.add('out');setTimeout(()=>{intro.remove();pulseAnim(1100)},600)};setTimeout(done,2300);intro.addEventListener('click',done);S.view='notes';setView('notes');clearTimeout(animT);document.body.classList.remove('anim')}
  else setView('notes');
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!window.Capacitor&&!IS_ELECTRON&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
boot();
window.__margin={S,DB,AI,loadDemo,openNote,setView,newPageSheet,createNote,mdOf,pickModels,parseJSONLoose,TPL};
})();
