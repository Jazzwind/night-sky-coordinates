(()=>{
"use strict";
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],pad=n=>String(n).padStart(2,"0"),button=(s,cb,group)=>{let b=document.createElement("button");b.textContent=s;b.onclick=cb;group.append(b);return b},press=(b,val)=>b.setAttribute("aria-pressed",String(val)),jump=el=>el.scrollIntoView({block:"start"}),plain=(tag,t,el)=>{let d=document.createElement(tag);d.textContent=t;el.append(d);return d};
const draw=()=>{
 const c=$("stardust"),w=c.clientWidth,h=c.clientHeight,r=Math.min(2,window.devicePixelRatio||1),ctx=c.getContext("2d");c.width=w*r;c.height=h*r;ctx.scale(r,r);
 let seed=4013,rand=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
 const line=(x,y,x1,y1)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke()};
 for(let i=0;i<w*h/290;i++){
 let x=w*rand(),y=h*rand(),size=.16+rand()**8*1.1;
 if(i%2)y=(.98-x/w*.86)*h+((rand()+rand()+rand())-1.5)*h*.29;
 ctx.fillStyle=rand()<.17?"#fcdf9b":"#b5d6ff";ctx.globalAlpha=.15+rand()*.74;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();
 if(i%77===0){ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65;line(x-3,y,x+3,y);line(x,y-5,x,y+5)}
 }
 ctx.globalAlpha=.23;ctx.strokeStyle="#a6b9dd";ctx.lineWidth=.6;
 const pts=[[.015,.18],[.075,.105],[.135,.125],[.21,.08],[.315,.11],[.36,.04],[.282,.01],[.21,.08]];
 for(let i=1;i<pts.length;i++){const [x,y]=pts[i];line(pts[i-1][0]*w,pts[i-1][1]*h,x*w,y*h);ctx.fillStyle="#f3deba";ctx.beginPath();ctx.arc(x*w,y*h,2,0,6.3);ctx.fill()}
};new ResizeObserver(draw).observe($("stardust"));draw();
const names=["北斗","南十字","大角星","角宿一","乌鸦座","指极双星","月与木星","苍蝇座","轩辕十四"],namesLong=["一把倒扣的勺子","最后，又回到南方","大角星 · Arcturus","角宿一 · Spica","乌鸦座的四边形","两颗星指向南十字","月亮、木星与双子","十字下方的苍蝇座","狮子座的镰刀"],codes=["SMJTZX","BFCXBV","DKLLHB","FCCKAG","FJNHAR","GUVUBA","HAPGTA","LTZGDB","MQTEWX"],counts=[63,60,34,21,18,38,43,60,26],ests=["22:08:48","约 22:50","约 22:30","约 21:45","约 22:05","约 21:40","约 22:10","21:42:15","约 22:50"],drift=["早 2:45","晚约 2 分","晚约 13 分","早约 32 分","晚约 7 分","早约 1 分","早约 4:49","晚 1:51","晚约 28 分"],stories=[
"唯一的广角照片。看斗柄中间的开阳，旁边还有辅星。沿天璇到天枢继续往下，北极星会落在画面之外。",
"三次南十字里最晚的一张。长轴已接近竖直，手绘还标了指极双星的短线。文件名落在次日，内部快门仍在这一晚。",
"只看亮度很难命名。看大角星左下的梗河一，它也在 01 号广角照片右上角。可以在天球手册里追踪同一颗星。",
"和 03 只隔十秒。最亮的一颗属于室女座，右侧边缘的平一还出现在乌鸦座那张照片左侧。",
"观测者先用红线圈出四颗星，再写下乌鸦座。两版手绘来自同一张原片。四边形旁的平一也能连接第 04 张。",
"左下两颗是南门二、马腹一。沿两星连线向右上，能看到斜着的十字。相隔不到一分钟的 08 也拍到了这里。",
"月亮右下是北河三和北河二。左下有两颗相邻的星点，暗的天樽二先有了归属，特别亮的那颗才交给星历检验。",
"当晚最早的一张。低空的苍蝇座与南十字一起帮助约束大气折射。没有对应手绘版，保留这一处空缺。",
"轩辕十四是镰刀的柄。它和狮尾五帝座一相隔约 24.63°。这次取景里没有狮尾，观测者当晚也说没有找到。"];
let current=7,mode="原照",map=7;
const src=n=>"assets/sky/"+pad(n)+".jpg",boost="brightness(2.35) contrast(1.05)";
function lightening(id,img){$(id).onclick=()=>{let enabled=$(id).getAttribute("aria-pressed")!=="true";press($(id),enabled);img.style.filter=enabled?boost:"";$(id).textContent=enabled?"☾　恢复亮度":"☼　提亮暗部"}}

