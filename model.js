/* The market frame in 3D, built from the 1:75 plan and sections. Metres, z up. */
async function makeModel(canvas,calm){
const D=window.MARKET,lo=D.lo,sz=D.hi.map((h,i)=>h-lo[i]);
const inf=async s=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
const R=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(2,devicePixelRatio));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1.4,5,140);cam.up.set(0,0,1);
sc.add(new THREE.AmbientLight(0xffffff,2.42));const sun=new THREE.DirectionalLight(0xfffaf0,.84);sun.position.set(2,-14,24);sun.target.position.set(9,3,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:4,far:50});sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;sun.shadow.radius=5;sc.add(sun,sun.target);
const res={value:new THREE.Vector2(1,1)},px={value:1};
const hull=()=>new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,uniforms:{res,px,o:{value:1}},vertexShader:'attribute vec3 h;uniform vec2 res;uniform float px;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 q=projectionMatrix*modelViewMatrix*vec4(position+h*.05,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*res;float l=length(d);if(l>1e-4)p.xy+=d/l*px*1.15/res*2.*p.w;gl_Position=p;}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(.09,.09,.09,o);}'});
const pen=()=>new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{res,px,o:{value:1}},vertexShader:'attribute vec3 a,b;uniform vec2 res;uniform float px;void main(){vec4 A=projectionMatrix*modelViewMatrix*vec4(a,1.),B=projectionMatrix*modelViewMatrix*vec4(b,1.);vec2 d=(B.xy/B.w-A.xy/A.w)*res;float l=max(length(d),1e-4);d/=l;vec4 p=position.x<.5?A:B;p.xy+=vec2(-d.y,d.x)*(position.y-.5)*px*1.05/res*2.*p.w;p.z-=.00035*p.w;gl_Position=p;}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(.09,.09,.09,.82*o);}'});
const lin=Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const G={};
for(const[name,p]of Object.entries(D.parts)){
 const raw={};for(const k in p)raw[k]=await inf(p[k]);
 const v=new Uint16Array(raw.v.buffer),n=v.length/3,pos=new Float32Array(n*3),col=new Float32Array(n*3),un=(p2=>k=>raw.c[k*4+3]>0)();
 for(let i=0;i<n*3;i++)pos[i]=lo[i%3]+v[i]/65535*sz[i%3];
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)col[i*3+j]=lin[raw.c[i*4+j]];
 const hu=new Int8Array(raw.h.buffer),idx=new Uint32Array(raw.i.buffer),A=[],B=[],C=[];
 for(let i=0;i<idx.length;i+=3){const a=idx[i],t=un(a)?B:A;t.push(a,idx[i+1],idx[i+2]);if(hu[a*3]||hu[a*3+1]||hu[a*3+2])C.push(a,idx[i+1],idx[i+2])}
 const base=new THREE.BufferGeometry();base.setAttribute('position',new THREE.BufferAttribute(pos,3));base.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(raw.n.buffer),3,true));base.setAttribute('color',new THREE.BufferAttribute(col,3));base.setAttribute('h',new THREE.BufferAttribute(hu,3,true));
 const mk=(ix,m)=>{const g=base.clone();g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1));return new THREE.Mesh(g,m)},g=new THREE.Group,ms=[];
 const lit=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true}),flat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true});
 if(A.length){const m=mk(A,lit);m.castShadow=m.receiveShadow=true;g.add(m);ms.push(lit)}
 if(B.length){const m=mk(B,flat);m.castShadow=true;g.add(m);ms.push(flat)}
 const hm=hull(),pm=pen();if(C.length){g.add(mk(C,hm));ms.push(hm)}
 const l=new Uint16Array(raw.l.buffer);if(l.length>5){const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));q.setIndex([0,1,2,0,2,3]);const m=l.length/6,a=new Float32Array(m*3),b=new Float32Array(m*3);for(let i=0;i<m;i++)for(let j=0;j<3;j++){a[i*3+j]=lo[j]+l[i*6+j]/65535*sz[j];b[i*3+j]=lo[j]+l[i*6+3+j]/65535*sz[j]}
  q.setAttribute('a',new THREE.InstancedBufferAttribute(a,3));q.setAttribute('b',new THREE.InstancedBufferAttribute(b,3));q.instanceCount=m;const s=new THREE.Mesh(q,pm);s.frustumCulled=false;s.renderOrder=2;g.add(s);ms.push(pm)}
 g.ms=ms;G[name]=g;sc.add(g)}
