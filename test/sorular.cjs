// Soru bankası ve cümle dosyasının yapı denetimi: node test/sorular.cjs
const fs=require('fs'),path=require('path'),d=path.join(__dirname,'../src/');const {parseBank}=require(d+'parse.js');
const {Q,P}=parseBank(['m1','m2','m3','m4','x1','x2','x3'].map(f=>fs.readFileSync(d+'q_'+f+'.txt','utf8')).join('\n\n'));
const PLAN={voc:6,grm:10,clz:10,sc:10,tr:6,rd:20,dlg:5,rst:4,pc:4,irr:5};let hata=0;const bad=(...a)=>{hata++;console.log('HATA',...a)};const by={},pos=[0,0,0,0,0];
for(const q of Q){(by[q.set]=by[q.set]||{})[q.type]=(by[q.set][q.type]||0)+1;pos[q.ans]++;if(q.opts.length!==5||q.ans<0||new Set(q.opts).size<5||q.opts.some(o=>!o))bad('şıklar',q.id);if(!q.exp)bad('açıklama yok',q.id);if(q.type==='grm'&&!q.tag)bad('konu etiketi yok',q.id);if(['rd','clz'].includes(q.type)&&!P[q.pid])bad('parça yok',q.id);if(q.type==='clz'&&!P[q.pid].text.includes('{'+q.blank+'}'))bad('boşluk yok',q.id)}
for(const m of['m1','m2','m3','m4'])for(const k in PLAN)if(by[m]?.[k]!==PLAN[k])bad(m,k,by[m]?.[k],'olmalı',PLAN[k]);
if(new Set(Q.map(q=>q.id)).size!==Q.length)bad('yinelenen kimlik');
const S=fs.readFileSync(d+'s.txt','utf8').trim().split('\n');S.forEach((l,i)=>{const f=l.split('|');if(f.length!==4||(f[0].match(/\*/g)||[]).length!==2)bad('cümle',i+1)});
console.log(Q.length,'soru,',Object.keys(P).length,'parça,',S.length,'cümle; doğru şık dağılımı',pos.join('/'),JSON.stringify(by));process.exit(hata?1:0);
