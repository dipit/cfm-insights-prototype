/* Drill-down: the archive icon gets an "Archive" label so it is easy to find; feed cards keep the icon only. */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  let raf = 0;
  const label = ()=>{ raf = 0;
    document.querySelectorAll('.v9-acts .v9-ib[title="Archive"]:not(.v30-arch-l)').forEach(b=>{
      b.classList.add('v30-arch-l'); b.insertAdjacentHTML('beforeend','<span>Archive</span>'); b.setAttribute('aria-label','Archive');
    });
  };
  new MutationObserver(()=>{ if(!raf) raf = requestAnimationFrame(label); }).observe(document.body, {childList:true, subtree:true});
  label();
})();
