// ---- Gün gün program: her çalışma gününü sınav tarihine kadar tek tek kurar.
// Bugünün adımları ilk açılışta sabitlenir (S.plan); gelecek günler o ana kadarki sonuçlara göre her seferinde yeniden hesaplanır.
const SENT=lines('d-s').filter(l=>l.length>=4).map(([e,t,n,k],i)=>({i,e,t,n,k}));
const CFN=[...new Set(WORDS.filter(w=>w.deck==='c').map(w=>w.fn))];
const SETN={voc:12,grm:10,clz:10,sc:8,tr:6,rd:8,dlg:8,rst:6,pc:5,irr:5};
const PHASE=[['Temel','Kelime, gramer ve bağlaç açıkları kapanır.'],['Hız','Aynı sorular bu kez süre hedefiyle çözülür.'],['Deneme','Tam denemeler ve inceleme öne geçer.'],['Son hafta','Yeni konu yok; kartlar ve yanlış defteri.']];
const wdOf=d=>(fromKey(d).getDay()+6)%7;
const minOf=d=>+(S.prof.wd||DEF.wd)[wdOf(d)]||0;
const startDay=()=>S.prof.st||today();
const dayNo=d=>dayDiff(startDay(),d)+1;
const dayTotal=()=>Math.max(1,dayDiff(startDay(),S.prof.date));
function phaseOf(d){const l=dayDiff(d,S.prof.date);if(l<=7)return 3;const r=(dayNo(d)-1)/dayTotal();return r<.38?0:r<.7?1:2}

// ---- Zayıflık ölçüleri
const tagStat=(()=>{let k='',v={};return()=>{const nk=Object.keys(S.ans).length+':'+(S.days[today()]?dayTot(today()).q:0);if(nk===k)return v;k=nk;v={};for(const id in S.ans){const q=getQ(id);if(!q||!q.tag)continue;const o=v[q.tag]=v[q.tag]||{n:0,c:0};o.n+=S.ans[id].n;o.c+=S.ans[id].c}return v}})();
const tagWeak=g=>{const s=tagStat()[g]||{n:0,c:0};return 1-(s.c+3*.75)/(s.n+3)};

// ---- Deneme günleri: haftanın en uzun günü; dört tam deneme sona doğru aralıklı yerleşir
function mockMap(from){const wd=S.prof.wd||DEF.wd,mx=Math.max(...wd),day=[5,6,4,3,2,1,0].find(i=>+wd[i]===mx),L=[];
  for(let d=from;dayDiff(d,S.prof.date)>=5;d=addDays(d,1))if(wdOf(d)===day)L.push(d);
  const full=['m1','m2','m3','m4'].filter(k=>!mockDone(k)),out={},gap=L.length>=full.length*2?2:1;L.reverse();
  L.forEach((d,i)=>{if(i%gap===0&&full.length)out[d]=full.pop();else out[d]=i===1&&!L[14]&&L.length>8?'mix':'?'});
  L.reverse().filter(d=>out[d]==='?').forEach((d,i)=>out[d]=i%2?'fast':'half');return out}

function newCtx(){const c={s:0,g:{},r:{},b:{},ty:{},w:newWords().length,after:false};
  GR.forEach(g=>c.g[g.id]=S.gra[g.id]?.n||0);CFN.forEach(f=>c.b[f]=S.bag[f]?.n||0);
  Object.values(S.read).forEach(r=>c.r[r.pid]=(c.r[r.pid]||0)+1);
  Object.values(S.plan).forEach(p=>p.steps.forEach(x=>{if(x.ty)c.ty[x.ty]=(c.ty[x.ty]||0)+1}));
  c.sq=SENT.filter(s=>!S.cum[s.i]).concat(SENT.filter(s=>S.cum[s.i]&&S.cum[s.i].ok<2).sort((a,b)=>S.cum[a.i].t-S.cum[b.i].t)).map(s=>s.i);
  c.ps=Object.values(BANK.P).filter(p=>p.type==='rd');return c}
const readable=p=>openSet(p.set);
function buildDay(d,c,M,mk,real){
  const left=dayDiff(d,S.prof.date),ph=phaseOf(d),st=[];let sum=0;
  const add=(k,m,o={})=>{st.push({id:k+(st.filter(x=>x.k===k).length||''),k,m,...o});sum+=m};
  const fits=m=>sum+m<=M+8;
  if(left===0){add('snv',180);return st}
  if(!M)return st;
  const nw=left<=10?0:Math.min(c.w,S.prof.nw,Math.max(5,Math.round(M/3)));c.w-=nw;
  const due=real?dueWords().length:Math.round(S.prof.nw*1.6);add('kel',Math.max(3,Math.min(Math.round(M*.4),Math.round(nw*.35+due*.12))),{n:nw});
  if(left===1)return add('yan',10),st;
  if(real?wrongDue().length:0)add('yan',Math.max(3,Math.min(15,Math.round(wrongDue().length*1.1))));
  const first=dayNo(d)===1&&!Object.keys(S.ans).length;
  const unrev=Object.values(S.exams).filter(e=>!e.rv&&e.n>=20).sort((a,b)=>b.ts-a.ts)[0];
  if(real?unrev:c.after)add('inc',20,real?{ex:unrev.id}:{});c.after=false;
  if(mk){if(mk==='mix'&&real&&!(mockDone('m1')&&mockDone('m2')))mk='half';add('den',MOCKS.find(x=>x.k===mk).min,{mk});c.after=true;return st}
  if(first)add('tes',26);
  const sent=()=>{if(c.sq.length&&fits(5)){const i=c.sq.shift();add('cum',5,{s:i})}};
  const gra=()=>{const g=GR.slice().sort((a,b)=>(c.g[a.id]-tagWeak(a.id)*1.6)-(c.g[b.id]-tagWeak(b.id)*1.6))[0];if(!fits(14))return;c.g[g.id]++;add('gra',14,{g:g.id})};
  const bag=()=>{if(!fits(6))return;const f=CFN.slice().sort((a,b)=>c.b[a]-c.b[b])[0];c.b[f]++;add('bag',6,{f})};
  const oku=()=>{if(!fits(13))return;const p=c.ps.filter(readable).sort((a,b)=>(c.r[a.id]||0)-(c.r[b.id]||0))[0];if(!p)return;c.r[p.id]=(c.r[p.id]||0)+1;add('oku',13,{p:p.id})};
  const set=(spd)=>{const used=st.map(x=>x.ty),ty=TK.filter(k=>k!=='rd'&&!used.includes(k)).sort((a,b)=>TYPES[b].N*(1-accOf(b))/(1+(c.ty[b]||0))-TYPES[a].N*(1-accOf(a))/(1+(c.ty[a]||0)))[0];if(!ty)return false;
    let n=SETN[ty];const per=TYPES[ty].sec*(spd?1.1:1.35)/60;while(n>3&&!fits(Math.round(n*per)))n--;if(ty==='clz'&&n<5||!fits(Math.round(n*per)))return false;if(ty==='clz')n=n>=10?10:5;
    c.ty[ty]=(c.ty[ty]||0)+1;add(spd?'hiz':'set',Math.round(n*per),{ty,n});return true};
  const wd=S.prof.wd||DEF.wd,lastWd=wd.reduce((a,m,i)=>+m?i:a,0);if(wdOf(d)===lastWd&&dayNo(d)>3)add('ozt',4);
  sent();
  const slot=[['gra','set'],['oku','bag'],['set','gra'],['oku','set'],['bag','gra']][(dayNo(d)-1+70)%5];
  const F={gra,bag,oku,set:()=>set(ph>=1&&ph<3)};
  if(ph===3){bag();oku()}else slot.forEach(k=>F[k]());
  for(let i=0;i<4&&sum<M-4;i++){const b=st.length;if(i%2&&!st.some(x=>x.k==='oku'))oku();else if(ph<3||i<1)set(ph>=1);if(st.length===b)break}
  return st}
