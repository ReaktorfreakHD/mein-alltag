
/* ---------- Steuern: Unterlagen nach Jahren ---------- */
/* Eintrag: {kind:'steuer',y,cat,name,note,upd,anh:[…]}, Anhänge wie bei den Notizen */
const STK=[['lohn','Lohn und Gehalt'],['arbeit','Arbeit und Fortbildung'],['vers','Versicherungen'],['wohnen','Wohnung und Handwerker'],['gesund','Gesundheit'],['spende','Spenden und Beiträge'],['bank','Bank und Zinsen'],['amt','Post vom Finanzamt'],['sonst','Sonstiges']];
const STV=[['Lohnsteuerbescheinigung','lohn'],['Fahrten zur Arbeit','arbeit'],['Arbeitsmittel','arbeit'],['Versicherungsbeiträge','vers'],['Nebenkostenabrechnung','wohnen'],['Handwerkerrechnung','wohnen'],['Spendenquittung','spende'],['Steuerbescheinigung der Bank','bank']];
Object.assign(ICON,{steuern:'M3 5.500h6.500l2 2.500H21v11.500H3z',teilen:'M12 15V3.500M8 7l4-3.800L16 7M7.500 10.500H5v10h14v-10h-2.500',ordner:'M3 5.500h6.500l2 2.500H21v11.500H3zM12 11v5.500M9.500 14.200l2.500 2.500 2.500-2.500'});
const stKat=x=>STK.some(k=>k[0]===x.cat)?x.cat:'sonst',ohneEnd=n=>String(n||'').replace(/\.[a-z0-9]{1,8}$/i,'');
const stName=x=>x.name||ohneEnd((x.anh||[]).find(y=>y.a==='d')?.n)||STK.find(k=>k[0]===stKat(x))[1];
const stVon=y=>of('steuer').filter(x=>+x.y===+y).sort((a,b)=>STK.findIndex(k=>k[0]===stKat(a))-STK.findIndex(k=>k[0]===stKat(b))||stName(a).localeCompare(stName(b),'de'));
const stJahre=(von=3)=>{const n=new Date().getFullYear();return [...new Set([...[...Array(von+2).keys()].map(i=>n+1-i),...of('steuer').map(x=>+x.y),+S.steuer].filter(Boolean))].sort((a,b)=>b-a)};
const mitDatei=x=>(x.anh||[]).map((y,i)=>({...y,i})).filter(y=>bildDa(y.id));
V.steuern=()=>{const y=+S.steuer;
  if(!y)return {head:hero('Steuern','Wähle ein Jahr. Dort sammelst du alles, was du für die Steuer brauchst.'),
    body:sec('Jahre',`<div class="areas jahre">${stJahre().map(j=>{const n=stVon(j).length;return `<button data-do="steuer" data-id="${j}">${svg(ICON.steuern)}<span><b>${j}</b><small>${n?pl(n,'Unterlage','Unterlagen'):'Noch leer'}</small></span></button>`}).join('')}</div>${add('stjahr','Anderes Jahr')}`)};
  const a=stVon(y),D=a.flatMap(mitDatei),frei_=STV.filter(v=>!a.some(x=>same(stName(x),v[0]))),pre=o=>esc(JSON.stringify({y,...o}));
  const zeile=x=>{const f=mitDatei(x);if(!f.length)return [row(x,['Noch keine Datei',esc(x.note||'')].filter(Boolean).join(', '))];
    return f.map((d,n)=>`<button class="row" data-do="datei" data-id="${esc(x.id)}" data-v="${d.i}">${d.a==='b'?`<i><img ${bild(d.klein||d.id)} alt=""></i>`:`<i>${svg(ICON.datei)}</i>`}<span><b>${esc(stName(x))}</b><small>${[f.length>1?`${n+1} von ${f.length}`:'',d.a==='b'?'Bild':sorte(d.n),groesse(d.s),esc(x.note||'')].filter(Boolean).join(', ')}</small></span>${CHEV}</button>`)};
  return {head:hero(`Steuern ${y}`,a.length?`${pl(a.length,'Unterlage','Unterlagen')}${D.length?`, zusammen ${groesse(sum(D,d=>+d.s||0))||'1 KB'}`:''}.`:'Noch keine Unterlagen. Scanne einen Beleg oder füg eine Datei hinzu.',`<div class="btns"><button class="go" data-do="scan" data-id="steuer">Beleg scannen</button><button class="go alt" data-do="new" data-id="steuer" data-v="${pre()}">Datei hinzufügen</button></div>`),
  body:packBox(`steuer:${y}`,D.length)
  +`<div class="cols">${STK.map(([k,t])=>{const l=a.filter(x=>stKat(x)===k);return l.length?sec(t,`<ul class="list akt">${l.flatMap(zeile).map(z=>`<li>${z}</li>`).join('')}</ul>`):''}).join('')}</div>`
  +(frei_.length?sec('Das brauchst du oft',`<div class="chips">${frei_.map(v=>chip('steuer',v[0],{y,name:v[0],cat:v[1]})).join('')}</div>`,'','Tippe an, was du hast, und häng die Datei an.'):'')}};
