'use strict';
(function(){
  const root=document.documentElement;
  let saved;try{saved=localStorage.getItem('biblioteca-tema')}catch{}
  const initial=saved==='dark'||saved==='light'?saved:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  root.dataset.theme=initial;
  const button=document.getElementById('theme-toggle');
  if(!button)return;
  const update=()=>{button.textContent=root.dataset.theme==='dark'?'☀ Tema claro':'☾ Tema escuro';button.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));};
  update();button.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('biblioteca-tema',root.dataset.theme)}catch{}update()});
})();
