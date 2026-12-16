/* Main menu: the platform's Programs at the top (Home removed), then Ask Copilot and Insights & alerts,
   then Audience Management and Creative Library.
   They look and hover like the other items but don't open anything. */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  Object.assign(V30_IC, {
    programs:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>',
    audience:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0121 19"/>',
    creative:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>'
  });
  const ITEMS = [['programs','Programs','programs'],['audience','Audience Management','audience',1],['creative','Creative Library','creative']];
  function add(){
    const ins = document.querySelector('#v30-nav .v30-l1 [data-l1="insights"]');
    if(!ins || document.querySelector('#v30-nav [data-l1="programs"]')) return;
    const btn = ([k,l,ic,more])=>
      `<button class="v30-i v30-plat" data-l1="${k}" type="button">${v30Svg(ic)}<span>${l}</span>${more?'<i class="v30-tri" aria-hidden="true">▸</i>':''}</button>`;
    ins.insertAdjacentHTML('afterend', ITEMS.slice(1).map(btn).join(''));
    const home = document.querySelector('#v30-nav .v30-l1 [data-l1="home"]');
    const first = home || document.querySelector('#v30-nav .v30-l1 [data-l1="copilot"]');
    first.insertAdjacentHTML('beforebegin', btn(ITEMS[0]));
    if(home) home.remove();
  }
  add();
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', add);
})();
