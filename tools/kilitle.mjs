// dist/uygulama.html dosyasını YDS_PAROLA ile şifreler ve yayınlanacak klasörü (dist/site) hazırlar.
// Kullanım: YDS_PAROLA='...' node tools/kilitle.mjs
import{readFileSync,writeFileSync,cpSync,rmSync}from'node:fs';import{gzipSync}from'node:zlib';import{webcrypto as c,createHash}from'node:crypto';
const P=(process.env.YDS_PAROLA||'').normalize('NFC').trim();
if(P.length<8){console.error('YDS_PAROLA bulunamadı ya da 8 karakterden kısa. GitHub: Settings > Secrets and variables > Actions > New repository secret, ad: YDS_PAROLA. Kilitsiz sayfa yayınlanmaz.');process.exit(1)}
const kok=new URL('..',import.meta.url),yol=p=>new URL(p,kok),b64=u=>Buffer.from(u).toString('base64');
const html=readFileSync(yol('dist/uygulama.html')),tur=600000;
// Tuz paroladan bağımsız ve sabittir; böylece yeni sürümde "bu cihazda hatırla" bozulmaz. Her yayında IV yenilenir.
const tuz=createHash('sha256').update('yds90-calisma-masasi/v1').digest().subarray(0,16),iv=c.getRandomValues(new Uint8Array(12));
const m=await c.subtle.importKey('raw',new TextEncoder().encode(P),'PBKDF2',false,['deriveBits']);
const k=await c.subtle.importKey('raw',await c.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:tuz,iterations:tur},m,256),'AES-GCM',false,['encrypt']);
const veri=await c.subtle.encrypt({name:'AES-GCM',iv},k,gzipSync(html,{level:9}));
rmSync(yol('dist/site'),{recursive:true,force:true});cpSync(yol('site'),yol('dist/site'),{recursive:true});rmSync(yol('dist/site/kilit.html'));
writeFileSync(yol('dist/site/index.html'),readFileSync(yol('site/kilit.html'),'utf8').replace('%%VERI%%',()=>JSON.stringify({iv:b64(iv),tuz:b64(tuz),tur,veri:b64(veri)})));
const s=createHash('sha256').update(html).digest('hex').slice(0,10);writeFileSync(yol('dist/site/sw.js'),readFileSync(yol('site/sw.js'),'utf8').replace('%%SURUM%%',s));
console.log('kilitli site hazır, sürüm',s);
