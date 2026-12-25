const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s);
const show=t=>all('section').forEach(s=>s.classList.toggle('on',s.id===t));
all('[data-t]').forEach(b=>b.onclick=()=>show(b.dataset.t));
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const read=f=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});
// kecilkan foto besar agar hemat RAM
async function shrink(url,max){const i=await load(url),k=Math.min(1,max/Math.max(i.width,i.height));if(k===1)return url;
  const c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}
async function save(url,ext){const name=`pixora-${Date.now()}.${ext}`,P=window.Capacitor;
  try{if(P&&P.isNativePlatform()){const {uri}=await P.Plugins.Filesystem.writeFile({path:name,data:url.split(',')[1],directory:'CACHE'});
    await P.Plugins.Share.share({files:[uri]})}else{const a=document.createElement('a');a.href=url;a.download=name;a.click()}}
  catch(e){alert('Belum tersimpan: '+e.message)}}

/* Photo Editor */
const base={b:100,c:100,s:100,e:0,t:0,h:0,sh:0,ti:0,sp:0,bl:0,v:0,rot:0,fx:1,fy:1,sq:false,auto:false};
let img,st={...base},hist=[{...base}],hi=0;
const names={b:['Brightness',0,200],c:['Contrast',0,200],s:['Saturation',0,200],e:['Exposure',-100,100],t:['Temperature',-100,100],bl:['Blur',0,20],v:['Vignette',0,100],h:['Highlights',-100,100],sh:['Shadows',-100,100],ti:['Tint',-100,100],sp:['Sharpness',0,100]};
for(const [k,[n,a,z]] of Object.entries(names)){$('sl').insertAdjacentHTML('beforeend',`<label>${n}<input type="range" id="s_${k}" min="${a}" max="${z}"></label>`);
  $('s_'+k).oninput=e=>{st[k]=+e.target.value;later()};$('s_'+k).onchange=push}
