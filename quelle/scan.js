/* ---------- Scans: Urlaubsanträge und Stundenzettel ---------- */
/* Eintrag: {kind:'scan',art,m,y,note,name,bild,klein,at,weg}. Die Bilder liegen im Speicher „bilder“, hier stehen nur ihre Nummern. */
const SART={antrag:['Urlaubsantrag','Urlaubsanträge'],zettel:['Stundenzettel','Stundenzettel']};
Object.assign(ICON,{archiv:'M3.500 4.500h17V9h-17zM5 9v10.500h14V9M10 13h4',antrag:'M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-4.500',zettel:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7.500V12l3 2'});
let camArt='zettel';
const scans=()=>of('scan').filter(x=>!x.weg).sort((a,b)=>b.y-a.y||b.m-a.m||(b.at||0)-(a.at||0));
const scanMon=x=>`${MON[x.m-1]||''} ${+x.y||''}`.trim(),scanName=x=>`${SART[x.art]?.[0]||'Scan'} ${scanMon(x)}`;
const scanBox=()=>{const a=scans();return sec('Scannen',`<div class="areas zwei">${['antrag','zettel'].map(k=>`<button data-do="scan" data-id="${k}">${svg(ICON[k])}<span><b>${SART[k][0]} scannen</b></span></button>`).join('')}</div>${menu([['archiv','Archiv',a.length?`${pl(a.length,'Scan','Scans')}, zuletzt ${scanMon(a[0])}`:'Noch nichts gescannt']])}`)};
V.archiv=()=>{const all=scans(),f=SART[S.art]&&all.some(x=>x.art===S.art)?S.art:'',a=all.filter(x=>!f||x.art===f),Y=[...new Set(a.map(x=>+x.y))];
  return {head:hero(all.length?`${pl(all.length,'Scan','Scans')} im Archiv`:'Dein Archiv ist noch leer',all.length?'Nach Monat sortiert. Tippe auf ein Blatt, um es groß zu sehen.':'Fotografiere einen Urlaubsantrag oder Stundenzettel. Er liegt dann hier unter dem passenden Monat.',`<div class="btns"><button class="go" data-do="scan" data-id="antrag">Urlaubsantrag scannen</button><button class="go alt" data-do="scan" data-id="zettel">Stundenzettel scannen</button></div>`),
  tool:new Set(all.map(x=>x.art)).size>1?`<div class="box"><div class="chips filter" style="margin-top:0">${[['','Alle'],['antrag',SART.antrag[1]],['zettel',SART.zettel[1]]].map(([k,t])=>`<button class="chip" data-do="art" data-id="${k}" aria-pressed="${k===f}">${t}</button>`).join('')}</div></div>`:'',
  body:Y.map(y=>sec(String(y),`<div class="akte">${a.filter(x=>+x.y===y).map(x=>`<button data-do="show" data-id="${esc(x.id)}"><span><img ${bild(x.klein||x.bild)} alt=""></span><b>${MON[x.m-1]||'Ohne Monat'}</b><small>${[SART[x.art]?.[0]||'Scan',esc(x.note||'')].filter(Boolean).join(', ')}</small></button>`).join('')}</div>`)).join('')+packBox(`scan:${f}`,a.length)}};
$('app').addEventListener('error',e=>{if(e.target.matches?.('.akte img,.mini img,.akt img'))e.target.remove()},true);

/* ---------- Bild bearbeiten: Blatt finden, gerade ziehen, aufhellen ---------- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const c2=c=>c.getContext('2d',{willReadFrequently:true});
const shrink=(c,max)=>{const s=Math.min(1,max/Math.max(c.width,c.height)),k=cv(c.width*s,c.height*s),x=c2(k);x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,k.width,k.height);x.drawImage(c,0,0,k.width,k.height);return k};
async function loadPic(f){const u=URL.createObjectURL(f);let b;
  try{b=new Image();b.src=u;await b.decode()}catch(e){b=await createImageBitmap(f)}
  const w=b.naturalWidth||b.width,h=b.naturalHeight||b.height;if(!w||!h)throw 0;
  const s=Math.min(1,2400/Math.max(w,h)),k=cv(w*s,h*s),x=c2(k);x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,k.width,k.height);x.drawImage(b,0,0,k.width,k.height);URL.revokeObjectURL(u);return k}
const VOLL=()=>[[0,0],[1,0],[1,1],[0,1]],voll=q=>JSON.stringify(q)===JSON.stringify(VOLL());
const convex=q=>q.every((p,i)=>{const a=q[(i+1)%4],b=q[(i+2)%4];return (a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>.004});
/* Ecken vom Blatt: größte helle, farblose Fläche im verkleinerten Bild. Unklar = ganzes Foto */
function findPage(c){let k=c;while(Math.max(k.width,k.height)>400)k=shrink(k,Math.max(200,Math.max(k.width,k.height)/2));k=shrink(k,200);
  const w=k.width,h=k.height,n=w*h,p=c2(k).getImageData(0,0,w,h).data,g=new Uint8Array(n),H=new Uint32Array(256);
  for(let i=0;i<n;i++)H[g[i]=Math.min(p[4*i],p[4*i+1],p[4*i+2])]++;
  let T=0;for(let i=0;i<256;i++)T+=i*H[i];let wb=0,sb=0,bestV=-1,th=128;
  for(let i=0;i<256;i++){wb+=H[i];if(!wb||wb===n)continue;sb+=i*H[i];const m=sb/wb-(T-sb)/(n-wb),v=wb*(n-wb)*m*m;if(v>bestV){bestV=v;th=i}}
  const L=new Int32Array(n),st=new Int32Array(n);let best=null,lab=0;
  for(let s=0;s<n;s++){if(L[s]||g[s]<=th)continue;let t=0,cnt=0,sum=0;const e=[1e9,-1e9,-1e9,1e9],q=[0,0,0,0];st[t++]=s;L[s]=++lab;
    while(t){const i=st[--t],x=i%w,y=(i-x)/w,a=x+y,b=x-y;cnt++;sum+=g[i];
      if(a<e[0]){e[0]=a;q[0]=i}if(b>e[1]){e[1]=b;q[1]=i}if(a>e[2]){e[2]=a;q[2]=i}if(b<e[3]){e[3]=b;q[3]=i}
      if(x&&!L[i-1]&&g[i-1]>th){L[i-1]=lab;st[t++]=i-1}if(x<w-1&&!L[i+1]&&g[i+1]>th){L[i+1]=lab;st[t++]=i+1}
      if(y&&!L[i-w]&&g[i-w]>th){L[i-w]=lab;st[t++]=i-w}if(y<h-1&&!L[i+w]&&g[i+w]>th){L[i+w]=lab;st[t++]=i+w}}
    if(!best||cnt>best.cnt)best={cnt,sum,q}}
  if(!best)return VOLL();
  const P=best.q.map((i,j)=>[i%w+(j===1||j===2?1:0),(i/w|0)+(j>1?1:0)]),A=Math.abs(P.reduce((s,a,i)=>{const b=P[(i+1)%4];return s+a[0]*b[1]-b[0]*a[1]},0))/2,rest=n-best.cnt;
  if(A<n*.18||A>n*.96||best.cnt<A*.72||best.cnt>A*1.12||best.sum/best.cnt-(rest?(T-best.sum)/rest:255)<30)return VOLL();
  const mx=P.reduce((s,a)=>s+a[0],0)/4,my=P.reduce((s,a)=>s+a[1],0)/4,q=P.map(([x,y])=>[(x+(mx-x)*.012)/w,(y+(my-y)*.012)/h]);return convex(q)?q:VOLL()}
/* Schatten und Papierfarbe ausgleichen: jede Stelle an der hellsten Umgebung messen */
function bleach(im){const {data:d,width:w,height:h}=im,gx=Math.min(20,w),gy=Math.max(2,Math.min(40,Math.round(gx*h/w))),G=[0,1,2].map(()=>new Float32Array(gx*gy)),H=new Uint16Array(256);
  for(let c=0;c<3;c++){const a=G[c];
    for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){H.fill(0);let n=0;const x0=i*w/gx|0,x1=Math.max(x0+1,(i+1)*w/gx|0),y0=j*h/gy|0,y1=Math.max(y0+1,(j+1)*h/gy|0),s=Math.max(1,Math.sqrt((x1-x0)*(y1-y0)/500)|0);
      for(let y=y0;y<y1;y+=s)for(let x=x0;x<x1;x+=s){H[d[4*(y*w+x)+c]]++;n++}
      let v=255,k=0;while(v>0&&(k+=H[v])<n*.12)v--;a[j*gx+i]=v}
    const mid=[...a].sort((x,y)=>x-y)[a.length>>1],lo=Math.max(40,mid*.55),b=a.slice();
    for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){let s=0,n=0;for(let y=Math.max(0,j-1);y<=Math.min(gy-1,j+1);y++)for(let x=Math.max(0,i-1);x<=Math.min(gx-1,i+1);x++){s+=Math.max(lo,b[y*gx+x]);n++}a[j*gx+i]=s/n}}
  const R=new Float32Array(gx);
  for(let c=0;c<3;c++)for(let y=0;y<h;y++){const v=Math.min(gy-1,Math.max(0,(y+.5)*gy/h-.5)),j=v|0,t=v-j,j2=Math.min(gy-1,j+1),a=G[c];for(let i=0;i<gx;i++)R[i]=a[j*gx+i]*(1-t)+a[j2*gx+i]*t;
    for(let x=0,o=4*y*w+c;x<w;x++,o+=4){const u=Math.min(gx-1,Math.max(0,(x+.5)*gx/w-.5)),i=u|0,z=u-i,bg=R[i]*(1-z)+R[Math.min(gx-1,i+1)]*z;d[o]=(d[o]*246/bg-28)*1.18}}
  return im}
