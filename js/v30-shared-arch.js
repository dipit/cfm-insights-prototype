/* Shared with me drill-down:
   1  "Delete" becomes "Archive" with the same reasons as everywhere else; archiving removes it from Shared with me.
   2  The Evidence box that only said "As shared · KSA · 42 stores" is removed (What happened already gives the scope). */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  window.v30ShArchive = function(ev, shareId, insightId){
    v3DismissMenu(ev, insightId);
    const m = document.getElementById('v3-dm'); if(!m) return;
    const go = m.querySelector('[data-v7-dismiss-go]');
    if(go){ go.textContent = 'Archive'; go.onclick = e=>{ e.stopPropagation(); v3CloseDm(); v30ShDone(shareId); }; go.removeAttribute('onclick'); }
  };
  function v30ShDone(shareId){
    const s = sharedWithMe.find(x=>x.id===shareId); if(!s) return;
    const wasUnread = s.unread;
    s.dismissed = true; s.unread = false; renderSharedTab(); updateSharedBadge();
    toastAction('Archived', 'Undo', ()=>{ s.dismissed = false; s.unread = wasUnread; renderSharedTab(); updateSharedBadge(); });
  }
  let raf = 0;
  const fix = ()=>{ raf = 0;
    document.querySelectorAll('.v9-acts [onclick^="dismissShare("]').forEach(b=>{
      const sid = (b.getAttribute('onclick').match(/dismissShare\('([^']+)'\)/)||[])[1], iid = b.dataset.v3DismissPanel || '';
      b.setAttribute('onclick', `v30ShArchive(event,'${sid}','${iid}')`); b.title = 'Archive';
    });
    document.querySelectorAll('[data-v30-shared] .id-sect').forEach(s=>{
      const h = s.querySelector(':scope > .v6-sh b'); if(!h || h.textContent.trim()!=='Evidence') return;
      const rest = [...s.children].filter(c=>!c.classList.contains('v6-sh')).map(c=>c.textContent.trim()).join(' ').trim();
      if(/^As shared ·[^·]*·[^·]*$/.test(rest) || !rest) s.remove();
    });
  };
  new MutationObserver(()=>{ if(!raf) raf = requestAnimationFrame(fix); }).observe(document.body, {childList:true, subtree:true});
})();