// Bugünden sınava kadar bütün günler
function program(){const mk=mockMap(today()),c=newCtx(),out=[];
  for(let d=today();d<=S.prof.date&&out.length<400;d=addDays(d,1)){const t=d===today();
    if(t){const p=planToday();out.push({d,m:p.m,steps:p.steps,ph:phaseOf(d)});p.steps.forEach(x=>{if(x.k==='cum')c.sq=c.sq.filter(i=>i!==x.s);if(x.k==='kel')c.w-=x.n;if(x.k==='gra')c.g[x.g]++;if(x.k==='bag')c.b[x.f]++;if(x.k==='oku')c.r[x.p]=(c.r[x.p]||0)+1;if(x.k==='den')c.after=true});continue}
    const m=minOf(d);out.push({d,m,steps:buildDay(d,c,m,mk[d],false),ph:phaseOf(d)})}
  return out}
function planToday(){const d=today();if(!S.prof.st){S.prof.st=d;save('prof')}
  const p=S.plan[d];if(p&&p.x===S.prof.date)return p;return makeToday(p?p.m:minOf(d)||30)}
function makeToday(m){const d=today(),old=S.plan[d],keep=(old?.steps||[]).filter(x=>isDone(d,x.id)),mk=mockMap(d)[d];
  const c=newCtx();if(old)old.steps.forEach(x=>{if(x.ty&&!isDone(d,x.id))c.ty[x.ty]--});keep.forEach(x=>{if(x.k==='cum')c.sq=c.sq.filter(i=>i!==x.s)});
  const full=keep.some(x=>x.k==='den')?null:mk,used=keep.reduce((a,x)=>a+x.m,0);
  let L=buildDay(d,c,Math.max(0,m-(m>used?0:m)),m>=60?full:null,true).filter(x=>!keep.some(y=>y.k===x.k&&!['set','hiz'].includes(x.k)));
  let s=used;L=L.filter(x=>{if(x.k==='den')return true;if(s+x.m>m+8&&s>0)return false;s+=x.m;return true});
  const ids=new Set(keep.map(x=>x.id));L.forEach(x=>{let b=x.id,i=1;while(ids.has(x.id))x.id=b+'_'+i++;ids.add(x.id)});
  S.plan[d]={t:Date.now(),m,x:S.prof.date,steps:keep.concat(L)};save('plan');return S.plan[d]}

// ---- Adımların adı, açıklaması ve başlatılması
function stepInfo(x,live){const T=x.ty&&TYPES[x.ty];switch(x.k){
  case'kel':{const du=live?dueWords().length:null,nw=live?Math.min(x.n,newLeft()):x.n;return['Kelime kartları',live?`${du} tekrar, ${nw} yeni`:x.n?`tekrar ve ${x.n} yeni kelime`:'yalnız tekrar']}
  case'yan':return['Yanlış defteri',live?`${wrongDue().length} soru yeniden soruluyor`:'günü gelen yanlışlar'];
  case'tes':return['Seviye tespiti','her bölümden iki-üç soru; program buna göre ağırlık verir'];
  case'cum':return['Günün cümlesi',`${x.s+1}. cümle: ana yüklemi bul, çevir, karşılaştır`];
  case'gra':return['Gramer: '+TAGN[x.g].split(' (')[0],'kısa ders, ardından 6 soru'];
  case'bag':return['Bağlaç: '+x.f.toLocaleLowerCase('tr'),'10 soruluk test'];
  case'oku':return['Okuma: '+(getP(x.p)?.title||'parça'),'süreli okuma, sonra 4 soru'];
  case'set':return[T.n,`${x.n} soru, her birinin ardından açıklama`];
  case'hiz':return[T.n+', süreli',`${x.n} soru, ${Math.round(x.n*T.sec/60)} dakika; cevaplar sonda`];
  case'den':{const m=MOCKS.find(m=>m.k===x.mk);return[m.n,m.d.split('.')[0]]}
  case'inc':return['Deneme incelemesi','son denemenin yanlışları tek tek'];
  case'ozt':return['Hafta özeti','bu hafta ne değişti, gelecek hafta neye ağırlık'];
  case'snv':return['Sınav günü','kimlik, giriş belgesi, su. Çalışma yok.']}return[x.k,'']}