const seq=[1,7,3,9,4,5,2,6,8],arms={1:[[0,1,2,3,0],[3,4,5,6]],2:[[0,1],[2,3],[4,5]],3:[[1,0,2],[2,4,3],[0,5,6,7]],4:[[2,0,8,1],[5,8]],5:[[0,1,3,2,0]],7:[[2,5,8,6,4],[2,3]],9:[[0,1,2,3,4,5]]};arms[8]=arms[6]=arms[2];
const photoEl=(n)=>'<img src="'+src(n)+'" alt="第 '+pad(n)+' 张夜空" decoding="async" width="4096" height="3072">';
function sketch(n,tile=false){
 const points=guide[n-1];
 const lines=arms[n].map(ids=>'<polyline points="'+ids.map(i=>points[i].slice(0,2).join(",")).join(' ')+'"/>').join('');
 const dots=points.map(([x,y,m],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(n===7&&i===0?0:Math.max(5,36-m*5))+'" opacity="'+(m<3?1:m<4?.8:.58)+'"/>').join('');
 return '<svg viewBox="0 0 3669 2752" aria-hidden="true">'+(tile&&!([1,2,6,8,5,9].includes(n))?'':lines)+dots+'</svg>';
}
seq.forEach(n=>{let b=button("",()=>openImage(n),$("contact"));b.className="plate";b.innerHTML=photoEl(n)+sketch(n,true)+'<span>'+pad(n)+'</span>';b.setAttribute("aria-label","查看第 "+pad(n)+" 张原照")});
$("lift").onclick=()=>{let hide=$("contact").classList.toggle("noLines");$("lift").textContent=hide?"显示星点辅助":"隐藏星点辅助";press($("lift"),!hide)};
lightening("bright",$("base"));
function show(d,k,go=false){
 current=d;let i=d-1,p=pictures[i],m=p.notes;
 all("#strip button").forEach((b,j)=>press(b,seq[j]===d));$("versions").replaceChildren();
 const settings=[["原照",src(d)],...m.map((h,j)=>[m.length>1?(j?"手绘 · 写名":"手绘 · 连线"):"现场手绘","assets/notes/"+h+".jpg"]),["星表标记",src(d),"atlas/layers/"+pad(d)+".png"]];
 const version=j=>{let [title,file,layer]=settings[j];mode=title;$("base").src=file;$("base").alt=pad(d)+" "+namesLong[i]+" "+title;$("mark").hidden=!layer;if(layer)$("mark").src=layer;all("#versions button").forEach((b,x)=>press(b,x===j))};
 settings.forEach((s,j)=>button(s[0],()=>version(j),$("versions")));version(k==="human"&&m.length?1:k==="raw"?0:settings.length-1);
 $("picCode").textContent=pad(d)+"　/　"+codes[i]+"　·　"+p.time;$("picName").textContent=namesLong[i];$("picText").textContent=stories[i];$("picMeta").textContent=counts[i]+" 次恒星标记　·　等效 "+p.equivalent35mm+" mm　·　ISO "+p.iso+"　·　"+p.exposureSeconds.toFixed(2)+" 秒";$("deep").href="atlas/index.html?id="+d;
 mapSet(d);if(go)jump($("strip"))
}
function mapSet(n){map=n;all("#mapPick button").forEach((b,j)=>press(b,seq[j]===n));window.dispatchEvent(new CustomEvent("skySelect",{detail:{id:n}}))}

seq.forEach(n=>{const name=names[n-1];button("",()=>show(n,mode==="原照"?"raw":mode.includes("手绘")?"human":"calc"),$("strip")).innerHTML='<b>'+pad(n)+'</b>'+name;button(pad(n)+" "+name,()=>show(n,"calc"),$("mapPick"))});
all("[data-pick]").forEach(b=>b.onclick=()=>show(+b.dataset.pick,"human",true));show(1,"human");mapSet(7);
const pane=$("pane"),t=$("target"),dlg=$("light");let z=1,dx=0,dy=0,bw=0,bh=0,drag;
function place(){let rx=Math.max(0,(bw*z-pane.clientWidth)/2),ry=Math.max(0,(bh*z-pane.clientHeight)/2);dx=Math.max(-rx,Math.min(dx,rx));dy=Math.max(-ry,Math.min(dy,ry));t.style.transform="translate("+dx+"px,"+dy+"px) scale("+z+")"}
function fit(){z=1;dx=dy=0;bw=Math.min(pane.clientWidth,pane.clientHeight*4/3);bh=bw*3/4;t.style.width=bw+"px";t.style.height=bh+"px";place()}
function zoom(r,e){let a=z;z=Math.min(16,Math.max(1,z*r));const b=pane.getBoundingClientRect(),x=e?e.clientX-b.x-b.width/2:0,y=e?e.clientY-b.y-b.height/2:0;dx=x+(dx-x)*z/a;dy=y+(dy-y)*z/a;place()}

let activeLight=1;
function openImage(n,layer=null,filter="",label="原照"){
 activeLight=n;$("photoTitle").textContent=pad(n)+" · "+label;
 const img=t.firstElementChild;img.src=typeof n==="number"?src(n):n;
 img.style.filter=filter;t.lastElementChild.hidden=!layer;if(layer)t.lastElementChild.src=layer;
 if(!dlg.open)dlg.showModal();fit();
}
$("detailZoom").onclick=()=>{openImage(7,null,boost,"局部提亮");z=8;dx=bw*(.5-1171/3669)*z;dy=bh*(.5-1711/2752)*z;place()};
$("big").onclick=$("zoom").onclick=()=>{openImage(current,$("mark").hidden?null:$("mark").src,$("base").style.filter,mode);t.firstElementChild.src=$("base").src};
$("plus").onclick=()=>zoom(1.65);$("minus").onclick=()=>zoom(1/1.65);$("reset").onclick=fit;$("close").onclick=()=>dlg.close();pane.ondblclick=e=>z===1?zoom(3,e):fit();pane.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25,e)},{passive:false});pane.onpointerdown=e=>{pane.setPointerCapture(e.pointerId);drag=[e.clientX-dx,e.clientY-dy]};pane.onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];place()}};pane.onlostpointercapture=()=>drag=null;window.addEventListener("resize",()=>{if(dlg.open)fit()});

