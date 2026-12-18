/* 18 Dec — bug bash fixes (approved by Dipit: "do a bug bash of all these clicks") */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  /* "Ask about this page" → "What needs my action today?" failed when an insight had no recommended action */
  const _pa = v3PageAnswer;
  v3PageAnswer = function(q){
    if(/action today|attention/i.test(q) && typeof v3Scope!=='undefined' && v3Scope==='store'){
      const hi = v3FeedCards().filter(c=>c.dataset.priority==='high');
      if(!hi.length) return 'Nothing needs your action right now.';
      return `${hi.length} insights need your action:<ul>${hi.map(c=>{
        const a = ((c.querySelector('[data-el="action"]')||{}).textContent||'').replace('Recommended action:','').trim();
        return `<li><b>${v3esc(v3T(c))}</b>${a ? ' — ' + v3esc(a) : ' — open it to see the recommended actions'}</li>`; }).join('')}</ul>`;
    }
    return _pa.apply(this, arguments);
  };

  /* Pages outside the prototype (profile, Dashboards, Cases, Help…) show a placeholder by hiding everything else.
     The setup, Customise and admin screens drew into that hidden area, so the page went blank. Clear it first. */
  const clearPh = ()=>{ const ph = document.getElementById('v26-ph'); if(ph && ph.style.display!=='none' && typeof v26Ph==='function') v26Ph(null); };
  const _render = v30Render;
  v30Render = function(){ clearPh(); return _render.apply(this, arguments); };
  ['v30Copilot','v30Responses'].forEach(fn=>{ const f = window[fn]; if(typeof f==='function') window[fn] = function(){ clearPh(); return f.apply(this, arguments); }; });
})();
