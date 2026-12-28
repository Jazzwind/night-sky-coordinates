(() => {
  'use strict';
  const player = document.getElementById('filmPlayer');
  const chapters = Array.from(document.querySelectorAll('#film [data-start]'));
  const notice = document.getElementById('filmNotice');
  const times = chapters.map(button => Number(button.dataset.start));
  let requested = null;
  function highlight(){
    const now = requested ?? player.currentTime;
    const active = times.reduce((index, time, j) => now >= time ? j : index, 0);
    chapters.forEach((button, i) => {
      if(i === active && !player.ended) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    });
  }
  function seek(){
    if(requested === null || player.readyState < 1) return;
    const t = requested;
    requested = null;
    player.currentTime = t;
  }
  player.addEventListener('loadedmetadata',seek);
  player.addEventListener('timeupdate',highlight);
  player.addEventListener('ended',highlight);
  player.addEventListener('playing',() => {notice.hidden=true;highlight()});
  player.addEventListener('error',() => {notice.hidden=false});
  chapters.forEach((button,i) => button.addEventListener('click',() => {
    requested = times[i];
    if(player.error) player.load();
    seek();
    const playing = player.play();
    if(playing) playing.catch(e => {if(e.name !== 'AbortError') notice.hidden=false});
    const rect = player.getBoundingClientRect();
    if(rect.top < 68 || rect.bottom > window.innerHeight) player.scrollIntoView({block:'center'});
    highlight();
  }));
})();
