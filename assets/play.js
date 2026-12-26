(()=>{
"use strict";
const $=id=>document.getElementById(id),D=window.solveData;
const gold="#f5d392",blue="#91c6ff",green="#80ead6",white="#edf4ff",muted="#a6bad8",grid="#273a57";
const W=900,H=675,K=W/3669,photo=new Image(),imgReady=()=>photo.complete&&photo.naturalWidth;
const ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;
const mix=(a,b,k)=>a+(b-a)*k;
const ctx=(id,w=W,h=H)=>{let v=$(id);v.width=w*1.5;v.height=h*1.5;let c=v.getContext('2d');c.scale(1.5,1.5);c.lineCap='round';c.lineJoin='round';return c};
function bg(c,w=W,h=H){let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#101d34');g.addColorStop(1,'#050b17');c.fillStyle=g;c.fillRect(0,0,w,h)}
function drawPhoto(c,x=0,y=0,w=W,h=H,mx=1834.5,my=1376,sw=3669){
 if(!imgReady())return;
 const sh=sw*h/w;
 c.drawImage(photo,(mx-sw/2)*photo.width/3669,(my-sh/2)*photo.height/2752,sw*photo.width/3669,sh*photo.height/2752,x,y,w,h);
}
function label(c,t,x,y,size=21,color=white,align='left',mono=false){
 c.save();c.font=(mono?'500 '+size+'px ui-monospace,Consolas,monospace':'500 '+size+'px "Microsoft YaHei",sans-serif');c.textAlign=align;c.textBaseline='middle';c.shadowColor='#050919';c.shadowBlur=7;
 c.lineWidth=4;c.strokeStyle='#040918bd';c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y);c.restore()
}
function dot(c,x,y,r,col){c.beginPath();c.fillStyle=col;c.arc(x,y,r,0,2*Math.PI);c.fill()}
function ring(c,x,y,r,col,width=2){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function line(c,x,y,x1,y1,col,width=1.5,dashed=false){
 c.save();c.strokeStyle=col;c.lineWidth=width;if(dashed)c.setLineDash([6,7]);c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();c.restore()
}
function cross(c,x,y,r,col){ring(c,x,y,r,col,2.5);for(let [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]])line(c,x+dx*(r-4),y+dy*(r-4),x+dx*(r+8),y+dy*(r+8),col,2)}
const fit=ctx("fitCanvas"),moon=ctx("dateCanvas"),lens=ctx("wasat",896,504);
function readLens(){
 let c=lens;bg(c,896,504);drawPhoto(c,0,0,896,504,1171,1711,428);
 const a=448-41*896/428,b=252-59*896/428,d=896-a,e=504-b;
 cross(c,a,b,27,blue);ring(c,d,e,33,gold,3);line(c,a+20,b+21,d-20,e-30,white,2,true);
 label(c,"天樽二",a-40,b-28,32,blue,"right");label(c,"(1130, 1652)",a-40,b+14,24,white,"right",true);
 label(c,"未知亮点",d+48,e-13,32,gold);label(c,"(1212, 1770)",d+48,e+27,24,white,"left",true);
 label(c,"相距约 144 px",489,221,29,white,"left",true);
}
const poses=D.frames;
const pairNames=f=>f.pair.map(h=>f.stars.find(s=>s[0]===h)?.[1]||"HIP "+h);
const fitText=[
 ["从四个亮点开始","先记 A、B、C、D 的位置。它们中任意两个都能拿来试。镜头焦距还未知，同样的像素间距可以对应不同的天空角度。","48","个读点，月亮另记","金点是照片上的读数，紫色标出起初选的四个点。照片保持不动，看星表换个方向会怎样。"],
 ...poses.slice(0,4).map((f,i)=>["先试 A 和 B　·　"+(i+1),["假设 A 是参宿六、B 是参宿一。调到这两颗能对齐，再把这一片天区其他星的位置都投到照片上。","换一对角距接近的星，重试镜头尺度。蓝圈是星表说应该有星的地方，许多亮点身边却没有蓝圈。","把同一对读点放到又一片天空。星点多的时候，偶尔碰巧遇上几个近邻很容易。","把 A 当恒星，试到这组仍然只能配上 8 个点。把 A 留出来，改用 B 和 C 再找。"][i],f.count,"/ 48 个点找到近邻",pairNames(f).join(" ＋ ")+"　·　试用焦距 "+Math.round(f.f)+" px。这里只回放几种有代表性的误配。"]),
 ["改用 B 和 C","B 和 C 的间距约 588 像素。试到北河三与北河二时，除了这两个锚点，另有 19 个点也找到了近邻。双子座是个值得继续检查的答案。","21","/ 48 个点找到近邻","把旋转和镜头指向调整到这两颗星对齐，再让画面里其余的星参与下一次修正。"],
 ["把整片星图调准","让所有配上的星一起修正方向、焦距和镜头畸变。北河三在照片里的位置与预测相差 1.5 像素，北河二只差 0.3 像素。","36","颗恒星初步配对","天樽二也从距读点约 15 像素，移到了约 1 像素以内。多颗邻星一起吻合，才给这片星空定了名。"],
 ["留出月亮和 A","用更深的星表复核，考虑恒星自行、镜头和折射，43 颗恒星都能落回画面。注意左下的 A，它仍然没有合适的恒星身份。","43","颗恒星参与最后拟合","均方根偏差约 0.65 像素。余下光点没有强行命名。接下来单独检查 A。"]
];
const obsLabel=(c,x,y,t,dx,dy,col=white)=>{
 line(c,x+Math.sign(dx)*9,y+Math.sign(dy)*8,x+dx*.84,y+dy*.85,col,1.5);label(c,t,x+dx,y+dy,26,col,dx<0?"right":"left")
};
// The open brackets mark a chosen reading. Only catalog matches get green circles.
const compact=matchMedia('(max-width:510px)');
function callout(c,x,y,text,dx,dy,mark=false){
 const violet='#dcb2ff',ink='#1a132e';
 const edge=x+dx,baseline=y+dy,side=Math.sign(dx),joint=edge-16*side;
 const theta=Math.atan2(dy,joint-x),ux=Math.cos(theta),uy=Math.sin(theta);
 c.save();
 if(mark){
  for(let n=0;n<4;n++){
   const a=n*Math.PI/2;
   c.beginPath();c.arc(x,y,17,a-.53,a+.53);c.strokeStyle=violet;c.lineWidth=2.8;c.stroke()
  }
 }
 line(c,x+ux*21,y+uy*21,joint,baseline,violet,2.3);
 line(c,joint,baseline,edge-3*side,baseline,violet,2.3);
 const size=compact.matches?36:(text.length>3?27:30),half=compact.matches?27:22;
 c.font='600 '+size+'px "Microsoft YaHei",sans-serif';
 const w=c.measureText(text).width+22,left=side===1?edge:edge-w;
 c.fillStyle=ink;c.strokeStyle='#c696ec';c.lineWidth=1.6;
 c.beginPath();c.roundRect(left,baseline-half,w,2*half,8);c.fill();c.stroke();
 c.fillStyle='#f6ecff';c.textAlign='center';c.textBaseline='middle';
 c.fillText(text,left+w/2,baseline+1);c.restore()
}
function fitDraw(i,p){
 const c=fit;bg(c);drawPhoto(c);c.fillStyle='#090e2075';c.fillRect(0,0,W,H);
 const q=ease(p*2.6),f=poses[i-1],last=poses[i-2];const A=D.marks[0];
 D.marks.forEach(([x,y],n)=>dot(c,x*K,y*K,n<4?5:3.15,n<4?gold:"#f0c785cf"));
 if(!f){D.marks.slice(0,4).forEach(([x,y],j)=>{
  const [dx,dy]=[[-68,49],[70,-53],[74,43],[-77,47]][j];
  callout(c,x*K,y*K,"ABCD"[j],dx,dy,true)
 });
 ring(c,D.moon[0]*K,D.moon[1]*K,39,'#f9eed48f');label(c,'月面',290,147,23,white,"right");line(c,298,150,332,161,white);return}
 const arr=f.stars.filter(s=>s[2]!=null||s[6]<(i<5?4.55:5.9));
 const anchors=f.pair.map(h=>arr.find(s=>s[0]===h)).filter(Boolean);
 if(anchors.length===2){
  const x=anchors[0][2]*K,y=anchors[0][3]*K,a=anchors[1][2]*K,b=anchors[1][3]*K;
  const gap=19/Math.hypot(a-x,b-y);
  line(c,mix(x,a,gap),mix(y,b,gap),mix(a,x,gap),mix(b,y,gap),gold,2,true)
 }
 for(let s of arr){
 let [id,name,ox,oy,px,py,mag]=s,x=px*K,y=py*K,prior=i>=6?last?.stars.find(a=>a[0]===id):null;
 const matched=ox!=null;
 if(prior){x=mix(prior[4]*K,x,q);y=mix(prior[5]*K,y,q)}
 else if(p<.42){
  c.save();c.globalAlpha=.22+q*.78;
  if(!f.pair.includes(id)){x+=Math.sin(i)*42*(1-q);y-=(1-q)*23}
 }
 if(matched){let d=Math.hypot(ox*K-x,oy*K-y);if(d>2.5)line(c,ox*K,oy*K,x,y,blue,1.5);ring(c,x,y,mag<2?13:8,q>.89?green:blue,2.2)}
 else ring(c,x,y,5,blue+"93",1.4);
 if(!prior&&p<.42)c.restore()
 }
 if(i<=4){
  for(let j=0;j<2;j++){const [x,y]=D.marks[j];callout(c,x*K,y*K,"AB"[j]+" ?",j?70:-68,j?-53:49)}
 }else{
  callout(c,1986*K,985*K,"B  北河三",70,-53);
  callout(c,2456*K,1339*K,"C  北河二",74,43);
  if(i>=6)callout(c,1130*K,1652*K,"天樽二",-64,-45);
  callout(c,A[0]*K,A[1]*K,"A  ?",65,54,true)
 }
 label(c,i<=4?"候选星区 "+String(i).padStart(2,"0"):i===5?"星区定位":i===6?"镜头初解":"精配结果",26,35,23,white);label(c,f.count+" / 48",W-26,35,27,i<5?blue:green,"right",true);
}
const seq=[4,3,2,0,1,5].map(i=>D.picks[i]);

const best=seq.filter(x=>x.planet!=="木星"||x.deg<.1).reverse();
const dateText=[
 ["把两处坐标留在照片上","一个是初读月心，另一个是没有配上恒星的 A。先让星历里的月亮走到这一带，再看有没有一颗行星同时走到 A。","1900 — 2026","年","所谓星历，就是按时间查太阳系天体位置的表。这里使用 JPL DE421，按 UTC 扫描。"],
 ["第一次筛选，跟着月亮走","每两小时取一次月球位置，找距离照片月心小于 1.6° 的局部最低点。每个点代表一次接近。","485","个月球候选窗口","再看前后各四小时的三分钟采样。334 个窗口有月球偏差小于 1.15° 的时刻。接下来对照五颗行星。"],
 ...seq.map((v,j)=>[j===5?"月亮和木星同时入选":v.planet+"　·　"+v.utc.slice(0,10),[
 "先试金星最接近 A 的那个时刻。月亮可以进左边的容差圈，右边的金星却离目标 A 有 221 像素。那天的月面也只有约 11% 受光。",
 "换成水星，它在所有合格窗口里最接近的一次，依然偏到目标的右边。","土星最接近的落点在 A 的左上方。日期可以变，目标的位置一直固定在那张照片里。",
 "木星也有容易混淆的日子。1 月这一次，预测位置在 A 的下方，偏出约一个月面直径。","这是除了木星以外表现最好的行星。偏差仍有约 70 像素，足以让我们在照片里看出是两个位置。",
 "2026 年 4 月 23 日这次，木星落到 A 旁边，只偏约 1.21 个显示像素。月亮也通过了容差筛选。下一步要用地表观测者的位置修正月球视差。"
 ][j],v.deg.toFixed(5)+"°", "行星偏差",j===5?"地心扫描最优样本为 14:36 UTC。它只用来选日期，不能直接当快门时间。":"两框使用同一比例。左边模拟从地心看月亮，绿色圈给视差留出余地。右边比较行星。"])
];
function dateDraw(i,p){
 let c=moon;bg(c);
 if(i===0){drawPhoto(c);c.fillStyle="#07122844";c.fillRect(0,0,W,H);
 const [mx,my]=D.moon.map(n=>n*K),[x,y]=D.light.map(n=>n*K);
 line(c,x,y,mx,my,'#eef4ff95',2,true);cross(c,mx,my,29,gold);cross(c,x,y,20,gold);obsLabel(c,mx,my,"月心",74,-52);obsLabel(c,x,y,"亮点 A",69,47);label(c,"约 8.48°",(x+mx)/2+32,(y+my)/2,29,gold);return}
 if(i===1){
 let n=Math.max(1,Math.ceil(D.windows.length*Math.min(1,p*1.24)));
 const row=D.windows[n-1],x=t=>80+(Number(t.slice(0,4))+(Number(t.slice(5,7))-1)/12-1900)/127*770,y=d=>535-d*240;
 label(c,"月心方向偏差",55,62,27,white);
 label(c,n+" / 485",842,62,30,gold,"right",true);
 for(let d of [0,.4,.8,1.15,1.6]){line(c,80,y(d),850,y(d),d===1.15?green:grid,1.6,true);label(c,d+"°",68,y(d),19,d===1.15?green:muted,"right",true)}
 for(let year of [1900,1930,1960,1990,2026]){let a=80+(year-1900)/127*770;label(c,year,a,570,23,white,"center",true)}
 for(let j=0;j<n;j++){const v=D.windows[j];dot(c,x(v.utc),y(v.moonDeg),j===n-1?7:3.3,v.moonDeg<1.15?green:blue)}
 line(c,x(row.utc),123,x(row.utc),535,gold,1.5);
 label(c,row.utc.slice(0,10)+"  UTC",450,632,27,gold,"center",true);return}
 projections(c,seq[i-2],seq[i-3],p);
}
function projections(c,v,prior,p){
 bg(c);let site=v===D.site;
 label(c,v.utc+" UTC",40,50,29,gold,"left",true);label(c,site?"站心复核":"地心筛选",860,50,24,muted,"right");
 const a=prior?ease(p*2.2):1;
 [0,1].forEach(j=>{
 const ref=j?D.light:(site?[1519,700.4]:D.moon),pos=j?v.xy:v.moonXY,start=prior?(j?prior.xy:prior.moonXY):pos;
 const left=25+432*j,top=138,s=418,x=left+s/2,y=top+s/2,k=s/508;
 c.save();c.beginPath();c.rect(left,top,s,s);c.clip();drawPhoto(c,left,top,s,s,...ref,508);c.fillStyle="#08132c3d";c.fillRect(left,top,s,s);
 const px=x+(mix(start[0],pos[0],a)-ref[0])*k,py=y+(mix(start[1],pos[1],a)-ref[1])*k;
 if(!j&&!site){c.setLineDash([6,6]);ring(c,x,y,Math.hypot(pos[0]-ref[0],pos[1]-ref[1])*k*1.15/v.moonDeg,green,2);c.setLineDash([])}
 line(c,x-s/2,y,x+s/2,y,"#e9f2ff40",1.2,true);line(c,x,y-s/2,x,y+s/2,"#e9f2ff40",1.2,true);
 ring(c,x,y,j?14:34,gold,2.8);dot(c,x,y,3,gold);
 if(Math.hypot(px-x,py-y)>15)line(c,x,y,px,py,white,2,true);
 cross(c,px,py,j?22:31,blue);dot(c,px,py,3,blue);
 c.restore();label(c,j?"亮点 A  /  "+v.planet:"照片月心  /  月球",x,108,25,white,"center");
 label(c,j?v.px.toFixed(site?3:2)+" px":site?"上缘修正后":v.moonDeg.toFixed(3)+"°",x,599,32,j&&v.deg<.05?green:white,"center");
 label(c,j?"行星与 A 的距离":site?"按仙本那复核":"月球偏差  ≤  1.15°",x,644,21,muted,"center")
 })
}
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
function deck(prefix,notes,draw,durations){
 const bar=$(prefix+'Deck'), canvas=$(prefix+'Canvas'),n=notes.length;
 bar.innerHTML='<button class="go">▶ 播放</button><button class="prev" aria-label="上一步">←</button><input type="range" min="0" max="'+(n-1)+'" step="1" value="0" aria-label="'+(prefix==='fit'?'星表匹配':'星历扫描')+'步骤"><button class="next" aria-label="下一步">→</button><output></output>';
 const [go,prev,next]=bar.querySelectorAll('button'),range=bar.querySelector('input'),count=bar.querySelector('output');
 let i=0,p=1,playing=false,started=false,visible=false,raf=0,last=0,done=false;
 function render(){
  const a=notes[i];
  $(prefix+'Order').textContent=(prefix==='fit'?'星表投影':'星历对照')+'　/　'+String(i+1).padStart(2,'0');
  $(prefix+'Title').textContent=a[0];$(prefix+'Body').textContent=a[1];$(prefix+'Note').textContent=a[4];
  $(prefix+'Meter').innerHTML='<em>'+a[2]+'</em> '+a[3];
  range.value=i;range.setAttribute('aria-valuetext',a[0]);count.textContent=(i+1)+' / '+n;
  prev.disabled=i===0;next.disabled=i===n-1;
  go.textContent=playing?'Ⅱ 暂停':done?'↻ 重播':'▶ 播放';draw(i,p)
 }
 function frame(now){
  if(!playing||!visible){raf=0;return}
  if(!last)last=now;
  if(now-last>31){
   let t=p;p+=Math.min(180,now-last)/durations[i];last=now;
   if(p>=1){
    if(i===n-1){p=1;playing=false;done=true}else{i++;p=0}
    render()
   }else if(t<.49||(prefix==='date'&&i===1))draw(i,p);
  }
  raf=playing?requestAnimationFrame(frame):0
 }
 function run(){
  cancelAnimationFrame(raf);raf=0;last=0;
  if(playing&&visible)raf=requestAnimationFrame(frame)
 }
 function seek(j){
  started=true;playing=false;i=Math.max(0,Math.min(n-1,j));p=1;done=i===n-1;run();render()
 }
 function toggle(){
  if(!playing){
   if(done){done=false;i=0;p=0}
   else if(p===1)p=0;
  }
  playing=!playing;started=true;render();run()
 }
 prev.onclick=()=>seek(i-1);next.onclick=()=>seek(i+1);range.oninput=()=>seek(+range.value);go.onclick=toggle;
 // Freeze the current page as soon as the user starts working with a control.
 // The click (not pointerdown) changes pages so native touch scrolling stays intact.
 function freeze(){if(playing||!started)seek(i)}
 bar.closest('.replay').addEventListener('pointerdown',e=>{
  if(!go.contains(e.target))freeze()
 },{passive:true});
 range.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))freeze()
 });
 const surface=canvas.parentElement;
 const side=e=>e.clientX<surface.getBoundingClientRect().left+surface.clientWidth/2?-1:1;
 surface.addEventListener('click',e=>seek(i+side(e)));
 surface.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')surface.dataset.side=side(e)<0?'left':'right'
 });
 surface.addEventListener('pointerleave',()=>delete surface.dataset.side);
 reduced.addEventListener('change',()=>{if(reduced.matches)freeze()});
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.38;
  if(visible&&!started&&!reduced.matches)toggle();else run()
 },{threshold:[0,.38,.7]}).observe(canvas);
 render();return ()=>draw(i,p)
}
const a=deck('fit',fitText,fitDraw,[4400,2600,2300,2200,2600,4400,4600,2600]),
      b=deck('date',dateText,dateDraw,[3800,5600,3400,2600,2600,3100,3000,2600]);
