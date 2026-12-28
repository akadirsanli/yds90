// ---- Kelime çalışması: kartlar (aralıklı tekrar), test, liste
let VS=null,VT=null;
function startCards(ds,key,lim){const due=shuffled(dueWords(ds)),nw=shuffled(newWords(ds)).slice(0,lim!=null?Math.min(lim,newLeft()):newLeft());let ids=due.concat(nw).map(w=>w.id);if(key&&!ids.length){setDone(today(),key,1);toast('Bugünlük kart kalmadı');return render()}
  if(!ids.length)ids=shuffled(newWords(ds)).slice(0,10).map(w=>w.id);
  if(!ids.length){toast('Bu destede bugünlük kart kalmadı');return}
  VS={ids:ids.slice(0,60),i:0,flip:false,ok:0,bad:0,key};VT=null;location.hash==='#kelime'?render():location.hash='kelime'}
function grade(g){const id=VS.ids[VS.i];gradeWord(id,g);if(g===0){VS.bad++;VS.ids.splice(Math.min(VS.ids.length,VS.i+5),0,id)}else VS.ok++;VS.i++;VS.flip=false;if(VS.i>=VS.ids.length&&VS.key)setDone(today(),VS.key,1);render()}
const toks=s=>(s||'').toLowerCase().split(/[,;]/).map(x=>x.trim()).filter(Boolean);
const clash=(a,b)=>{const A=toks(a.syn).concat(toks(a.w)),B=toks(b.syn).concat(toks(b.w)),TA=toks(a.tr),TB=toks(b.tr);return A.some(x=>B.includes(x))||TA.some(x=>TB.some(y=>x===y||x.includes(y)||y.includes(x)))};
const others=(w,n=4)=>{const out=[];for(const c of shuffled(allWords().filter(x=>x.deck===w.deck&&x.id!==w.id))){if(out.length>=n)break;if(!clash(w,c)&&!out.some(o=>clash(o,c)))out.push(c)}return out};
function blankEx(w){const b=w.w.replace(/\s*\(.*\)/,'').toLowerCase(),e=w.ex;for(const st of[b,b.replace(/[ey]$/,''),b.slice(0,Math.max(4,b.length-2))]){if(st.length<3)continue;const m=e.match(new RegExp('\\b'+st.replace(/[^a-z ]/g,'.')+'[a-z]*','i'));if(m)return e.replace(m[0],'----')}return null}
const PREPS=['to','of','for','with','from','in','on','by','about','at','over','towards'];
const PX={'compare sth':['to'],'replace X':['by'],'attitude':['to','about'],'essential':['for'],'reduction':['of'],'increase':['of','from'],'decrease':['of'],'solution':['for'],'concerned':['by','with','for','over','at'],'apply':['to'],'impact':['of'],'based':['in'],'threat':['for'],'agree':['about','on','to'],'lack':['in'],'satisfied':['by'],'reason':['of'],'emphasis':['to'],'critical':['to','for'],'famous':['in'],'cope':['in'],'specialise':['on'],'obsessed':['by'],'result':['in','from'],'dependent':['of'],'substitute X':['with']};
function mkItem(w){
  const mk=(q,right,wr,sub)=>{const o=shuffled([right,...wr]);return{id:w.id,q,sub,opts:o,ans:o.indexOf(right)}};
  if(w.deck==='e'){const bad=PX[w.base]||[];const re=new RegExp('\\b'+w.prep+'\\b');return mk(w.ex.replace(re,'----'),w.prep,shuffled(PREPS.filter(p=>p!==w.prep&&!bad.includes(p))).slice(0,4),w.tr)}
  if(w.deck==='c'){if(Math.random()<.45)return mk(w.w,FOL[w.fol],Object.values(FOL).filter(x=>x!==FOL[w.fol]),'Ardından ne gelir?');
    const c=shuffled(WORDS.filter(x=>x.deck==='c'&&x.fn!==w.fn)),seen=new Set(),wr=[];for(const x of c){if(wr.length>=4)break;if(!seen.has(x.tr)&&x.tr!==w.tr&&!clash(w,x)){seen.add(x.tr);wr.push(x.tr)}}return mk(w.w,w.tr,wr,'Anlamı hangisi?')}
  const ot=others(w);if(ot.length<4)return null;const r=Math.random(),b=blankEx(w);
  if(b&&r<.4)return mk(b,w.w,ot.map(x=>x.w),w.tr);
  if(w.syn&&r<.7&&ot.every(x=>x.syn))return mk(w.w,w.syn,ot.map(x=>x.syn),'Yakın anlamlısı hangisi?');
  return mk(w.w,w.tr,ot.map(x=>x.tr),'Anlamı hangisi?')}