const tours=[
 [1,"大熊座","北斗七星","+55.6°","四颗星组成斗，三颗星排成柄。斗柄中间是开阳，旁边是辅星。顺着天璇到天枢往下延伸，北极星落在画外。"],
 [7,"双子座","北河三与北河二","+27.2°","两颗头部亮星是定位这一片天空的线索。前一章留下的月亮与木星也在这里。"],
 [3,"牧夫座","大角星","+18.7°","沿着北斗弯曲的斗柄延伸，可以找到大角星。03 左下的梗河一，也出现在 01 的右上角。"],
 [9,"狮子座","轩辕十四","+17.6°","从轩辕十四沿弯曲的星列往上看，一把镰刀就有了轮廓。狮尾五帝座一在这次取景之外。"],
 [4,"室女座","角宿一","−11.0°","从大角星继续沿弧线向南，能找到角宿一。04 右侧的平一又出现在 05 左侧。"],
 [5,"乌鸦座","轸宿四边形","−22.1°","乌鸦座的四颗亮星围成一个歪斜的四边形。把它与角宿一放在同一片天空里看，就多了一处路标。"],
 [2,"南十字座","同一片天空，三次取景","−59.4°","主角是长短不等的两条轴。画面左下还有两颗指极星，分别是半人马座的南门二、马腹一。"]];
