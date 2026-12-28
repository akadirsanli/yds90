// ---- Soru bankası biçimini okur (q_*.txt). Doğru şık dosyada hep ilk sıradadır; yeri burada, kimliğe göre sabit biçimde karıştırılır.
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(arr,r=Math.random){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ROM=['I','II','III','IV','V'];
function parseBank(txt){
  const Q=[],P={},cnt={};let set='',type='',pas=null,inPas=false,q=null;
  const place=(k,i)=>{const r=rng(hash('pos'+k));let seq=[];while(seq.length<=i)seq=seq.concat(shuffled([0,1,2,3,4],r));return seq[i]};
  const flush=()=>{if(!q)return;const k=set+'-'+type,i=cnt[k]=(cnt[k]||0)+1;q.id=k+'-'+i;
    if(type==='irr'){q.opts=ROM.slice();q.ans=ROM.indexOf(q.key)}
    else{const d=shuffled(q.wrong,rng(hash(q.id)));q.ans=place(k,i-1);d.splice(q.ans,0,q.key);q.opts=d}
    delete q.key;delete q.wrong;Q.push(q);q=null};
  for(const raw of txt.split('\n')){
    const l=raw.trimEnd();
    if(l.startsWith('@set ')){flush();set=l.slice(5);pas=null;continue}
    if(l.startsWith('@type ')){flush();type=l.slice(6);pas=null;continue}
    if(l.startsWith('@passage ')){flush();const m=l.slice(9).match(/^(\w+) (.*)$/);type=m[1];const n=cnt['p'+set+type]=(cnt['p'+set+type]||0)+1;
      pas={id:'p-'+set+'-'+type+'-'+n,set,type,title:m[2],text:''};P[pas.id]=pas;inPas=true;continue}
    if(l==='@end'){inPas=false;continue}
    if(inPas){pas.text+=(pas.text?'\n':'')+l;continue}
    if(!l){flush();continue}
    let m=l.match(/^\[(\d)\] (.*)$/);
    if(m){flush();q={id:'',set,type,lvl:+m[1],stem:m[2],key:'',wrong:[],exp:'',tag:''};if(pas)q.pid=pas.id;if(type==='clz')q.blank=+m[2];continue}
    if(!q)continue;
    if(l.startsWith('= '))q.key=l.slice(2);
    else if(l.startsWith('- '))q.wrong.push(l.slice(2));
    else if(l.startsWith('! '))q.exp=l.slice(2);
    else if(l.startsWith('# '))q.tag=l.slice(2);
    else q.stem+='\n'+l;
  }
  flush();return{Q,P}}
if(typeof module!=='undefined')module.exports={parseBank,hash,rng,shuffled};
