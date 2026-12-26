/* A three-star holdout check. Source measurements and HYG v4.1 projections
   from method/plate.py. Pixels refer to the 3669 × 2752 working preview.
   HYG v4.1 © David Nash / Astronexus, CC BY-SA 4.0, HIP subset reprojected.
   https://github.com/astronexus/HYG-Database/tree/main/hyg */
(() => {
  'use strict';
  const path = new URL('./sky/', document.currentScript?.src || new URL('assets/pair.js', document.baseURI));
  const W = 3669, H = 2752;
  // HIP, hand-read x and y, and x and y after fitting without A, B or C.
  // The angle arrays follow AB, BC, CA.
  const frames = {
    3: {
      field: '牧夫座',
      name: ['大角星', '牧夫座 η', '牧夫座 ε'],
      examples: [16, 19, 21],
      photo: [5.020559, 14.471048, 10.388765],
      chart: [5.017109, 14.470040, 10.390023],
      stars: [
        [69673, 1681, 1189, 1680.538801, 1187.903709],
        [67927, 1487, 492, 1486.362264, 491.459541],
        [72105, 988, 2529, 988.479055, 2528.568968],
        [67275, 1498, 200, 1497.915311, 199.814160],
        [67459, 1749, 165, 1748.218943, 164.615475],
        [67480, 1040, 517, 1039.224553, 517.204389],
        [68103, 320, 1111, 319.851157, 1111.255429],
        [69226, 830, 1373, 829.557792, 1373.093026],
        [71053, 383, 2314, 383.047354, 2313.447814],
        [71284, 503, 2363, 502.834770, 2362.900770],
        [71995, 1046, 2451, 1045.708972, 2451.221374],
        [72659, 2151, 2317, 2150.491844, 2317.060457],
        [72125, 2363, 2007, 2363.251721, 2006.675242],
        [71762, 2379, 1832, 2378.761297, 1831.409929],
        [71795, 2749, 1702, 2749.631429, 1702.482686],
        [70602, 1817, 1530, 1817.056879, 1528.795659],
        [70027, 2114, 1155, 2114.145247, 1153.755907],
        [69989, 2548, 949, 2548.057460, 949.251387],
        [69536, 2481, 779, 2480.980185, 778.601275],
        [70327, 3228, 817, 3227.764324, 819.184479],
        [70400, 3606, 689, 3605.955565, 691.650410],
        [71837, 3042, 1609, 3041.389890, 1610.704904],
        [71832, 3527, 1418, 3528.089219, 1417.902633],
        [67239, 413, 709, 413.512164, 708.778299],
        [66417, 408, 348, 407.063423, 348.205673],
        [66763, 747, 331, 747.168415, 331.615538],
        [68276, 1113, 816, 1113.259940, 816.097158],
        [70310, 962, 1767, 962.034906, 1767.956310],
        [71729, 1626, 2114, 1626.468739, 2113.789027],
        [71115, 1491, 1885, 1491.631214, 1884.855829],
        [71571, 2093, 1852, 2093.534362, 1850.872638],
        [71094, 895, 2121, 895.436274, 2121.204009],
        [69592, 1312, 1315, 1311.883900, 1314.585253],
        [67787, 1525, 417, 1525.034484, 416.932386]
      ]
    },
    4: {
      field: '室女座',
      name: ['角宿一', '室女座 ζ', '室女座 74'],
      examples: [6, 14, 16],
      photo: [10.826843, 5.699009, 5.184915],
      chart: [10.825874, 5.701286, 5.182682],
      stars: [
        [65474, 1936, 1237, 1935.536744, 1235.727663],
        [66249, 472, 803, 471.014487, 803.912288],
        [66006, 1223, 1107, 1222.523391, 1107.542706],
        [64962, 3542, 1895, 3542.241379, 1892.666996],
        [69701, 451, 2463, 450.424283, 2462.450357],
        [69427, 1046, 2640, 1045.498800, 2640.119444],
        [64238, 1510, 386, 1508.847144, 386.085822],
        [67929, 242, 1489, 241.805693, 1489.465858],
        [66320, 1057, 1158, 1056.329202, 1157.910531],
        [66098, 1684, 1402, 1684.651734, 1401.525199],
        [65581, 2099, 1386, 2099.278787, 1386.438479],
        [65639, 2490, 1631, 2490.186792, 1632.004661],
        [65301, 2782, 1627, 2782.963371, 1623.778711],
        [64924, 2933, 1528, 2933.296685, 1528.733844],
        [64407, 2776, 1193, 2776.942064, 1194.532786],
        [64078, 2179, 688, 2178.894919, 688.330630],
        [67172, 1750, 1947, 1750.442032, 1944.943422],
        [66803, 1362, 1565, 1362.323206, 1565.250601],
        [68940, 1025, 2383, 1024.898039, 2382.342916],
        [67494, 2403, 2448, 2402.161492, 2447.492194],
        [65420, 1213, 807, 1213.109994, 807.237291],
        [62985, 2272, 192, 2271.465833, 192.700216]
      ]
    }
  };
  const style = `
  :host{display:block;color:#edf2ff;font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;line-height:1.6;letter-spacing:normal;font-size:15px;--ink:#091325;--gold:#f1ce8d;--blue:#9fbff4;--muted:#adbed8;--line:#a6c9ff32;--serif:"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif}
  *{box-sizing:border-box}button,summary{font:inherit;cursor:pointer;color:inherit;touch-action:manipulation}
  button{border:0;padding:0;background:none;min-height:42px;line-height:1.42;border-radius:2px}
  button:hover:not(:disabled),summary:hover{color:var(--gold)}
  button:focus-visible,summary:focus-visible{outline:2px solid var(--gold);outline-offset:-3px}
  button:disabled{cursor:default;color:#76869e}
  button,summary{-webkit-tap-highlight-color:transparent}
  [hidden]{display:none!important}
  .lab{container-type:inline-size;font-variant-numeric:tabular-nums;background:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
  .rail,.shots,.play,.steps,.steps button,.legend,.controls,.chips,.zoomTitle,.read,.after,.bar{display:flex;align-items:center}
  .rail,.read,.after,.zoomTitle,.controls,.bar{justify-content:space-between}
  .rail{border-bottom:1px solid var(--line);padding-inline:clamp(9px,2cqw,24px)}
  .shots{gap:clamp(8px,2.6cqw,32px)}
  .shots button{display:flex;align-items:center;gap:.55em;min-height:60px;color:var(--muted);font-size:clamp(14px,1.7cqw,18px);border-radius:0;border-bottom:2px solid transparent;padding:3px 4px 0}
  .shots button[aria-pressed=true]{color:var(--gold);border-color:var(--gold)}
  .shots i{font:italic 1em Georgia,serif}
  .play{gap:7px;font-size:14px;color:var(--blue);padding-inline:6px}
  .play svg{width:15px;height:15px}
  .stage{display:grid;grid-template-columns:61% 39%;align-items:stretch}
  .visual,.aside{min-width:0}
  .visual{display:flex;flex-direction:column;justify-content:center;background:#040811;border:1px solid var(--line);border-top:0}
  .sky{position:relative;aspect-ratio:4/3;width:100%;isolation:isolate;background:#030506;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
  .navHint{display:flex;justify-content:space-between;align-items:center;gap:6px;color:var(--muted);font-size:12px;line-height:1.5;padding:7px 12px;background:var(--ink)}
  .navHint i{font-style:normal;color:#d8e4f8;white-space:nowrap}
  @media(hover:hover){
    .sky[data-side]:after{position:absolute;top:50%;transform:translateY(-50%);content:'‹';left:5px;pointer-events:none;color:white;font:32px/42px Arial,sans-serif;text-align:center;width:32px;background:#1a2843b8;border-radius:5px}
    .sky[data-side=right]:after{content:'›';left:auto;right:5px}
  }
  .sky>img,.plot,.shape{position:absolute;width:100%;height:100%;inset:0;display:block}
  .sky>img{object-fit:contain;user-select:none}
  .shape{overflow:visible;pointer-events:none}
  .shape path{stroke:#f1ce8d9c;stroke-width:1.15;vector-effect:non-scaling-stroke;stroke-linejoin:round;fill:#e8b9610a}
  .ref{position:absolute;width:clamp(6px,1.02cqw,11px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid var(--blue);opacity:.68}
  .ref.chosen{outline:1px solid #d4e8ff;outline-offset:5px;opacity:1}
  .plot.align .ref{animation:spot .48s var(--delay) both}
  @keyframes spot{0%{opacity:0;scale:1.25}100%{opacity:.8;scale:1}}
  .target,.target:disabled{position:absolute;transform:translate(-50%,-50%);border-radius:50%;display:grid;place-items:center;min-height:0;width:clamp(18px,3.8cqw,40px);aspect-ratio:1;color:var(--gold)}
  .target:before{content:"";position:absolute;width:64%;height:64%;border:1px solid currentColor;border-radius:50%;box-shadow:0 0 0 1px #080d1b88}
  .target.on:before{outline:1px solid #f1ce8d77;outline-offset:4px}
  .target.masked:before{background:#111b2d;border-style:dashed;width:87%;height:87%}
  .target.masked b{position:relative;z-index:1;font:normal clamp(11px,1.6cqw,15px) Georgia,serif}
  .target:not(.masked) b{position:absolute;left:96%;top:50%;transform:translateY(-50%);white-space:nowrap;text-shadow:0 0 4px #000,0 1px 2px #000;background:#05070cbd;font:normal clamp(12px,1.8cqw,18px) var(--serif);padding:0 .15em}
  .target[data-i="2"]:not(.masked) b{top:65%}
  .plot.reveal .target:before{animation:land .65s ease-out both}
  .plot.reveal .shape path{animation:trace 1.3s .25s ease-out both;stroke-dasharray:1}
  @keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  @keyframes land{from{scale:1.8;opacity:0}to{scale:1;opacity:1}}
  .legend{min-height:48px;padding:7px clamp(10px,2cqw,24px);gap:1.6em;flex-wrap:wrap;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
  .legend span{display:inline-flex;gap:.5em;align-items:center}
  .legend i,.legend b{display:inline-block;width:11px;height:11px;border-radius:50%;border:1.3px solid var(--blue)}
  .legend b{border-color:var(--gold)}
  .legend b.cover{border-style:dashed;background:#111b2d}
  .legend button{min-height:32px;margin-left:auto;padding-inline:2px;color:var(--gold)}
  .legend button[aria-pressed=true]{text-decoration:underline;text-underline-offset:4px}
  .aside{padding:clamp(16px,2.45cqw,30px);display:flex;flex-direction:column;justify-content:center;gap:clamp(11px,1.3cqw,16px)}
  .text{min-height:6.7em}
  .text h3{font:500 clamp(22px,2.35cqw,30px)/1.32 var(--serif);letter-spacing:.02em;margin:0 0 .42em;text-wrap:balance}
  p{margin:0;color:#b9cbe5;font-size:clamp(14px,1.42cqw,16px);line-height:1.78}
  em{font-style:normal;color:var(--gold)}
  .steps{gap:5px}
  .steps button{flex:1;min-width:0;gap:.45em;justify-content:center;color:var(--muted);font-size:clamp(12px,1.2cqw,14px);border-top:2px solid #3d526e;border-radius:0;white-space:nowrap}
  .steps button[aria-current=step]{color:var(--gold);border-color:var(--gold)}
  .steps button.past{border-color:#997e56}
  .steps i{font:italic 1.1em Georgia,serif}
  .inspect{background:#050b17;border:1px solid var(--line);padding:12px 14px}
  .zoomTitle,.read{font-size:13px;color:var(--muted);gap:6px;flex-wrap:wrap}
  .zoomTitle strong{color:var(--gold);font-weight:500;font-size:15px}
  .read small{font-size:12px;display:flex;align-items:center;gap:5px}
  .read small:before{display:inline-grid;place-items:center;width:1em;color:var(--blue);font-size:17px;line-height:1}
  .read small.plus:before{content:"+"}
  .read small.ring:before{content:"○";color:var(--gold)}
  .read em{margin-left:auto;font-size:14px}
  .detail{margin:10px 0;width:100%;display:block;aspect-ratio:2.7;max-height:160px;background:#000}
  .chips{justify-content:space-between;gap:6px}
  .chips button{padding:.4em .1em;flex:1;min-width:0;border:1px solid var(--line);color:var(--muted);font-size:13px}
  .chips button[aria-pressed=true]{color:var(--gold);border-color:#dbb57991;background:#f1ce8d0e}
  .chips button i{font:italic 14px Georgia,serif;margin-right:.4em}
  .controls{gap:10px;margin-top:1px}
  .controls button{font-size:14px;padding:4px 10px}
  .controls .next{background:var(--gold);color:var(--ink);padding:6px 24px}
  .controls .next:hover:not(:disabled){background:#ffe5ac;color:#0a152b}
  .after{border-top:1px solid var(--line);padding:13px clamp(14px,2.4cqw,28px);color:var(--muted);font-size:13px;gap:22px}
  .after p{font-size:13px;color:var(--muted)}
  .after button{color:var(--blue);font-size:14px;flex:none}
  .geometry{padding:2px clamp(14px,2.4cqw,28px) 20px}
  .geometry table{border-collapse:collapse;margin:14px 0;font-size:14px;text-align:right;width:100%}
  .geometry td,.geometry th{border-bottom:1px solid var(--line);padding:7px 4px}
  .geometry th{font-weight:500;color:var(--muted)}
  .geometry th:first-child,.geometry td:first-child{text-align:left;color:var(--gold)}
  .geometry a{color:var(--blue);text-underline-offset:3px}
  @container (max-width:900px){
    .stage{grid-template-columns:56% 44%}
    .text{min-height:0}
    .aside{gap:9px}
    .inspect{padding:10px}
    .legend{gap:10px;font-size:12px}
    .read small{font-size:11px}
  }
  @container (max-width:700px){
    .stage{display:flex;flex-direction:column}
    .shots button{min-height:48px}
    .aside{padding:14px}
    .text{min-height:0}
    .text h3{font-size:22px;margin-bottom:4px}
    .detail{max-height:140px}
    .legend{min-height:39px;padding-block:3px}
    .after{align-items:flex-start;flex-direction:column;gap:1px}
    .target:not(.masked) b{font-size:13px}
    .target[data-i="1"]:not(.masked) b{top:4%}
    .target[data-i="2"]:not(.masked) b{top:96%}
    .target{width:clamp(18px,5.7cqw,32px)}
    .read{font-size:12px}
  }
  @container (max-width:390px){
    .target:not(.masked) b{font-size:12px}
    .target[data-i="1"]:not(.masked) b{top:-22%}
    .target[data-i="2"]:not(.masked) b{top:88%}
    .play{font-size:13px;gap:4px;padding-inline:2px}
    .shots button{gap:.3em;font-size:13px}
    .aside{padding:12px}
    .inspect{padding:8px}
    .legend{gap:8px;font-size:11px}
    .legend button{font-size:12px}
    .chips button{font-size:12px}
    .geometry table{font-size:12px}
    .steps i{display:none}
    .read em{font-size:12px}
  }
  .plot[data-field="4"] .target[data-i="2"]:not(.masked) b{top:calc(100% + 17px);left:50%;transform:translate(-52%,-40%)}
  .plot[data-field="4"] .target[data-i="0"]:not(.masked) b{left:calc(100% + 5px)}
  .plot[data-field="4"] .target[data-i="1"]:not(.masked) b{top:-24%;left:73%}
  .plot[data-field="3"] .target[data-i="0"]:not(.masked) b{top:100%}
  @media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
  `;
  const letter = i => 'ABC'[i];
  const distance = ([,x,y,px,py]) => Math.hypot(x-px,y-py).toFixed(2);
  const at = (x,y) => `left:${x*100/W}%;top:${y*100/H}%`;
  function mount(){
    const host = document.getElementById('pairStudy');
    if (!host || host.shadowRoot) return;
    const root = host.attachShadow({mode:'open'});
    const $ = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let id = 3, step = 0, pick = 0, clean = false;
    let timer = 0, playing = false, fresh = true;
    root.innerHTML = `<style>${style}</style>
      <div class="lab" role="region" aria-label="遮住三颗星，再预测它们的位置">
        <div class="rail">
          <div class="shots" role="group" aria-label="切换照片">
            <button data-id="3"><i>03</i>牧夫座</button>
            <button data-id="4"><i>04</i>室女座</button>
          </div>
          <button class="play"></button>
        </div>
        <div class="stage">
          <div class="visual">
            <div class="navHint"><i>← 点左半图</i><span>手动翻页即暂停</span><i>点右半图 →</i></div>
            <div class="sky">
              <img alt="" decoding="async" draggable="false">
              <div class="plot"></div>
            </div>
            <div class="legend">
              <span class="known"><i></i><span></span></span>
              <span class="hold"><b></b><span></span></span>
              <button class="clean" aria-pressed="false">看原图</button>
            </div>
          </div>
          <div class="aside">
            <div class="steps" role="group" aria-label="选择检验步骤">
              ${['遮住','对齐','推回','揭晓'].map((s,i)=>`<button data-step="${i}"><i>${i+1}</i>${s}</button>`).join('')}
            </div>
            <div class="text" aria-live="polite" aria-atomic="true">
              <h3></h3><p></p>
            </div>
            <div class="chips" role="group" aria-label="选择局部放大的星"></div>
            <div class="inspect">
              <div class="zoomTitle"></div>
              <canvas class="detail" role="img"></canvas>
              <div class="read"></div>
            </div>
            <div class="controls">
              <button class="prev">←　上一步</button>
              <button class="next">下一步　→</button>
            </div>
          </div>
        </div>
        <div class="after">
          <p>初次认星时见过这三颗星。现在沿用当时的配对，只用周围的星重新计算镜头参数，检验结果是否吻合。</p>
          <button class="more" aria-controls="geometry" aria-expanded="false">核对三条边　＋</button>
        </div>
        <div class="geometry" id="geometry" hidden></div>
      </div>`;
    const img = $('.sky img');
    const detail = $('.detail');

    // The inset is sampled from the photograph. Both symbols use the scale
    // of the manual readings, not the native JPEG resolution or CSS pixels.
    function zoom(){
      if(!img.complete || !img.naturalWidth) return;
      const {width,height} = detail.getBoundingClientRect();
      if(!width || !height) return;
      const dpr = Math.min(3,window.devicePixelRatio || 1);
      detail.width = Math.round(width*dpr); detail.height = Math.round(height*dpr);
      const ctx = detail.getContext('2d');
      const f = frames[id], j = step===1 ? f.examples[pick] : pick;
      const [,x,y,px,py] = f.stars[j];
      const scale = height/(step===0 ? 48 : 10);
      const cx = width/2, cy = height/2;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.imageSmoothingEnabled = step===0;
      const sx=img.naturalWidth/W, sy=img.naturalHeight/H;
      ctx.drawImage(img,(x-cx/scale)*sx,(y-cy/scale)*sy,width*sx/scale,height*sy/scale,0,0,width,height);
      if(step===0) return;
      // Cross and open circle mark exact centers, with dark borders on bright stars.
      const tx=cx+(px-x)*scale, ty=cy+(py-y)*scale;
      function stroke(color){
        ctx.strokeStyle='#06101d';ctx.lineWidth=4;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(tx-8,ty);ctx.lineTo(tx+8,ty);
      ctx.moveTo(tx,ty-8);ctx.lineTo(tx,ty+8);
      stroke('#acd3ff');
      ctx.beginPath();ctx.arc(cx,cy,5,0,Math.PI*2);stroke('#ffda8f');
    }
    img.addEventListener('load',zoom);
    new ResizeObserver(zoom).observe(detail);

    function draw(){
      const f=frames[id], stars=f.stars, count=stars.length-3;
      const j = step===1 ? f.examples[pick] : pick;
      const ref = stars[j], qty = distance(ref);
      const p=$('.plot'), held=stars.slice(0,3);
      const photo = new URL('0'+id+'.jpg',path).href;
      if(img.src!==photo){img.src=photo;img.alt=`第 0${id} 张，${f.field}全幅照片`;}
      all('.shots button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===id)));
      all('.steps button').forEach((b,i)=>{
        b.setAttribute('aria-current',i===step?'step':'false');b.classList.toggle('past',i<step);
      });
      const captions = [
        ['先遮住三颗星',`这张照片有 ${stars.length} 颗星与星表配上了。暂时遮住 A、B、C，看看只用其余 <em>${count} 颗</em>，能不能推回这三个位置。`],
        [`用 ${count} 颗星对齐星图`,`让星表中的位置尽量贴合这些蓝圈里的星点，就能推算镜头朝向和视场大小。放大看三颗参与对齐的星。`],
        ['推回三个位置',`用刚才的镜头参数，把 A、B、C 从星表投回照片。揭开遮挡，A 的预测位置离手工读数只有 <em>${distance(stars[0])} 像素</em>。`],
        [`A 是${f.name[0]}`,id===3?'三颗星之间的角距也吻合。沿着金线找 B 和 C，切换字母可逐颗核对星名和落点。':'三颗星几乎排成一线，单看轮廓容易认错。周围 19 颗星给出了额外的检验。']
      ][step];
      $('.text h3').textContent=captions[0];$('.text p').innerHTML=captions[1];
      $('.prev').disabled=step===0;
      $('.next').textContent=step===3?'从头重播　↻':'下一步　→';
      $('.known').hidden=step===0 || clean;
      $('.known span').textContent=`${count} 颗参照星`;
      $('.hold span').textContent=clean?'全幅原图':(step<2?'遮住的三颗星':'推回的位置');
      $('.hold b').hidden=clean;
      $('.hold b').classList.toggle('cover',step<2);
      $('.clean').textContent=clean?'看标记':'看原图';
      $('.clean').setAttribute('aria-pressed',String(clean));
      p.hidden=clean;p.dataset.field=id;
      const refs = step===0 ? '' : stars.slice(3).map((s,i)=>
        `<span class="ref ${j===i+3?'chosen':''}" style="${at(s[1],s[2])};--delay:${i*27}ms"></span>`).join('');
      const line=step<2?'':`<svg aria-hidden="true" class="shape" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path pathLength="1" d="M${held.map(s=>s.slice(3).join(',')).join('L')}Z"/></svg>`;
      const targets=held.map((s,i)=>{
        const masked=step<2;
        const label=letter(i)+(step===3?' · '+f.name[i]:'');
        return `<button data-i="${i}" class="target ${j===i?'on':''} ${masked?'masked':''}" style="${masked?at(s[1],s[2]):at(s[3],s[4])}" aria-label="查看 ${label} 的局部放大" ${step===1?'disabled':''}><b>${label}</b></button>`;
      }).join('');
      p.innerHTML=refs+line+targets;
      const buttons=step===1 ? f.examples : [0,1,2];
      $('.chips').innerHTML=buttons.map((k,i)=>`<button data-pick="${i}" aria-pressed="${pick===i}">${step===1?'参照 '+(i+1):`<i>${letter(i)}</i>${step<2?'星点':distance(stars[k])+' px'}`}</button>`).join('');
      const caption=step===1?'HIP '+ref[0]:letter(j)+' · '+(step===3?f.name[j]:'星点');
      $('.zoomTitle').innerHTML=`<strong>${caption}</strong><span>${step===0?'遮挡前的局部':'局部放大'}</span>`;
      $('.read').innerHTML=step===0?
        '<span>遮挡只用于演示，原片保持不变。</span>':
        `<small class="ring">手录</small><small class="plus">${step===1?'星表':'预测'}</small><em>差 ${qty} 像素</em>`;
      detail.setAttribute('aria-label',step===0?caption+'的原始图像':caption+' 手录点与星表投影间距 '+qty+' 像素');
      $('.geometry').innerHTML=`
        <p>先用参照星推算镜头参数，再把照片上的三个手录点换成三条看向天空的方向。两条方向之间的夹角就是两星的角距。对照星表，逐边检查三角形的形状和大小。</p>
        <table><thead><tr><th>两颗星</th><th>照片角距</th><th>星表角距</th></tr></thead>
        <tbody>${['A – B','B – C','C – A'].map((s,i)=>`<tr><td>${s}</td><td>${f.photo[i].toFixed(4)}°</td><td>${f.chart[i].toFixed(4)}°</td></tr>`).join('')}</tbody></table>
        <p>偏差按 3669 × 2752 的预览像素计算。0${id} 号的 A 点手录为（${stars[0][1]}，${stars[0][2]}），预测为（${stars[0][3].toFixed(2)}，${stars[0][4].toFixed(2)}）。用未舍入的横、纵差求直线距离。表中小数供复算，手录和拖影都会带来误差。<a href="records/astrometry.md">查看计算记录 ↗</a></p>`;
      zoom();
    }
    function status(){
      const label=playing?'暂停':step===3?'重播':step===0?'播放':'继续';
      const icon=playing?'M4 3h4v14H4zm8 0h4v14h-4z':'M4 2L18 10L4 18Z';
      $('.play').innerHTML=`<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="${icon}"/></svg>${label}`;
    }
    function stop(){
      clearTimeout(timer);playing=false;fresh=false;status();
    }
    function go(next,auto=false){
      stop();
      step=Math.min(3,Math.max(0,next));pick=0;clean=false;
      $('.plot').className='plot'+(step===1?' align':step===2?' reveal':'');
      draw();
      if(auto && step<3){
        playing=true;
        timer=setTimeout(()=>go(step+1,true),step===0?4400:5200);
      }
      status();
    }
    function select(next){
      if(next===3 || next===4){
        id=next;go(0);
      }
    }
    const sky = $('.sky');
    const direction = e => e.clientX < sky.getBoundingClientRect().left + sky.clientWidth/2 ? -1 : 1;
    // A touchscreen may retarget a tap on empty sky to a nearby star label.
    // Keep the original hit for navigation, while leaving taps on stars to their buttons.
    let emptySide = 0;
    sky.addEventListener('pointerdown',e=>{
      emptySide=0;
      if(e.pointerType!=='touch' || !root.elementFromPoint)return;
      const hit=root.elementFromPoint(e.clientX,e.clientY);
      if(hit && sky.contains(hit) && !hit.closest('button'))emptySide=direction(e);
    },{passive:true});
    sky.addEventListener('pointercancel',()=>{emptySide=0;});
    root.addEventListener('pointerdown',e=>{
      if(!e.target.closest('.play') && (playing || fresh))stop();
    },{passive:true});
    sky.addEventListener('click',e=>{
      const fromSky=e.detail>0 && emptySide;
      emptySide=0;
      if(e.target.closest('button') && !fromSky)return;
      e.stopPropagation();
      const next=step+(fromSky || direction(e));
      if(next<0 || next>3)stop();
      else go(next);
    });
    sky.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse' || e.target.closest('button'))delete sky.dataset.side;
      else sky.dataset.side=direction(e)<0?'left':'right';
    });
    sky.addEventListener('pointerleave',()=>delete sky.dataset.side);
    root.addEventListener('click',e=>{
      const b=e.target.closest('button'); if(!b || b.disabled) return;
      if(b.matches('.play'))return playing?stop():go(step===3?0:step,true);
      if(b.dataset.id)return select(+b.dataset.id);
      if(b.dataset.step)return go(+b.dataset.step);
      if(b.matches('.next'))return step===3?go(0,true):go(step+1);
      if(b.matches('.prev'))return go(step-1);
      stop();
      if(b.matches('.more')){
        const g=$('.geometry');g.hidden=!g.hidden;
        b.setAttribute('aria-expanded',String(!g.hidden));b.textContent=g.hidden?'核对三条边　＋':'收起角距表　−';
        return;
      }
      $('.plot').className='plot';
      if(b.matches('.clean'))clean=!clean;
      else {pick=Number(b.dataset.i ?? b.dataset.pick);clean=false;}
      draw();
      if(!b.isConnected)$(b.dataset.i!==undefined?`[data-i="${pick}"]`:`[data-pick="${pick}"]`).focus({preventScroll:true});
    });
    root.addEventListener('keydown',e=>{
      if(!e.target.matches('.shots button') || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();e.stopPropagation();
      select(id===3?4:3);$(`[data-id="${id}"]`).focus({preventScroll:true});
    });
    window.addEventListener('pair-study',e=>select(Number(e.detail?.id)));
    motion.addEventListener('change',()=>{if(motion.matches)stop();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)stop()});
    draw();status();
    new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      if(!entry.isIntersecting && playing)stop();
      if(fresh && entry.intersectionRatio>.4 && !motion.matches)go(0,true);
    },{threshold:[0,.4,.5]}).observe(host);
  }
  if(!document.getElementById('pairStudy') && document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
