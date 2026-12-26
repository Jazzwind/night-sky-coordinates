// Regional coordinate comparison. The SVG contains no land or water geometry.
(() => {
  'use strict';
  const host = document.getElementById('seamap');
  if (!host || host.shadowRoot) return;
  const root = host.attachShadow({mode:'open'});
  const byId = id => root.getElementById(id);
  const sem = [4.48178,118.61119], mabul = [4.24631,118.63069], lunar = [4.496,118.403];
  // Camera azimuth, horizontal field of view, elevation. See atlas/directions.csv.
  const views = [null,[3.7,68.93,38.9],[178.5,25.44,26],[60.6,25.19,59.1],
    [120.9,25.74,59.4],[169.1,25.66,62.8],[170.7,24.99,22.8],
    [297.2,27.49,19.2],[171,25.23,21.8],[291.3,25.23,47.8]];
  const rad = Math.PI/180, clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const validId = id => Number.isInteger(id) && id>=1 && id<=9;
  let id = validId(Number(host.dataset.id)) ? Number(host.dataset.id) : 7;
  let trial = [...lunar], plot, drag = null;
  const coord = p => p[0].toFixed(3)+'°N · '+p[1].toFixed(3)+'°E';

  // Vincenty's inverse solution for nearby points on WGS84, km / true north.
  function inverse([p,l],[q,k]) {
    const a=6378.137, f=1/298.257223563, b=(1-f)*a;
    const u=Math.atan((1-f)*Math.tan(p*rad)), v=Math.atan((1-f)*Math.tan(q*rad));
    const i=Math.sin(u), j=Math.cos(u), r=Math.sin(v), t=Math.cos(v), L=(k-l)*rad;
    let lambda=L, cs,ss,sigma,x,y,c2a,z;
    for(let n=0;n<16;n++){
      x=t*Math.sin(lambda); y=j*r-i*t*Math.cos(lambda);
      ss=Math.hypot(x,y);
      if(ss<1e-13)return [0,null];
      cs=i*r+j*t*Math.cos(lambda); sigma=Math.atan2(ss,cs);
      const sa=j*x/ss;
      c2a=1-sa*sa; z=c2a>1e-14 ? cs-2*i*r/c2a : 0;
      const C=f/16*c2a*(4+f*(4-3*c2a));
      const next=L+(1-C)*f*sa*(sigma+C*ss*(z+C*cs*(2*z*z-1)));
      if(Math.abs(next-lambda)<1e-13)break;
      lambda=next;
    }
    const e=c2a*(a*a-b*b)/(b*b), A=1+e/16384*(4096+e*(-768+e*(320-175*e)));
    const B=e/1024*(256+e*(-128+e*(74-47*e)));
    const correction=B*ss*(z+B/4*(cs*(2*z*z-1)-B/6*z*(4*ss*ss-3)*(4*z*z-3)));
    const km=b*A*(sigma-correction);
    return [km,km<.05?null:(360+Math.atan2(x,y)/rad)%360];
  }

  root.innerHTML = '<style>'+
  ':host{display:block;min-width:0;max-width:100%;text-align:left}'+
  '*{box-sizing:border-box}section{--gold:#f1ce8d;--blue:#89b6ef;--faint:#98adc9;--ink:#e7efff;color:var(--ink);font:inherit;font-weight:400;letter-spacing:normal;line-height:1.6;container-type:inline-size;font-size:14px;font-variant-numeric:tabular-nums}'+
  'button{font:inherit;font-size:12px;color:var(--ink);background:#89b6ef0d;border:1px solid #89b6ef4a;border-radius:100px;padding:6px 12px;cursor:pointer;white-space:nowrap}button:hover{color:var(--gold);border-color:var(--gold)}'+
  'button:focus-visible,svg:focus-visible{outline:2px solid var(--gold);outline-offset:2px}'+
  'header,.readout,.camera,.numbers{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header{margin-bottom:12px}header strong{font-weight:550;letter-spacing:.06em;font-size:15px}header span{margin-left:.85em;color:var(--faint);font-size:12px}'+
  'svg{display:block;width:100%;border-radius:14px;background:radial-gradient(ellipse at 64% 28%,#162d4b90,transparent 68%),#091325;box-shadow:inset 0 0 0 1px #89b6ef30;user-select:none;-webkit-user-select:none;cursor:crosshair;overflow:hidden}'+
  'svg text{font:inherit;font-size:12px;fill:var(--ink);pointer-events:none}svg .tick{fill:#8ba5c6;font:11px ui-monospace,Consolas,monospace}svg .label{font-size:14px;font-weight:550;letter-spacing:.04em;paint-order:stroke fill;stroke:#091325;stroke-width:4px;stroke-linejoin:round}svg .xy{fill:#b3c8df;font-size:11px;paint-order:stroke fill;stroke:#091325;stroke-width:3px}'+
  '#pin{touch-action:none;cursor:grab}#pin:active{cursor:grabbing}'+
  '.readout{padding:14px 0;border-bottom:1px solid #89b6ef30}.numbers{gap:14px 28px}.unit,.explain,.camera{font-size:12px;color:#9eb2cf}.unit{display:block}.numbers output{font-size:clamp(20px,3.1cqi,27px);color:var(--gold);font-weight:500;line-height:1.3}#pos{display:block;letter-spacing:.02em;color:#deebff}'+
  '.camera{margin-top:12px;color:#b6cbea;justify-content:flex-start;gap:2px 14px}.camera b{font-size:13px;color:var(--blue);font-weight:550}.explain{margin:8px 0 0;line-height:1.8;max-width:none}.dot{display:inline-block;width:7px;height:7px;vertical-align:1px;margin-right:7px;background:var(--blue);transform:rotate(45deg)}'+
  '@container(max-width:535px){header span{display:block;margin:0}header strong{font-size:14px}.numbers{gap:12px 24px}.readout{gap:8px}.camera{gap:3px 9px}.camera b{flex-basis:100%}svg .label{font-size:13px}svg .tick{font-size:10px}}'+
  '@container(max-width:375px){.numbers{width:100%;gap:8px}header{gap:8px}header span{font-size:11px}button{padding:6px 10px}svg .label{font-size:12px}.camera{font-size:11px}#pos{font-size:13px}}'+
  '</style>'+
  '<section aria-label="区域距离与模拟取景">'+
  '<header><div><strong>从月缘估计点出发</strong><span>经纬网 · 仙本那取景模拟</span></div><button type="button" id="reset">重置试算点</button></header>'+
  '<svg id="map" tabindex="0" role="application" aria-label="移动金色试算点，方向键微调，Shift 加速，Home 重置" aria-describedby="help"></svg>'+
  '<div class="readout" aria-live="polite" aria-atomic="true"><div><span class="unit">金色试算点</span><output id="pos"></output></div>'+
  '<div class="numbers"><div><span class="unit">至马布岛代表点</span><output id="distance"></output></div><div><span class="unit">初始方位角</span><output id="bearing"></output></div></div></div>'+
  '<div class="camera"><b><i class="dot"></i><span id="which"></span></b><span id="az"></span><span id="alt"></span><span id="fov"></span></div>'+
  '<p class="explain" id="help">拖动金点或点按网格，方向键微调，按 Home 复位。距离按 WGS84 椭球计算，方位从正北顺时针量起。马布岛采用公开代表点，与原片快门定位有别。蓝色扇形表示早期模拟的水平视场，长度仅作示意。图中未绘制海岸线。</p>'+
  '</section>';
  const svg=byId('map');

  function draw() {
    const w=svg.clientWidth;
    if(w<100)return;
    const compact=w<535, h=clamp(Math.round(w*.68),326,515);
    const x0=w/2+10, y0=h/2-4, cy=4.372,cx=118.52;
    const sy=Math.min((w-44)/.395,(h-54)/.46), sx=sy*Math.cos(cy*rad);
    const xy=([lat,lon])=>[x0+(lon-cx)*sx,y0-(lat-cy)*sy];
    plot={w,h,x0,y0,cy,cx,sx,sy,xy};
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    svg.style.height=h+'px';
    let grid='';
    for(let n=11800;n<11920;n+=10){
      const v=n/100, x=xy([cy,v])[0];
      if(x<34||x>w-10)continue;
      grid+='<path d="M'+x+' 15V'+(h-26)+'" stroke="#89b6ef26"/>';
      if(x>49&&x<w-28&&(w>=410||n%20===0))grid+='<text class="tick" x="'+x+'" y="'+(h-9)+'" text-anchor="middle">'+v.toFixed(1)+'°E</text>';
    }
    for(let n=41;n<=47;n++){
      const v=n/10, y=xy([v,cx])[1];
      if(y<18||y>h-29)continue;
      grid+='<path d="M38 '+y+'H'+(w-12)+'" stroke="#89b6ef26"/>';
      if(y>52)grid+='<text class="tick" x="8" y="'+(y+3)+'">'+v.toFixed(1)+'°</text>';
    }
    const size=compact?5:10, line=size*sy/110.58;
    grid+='<g transform="translate(21 28)"><text text-anchor="middle" y="-9" style="font-size:11px;fill:#b7cce4">N</text><path d="M0 -4L-5 11L0 8L5 11Z" fill="#b7cce4"/></g>';
    grid+='<g transform="translate(44 '+(h-42)+')"><path d="M0 -4v4H'+line+'v-4" fill="none" stroke="#a3bedb"/><text y="-8" class="tick">'+size+' km</text></g>';
    const [a,b]=xy(lunar),[c,d]=xy(sem),[e,f]=xy(mabul);
    const label=(x,y,txt,color,pt,below=false)=>{
      const off=below?32:compact?-31:-44;
      const place=compact?x:clamp(x,110,w-110);
      return '<g transform="translate('+place+' '+(y+off)+')" text-anchor="middle"><text class="label" style="fill:'+color+'">'+txt+'</text>'+
        (compact?'':'<text y="16" class="xy">'+coord(pt)+'</text>')+'</g>';
    };
    svg.innerHTML=grid+'<g id="fan" pointer-events="none"></g>'+
      '<path id="track" fill="none" stroke="#f1ce8d" stroke-opacity=".88" stroke-width="1.35" stroke-dasharray="5 5"/>'+
      '<g transform="translate('+a+' '+b+')"><circle r="4.5" fill="#091325" stroke="#f1ce8d" stroke-width="1.6"/></g>'+
      '<g transform="translate('+c+' '+d+')"><path d="M0 -6L6 0L0 6L-6 0Z" fill="#89b6ef" stroke="#091325" stroke-width="1.4"/></g>'+
      '<g transform="translate('+e+' '+f+')"><circle r="10" stroke="#e7efff66" fill="#0a1325"/><circle r="4.5" fill="#e7efff"/></g>'+
      label(a,b,'月缘估计点','#f1ce8d',lunar)+'<g id="semLabel">'+label(c,d,'仙本那参考点','#a5ceff',sem)+'</g>'+label(e,f,'马布岛代表点','#eef4ff',mabul,true)+
      '<g id="pin"><circle r="23" fill="transparent"/><circle r="16" fill="#f1ce8d14" stroke="#f1ce8d66"/><circle r="10" fill="#f1ce8d20" stroke="#f1ce8d" stroke-width="1.4"/><circle r="4" fill="#f1ce8d"/><path d="M-19 0h5M19 0h-5M0 -19v5M0 19v-5" stroke="#f1ce8d"/></g>';
    camera();
    move(xy(trial));
  }

  function camera() {
    if(!plot)return;
    const {xy,sy,w}=plot,[x,y]=xy(sem),[az,fov,alt]=views[id];
    const R=Math.min(sy*.097,(w-x-10)*.98,y-12), r=az*rad, half=fov*rad/2;
    const point=t=>[R*Math.sin(t),-R*Math.cos(t)].join(' ');
    byId('semLabel').setAttribute('transform','translate(0 '+(Math.cos(r)>0?(w<535?63:76):0)+')');
    byId('fan').innerHTML='<g transform="translate('+x+' '+y+')" stroke="#89b6ef">'+
      '<path d="M0 0L'+point(r-half)+' A'+R+' '+R+' 0 0 1 '+point(r+half)+'Z" fill="#89b6ef26" stroke-opacity=".55"/>'+
      '<g transform="rotate('+az+')"><path d="M0 0V-'+R+'" stroke-width="1.5"/><path d="M0 -'+R+' l-3.2 7 3.2 -1.7 3.2 1.7Z" fill="#89b6ef"/></g></g>';
    byId('which').textContent='第 '+String(id).padStart(2,'0')+' 张 · 早期取景模拟';
    byId('az').textContent='方位 '+az.toFixed(1)+'°';
    byId('alt').textContent='仰角 '+alt.toFixed(1)+'°';
    byId('fov').textContent='水平视场 '+fov.toFixed(1)+'°';
  }

  function move([x,y]) {
    const {w,h,x0,y0,cy,cx,sx,sy,xy}=plot;
    x=clamp(x,41,w-20);y=clamp(y,21,h-31);
    trial=[cy+(y0-y)/sy,cx+(x-x0)/sx];
    const [d,az]=inverse(trial,mabul), [a,b]=xy(mabul);
    byId('pin').setAttribute('transform','translate('+x+' '+y+')');
    byId('track').setAttribute('d','M'+x+' '+y+'L'+a+' '+b);
    byId('pos').textContent=coord(trial);
    byId('distance').textContent=d.toFixed(1)+' km';
    byId('bearing').textContent=az===null?'—':(Math.round(az * 10) % 3600 / 10).toFixed(1)+'°';
  }
  const reset=()=>{trial=[...lunar];if(plot)move(plot.xy(lunar))};
  const position=e=>{const p=svg.getBoundingClientRect();return [(e.clientX-p.left)*plot.w/p.width,(e.clientY-p.top)*plot.h/p.height]};
  byId('reset').onclick=reset;
  svg.addEventListener('keydown',e=>{
    if(!plot)return;
    if(e.key==='Home'){e.preventDefault();reset();return}
    const dir={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0]}[e.key];
    if(!dir)return;
    e.preventDefault();
    move(plot.xy(trial.map((v,n)=>v+(e.shiftKey ? .025 : .005)*dir[n])));
  });
  svg.addEventListener('pointerdown',e=>{
    if(!plot||!e.isPrimary||e.button!==0)return;
    const [x,y]=position(e),[a,b]=plot.xy(trial);
    const onPoint=Math.hypot(a-x,b-y)<=23;
    drag={id:e.pointerId,dx:onPoint?a-x:0,dy:onPoint?b-y:0};
    if(e.pointerType==='touch'&&!onPoint)drag.tap=[x,y];
    svg.setPointerCapture(e.pointerId);
    if(!drag.tap)move([x+drag.dx,y+drag.dy]);
  });
  svg.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||drag.tap)return;
    const [x,y]=position(e);move([x+drag.dx,y+drag.dy]);
  });
  svg.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    if(drag.tap){const [x,y]=position(e);if(Math.hypot(x-drag.tap[0],y-drag.tap[1])<8)move([x,y])}
    drag=null;
  });
  svg.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
  window.addEventListener('skySelect',e=>{
    const value=Number(e.detail?.id);
    if(validId(value)){id=value;camera()}
  });
  new ResizeObserver(()=>{if(svg.clientWidth!==plot?.w)draw()}).observe(host);
  draw();
})();
