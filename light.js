(()=>{
 const root=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0;
 document.addEventListener('pointermove',event=>{
  if(still.matches||frame)return;
  frame=requestAnimationFrame(()=>{
   const x=event.clientX/innerWidth,y=event.clientY/innerHeight;
   root.style.setProperty('--shine',(12+x*72)+'%');
   root.style.setProperty('--light',(12+x*84)+'%');
   root.style.setProperty('--glide',(x-.5)*8+'px');
   root.style.setProperty('--rise',(y-.5)*5+'px');
   frame=0
  })
 },{passive:true})
})();
