// ---- Yönlendirme ve olaylar
Object.assign(V,{kelime:vVocab,baglac:vConn,soru:vPlayer,sonuc:vResult});
const NAV=[['panel','Bugün'],['program','Program'],['calis','Çalış'],['deneme','Deneme'],['kelime','Kelime'],['baglac','Bağlaç'],['gramer','Gramer'],['okuma','Okuma'],['cumle','Cümle'],['yanlislar','Yanlışlar'],['hafiza','Hafıza'],['istatistik','İstatistik'],...(self.claude?.use?[['claude-ile','Claude']]:[]),['ayarlar','Ayarlar']];
const OF={soru:'calis',sonuc:'calis',ders:'gramer',hafta:'program'};
$('#nav').innerHTML=NAV.map(([k,n])=>`<a href="#${k}" data-k="${k}">${n}</a>`).join('');
$('#tabs').innerHTML=[['panel','Bugün'],['program','Program'],['calis','Çalış'],['kelime','Kelime']].map(([k,n])=>`<a href="#${k}" data-k="${k}">${n}</a>`).join('')+'<button data-a="menu" aria-haspopup="dialog">Tümü</button>';
const setTheme=()=>{UI.theme?document.documentElement.dataset.theme=UI.theme:delete document.documentElement.dataset.theme};
const route=()=>{const h=location.hash.slice(1);return V[h]?h:h==='plan'?'program':'panel'};
function render(){const k=route(),app=$('#app'),same=app.dataset.v===k,ae=document.activeElement,id=app.contains(ae)?ae.id:'',ps=$('#pas')?.scrollTop,pid=same&&k==='soru'?app.dataset.p:'',y=scrollY,open=same?[...app.querySelectorAll('details[open]')].map(d=>[...app.querySelectorAll('details')].indexOf(d)):[];
  app.innerHTML=V[k]();app.dataset.v=document.body.dataset.v=k;app.dataset.p=k==='soru'&&SES?curQ()?.pid||'':'';$('#pop').hidden=true;
  $('#nav').querySelectorAll('a').forEach(a=>{const on=a.dataset.k===(OF[k]||k);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(on&&!same){const n=$('#nav');n.scrollLeft=a.offsetLeft-n.offsetLeft-n.clientWidth/2+a.offsetWidth/2}});
  if(same){if(open.length)open.forEach(i=>{const d=app.querySelectorAll('details')[i];if(d)d.open=true});if(id)document.getElementById(id)?.focus({preventScroll:true});if(ps&&$('#pas')&&pid===app.dataset.p)$('#pas').scrollTop=ps;scrollTo(0,y)}else scrollTo(0,0);
  $('#tabs').querySelectorAll('a').forEach(a=>a.dataset.k===(OF[k]||k)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(k==='istatistik')drawTrend();if(k==='hafiza'||k==='ayarlar'){syncLabel();persInfo()}
  if(k==='gramer'&&UI.gt){const g=document.getElementById('g-'+UI.gt);UI.gt=null;g?.scrollIntoView({block:'start'})}}
function soft(){const a=document.activeElement;if(['soru','sonuc'].includes(route())||VS||VT||/INPUT|TEXTAREA|SELECT/.test(a?.tagName||''))return;render()}
addEventListener('hashchange',()=>{if(route()!=='kelime'){VS=null;VT=null}render()});
const A={
 opt:v=>choose(+v),strike:v=>{const q=curQ(),e=SES.el[q.id]=SES.el[q.id]||[],j=+v,i=e.indexOf(j);i<0?e.push(j):e.splice(i,1);if(i<0&&SES.ans[q.id]===j)delete SES.ans[q.id];saveSes();render()},
 goto:v=>go(+v),prev:()=>go(SES.i-1),next:nextQ,map:()=>{SES.map=!SES.map;render()},flag:()=>{const q=curQ();SES.flag[q.id]=!SES.flag[q.id];saveSes();render()},pause:()=>{SES.pause=!SES.pause;saveSes();render()},end:endAsk,backres:()=>location.hash='sonuc',
 why:v=>{const a=S.ans[curQ().id];a.r=a.r===v?undefined:v;a.t=Date.now();save('ans');render()},askq:()=>{ASK=ASK?null:{text:''};render()},asksend:v=>sendAsk(v),
 gotag:v=>{UI.gt=v;saveUI();location.hash==='#gramer'?render():location.hash='gramer'},tag:v=>start({title:TAGN[v],qids:shuffled(pick({tag:v,count:30})).slice(0,30)}),
 ty:v=>{const i=UI.types.indexOf(v);i<0?UI.types.push(v):UI.types.splice(i,1);saveUI();render()},
 go:()=>{const ts=UI.types.length?UI.types:TK,qids=pick({types:ts,min:+UI.lvl,status:UI.status,count:+UI.count});start({title:UI.types.length===1?TYPES[ts[0]].n:'Alıştırma',mode:UI.mode,qids,left:qids.reduce((a,id)=>a+TYPES[getQ(id).type].sec,0)})},
 quick:v=>start({title:TYPES[v].n,qids:pick({types:[v],count:v==='rd'?8:10})}), step:v=>{const x=planToday().steps.find(x=>x.id===v);if(x)runStep(x)},stepdone:v=>{setDone(today(),v,!isDone(today(),v));render()},
 dmin:v=>{makeToday(+v);render()},mood:v=>{const d=today(),n=S.note[d]||{};S.note[d]={...n,m:n.m===v?'':v,t:Date.now()};save('note');render()},
 pd:v=>{UI.pd=v;saveUI();render();if(matchMedia('(max-width:899px)').matches)$('#dayp').scrollIntoView({block:'start'})},ics:()=>saveFile({filename:'yds90-program.ics',data:ics(),type:'text/calendar'}).catch(()=>toast('Dosya kaydedilmedi')),
 dersq:()=>{const q=shuffled(pick({tag:UI.dg,count:6})).slice(0,6);start({title:TAGN[UI.dg],qids:q,key:UI.dk||''})},
 tok:v=>{const T=parts(SENT[CU.i]);CU.p=+v;if(!T[CU.p].m)CU.miss=1;render()},cus:()=>{CU.show=true;render()},cug:v=>{CU.g=+v;S.cum[CU.i]={t:Date.now(),ok:+v===2&&CU.miss?1:+v};save('cum');if(CU.key)setDone(today(),CU.key,1);render()},cun:()=>{const c=newCtx().sq.filter(i=>i!==CU.i);CU={i:c.length?c[0]:(CU.i+1)%SENT.length};render();scrollTo(0,0)},cui:v=>{CU={i:+v};render();scrollTo(0,0)},
 wkok:()=>{const k=UI.ok||pending().find(x=>x.k==='ozt')?.id;if(k)setDone(today(),k,1);UI.ok=k||'';saveUI();k?render():location.hash='panel'},
 hard:()=>{const h=hardWords().slice(0,20).map(x=>x.w.id);if(!h.length)return;VS={ids:shuffled(h),i:0,flip:false,ok:0,bad:0};VT=null;to('kelime')},
 menu:()=>{const d=$('#dlg');d.innerHTML=`<div class="stackv"><h3>Bütün bölümler</h3><div class="mgrid">${NAV.map(([k,n])=>`<a class="btn" href="#${k}" data-a="mclose">${n}</a>`).join('')}</div><button class="btn quiet" data-a="mclose">Kapat</button></div>`;d.showModal()},mclose:()=>$('#dlg').close(),
 lock:()=>{localStorage.removeItem(LS+'kilit');location.reload()},
 mock:(v,_,key='')=>{const m=MOCKS.find(x=>x.k===v),qids=m.f?blueprint(m.f):BANK.Q.filter(q=>q.set===v).map(q=>q.id);start({title:m.n,mode:'exam',kind:v,qids,left:m.min*60,key})},
 res:v=>{UI.res=S.exams[v];saveUI();location.hash='sonuc'},reva:()=>review(UI.res),rev1:v=>review(UI.res,+v),revw:()=>{const r=UI.res,ids=r.qids.filter(id=>r.ans[id]!==getQ(id).ans);review({...r,qids:ids})},
 bub:v=>{const[k,i]=v.split(',');const n=+i+1,cur=UI.ed==='have'?S.prof.have[k]:wantOf()[k];setDist(k,n===cur?n-1:n)},stp:v=>{const[k,d]=v.split(',');setDist(k,(UI.ed==='have'?S.prof.have[k]:wantOf()[k])+ +d)},
 ed:v=>{UI.ed=v;saveUI();render()},oreset:()=>{prof({have:{...DEF.have},want:{}});render()},
 one:v=>start({title:'Yanlış tekrarı',qids:[v]}),wdue:()=>{const d=wrongDue(),yk=pending().find(x=>x.k==='yan')?.id||'';start({title:'Yanlış tekrarı',qids:d.length?d.slice(0,30):shuffled(Object.keys(S.ans).filter(id=>S.ans[id].w&&getQ(id))).slice(0,10),key:d.length?yk:''})},yt:v=>{UI.yt=v;saveUI();render()},
 ropen:v=>{UI.rp=v;UI.rt=0;render();scrollTo(0,0)},rclose:()=>{UI.rp=null;UI.rk='';render()},rstart:()=>{UI.rt=Date.now();render()},rqs:()=>rq(),rdone:()=>{const p=getP(UI.rp),m=(Date.now()-UI.rt)/6e4,wpm=Math.round(p.text.split(/\s+/).length/Math.max(m,.05));if(wpm<700){S.read[Date.now()]={t:Date.now(),pid:p.id,wpm};save('read');toast(`${wpm} sözcük/dakika`)}rq()},
 vcards:()=>startCards(UI.vd==='all'?null:[UI.vd]),vtest:v=>startTest(v==='all'?Object.keys(DECKS):[v]),vagain:()=>startTest(VT.ds,VT.n,{fn:VT.o?.fn}),vstop:()=>{VS=null;VT=null;render()},flip:()=>{VS.flip=!VS.flip;render()},grade:v=>grade(+v),vt:v=>vtPick(+v),vtn:()=>{VT.i++;VT.pick=null;render()},
 vd:v=>{UI.vd=v;UI.vp=40;saveUI();render()},vs:v=>{UI.vs=v;UI.vp=40;saveUI();render()},vmore:()=>{UI.vp+=80;render()},delw:v=>{S.my[v]={...S.my[v],x:1,t:Date.now()};save('my');render();toast(v+' silindi')},
 fillw:async()=>{const w=$('#aw').value.trim();if(!w)return toast('Önce İngilizce kelimeyi yaz');toast('Soruluyor');try{const r=await SAMPLE.json(defPrompt(w));if($('#at')){$('#at').value=r.tr||'';$('#ae').value=r.ex||''}}catch(e){toast(errMsg(e))}},
 cf:v=>{UI.cf=v;render()},co:v=>{UI.co=v;render()},speak:v=>speak(v),
 tab:v=>{UI.tab=v;saveUI();render()},aigen:generate,aistop:()=>ctl?.abort(),aistart:()=>start({title:'Claude: '+TYPES[AIX.ready.t].n,qids:AIX.ready.ids}),
 parse:()=>{const t=$('#part').value.trim();if(t)stream(`You are a YDS tutor. Analyse this English sentence for a Turkish student. Answer in Turkish, plain text without markdown, with these labelled lines: Ana cümle (özne + yüklem), Yan cümleler (türü ve neyi nitelediği), Bağlaç ve işaretler, Türkçesi, YDS'de nasıl sorulur. Sentence:\n${t.slice(0,1500)}`,'parout','po')},
 treval:()=>{const t=$('#trt').value.trim(),q=getQ(TRQ.id);if(t)stream(`You are a YDS translation tutor. Evaluate the student's translation. Answer in Turkish, plain text without markdown: first line "Puan: n/10"; then the concrete errors (meaning, certainty, tense, structure) each on its own line; then "Düzeltilmiş hâli:" with a corrected version close to the student's own wording.\nSource: ${q.stem}\nReference: ${q.opts[q.ans]}\nStudent: ${t.slice(0,1500)}`,'trout','to')},
 trshow:()=>{TRQ.show=!TRQ.show;render()},trnext:()=>{const P=trPool().filter(q=>q.id!==TRQ.id);TRQ={id:P[Math.floor(Math.random()*P.length)].id};UI.tt='';UI.to='';render()},
 jump:v=>$('#'+v)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),
 popx:()=>{$('#pop').hidden=true;getSelection().removeAllRanges()},popadd:()=>{const w=SEL.w;S.srs[w.id]={b:0,n:0,c:0,d:today(),t:Date.now()};save('srs');drawPop()},popask:popAsk,
 bcopy:async()=>{const t=JSON.stringify({yds90:1,S});try{await navigator.clipboard.writeText(t);toast('Yedek panoya kopyalandı')}catch{const b=$('#btx');b.closest('details').open=true;b.value=t;b.select();toast('Metni buradan elle kopyala')}},
 bdl:()=>saveFile({filename:'yds90-yedek-'+today()+'.json',data:JSON.stringify({yds90:1,S})}).then(()=>{lsSet('yedek',today());render()}).catch(()=>toast('Dosya kaydedilmedi')),
 bload:v=>{try{const o=JSON.parse(typeof v==='string'&&v?v:$('#btx').value);if(!o.yds90)throw 0;PARTS.forEach(p=>{if(o.S[p]){S[p]=mergePart(p,o.S[p],S[p]);save(p)}});toast('Yedek yüklendi');render()}catch{toast('Bu metin bir yedeğe benzemiyor')}},
 reset:()=>ask('İlerlemeyi sıfırla','Çözdüğün sorular, kelime kartları, denemeler ve kendi kelimelerin silinir. Bu işlem geri alınamaz.','Hepsini sil',()=>{const n=Date.now();PARTS.forEach(p=>{S[p]=p==='prof'?{...DEF}:{};RZ[p]=n;save(p)});CU=null;VS=VT=null;lsSet('rz',RZ);SES=null;saveSes();UI.res=null;saveUI();location.hash='panel';render();toast('Sıfırlandı')},true)};