const stFelder=[['name','Was ist es?','text',{max:120,ph:'Lohnsteuerbescheinigung',dl:()=>STV.map(v=>v[0])}],['cat','Gehört zu','sel',{o:STK,def:'sonst'}]];
F.steuer=['Unterlage',[...stFelder,['anh','Dateien','anh',{ohneLink:1}],['y','Steuerjahr','sel',{o:()=>stJahre(10).map(j=>[j,j]),num:1,def:()=>+S.steuer||new Date().getFullYear(),more:1}],NOTE],{title:'',fix:v=>{const f=anhPruefen(v);if(f)return f;if(!v.name&&!v.anh.length)return 'Schreib auf, was es ist, oder häng eine Datei an.';v.upd=Date.now()}}];
F.beleg=['Beleg',[...stFelder,NOTE],{nodel:1,title:'Beleg scannen'}];
F.stjahr=['Jahr',[['y','Steuerjahr','int',{ph:String(new Date().getFullYear()-4),req:'Trag ein Jahr ein.'}]],{nodel:1,title:'Anderes Jahr öffnen',fix:v=>v.y<1990||v.y>2100?['Ein Jahr hat vier Ziffern, zum Beispiel 2022.','y']:'',save:(x,v)=>DO.steuer(v.y)}];

/* ---------- Mehrere Dateien auf einmal teilen oder als Ordner speichern ---------- */
const packBox=(key,n)=>!n?'':sec('Teilen und speichern',`<div class="areas zwei">${HANDY?`<button data-do="pack" data-id="${esc(key)}">${svg(ICON.teilen)}<span><b>${n>1?'Alle teilen':'Teilen'}</b><small>WhatsApp, Mail und mehr</small></span></button>`:''}<button data-do="pack" data-id="${esc(key)}" data-v="zip">${svg(ICON.ordner)}<span><b>Als Ordner speichern</b><small>${n>1?`Alle ${n} Dateien`:'Eine Datei'} als ZIP</small></span></button></div>`,'',HANDY?'Beim Ordner wählst du „In Dateien sichern“. Tippe dort einmal auf die ZIP-Datei, dann liegt der Ordner daneben.':'Der Ordner kommt als ZIP-Datei. Ein Doppelklick entpackt ihn.');
const sauber=s=>String(s||'').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').replace(/^[. ]+|[. ]+$/g,'').slice(0,100)||'Datei';
/* Name einer Datei beim Teilen: so, wie der Eintrag in der App heißt */
function dateiName(x,d){const e=d.a==='b'?'jpg':endung(d.n),mit=n=>sauber(n)+(e?'.'+e:'');
  if(x.kind==='steuer'){const f=mitDatei(x);return mit(f.length<2||!x.name?(x.name||(d.a==='d'?ohneEnd(d.n):stName(x))):d.a==='d'?`${x.name} - ${ohneEnd(d.n)}`:`${x.name} ${f.findIndex(y=>y.id===d.id)+1}`)}
  return mit(ohneEnd(d.n)||(d.a==='b'?'Bild':'Dokument'))}
function paket(key){const [art,id]=[key.slice(0,key.indexOf(':')),key.slice(key.indexOf(':')+1)],L=[];
  if(art==='steuer')for(const x of stVon(id))for(const d of mitDatei(x))L.push({o:STK.find(k=>k[0]===stKat(x))[1],n:dateiName(x,d),id:d.id,z:x.upd});
  if(art==='anote'){const x=get(id);if(x)for(const d of mitDatei(x))L.push({o:'',n:dateiName(x,d),id:d.id,z:x.upd})}
  if(art==='scan')for(const x of scans())if(!id||x.art===id)L.push({o:String(x.y),n:sauber(`${x.y}-${String(x.m).padStart(2,'0')} ${SART[x.art]?.[0]||'Scan'}`)+'.jpg',id:x.bild,z:x.at});
  return {name:art==='steuer'?`Steuern ${id}`:art==='anote'?sauber(titel(get(id)||{})):SART[id]?.[1]||'Scans',L}}
