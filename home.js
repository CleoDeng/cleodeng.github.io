{
const $=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* each project is its own title, set so that the letters do what the project does */
const bay=(s,shut)=>[...s].map((c,i)=>`<i${shut.includes(i)?' class="c"':''}>${c}</i>`).join('');
const WORDS={
 street:`<small>Against the</small><span>${bay('Spectacle',[1,4,7])}</span>`,
 bank:`<span>A Bank That Opens</span><span class="ln">${'<b></b><u></u>'.repeat(6)}<b></b></span><span class="wa"></span>`,
 baiyun:'<span>Old Baiyun</span><u></u><span>Airport Staff</span><u></u><span>Quarters</span>',
 fort:'<svg viewBox="0 0 520 236"><path id="arc" d="M22 172Q260-46 498 172" fill="none"/><text font-size="65" text-anchor="middle"><textPath href="#arc" startOffset="50%">Mount Fortress</textPath></text><text x="260" y="190" font-size="83" text-anchor="middle">Arsenal</text><path class="air" d="M2 224H518"/><path class="dk" d="M92 212H428"/></svg>',
 lot:'<svg class="bd" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 0H100V100H0Z"/><path class="sc" d="M0 0H58"/></svg><span>Landscape plan,</span><span>house lot</span><s>16.00 m</s><s>37.50 m</s>',
 hand:'<svg viewBox="0 0 430 206"><text x="6" y="88" font-size="96" class="d1">Drawings</text><text x="6" y="184" font-size="96" class="d2">by hand</text></svg>'};
/* project, picture on its page, place, then centre and size at 1440 wide, on a phone at 390 and on a tablet at 820 */
const IT=[
 ['street','market','Rua dos Ervanários, Macao',[392,214,112],[178,150,61],[318,190,104]],
 ['bank','bank','Hegang Village, Guangzhou',[1040,222,64],[190,300,34.5],[436,408,60]],
 ['baiyun','strip','Baiyun, Guangzhou',[262,500,60],[134,462,37],[214,630,54]],
 ['fort','vault','Mount Fortress, Macao',[706,448,350],[236,640,244],[590,640,330]],
 ['lot','lot','House lot, Sydney',[790,688,40],[170,806,32],[236,880,41]],
 ['hand','garden','Fine-liner, ink and marker',[1170,540,300],[226,958,220],[590,880,300]]];
const field=$('#field'),one=$('#one'),hero=$('#hero'),pic=$('#pic'),sheet=$('#sheet'),fly=$('#fly'),txt=$('#txt'),body=$('#body'),bar=$('#bar'),tabs=$('#tabs');
const S={ox:0,oy:0,vx:0,vy:0,t:0,k:1,open:null,p:0,top:0};let vw,vh,W,H,was=0;
const its=IT.map(([p,id,place,...L],i)=>{const b=document.createElement('button');b.className='it';b.type='button';b.setAttribute('aria-label',`${PAGES[p].t}. ${place}`);b.innerHTML=`<span class="w w-${p}" aria-hidden="true">${WORDS[p]}</span><em><i class="ti">${PAGES[p].t}</i><i>${place}</i></em>`;field.append(b);return{id,p,L,b,i,w:b.firstChild,ph:i*2.4}});
const by=id=>its.find(q=>q.id===id),of=p=>its.find(q=>q.p===p);
/* three layouts: wide, phone, tablet. The paper is always larger than the screen, so a title never shows twice */
function size(){vw=innerWidth;vh=innerHeight;const n=vw<700?1:vw<vh*1.02?2:0,[bw,bh,lo,hi]=[[1440,860,.6,1.6],[390,800,.92,1.5],[820,1150,.7,1.6]][n];S.k=Math.max(lo,Math.min(hi,vw/bw,vh/bh));let mw=0,mh=0;
 for(const q of its){[q.x,q.y,q.f]=q.L[n];const v=$('svg:not(.bd)',q.w);if(v)v.style.width=q.f*S.k+'px';else q.w.style.fontSize=q.f*S.k+'px'}
 for(const q of its){q.W=q.b.offsetWidth;q.H=q.b.offsetHeight;mw=Math.max(mw,q.W);mh=Math.max(mh,q.H)}
 W=Math.max(bw*S.k,vw+mw+40);H=Math.max((n===1?1070:bh)*S.k,vh+mh+60);if(was!==vw){was=vw;S.ox=(vw-bw*S.k)/2;S.oy=n===1?0:Math.max(0,(vh-bh*S.k)/2)}
 if(S.open){place(S.open);PageKit.fit()}}
const mod=(a,n)=>((a%n)+n)%n;
function pos(q){const m=q.W+30,n=q.H+50,b=calm?0:1;q.X=mod(q.x*S.k+S.ox-q.W/2+m,W)-m+b*Math.sin(S.t*.23+q.ph)*6;q.Y=mod(q.y*S.k+S.oy-q.H/2+n,H)-n+b*Math.cos(S.t*.19+q.ph*1.3)*6}
/* ---- drifting and dragging; now and then one title moves by itself ---- */
let last=0,drag=null,hov=null,moved=0,turn=0,next=1.6;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(document.hidden)return;S.t+=dt;
 if(!S.open){if(!drag){if(!calm&&!hov&&!bar.classList.contains('up')){S.ox-=dt*4;S.oy-=dt*1.3}S.ox+=S.vx*dt;S.oy+=S.vy*dt;const f=Math.exp(-dt*3.2);S.vx*=f;S.vy*=f}
  for(const q of its){pos(q);q.b.style.transform=`translate3d(${q.X}px,${q.Y}px,0)`}
  if(!calm&&!hov&&!drag&&(next-=dt)<0){next=3.4;for(const q of its)q.b.classList.remove('play');const q=its[[0,3,1,4,2,5][turn++%6]];q.b.classList.add('play');setTimeout(()=>{if(hov!==q)q.b.classList.remove('play')},2600)}}
 S.top=one.scrollTop;if(window.gl3)gl3.draw(dt,S,by('market'))}
