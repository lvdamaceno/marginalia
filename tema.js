'use strict';
(function(){
  const root=document.documentElement;
  let saved;try{saved=localStorage.getItem('marginalia-tema')||localStorage.getItem('biblioteca-tema-v2')}catch{}
  const initial=saved==='dark'?'dark':'light';
  root.dataset.theme=initial;
  const button=document.getElementById('theme-toggle');
  if(!button)return;
  const update=()=>{button.textContent=root.dataset.theme==='dark'?'☀ Tema claro':'☾ Tema escuro';button.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));};
  update();button.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('marginalia-tema',root.dataset.theme)}catch{}update()});
})();