/* Echtes Seitenverhältnis (Höhe durch Breite) eines schräg fotografierten Blatts, 0 = nicht bestimmbar */
function ratio(P,w,h){const [a,b,d,c]=P.map(([x,y])=>[x-w/2,y-h/2,1]),X=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],D=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],k=D(X(a,d),c)/D(X(b,d),c),l=D(X(a,d),b)/D(X(c,d),b),m=b.map((v,i)=>k*v-a[i]),n=c.map((v,i)=>l*v-a[i]),f=-(m[0]*n[0]+m[1]*n[1])/(m[2]*n[2]),M=Math.max(w,h);
  if(!(f>(.45*M)**2&&f<(5*M)**2))return 0;return Math.sqrt(((n[0]**2+n[1]**2)/f+n[2]**2)/((m[0]**2+m[1]**2)/f+m[2]**2))}
/* Viereck aus dem Foto zu einem geraden Blatt ziehen */
function flat(src,q,hell){let out;
  if(voll(q))out=shrink(src,2200);else{
    const sw=src.width,sh=src.height,P=q.map(([x,y])=>[x*(sw-1),y*(sh-1)]),D=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);let w=Math.max(D(0,1),D(3,2)),h=Math.max(D(0,3),D(1,2));
    let r=ratio(P,sw,sh);const g0=r?1.3:1.17,g1=r?1.53:1.7;r||=h/w;if(r>g0&&r<g1)r=1.4142;else if(1/r>g0&&1/r<g1)r=1/1.4142; /* fast A4: dann genau A4 */
    if(h/w<r)h=w*r;else w=h/r;
    const s=Math.min(1,2200/Math.max(w,h));out=cv(w*s,h*s);w=out.width;h=out.height;
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=P,ax=x1-x2,bx=x3-x2,sx=x0-x1+x2-x3,ay=y1-y2,by=y3-y2,sy=y0-y1+y2-y3,n=ax*by-bx*ay,g=(sx*by-bx*sy)/n,k=(ax*sy-sx*ay)/n,A=x1-x0+g*x1,B=x3-x0+k*x3,C=y1-y0+g*y1,E=y3-y0+k*y3;
    const I=c2(src).getImageData(0,0,sw,sh).data,o=c2(out),im=o.createImageData(w,h),d=im.data;let z=0;
    for(let y=0;y<h;y++){const v=(y+.5)/h;for(let x=0;x<w;x++,z+=4){const u=(x+.5)/w,m=1/(g*u+k*v+1);let X=(A*u+B*v+x0)*m,Y=(C*u+E*v+y0)*m;X=X<0?0:X>sw-1.001?sw-1.001:X;Y=Y<0?0:Y>sh-1.001?sh-1.001:Y;
      const i=X|0,j=Y|0,fx=X-i,fy=Y-j,t=4*(j*sw+i),b=t+4*sw,a00=(1-fx)*(1-fy),a10=fx*(1-fy),a01=(1-fx)*fy,a11=fx*fy;
      d[z]=I[t]*a00+I[t+4]*a10+I[b]*a01+I[b+4]*a11;d[z+1]=I[t+1]*a00+I[t+5]*a10+I[b+1]*a01+I[b+5]*a11;d[z+2]=I[t+2]*a00+I[t+6]*a10+I[b+2]*a01+I[b+6]*a11;d[z+3]=255}}
    o.putImageData(im,0,0)}
  if(hell){const o=c2(out);o.putImageData(bleach(o.getImageData(0,0,out.width,out.height)),0,0)}return out}