field.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};moved=0;S.vx=S.vy=0});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,n=performance.now(),dt=Math.max(8,n-drag.t)/1000;moved+=Math.abs(dx)+Math.abs(dy);if(moved>6)field.classList.add('go');S.ox+=dx;S.oy+=dy;S.vx=S.vx*.6+dx/dt*.4;S.vy=S.vy*.6+dy/dt*.4;drag.x=e.clientX;drag.y=e.clientY;drag.t=n});
const up=e=>{if(drag&&e.pointerId===drag.id){if(performance.now()-drag.t>90)S.vx=S.vy=0;drag=null;setTimeout(()=>field.classList.remove('go'))}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
field.addEventListener('wheel',e=>{e.preventDefault();S.ox-=e.shiftKey?e.deltaY:e.deltaX;S.oy-=e.shiftKey?0:e.deltaY},{passive:false});
for(const q of its){
 q.b.addEventListener('click',()=>{if(moved>6)return;go(q.p)});
 q.b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag){hov=q;for(const o of its)o.b.classList.toggle('play',o===q);q.b.classList.add('on');field.classList.add('hov');if(q.p==='street')need()}});
 q.b.addEventListener('pointerleave',()=>{q.b.classList.remove('on','play');if(hov===q){hov=null;next=2.4;field.classList.remove('hov')}});
 q.b.addEventListener('focus',()=>{if(q.b.matches(':focus-visible')){S.ox+=vw/2-(q.X+q.W/2);S.oy+=(vh-52)/2-(q.Y+q.H/2);field.scrollTop=field.scrollLeft=0}})}
