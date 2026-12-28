// ---- Araçlar
const $=(s,r=document)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(n,d=1)=>Number(n).toLocaleString('tr-TR',{maximumFractionDigits:d});
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=fromKey(k);d.setDate(d.getDate()+n);return dkey(d)};
const dayDiff=(a,b)=>Math.round((fromKey(b)-fromKey(a))/864e5);
const dfmt=(k,o={day:'numeric',month:'long'})=>fromKey(k).toLocaleDateString('tr-TR',o);
const mmss=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600);return(h?h+':':'')+pad(Math.floor(s%3600/60))+':'+pad(s%60)};
const txt=id=>$('#'+id).textContent.trim();
const LET='ABCDE';

// ---- Sınavın yapısı: adet, soru başına hedef süre (sn), 82,5'lik varsayılan başlangıç dağılımı
const TYPES={
 voc:{n:'Kelime',N:6,sec:45,h:5,ins:'Boşluğa uygun düşen sözcük ya da ifadeyi bulun.'},
 grm:{n:'Dil bilgisi',N:10,sec:50,h:8,ins:'Boşluklara uygun düşen yapıyı bulun.'},
 clz:{n:'Cloze test',N:10,sec:60,h:8,ins:'Parçada numaralanmış boşluğa uygun düşen seçeneği bulun.'},
 sc:{n:'Cümle tamamlama',N:10,sec:75,h:8,ins:'Verilen cümleyi uygun şekilde tamamlayan ifadeyi bulun.'},
 tr:{n:'Çeviri',N:6,sec:90,h:5,ins:'Verilen cümleye anlamca en yakın çeviriyi bulun.'},
 rd:{n:'Okuma',N:20,sec:160,h:17,ins:'Soruyu parçaya göre cevaplayın.'},
 dlg:{n:'Diyalog',N:5,sec:80,h:5,ins:'Karşılıklı konuşmanın boş bırakılan kısmını tamamlayın.'},
 rst:{n:'Yakın anlam',N:4,sec:100,h:3,ins:'Verilen cümleye anlamca en yakın cümleyi bulun.'},
 pc:{n:'Paragraf tamamlama',N:4,sec:120,h:3,ins:'Paragrafta boş bırakılan yere anlam bütünlüğünü sağlayan cümleyi bulun.'},
 irr:{n:'Anlamı bozan cümle',N:5,sec:100,h:4,ins:'Cümleler sırasıyla okunduğunda parçanın anlam bütünlüğünü bozan cümleyi bulun.'}};
const TK=Object.keys(TYPES);
const REASON={kel:'Kelimeyi bilmiyordum',yap:'Yapıyı kaçırdım',cel:'Çeldiriciye düştüm',dik:'Dikkatsizlik',sur:'Acele ettim'};
const EXAMS=[
 {id:'2027-YDS/1',d:'2027-03-28',m:[['2027-02-03','2027-02-11','Başvuru'],['2027-02-18','2027-02-18','Geç başvuru'],['2027-04-21','2027-04-21','Sonuç (planlanan)']]},
 {id:'2027-YDS/2',d:'2027-11-21',m:[['2027-10-05','2027-10-13','Başvuru'],['2027-10-20','2027-10-20','Geç başvuru'],['2027-12-10','2027-12-10','Sonuç (planlanan)']]},
 {id:'e-YDS 16 Ocak',d:'2027-01-16',m:[['2027-01-04','2027-01-07','Başvuru']]},{id:'e-YDS 6 Şubat',d:'2027-02-06',m:[]},{id:'e-YDS 24 Nisan',d:'2027-04-24',m:[]},{id:'e-YDS 26 Haziran',d:'2027-06-26',m:[]},
 {id:'e-YDS 21 Ağustos',d:'2027-08-21',m:[]},{id:'e-YDS 25 Eylül',d:'2027-09-25',m:[]},{id:'e-YDS 16 Ekim',d:'2027-10-16',m:[]},{id:'e-YDS 18 Aralık',d:'2027-12-18',m:[]}];