function runStep(x){const key=x.id;UI.sk=key;saveUI();switch(x.k){
  case'kel':return startCards(null,key,x.n);
  case'yan':{const q=wrongDue().slice(0,20);if(!q.length){setDone(today(),key,1);toast('Bugün günü gelen yanlış yok');return render()}return start({title:'Yanlış defteri',qids:q,key})}
  case'tes':return start({title:'Seviye tespiti',qids:blueprint({voc:3,grm:4,clz:3,sc:3,tr:2,dlg:2,rst:2,pc:2,irr:2}),key});
  case'cum':CU={i:x.s,key};return to('cumle');
  case'gra':UI.dg=x.g;UI.dk=key;saveUI();return to('ders');
  case'bag':return startTest(['c'],10,{fn:x.f,key});
  case'oku':UI.rp=x.p;UI.rt=0;UI.rk=key;return to('okuma');
  case'set':return start({title:TYPES[x.ty].n,qids:pick({types:[x.ty],count:x.n}),key});
  case'hiz':{const q=pick({types:[x.ty],count:x.n});return start({title:TYPES[x.ty].n+', süreli',mode:'exam',qids:q,left:q.length*TYPES[x.ty].sec,key})}
  case'den':return A.mock(x.mk,null,key);
  case'inc':{const e=S.exams[x.ex];if(!e){setDone(today(),key,1);return render()}const w=e.qids.filter(id=>getQ(id)&&e.ans[id]!==getQ(id).ans);UI.res=e;saveUI();if(!w.length){e.rv=1;save('exams');setDone(today(),key,1);return render()}return review({...e,qids:w},0,key)}
  case'ozt':UI.ok=key;return to('hafta');
  case'snv':setDone(today(),key,1);return render()}}
const to=h=>{location.hash==='#'+h?render():location.hash=h};
const pending=()=>{const p=S.plan[today()];return p?p.steps.filter(x=>!isDone(today(),x.id)):[]};
// Bir adım bitince her sonuç ekranında çıkan "sıradaki adım" şeridi
const nextStep=key=>{const p=S.plan[today()];if(!key||!p||!p.steps.some(x=>x.id===key))return'';const n=pending()[0];
  return n?`<div class="panel row between nxt"><div><span class="mut sm">Günün sıradaki adımı</span><br><b>${esc(stepInfo(n,1)[0])}</b> <span class="mut sm">yaklaşık ${n.m} dk</span></div><button class="btn pri" data-a="step" data-v="${n.id}">Devam</button></div>`
   :`<div class="panel row between nxt"><b>${dayNo(today())}. gün tamam.</b><a class="btn pri" href="#panel">Günü gör</a></div>`};
const dayState=d=>{const p=S.plan[d],n=p?p.steps.filter(x=>isDone(d,x.id)).length:0,t=dayTot(d);if(p&&p.steps.length&&n===p.steps.length)return'full';if(n||t.q+t.w)return'part';return d<today()?'miss':''};

// ---- Hafızanın cümleleri: Bugün sayfasında ne hatırladığını söyler
function lastActive(){return Object.keys(S.days).filter(d=>d<today()&&dayTot(d).q+dayTot(d).w>0).sort().pop()}
const weakTags=()=>Object.entries(tagStat()).filter(([k,v])=>v.n>=4&&TAGN[k]).map(([k,v])=>({k,n:v.n,a:v.c/v.n})).sort((a,b)=>a.a-b.a);
const hardWords=()=>Object.entries(S.srs).filter(([id,s])=>s.n-s.c>=2&&s.b<=3&&getW(id)).sort((a,b)=>(b[1].n-b[1].c)-(a[1].n-a[1].c)).map(([id,s])=>({w:getW(id),x:s.n-s.c}));
function hours(){const H={};for(const D of Object.values(S.days))for(const m of Object.values(D))for(const k in m){const r=k.match(/^h(\d+)([qc])$/);if(r){const o=H[r[1]]=H[r[1]]||{q:0,c:0};o[r[2]]+=m[k]}}return H}
const SPAN=[['sabah',5,12],['öğleden sonra',12,17],['akşam',17,22],['gece',22,29]];
const spans=()=>{const H=hours();return SPAN.map(([n,a,b])=>{let q=0,c=0;for(let h=a;h<b;h++){const o=H[h%24];if(o){q+=o.q;c+=o.c}}return{n,q,a:q?c/q:0}})};
function recall(){const out=[],l=lastActive(),d=today();
  if(!l)out.push('Program bugün başlıyor. Çözdüklerini, takıldıklarını ve süreni bu cihazda tutup yarının adımlarını ona göre kuracağım.');
  else{const g=dayDiff(l,d),t=dayTot(l),p=[];if(t.q)p.push(`${t.q} soruda ${t.c} doğru`);if(t.w)p.push(`${t.w} kart`);
    out.push(`${g===1?'Dün':g===2?'Önceki gün':`En son ${dfmt(l)} günü`} ${p.join(', ')} yaptın.${g>2?' Kaçan günler silinmedi; konular bugünden itibaren yeniden dağıtıldı.':''}`)}
  const m=examInfo()?.m.find(m=>m[1]>=d&&dayDiff(d,m[0])<=14);if(m)out.push(m[0]<=d?`${m[2]} için son gün ${dfmt(m[1])}.`:`${m[2]} ${dfmt(m[0])} günü açılıyor.`);
  const w=weakTags()[0];if(w&&w.a<.75)out.push(`En çok ${TAGN[w.k].split(' (')[0].toLocaleLowerCase('tr')} konusunda kaçırıyorsun (%${Math.round(w.a*100)}).`);
  const h=hardWords();if(h.length)out.push(`İnatçı kelimeler: ${h.slice(0,3).map(x=>x.w.w).join(', ')}.`);
  return out}