function push(){hist=hist.slice(0,++hi);hist.push({...st})}
let frame;const later=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw())};
function draw(full,o=st){const st=o,img=o.img;for(const k in names)$('s_'+k).value=st[k];if(!img)return;
  const c=$('pc'),x=c.getContext('2d'),m=Math.min(img.width,img.height),w=st.sq?m:img.width,h=st.sq?m:img.height,turn=st.rot%180;let mask;
  const z=full?1:Math.min(1,1280/Math.max(w,h));c.width=(turn?h:w)*z;c.height=(turn?w:h)*z;const W=c.width,H=c.height;
  x.save();x.scale(z,z);x.translate(W/z/2,H/z/2);x.translate(-W/2,-H/2);x.translate(W/2,H/2);x.rotate(st.rot*Math.PI/180);x.scale(st.fx,st.fy);
  x.filter=`brightness(${st.b*2**(st.e/100)}%) contrast(${st.c}%) saturate(${st.s}%) blur(${st.bl*W/1000}px)`;
  x.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,-w/2,-h/2,w,h);x.restore();if(st.cut){mask=copy(c,0,0,W,H,W,H)}
  if(st.auto){const d=x.getImageData(0,0,W,H),p=d.data,hs=new Array(256).fill(0);
    for(let i=0;i<p.length;i+=4)hs[(p[i]+p[i+1]+p[i+2])/3|0]++;
    const edge=(i,step)=>{for(let n=0;(n+=hs[i])<W*H*.005;)i+=step;return i},lo=edge(0,1),f=255/Math.max(1,edge(255,-1)-lo);
    for(let i=0;i<p.length;i+=4)for(let j=0;j<3;j++)p[i+j]=(p[i+j]-lo)*f;x.putImageData(d,0,0)}
  if(st.h||st.sh||st.ti||st.sp){const d=x.getImageData(0,0,W,H),p=d.data,src=st.sp&&p.slice(),a=st.sp/100,row=W*4;
    for(let i=0;i<p.length;i+=4){if(src&&i>=row&&i<p.length-row&&i%row&&i%row<row-4)for(let j=i;j<i+3;j++)p[j]=src[j]*(1+4*a)-a*(src[j-4]+src[j+4]+src[j-row]+src[j+row]);
      const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,add=st.h*.8*l*l+st.sh*.8*(1-l)*(1-l);
      p[i]+=add+st.ti*.2;p[i+1]+=add-st.ti*.2;p[i+2]+=add+st.ti*.2}x.putImageData(d,0,0)}
  if(st.t){x.globalCompositeOperation='soft-light';x.fillStyle=st.t>0?'#ff8a00':'#006aff';x.globalAlpha=Math.abs(st.t)/100;x.fillRect(0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  if(st.v){const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)/2);g.addColorStop(0,'#0000');g.addColorStop(1,`rgba(0,0,0,${st.v/100})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
  if(mask){x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0);x.globalCompositeOperation='source-over'}}
async function edit(url){img=await load(await shrink(url,2560));base.img=img;st={...base};hist=[{...base}];hi=0;draw();show('edit')}
$('open').onchange=async e=>{const f=e.target.files[0];if(f)edit(await read(f))};
all('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(!img)return alert('Pilih foto dulu');
  if(a==='undo'||a==='redo'){hi=Math.max(0,Math.min(hist.length-1,hi+(a==='undo'?-1:1)));st={...hist[hi]}}
  else{if(a==='rot')st.rot=(st.rot+90)%360;else if(a==='fx'||a==='fy')st[a]*=-1;else if(a==='reset')st={...base};else st[a]=!st[a];push()}draw()});
$('ps').onclick=()=>{if(!img)return alert('Pilih foto dulu');draw(true);let c=$('pc');if($('pf').value==='jpeg'){c=copy(c,0,0,c.width,c.height,c.width,c.height);const x=c.getContext('2d');x.globalCompositeOperation='destination-over';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}const u=c.toDataURL('image/'+$('pf').value,.95);draw();save(u,$('pf').value)};
$('cmp').onpointerdown=()=>img&&draw(false,{...base});$('cmp').onpointerup=$('cmp').onpointerleave=$('cmp').onpointercancel=()=>draw();
draw();

/* AI Generator: tambah penyedia baru cukup di PROVIDERS */
const fail=r=>{if(!r.ok)throw Error(r.status===401?'API key ditolak':r.status===402||r.status===429?'Kuota/batas habis':'Server error '+r.status);return r};
const PROVIDERS={
  pollinations:{model:'black-forest-labs/flux.1-schnell',async make(c,text,w,h){
    const r=fail(await fetch(`https://gen.pollinations.ai/image/${encodeURIComponent(text)}?model=${encodeURIComponent(c.model)}&width=${w}&height=${h}&seed=${Math.random()*1e9|0}`,{headers:{Authorization:'Bearer '+c.key}}));
    return read(await r.blob())}},
  custom:{model:'',async make(c,text,w,h){
    if(!c.url||!c.model)throw Error('Isi Base URL dan model');
    const r=fail(await fetch(c.url.replace(/\/$/,'')+'/images/generations',{method:'POST',headers:{Authorization:'Bearer '+c.key,'Content-Type':'application/json'},body:JSON.stringify({model:c.model,prompt:text,n:1,size:`${w}x${h}`})}));
    const d=(await r.json()).data[0];if(d.b64_json)return 'data:image/png;base64,'+d.b64_json;
    return read(await fail(await fetch(d.url)).blob())}}};