let field=1,ti=0,marked=true;
function route(j,n=tours[j][0]){
 ti=j;field=n;let [_,group,title,dec,info]=tours[j];
 if(n===8)dec="−62.1°";if(n===6)dec="−61.1°";
 all("#route button").forEach((b,k)=>press(b,j===k));$("southPick").hidden=j!==6;all("#southPick button").forEach((b,k)=>press(b,n===[2,6,8][k]));
 $("skyCode").textContent=pad(n)+" · "+group+"　/　中心赤纬 "+dec;$("skyName").textContent=title;$("skyFact").textContent=info;
 $("routePhoto").src=src(n);$("routeMarks").src="atlas/layers/"+pad(n)+".png";$("skyOpen").href="atlas/index.html?mode=globe&id="+n;
 $("routeNext").textContent=j===6?"回到北斗　↑":"下一片星空　→";
 $("globe").contentWindow?.postMessage({type:"atlas-focus",id:n},"*")
}
tours.forEach(([n,g],j)=>{let b=button("",()=>route(j),$("route"));b.innerHTML="<small>"+(j===6?"02 · 06 · 08":pad(n))+"</small>"+g});
[2,6,8].forEach(n=>button("第 "+pad(n)+" 张",()=>route(6,n),$("southPick")));
$("routeNext").onclick=()=>route((ti+1)%7);
$("routeOpen").onclick=()=>openImage(field,marked?$("routeMarks").src:null,"",marked?"星表标记":"原照");
$("routeToggle").onclick=()=>{marked=!marked;$("routeMarks").hidden=!marked;$("routeToggle").textContent=marked?"隐藏星表标记":"显示星表标记"};
route(0);
[8,6,2].forEach(n=>{
 const [[a,b],[c,d]]=guide[n-1],tilt=Math.atan2(c-a,d-b)*180/Math.PI;
 let f=button("",()=>openImage(n),$("crosses"));f.innerHTML='<span class="plate"><span class="cruxInner">'+photoEl(n)+sketch(n)+'</span></span><b>'+pad(n)+'　<span>长轴偏转 '+tilt.toFixed(1)+'°</span></b>';let inn=f.querySelector(".cruxInner");
 inn.style.setProperty("--move","rotate("+tilt+"deg) scale("+1230/Math.hypot(c-a,d-b)+") translate("+(50-50*(a+c)/3669)+"%,"+(50-50*(b+d)/2752)+"%)");
});
all("#cruxSwitch button").forEach((b,j)=>b.onclick=()=>{all("#cruxSwitch button").forEach((a,k)=>press(a,j===k));$("crosses").classList.toggle("aligned",j===1)});
const clues=[
[7,"先固定月球的位置","能告诉我月亮这张的拍摄时分秒和时区吗？先不用告诉我地点。","IMG20260423221449","这是第 7 张的实际拍摄时间。时区不确定，猜测是当地时间。","日期猜中了，时间早了 4 分 49 秒。","文件名把日期也带来了。按 UTC+7，所需月球视差超出地表范围。按 UTC+9，要把镜头仰到约 66°，恒星却支持约 19°。UTC+8 最吻合。用仙本那参考点复核，木星距实测点约 0.254 像素，金星在地平线下约 32°。","新判断　东八区，约 4.5°N、118.4°E"],
[8,"换到南方，单独验一次","能给我第 08 张南十字的原文件名吗？我想看不依靠月亮，南方星空指向哪里。","IMG20260423214024.jpg","这次只给了一张文件名截图。","南天估时晚了 1 分 51 秒。","手册显示的 21:40 取整到了五分钟，原估时是 21:42:15。固定快门时刻，用 60 颗恒星比较大气折射，等权结果靠近月球给出的区域。换一套权重，仍可能移出近百公里。","交叉检查　约 4.7°N、118.4°E"],
[1,"转回北方，检查握持倾角","最后给我北斗照片的原文件名好吗？我想用它核对南十字的结果。","IMG20260423221133","这次给了北斗七星那一张的时间。","北斗估时早了 2 分 45 秒。","原估时 22:08:48。假设当晚向南和向北拍照时手机歪了同样的角度，取北纬 4.5°，可以联合估计经度。只要两次倾角相差 1°，位置就能变约 48 公里。","再检查　等倾角假设下约 118.44°E"]];
clues.forEach(([n,title,ask,file,note,conclusion,analysis,newpoint],i)=>{
 let a=document.createElement("article");a.className="exchange";a.innerHTML='<div><small>提示 '+pad(i+1)+'　/　照片 '+pad(n)+'</small><h3>'+title+'</h3><p><b>我问</b>'+ask+'</p><div class="slip"><small>出题人给出的线索</small><code>'+file+'</code><time>'+pictures[n-1].time+'</time><p class="micro">'+note+'</p></div></div><div><h4>'+conclusion+'</h4><p>'+analysis+'</p><em>'+newpoint+'</em><button class="answer" data-turn="'+(i+1)+'">读这一轮原答 ↗</button></div>';$("hints").append(a)
});
$("limb").oninput=()=>{let v=+$("limb").value;$("offset").textContent=(v>0?"+":"")+v+" px";$("position").textContent=["5.32°N　116.67°E","4.50°N　118.40°E","3.63°N　120.21°E"][v/2+1];$("impact").textContent=v===0?"保持其余条件不变。单个像素就能移动约 100 公里。":"与基准相差约 200 公里。这里给出三组重新求解的结果。"};$("limb").oninput();
$("reveal").onclick=()=>{let open=$("revealed").hidden;$("revealed").hidden=!open;$("reveal").setAttribute("aria-expanded",open);$("reveal").textContent=open?"收起核验结果　−":"揭晓拍摄地　＋";if(open){mapSet(map);jump($("revealed"))}};
$("compare").innerHTML="<div><span>照片</span><span>估计</span><span>快门</span><span style='text-align:right'>相差</span></div>";
[8,6,5,1,7,3,4,9,2].forEach(n=>{let i=n-1;button("",()=>show(n,"human",true),$("compare")).innerHTML=[pad(n)+" "+names[i],ests[i],pictures[i].time,drift[i]].map(x=>"<span>"+x+"</span>").join("")});
function detail(parent,title,lines,pre){let item=document.createElement("details"),s=document.createElement("summary");if(pre)plain("span",pre,s).className="journal-time";plain("span",title,s);item.append(s);for(let [k,x] of lines){let p=plain("p","",item);plain("b",k,p);p.append(document.createTextNode(x))}parent.append(item);return item}

