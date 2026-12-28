/* English is the page itself. Chinese is a dictionary, zh.js, laid over it when it is asked for */
const I18N=(()=>{
const BAD='button,a,img,svg,canvas,input,ul,ol,dl,div,p,table,figure',ATT=['alt','aria-label','data-c','aria-valuetext'],SKIP='.w,.lang,script,style,template';
let on=false,saved=[],ob=null;const norm=s=>s.replace(/\s+/g,' ').trim(),dict=()=>window.ZH||{};
const look=s=>{const k=norm(s);if(!/[A-Za-z]{2}/.test(k))return;const v=dict()[k];if(v==null&&window.__miss)window.__miss.set(k,(window.__miss.get(k)||'')||window.__tag||'');return v};
function visit(e){if(e.nodeType!==1||e.matches(SKIP))return;
 for(const a of ATT)if(e.hasAttribute(a)){const v=look(e.getAttribute(a));if(v!=null){saved.push([e,a,e.getAttribute(a)]);e.setAttribute(a,v)}}
 const T=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim());
 if(T.length&&!e.querySelector(BAD)){const v=look(e.innerHTML);if(v!=null){saved.push([e,'',e.innerHTML]);e.innerHTML=v}return}
 for(const n of T){const v=look(n.data);if(v!=null){saved.push([n,'#',n.data]);n.data=n.data.replace(n.data.trim(),()=>v)}}
 for(const c of[...e.children])visit(c)}
function watch(){ob??=new MutationObserver(L=>{const s=new Set;for(const m of L){if(m.type==='childList'){for(const n of m.addedNodes)s.add(n.nodeType===1?n:m.target)}else s.add(m.target.nodeType===1?m.target:m.target.parentElement)}for(const e of s)if(e&&e.isConnected&&!e.closest(SKIP))visit(e);ob.takeRecords()});ob.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
const load=()=>window.ZH||window.__miss?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='zh.js';s.onload=y;s.onerror=n;document.head.append(s)});
return{get zh(){return on},t:s=>on?look(s)??s:s,apply(r){if(on){visit(r);ob?.takeRecords()}},
 async set(l){if(l==='zh'){await load();on=true;document.documentElement.lang='zh-Hans';visit(document.body);watch()}
  else{on=false;ob?.disconnect();document.documentElement.lang='en';for(const[e,a,v]of saved.reverse())if(e.isConnected){if(a==='')e.innerHTML=v;else if(a==='#')e.data=v;else e.setAttribute(a,v)}saved=[]}
  for(const b of document.querySelectorAll('.lang')){b.textContent=on?'English':'中文';b.lang=on?'en':'zh-Hans';b.setAttribute('aria-label',on?'Read in English':'用中文阅读')}}}})();
