
/* ---------- Notizen für die Arbeit: Text, Bilder, Dokumente, Links ---------- */
/* Eintrag: {kind:'anote',name,text,pin,upd,anh:[…]}. Ein Anhang ist
   {a:'b',id,klein,n,s} Bild, {a:'d',id,n,s} Dokument oder {a:'l',u,n} Link. Die Dateien selbst liegen im Speicher „bilder“. */
const MAXMB=25,MAXANH=40;
Object.assign(ICON,{anotizen:ICON.notizen,datei:'M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h4',verweis:'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.600 1.600M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.600-1.600'});
const anh=(x,a)=>(Array.isArray(x.anh)?x.anh:[]).map((y,i)=>({...y,i})).filter(y=>y.a===a);
const groesse=s=>!(s>0)?'':s<1e6?`${Math.max(1,Math.round(s/1e3))} KB`:`${n0.format(Math.round(s/1e5)/10)} MB`;
const endung=n=>(/\.([a-z0-9]{1,8})$/i.exec(n||'')?.[1]||'').toLowerCase();
const sorte=n=>{const e=endung(n);return {pdf:'PDF',doc:'Word',docx:'Word',xls:'Excel',xlsx:'Excel',ppt:'PowerPoint',pptx:'PowerPoint',txt:'Text',mp4:'Video',mov:'Video',zip:'ZIP'}[e]||(e?e.toUpperCase():'Datei')};
const host=u=>{try{return new URL(url(u)).hostname.replace(/^www\./,'')}catch(e){return ''}};
const linkName=l=>String(l.n||'').trim()||host(l.u)||'Link';
/* Ohne Titel steht die erste Zeile vom Text oder der erste Anhang da */
const titel=x=>x.name||String(x.text||'').trim().split('\n')[0].slice(0,70)||(Array.isArray(x.anh)?x.anh:[]).map(a=>a.a==='l'?linkName(a):a.a==='d'?a.n:'').find(Boolean)||'Bilder';
const zaehl=x=>[['b','Bild','Bilder'],['d','Dokument','Dokumente'],['l','Link','Links']].map(([a,e,m])=>{const n=anh(x,a).length;return n&&pl(n,e,m)}).filter(Boolean).join(', ');
/* Internetadressen im Text antippbar machen */
const mitLinks=t=>String(t).split(/((?:https?:\/\/|www\.)[^\s<>"]+)/i).map((s,i)=>{if(!(i%2))return esc(s);const r=/[.,;:!?)\]]+$/.exec(s)?.[0]||'',u=s.slice(0,s.length-r.length);return url(u)?`<a href="${esc(url(u))}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>${esc(r)}`:esc(s)}).join('');

function anoteCards(){const q=(S.aq||'').trim().toLowerCase(),a=of('anote').filter(x=>!q||[x.name,x.text,...(x.anh||[]).flatMap(y=>[y.n,y.u])].join(' ').toLowerCase().includes(q)).sort((x,y)=>!!y.pin-!!x.pin||(y.upd||0)-(x.upd||0));
  return `<div class="notes">${a.map(x=>{const t=titel(x),b=anh(x,'b'),txt=x.name?x.text:String(x.text||'').trim().split('\n').slice(1).join('\n').trim(),z=zaehl(x);return `<button data-do="anote" data-id="${esc(x.id)}"><b>${esc(t)}</b>${txt?`<span>${esc(txt)}</span>`:''}${b.length?`<i class="mini">${b.slice(0,4).map(y=>`<i><img ${bild(y.klein||y.id)} alt=""></i>`).join('')}</i>`:''}<small>${[x.pin?'Angepinnt':'',z,x.upd?long(new Date(x.upd)):''].filter(Boolean).join(', ')}</small></button>`}).join('')}</div>${a.length?'':`<p class="none">${q?'Keine Notiz passt zu deiner Suche.':'Noch keine Notiz.'}</p>`}`}
V.anotizen=()=>{const x=S.anote&&get(S.anote);
  if(x?.kind==='anote'){const b=anh(x,'b'),d=anh(x,'d'),l=anh(x,'l'),id=esc(x.id);
    return {head:hero(esc(titel(x)),x.upd?`Zuletzt geändert: ${rel(new Date(x.upd)).toLowerCase()==='heute'?'heute':long(new Date(x.upd))}.`:'',`<div class="btns"><button class="go" data-do="edit" data-id="${id}" data-v="anote">Ändern</button><button class="go alt" data-do="anote" data-id="">Alle Notizen</button></div>`),
    body:(x.text?sec('Text',`<p class="lang">${mitLinks(x.text)}</p><div class="btns">${cp(x.id,'text','Text kopieren')}</div>`):'')
    +(b.length?sec(b.length===1?'Bild':'Bilder',`<div class="akte quad">${b.map((y,n)=>`<button data-do="datei" data-id="${id}" data-v="${y.i}" aria-label="Bild ${n+1} groß ansehen"><span><img ${bild(y.klein||y.id)} alt=""></span></button>`).join('')}</div>`):'')
    +(d.length?sec(d.length===1?'Dokument':'Dokumente',`<ul class="list menu">${d.map(y=>`<li><button class="row" data-do="datei" data-id="${id}" data-v="${y.i}">${svg(ICON.datei)}<span><b>${esc(y.n||'Dokument')}</b><small>${[sorte(y.n),groesse(y.s)].filter(Boolean).join(', ')}</small></span>${CHEV}</button></li>`).join('')}</ul>`):'')
    +(l.length?sec(l.length===1?'Link':'Links',`<ul class="list menu">${l.map(y=>`<li><a class="row" href="${esc(url(y.u))}" target="_blank" rel="noopener noreferrer">${svg(ICON.verweis)}<span><b>${esc(linkName(y))}</b><small>${esc(host(y.u))}</small></span>${CHEV}</a></li>`).join('')}</ul>`):'')+(b.length+d.length>1?packBox(`anote:${x.id}`,b.length+d.length):'')}}
  const n=of('anote').length;
  return {head:hero(n?`${pl(n,'Notiz','Notizen')} für die Arbeit`:'Was willst du dir für die Arbeit merken?','Schreib etwas auf und häng Bilder, Dokumente oder Links an. Keine Passwörter und keine Daten von Kunden.',go('anote','Neue Notiz')),
  tool:n>3||S.aq?`<div class="box"><input id="q-anote" type="search" aria-label="Notizen durchsuchen" placeholder="Suchen" autocomplete="off"></div>`:'',body:anoteCards()}};

/* ---------- Anhänge in der Eingabemaske ---------- */
/* E_.anh = Liste in der offenen Maske, E_.ids = alle Dateien, die darin vorkamen (für das Aufräumen danach) */
const anhFeld=(o={})=>`<div data-f="anh" class="anh" role="group" aria-label="Anhänge"><span class="lbl">${o.ohneLink?'Bilder und Dokumente':'Bilder, Dokumente und Links'}</span><ul id="f-anh"></ul><div class="chips"><input type="file" id="f-abild" accept="image/*" multiple class="vh"><label class="chip" for="f-abild">Bild</label><input type="file" id="f-adoc" multiple class="vh"><label class="chip" for="f-adoc">Dokument</label>${o.ohneLink?'':'<button type="button" class="chip" data-a="link">Link</button>'}</div></div>`;
function anhSetzen(v){E_.anh=copy(Array.isArray(v)?v:[]);E_.ids??=new Set(dateien({anh:E_.x.anh}));dateien({anh:E_.anh}).forEach(i=>E_.ids.add(i));anhMalen()}
function anhMalen(){const u=$('f-anh');if(!u)return;const X=svg('M5 5l14 14M19 5L5 19'),weg=(i,t)=>`<button type="button" data-a="weg" data-i="${i}" aria-label="${esc(t)} entfernen">${X}</button>`;
  u.innerHTML=E_.anh.map((y,i)=>y.a==='l'?`<li class="lk"><span><input data-i="${i}" data-n="u" type="url" inputmode="url" autocapitalize="off" autocomplete="off" maxlength="2000" aria-label="Link" placeholder="www.beispiel.de" value="${esc(y.u||'')}"><input data-i="${i}" data-n="n" autocomplete="off" maxlength="120" aria-label="Name für den Link" placeholder="Name, wenn du willst" value="${esc(y.n||'')}"></span>${weg(i,'Link')}</li>`
    :`<li>${y.a==='b'?`<i><img ${bild(y.klein||y.id)} alt=""></i>`:`<i>${svg(ICON.datei)}</i>`}<span><b>${y.a==='b'?'Bild':esc(y.n||'Dokument')}</b><small>${[y.a==='b'?'':sorte(y.n),groesse(y.s)].filter(Boolean).join(', ')}</small></span>${weg(i,y.a==='b'?'Bild':y.n||'Dokument')}</li>`).join('')+(E_.lade?`<li class="lade"><span>${pl(E_.lade,'Datei wird','Dateien werden')} vorbereitet …</span></li>`:'')}
form.addEventListener('input',e=>{const n=e.target.dataset?.n;if(n&&E_?.anh)E_.anh[+e.target.dataset.i][n]=e.target.value});
form.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!E_?.anh)return;
  if(b.dataset.a==='weg'){E_.anh.splice(+b.dataset.i,1);anhMalen()}
  else if(E_.anh.length>=MAXANH)fail(`Mehr als ${MAXANH} Anhänge gehen in eine Notiz nicht hinein.`);
  else{E_.anh.push({a:'l',u:'',n:''});anhMalen();form.querySelector('#f-anh li:last-child input')?.focus()}});
form.addEventListener('change',e=>{if(!['f-abild','f-adoc'].includes(e.target.id))return;const l=[...e.target.files];e.target.value='';if(l.length&&E_?.anh)anhNeu(l)});
async function anhNeu(l){const E=E_,frei_=MAXANH-E.anh.length-(E.lade||0);let err='';
  if(l.length>frei_){err=`Mehr als ${MAXANH} Anhänge gehen in eine Notiz nicht hinein.`;l=l.slice(0,Math.max(0,frei_))}
  E.lade=(E.lade||0)+l.length;anhMalen();
  for(const f of l){let y=null;const n=String(f.name||'').slice(0,160),istBild=/^image\//.test(f.type)||/^(jpe?g|png|heic|heif|webp|gif)$/.test(endung(n));
    try{
      if(istBild){let c=null;try{c=await loadPic(f)}catch(_){} /* nicht lesbar: als Datei anhängen */
        if(c){const g=await jpg(c,.85),id=await bilder.upload(g);E.ids.add(id);let klein='';try{klein=await bilder.upload(await jpg(shrink(shrink(c,900),420),.8));E.ids.add(klein)}catch(_){}y={a:'b',id,klein,n,s:g.size}}}
      if(!y){if(f.size>MAXMB*1e6)err=`„${n}“ ist mit ${groesse(f.size)} zu groß. Möglich sind ${MAXMB} MB.`;
        else{const id=await bilder.upload(new Blob([f],{type:/^[\w.+-]+\/[\w.+-]+$/.test(f.type)?f.type:'application/octet-stream'}));E.ids.add(id);y={a:'d',id,n:n||'Dokument',s:f.size}}}
    }catch(e){err=e?.code==='quota_exceeded'?'Auf dem Gerät ist kein Platz mehr für diese Datei.':`„${n||'Die Datei'}“ lässt sich nicht lesen.`}
    E.lade--;if(E_!==E){setTimeout(()=>frei([...E.ids]),9000);return}
    if(y)E.anh.push(y);anhMalen()}
  if(err&&E_===E)fail(err)}
/* Vor dem Speichern: noch am Laden, leere oder falsche Links */
function anhPruefen(v){if(E_.lade)return 'Eine Datei wird noch vorbereitet. Warte kurz und tippe dann noch einmal auf Speichern.';
  v.anh=v.anh.map(y=>y.a==='l'?{...y,u:y.u.trim(),n:y.n.trim()}:y).filter(y=>y.a!=='l'||y.u||y.n);
  const l=v.anh.find(y=>y.a==='l'&&!url(y.u));return !l?'':l.u?`Der Link „${l.u.slice(0,60)}“ stimmt nicht. Richtig sieht er zum Beispiel so aus: www.beispiel.de`:`Bei „${l.n}“ fehlt der Link.`}
F.anote=['Notiz',[['name','Titel','text',{max:120}],['text','Text','area',{tall:1}],['anh','Anhänge','anh'],['pin','Oben anpinnen','check']],{fix:v=>{const f=anhPruefen(v);if(f)return f;
  if(!v.name&&!v.text&&!v.anh.length)return 'Schreib etwas auf oder häng etwas an, bevor du speicherst.';v.upd=Date.now()}}];

/* ---------- Anhänge ansehen ---------- */
Object.assign(DO,{anote(id){S.anote=id;draw();scrollTo(0,0)},
  async datei(id,i){const x=get(id),y=x?.anh?.[+i];if(!y||!bildDa(y.id))return;
    const holen=async()=>{const p=await bilder.blob(y.id);if(!p)throw 0;return new File([p],dateiName(x,y),{type:p.type})};
    if(y.a==='b'||endung(y.n)==='pdf'||x.kind==='steuer')return zeigen(x,y,holen);
    let f;try{f=await holen()}catch(e){return toast('Die Datei lässt sich nicht öffnen.')}
    if(await abgeben(f)==='tippen')toast('Die Datei ist bereit.',()=>abgeben(f),'Öffnen',6e4)}});
function zeigen(x,y,holen){const b=y.a==='b',pdf=!b&&endung(y.n)==='pdf',st=x.kind==='steuer',t=st?stName(x):b?titel(x):y.n;teil=holen;view.dataset.id=x.id;
  view.innerHTML=`<div class="vkopf"><h2 id="v-title">${esc(t)}<small>${b?'Bild':sorte(y.n)}${y.s?`, ${groesse(y.s)}`:''}</small></h2><button type="button" data-w="zu" aria-label="Schließen">${svg('M5 5l14 14M19 5L5 19')}</button></div><div class="vbild ${b?'':'pdf'}">${b?`<button type="button" data-w="zoom" aria-label="Vergrößern"><img ${bild(y.id)} alt="${esc(t)}"></button>`:`<p class="none">${pdf?'Die PDF wird geöffnet.':`Diese Datei zeigt die App nicht selbst an. Tippe auf ${HANDY?'Teilen':'Herunterladen'} und öffne sie in einer passenden App.`}</p>`}</div><div class="act">${pdf?'<button type="button" data-w="pzoom" hidden>Größer</button>':''}<button type="button" data-w="save">${HANDY?'Teilen':'Herunterladen'}</button>${st?'<button type="button" data-w="edit">Ändern</button>':''}</div>`;
  const box=view.querySelector('.vbild'),nein=s=>{const p=document.createElement('p');p.className='none';p.textContent=s;box.replaceChildren(p)};
  if(b)view.querySelector('img').addEventListener('error',()=>nein('Das Bild lässt sich gerade nicht laden.'));
  view.showModal();if(pdf)pdfAuf(holen,box).catch(e=>{if(box.isConnected)nein(e?.name==='PasswordException'?'Diese PDF ist mit einem Passwort geschützt. Tippe auf Teilen und öffne sie in einer anderen App.':'Diese PDF lässt sich hier nicht anzeigen. Tippe auf Teilen und öffne sie in einer anderen App.')})}

/* PDF anzeigen: PDF.js liegt im Ordner pdf/ und wird erst geladen, wenn du eine PDF öffnest.
   Gezeichnet werden nur die Seiten in der Nähe, damit auch lange Dokumente in den Speicher passen. */
let pdfOffen=null;
function pdfZu(){const p=pdfOffen;pdfOffen=null;p?.auge?.disconnect();p?.task?.destroy().catch(()=>{})}
async function pdfAuf(holen,box){pdfZu();const P=pdfOffen={weit:false},data=new Uint8Array(await (await holen()).arrayBuffer());
  const lib=await import(new URL('pdf/pdf.js',document.baseURI).href);if(pdfOffen!==P)return;
  lib.GlobalWorkerOptions.workerSrc=new URL('pdf/pdf.worker.js',document.baseURI).href;
  P.task=lib.getDocument({data,isEvalSupported:false,enableXfa:false});const doc=await P.task.promise;if(pdfOffen!==P)return;
  const erste=(await doc.getPage(1)).getViewport({scale:1}),innen=document.createElement('div');innen.className='seiten';
  const S_=[...Array(doc.numPages).keys()].map(i=>{const e=document.createElement('div');e.dataset.p=i+1;e.setAttribute('role','img');e.setAttribute('aria-label',`Seite ${i+1} von ${doc.numPages}`);e.style.aspectRatio=`${erste.width}/${erste.height}`;innen.append(e);return e});
  if(pdfOffen!==P)return;box.replaceChildren(innen);
  const malen=async e=>{const n=e.nr=(e.nr||0)+1;try{const s=await doc.getPage(+e.dataset.p),v1=s.getViewport({scale:1});e.style.aspectRatio=`${v1.width}/${v1.height}`;
      const w=e.clientWidth*Math.min(2,devicePixelRatio||1),k=Math.min(w/v1.width,Math.sqrt(9e6/(v1.width*v1.height))),v=s.getViewport({scale:k}),c=cv(v.width,v.height);
      await s.render({canvasContext:c.getContext('2d'),viewport:v}).promise;if(e.nr===n&&pdfOffen===P&&e.da)e.replaceChildren(c);else c.width=c.height=0}catch(_){}};
  const leer=e=>{e.nr=(e.nr||0)+1;for(const c of e.querySelectorAll('canvas'))c.width=c.height=0;e.replaceChildren()};
  P.auge=new IntersectionObserver(l=>l.forEach(({target:e,isIntersecting:a})=>{if(a&&!e.da){e.da=true;malen(e)}else if(!a&&e.da){e.da=false;leer(e)}}),{root:box,rootMargin:'500px 200%'});
  S_.forEach(e=>P.auge.observe(e));
  const b=view.querySelector('[data-w=pzoom]');b.hidden=false;
  P.zoom=()=>{const y=box.scrollTop/box.scrollHeight;P.weit=!P.weit;innen.classList.toggle('weit',P.weit);b.textContent=P.weit?'Kleiner':'Größer';box.scrollTop=y*box.scrollHeight;box.scrollLeft=0;S_.forEach(e=>e.da&&malen(e))}}