$('best').innerHTML='<div class="res-table"><span>行星</span><span>日期 · UTC</span><span>角距</span>'+best.map(v=>'<span>'+v.planet+'</span><span>'+v.utc.slice(0,10)+'</span><span>'+v.deg.toFixed(5)+'°</span>').join('')+'</div>';
const local=document.createElement('details');local.className='technical';
local.innerHTML='<summary>对照快门时刻的月亮和木星</summary><canvas id="siteCanvas" style="width:100%;height:auto" aria-label="东八区快门时刻，金色实测与蓝色预测几乎重合"></canvas><p class="micro">当地 22:14:49 对应 14:14:49 UTC。把观测者从地心移到仙本那参考点，用 43 颗恒星再拟合相机，并用月面上缘校正圆心。蓝色十字是预测位置，金圈是读点。两边都吻合，说明这个地点和时刻说得通。附近其他地点也可能符合。</p>';
document.querySelector('#hints .exchange>div:last-child').append(local);
const localCtx=ctx("siteCanvas");
const flip=[...$('lensMode').children],zooms=[37826,36850,35550].map((num,j)=>{
 const [seed,adjusted]=[poses[4],poses[5]].map(f=>f.stars.find(s=>s[0]===num));
 const el=document.createElement('div');
 el.innerHTML='<canvas id="loupe'+j+'" aria-label="'+seed[1]+'位置对照"></canvas><b>'+seed[1]+'</b><output></output>';
 document.querySelector('.lensRow').append(el);
 return {seed,adjusted,c:ctx('loupe'+j,300,300),out:el.lastElementChild}
});
function drawLenses(q){
 for(const {seed:s,adjusted:t,c,out} of zooms){
  bg(c,300,300);drawPhoto(c,0,0,300,300,s[2],s[3],52);
  const x=mix(s[4],t[4],q)-s[2],y=mix(s[5],t[5],q)-s[3],r=300/52,off=Math.hypot(x,y);
  if(off>4)line(c,150,150,150+x*r,150+y*r,white,2,true);
  ring(c,150,150,43,gold,3);
  c.save();c.shadowColor='#000';c.shadowBlur=4;cross(c,150+r*x,150+r*y,20,blue);c.restore();
  out.textContent=off.toFixed(1)+' px';
 }
}
let lensQ=0,lensRaf=0,played=false;
function focusLens(j){
 played=true;
 cancelAnimationFrame(lensRaf);const old=lensQ,start=performance.now();
 flip.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===j)));
 const tick=t=>{const p=reduced.matches?1:Math.max(0,Math.min((t-start)/1380,1));lensQ=mix(old,j,p*p*(3-2*p));drawLenses(lensQ);if(p<1)lensRaf=requestAnimationFrame(tick)};
 tick(start)
}
flip.forEach((el,j)=>el.onclick=()=>focusLens(j));
let timer;
new IntersectionObserver(([e])=>{
 clearTimeout(timer);
 if(!reduced.matches&&!played&&e.intersectionRatio>.7)timer=setTimeout(()=>{if(!played)focusLens(1)},1800)
},{threshold:[0,.72]}).observe(document.querySelector('.lensRow'));

function redraw(){drawLenses(lensQ);a();b();readLens();projections(localCtx,D.site,null,1)}
compact.addEventListener('change',a);
photo.onload=redraw;photo.onerror=redraw;photo.src="assets/sky/07.jpg";redraw();
})();