function startTest(ds,n=15,o={}){const pool=allWords().filter(w=>ds.includes(w.deck)&&(!o.fn||w.fn===o.fn));const seen=shuffled(pool.filter(w=>S.srs[w.id])).sort((a,b)=>S.srs[a.id].b-S.srs[b.id].b),fresh=shuffled(pool.filter(w=>!S.srs[w.id]));
  const items=shuffled(seen.slice(0,Math.ceil(n*.6)).concat(fresh)).length?seen.slice(0,Math.ceil(n*.6)).concat(fresh).slice(0,n).map(mkItem).filter(Boolean):[];
  if(!items.length){toast('Test için yeterli kelime yok');return}VT={items:shuffled(items),i:0,pick:null,ok:0,ds,n,o};VS=null;location.hash==='#kelime'?render():location.hash='kelime'}
function vtPick(j){const t=VT.items[VT.i];if(VT.pick!=null)return;VT.pick=j;const ok=j===t.ans;if(ok)VT.ok++;gradeWord(t.id,ok?2:0);render()}
function vCards(){const id=VS.ids[VS.i];
  if(!id)return`<section class="form"><div class="wrap band stackv"><h1>Kartlar bitti</h1><p>${VS.ok} kart bildin, ${VS.bad} kez tekrar istedin. Bilemediklerin yarın yine gelecek.</p>${nextStep(VS.key)}<div class="row"><button class="btn pri" data-a="vstop">Kelime sayfasına dön</button><button class="btn" data-a="vtest" data-v="all">Test çöz</button></div></div></section>`;
  const w=getW(id),s=S.srs[id];if(!w){VS.i++;return vCards()}
  const nx=g=>g===0?'birazdan':g===1?'yarın':STEP[Math.min(STEP.length-1,(s?.b||0)+(g===3?2:1))]+' gün';
  return`<section class="form"><div class="wrap band"><div class="stackv" style="max-width:680px;margin-inline:auto"><div class="row between"><span class="mut num">${VS.i+1} / ${VS.ids.length} · ${DECKS[w.deck]}${s?'':' · yeni'}</span><button class="btn quiet sml" data-a="vstop">Bitir</button></div>
  <button class="card" data-a="flip" id="card" aria-live="polite"><span class="w">${esc(w.w)}</span><span class="mut">${esc(w.deck==='c'?w.fn+' · '+FOL[w.fol]:w.pos)}</span>${VS.flip?`<span class="tr">${esc(w.tr)}</span>${w.syn?`<span>${esc(w.syn)}</span>`:''}<span class="en">${esc(w.ex)}</span>`:'<span class="mut sm">Anlamı görmek için dokun ya da boşluk tuşuna bas</span>'}</button>
  ${VS.flip?`<div class="grade">${['Bilmedim','Zorlandım','Bildim','Çok kolay'].map((t,g)=>`<button class="btn ${g===2?'pri':''}" data-a="grade" data-v="${g}">${t}<small>${nx(g)}</small></button>`).join('')}</div>`:''}
  <div class="row">${spk(w.w)}${VS.flip&&w.ex?spk(w.ex,'Örneği dinle'):''}</div></div></div></section>`}