/* ---- a title moves to the head of its page, and the drawings follow ---- */
let run=0;
function place(q){const small=vw<821,p=small?18:36,nav=small?54:60;
 if(!q.id){txt.className='';txt.style.cssText=`left:${Math.max(p,(vw-1368)/2)}px;top:${nav+30}px;width:${Math.min(vw-2*p,680)}px`;hero.style.height=nav+30+txt.offsetHeight+60+'px';return}
 const c=CUTS[q.id],ar=q.id==='market'?1.42:c.fw/c.fh,wide=ar>2.2&&!small;let r;
 if(small){const h=Math.max(vh*.30,Math.min(vh*.44,vw/ar));r={x:0,y:nav+4,w:vw,h,tx:p,ty:nav+h+(q.id==='market'?36:22),tw:vw-2*p};pic.w=Math.max(vw,h*ar);pic.h=pic.w/ar}
 else if(wide){const w=Math.min(vw-2*p,1368),h=w/ar;r={x:(vw-w)/2,y:nav+24,w,h,tx:(vw-w)/2,tw:Math.min(w,1120)};r.ty=r.y+h+36;pic.w=w;pic.h=h}
 else{const aw0=Math.min(vw-2*p,1368),x0=(vw-aw0)/2,tw=Math.min(340,aw0*.28),aw=aw0-tw-52,ah=Math.min(vh-nav-70,780),w=Math.min(aw,ah*ar),h=w/ar;r={x:x0+(aw-w)*(q.id==='market'?.5:0),y:nav+18+(ah-h)*.35,w,h,tx:x0+aw0-tw,tw};r.ty=nav+Math.max(18,Math.min(vh*.1,70));pic.w=w;pic.h=h}
 pic.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;sheet.style.width=pic.w+'px';sheet.style.height=pic.h+'px';pic.scrollLeft=Math.max(0,(c.box[0]+c.box[2]/2)*pic.w-r.w/2);
 txt.className=wide?'wd':'';txt.style.cssText=`left:${r.tx}px;top:${r.ty}px;width:${r.tw}px`;hero.style.height=Math.max(small||wide?0:vh-74,r.y+r.h+(small||wide?0:50),r.ty+txt.offsetHeight+54)+'px';q.r=r}
