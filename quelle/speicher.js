
/* ---------- Speicher auf dem Gerät ---------- */
/* Alles liegt in der Datenbank des Browsers (IndexedDB) auf diesem Gerät:
   daten = Einträge, bilder = Scans, info = letzte Sicherung und Ähnliches. Es gibt keinen Server. */
const zufall=()=>Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(9))].map(b=>(b%36).toString(36)).join('');
let idb=null;
const dbAuf=()=>idb??=new Promise((ok,no)=>{const r=indexedDB.open('mein-alltag',1);
  r.onupgradeneeded=()=>{for(const s of ['daten','bilder','info'])r.result.createObjectStore(s)};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();idb=null};d.onclose=()=>{idb=null};ok(d)};
  r.onerror=()=>{idb=null;no(r.error)}});
/* Ein Vorgang; bricht die Verbindung ab (das iPhone legt Apps schlafen), wird sie einmal neu geöffnet */
async function vorgang(s,art,f){for(let n=0;;n++)try{const d=await dbAuf();return await new Promise((ok,no)=>{const t=d.transaction(s,art),st=t.objectStore(s);let r,fehlt=false;
      t.oncomplete=()=>fehlt?no({code:'invalid_argument'}):ok(r?.result);t.onabort=t.onerror=()=>no(t.error||r?.error);r=f(st,()=>{fehlt=true})})}
  catch(e){if(e?.code==='invalid_argument')throw e;if(e?.name==='QuotaExceededError')throw{code:'quota_exceeded'};if(n)throw{code:'unavailable'};idb=null}}
const funk='BroadcastChannel' in self?new BroadcastChannel('mein-alltag'):null;
const melden=()=>{funk?.postMessage(1);if(Date.now()-(inf.geaendert||0)>36e5)merk('geaendert',Date.now())};
const lager={doc:id=>({
  set:async d=>{await vorgang('daten','readwrite',s=>s.put(d,id));melden()},
  update:async p=>{await vorgang('daten','readwrite',(s,fehlt)=>{const r=s.get(id);r.onsuccess=()=>{r.result?s.put(deep(r.result,p),id):fehlt()};return r});melden()},
  delete:async()=>{await vorgang('daten','readwrite',s=>s.delete(id));melden()}})};
async function alles(s){const [k,v]=await Promise.all([vorgang(s,'readonly',t=>t.getAllKeys()),vorgang(s,'readonly',t=>t.getAll())]);return k.map((x,i)=>[x,v[i]])}

/* Notizen der App über sich selbst: start, geaendert, sicherung, ruhe, bereit */
let inf={};
const merk=(k,v)=>{inf[k]=v;return vorgang('info','readwrite',s=>s.put(v,k)).catch(()=>{})};

/* Bilder: als Rohdaten abgelegt, zum Anzeigen einmal geladen */
const urls=new Map();
const bilder={
  async put(id,b){const x={b:await b.arrayBuffer(),t:b.type};await vorgang('bilder','readwrite',s=>s.put(x,id));return id},
  upload(b){return this.put(zufall(),b)},
  async blob(id){const x=await vorgang('bilder','readonly',s=>s.get(id));return x?new Blob([x.b],{type:x.t}):null},
  async delete(id){await vorgang('bilder','readwrite',s=>s.delete(id));const u=urls.get(id);if(typeof u==='string')URL.revokeObjectURL(u);urls.delete(id)},
  ids:()=>vorgang('bilder','readonly',s=>s.getAllKeys())};
const bildDa=i=>/^[\w-]{4,80}$/.test(i||'');
/* Attribut für <img>: schon geladen, oder nachladen und dann einsetzen */
function bild(id){if(!bildDa(id))return '';const u=urls.get(id);if(typeof u==='string')return `src="${u}"`;
  if(!u){const p=bilder.blob(id).then(b=>b&&URL.createObjectURL(b)).catch(()=>null).then(x=>{if(urls.get(id)!==p)return x&&URL.revokeObjectURL(x);x?urls.set(id,x):urls.delete(id);
    document.querySelectorAll(`img[data-bild="${id}"]`).forEach(e=>{if(x)e.src=x;else e.dispatchEvent(new Event('error'))})});urls.set(id,p)}
  return `data-bild="${id}"`}

/* ---------- Dateien teilen und sichern ---------- */
const HANDY=matchMedia('(pointer:coarse)').matches&&!!navigator.canShare;
/* 'ok', 'weg' = abgebrochen, 'tippen' = das iPhone will dafür einen frischen Fingertipp */
async function abgeben(f){
  if(HANDY&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return 'ok'}catch(e){if(e?.name==='AbortError')return 'weg';if(e?.name==='NotAllowedError')return 'tippen'}
  const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return 'ok'}
