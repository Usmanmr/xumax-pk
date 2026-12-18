// MaxBot's parts, taken straight from the character sheet: one picture per view plus a layout file. Needs playwright-core and the sheet's pictures. Run: node cut-maxbot.js <folder with the sheet, ending in />
const { chromium } = require('playwright-core');const fs=require('fs');const M=process.argv[2]||'../mbart/',OUT=process.env.HOME+'/Documents/xuMax/xumax-pk/';
const uri=f=>'data:image/'+(f.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();p.on('console',m=>console.log(m.text()));await p.setContent('x');
const r=await p.evaluate(async([full,wave,waveBox])=>{
 const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});const F=await load(full),K=2720/2576;
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 function view(ox,oy,w,h,seeds,floor){const c=cv(Math.round(w*K),Math.round(h*K)),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(F,ox*K,oy*K,w*K,h*K,0,0,c.width,c.height);
  const W=c.width,H=c.height,d=g.getImageData(0,0,W,H),a=d.data,bg=new Uint8Array(W*H),q=[],dk=i=>255-Math.min(a[i*4],a[i*4+1],a[i*4+2]);
  const push=(i,t=34)=>{if(!bg[i]&&dk(i)<t){bg[i]=1;q.push(i)}},run=()=>{while(q.length){const i=q.pop(),x=i%W;if(x)push(i-1);if(x<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}};
  for(let x=0;x<W;x++){push(x);push((H-1)*W+x)}for(let y=0;y<H;y++){push(y*W);push(y*W+W-1)}for(const[x,y]of seeds)push(Math.round((y-oy)*K)*W+Math.round((x-ox)*K));run();
  for(let i=0;i<W*H*.17;i++)if(!bg[i]&&dk(i)<14){bg[i]=1;q.push(i);run()}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let A=255;if(bg[i]||y>(floor(x/K+ox)-oy)*K)A=0;else{let n=0;for(let dy=-2;dy<3;dy++)for(let dx=-2;dx<3;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&bg[Y*W+X])n=1}if(n){const al=Math.min(1,Math.max(0,(dk(i)-12)/120));A=al*255;for(let k=0;k<3;k++)a[i*4+k]=Math.max(0,Math.min(255,(a[i*4+k]-255*(1-al))/Math.max(al,.05)))}}a[i*4+3]=A}
  return{ox,oy,W,H,d,a}}
 const X=(v,x)=>Math.round((x-v.ox)*K),Y=(v,y)=>Math.round((y-v.oy)*K);
 function fill(v,mask){const{W,a}=v,idx=[];for(let i=0;i<mask.length;i++)if(mask[i])idx.push(i);const f=new Float32Array(mask.length*3);for(let i=0;i<mask.length;i++)for(let k=0;k<3;k++)f[i*3+k]=a[i*4+k];
  for(const i of idx){let l=i,r2=i,n1=0,n2=0;while(mask[l]){l--;n1++}while(mask[r2]){r2++;n2++}for(let k=0;k<3;k++)f[i*3+k]=(f[l*3+k]*n2+f[r2*3+k]*n1)/(n1+n2)}
  for(let it=0;it<1400;it++)for(const i of idx)for(let k=0;k<3;k++){const o=i*3+k;f[o]+=1.6*((f[o-3]+f[o+3]+f[o-W*3]+f[o+W*3])/4-f[o])}
  for(const i of idx){const n=Math.random()*3-1.5;for(let k=0;k<3;k++)a[i*4+k]=Math.max(0,Math.min(255,f[i*3+k]+n))}}
 function clean(v,feat,text){const orig=new Uint8ClampedArray(v.a),{W,H,a}=v,all=new Uint8Array(W*H),ms={};
  for(const n in feat){const[x0,y0,x1,y1]=feat[n],m=new Uint8Array(W*H);for(let y=Y(v,y0);y<Y(v,y1);y++)for(let x=X(v,x0);x<X(v,x1);x++){const i=y*W+x;if(a[i*4]-a[i*4+1]>16)for(let dy=-5;dy<6;dy++)for(let dx=-5;dx<6;dx++)if(dx*dx+dy*dy<28)m[i+dy*W+dx]=1}ms[n]=m;for(let i=0;i<m.length;i++)if(m[i])all[i]=1}
  fill(v,all);const tm=new Uint8Array(W*H);for(let x=X(v,text[0][0]);x<=X(v,text[1][0]);x++){const k=(x-X(v,text[0][0]))/(X(v,text[1][0])-X(v,text[0][0])),bow=text[2]*4*k*(1-k),yy=text[0][1]+(text[1][1]-text[0][1])*k+bow;for(let y=Y(v,yy-13);y<Y(v,yy+15);y++)tm[y*W+x]=1}fill(v,tm);
  const led={};for(const n in ms){const c=cv(W,H),g=c.getContext('2d'),d=g.createImageData(W,H);for(let i=0;i<W*H;i++)if(ms[n][i]){const L=[0,1,2].map(k=>Math.max(0,orig[i*4+k]-a[i*4+k])),al=Math.max(...L);if(al>3){for(let k=0;k<3;k++)d.data[i*4+k]=L[k]/al*255;d.data[i*4+3]=al}}g.putImageData(d,0,0);led[n]=c}return led}
 const part=(v,test)=>{const c=cv(v.W,v.H),g=c.getContext('2d'),d=g.createImageData(v.W,v.H);for(let y=0;y<v.H;y++)for(let x=0;x<v.W;x++){const i=(y*v.W+x)*4,t=test(x/K+v.ox,y/K+v.oy);if(t>0){for(let k=0;k<3;k++)d.data[i+k]=v.a[i+k];d.data[i+3]=v.a[i+3]*Math.min(1,t)}}g.putImageData(d,0,0);return c};
 function atlas(v,parts){const it=[];for(const[n,c]of Object.entries(parts)){const W=c.width,H=c.height,a=c.getContext('2d').getImageData(0,0,W,H).data;let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]>2){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}it.push({n,c,x0,y0,w:x1-x0+1,h:y1-y0+1})}
  it.sort((p,q)=>q.h-p.h);const AW=1180;let x=0,y=0,row=0;for(const i of it){if(x+i.w>AW){x=0;y+=row+4;row=0}i.ax=x;i.ay=y;x+=i.w+4;row=Math.max(row,i.h)}const o=cv(AW,y+row),g=o.getContext('2d'),L={};
  for(const i of it){g.drawImage(i.c,i.x0,i.y0,i.w,i.h,i.ax,i.ay,i.w,i.h);const s=i.s||K;L[i.n]=[i.ax,i.ay,i.w,i.h,...(i.c.box?[i.c.box[0]+i.x0/i.c.k,i.c.box[1]+i.y0/i.c.k,i.w/i.c.k,i.h/i.c.k]:[i.x0/K+v.ox,i.y0/K+v.oy,i.w/K,i.h/K])].map(n=>+n.toFixed(2))}return{L,png:o.toDataURL(),webp:o.toDataURL('image/webp',.93)}}
 const res={};
 {const v=view(150,100,750,1130,[],()=>1197),led=clean(v,{eyeL:[376,440,466,525],eyeR:[576,440,666,525],cheekL:[334,530,396,570],cheekR:[634,530,696,570],mouth:[452,530,574,588]},[[386,663],[666,661],4]);
  const BL=[345,782,40.5],BR=[701,782,40.5],dist=(x,y,c)=>Math.hypot(x-c[0],y-c[1])-c[2],aL=(x,y)=>y>790&&x<341.5&&dist(x,y,BL)>0,aR=(x,y)=>y>790&&x>702.6&&dist(x,y,BR)>0;
  const w=await load(wave),wc=cv(Math.round(w.width*.62),Math.round(w.height*.62));wc.getContext('2d').drawImage(w,0,0,wc.width,wc.height);const s=40.5/74; /* his raised arm, from the same render: shoulder ball to shoulder ball */ wc.k=.62/s;wc.box=[345-(556-waveBox[0])*s,782-(1263-waveBox[1])*s];
  res.front=atlas(v,{ant:part(v,(x,y)=>287.5-y),head:part(v,(x,y)=>y>285.5&&y<707.5&&!(y<292&&x<400)?1:y>=292&&y<707.5?1:0),body:part(v,(x,y)=>y>705&&!aL(x,y)&&!aR(x,y)?1:0),armL:part(v,(x,y)=>y>790&&x<341.5?Math.max(0,dist(x,y,BL)+2):0),armR:part(v,(x,y)=>y>790&&x>702.6?Math.max(0,dist(x,y,BR)+2):0),...led,wave:wc})}
 {const v=view(960,100,660,1130,[[1292,1075]],(x)=>x<1318?1197:1187),led=clean(v,{eyeL:[1262,438,1338,526],eyeR:[1428,438,1512,526],cheekL:[1228,531,1290,576],cheekR:[1480,531,1532,576],mouth:[1332,530,1436,592]},[[1266,664],[1490,656],4]);
  res.quarter=atlas(v,{ant:part(v,(x,y)=>285.5-y),head:part(v,(x,y)=>y>284&&y<705.5?1:0),body:part(v,(x,y)=>y>704?1:0),...led})}
 {const v=view(1690,100,730,1130,[],()=>1197);res.back=atlas(v,{ant:part(v,(x,y)=>285.5-y),head:part(v,(x,y)=>y>284&&y<707.5?1:0),body:part(v,(x,y)=>y>705?1:0)})}
 return res},[uri(M+'full.jpg'),uri(M+'xuMax-render/app/tex/mb_arm.png'),[114,1191,635,1526]]);
const L={};for(const k in r){fs.writeFileSync(OUT+`img/bot/${k}.webp`,Buffer.from(r[k].webp.split(',')[1],'base64'));fs.writeFileSync('../cut/a-'+k+'.png',Buffer.from(r[k].png.split(',')[1],'base64'));L[k]=r[k].L;console.log(k,fs.statSync(OUT+`img/bot/${k}.webp`).size)}
fs.writeFileSync('../cut/layout.json',JSON.stringify(L));console.log(JSON.stringify(L));await b.close()})();