const jpg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no({code:'invalid_request'}),'image/jpeg',q));

/* ---------- Scannen: Foto prüfen, Monat wählen, speichern ---------- */
F.scan=['Scan',[['art','Was ist es?','seg',{o:opt(SART).map(([k,v])=>[k,v[0]]),show:()=>!!E_?.id}],['m','Monat','sel',{o:mOpt,num:1,half:1}],['y','Jahr','sel',{o:()=>[...Array(12).keys()].map(i=>{const y=new Date().getFullYear()+1-i;return [y,y]}),num:1,half:1}],NOTE],{nodel:1,title:'Scan ändern',fix:v=>{if(v.art)v.name=scanName(v)}}];
$('cam').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toast('Das Foto wird vorbereitet.');
  let src;try{src=await loadPic(f)}catch(_){return toast('Dieses Bild lässt sich nicht öffnen. Mach ein neues Foto oder nimm ein JPG.')}
  $('toast').hidden=true;if(dlg.open)dlg.close();scanForm(src,camArt)});
function scanForm(src,art){const st=art==='steuer',jahr=+S.steuer||new Date().getFullYear(),t=day0(),d=art==='zettel'&&t.getDate()<=10?at(-1):t;let q=findPage(src),hell=true;
  open(st?'beleg':'scan',st?{}:{m:d.getMonth()+1,y:d.getFullYear()},{title:st?`Beleg für ${jahr} scannen`:`${SART[art][0]} scannen`,save(){},hold:async v=>{
    await new Promise(r=>setTimeout(r,40));let bild,klein='',gr=0;
    try{const c=flat(src,q,hell);const g=await jpg(c,.82);gr=g.size;bild=await bilder.upload(g);try{klein=await bilder.upload(await jpg(shrink(shrink(c,900),420),.8))}catch(_){}}
    catch(e){return e?.code==='quota_exceeded'?'Auf dem Gerät ist kein Platz mehr. Lösche alte Scans und versuch es dann noch einmal.':'Das Bild konnte nicht gespeichert werden. Es ist noch da, tippe gleich noch einmal auf Speichern.'}
    const x=st?{kind:'steuer',y:jahr,cat:v.cat,name:v.name||'',note:v.note||'',upd:Date.now(),anh:[{a:'b',id:bild,klein,n:'',s:gr}]}:{kind:'scan',art,m:v.m,y:v.y,note:v.note||'',bild,klein,at:Date.now()};if(!st)x.name=scanName(x);
    make(x).then(id=>id?toast(`${x.name||'Beleg'} gespeichert`,()=>st?kill(id).then(()=>frei([bild,klein])):bin(id)):[bild,klein].forEach(i=>i&&bilder.delete(i).catch(()=>{})));return ''}});
  const box=document.createElement('div');box.className='scan';
  box.innerHTML=`<div class="blatt"><canvas></canvas><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="zu" fill-rule="evenodd"/><path class="rand" vector-effect="non-scaling-stroke"/></svg>${['oben links','oben rechts','unten rechts','unten links'].map((n,i)=>`<button type="button" class="ecke" data-i="${i}" aria-label="Ecke ${n}, mit den Pfeiltasten verschieben"></button>`).join('')}<canvas class="lupe" width="220" height="220" hidden></canvas></div><p class="tipp">Liegen die Punkte auf den Ecken vom Blatt? Sonst zieh sie dorthin.</p><div class="chips"><button type="button" class="chip" data-s="dreh">Drehen</button><button type="button" class="chip" data-s="voll">Ganzes Foto</button><button type="button" class="chip" data-s="hell">Aufhellen</button></div>`;
  form.querySelector(st?'[data-f=cat]':'[data-f=y]').after(box);if(st)document.activeElement?.blur();const blatt=box.firstElementChild,[cn,lupe]=box.querySelectorAll('canvas'),ecken=[...box.querySelectorAll('.ecke')],[zu,rand]=box.querySelectorAll('path');
  const pic=()=>{const k=shrink(shrink(src,1400),1000),x=c2(k);if(hell)x.putImageData(bleach(x.getImageData(0,0,k.width,k.height)),0,0);cn.width=k.width;cn.height=k.height;cn.getContext('2d').drawImage(k,0,0);blatt.style.setProperty('--r',src.width/src.height);box.querySelector('[data-s=hell]').setAttribute('aria-pressed',hell)};
  const pts=()=>{const p=q.map(([x,y])=>`${x*100} ${y*100}`).join('L');rand.setAttribute('d',`M${p}Z`);zu.setAttribute('d',`M0 0H100V100H0ZM${p}Z`);ecken.forEach((e,i)=>{e.style.left=q[i][0]*100+'%';e.style.top=q[i][1]*100+'%'})};
  const move=(i,x,y)=>{const n=q.map(p=>[...p]);n[i]=[Math.min(1,Math.max(0,x)),Math.min(1,Math.max(0,y))];if(convex(n)){q=n;pts()}};
  const zoom=i=>{const [x,y]=q[i],s=Math.max(src.width,src.height)*.13,c=lupe.getContext('2d');lupe.hidden=false;lupe.classList.toggle('re',x<.5);c.fillStyle='#000';c.fillRect(0,0,220,220);c.drawImage(src,x*src.width-s/2,y*src.height-s/2,s,s,0,0,220,220);c.strokeStyle='#ff3d6e';c.lineWidth=4;c.beginPath();c.moveTo(110,70);c.lineTo(110,150);c.moveTo(70,110);c.lineTo(150,110);c.stroke()};
  let zug=null;
  blatt.addEventListener('pointerdown',e=>{const b=e.target.closest('.ecke');if(!b)return;e.preventDefault();b.setPointerCapture(e.pointerId);const r=cn.getBoundingClientRect(),i=+b.dataset.i;zug={i,r,dx:q[i][0]-(e.clientX-r.left)/r.width,dy:q[i][1]-(e.clientY-r.top)/r.height};zoom(i)});
  blatt.addEventListener('pointermove',e=>{if(!zug)return;const {i,r,dx,dy}=zug;move(i,(e.clientX-r.left)/r.width+dx,(e.clientY-r.top)/r.height+dy);zoom(i)});
  for(const n of ['pointerup','pointercancel'])blatt.addEventListener(n,()=>{zug=null;lupe.hidden=true});
  blatt.addEventListener('keydown',e=>{const b=e.target.closest('.ecke'),v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(b&&v){e.preventDefault();const i=+b.dataset.i;move(i,q[i][0]+v[0]*.01,q[i][1]+v[1]*.01)}});
  box.addEventListener('click',e=>{const s=e.target.closest('[data-s]')?.dataset.s;if(!s)return;
    if(s==='hell'){hell=!hell;pic()}else if(s==='voll'){q=VOLL();pts()}
    else{const k=cv(src.height,src.width),x=c2(k);x.translate(k.width,0);x.rotate(Math.PI/2);x.drawImage(src,0,0);src=k;const r=q.map(([a,b])=>[1-b,a]);q=voll(q)?VOLL():[r[3],r[0],r[1],r[2]];pic();pts()}});
  pic();pts();dlg.scrollTop=0}