function day(k){
 $("journal").replaceChildren();all("#days button").forEach((b,i)=>press(b,k===i));
 const scenes={1:"找南十字",7:"从西边转向春季星空",12:"北斗、狮子和回程的尝试",19:"把现场疑问带到第二天"};
 nights.filter(x=>k?x.n>18:x.n<=18).forEach(r=>{
 if(scenes[r.n])plain("h4",scenes[r.n],$("journal"));
 let b=detail($("journal"),r.title,[["观测者",r.q],["Gemini",r.a],["事后核对",r.check]],r.time);
 if([6,9,13].includes(r.n))button("对照这次的手绘图　↓",()=>show(({6:6,9:5,13:1})[r.n],"human",true),b).className="line";
 if(r.n===(k?19:1))b.open=true})
}
all("#days button").forEach((b,i)=>b.onclick=()=>day(i));day(0);
const {dialog,log}=historyData;
let drafts=dialog.map((d,i)=>detail($("letters"),d.title,[["出题人",d.ask],["当时的交卷",d.ans]],"0"+(i+1)));
if(location.protocol==='https:')all('a[href$=".md"]').forEach(a=>a.href='https://github.com/Jazzwind/night-sky-coordinates/blob/main/'+a.getAttribute('href'));
function read(i){drafts.forEach((b,j)=>b.open=i===j);jump(drafts[i])}
$("briefText").textContent=dialog[0].ask;$("prompt").onclick=()=>$("brief").showModal();$("closeBrief").onclick=()=>$("brief").close();all("[data-turn]").forEach(b=>b.onclick=()=>read(+b.dataset.turn));
let limit=12;
const archive=[...log,...nights.map(x=>({id:"G-"+pad(x.n),phase:"观测",kind:x.time,bad:false,op:x.title+"　"+x.q,input:"Gemini · "+x.a+"　复核 · "+x.check}))];
function search(reset=true){if(reset)limit=12;let s=$("key").value.toLowerCase().trim(),g=$("group").value,off=$("failed").checked,filtered=archive.filter(row=>(!g||row.id.split("-")[0]===g)&&(!off||row.bad)&&(!s||(/^(i{1,2}|s|g|l)-\d{2,3}$/.test(s)?row.id.toLowerCase()===s:[row.id,row.kind,row.phase,row.op,row.input].join(" ").toLowerCase().includes(s))));$("tally").textContent=filtered.length?"符合 "+filtered.length+" 条　·　当前显示 "+Math.min(filtered.length,limit)+" 条":"没有相符的记录，请换一个关键词或清除筛选。";$("lines").replaceChildren();for(let row of filtered.slice(0,limit)){let a=document.createElement("article");plain("span",row.id,a);plain("small",row.phase+" · "+row.kind+(row.bad?" · 遇阻":""),a).className=row.bad?"bad":"";let p=plain("p",row.op,a);if(row.input)plain("code",row.input,p);$("lines").append(a)}$("more").hidden=limit>=filtered.length}
$("key").oninput=$("group").onchange=$("failed").onchange=()=>search();$("more").onclick=()=>{limit+=12;search(false)};
function filter(s){$("key").value=s;$("group").value="";$("failed").checked=false;search()}
$("clear").onclick=()=>filter("");all("[data-find]").forEach(b=>b.onclick=e=>{e.preventDefault();filter(b.dataset.find);jump($("lookup"))});search()
})();