let cfg={};try{cfg=JSON.parse(localStorage.ai)}catch{}
function fillCfg(){const id=$('pv').value,c=cfg[id]||{};$('key').value=c.key||'';$('mdl').value=c.model||PROVIDERS[id].model;$('url').value=c.url||'';$('url').hidden=id!=='custom'}
$('pv').value=cfg.last||'pollinations';fillCfg();$('pv').onchange=fillCfg;
for(const i of ['key','mdl','url'])$(i).onchange=()=>{cfg.last=$('pv').value;cfg[cfg.last]={key:$('key').value.trim(),model:$('mdl').value.trim(),url:$('url').value.trim()};try{localStorage.ai=JSON.stringify(cfg)}catch{}};
$('gen').onclick=async()=>{const id=$('pv').value,c={key:$('key').value.trim(),model:$('mdl').value.trim(),url:$('url').value.trim()},p=$('pr').value.trim();
  if(!c.key||!p){$('msg').textContent=!c.key?'Isi API key di Pengaturan AI.':'Tulis prompt dulu.';return}
  const [a,b]=$('ra').value.split(':').map(Number),q=+$('ql').value,k=q/Math.max(a,b),r=v=>Math.round(v*k/8)*8;
  const text=`${p}, ${$('st').value} style`+($('neg').value?`. Avoid: ${$('neg').value}`:'');
  $('gen').disabled=true;$('out').innerHTML='';
  try{for(let i=0;i<+$('n').value;i++){$('msg').textContent=`Membuat gambar ${i+1}…`;
    const url=await PROVIDERS[id].make(c,text,r(a),r(b)),d=document.createElement('div');d.innerHTML=`<img src="${url}"><button>Edit</button><button>Ke Design</button><button>Simpan</button>`;
    const [e,g,s]=d.querySelectorAll('button');e.onclick=()=>edit(url);g.onclick=()=>{addImg(url);show('design')};s.onclick=()=>save(url,url.includes('image/png')?'png':'jpg');$('out').append(d)}
    $('msg').textContent='Selesai.'}catch(e){$('msg').textContent='Gagal: '+e.message}$('gen').disabled=false};

/* Design Studio */
let D={sz:'1080x1080',bg1:'#7c3aed',bg2:'#2563ff',els:[]},sel=-1,past=[],cache={};
try{D=JSON.parse(localStorage.design)}catch{}
const dc=$('dc'),dx=dc.getContext('2d');
const keep=()=>past.push(JSON.stringify(D));
const persist=()=>{try{localStorage.design=JSON.stringify(D)}catch{alert('Penyimpanan penuh, proyek tidak tersimpan otomatis')}};
function paint(mark=true){const [W,H]=D.sz.split('x').map(Number);dc.width=W;dc.height=H;
  const g=dx.createLinearGradient(0,0,W,H);g.addColorStop(0,D.bg1);g.addColorStop(1,D.bg2);dx.fillStyle=g;dx.fillRect(0,0,W,H);
  D.els.forEach((o,i)=>{dx.save();dx.translate(o.x,o.y);dx.rotate(o.r*Math.PI/180);dx.fillStyle=o.col;let w=o.s,h=o.s;
    if(o.type==='text'){dx.font=`bold ${o.s/3}px ${o.f||'system-ui'}`;if(o.fx==='shadow'){dx.shadowColor='#000a';dx.shadowBlur=o.s/30;dx.shadowOffsetY=o.s/40}if(o.fx==='outline'){dx.strokeStyle='#000';dx.lineWidth=o.s/30;dx.lineJoin='round';dx.strokeText(o.t,0,0)}dx.textAlign='center';dx.textBaseline='middle';dx.fillText(o.t,0,0);w=dx.measureText(o.t).width;h=o.s/3}
    else if(o.type==='rect')dx.fillRect(-w/2,-h/2,w,h);else if(o.type==='circle'){dx.beginPath();dx.arc(0,0,w/2,0,7);dx.fill()}
    else{const m=cache[o.src];if(m){h=w*m.height/m.width;dx.drawImage(m,-w/2,-h/2,w,h)}else load(o.src).then(m=>{cache[o.src]=m;paint()})}
    o.w=w;o.h=h;if(mark&&i===sel){dx.strokeStyle='#22d3ee';dx.lineWidth=6;dx.strokeRect(-w/2,-h/2,w,h)}dx.restore()})}
