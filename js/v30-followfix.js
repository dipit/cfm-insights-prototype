/* Followed cleanliness insight (INS-04):
   1  remove the old "Every update since you followed" list (unlabelled figure; its What happened column repeated Activity)
   2  complete the Compares line, in the same wording as the other Store experience insights */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  let raf = 0;
  const fix = ()=>{ raf = 0;
    document.querySelectorAll('.v30-every').forEach(e=>e.remove());
    document.querySelectorAll('[data-v3-id="INS-04"] .v26-cmp').forEach(p=>{
      if(p.textContent.trim()==='Compares 01 Jun – 23 Sep 2026 · 261') p.textContent = 'Compares 01 Jun – 23 Sep vs 14 Feb – 31 May 2026 · 261 this period, 568 before';
    });
  };
  new MutationObserver(()=>{ if(!raf) raf = requestAnimationFrame(fix); }).observe(document.body, {childList:true, subtree:true});
})();