// ---- Veri
const BANK=parseBank(txt('d-q'));
const QM={};BANK.Q.forEach(q=>QM[q.id]=q);
const lines=id=>txt(id).split('\n').map(l=>l.split('|'));
const WORDS=[];
[['v','w-verbs','fiil'],['n','w-nouns','isim'],['a','w-adj','sıfat / zarf'],['p','w-phr','phrasal verb']].forEach(([k,f,pos])=>lines(f).forEach(([w,t,s,e])=>WORDS.push({id:k+':'+w,deck:k,w,tr:t,syn:s,ex:e,pos})));
lines('w-prep').forEach(([w,p,t,e])=>WORDS.push({id:'e:'+w+' '+p,deck:'e',w:w+' '+p,base:w,prep:p,tr:t,syn:'',ex:e,pos:'edatlı kalıp'}));
lines('w-conn').forEach(([w,fn,fol,t,e])=>WORDS.push({id:'c:'+w,deck:'c',w,fn,fol,tr:t,syn:'',ex:e,pos:'bağlaç'}));
const WM={};WORDS.forEach(w=>WM[w.id]=w);
const DECKS={v:'Fiiller',n:'İsimler',a:'Sıfat ve zarflar',p:'Phrasal verbs',e:'Edatlı kalıplar',c:'Bağlaçlar',my:'Benim kelimelerim'};
const FOL={C:'+ cümle',N:'+ isim / Ving',A:'geçiş zarfı (iki cümle arası)',V:'+ V1'};
const GR=[];let gcur;
txt('d-g').split('\n').forEach(l=>{if(l.startsWith('## ')){const[id,t]=l.slice(3).split('|');GR.push(gcur={id,t,s:'',r:[],x:[]})}else if(l.startsWith('> '))gcur.s=l.slice(2);else if(l.startsWith('- '))gcur.r.push(l.slice(2).split(' || '));else if(l.startsWith('! '))gcur.x.push(l.slice(2))});
const TAGN=Object.fromEntries(GR.map(g=>[g.id,g.t]));TAGN.caus='Ettirgen yapı';
const TAC=Object.fromEntries(lines('d-tac').map(([k,...a])=>[k,a]));

// ---- Durum: her parça ayrı saklanır ve kayıt bazında birleştirilir
const PARTS=['prof','ans','srs','days','exams','my','ai','done','read','plan','cum','gra','bag','note'];
const LS='yds90.';
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(LS+k))}catch{return null}};
const lsSet=(k,v)=>{try{v==null?localStorage.removeItem(LS+k):localStorage.setItem(LS+k,JSON.stringify(v));return true}catch{return false}};
const DEF={ex:'2027-YDS/1',date:'2027-03-28',wd:[60,60,60,60,60,120,60],nw:15,goal:90,have:Object.fromEntries(TK.map(k=>[k,TYPES[k].h])),want:{},u:0};
const S={},RZ=lsGet('rz')||{};
PARTS.forEach(p=>S[p]=lsGet(p)||{});
S.prof={...DEF,...S.prof};
let DEV=lsGet('dev');if(!DEV){DEV=Math.random().toString(36).slice(2,8);lsSet('dev',DEV)}
const MERGE={
 prof:(r,l)=>(l.u||0)>(r.u||0)?l:{...DEF,...r},
 byT:(r,l)=>{const o={...r};for(const k in l)if(!o[k]||(l[k].t||0)>(o[k].t||0))o[k]=l[k];return o},
 days:(r,l)=>{const o={...r};for(const d in l){o[d]={...(o[d]||{})};for(const v in l[d]){const a=o[d][v],b=l[d][v];if(!a||(b.q+b.w+b.s)>(a.q+a.w+a.s))o[d][v]=b}}return o},
 done:(r,l)=>{const o={...r};for(const d in l){o[d]={...(o[d]||{})};for(const k in l[d])if(Math.abs(l[d][k])>Math.abs(o[d][k]||0))o[d][k]=l[d][k]}return o}};
const mergePart=(p,r,l)=>(MERGE[p]||MERGE.byT)(r,l);
const dirty={},ready={},busy={};let docs=null,flushT;
function save(p){lsSet(p,S[p]);dirty[p]=1;clearTimeout(flushT);flushT=setTimeout(flush,2500)}
async function flush(){if(!docs)return;for(const p of PARTS){if(!dirty[p]||!ready[p]||busy[p])continue;busy[p]=1;delete dirty[p];
  try{await docs[p].set({rz:RZ[p]||0,d:JSON.parse(JSON.stringify(S[p]))});SYNC='all'}catch(e){dirty[p]=1;SYNC='err'}finally{busy[p]=0}}
  syncLabel()}