// ---- Bugün
const stepRow=(x,i,d,live)=>{const dn=isDone(d,x.id),[t,s]=stepInfo(x,live&&!dn),nx=live&&pending()[0]?.id===x.id;return`<li class="${dn?'done':''}">${live?`<button class="bub big ${dn?'f':nx?'t':''}" data-a="stepdone" data-v="${x.id}" aria-pressed="${dn}" aria-label="${esc(t)}: ${dn?'tamamlandı, geri al':'tamamlandı say'}">${i+1}</button>`:`<span class="bub big ${dn?'f':''}">${i+1}</span>`}<div class="g"><b>${esc(t)}</b><div class="mut sm">${esc(s)} · ${x.m} dk</div></div>${live?`<button class="btn sml ${nx?'pri':''}" data-a="step" data-v="${x.id}">${dn?'Yine':'Başla'}</button>`:''}</li>`};
V.panel=()=>{const d=today(),dl=daysLeft();if(dl<0)return`<section class="form"><div class="wrap band stackv"><h1>Sınav tarihi geçti</h1><p>Yeni bir sınav tarihi seçince program o güne göre baştan kurulur.</p><div><a class="btn pri" href="#ayarlar">Tarih seç</a></div></div></section>`;
  const p=planToday(),L=p.steps,left=pending(),t=dayTot(d),n=dayNo(d),mins=left.reduce((a,x)=>a+x.m,0),nt=S.note[d]||{},tm=program()[1];
  return`<section class="form"><div class="wrap band hero today"><div class="stackv"><h1>${dl?n+'. gün':'Sınav günü'}</h1><div class="score day"><span>${dl}</span><small>${dl?'gün kaldı':'bugün sınav'}<br>${esc(S.prof.ex)}, ${dfmt(S.prof.date)}</small></div>
   ${recall().slice(0,3).map(x=>`<p>${esc(x)}</p>`).join('')}
   ${SES&&SES.mode!=='review'?`<div class="row"><a class="btn pri" href="#soru">Kaldığın yerden: ${esc(SES.title)} (${SES.i+1}/${SES.qids.length})</a></div>`:left.length?`<div class="row"><button class="btn pri" data-a="step" data-v="${left[0].id}">${left.length===L.length?'Güne başla':'Sıradaki adım'}: ${esc(stepInfo(left[0],1)[0])}</button></div>`:''}</div>
   <div class="stackv" style="gap:14px"><div class="optik steps"><div class="row between" style="margin-bottom:4px"><h2 style="font-size:20px">${left.length?`${left.length} adım, ${mins} dakika`:'Bugünün işi bitti'}</h2><span class="mut sm num">${t.q} soru, ${t.w} kart, ${Math.round(t.s/60)} dk</span></div><ol class="list plain">${L.map((x,i)=>stepRow(x,i,d,1)).join('')}</ol></div>
   <div class="row"><span class="mut sm">Bugün ayırabildiğin süre</span><div class="chips">${[15,30,45,60,90,120,180].map(m=>`<button class="chip" data-a="dmin" data-v="${m}" aria-pressed="${p.m===m}">${m<60?m+' dk':tr(m/60)+' sa'}</button>`).join('')}</div></div></div></div></section>
  <section class="wrap band grid2"><div class="stackv" style="align-content:start"><h2>Günün notu</h2><div class="chips" role="group" aria-label="Bugün nasıldı">${[['3','Verimli'],['2','İdare eder'],['1','Zor geçti']].map(([k,l])=>`<button class="chip" data-a="mood" data-v="${k}" aria-pressed="${nt.m===k}">${l}</button>`).join('')}</div><textarea id="dnote" data-i="dnote" aria-label="Günün notu" placeholder="Takıldığın kural, karıştırdığın kelime, yarına bırakılan iş">${esc(nt.x||'')}</textarea></div>
   <div class="stackv" style="align-content:start"><h2>Yarın</h2>${tm?`<ol class="list plain">${tm.steps.map((x,i)=>stepRow(x,i,tm.d,0)).join('')||'<li class="mut">Dinlenme günü.</li>'}</ol>`:'<p class="mut">Program bugün bitiyor.</p>'}<div><a class="btn sml" href="#program">Bütün günler</a></div></div></section>
  <section class="form"><div class="wrap band hero"><div class="stackv">${targetHead()}</div>${targetMap()}</div></section>
  <section class="wrap band"><div class="tiles"><div><strong>${streak()}</strong><span>gün üst üste</span></div><div><strong>${Object.keys(S.ans).length}</strong><span>farklı soru çözdün (${allQ().length} açık)</span></div><div><strong>${Object.values(S.srs).filter(x=>x.b>=4).length}</strong><span>kalıcı kelime</span></div><div><strong>${projected()?tr(projected(),0):'–'}</strong><span>${projected()?'çözdüklerine göre tahmini puan':'tahmin için 4 bölümde 8+ soru çöz'}</span></div></div></section>`};