function add(type,extra){keep();const [W,H]=D.sz.split('x');D.els.push({type,x:W/2,y:H/2,s:400,r:0,col:$('ec').value,...extra});sel=D.els.length-1;sync();paint();persist()}
async function addImg(url){add('img',{src:await shrink(url,1280),s:700})}
$('di').onchange=async e=>{const f=e.target.files[0];if(f)addImg(await read(f))};
function sync(){const o=D.els[sel];if(o){$('es').value=o.s;$('er').value=o.r;$('ec').value=o.col;$('et').value=o.t||'';$('ef').value=o.f||'system-ui';$('ex').value=o.fx||''}$('sz').value=D.sz;$('bg1').value=D.bg1;$('bg2').value=D.bg2}
all('[data-d]').forEach(b=>b.onclick=()=>{const a=b.dataset.d,o=D.els[sel];
  if(a==='text')return add('text',{t:$('et').value||'Teks Anda'});if(a==='rect'||a==='circle')return add(a);
  if(a==='undo'){if(past.length)D=JSON.parse(past.pop());sel=-1}else if(!o)return;else if(a==='lock'){keep();o.lock=!o.lock}else if(o.lock&&a!=='dup')return;else{keep();
    if(a==='dup')D.els.push({...o,x:o.x+40,y:o.y+40});else{D.els.splice(sel,1);if(a==='up')D.els.push(o)}
    sel=a==='del'?-1:D.els.length-1}sync();paint();persist()});
for(const [id,k] of [['es','s'],['er','r'],['ec','col'],['et','t']]){$(id).onfocus=$(id).onpointerdown=()=>D.els[sel]&&keep();
  $(id).oninput=e=>{const o=D.els[sel];if(!o||o.lock)return;o[k]=k==='s'||k==='r'?+e.target.value:e.target.value;paint();persist()}}
for(const id of ['sz','bg1','bg2'])$(id).onchange=e=>{keep();D[id]=e.target.value;paint();persist()};
const pos=e=>{const r=dc.getBoundingClientRect();return[(e.clientX-r.left)*dc.width/r.width,(e.clientY-r.top)*dc.height/r.height]};
let drag;
dc.onpointerdown=e=>{const [x,y]=pos(e);sel=D.els.findLastIndex(o=>{const a=-o.r*Math.PI/180,dX=x-o.x,dY=y-o.y;
  return Math.abs(dX*Math.cos(a)-dY*Math.sin(a))<o.w/2&&Math.abs(dX*Math.sin(a)+dY*Math.cos(a))<o.h/2});
  const o=D.els[sel];if(o&&!o.lock){keep();drag=[x-o.x,y-o.y];dc.setPointerCapture(e.pointerId)}sync();paint()};
dc.onpointermove=e=>{if(!drag)return;const [x,y]=pos(e),o=D.els[sel];o.x=x-drag[0];o.y=y-drag[1];paint()};
dc.onpointerup=dc.onpointercancel=()=>{if(drag)persist();drag=null};
$('ds').onclick=()=>{paint(false);save(dc.toDataURL('image/png'),'png');paint()};
sync();paint();

/* Preset filter */
const PRE={hangat:{t:35,s:110},dingin:{t:-35,c:105},bw:{s:0,c:115},vivid:{s:145,c:110,sp:20}};
all('[data-p]').forEach(b=>b.onclick=()=>{if(!img)return alert('Pilih foto dulu');const {img,cut,rot,fx,fy,sq}=st;st={...base,img,cut,rot,fx,fy,sq,...PRE[b.dataset.p]};push();draw()});

/* Alat */
async function canvasOf(file,max){const i=await load(await read(file)),k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c}
const tool=(id,fn)=>$(id).onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;$('tm').textContent='Memproses…';
  try{await fn(files);$('tm').textContent='Selesai.'}catch(err){$('tm').textContent='Gagal: '+(err.message||'file tidak bisa dibaca')}};