async function saveFile(f){if(DL)return DL.save({filename:f.filename,data:f.data});if(self.claude?.use)throw 0;const u=URL.createObjectURL(new Blob([f.data],{type:f.type||'application/json'})),a=document.createElement('a');a.href=u;a.download=f.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5e3)}
const rq=()=>{const p=UI.rp,qs=allQ().filter(q=>q.pid===p).map(q=>q.id);UI.rp=null;UI.rt=0;start({title:getP(p).title,qids:qs,key:UI.rk||''})};
function setDist(k,n){n=Math.max(0,Math.min(TYPES[k].N,n));if(UI.ed==='have')prof({have:{...S.prof.have,[k]:n}});else prof({want:{...wantOf(),[k]:Math.max(n,S.prof.have[k])}});render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f)f(b.dataset.v,b)});
document.addEventListener('change',e=>{const t=e.target,s=t.dataset.s;if(t.id==='bfile'&&t.files[0]){t.files[0].text().then(x=>A.bload(x));return}
  if(!s)return;const v=t.value;if(s==='p-ex'){const x=EXAMS.find(x=>x.id===v);prof({ex:v,...(x?{date:x.d}:{})})}else if(s==='p-date'){if(v)prof({date:v,ex:EXAMS.find(x=>x.d===v)?.id||'Özel tarih'})}else if(s==='p-goal'){const n=+v;if(n>=50&&n<=100)prof({goal:n,want:{}})}else if(s==='p-hr')prof({hr:v||'20:00'});else if(s.startsWith('p-wd')){const w=(S.prof.wd||DEF.wd).slice();w[+s[4]]=+v;if(!w.some(Boolean))toast('En az bir çalışma günü gerekli');else prof({wd:w})}else if(s==='p-nw')prof({nw:+v});
  else if(s.startsWith('ai-'))UI.ai[s.slice(3)]=v;else UI[s]=v;saveUI();if(s==='theme')setTheme();
  if(/^p-(ex|date|wd)/.test(s)&&S.plan[today()])makeToday(minOf(today())||S.plan[today()].m);render()});