async function ausgeben(f,fertig,ok){const r=await abgeben(f);if(r==='ok')return ok?.();if(r==='tippen')toast(fertig,()=>ausgeben(f,fertig,ok),HANDY?'Speichern':'Herunterladen',6e4)}
const alsText=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const alsBild=s=>{const m=/^data:(image\/(?:jpeg|png|webp));base64,/.exec(String(s||'').slice(0,40));if(!m)return null;try{const t=atob(s.slice(m[0].length)),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new Blob([u],{type:m[1]})}catch(e){return null}};
/* Sicherung: alle Einträge und alle Bilder in einer Datei */
async function sicherung(){const e=[...raw].filter(([,d])=>!(d.kind==='scan'&&d.weg)).map(([id,daten])=>({id,daten})),t=[JSON.stringify({app:'Mein Alltag',fassung:2,stand:new Date().toISOString(),eintraege:e}).slice(0,-1)+',"bilder":{'];let n=0;
  for(const {daten:d} of e)if(d.kind==='scan')for(const i of new Set([d.bild,d.klein]))if(bildDa(i)){const b=await bilder.blob(i);if(b)t.push(`${n++?',':''}"${i}":${JSON.stringify(await alsText(b))}`)}
  return {n:e.length,f:new File([...t,'}}'],`mein-alltag-sicherung-${iso(day0())}.json`,{type:'application/json'})}}
async function restore(file){let f;try{f=JSON.parse(await file.text());if(!Array.isArray(f.eintraege))throw 0}catch(e){return toast('Das ist keine Sicherung dieser App.')}
  const leer=!inhalt(),pics=f.bilder&&typeof f.bilder==='object'?f.bilder:{},da=new Set(await bilder.ids().catch(()=>[]));
  const a=f.eintraege.filter(x=>x&&typeof x.id==='string'&&/^[\w.~:@+-]{1,200}$/.test(x.id)&&x.daten&&typeof x.daten==='object'&&typeof x.daten.kind==='string'&&!(x.daten.kind==='scan'&&x.daten.weg));
  /* Einstellungen: nur ergänzen, was hier noch nicht gewählt ist */
  const c=a.find(x=>x.id==='cfg');if(c&&raw.has('cfg')){const p=Object.fromEntries(Object.entries(c.daten).filter(([k])=>!(k in raw.get('cfg'))));if(Object.keys(p).length)await patch('cfg',p)}
  const neu=a.filter(x=>!raw.has(x.id)),ist=[];let ohne=0;
  if(neu.length)toast('Die Sicherung wird eingespielt.');
  const eins=async x=>{const d=x.daten;if(d.kind==='scan'){
      const b=bildDa(d.bild)&&(da.has(d.bild)||alsBild(pics[d.bild]));if(!b){ohne++;return}
      try{for(const i of new Set([d.bild,d.klein]))if(bildDa(i)&&!da.has(i)){const y=alsBild(pics[i]);if(y){await bilder.put(i,y);da.add(i)}}}catch(e){ohne++;return}}
    if(await put(x.id,d))ist.push(x.id)};
  for(let i=0;i<neu.length;i+=5)await Promise.all(neu.slice(i,i+5).map(eins));
  if(leer&&ist.length)merk('sicherung',Date.now());
  const alt=a.length-neu.length;toast(`${pl(ist.length,'Eintrag','Einträge')} eingespielt${alt?`, ${alt} waren schon da`:''}.${ohne?` ${pl(ohne,'Scan fehlt','Scans fehlen')}, weil das Bild nicht in der Datei ist.`:''}`,ist.length?()=>ist.forEach(kill):null)}
const inhalt=()=>docs?docs.filter(x=>x.kind!=='cfg'&&x.kind!=='log').length:0;
/* Erinnerung: nach einer Woche ohne Sicherung, danach alle 30 Tage, aber nur wenn sich etwas geändert hat */
const sicherAlt=()=>Math.floor((Date.now()-(inf.sicherung||inf.start||Date.now()))/864e5);
const sicherBox=()=>{if(!inhalt())return sec('Willkommen',`<p class="sub">Alles, was du einträgst, bleibt auf diesem Gerät. Hast du schon eine Sicherung? Dann spiel sie hier ein.</p><div class="btns">${einspielen}</div>`);
  if(inf.ruhe>Date.now()||sicherAlt()<(inf.sicherung?30:7)||(inf.geaendert||0)<=(inf.sicherung||0))return '';
  return sec('Sicherung',`<p class="sub">${inf.sicherung?`Deine letzte Sicherung ist ${sicherAlt()} Tage alt.`:'Du hast noch keine Sicherung.'} Deine Daten liegen nur auf diesem Gerät.</p><div class="btns"><button class="go gross" data-do="backup">Jetzt sichern</button><button class="chip" data-do="spaeter">Nächste Woche</button></div>`)};
const einspielen='<input id="restore" type="file" accept=".json,application/json" class="vh"><label class="chip" for="restore">Sicherung einspielen</label>';