/* gleiche Namen durchzählen: „Rechnung.pdf“, „Rechnung (2).pdf“ */
function eindeutig(l,pfad){const da=new Set();return l.map(x=>{const m=/^(.*?)(\.[a-z0-9]{1,8})?$/i.exec(x.n);let n=x.n,i=2;while(da.has(pfad(x,n).toLowerCase()))n=`${m[1]} (${i++})${m[2]||''}`;da.add(pfad(x,n).toLowerCase());return {...x,n}})}
const CRCT=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xEDB88320^(i>>>1):i>>>1;return i>>>0});
const crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^-1)>>>0};
/* ZIP ohne Komprimierung: Bilder und PDFs sind schon komprimiert */
async function zipDatei(name,l){const T=[],D=[];let o=0,dl=0;
  const kopf=(len,w)=>{const v=new DataView(new ArrayBuffer(len));let p=0;for(const [b,x] of w){b===4?v.setUint32(p,x>>>0,true):v.setUint16(p,x,true);p+=b}return v.buffer};
  for(const {p,blob,z} of l){const b=new Uint8Array(await blob.arrayBuffer()),n=new TextEncoder().encode(p),d=new Date(z||Date.now()),y=Math.max(1980,d.getFullYear()),c=crc(b),g=[[2,0x800],[2,0],[2,d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1],[2,(y-1980)<<9|(d.getMonth()+1)<<5|d.getDate()],[4,c],[4,b.length],[4,b.length],[2,n.length],[2,0]];
    T.push(kopf(30,[[4,0x04034b50],[2,20],...g]),n,blob);D.push(kopf(46,[[4,0x02014b50],[2,20],[2,20],...g,[2,0],[2,0],[2,0],[4,0],[4,o]]),n);o+=30+n.length+b.length;dl+=46+n.length}
  return new File([...T,...D,kopf(22,[[4,0x06054b50],[2,0],[2,0],[2,l.length],[2,l.length],[4,dl],[4,o],[2,0]])],`${name}.zip`,{type:'application/zip'})}
let packt=false;
async function packen(key,zip){if(packt)return;packt=true;
  try{const P=paket(key),pfad=(x,n)=>[P.name,x.o,n].filter(Boolean).join('/'),da=[];let ohne=0;toast('Die Dateien werden vorbereitet.',null,'',6e5);
    for(const x of P.L){const blob=await bilder.blob(x.id).catch(()=>null);if(blob)da.push({...x,blob});else ohne++}
    if(!da.length)return toast('Die Dateien lassen sich gerade nicht öffnen.');
    const rest=ohne?` ${pl(ohne,'Datei fehlt','Dateien fehlen')}.`:'',alle=pl(da.length,'Datei','Dateien');
    const ordner=async()=>ausgeben(await zipDatei(P.name,eindeutig(da,pfad).map(x=>({p:pfad(x,x.n),blob:x.blob,z:x.z}))),`„${P.name}“ ist bereit.${rest}`,()=>toast(`Ordner „${P.name}“ mit ${pl(da.length,'Datei','Dateien')} erstellt.${rest}`));
    /* geht das Teilen einzeln nicht, dann als ZIP */
    const f=zip?null:eindeutig(da,(x,n)=>n).map(x=>new File([x.blob],x.n,{type:x.blob.type,lastModified:x.z||Date.now()}));
    if(!f||!HANDY||!navigator.canShare({files:f}))return await ordner();
    await ausgeben(f,`${alle} ${da.length>1?'sind':'ist'} bereit.${rest}`,()=>toast(`${alle} geteilt.${rest}`),'Teilen',ordner)}
  catch(e){toast('Das hat nicht geklappt. Versuch es gleich noch einmal.')}finally{packt=false}}
Object.assign(DO,{steuer(y){S.steuer=+y||'';draw();scrollTo(0,0)},pack:(k,v)=>packen(k,v==='zip')});
