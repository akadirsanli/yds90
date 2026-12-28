// ---- Soru oturumu (alıştırma, deneme, inceleme)
let SES=lsGet('ses');
const saveSes=()=>lsSet('ses',SES);
function start(o){
  if(!o.qids.length){toast('Bu ölçütlere uyan soru kalmadı');return}
  const go=()=>{SES={id:Date.now().toString(36),kd:today(),mode:'drill',i:0,ans:{},el:{},flag:{},sec:{},shown:{},why:{},t0:Date.now(),...o};saveSes();location.hash==='#soru'?render():location.hash='soru'};
  if(SES&&SES.mode==='exam'&&SES.kind&&Object.keys(SES.ans).length)ask('Yarım kalan denemen var',`"${SES.title}" silinecek ve yeni oturum başlayacak.`,'Sil ve başla',go,true);else go()}
const curQ=()=>getQ(SES.qids[SES.i]);
const locked=q=>SES.mode==='review'||(SES.mode==='drill'&&SES.shown[q.id]);
function choose(j){const q=curQ();if(locked(q))return;
  if(SES.mode==='drill'){SES.ans[q.id]=j;SES.shown[q.id]=1;record(q.id,j===q.ans,SES.sec[q.id]||1)}
  else SES.ans[q.id]===j?delete SES.ans[q.id]:SES.ans[q.id]=j;
  if(SES.el[q.id])SES.el[q.id]=SES.el[q.id].filter(x=>x!==j);saveSes();render()}
function go(i){if(i<0||i>=SES.qids.length)return;const pp=curQ()?.pid;SES.i=i;SES.map=0;saveSes();ASK=null;render();const t=$('.play'),pid=curQ()?.pid;
  if(pid&&pid===pp&&matchMedia('(max-width:899px)').matches)$('#qst').scrollIntoView({block:'start'});else if(t&&t.getBoundingClientRect().top<0)scrollTo(0,0)}
function nextQ(){if(SES.i<SES.qids.length-1)go(SES.i+1);else if(SES.mode==='review'){endReview()}else endAsk()}
function endReview(){if(SES?.key){const e=S.exams[SES.ex];if(e){e.rv=1;save('exams')}setDone(today(),SES.key,1);UI.rkey=SES.key;saveUI()}location.hash='sonuc'}
function endAsk(){const left=SES.qids.length-Object.keys(SES.ans).length;
  if(SES.mode==='drill')return finish();
  ask('Denemeyi bitir',left?`${left} soru boş. Yanlış puan götürmediği için boş bırakmanın getirisi yok.`:'Tüm soruları yanıtladın.','Bitir ve puanla',finish)}
function finish(){const s=SES,by={};let c=0,tot=0;
  const ids=s.mode==='drill'?s.qids.filter(id=>s.shown[id]):s.qids;
  if(!ids.length){SES=null;saveSes();location.hash='calis';return}
  ids.forEach(id=>{const q=getQ(id),ok=s.ans[id]===q.ans,b=by[q.type]=by[q.type]||[0,0,0];b[1]++;b[2]+=s.sec[id]||0;tot+=s.sec[id]||0;if(ok){c++;b[0]++}
    if(s.mode==='exam')record(id,ok,Math.max(1,s.sec[id]||0))});
  const r={id:s.id,name:s.title,kind:s.kind||'',ts:Date.now(),t:Date.now(),n:ids.length,c,score:c/ids.length*100,by,ans:s.ans,qids:ids,dur:tot};
  if(s.mode==='exam'&&s.kind){S.exams[s.id]=r;save('exams')}
  if(s.key){setDone(s.kd||today(),s.key,1);const x=S.plan[today()]?.steps.find(x=>x.id===s.key);if(x?.k==='gra'){const g=S.gra[x.g]||{n:0};S.gra[x.g]={n:g.n+1,t:Date.now()};save('gra')}}
  UI.rkey=s.key||'';UI.res=r;SES=null;saveSes();saveUI();location.hash='sonuc'}
function review(r,i=0,key=''){SES={key,ex:key?r.id:'',id:'r'+Date.now(),mode:'review',title:r.name,qids:r.qids,i,ans:r.ans,el:{},flag:{},sec:{},shown:{},why:{}};saveSes();location.hash==='#soru'?render():location.hash='soru'}
setInterval(()=>{if(!SES||location.hash!=='#soru'||document.hidden||SES.pause)return;const q=curQ();if(!q)return;
  if(!locked(q))SES.sec[q.id]=(SES.sec[q.id]||0)+1;
  const ck=$('#clock');
  if(SES.mode==='exam'){SES.left--;if(ck)ck.textContent=mmss(SES.left);if(SES.left<=0){toast('Süre doldu');finish();return}}
  else if(SES.mode==='drill'&&ck)ck.textContent=mmss(SES.sec[q.id]||0);
  if((SES.sec[q.id]||0)%5===0)saveSes()},1000);