/* ---------- Ansehen und löschen ---------- */
const view=$('view');let teil=null; /* liefert die Datei, die gerade angezeigt wird */
/* Löschen: erst ausblenden, nach der Rückgängig-Zeit Bild und Eintrag endgültig entfernen */
async function bin(id){const x=get(id);if(x&&await patch(id,{weg:Date.now()})){toast(`${x.name||'Scan'} gelöscht`,()=>patch(id,{weg:0}));setTimeout(()=>leeren(id),9000)}}
async function leeren(id){const x=raw.get(id);if(!x?.weg)return;try{for(const i of [x.klein,x.bild])if(bildDa(i))await bilder.delete(i);await kill(id)}catch(e){}}
/* Nummern aller Bilder und Dateien, die zu einem Eintrag gehören */
const dateien=d=>(d.kind==='scan'?[d.bild,d.klein]:Array.isArray(d.anh)?d.anh.flatMap(a=>a?[a.id,a.klein]:[]):[]).filter(bildDa);
const benutzt=()=>new Set([...raw.values()].flatMap(dateien));
/* Dateien löschen, die zu keinem Eintrag mehr gehören */
async function frei(ids){try{const gut=benutzt();for(const i of ids)if(bildDa(i)&&!gut.has(i))await bilder.delete(i)}catch(e){}}
/* Beim Start: gelöschte Scans zu Ende löschen und Dateien entfernen, zu denen seit einem Tag kein Eintrag gehört */
async function aufraeumen(){if(Date.now()-(inf.laeuft||0)<36e5)return;for(const x of of('scan'))if(x.weg&&Date.now()-x.weg>6e4)await leeren(x.id);
  try{await frei((await bilder.ids()).filter(i=>Date.now()-parseInt(i,36)>864e5))}catch(e){}}