function vTest(){const t=VT.items[VT.i];
  if(!t)return`<section class="form"><div class="wrap band stackv"><h1>${VT.ok} / ${VT.items.length} doğru</h1><p>Yanlışların kart destesinde öne alındı.</p>${nextStep(VT.o?.key)}<div class="row"><button class="btn pri" data-a="vagain">Yeni test</button><button class="btn" data-a="vstop">Kelime sayfasına dön</button></div></div></section>`;
  const w=getW(t.id),d=VT.pick!=null,enOpt=/^[\x00-\x7f]*$/.test(t.opts.join(''));
  return`<div class="wrap band"><div class="play one"><div class="stackv"><div class="row between"><span class="mut num">${VT.i+1} / ${VT.items.length}</span><button class="btn quiet sml" data-a="vstop">Bitir</button></div>
  <div><p class="stem en">${esc(t.q)}</p><p class="mut">${esc(t.sub)}</p></div>
  <div class="opts">${t.opts.map((o,j)=>`<div class="opt ${d?(j===t.ans?'ok':j===VT.pick?'no':''):''}"><button class="pick" id="t${j}" data-a="vt" data-v="${j}"><span class="let">${LET[j]}</span><span class="${enOpt?'en':''}">${esc(o)}</span></button></div>`).join('')}</div>
  ${d?`<div class="exp"><p><b>${esc(w.w)}</b>: ${esc(w.tr)}${w.syn?' · '+esc(w.syn):''}</p><p class="en">${esc(w.ex)}</p></div><div><button class="btn pri" data-a="vtn" id="next">Sonraki</button></div>`:''}</div></div></div>`}
function vVocab(){if(VS)return vCards();if(VT)return vTest();
  const ds=UI.vd==='all'?Object.keys(DECKS):[UI.vd],due=dueWords(ds).length,nw=newWords(ds).length,all=allWords().filter(w=>ds.includes(w.deck)),known=all.filter(w=>(S.srs[w.id]?.b||0)>=4).length;
  const f=(UI.vq||'').toLocaleLowerCase('tr'),st=UI.vs||'all';
  const list=all.filter(w=>(!f||(w.w+' '+w.tr+' '+w.syn).toLocaleLowerCase('tr').includes(f))&&(st==='all'||(st==='new'?!S.srs[w.id]:st==='hard'?S.srs[w.id]&&S.srs[w.id].b<=1:(S.srs[w.id]?.b||0)>=4)));
  const pg=UI.vp||40;
  return`<section class="form"><div class="wrap band hero"><div class="stackv"><h1>${due?`${due} kartın tekrar günü geldi`:nw?'Yeni kelimeye hazırsın':'Bu deste tamam'}</h1><p>${all.length} kelime, ${known} tanesi kalıcı hafızada. Bugün ${newLeft()} yeni kelime hakkın var.</p>
   <div class="row"><button class="btn pri" data-a="vcards">Kartlara başla</button><button class="btn" data-a="vtest" data-v="${UI.vd}">15 soruluk test</button></div></div>
   <div class="panel stackv" style="gap:12px"><div class="chips">${[['all','Hepsi'],...Object.entries(DECKS)].map(([k,n])=>`<button class="chip" data-a="vd" data-v="${k}" aria-pressed="${UI.vd===k}">${n}</button>`).join('')}</div>
   <div class="bars">${Object.keys(DECKS).filter(k=>k!=='my'||myWords().length).map(k=>{const a=allWords().filter(w=>w.deck===k),l=a.filter(w=>S.srs[w.id]).length;return barRow(DECKS[k],l/Math.max(1,a.length),null,`${l}/${a.length}`,`${DECKS[k]}: ${l} kelimeye başladın, ${a.length} toplam`)}).join('')}</div></div></div></section>
  <section class="wrap band stackv"><h2>Kendi kelimeni ekle</h2><form class="grid2" data-f="addw" style="align-items:end"><label>İngilizce<input type="text" id="aw" autocomplete="off" autocapitalize="off"></label><label>Türkçe<input type="text" id="at" autocomplete="off"></label><label>Örnek cümle (isteğe bağlı)<input type="text" id="ae" autocomplete="off"></label><div class="row"><button class="btn pri">Ekle</button>${SAMPLE?'<button type="button" class="btn" data-a="fillw">Claude doldursun</button>':''}</div></form>
   <p class="mut sm">Soru çözerken metindeki bir sözcüğü seçersen anlamı açılır ve buraya eklenebilir.</p></section>
  <section class="wrap band stackv" style="padding-top:0"><h2>Liste</h2><div class="row"><input type="search" id="vq" data-i="vq" placeholder="Kelime, anlam ya da eş anlamlı ara" value="${esc(UI.vq||'')}" style="flex:1 1 240px;width:auto" aria-label="Listede ara"><div class="chips">${[['all','Hepsi'],['new','Yeni'],['hard','Zor'],['ok','Bilinen']].map(([k,n])=>`<button class="chip" data-a="vs" data-v="${k}" aria-pressed="${st===k}">${n}</button>`).join('')}</div></div>
   <div id="vlist">${wordTable(list,pg)}</div></section>`}