// ---- Program: sınava kadar her gün bir daire
V.program=()=>{const P=program(),PM=Object.fromEntries(P.map(x=>[x.d,x])),st=startDay(),t=today(),sel=UI.pd&&UI.pd>=st&&UI.pd<=S.prof.date?UI.pd:t,mon=addDays(st,-wdOf(st)),rows=[];
  if(!P.length)return V.panel();
  for(let w=mon,i=1;w<=S.prof.date;w=addDays(w,7),i++){const ds=Array.from({length:7},(_,j)=>addDays(w,j));const ph=phaseOf(ds.find(d=>d>=st));
    rows.push(`<div class="wk"><div class="wl"><b>${i}. hafta</b><span class="mut sm">${dfmt(ds[0],{day:'numeric',month:'short'})} · ${PHASE[ph][0]}</span></div><div class="wd">${ds.map(d=>{if(d<st||d>S.prof.date)return'<span class="dc no"></span>';const x=PM[d],s=dayState(d),mk=x?.steps.find(y=>y.k==='den')||S.plan[d]?.steps.find(y=>y.k==='den'),ex=d===S.prof.date,off=x&&!x.steps.length;
     return`<button class="dc ${s} ${mk?'mk':''} ${d===t?'now':''} ${ex?'ex':''} ${off?'off':''} ${d===sel?'sel':''}" data-a="pd" data-v="${d}" aria-pressed="${d===sel}" aria-label="${dfmt(d,{day:'numeric',month:'long',weekday:'long'})}, ${ex?'sınav günü':dayNo(d)+'. gün'}${mk?', deneme':''}${s==='full'?', tamamlandı':s==='part'?', yarım':s==='miss'?', boş geçti':''}">${ex?'YDS':fromKey(d).getDate()}</button>`}).join('')}</div></div>`)}
  const x=PM[sel],past=S.plan[sel],steps=sel<t?past?.steps||[]:x?.steps||[],tt=dayTot(sel),nt=S.note[sel],full=Object.keys(S.plan).filter(d=>dayState(d)==='full').length;
  const wl=newWords().length,wdN=Math.ceil(wl/Math.max(1,S.prof.nw)),fin=addDays(t,wdN);
  return`<section class="form"><div class="wrap band stackv"><div class="row between"><h1>${dayTotal()} günlük program</h1><span class="num">${full} gün tamam, ${daysLeft()} gün kaldı</span></div>
   <div class="prog"><div class="optik cal"><div class="wk head" aria-hidden="true"><div class="wl"></div><div class="wd">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<span>${x}</span>`).join('')}</div></div>${rows.join('')}</div>
   <div class="panel stackv dayp" id="dayp"><div><h2>${sel===S.prof.date?'Sınav günü':dayNo(sel)+'. gün'}</h2><p class="mut">${dfmt(sel,{day:'numeric',month:'long',weekday:'long'})}${sel>=t&&steps.length?`, ${steps.reduce((a,y)=>a+y.m,0)} dakika`:''}</p></div><div class="row"><button class="btn sml" data-a="pd" data-v="${addDays(sel,-1)}" ${sel>st?'':'disabled'}>Önceki gün</button><button class="btn sml" data-a="pd" data-v="${addDays(sel,1)}" ${sel<S.prof.date?'':'disabled'}>Sonraki gün</button>${sel!==t?`<button class="btn quiet sml" data-a="pd" data-v="${t}">Bugün</button>`:''}</div>
    ${steps.length?`<ol class="list plain">${steps.map((y,i)=>stepRow(y,i,sel,sel===t?1:0)).join('')}</ol>`:`<p class="mut">${sel<t?(tt.q+tt.w?'Program dışı çalıştın.':'Bu gün boş geçti. İşleri sonraki günlere dağıtıldı.'):'Dinlenme günü.'}</p>`}
    ${sel<t&&tt.q+tt.w?`<p class="num">${tt.q} soru, ${tt.c} doğru, ${tt.w} kart, ${Math.round(tt.s/60)} dk</p>`:''}${nt?.x?`<div class="note"><b class="sm">Notun</b><p>${esc(nt.x)}</p></div>`:''}
    ${sel>t&&steps.length?'<p class="mut sm">Bu günün içeriği, o güne kadarki sonuçlarına göre değişebilir.</p>':''}</div></div>
   <div class="lg sm"><span><i class="dc full"></i>tamam</span><span><i class="dc part"></i>yarım</span><span><i class="dc miss"></i>boş geçti</span><span><i class="dc mk"></i>deneme</span><span><i class="dc off"></i>dinlenme</span></div></div></section>
  <section class="wrap band grid2"><div class="stackv" style="align-content:start"><h2>Dönemler</h2><ul class="list">${PHASE.map(([n,s],i)=>{const a=P.filter(y=>y.ph===i);return a.length?`<li><div class="g"><b>${n}</b><div class="mut sm">${s}</div></div><span class="num sm">${dfmt(a[0].d,{day:'numeric',month:'short'})} – ${dfmt(a[a.length-1].d,{day:'numeric',month:'short'})}</span></li>`:''}).join('')}</ul></div>
   <div class="stackv" style="align-content:start"><h2>Denemeler</h2><ul class="list">${P.filter(y=>y.steps.some(z=>z.k==='den')).map(y=>{const z=y.steps.find(z=>z.k==='den');return`<li><b class="g">${MOCKS.find(m=>m.k===z.mk).n}</b><span class="num sm">${dfmt(y.d,{day:'numeric',month:'long',weekday:'short'})}</span></li>`}).join('')||'<li class="mut">Kalan deneme günü yok.</li>'}</ul></div></section>
  <section class="wrap band stackv" style="padding-top:0"><p>${wl?`Günde ${S.prof.nw} yeni kelimeyle kalan ${wl} kelime ${fin<S.prof.date?dfmt(fin)+' civarında biter.':'sınavdan önce bitmez; sayıyı Ayarlar\'dan artırabilirsin.'}`:'Bütün kelimelere başladın.'}</p><div class="row"><button class="btn" data-a="ics">Programı takvime ekle (.ics)</button><a class="btn quiet" href="#ayarlar">Gün ve süreleri değiştir</a></div></section>`};
function ics(){const f=d=>d.replace(/-/g,''),e=s=>s.replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),[h,mi]=(S.prof.hr||'20:00').split(':'),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//YDS90//TR','CALSCALE:GREGORIAN'];
  const fold=l=>{const o=[];let b='';for(const ch of l){if(new TextEncoder().encode(b+ch).length>72){o.push(b);b=' '}b+=ch}o.push(b);return o.join('\r\n')};
  program().filter(x=>x.steps.length).forEach(x=>{const m=x.steps.reduce((a,y)=>a+y.m,0),ex=x.d===S.prof.date;L.push('BEGIN:VEVENT','UID:yds90-'+x.d+'@yds90','DTSTAMP:'+f(today())+'T000000Z',ex?'DTSTART;VALUE=DATE:'+f(x.d):`DTSTART:${f(x.d)}T${h}${mi}00`,...(ex?[]:[`DURATION:PT${m}M`]),'SUMMARY:'+e(ex?'YDS sınavı':`YDS ${dayNo(x.d)}. gün: ${stepInfo(x.steps.find(y=>y.k!=='kel')||x.steps[0])[0]}`),'DESCRIPTION:'+e(x.steps.map(y=>{const[t,s]=stepInfo(y);return`${t} (${y.m} dk): ${s}`}).join('\n')),'END:VEVENT')});
  L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n'}

// ---- Ders: gramer adımının ekranı
V.ders=()=>{const g=GR.find(g=>g.id===UI.dg)||GR[0],s=tagStat()[g.id],n=S.gra[g.id]?.n||0;return`<section class="form"><div class="wrap band stackv"><h1>${esc(g.t)}</h1>${s?`<p>Bu konuda ${s.n} soruda ${s.c} doğrun var.${n?` Dersi ${n} kez bitirdin.`:''}</p>`:'<p>Kuralları oku, ardından altı soruyla dene.</p>'}</div></section>
  <section class="wrap band">${gramBody(g,`<button class="btn pri" data-a="dersq">6 soruyla dene</button>`)}</section>`};

// ---- Cümle çalışması
let CU=null;
const parts=s=>{const out=[];let m=false,c=0;s.e.split(/(\*|\s+)/).forEach(t=>{if(!t||/^\s+$/.test(t))return;if(t==='*'){m=!m;return}if(t==='/'){c++;return}out.push({w:t,m,c})});return out};
V.cumle=()=>{if(!CU){const c=newCtx().sq;CU={i:c.length?c[0]:0}}const s=SENT[CU.i],T=parts(s),pk=CU.p,ok=pk!=null&&T[pk].m,rec=S.cum[s.i],dn=Object.keys(S.cum).length;
  const body=pk==null?T.map((t,j)=>`<button class="tok" data-a="tok" data-v="${j}">${esc(t.w)}</button>`).join(' '):(()=>{let h='',c=-1;T.forEach((t,j)=>{if(t.c!==c){if(c>=0)h+='</span> ';h+=`<span class="chk">`;c=t.c}h+=`<span class="${t.m?'mv':''}${j===pk&&!t.m?' bad':''}">${esc(t.w)}</span> `});return h+'</span>'})();
  return`<section class="form"><div class="wrap band stackv" style="gap:14px"><div class="row between"><h1>${CU.key?'Günün cümlesi':'Cümle çalışması'}</h1><span class="mut num">${s.i+1} / ${SENT.length}</span></div><p>${pk==null?'Ana cümlenin yüklemine dokun.':ok?'Doğru: ana yüklem bu.':`Ana yüklem: <b class="en">${esc(T.filter(t=>t.m).map(t=>t.w).join(' '))}</b>`}</p></div></section>
  <section class="wrap band"><div class="stackv" style="max-width:860px;gap:22px"><div class="en sent ${pk==null?'':'cut'}" lang="en">${body}</div>
  ${pk==null?'':`<label>Türkçesini yaz<textarea id="cuo" data-i="cuo">${esc(CU.o||'')}</textarea></label>${CU.show?`<div class="note stackv" style="gap:10px"><div><b class="sm">Örnek çeviri</b><p>${esc(s.t)}</p></div><div><b class="sm">Yapı</b><p>${esc(s.n)}</p></div><div><b class="sm">Kelime</b><p>${esc(s.k)}</p></div></div>
   ${CU.g==null?`<div class="stackv" style="gap:8px"><b class="sm">Çevirin örnekle uyuşuyor mu?</b><div class="row">${[['2','Anlam tam'],['1','Bir kısmı kaçtı'],['0','Yapıyı çözemedim']].map(([k,l])=>`<button class="btn ${k==='2'?'pri':''}" data-a="cug" data-v="${k}">${l}</button>`).join('')}</div></div>`:nextStep(CU.key)||`<div><button class="btn pri" data-a="cun">Sonraki cümle</button></div>`}`:`<div><button class="btn pri" data-a="cus">Örnek çeviriyle karşılaştır</button></div>`}`}
  <div class="row">${spk(T.map(t=>t.w).join(' '),'Dinle')}${pk==null&&!CU.key?'<button class="btn quiet sml" data-a="cun">Başka cümle</button>':''}</div></div></section>
  <section class="wrap band stackv" style="padding-top:0"><h2>Bütün cümleler</h2><p class="mut">${dn} cümle çalıştın, ${Object.values(S.cum).filter(x=>x.ok===2).length} tanesi tam. Zorlandıkların programda yeniden çıkar.</p><div class="navq">${SENT.map(x=>{const r=S.cum[x.i];return`<button data-a="cui" data-v="${x.i}" class="${r?r.ok===2?'ok':'no':''} ${x.i===s.i?'cur':''}" aria-label="Cümle ${x.i+1}${r?r.ok===2?', tam':', tekrar edilecek':''}">${x.i+1}</button>`}).join('')}</div></section>
  <section class="wrap band stackv" style="padding-top:0"><h2>Çeviri atölyesi</h2>${trnHTML()}</section>`};

// ---- Hafta özeti
const wkSum=(a,b)=>{const o={q:0,c:0,w:0,s:0,d:0};for(let d=a;d<=b;d=addDays(d,1)){const t=dayTot(d);if(t.q+t.w)o.d++;for(const k of['q','c','w','s'])o[k]+=t[k]}return o};
V.hafta=()=>{const t=today(),a=addDays(t,-6),x=wkSum(a,t),y=wkSum(addDays(a,-7),addDays(a,-1)),df=(n,o,s='')=>o?` <span class="mut sm">önceki ${o}${s}</span>`:'',acc=o=>o.q?Math.round(o.c/o.q*100):0;
  const wt=weakTags().filter(z=>z.a<.8).slice(0,3),ty=weakTypes().slice(0,3),slow=TK.filter(k=>stat(k).n>=4&&stat(k).sec>TYPES[k].sec*1.15),h=hardWords().slice(0,8),nx=program().slice(1,8),mk=nx.map(z=>({d:z.d,s:z.steps.find(q=>q.k==='den')})).find(z=>z.s),nts=Object.entries(S.note).filter(([d,n])=>d>=a&&d<=t&&n.x);
  return`<section class="form"><div class="wrap band stackv"><h1>Hafta özeti</h1><p>${dfmt(a)} – ${dfmt(t)}, ${x.d} gün çalıştın.</p><div class="tiles"><div><strong>${x.q}</strong><span>soru${df(x.q,y.q)}</span></div><div><strong>${x.q?'%'+acc(x):'–'}</strong><span>doğruluk${y.q?df(1,'%'+acc(y)):''}</span></div><div><strong>${x.w}</strong><span>kart${df(x.w,y.w)}</span></div><div><strong>${Math.round(x.s/60)}</strong><span>dakika soru${df(1,Math.round(y.s/60))}</span></div></div></div></section>
  <section class="wrap band grid2"><div class="stackv" style="align-content:start"><h2>Gelecek haftanın ağırlığı</h2><ul class="gr" style="padding-left:20px"><li>Bölümler: ${ty.map(k=>TYPES[k].n).join(', ')}</li>${wt.length?`<li>Gramer: ${wt.map(z=>TAGN[z.k].split(' (')[0]+' (%'+Math.round(z.a*100)+')').join(', ')}</li>`:''}${slow.length?`<li>Süreyi aşan: ${slow.map(k=>`${TYPES[k].n} (${Math.round(stat(k).sec)} sn, hedef ${TYPES[k].sec})`).join(', ')}</li>`:''}${mk?`<li>${MOCKS.find(m=>m.k===mk.s.mk).n}: ${dfmt(mk.d,{day:'numeric',month:'long',weekday:'long'})}</li>`:''}</ul></div>
   <div class="stackv" style="align-content:start">${h.length?`<h2>Haftanın inatçı kelimeleri</h2><ul class="list">${h.map(z=>`<li><b class="g">${esc(z.w.w)}</b><span>${esc(z.w.tr)}</span></li>`).join('')}</ul>`:''}${nts.length?`<h2>Notların</h2>${nts.map(([d,n])=>`<div class="note"><b class="sm">${dfmt(d)}</b><p>${esc(n.x)}</p></div>`).join('')}`:''}</div></section>
  <section class="wrap band" style="padding-top:0">${UI.ok&&isDone(t,UI.ok)?nextStep(UI.ok):'<button class="btn pri" data-a="wkok">Özeti kapat</button>'}</section>`};

// ---- Hafıza: uygulamanın seninle ilgili bildiği her şey
V.hafiza=()=>{const wt=weakTags(),lo=wt.filter(x=>x.a<.8).slice(0,6),hi=wt.filter(x=>x.a>=.85).slice(-5).reverse(),hw=hardWords(),sp=spans().filter(x=>x.q>=8),best=sp.length>1?sp.slice().sort((a,b)=>b.a-a.a)[0]:null,slow=TK.filter(k=>stat(k).n>=4).map(k=>({k,r:stat(k).sec/TYPES[k].sec})).filter(x=>x.r>1.15).sort((a,b)=>b.r-a.r),rs={};Object.values(S.ans).forEach(a=>{if(a.r)rs[a.r]=(rs[a.r]||0)+1});
  const tr1=Object.entries(rs).sort((a,b)=>b[1]-a[1])[0],nts=Object.entries(S.note).filter(([d,n])=>n.x||n.m).sort((a,b)=>a[0]<b[0]?1:-1),q=Object.keys(S.ans).length,wd=Array(7).fill(0);Object.keys(S.days).forEach(d=>{if(dayTot(d).q+dayTot(d).w)wd[wdOf(d)]++});const kb=Math.round(PARTS.reduce((a,p)=>a+JSON.stringify(S[p]).length,0)/1024);
  return`<section class="form"><div class="wrap band stackv"><h1>Hafıza</h1><p style="max-width:62ch">${q||Object.keys(S.srs).length?`${dfmt(startDay())} gününden beri tuttuklarım. Her günün adımları bunlara bakarak kuruluyor.`:'Henüz bir şey bilmiyorum. İlk günün sonunda takıldığın konular, yavaş kaldığın bölümler ve inatçı kelimeler burada görünür.'}</p>
   <div class="tiles"><div><strong>${q}</strong><span>soru</span></div><div><strong>${Object.keys(S.srs).length}</strong><span>kelime</span></div><div><strong>${Object.keys(S.cum).length}</strong><span>cümle</span></div><div><strong>${kb||1} KB</strong><span>bu tarayıcıda</span></div></div></div></section>
  <section class="wrap band grid2"><div class="stackv" style="align-content:start"><h2>Zorlandığın konular</h2>${lo.length?`<ul class="list">${lo.map(x=>`<li><div class="g"><b>${esc(TAGN[x.k])}</b><div class="mut sm num">${x.n} soruda %${Math.round(x.a*100)}</div></div><button class="btn sml" data-a="tag" data-v="${x.k}">Çalış</button></li>`).join('')}</ul>`:'<p class="mut">Bir konuda dört soru çözünce burada belirir.</p>'}${hi.length?`<p>Sağlam olduğun: ${hi.map(x=>TAGN[x.k].split(' (')[0]).join(', ')}.</p>`:''}</div>
   <div class="stackv" style="align-content:start"><h2>İnatçı kelimeler</h2>${hw.length?`<ul class="list">${hw.slice(0,8).map(z=>`<li><div class="g"><b>${esc(z.w.w)}</b><div class="mut sm">${esc(z.w.tr)}</div></div><span class="mut sm num">${z.x} kez kaçtı</span></li>`).join('')}</ul><div><button class="btn pri sml" data-a="hard">Yalnız bunları çalış</button></div>`:'<p class="mut">İki kez bilemediğin kelimeler burada toplanır.</p>'}</div></section>
  <section class="wrap band grid2" style="padding-top:0"><div class="stackv" style="align-content:start"><h2>Çalışma biçimin</h2><ul class="gr" style="padding-left:20px">${best?`<li>En isabetli olduğun zaman: ${best.n} (%${Math.round(best.a*100)}).</li>`:'<li>Günün hangi saatinde daha isabetli olduğunu iki farklı zaman diliminde soru çözünce söyleyebilirim.</li>'}${wd.reduce((a,b)=>a+b,0)>=6?`<li>En çok ${['pazartesi','salı','çarşamba','perşembe','cuma','cumartesi','pazar'][wd.indexOf(Math.max(...wd))]} günleri çalışıyorsun.</li>`:''}${slow.length?`<li>Hedef süreyi aştığın bölümler: ${slow.map(x=>TYPES[x.k].n+' (+%'+Math.round((x.r-1)*100)+')').join(', ')}.</li>`:''}${tr1?`<li>Yanlışlarının başlıca nedeni: ${REASON[tr1[0]].toLocaleLowerCase('tr')} (${tr1[1]} soru).</li>`:''}</ul></div>
   <div class="stackv" style="align-content:start"><h2>Günlük notların</h2>${nts.length?nts.slice(0,30).map(([d,n])=>`<div class="note"><b class="sm">${dayNo(d)}. gün, ${dfmt(d)}${n.m?' · '+{3:'verimli',2:'idare eder',1:'zor geçti'}[n.m]:''}</b>${n.x?`<p>${esc(n.x)}</p>`:''}</div>`).join(''):'<p class="mut">Bugün sayfasındaki notların burada birikir.</p>'}</div></section>
  <section class="wrap band stackv" style="padding-top:0"><h2>Nerede duruyor</h2><p id="sync"></p><p id="pers" class="mut"></p>${backupHTML()}</section>`};

const WDN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
V.ayarlar=()=>{const ei=examInfo(),wd=S.prof.wd||DEF.wd,mo=[[0,'Çalışma yok'],[15,'15 dakika'],[30,'30 dakika'],[45,'45 dakika'],[60,'1 saat'],[90,'1,5 saat'],[120,'2 saat'],[180,'3 saat']];
  return`<section class="form"><div class="wrap band hero"><div class="stackv"><h1>Ayarlar</h1>${ei?.m.length?`<ul class="list">${ei.m.map(m=>`<li><b class="g">${m[2]}</b><span>${m[0]===m[1]?dfmt(m[0]):dfmt(m[0])+' – '+dfmt(m[1])}</span></li>`).join('')}<li><b class="g">Sınav</b><span>${dfmt(S.prof.date,{day:'numeric',month:'long',year:'numeric'})}</span></li></ul>`:''}<p class="mut sm">Tarihler ÖSYM'nin 2027 takvimini aktaran haber sitelerinden alındı; kesinleşen tarih için <a href="https://www.osym.gov.tr/TR,8797/takvim.html" target="_blank" rel="noopener">ÖSYM takvimi</a>.</p></div>
  <div class="panel grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))"><label>Sınav<select id="pex" data-s="p-ex">${opt([...EXAMS.map(e=>[e.id,e.id]),['Özel tarih','Özel tarih']],S.prof.ex)}</select></label><label>Tarih<input type="date" id="pdt" data-s="p-date" value="${S.prof.date}"></label><label>Hedef puan<input type="number" id="pgl" data-s="p-goal" min="50" max="100" step="1.25" value="${S.prof.goal}"></label><label>Günde yeni kelime<select id="pnw" data-s="p-nw">${opt([[5,5],[10,10],[15,15],[20,20],[30,30],[40,40]],S.prof.nw)}</select></label><label>Takvim saati<input type="time" id="phr" data-s="p-hr" value="${S.prof.hr||'20:00'}"></label><label>Görünüm<select id="pth" data-s="theme">${opt([['','Cihaza göre'],['light','Açık'],['dark','Koyu']],UI.theme||'')}</select></label></div></div></section>
  <section class="wrap band stackv"><h2>Hangi gün ne kadar</h2><p class="mut">En uzun gün deneme günü olur. Değiştirince kalan günler yeniden kurulur.</p><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:14px 18px">${WDN.map((n,i)=>`<label>${n}<select id="wd${i}" data-s="p-wd${i}">${opt(mo,wd[i])}</select></label>`).join('')}</div></section>
  <section class="wrap band stackv" style="padding-top:0"><h2>Hafıza ve yedek</h2><p id="sync"></p><p id="pers" class="mut"></p>${backupHTML()}<div class="row">${lsRaw('kilit')?'<button class="btn" data-a="lock">Bu cihazı kilitle</button>':''}<button class="btn red" data-a="reset">İlerlemeyi sıfırla</button></div></section>`};
const lsRaw=k=>{try{return localStorage.getItem(LS+k)}catch{return null}};
const backupHTML=()=>{const b=lsGet('yedek');return`<p class="mut sm">Tarayıcı verilerini silersen bu hafıza da silinir. ${b?`Son yedek: ${dfmt(b)}.`:'Henüz yedek almadın.'} Telefonla bilgisayar arasında da yedekle geçiş yapılır.</p><div class="row"><button class="btn pri" data-a="bdl">Yedek dosyası indir</button><label class="btn" style="font-size:16px">Yedekten yükle<input type="file" id="bfile" accept=".json,application/json" hidden></label><button class="btn quiet" data-a="bcopy">Metin olarak kopyala</button></div><details><summary>Metinden geri yükle</summary><div class="stackv" style="padding-bottom:18px"><label>Kopyaladığın yedek metni<textarea id="btx"></textarea></label><div><button class="btn pri" data-a="bload">Geri yükle</button></div></div></details>`};
async function persInfo(){const e=$('#pers');if(!e||!navigator.storage?.persisted)return;try{const p=await navigator.storage.persisted();if($('#pers'))$('#pers').textContent=p?'Tarayıcı bu hafızayı yer açmak için silmez (kalıcı depolama açık).':'Kalıcı depolama henüz açık değil. Sayfayı ana ekrana ekleyince ya da sık kullanınca tarayıcı bunu kendiliğinden açar.'}catch{}}