function show(id){const x=get(id);if(!x)return;teil=async()=>{const p=await bilder.blob(x.bild);if(!p)throw 0;return new File([p],`${SART[x.art]?.[0]||'Scan'}-${x.y}-${String(x.m).padStart(2,'0')}.jpg`,{type:p.type})};
  view.innerHTML=`<div class="vkopf"><h2 id="v-title">${esc(SART[x.art]?.[0]||'Scan')}<small>${esc(scanMon(x))}</small></h2><button type="button" data-w="zu" aria-label="Schließen">${svg('M5 5l14 14M19 5L5 19')}</button></div><div class="vbild"><button type="button" data-w="zoom" aria-label="Vergrößern"><img ${bild(x.bild)} alt="${esc(scanName(x))}"></button></div>${x.note?`<p class="vnote">${esc(x.note)}</p>`:''}<div class="act"><button type="button" data-w="save">${HANDY?'Teilen':'Herunterladen'}</button><button type="button" data-w="edit">Ändern</button><button type="button" class="del" data-w="del">Löschen</button></div>`;
  view.dataset.id=id;view.querySelector('img').addEventListener('error',e=>{const p=document.createElement('p');p.className='none';p.textContent='Das Bild lässt sich gerade nicht laden.';e.target.closest('.vbild').replaceChildren(p)});view.showModal()}
