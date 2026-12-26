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
const pinData=[[1212,1770,"未知亮点",90,110,"(1212, 1770)　离最近的亮星预测点约 142 px。"],[1130,1652,"天樽二",-395,-50,"(1130, 1652)　双子座 δ，自身的初配偏差约 1 px。"],[1986,985,"北河三",88,-34,"(1986, 985)　双子座 β，初配偏差约 1.5 px。"],[2456,1339,"北河二",80,15,"(2456, 1339)　双子座 α，初配偏差约 0.3 px。"],[1519,700,"月亮",-320,-146,"上缘约在 y=665，亮侧下缘过曝。坐标按聊天预览读出。"]];
$("pins").innerHTML=pinData.map(([x,y,n,dx,dy],i)=>'<g transform="translate('+x+','+y+')"><circle r="'+(i===4?193:59)+'"/><text x="'+dx+'" y="'+dy+'">'+n+'</text></g>').join("");
function pin(i){all("#pins g").forEach((g,j)=>g.classList.toggle("on",i===j));all("#bodies button").forEach((b,j)=>press(b,i===j));$("bodyInfo").textContent=pinData[i][5]}
pinData.forEach((p,i)=>button(p[2],()=>pin(i),$("bodies")));pin(0);
let candidates=[["木星","2026.04.23","0.00924","0.00194","+16.05","实测点与木星预测只差 0.254 像素，月面受光约 44%。这是模型拟合的偏差，不能据此声称相机有亚像素精度。"],["火星","2026.09.07","0.53679","97.27","−79.98","最接近的一次也偏出约一个月面直径。"],["土星","1946.03.13","1.22137","99.65","−82.66","若认作土星，哪怕换到最有利的日期，位置仍差一度以上。"],["水星","1984.06.30","1.41575","95.01","−78.48","粗筛能留下窗口，但行星和月亮始终没有一起落在正确的位置。"],["金星","1932.06.07","1.68619","48.64","−32.30","最好的历史候选也只有约 11% 的月面受光。给定真实时刻后，金星还在地平线下，照片里不可能拍到它。"]];
function race(i){let [n,d,deg,now,alt,t]=candidates[i];all("#race button").forEach((b,j)=>press(b,i===j));$("raceText").innerHTML='<small>'+d+'　/　跨年最佳</small><h3>'+n+'　'+deg+'°</h3><p>'+t+'</p><p>固定在拍照时刻，偏差 '+now+'°，地平高度 '+alt+'°。</p>'}
candidates.forEach(([name,d,a],i)=>{let b=button("",()=>race(i),$("race"));b.innerHTML='<span>'+name+'</span><i><b style="width:'+Number(a)*58+'%"></b></i><span>'+a+'°</span>'});race(4);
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
lightening("lift",$("mainImage").querySelector("img"));lightening("bright",$("base"));
function show(d,k,go=false){
 current=d;let i=d-1,p=pictures[i],m=p.notes;
 all("#strip button").forEach((b,j)=>press(b,i===j));$("versions").replaceChildren();
 const settings=[["原照",src(d)],...m.map((h,j)=>[m.length>1?(j?"手绘 · 写名":"手绘 · 连线"):"现场手绘","assets/notes/"+h+".jpg"]),["星表标记",src(d),"atlas/layers/"+pad(d)+".png"]];
 const version=j=>{let [title,file,layer]=settings[j];mode=title;$("base").src=file;$("base").alt=pad(d)+" "+namesLong[i]+" "+title;$("mark").hidden=!layer;if(layer)$("mark").src=layer;all("#versions button").forEach((b,x)=>press(b,x===j))};
 settings.forEach((s,j)=>button(s[0],()=>version(j),$("versions")));version(k==="human"&&m.length?1:k==="raw"?0:settings.length-1);
 $("picCode").textContent=pad(d)+"　/　"+codes[i]+"　·　"+p.time;$("picName").textContent=namesLong[i];$("picText").textContent=stories[i];$("picMeta").textContent=counts[i]+" 次恒星标记　·　等效 "+p.equivalent35mm+" mm　·　ISO "+p.iso+"　·　"+p.exposureSeconds.toFixed(2)+" 秒";$("deep").href="atlas/index.html?id="+d;
 mapSet(d);if(go)jump($("strip"))
}
function mapSet(n){map=n;all("#mapPick button").forEach((b,j)=>press(b,j===n-1));window.dispatchEvent(new CustomEvent("skySelect",{detail:{id:n}}))}
names.forEach((name,i)=>{button("",()=>show(i+1,mode==="原照"?"raw":mode.includes("手绘")?"human":"calc"),$("strip")).innerHTML='<b>'+pad(i+1)+'</b>'+name;button(pad(i+1)+" "+name,()=>show(i+1,"calc"),$("mapPick"))});
all("[data-pick]").forEach(b=>b.onclick=()=>show(+b.dataset.pick,"calc",true));show(7,"human");
const pane=$("pane"),t=$("target"),dlg=$("light");let z=1,dx=0,dy=0,bw=0,bh=0,drag;
function place(){let rx=Math.max(0,(bw*z-pane.clientWidth)/2),ry=Math.max(0,(bh*z-pane.clientHeight)/2);dx=Math.max(-rx,Math.min(dx,rx));dy=Math.max(-ry,Math.min(dy,ry));t.style.transform="translate("+dx+"px,"+dy+"px) scale("+z+")"}
function fit(){z=1;dx=dy=0;bw=Math.min(pane.clientWidth,pane.clientHeight*4/3);bh=bw*3/4;t.style.width=bw+"px";t.style.height=bh+"px";place()}
function zoom(r,e){let a=z;z=Math.min(16,Math.max(1,z*r));const b=pane.getBoundingClientRect(),x=e?e.clientX-b.x-b.width/2:0,y=e?e.clientY-b.y-b.height/2:0;dx=x+(dx-x)*z/a;dy=y+(dy-y)*z/a;place()}
function open(hero){let el=hero?$("mainImage").firstElementChild:$("base");$("photoTitle").textContent=hero?"07 · 原照":pad(current)+" · "+mode;t.firstElementChild.src=el.src;t.firstElementChild.style.filter=el.style.filter;t.lastElementChild.hidden=hero||$("mark").hidden;if(!t.lastElementChild.hidden)t.lastElementChild.src=$("mark").src;dlg.showModal();fit()}
$("detailZoom").onclick=()=>{open(true);z=8;dx=bw*(.5-1171/3669)*z;dy=bh*(.5-1711/2752)*z;t.firstElementChild.style.filter=boost;place()};$("mainImage").onclick=$("full").onclick=()=>open(true);$("big").onclick=$("zoom").onclick=()=>open(false);$("plus").onclick=()=>zoom(1.65);$("minus").onclick=()=>zoom(1/1.65);$("reset").onclick=fit;$("close").onclick=()=>dlg.close();pane.ondblclick=e=>z===1?zoom(3,e):fit();pane.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY>0?.8:1.25,e)},{passive:false});pane.onpointerdown=e=>{pane.setPointerCapture(e.pointerId);drag=[e.clientX-dx,e.clientY-dy]};pane.onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];place()}};pane.onlostpointercapture=()=>drag=null;window.addEventListener("resize",()=>{if(dlg.open)fit()});
[[7,"月亮","初估约 22:10，早了 4 分 49 秒。 UTC+7 所需视差过大，UTC+9 要求镜头仰到约 66°，恒星却支持约 19°。东八区最吻合。"],[8,"南十字","先前的 21:40 取整到五分钟。恢复原估时 21:42:15，晚 1 分 51 秒。改变恒星权重，位置能移动约百公里。"],[1,"北斗","原估时早 2 分 45 秒。若两次向南和向北的握持倾角相同，得东经 118.44°。倾角相差 1°，就会移动约 48 公里。"]].forEach(([n,title,text],i)=>{let a=document.createElement("article");a.className="hint";a.innerHTML='<span>'+pad(n)+'　'+title+'</span><time>'+pictures[n-1].time+'</time><p>'+text+'</p><button class="answer" data-turn="'+(i+1)+'">看原答 ↗</button>';$("hints").append(a)});
$("limb").oninput=()=>{let v=+$("limb").value;$("offset").textContent=(v>0?"+":"")+v+" px";$("position").textContent=["5.32°N　116.67°E","4.50°N　118.40°E","3.63°N　120.21°E"][v/2+1];$("impact").textContent=v===0?"保持其余条件不变。单个像素就能移动约 100 公里。":"与基准相差约 200 公里。这里给出三组重新求解的结果。"};$("limb").oninput();
$("reveal").onclick=()=>{let open=$("revealed").hidden;$("revealed").hidden=!open;$("reveal").setAttribute("aria-expanded",open);$("reveal").textContent=open?"收起核验结果　−":"揭晓拍摄地　＋";if(open){mapSet(map);jump($("revealed"))}};
$("compare").innerHTML="<div><span>照片</span><span>估计</span><span>快门</span><span style='text-align:right'>相差</span></div>";
[8,6,5,1,7,3,4,9,2].forEach(n=>{let i=n-1;button("",()=>show(n,"human",true),$("compare")).innerHTML=[pad(n)+" "+names[i],ests[i],pictures[i].time,drift[i]].map(x=>"<span>"+x+"</span>").join("")});
function detail(parent,title,lines,pre){let item=document.createElement("details"),s=document.createElement("summary");if(pre)plain("span",pre,s).className="journal-time";plain("span",title,s);item.append(s);for(let [k,x] of lines){let p=plain("p","",item);plain("b",k,p);p.append(document.createTextNode(x))}parent.append(item);return item}
function day(k){$("journal").replaceChildren();all("#days button").forEach((b,i)=>press(b,k===i));nights.filter(x=>k?x.n>18:x.n<=18).forEach(r=>{let b=detail($("journal"),r.title,[["观测者",r.q],["Gemini",r.a],["复核",r.check]],r.time);if(r.n===(k?19:1))b.open=true})}all("#days button").forEach((b,i)=>b.onclick=()=>day(i));day(0);
const {dialog,log}=historyData;
let drafts=dialog.map((d,i)=>detail($("letters"),d.title,[["出题人",d.ask],["当时的交卷",d.ans]],"0"+(i+1)));
if(location.protocol==='https:')all('a[href$=".md"]').forEach(a=>a.href='https://github.com/Jazzwind/night-sky-coordinates/blob/main/'+a.getAttribute('href'));
function read(i){drafts.forEach((b,j)=>b.open=i===j);jump(drafts[i])}
$("prompt").onclick=()=>read(0);all("[data-turn]").forEach(b=>b.onclick=()=>read(+b.dataset.turn));
let limit=12;
const archive=[...log,...nights.map(x=>({id:"G-"+pad(x.n),phase:"观测",kind:x.time,bad:false,op:x.title+"　"+x.q,input:"Gemini · "+x.a+"　复核 · "+x.check}))];
function search(reset=true){if(reset)limit=12;let s=$("key").value.toLowerCase().trim(),g=$("group").value,off=$("failed").checked,filtered=archive.filter(row=>(!g||row.id.split("-")[0]===g)&&(!off||row.bad)&&(!s||(/^(i{1,2}|s|g|l)-\d{2,3}$/.test(s)?row.id.toLowerCase()===s:[row.id,row.kind,row.phase,row.op,row.input].join(" ").toLowerCase().includes(s))));$("tally").textContent=filtered.length?"符合 "+filtered.length+" 条　·　当前显示 "+Math.min(filtered.length,limit)+" 条":"没有相符的记录，请换一个关键词或清除筛选。";$("lines").replaceChildren();for(let row of filtered.slice(0,limit)){let a=document.createElement("article");plain("span",row.id,a);plain("small",row.phase+" · "+row.kind+(row.bad?" · 遇阻":""),a).className=row.bad?"bad":"";let p=plain("p",row.op,a);if(row.input)plain("code",row.input,p);$("lines").append(a)}$("more").hidden=limit>=filtered.length}
$("key").oninput=$("group").onchange=$("failed").onchange=()=>search();$("more").onclick=()=>{limit+=12;search(false)};
function filter(s){$("key").value=s;$("group").value="";$("failed").checked=false;search()}
$("clear").onclick=()=>filter("");all("[data-find]").forEach(b=>b.onclick=e=>{e.preventDefault();filter(b.dataset.find);jump($("lookup"))});search()
})();