const wordTable=(l,pg)=>`<p class="mut sm num" style="margin-bottom:6px">${l.length} kelime</p><table class="stack"><thead><tr><th>Kelime</th><th>Anlam</th><th>Yakın anlam</th><th>Örnek</th><th></th></tr></thead><tbody>${l.slice(0,pg).map(w=>`<tr><td><b>${esc(w.w)}</b></td><td>${esc(w.tr)}</td><td class="mut">${esc(w.syn||(w.deck==='c'?w.fn+', '+FOL[w.fol]:''))}</td><td class="en" style="font-size:16px">${esc(w.ex)}</td><td>${w.deck==='my'?`<button class="btn quiet sml" data-a="delw" data-v="${esc(w.w)}">Sil</button>`:''}</td></tr>`).join('')}</tbody></table>${l.length>pg?`<div style="margin-top:14px"><button class="btn" data-a="vmore">Devamını göster</button></div>`:''}`;

// ---- Bağlaçlar
function vConn(){const fs=[...new Set(WORDS.filter(w=>w.deck==='c').map(w=>w.fn))],f=UI.cf||'all',o=UI.co||'all';
  const l=WORDS.filter(w=>w.deck==='c'&&(f==='all'||w.fn===f)&&(o==='all'||w.fol===o));
  return`<section class="form"><div class="wrap band hero"><div class="stackv"><h1>Bağlaçta iki soru: ne anlatıyor, ardından ne geliyor?</h1><div class="row"><button class="btn pri" data-a="vtest" data-v="c">Bağlaç testi</button><button class="btn" data-a="tag" data-v="conn">Sınav tipi sorular</button></div></div>
  <div class="panel stackv" style="gap:14px">${[['Although / whereas / now that','C','the ice melted, ...'],['Despite / owing to / given','N','the melting ice, ...'],['...; however, / therefore,','A','the ice melted.'],['in order to / so as to','V','melt the ice']].map(([a,k,b])=>`<div class="row" style="gap:6px 12px"><b style="flex:1 1 200px">${a}</b><span style="flex:1 1 200px"><b class="sm" style="color:var(--rose)">${FOL[k]}</b><br><span class="en" style="font-size:16px">${b}</span></span></div>`).join('')}</div></div></section>
  <section class="wrap band stackv"><div class="chips">${['all',...fs].map(k=>`<button class="chip" data-a="cf" data-v="${k}" aria-pressed="${f===k}">${k==='all'?'Tüm anlamlar':k}</button>`).join('')}</div><div class="chips">${['all',...Object.keys(FOL)].map(k=>`<button class="chip" data-a="co" data-v="${k}" aria-pressed="${o===k}">${k==='all'?'Tüm yapılar':FOL[k]}</button>`).join('')}</div>
  <table class="stack"><thead><tr><th>Bağlaç</th><th>Anlam</th><th>Ardından</th><th>Örnek</th></tr></thead><tbody>${l.map(w=>`<tr><td><b>${esc(w.w)}</b></td><td>${esc(w.tr)}</td><td class="mut">${w.fn} · ${FOL[w.fol]}</td><td class="en" style="font-size:16px">${esc(w.ex)}</td></tr>`).join('')||'<tr><td>Bu birleşimde bağlaç yok.</td></tr>'}</tbody></table></section>`}