const ORD=['street','bank','baiyun','fort','lot','hand'];
/* the model can be turned and stepped into, once it is there */
function tip(){if(!window.gl3||$('#near'))return;txt.firstElementChild.insertAdjacentHTML('beforeend','<p class="tip">Drag to turn the model. <button type="button" class="ln" id="near">Come closer</button></p>');const n=$('#near');n.onclick=()=>{n.textContent=gl3.near()?'Step back':'Come closer'}}
function fill(p,q){const g=PAGES[p];$('#top b').textContent=g.t;
 txt.innerHTML=`<div><h2>${g.t}</h2><p class="sub">${g.s}${/[.?]$/.test(g.s)?'':'.'}</p></div><dl>${g.f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
 if(q&&q.id==='market')tip();
 body.replaceChildren($('#t-'+p).content.cloneNode(true));$('.sec',body)?.classList.add('first');tabs.innerHTML=g.n.map(([i,t])=>`<button type="button" data-to="${i}">${t}</button>`).join('');
 for(const b of tabs.children)b.onclick=()=>one.scrollTo({top:$('#'+b.dataset.to,body).getBoundingClientRect().top+one.scrollTop-59,behavior:calm?'auto':'smooth'});
 for(const b of body.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);
 const nx=ORD[(ORD.indexOf(p)+1)%ORD.length];body.insertAdjacentHTML('beforeend',`<div class="wrap"><button type="button" class="next"><span>${p==='about'?'Start with':'Next project'}</span><b>${PAGES[nx].t}</b></button></div>`);$('.next',body).onclick=()=>go(nx);I18N.apply(one)}
const T=calm?1:820,mix=(a,b,t)=>a+(b-a)*t;
function anim(f){const s=performance.now(),me=++run;const go=n=>{if(me!==run)return;const u=Math.min(1,Math.max(0,(n-s)/T));f(1-Math.pow(1-u,4),u===1);if(u<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
function full(q){sheet.className='';sheet.innerHTML='';const live=q.id==='market'&&window.gl3;hero.style.touchAction=live?'pan-y':'';pic.style.pointerEvents=live?'none':'';if(live)return Promise.resolve();
 const i=new Image;i.src=`img/f-${CUTS[q.id].full}.webp`;i.alt=ALT[q.p];sheet.append(i);return i.decode().catch(()=>{})}
const ALT={street:'The market frame from above, with stalls, a deck and people',bank:'The river terrace from above, with steps, pools and a ferry',baiyun:'Plan of a planted strip between two blocks, with trees and yellow seats',fort:'Section of the vault with a yellow stair and deck',lot:'Landscape plan of the house lot',hand:'Pen drawing of a water garden with palms'};
function show(p,quick){const q=of(p)||{p};hov=null;field.classList.remove('hov');q.b?.classList.remove('on','play');drawer(false);if(S.open?.b)S.open.b.style.visibility='';S.open=q;S.p=0;if(q.b)pos(q);if(p==='street')need();
 one.className='show';one.scrollTop=0;fill(p,q);void one.offsetWidth;one.classList.add('in');fly.innerHTML='';
 const end=()=>{S.p=1;one.classList.add('done');PageKit.init(body);mark();one.focus({preventScroll:true})};
 if(!q.id){sheet.innerHTML='';pic.style.cssText='width:0;height:0';place(q);run++;end();return}
 const me=run+1;full(q).then(()=>{if(S.open===q)sheet.classList.add('in')});place(q);S.from=q.r;
 if(quick){run++;end();return}
 q.b.style.visibility='hidden';fly.append(q.w.cloneNode(true));const w=q.w.offsetWidth,z=Math.min(1,q.r.tw/w);
 anim((e,done)=>{S.p=e;fly.style.transform=`translate3d(${mix(q.X,q.r.tx,e)}px,${mix(q.Y,q.r.ty,e)}px,0) scale(${mix(1,z,e)})`;fly.style.opacity=1-Math.max(0,(e-.86)/.14);if(done){fly.innerHTML='';q.b.style.visibility='';end()}})}
function hide(){const q=S.open;if(!q)return;run++;fly.innerHTML='';one.classList.remove('done','in');if(q.b){q.b.style.visibility='';pos(q)}const o=()=>{if(S.open!==q)return;one.className='';S.open=null;S.p=0;sheet.innerHTML='';body.innerHTML='';if(q.b)q.b.focus({preventScroll:true})};
 if(calm)o();else{const s=performance.now(),f=n=>{if(S.open!==q)return;S.p=Math.max(0,1-(n-s)/380);n-s<380?requestAnimationFrame(f):o()};requestAnimationFrame(f)}}
/* ---- each project has its own address, so it can be sent on its own ---- */
const NAME={about:'experience'},KEY={experience:'about'};
const go=p=>{p=NAME[p]||p;if(location.hash.slice(1)===p)route();else location.hash=p};
function route(first){const a=location.hash.slice(1),h=KEY[a]||a;if(PAGES[h]){if(S.open&&S.open.p===h)return;const was=!!S.open;if(was)run++;show(h,first||was);name()}else{if(S.open)hide();document.title=TITLE}}
const name=()=>{const p=S.open?.p;document.title=p?I18N.t(p==='about'?'Experience':PAGES[p].t)+(I18N.zh?' - ':', ')+'Cleo Deng':TITLE};
const TITLE=document.title;addEventListener('hashchange',()=>route());
const shut=()=>{location.hash='home'};$('#x').onclick=shut;
function mark(){one.classList.toggle('down',one.scrollTop>8);let c=-1;[...tabs.children].forEach((b,i)=>{const e=$('#'+b.dataset.to,body);if(e&&e.getBoundingClientRect().top<vh*.4)c=i});[...tabs.children].forEach((b,i)=>b.classList.toggle('on',i===c));if(c!==mark.c){mark.c=c;const b=tabs.children[c];if(b&&tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:b.offsetLeft-tabs.offsetLeft-8,behavior:calm?'auto':'smooth'})}}
one.addEventListener('scroll',mark,{passive:true});
addEventListener('keydown',e=>{if($('#lb').open)return;if(e.key==='Escape'){if(S.open)shut();else drawer(false)}
 if(S.open||bar.classList.contains('up'))return;const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){S.vx+=d[0]*420;S.vy+=d[1]*420;e.preventDefault()}});
/* ---- the drawer ---- */
const LI={street:['Rua dos Ervanários and Rua de Nossa Senhora do Amparo, Macao','Master’s thesis, 2020–2022'],bank:['Hegang Village, Guangzhou','Individual design project'],baiyun:['Guangzhou','Municipal tender, 2018–2019'],fort:['Macao','Macao Museum placement, 2021'],lot:['Sydney','Self-initiated'],hand:['Gardens, houses, a plaza','Fine-liner, ink and marker, 2017–2020']};
$('#list').innerHTML=ORD.map(k=>`<li><button type="button" data-go="${k}"><b>${PAGES[k].t}</b><span>${LI[k][0]}</span><span>${LI[k][1]}</span></button></li>`).join('');
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);
function drawer(v){bar.classList.toggle('up',v);$('#open').setAttribute('aria-expanded',v)}
$('#open').onclick=()=>drawer(!bar.classList.contains('up'));
field.addEventListener('pointerdown',()=>drawer(false),true);
/* ---- the market model is fetched when the street is near ---- */
let asked=false;const add=s=>new Promise((y,n)=>{const e=document.createElement('script');e.src=s;e.onload=y;e.onerror=n;document.body.append(e)});
async function need(){if(asked||!window.DecompressionStream)return;asked=true;try{await add('three.min.js');await add('market.js');await add('model.js');const g=await makeModel($('#gl'),calm);window.gl3=g;if(S.open&&S.open.id==='market'){sheet.classList.remove('in');setTimeout(()=>{if(S.open?.id==='market')sheet.innerHTML=''},700);hero.style.touchAction='pan-y';pic.style.pointerEvents='none';tip()}}catch(e){window.gl3=null;console.info('Model not shown',e&&e.message)}}
addEventListener('load',()=>setTimeout(need,3500));
addEventListener('resize',size);size();document.fonts.ready.then(size);for(const q of its)pos(q);requestAnimationFrame(tick);
/* ---- two languages. The page stays where it is when the language changes ---- */
async function relang(l){let at=null;const L=()=>[...body.querySelectorAll('.sec')];if(S.open){const i=L().findLastIndex(e=>e.getBoundingClientRect().top<140);if(i>=0){const r=L()[i].getBoundingClientRect();at=[i,(140-r.top)/r.height]}}
 try{await I18N.set(l)}catch{return}
 try{localStorage.setItem('lang',l)}catch{}
 try{const u=new URL(location.href);l==='zh'?u.searchParams.set('lang','zh'):u.searchParams.delete('lang');history.replaceState(null,'',u)}catch{}
 size();if(S.open){const q=S.open;fill(q.p,q);place(q);PageKit.init(body);if(at){const r=L()[at[0]].getBoundingClientRect();one.scrollTop+=r.top-140+at[1]*r.height}mark()}name()}
document.querySelectorAll('.lang').forEach(b=>b.onclick=()=>relang(I18N.zh?'en':'zh'));
const first=(()=>{const u=new URLSearchParams(location.search).get('lang');if(u)return u;try{return localStorage.getItem('lang')}catch{}})();
if(first==='zh'){const d=document.documentElement;d.classList.add('wait');I18N.set('zh').catch(()=>{}).finally(()=>{d.classList.remove('wait');size();route(true)})}else route(true);
window.HOME={S,by,go,its};
}
