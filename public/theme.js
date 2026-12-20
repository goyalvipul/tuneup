// Set the public palette before the stylesheet paints; no inline scripts required.
(() => {
 const root=document.documentElement;
 const key='tuneup-theme';
 const media=window.matchMedia('(prefers-color-scheme: light)');
 let preference;
 try { const stored=localStorage.getItem(key); if(stored==='light'||stored==='dark') preference=stored; } catch {}
 const apply=()=>{
  const theme=preference||(media.matches?'light':'dark');
  root.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='light'?'#f7f6f3':'#151517');
  const button=document.querySelector('[data-theme-toggle]');
  if(button){
   const label=theme==='light'?'Switch to dark theme':'Switch to light theme';
   button.setAttribute('aria-label',label);
   button.title=label;
   button.querySelector('.theme-label').textContent=theme==='light'?'Dark':'Light';
  }
 };
 apply();
 document.addEventListener('DOMContentLoaded',()=>{
  apply();
  const button=document.querySelector('[data-theme-toggle]');
  if(!button)return;
  button.hidden=false;
  button.addEventListener('click',()=>{
   preference=root.dataset.theme==='light'?'dark':'light';
   try{localStorage.setItem(key,preference)}catch{}
   apply();
  });
 });
 media.addEventListener?.('change',()=>{if(!preference)apply()});
})();