let SYNC='dev';
function syncLabel(){const e=$('#sync');if(e)e.textContent=SYNC==='all'?'İlerlemen hesabına kaydediliyor, her cihazda aynı.':SYNC==='err'?'Hesaba kayıt şu an yapılamıyor; ilerleme bu cihazda duruyor.':'İlerlemen bu tarayıcıda saklanıyor.'}
async function startSync(){
  if(!window.claude?.use)return;
  const[user,db]=await Promise.all([claude.use('user').catch(()=>null),claude.use('db').catch(()=>null)]);
  if(!user||!db)return;const uid=await user.id();if(!uid)return;
  docs={};for(const p of PARTS)docs[p]=db.doc('data/users/'+uid+'/'+p);
  for(const p of PARTS)docs[p].onSnapshot(sn=>{
    if(sn.metadata.fromCache||sn.metadata.hasPendingWrites)return;
    ready[p]=1;SYNC='all';
    if(!sn.exists){if(p==='prof'?S.prof.u:Object.keys(S[p]).length){dirty[p]=1;clearTimeout(flushT);flushT=setTimeout(flush,800)}syncLabel();return}
    const b=JSON.parse(JSON.stringify(sn.data())),rz=b.rz||0,lz=RZ[p]||0,was=JSON.stringify(S[p]);
    if(rz>lz){S[p]=p==='prof'?{...DEF,...b.d}:b.d;RZ[p]=rz;lsSet('rz',RZ)}else if(rz<lz){dirty[p]=1}else S[p]=mergePart(p,b.d,S[p]);
    lsSet(p,S[p]);const now=JSON.stringify(S[p]);
    if(now!==JSON.stringify(b.d)||dirty[p]){dirty[p]=1;clearTimeout(flushT);flushT=setTimeout(flush,800)}
    if(now!==was)soft();syncLabel();
  },()=>{SYNC='err';syncLabel()})}

// ---- Günlük sayaçlar
const today=()=>dkey();
function bump(o){const d=today();const D=S.days[d]=S.days[d]||{},m=D[DEV]=D[DEV]||{q:0,c:0,w:0,s:0,nw:0};for(const k in o)m[k]=(m[k]||0)+o[k];save('days')}
function dayTot(d){const o={q:0,c:0,w:0,s:0,nw:0};for(const v of Object.values(S.days[d]||{}))for(const k in o)o[k]+=v[k]||0;return o}
function streak(){let k=today(),n=0;const has=d=>{const t=dayTot(d);return t.q+t.w>0};if(!has(k))k=addDays(k,-1);while(has(k)){n++;k=addDays(k,-1)}return n}
const isDone=(d,k)=>(S.done[d]?.[k]||0)>0;
function setDone(d,k,v){(S.done[d]=S.done[d]||{})[k]=(v?1:-1)*Date.now();save('done')}
function prof(o){Object.assign(S.prof,o,{u:Date.now()});save('prof')}

// ---- Soru havuzu
const getQ=id=>QM[id]||S.ai[id];
const getP=id=>BANK.P[id]||S.ai[id];
const mockDone=set=>Object.values(S.exams).some(e=>e.kind===set);
const openSet=s=>!/^m\d$/.test(s)||mockDone(s);
const allQ=()=>BANK.Q.filter(q=>openSet(q.set)).concat(Object.values(S.ai).filter(q=>q.type&&!q.pas&&!q.x));
const haveSum=()=>TK.reduce((a,k)=>a+(S.prof.have[k]??TYPES[k].h),0);
const goalN=()=>Math.min(80,Math.ceil(S.prof.goal/1.25-1e-9));
function stat(type){let n=0,c=0,tot=0,sec=0;for(const id in S.ans){const q=getQ(id);if(!q||q.type!==type)continue;const a=S.ans[id];n++;c+=a.l;tot+=a.n;sec+=a.s||0}return{n,c,tot,sec:n?sec/n:0,acc:n?c/n:null}}
function accOf(type){const s=stat(type),p=(S.prof.have[type]??TYPES[type].h)/TYPES[type].N;return(s.c+6*p)/(s.n+6)}
// Hedefe giden artışı, kaybın en büyük olduğu tiplere tek tek dağıtır
function wantOf(){const h=S.prof.have,w={};TK.forEach(k=>w[k]=h[k]);let left=goalN()-haveSum();
  if(Object.keys(S.prof.want||{}).length)TK.forEach(k=>{const v=Math.max(h[k],S.prof.want[k]??h[k]);left-=v-h[k];w[k]=v});
  const got={};TK.forEach(k=>got[k]=w[k]-h[k]);
  while(left>0){const c=TK.filter(k=>w[k]<TYPES[k].N).sort((a,b)=>gainScore(b,w,got)-gainScore(a,w,got))[0];if(!c)break;w[c]++;got[c]++;left--}return w}
