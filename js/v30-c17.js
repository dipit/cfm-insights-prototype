/* 17 Dec — call with Pradeep: a card's comment, share and action-plan icons update as soon as a comment is posted */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  const repaint = id=>document.querySelectorAll(`[data-v7-act="${id}"]`).forEach(e=>{ e.outerHTML = v7Activity(id); });
  const _add = addComment;
  addComment = function(id){ const r = _add.apply(this, arguments); repaint(id); return r; };
})();