view.addEventListener('click',async e=>{if(e.target===view)return view.close();const b=e.target.closest('[data-w]'),w=b?.dataset.w,id=view.dataset.id,x=get(id);if(!w)return;if(w==='pzoom')return pdfOffen?.zoom?.();
  if(w==='zoom'){const box=b.parentElement,r=b.getBoundingClientRect(),px=e.detail?(e.clientX-r.left)/r.width:.5,py=e.detail?(e.clientY-r.top)/r.height:.2,g=box.classList.toggle('gross');b.setAttribute('aria-label',g?'Verkleinern':'Vergrößern');if(g){box.scrollLeft=px*box.scrollWidth-box.clientWidth/2;box.scrollTop=py*box.scrollHeight-box.clientHeight/2}return}
  if(w==='save'){if(!teil)return;b.disabled=true;let f;try{f=await teil()}catch(er){b.disabled=false;view.close();return toast('Die Datei lässt sich nicht öffnen.')}
    if(await abgeben(f)==='tippen'){view.close();toast('Die Datei ist bereit.',()=>abgeben(f),'Teilen',6e4)}b.disabled=false;return}
  view.close();if(w==='edit'&&x)open(x.kind,x);if(w==='del')bin(id)});
view.addEventListener('close',()=>{teil=null;pdfZu();view.replaceChildren()});
Object.assign(DO,{show,art(k){S.art=k;draw()},scan(k){camArt=k;$('cam').click()}});