const gainScore=(k,w,got)=>TYPES[k].N*(1-accOf(k))-got[k]*1.6;
const weakTypes=()=>TK.slice().sort((a,b)=>TYPES[b].N*(1-accOf(b))-TYPES[a].N*(1-accOf(a)));
function projected(){const m=TK.filter(k=>stat(k).n>=8);if(m.length<4)return null;return TK.reduce((a,k)=>a+accOf(k)*TYPES[k].N,0)*1.25}
function pick({types=TK,tag=null,min=1,status='mix',count=10,src='all'}){
  const pool=allQ().filter(q=>types.includes(q.type)&&(!tag||q.tag===tag)&&q.lvl>=min&&(status!=='new'||!S.ans[q.id])&&(status!=='wrong'||S.ans[q.id]?.l===0)&&(src==='all'||(src==='ai')===(q.set==='ai')));
  const pr=q=>{const a=S.ans[q.id];return a?(a.l?2:1)+Math.min(.9,a.t/1e14):0};
  const G={};pool.forEach(q=>{const k=q.pid&&!tag?q.pid:q.id;(G[k]=G[k]||[]).push(q)});
  const gs=Object.values(G).map(g=>({g,p:Math.min(...g.map(pr))+Math.random()*.4})).sort((a,b)=>a.p-b.p);
  const perType={};const out=[];const lim=types.length>1?Math.ceil(count/types.length):count;
  for(const strict of[1,0])for(const x of gs){if(x.u||out.length>=count)continue;const t=x.g[0].type;if(strict&&(perType[t]||0)>=lim)continue;x.u=1;perType[t]=(perType[t]||0)+x.g.length;out.push(...x.g)}
  return out.map(q=>q.id)}
function blueprint(f){const out=[];for(const k of TK){const need=f[k];if(need)out.push(...pick({types:[k],count:need}).slice(0,need))}return out}
function record(id,ok,sec,reason){const a=S.ans[id]||{n:0,c:0,s:sec,b:0};a.s=a.n?Math.round((a.s*a.n+sec)/(a.n+1)):Math.round(sec);a.n++;a.c+=ok?1:0;
  if(!ok){a.b=0;a.d=addDays(today(),1);a.w=1}else if(a.w){a.b=(a.b||0)+1;a.d=addDays(today(),[1,3,7,21][Math.min(a.b,3)]);if(a.b>=3)a.w=0}
  a.l=ok?1:0;a.t=Date.now();if(reason)a.r=reason;S.ans[id]=a;save('ans');const h='h'+new Date().getHours();bump({q:1,c:ok?1:0,s:Math.round(sec),[h+'q']:1,[h+'c']:ok?1:0})}
const wrongDue=()=>Object.keys(S.ans).filter(id=>getQ(id)&&S.ans[id].w&&S.ans[id].d<=today());

// ---- Kelime aralıklı tekrar
const STEP=[0,1,3,7,14,30,60,120];
const myWords=()=>Object.values(S.my).filter(w=>!w.x).map(w=>({id:'my:'+w.w,deck:'my',w:w.w,tr:w.tr,syn:w.syn||'',ex:w.ex||'',pos:'kendi listem'}));
const allWords=()=>WORDS.concat(myWords());
const getW=id=>WM[id]||myWords().find(w=>w.id===id);
const newLeft=()=>Math.max(0,S.prof.nw-dayTot(today()).nw);
const dueWords=(ds=null)=>allWords().filter(w=>(!ds||ds.includes(w.deck))&&S.srs[w.id]&&S.srs[w.id].d<=today());
const newWords=(ds=null)=>allWords().filter(w=>(!ds||ds.includes(w.deck))&&!S.srs[w.id]);
function gradeWord(id,g){const o=S.srs[id],isNew=!o,s=o?{...o}:{b:0,n:0,c:0};s.n++;if(g>1)s.c++;
  if(g===0)s.b=0;else if(g===1)s.b=Math.max(1,s.b);else s.b=Math.min(STEP.length-1,s.b+(g===3?2:1));
  s.d=addDays(today(),g===1?1:STEP[s.b]);s.t=Date.now();S.srs[id]=s;save('srs');bump({w:1,nw:isNew?1:0})}

// ---- Bildirim ve pencere
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)}
function ask(title,body,yes,cb,red){const d=$('#dlg');d.innerHTML=`<div class="stackv"><h3>${esc(title)}</h3><p>${esc(body)}</p><div class="row"><button class="btn ${red?'red':'pri'}" id="dy">${esc(yes)}</button><button class="btn quiet" id="dn">Vazgeç</button></div></div>`;
  $('#dy').onclick=()=>{d.close();cb()};$('#dn').onclick=()=>d.close();d.showModal()}

// ---- Sesli okuma
let TTS=null;const canSpeak=()=>!!TTS||(!window.claude&&'speechSynthesis'in window);
function speak(t){t=t.replace(/ \+.*| \/.*|\(.*?\)/g,'').slice(0,1900);if(TTS)TTS.speak(t,{language:'en'}).catch(e=>{if(e?.code==='not_granted'){TTS=null;render()}});else if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.95;speechSynthesis.speak(u)}}
const spk=(t,l='Dinle')=>canSpeak()?`<button class="btn sml" data-a="speak" data-v="${esc(t)}">${l}</button>`:'';
