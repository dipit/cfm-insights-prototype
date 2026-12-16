/* Share pop-up: the User groups and Users lists close on a click outside them or on Esc.
   Ticking names keeps the list open so several people can be picked in one go. */
(function(){
  function isOpen(){ return typeof v26Sh!=='undefined' && v26Sh && v26Sh.open && document.getElementById('v26-share'); }
  function close(){ v26Sh.open = ''; v26Sh.q = ''; v26ShRender(); }
  document.addEventListener('mousedown', e=>{
    if(!isOpen()) return;
    if(e.target.closest && e.target.closest('#v26-share .v26-dd')) return;
    close();
  }, true);
  window.addEventListener('keydown', e=>{
    if(e.key!=='Escape' || !isOpen()) return;
    e.stopImmediatePropagation(); e.preventDefault(); close();
  }, true);
})();