let ASK=null; // açık olan "Claude'a sor" kutusunun içeriği
function passHTML(q){const p=getP(q.pid);if(!p)return'';let n=0;
  const body=esc(p.text).split('\n').map(t=>'<p>'+t+'</p>').join('').replace(/\{(\d)\}/g,(m,d)=>{const id=SES.qids.find(x=>{const z=getQ(x);return z.pid===q.pid&&z.blank===+d}),z=id&&getQ(id),a=id!=null?SES.ans[id]:null,show=z&&a!=null?z.opts[a]:'';return`<mark class="${q.blank===+d?'cur':''}">(${d}) ${esc(show||'----')}</mark>`});
  return`<aside class="pas" id="pas" tabindex="0" aria-label="Parça"><div class="row between" style="flex-wrap:nowrap;margin-bottom:8px"><h3 style="margin:0">${esc(p.title)}</h3><button class="btn sml narrow" style="flex:none" data-a="jump" data-v="qst">Soruya geç</button></div><div class="en">${body}</div></aside>`}
function vPlayer(){
  if(!SES)return`<div class="wrap band stackv"><h1>Açık oturum yok</h1><div class="row"><a class="btn pri" href="#calis">Soru çöz</a></div></div>`;
  const s=SES,q=curQ();if(!q){SES=null;saveSes();return vPlayer()}
  const lk=locked(q),a=s.ans[q.id],el=s.el[q.id]||[],T=TYPES[q.type],two=!!q.pid;
  const nav=s.qids.map((id,i)=>{const z=getQ(id),an=s.ans[id],k=locked(z)&&(an!=null||s.mode==='review')?(an===z.ans?'ok':'no'):an!=null?'a':'';return`<button data-a="goto" data-v="${i}" class="${k} ${i===s.i?'cur':''} ${s.flag[id]?'fl':''}" aria-label="Soru ${i+1}${s.flag[id]?', işaretli':''}">${i+1}</button>`}).join('');
  const bar=`<div class="sbar"><div class="wrap"><button class="btn sml" data-a="map" aria-expanded="${!!s.map}" aria-label="Soru ${s.i+1} / ${s.qids.length}, soru listesi"><span class="wide">Soru </span>${s.i+1} / ${s.qids.length}</button>
   ${s.mode!=='review'?`<span class="clock" id="clock">${mmss(s.mode==='exam'?s.left:s.sec[q.id]||0)}</span>`:'<span class="mut sm">İnceleme</span>'}
   ${s.mode==='exam'?`<button class="btn quiet sml" data-a="pause">${s.pause?'Sürdür':'Duraklat'}</button>`:s.mode==='drill'?`<span class="mut sm">hedef ${T.sec} sn</span>`:''}
   <span style="flex:1"></span>
   <button class="btn sml" data-a="${s.mode==='review'?'backres':'end'}">${s.mode==='review'?'Sonuca dön':'Bitir'}</button></div>
   ${s.map?`<div class="wrap" style="display:block;padding-bottom:14px;max-height:46vh;overflow:auto"><div class="navq">${nav}</div></div>`:''}</div>`;
  if(s.pause)return bar+`<div class="wrap band stackv"><h2>Deneme duraklatıldı</h2><p>Süre durdu, sorular gizli.</p><div><button class="btn pri" data-a="pause">Sürdür</button></div></div>`;
  const opts=q.opts.map((o,j)=>{let c='';if(lk)c=j===q.ans?'ok':j===a?'no':'';else if(a===j)c='sel';if(el.includes(j)&&!lk)c+=' x';
    const isEn=!(q.type==='tr'&&/[ığşçöüİ]/.test(q.opts.join('')));
    return`<div class="opt ${c}"><button class="pick" id="o${j}" data-a="opt" data-v="${j}" ${lk?'aria-disabled="true"':''}><span class="let">${LET[j]}</span><span class="txt ${isEn?'en':''}">${esc(o)}</span></button>${lk?'':`<button class="strike" data-a="strike" data-v="${j}" title="Ele" aria-label="${LET[j]} şıkkını ele">×</button>`}</div>`}).join('');
  const isEnStem=!(q.type==='tr'&&!/[ığşİ]/.test(q.opts.join('')));
  const stem=q.type==='clz'?`<p class="stem"><b>(${q.blank})</b> numaralı boşluk</p>`:`<div class="stem ${isEnStem?'en':''}">${esc(q.stem)}</div>`;
  let fb='';
  if(lk){const ok=a===q.ans,rec=S.ans[q.id];
    fb=`<div class="exp"><p class="verd ${ok?'ok':'no'}">${ok?'Doğru':a==null?'Boş bıraktın, doğru şık '+LET[q.ans]:'Yanlış, doğru şık '+LET[q.ans]}${s.mode==='drill'?` <span class="mut sm num">${s.sec[q.id]||0} sn</span>`:''}</p>
     <p>${esc(q.exp)}</p>
     ${!ok&&rec?`<div class="stackv" style="gap:8px"><b class="sm">Neden kaçtı?</b><div class="chips">${Object.entries(REASON).map(([k,v])=>`<button class="chip" data-a="why" data-v="${k}" aria-pressed="${rec.r===k}">${v}</button>`).join('')}</div></div>`:''}
     <div class="row">${q.tag&&GR.some(g=>g.id===q.tag)?`<button class="btn sml" data-a="gotag" data-v="${q.tag}">Konu: ${esc(TAGN[q.tag])}</button>`:''}${SAMPLE?`<button class="btn sml" data-a="askq">Claude'a sor</button>`:''}${spk(q.type==='clz'?getP(q.pid)?.text.replace(/\{\d\}/g,'…'):q.stem.replace(/-{4}/g,'…'),'Sesli oku')}</div>
     ${ASK?askBox():''}</div>`}
  const body=`<div class="stackv" id="qst"><div class="row between"><p class="mut sm" style="flex:1 1 200px">${T.n} · ${T.ins}</p>${two?'<button class="btn sml narrow" data-a="jump" data-v="pas">Parçaya dön</button>':''}</div>${stem}<div class="opts" role="group" aria-label="Şıklar">${opts}</div>${fb}
   <div class="row between"><button class="btn" data-a="prev" ${s.i?'':'disabled'}>Önceki</button>${s.mode!=='review'?`<button class="btn quiet" data-a="flag" id="flag" aria-pressed="${!!s.flag[q.id]}">${s.flag[q.id]?'İşareti kaldır':'İşaretle'}</button>`:''}<button class="btn pri" data-a="next" id="next">${s.i<s.qids.length-1?'Sonraki':s.mode==='review'?'Sonuca dön':'Bitir'}</button></div></div>`;
  return bar+`<div class="wrap band"><div class="play ${two?'two':'one'}">${two?passHTML(q):''}${body}</div></div>`}

function vResult(){const r=UI.res;if(!r||!r.qids||!r.qids.every(getQ))return`<div class="wrap band stackv"><h1>Gösterilecek sonuç yok</h1><div><a class="btn pri" href="#deneme">Denemeler</a></div></div>`;
  const full=r.kind&&r.n===80,w=wantOf(),pr=UI.base??82.5;
  const rows=TK.filter(k=>r.by[k]).map(k=>{const[c,n,sec]=r.by[k];return barRow(TYPES[k].n,c/n,w[k]/TYPES[k].N,`${c}/${n} · ${Math.round(sec/n)} sn`,`${TYPES[k].n}: ${c}/${n} doğru, soru başına ${Math.round(sec/n)} sn (hedef ${TYPES[k].sec} sn)`)}).join('');
  const wrong=r.qids.filter(id=>r.ans[id]!==getQ(id).ans).length;
  return`<section class="form"><div class="wrap band hero"><div class="stackv"><h1>${esc(r.name)}</h1><div class="score"><span>${tr(r.score)}</span></div>
   <p>${r.c} doğru, ${r.n-r.c} yanlış ya da boş · ${mmss(r.dur)}${r.n<40?'':full?` · hedefe ${Math.max(0,goalN()-r.c)||'0'} soru`:''}</p>
   <div class="row">${wrong?`<button class="btn pri" data-a="revw">Yanlışları incele</button>`:''}<button class="btn" data-a="reva">Tümünü incele</button><a class="btn quiet" href="#panel">Bugüne dön</a></div>${nextStep(UI.rkey)}</div>
   <div class="panel"><div class="bars">${rows}</div><p class="mut sm" style="margin-top:14px">Mavi çizgi hedef dağılımın.</p></div></div></section>
   <section class="wrap band stackv"><h2>Soru soru</h2><ul class="list">${r.qids.map((id,i)=>{const q=getQ(id),ok=r.ans[id]===q.ans;return`<li><span class="verd ${ok?'ok':'no'}" style="width:62px;font-size:15px">${ok?'Doğru':r.ans[id]==null?'Boş':'Yanlış'}</span><div class="g"><span class="mut sm">${i+1}. ${TYPES[q.type].n}</span><div class="en" style="font-size:16px">${esc(short(q))}</div></div><button class="btn sml" data-a="rev1" data-v="${i}">Aç</button></li>`}).join('')}</ul></section>`}
const short=(q,n=110)=>{const t=q.type==='clz'?`${getP(q.pid)?.title}, boşluk ${q.blank}`:q.stem.replace(/\n/g,' ');return t.length>n?t.slice(0,n)+'…':t};
const barRow=(n,v,t,lab,tip)=>`<div class="bar" data-tip="${esc(tip)}"><b>${esc(n)}</b><div class="trk"><i style="width:${Math.max(0,v||0)*100}%"></i>${t!=null?`<u style="left:calc(${t*100}% - 2px)"></u>`:''}</div><span class="num sm lab">${lab}</span></div>`;
