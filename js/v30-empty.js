/* 18 Dec — Insights Feeds empty state (approved by Dipit): everything stacked and centred, one "+ Insights Feed" button,
   and a calm note instead of a red warning. The top-right button returns once the first feed exists. */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;
  const _mgr = V30_SCREENS.mgr;
  V30_SCREENS.mgr = function(){
    let h = _mgr.apply(this, arguments);
    if(V30AD.feeds.length) return h;
    h = h.replace(/<button class="v30-btn blue" onclick="v30AdminNew\(\)">[\s\S]*?<\/button>/, '');
    return h.replace(/<div class="v30-empty">[\s\S]*?<\/button><\/div>/, `<div class="v30-empty v30-empty2">
      <span class="v30-bulb">${v30Svg('insight',24)}</span>
      <h2>No Insights Feeds set up yet</h2>
      <p class="v30-empty-p">Start from one of the suggested feeds below, or set one up from scratch.</p>
      <button class="v30-btn blue lg" onclick="v30AdminNew()">${v30Svg('plus',15)}Insights Feed</button>
      <p class="v30-empty-n">${v30Svg('bell',13)}${V30_NOFEED} people with CFM access don’t have an insights feed yet</p></div>`);
  };
})();