/* tree crowns: flat discs that always face you, as in the drawings */
const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:1},px,res},vertexShader:'attribute vec4 c;varying vec2 u;varying float r;void main(){u=position.xy;r=c.w;vec4 p=modelViewMatrix*vec4(c.xyz,1.);p.xy+=position.xy*c.w;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float o;varying vec2 u;void main(){float d=length(u),w=fwidth(d);float in_=1.-smoothstep(1.-w,1.,d),ring=in_*smoothstep(1.-2.4*w,1.-1.4*w,d);gl_FragColor=vec4(mix(vec3(.70,.76,.61),vec3(.45,.50,.38),ring),in_*mix(.30,.8,ring)*o);}'});
{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));q.setIndex([0,1,2,0,2,3]);q.setAttribute('c',new THREE.InstancedBufferAttribute(new Float32Array(D.crowns.flat()),4));q.instanceCount=D.crowns.length;const m=new THREE.Mesh(q,cm);m.frustumCulled=false;m.renderOrder=5;const g=new THREE.Group;g.add(m);g.ms=[cm];G.crown=g;sc.add(g)}
const fade=(g,o)=>{g.visible=o>.004;for(const m of g.ms){if(m.uniforms)m.uniforms.o.value=o;else{m.opacity=o;m.transparent=o<.999;m.depthWrite=true}}};
let W=0,H=0,az=.55,el=.62,zo=1,saz=.55,ready=false,hold=null,spin=0;const HOME_EL=.42,mix=(a,b,t)=>a+(b-a)*t;
/* turning it once it is open */
const pts=new Map;let S0=null,goal=1;const inside=e=>{if(!S0||!S0.open||S0.open.id!=='market'||S0.p<.9||e.target.closest('#txt,#top,#body,dialog'))return false;const r=S0.open.r,y=r.y-S0.top;return e.clientX>r.x&&e.clientX<r.x+r.w&&e.clientY>y&&e.clientY<y+r.h};
addEventListener('pointerdown',e=>{if(!inside(e))return;pts.set(e.pointerId,[e.clientX,e.clientY]);document.body.style.cursor='grabbing'});
addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];az=Math.max(-1.25,Math.min(1.25,az-dx*.006));if(e.pointerType==='mouse')el=Math.max(.1,Math.min(1.35,el+dy*.005));pts.set(e.pointerId,[e.clientX,e.clientY])});
const end=e=>{pts.delete(e.pointerId);if(!pts.size)document.body.style.cursor=''};addEventListener('pointerup',end);addEventListener('pointercancel',end);
const api={draw(dt,S,q){S0=S;const vw=innerWidth,vh=innerHeight;if(vw!==W||vh!==H){W=vw;H=vh;R.setSize(vw,vh,false)}
 const open=S.open===q,p=open?S.p||0:0;R.setScissorTest(false);R.clear();canvas.style.zIndex=open?11:1;canvas.style.visibility=open?'':'hidden';if(!open){az=.55;el=.62;zo=goal=1;return}canvas.style.opacity=Math.max(0,Math.min(1,(p-.35)/.5));zo+=(goal-zo)*Math.min(1,dt*5);const top=open?S.top:0;
 const f=open?S.from:{x:q.X,y:q.Y,w:q.W,h:q.H},t=open?q.r:f,r={x:mix(f.x,t.x,p),y:mix(f.y,t.y,p)-top,w:mix(f.w,t.w,p),h:mix(f.h,t.h,p)};
 if(r.x-r.w*.4>vw||r.y-r.h*.4>vh||r.x+r.w*1.4<0||r.y+r.h*1.4<0)return;
 const a0=Math.sin(saz)*.95,A=mix(a0,az,p),E=mix(HOME_EL,el,p),ar=r.w/r.h,Q=new THREE.Vector3(8.8,mix(3.9,2.4,p),mix(1.75,1.7,p)),need=mix(9.7,11.6,p),d=need*zoomed(p)/Math.tan(Math.PI/18)/Math.min(ar,mix(1.9,1.62,p))*1.02;
 const m=.34;/* room around the piece, so nothing is cut at its edge */
 cam.aspect=ar;cam.fov=2*Math.atan(Math.tan(Math.PI/18)*(1+2*m))*180/Math.PI;cam.position.set(Q.x+d*Math.sin(A)*Math.cos(E),Q.y-d*Math.cos(A)*Math.cos(E),Q.z+d*Math.sin(E));cam.lookAt(Q);cam.near=Math.max(1,d-26);cam.far=d+34;cam.updateProjectionMatrix();
 const o=Math.max(0,Math.min(1,(p-.45)/.5));fade(G.site,o);fade(G.crown,o);fade(G.lw,cam.position.x>0?o:0);fade(G.rw,cam.position.x<17.6?o:0);
 const pr=R.getPixelRatio();const v={x:r.x-r.w*m,y:r.y-r.h*m,w:r.w*(1+2*m),h:r.h*(1+2*m)};res.value.set(v.w*pr,v.h*pr);px.value=pr*mix(.72,1,p);
 if(open){const n=vw<821?54:60;const lim=vw>=821&&zo<.985&&q.r?q.r.tx-26:vw;R.setScissor(0,0,lim,vh-n);R.setScissorTest(true)}R.setViewport(v.x,vh-v.y-v.h,v.w,v.h);R.render(sc,cam);if(!ready){ready=true;api.first&&api.first()}},near(){goal=goal<1?1:.52;return goal<1},R};
function zoomed(p){return mix(1,zo,p)}
return api}