tool('cin',async fs=>{for(const f of fs){const t=$('cf').value,c=await canvasOf(f,+$('cw').value);await save(c.toDataURL('image/'+t,$('cq').value/100),t)}});
tool('kin',async fs=>{if(fs.length<2||fs.length>9)throw Error('Pilih 2 sampai 9 foto');
  const n=Math.ceil(Math.sqrt(fs.length)),rows=Math.ceil(fs.length/n),S=Math.floor(2048/n),c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=S*n;c.height=S*rows;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<fs.length;i++){const p=await canvasOf(fs[i],1600),m=Math.min(p.width,p.height);x.drawImage(p,(p.width-m)/2,(p.height-m)/2,m,m,i%n*S+6,(i/n|0)*S+6,S-12,S-12)}
  await save(c.toDataURL('image/jpeg',.92),'jpg')});
tool('din',async fs=>{const obj=['<</Type/Catalog/Pages 2 0 R>>',''],kids=[];
  for(const f of fs){const c=await canvasOf(f,2048),jpg=atob(c.toDataURL('image/jpeg',.9).split(',')[1]),k=Math.min(595/c.width,842/c.height),w=c.width*k,h=c.height*k,n=obj.length+1,cmd=`q ${w} 0 0 ${h} ${(595-w)/2} ${(842-h)/2} cm /I Do Q`;
    kids.push(n+' 0 R');obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`,`<</Length ${cmd.length}>>stream\n${cmd}\nendstream`,
      `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n${jpg}\nendstream`)}
  obj[1]=`<</Type/Pages/Kids[${kids.join(' ')}]/Count ${kids.length}>>`;
  let out='%PDF-1.4\n';const at=obj.map((o,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return p}),x=out.length;
  out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n`+at.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  await save('data:application/pdf;base64,'+btoa(out),'pdf')});

/* Font, efek, stiker, template */
for(const [id,k] of [['ef','f'],['ex','fx']])$(id).onchange=e=>{const o=D.els[sel];if(!o||o.lock)return;keep();o[k]=e.target.value;paint();persist()};
$('sk').onchange=e=>{if(e.target.value)add('text',{t:e.target.value});e.target.value=''};
const T=(t,x,y,s,col='#ffffff',fx='shadow')=>({type:'text',t,x,y,s,r:0,col,fx});
const TPL={
  Promo:['1080x1080','#f97316','#db2777',[T('DISKON 50%',540,420,450),T('Hanya minggu ini',540,620,200),T('Nama Toko Anda',540,900,150)]],
  Undangan:['1080x1350','#064e3b','#0f766e',[T('Undangan',540,300,400,'#fde68a'),T('Nama Acara',540,620,270),T('Tanggal dan tempat',540,820,150)]],
  Thumbnail:['1280x720','#111827','#7c3aed',[T('JUDUL VIDEO',640,300,480,'#facc15','outline'),T('Subjudul menarik',640,500,220)]],
  Meme:['1080x1080','#334155','#334155',[T('TEKS ATAS',540,120,330,'#ffffff','outline'),T('TEKS BAWAH',540,960,330,'#ffffff','outline')]]};
$('tp').onchange=e=>{const t=TPL[e.target.value];e.target.value='';if(!t)return;keep();const [sz,bg1,bg2,els]=t;D={sz,bg1,bg2,els:structuredClone(els)};sel=-1;sync();paint();persist()};

/* Project Saya (IndexedDB) */
const db=new Promise((ok,no)=>{const q=indexedDB.open('pixora',1);q.onupgradeneeded=()=>q.result.createObjectStore('p',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const tx=async(mode,fn)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('p',mode),q=fn(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
async function list(){const rows=await tx('readonly',s=>s.getAll());$('pl').textContent=rows.length?'':'Belum ada proyek. Buat di tab Design, lalu ketuk Simpan proyek.';
  for(const r of rows.reverse()){const d=document.createElement('div');d.innerHTML='<img width="110"><span></span><button>Buka</button><button>Hapus</button>';
    d.querySelector('img').src=r.thumb;d.querySelector('span').textContent=new Date(r.id).toLocaleString('id-ID');const [o,x]=d.querySelectorAll('button');
    o.onclick=()=>{keep();D=structuredClone(r.data);sel=-1;sync();paint();persist();show('design')};
    x.onclick=async()=>{if(confirm('Hapus proyek ini?')){await tx('readwrite',s=>s.delete(r.id));list()}};$('pl').append(d)}}
$('sv').onclick=async()=>{try{D.id=D.id||Date.now();paint(false);const c=document.createElement('canvas');c.width=220;c.height=220*dc.height/dc.width;c.getContext('2d').drawImage(dc,0,0,c.width,c.height);paint();
  await tx('readwrite',s=>s.put({id:D.id,data:structuredClone(D),thumb:c.toDataURL('image/jpeg',.8)}));persist();await list();alert('Proyek tersimpan')}catch(e){alert('Gagal menyimpan: '+e.message)}};
list();

/* Pengaturan */
const theme=v=>{document.documentElement.dataset.theme=v;$('th').value=v};
theme(localStorage.theme||'');$('th').onchange=e=>{localStorage.theme=e.target.value;theme(e.target.value)};
$('wipe').onclick=async()=>{if(!confirm('Hapus semua proyek, desain, dan API key di HP ini?'))return;await tx('readwrite',s=>s.clear());localStorage.clear();location.reload()};

/* Palet warna */
tool('pin',async fs=>{const c=await canvasOf(fs[0],100),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data,count={};
  for(let i=0;i<p.length;i+=4){const k='#'+[p[i],p[i+1],p[i+2]].map(v=>((v>>4)*17).toString(16).padStart(2,'0')).join('');count[k]=(count[k]||0)+1}
  $('pal').textContent='';for(const [hex] of Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,6)){const b=document.createElement('button');b.textContent=hex;b.style.borderLeft='24px solid '+hex;
    b.onclick=()=>{keep();D.bg1=D.bg2=hex;sync();paint();persist();show('design')};$('pal').append(b)}});

/* Crop bebas, resize, brush, eraser */
function copy(src,sx,sy,sw,sh,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,w,h);return c}
function commit(c,cut){st={...base,img:c,cut};push();if(hist.length>10){hist.shift();hi--}draw()}
$('rz').onchange=e=>{const max=+e.target.value;e.target.value='';if(!img)return alert('Pilih foto dulu');const cut=st.cut;draw(true);const c=$('pc'),k=max/Math.max(c.width,c.height);
  if(k>=1){draw();return alert('Foto sudah lebih kecil dari ukuran itu')}commit(copy(c,0,0,c.width,c.height,Math.round(c.width*k),Math.round(c.height*k)),cut)};
const pc=$('pc');let act;
const point=e=>{const r=pc.getBoundingClientRect(),f=(v,m)=>Math.max(0,Math.min(m,v*m));return[f((e.clientX-r.left)/r.width,pc.width),f((e.clientY-r.top)/r.height,pc.height)]};
pc.onpointerdown=e=>{const mode=$('md').value;if(!img||!mode||act)return;const cut=st.cut||mode==='erase'||mode==='wand';draw(true);
  const p=point(e);if(mode==='wand')return wand(p);act={mode,cut,a:p,b:p,snap:copy(pc,0,0,pc.width,pc.height,pc.width,pc.height)};pc.setPointerCapture(e.pointerId);stroke(p)};
function stroke(p){const x=pc.getContext('2d');x.save();
  if(act.mode==='crop'){x.clearRect(0,0,pc.width,pc.height);x.drawImage(act.snap,0,0);x.strokeStyle='#22d3ee';x.lineWidth=pc.width/200;x.setLineDash([pc.width/50,pc.width/80]);x.strokeRect(act.a[0],act.a[1],p[0]-act.a[0],p[1]-act.a[1])}
  else{if(act.mode==='erase')x.globalCompositeOperation='destination-out';x.strokeStyle=$('bc').value;x.lineCap='round';x.lineWidth=$('bs').value*pc.width/1000;x.beginPath();x.moveTo(...act.b);x.lineTo(p[0]+.1,p[1]);x.stroke()}
  x.restore();act.b=p}
pc.onpointermove=e=>act&&stroke(point(e));
pc.onpointerup=()=>{if(!act)return;const {mode,cut,a,b,snap}=act;act=null;
  if(mode!=='crop')return commit(copy(pc,0,0,pc.width,pc.height,pc.width,pc.height),cut);
  const w=Math.round(Math.abs(b[0]-a[0])),h=Math.round(Math.abs(b[1]-a[1]));if(w<20||h<20)return draw();
  commit(copy(snap,Math.min(a[0],b[0]),Math.min(a[1],b[1]),w,h,w,h),cut);$('md').value=''};
pc.onpointercancel=()=>{act=null;draw()};

/* Hapus & ganti background */
function wand([px,py]){const W=pc.width,H=pc.height,x=pc.getContext('2d'),d=x.getImageData(0,0,W,H),p=d.data;
  const s=(Math.min(H-1,py|0)*W+Math.min(W-1,px|0))*4,ref=[p[s],p[s+1],p[s+2]],tol=+$('bs').value,seen=new Uint8Array(W*H),stack=[s/4];
  while(stack.length){const n=stack.pop();if(seen[n])continue;seen[n]=1;const i=n*4;
    if(!p[i+3]||Math.max(Math.abs(p[i]-ref[0]),Math.abs(p[i+1]-ref[1]),Math.abs(p[i+2]-ref[2]))>tol)continue;p[i+3]=0;
    if(n%W)stack.push(n-1);if(n%W<W-1)stack.push(n+1);if(n>=W)stack.push(n-W);if(n<W*(H-1))stack.push(n+W)}
  x.putImageData(d,0,0);commit(copy(pc,0,0,W,H,W,H),true)}
let segmenter;
async function getSeg(){if(segmenter)return segmenter;const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const {FilesetResolver,ImageSegmenter}=await import(base+'/vision_bundle.mjs');
  return segmenter=await ImageSegmenter.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false})}
$('rmbg').onclick=async()=>{if(!img)return alert('Pilih foto dulu');const b=$('rmbg'),label=b.textContent;b.disabled=true;b.textContent='Memproses…';
  try{const seg=await getSeg();draw(true);const c=copy(pc,0,0,pc.width,pc.height,pc.width,pc.height),res=seg.segment(c),m=res.confidenceMasks[0],v=m.getAsFloat32Array();
    const mc=document.createElement('canvas');mc.width=m.width;mc.height=m.height;const d=new ImageData(m.width,m.height);for(let i=0;i<v.length;i++)d.data[i*4+3]=v[i]*255;mc.getContext('2d').putImageData(d,0,0);res.close();
    const x=c.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(mc,0,0,c.width,c.height);commit(c,true)}
  catch(e){draw();alert('Gagal (pemakaian pertama butuh internet): '+e.message)}b.disabled=false;b.textContent=label};
function behind(paintBg){if(!img)return alert('Pilih foto dulu');if(!st.cut)return alert('Hapus background dulu');draw(true);
  const c=copy(pc,0,0,pc.width,pc.height,pc.width,pc.height),x=c.getContext('2d');x.globalCompositeOperation='destination-over';paintBg(x,c.width,c.height);commit(c,false)}
$('nbg').onclick=()=>behind((x,w,h)=>{x.fillStyle=$('nbc').value;x.fillRect(0,0,w,h)});
$('nbf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const bg=await load(await shrink(await read(f),2560));
  behind((x,w,h)=>{const k=Math.max(w/bg.width,h/bg.height);x.drawImage(bg,(w-bg.width*k)/2,(h-bg.height*k)/2,bg.width*k,bg.height*k)})};