document.addEventListener('input',e=>{const i=e.target.dataset.i;if(!i)return;if(i==='cuo'){if(CU)CU.o=e.target.value;return}if(i==='dnote'){const d=today();S.note[d]={...S.note[d],x:e.target.value,t:Date.now()};save('note');return}if(i==='ai-topic')UI.ai.topic=e.target.value;else UI[i]=e.target.value;saveUI();
  if(i==='vq'){UI.vp=40;const p=e.target.selectionStart;render();const q=$('#vq');q.focus({preventScroll:true});q.setSelectionRange(p,p)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;if(f==='addw'){const w=$('#aw').value.trim(),t=$('#at').value.trim();if(!w||!t)return toast('İngilizce ve Türkçe karşılık gerekli');addMy(w,t,'',$('#ae').value.trim());render();['aw','at','ae'].forEach(i=>$('#'+i).value='');toast(w+' eklendi')}
  if(f==='ask'){sendAsk($('#askt').value.trim())}if(f==='chat'){const t=$('#cht').value.trim();chat(t)}if(f==='popf'){const t=$('#popt').value.trim();if(t){addMy(SEL.t.toLowerCase(),t,'',SEL.ctx);$('#pop').hidden=true;toast('Kartlarına eklendi')}}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#dlg').open)return;const k=e.key.toLowerCase(),r=route(),btn=e.target.tagName==='BUTTON'||e.target.tagName==='A'||e.target.tagName==='SUMMARY';
  if(e.key==='Escape')$('#pop').hidden=true;
  const n='12345'.indexOf(k)>=0&&k?+k-1:'abcde'.indexOf(k);
  if(r==='soru'&&SES&&!SES.pause){if(n>=0&&k.length===1)choose(n);else if(k==='arrowright'||(k==='enter'&&!btn))nextQ();else if(k==='arrowleft')go(SES.i-1);else if(k==='f'&&SES.mode!=='review')A.flag();else return;e.preventDefault()}
  else if(r==='kelime'&&VS&&VS.ids[VS.i]){if((k===' '||k==='enter')&&!btn)A.flip();else if(VS.flip&&'1234'.includes(k)&&k.length===1)grade(+k-1);else return;e.preventDefault()}
  else if(r==='kelime'&&VT&&VT.items[VT.i]){if(VT.pick==null&&n>=0&&k.length===1)vtPick(n);else if(VT.pick!=null&&(k==='arrowright'||(k==='enter'&&!btn)))A.vtn();else return;e.preventDefault()}});
document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(onSel,350)});
// İpucu balonu
const tip=$('#tip');const showTip=e=>{const t=e.target.closest?.('[data-tip]');if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;tip.style.left=Math.min(e.clientX+12,innerWidth-tip.offsetWidth-10)+'px';tip.style.top=Math.max(8,e.clientY-tip.offsetHeight-10)+'px'};
document.addEventListener('pointermove',showTip);document.addEventListener('pointerdown',showTip);
addEventListener('visibilitychange',()=>{if(document.hidden){if(SES)saveSes();flush()}});
// ---- Açılış
if(SES&&(!SES.qids||!SES.qids.every(getQ)))SES=null;
setTheme();render();
navigator.storage?.persist?.().catch(()=>{});
let lastDay=today();setInterval(()=>{if(today()!==lastDay){lastDay=today();soft()}},30000);
const hot=self.claude?.hot;
hot?.snapshot?.(()=>({f:[...document.querySelectorAll('#app input[id],#app textarea[id]')].filter(e=>e.type!=='checkbox').map(e=>[e.id,e.value])}));
hot?.ready?.(d=>d?.f?.forEach(([i,v])=>{const e=document.getElementById(i);if(e&&v)e.value=v}));
if(self.claude?.use){
  claude.use('sample').then(s=>{SAMPLE=s;if(s)soft()}).catch(()=>{});
  claude.use('tts').then(t=>{TTS=t;if(t)soft()}).catch(()=>{});
  claude.use('downloads').then(d=>{DL=d}).catch(()=>{});
  startSync().catch(()=>{SYNC='err';syncLabel()});
}
