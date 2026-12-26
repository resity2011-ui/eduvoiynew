// dist/ üzerinde denetim: node kaynak/test.mjs
import fs from 'fs';import path from 'path';
import {yol,DILLER} from '../src/dil.mjs';const D='dist',hata=[],H=(...a)=>hata.push(a.join(' '));
const gez=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?gez(path.join(d,e.name)):[path.join(d,e.name)]);
const dosya=new Set(gez(D).map(f=>'/'+path.relative(D,f).replaceAll('\\','/')));
const var_=u=>{u=decodeURIComponent(u.split(/[?#]/)[0]);return dosya.has(u)||dosya.has(u.replace(/\/?$/,'/')+'index.html')||u==='/'&&dosya.has('/index.html')};
const html=[...dosya].filter(f=>f.endsWith('.html'));const baslik=new Map();let bag=0,dis=0;
for(const f of html){const s=fs.readFileSync(D+f,'utf8');
 for(const [,u] of s.matchAll(/(?:href|src)="([^"]+)"/g)){const v=u.replaceAll('&amp;','&');
  if(v.startsWith('/')){bag++;if(!var_(v))H('KIRIK',f,v)}
  else if(/^http:/.test(v)&&!/<html/.test(v))dis++;
  else if(/^javascript:/i.test(v))H('JS-BAG',f,v)}
 const idler=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);for(const i of new Set(idler))if(idler.filter(x=>x===i).length>1)H('CIFT-ID',f,i);
 const h1=(s.match(/<h1[\s>]/g)||[]).length;if(h1!==1)H('H1',f,h1);
 if(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/.test(s))H('SATIR-ICI-JS',f);
 if(/\son[a-z]+="/.test(s))H('SATIR-ICI-OLAY',f);
 if(/<img(?![^>]*\balt=)/.test(s))H('ALT-YOK',f);
 const dl=/^\/(tr|de)\//.exec(f)?.[1]||'en';if(!s.includes(`<html lang="${dl}"`)||!/name="description" content="[^"]{20,}/.test(s))H('META',f);
 for(const [,a,d] of s.matchAll(/<a href="([^"]*)"[^>]*data-dil="(\w+)"/g))if((/^\/(tr|de)\//.exec(a)?.[1]||'en')!==d)H('DIL-BAGLANTISI',f,d,a);
 const g=s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ');if(/(?<![\w.])(undefined|NaN|null|\[object)\b/.test(g))H('BOZUK-METIN',f,g.match(/.{30}(?<![\w.])(undefined|NaN|null|\[object)\b.{20}/s)?.[0]);
 const t=dl+': '+s.match(/<title>(.*?)<\/title>/)?.[1];
 // İngilizce ve Almanca sayfada Türkçe kalıntı (dil adı ve kişi adı dışında)
 if(dl!=='tr'){const k=(g+[...s.matchAll(/(?:alt|title|placeholder|aria-label|content)="([^"]*)"/g)].map(m=>m[1]).join(' ')).replace(/Türkçe|Acemoğlu|YÖK/g,'').match(/.{0,25}(?:[ğşıİ]|\b(?:üniversite|ücret|lisans|için|kaynak|tahmini|değil|yıllık|okul)\w*\b).{0,25}/);if(k)H('TURKCE-KALINTI',f,k[0])}if(baslik.has(t))H('AYNI-BASLIK',f,baslik.get(t),t);baslik.set(t,f)}
// veri
const uni=JSON.parse(fs.readFileSync('veri/uni.json','utf8'));const {default:_,...U}=await import('../veri/ulkeler.mjs'),F=await import('../veri/ucretler.mjs');
const gor=new Set();for(const u of uni){if(gor.has(u.id))H('ID',u.id);gor.add(u.id);
 if(u.abd){const a=u.abd;if(a.kabul!=null&&(a.kabul<0||a.kabul>1))H('KABUL',u.id,a.kabul);if(a.ucret!=null&&(a.ucret<1000||a.ucret>90000))H('UCRET',u.id,a.ucret)}
 if(u.abd?.yurt!=null&&(u.abd.yurt<4000||u.abd.yurt>40000||u.abd.kitap>10000))H('YURT',u.id,u.abd.yurt,u.abd.kitap);
 if(u.lat!=null&&(Math.abs(u.lat)>90||Math.abs(u.lon)>180))H('KONUM',u.id)}
// kaynak denetimi: elle girilen her tutarın yanında https kaynak olmalı
for(const [ad,m] of [['ulkeler',U],['ucretler',F]]){const src=fs.readFileSync(`veri/${ad}.mjs`,'utf8');const k=[...src.matchAll(/(?:https?:\/\/|P\+')[^'"`\s,)}]+/g)].map(x=>x[0]);console.log(ad,'kaynak bağlantısı',k.length);if(k.some(x=>x.startsWith('http:')))H('HTTP-KAYNAK',ad)}
const ust=fs.readFileSync(D+'/_headers','utf8');for(const x of ["script-src 'self'","frame-ancestors 'none'",'nosniff','Referrer-Policy'])if(!ust.includes(x))H('BASLIK-YOK',x);
// aynı oran üniversite sayfasında ve listede aynı yazılmalı, üç dilde de
for(const d of DILLER){const on=d==='en'?'':'/'+d,Lf=[...dosya].find(f=>f.startsWith(on+'/varlik/liste')||f.startsWith('/varlik/liste')&&fs.readFileSync(D+on+(on?'/index.html':'/index.html'),'utf8').includes(f)),L=JSON.parse(fs.readFileSync(D+Lf,'utf8')),yer={en:'en-GB',tr:'tr-TR',de:'de-DE'}[d];let n=0;for(const x of L)if(x.k!=null){const m=fs.readFileSync(D+yol(`/universite/${x.i}/`,d)+'index.html','utf8').match(/style="--k:(\d+);--r:(\d+)"><i><\/i><\/div><p><b>([^<]+)<\/b><span>(?:kabul oranı|acceptance rate|Zulassungsquote)/);n++;if(m?.[3].replace(/[%\s\u00a0]/g,'')!==x.k.toLocaleString(yer,{maximumFractionDigits:1})||Math.abs(+m[1]*5+ +m[2]-x.k)>1)H('KABUL-TUTMUYOR',d,x.i,m?.[3],x.k)}console.log(d,'kabul oranı eşleşen',n)}
// eski Türkçe adresler yönlenmeli
{const y=fs.readFileSync(D+'/_redirects','utf8');for(const k of ['universiteler','universite/*','ulke/*','bolum/*','eslestir','denklik'])if(!y.includes('/'+k))H('YONLENDIRME-YOK',k)}
const boy=f=>fs.statSync(D+f).size;const ilk=['/index.html'].concat([...fs.readFileSync(D+'/index.html','utf8').matchAll(/(?:href|src)="(\/varlik\/[^"]+)"/g)].map(m=>m[1])).filter(x=>dosya.has(x));console.log('ana sayfa dosyaları KB',Math.round([...new Set(ilk)].reduce((a,x)=>a+boy(x),0)/1024));
console.log(`${html.length} sayfa, ${bag} iç bağlantı, http dış ${dis}`);
const dog=JSON.parse(fs.readFileSync('veri/dogrulama.json','utf8')),kul=new Set();for(const u of Object.values(U.ULKE||(await import('../veri/ulkeler.mjs')).default))for(const x of [u.ucret,u.gecim,u.diploma,...(u.tarih||[])])if(x?.k)kul.add(x.k);for(const r of Object.values(F.default))kul.add(r[5]);for(const k of kul)if(!dog[k])H('DOGRULANMAMIS',k);
if(hata.length){const s={};for(const x of hata){const k=x.split(' ')[0];(s[k]||=[]).push(x)}for(const k in s)console.log(k,s[k].length,'\n  '+s[k].slice(0,5).join('\n  '));process.exit(1)}console.log('TAMAM');
