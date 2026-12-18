/* ═══ 18 Dec — after the 16 Dec call with Pradeep (items B3–B7 and E16, approved by Dipit):
   B3  Key metrics step takes less space: one line per metric, with the survey it comes from beside it.
   B4  No figures next to metrics or alerts (a number needs a period, and that raises more questions than it answers).
   B5  Updates and delivery: bright icons for Sprinklr, Email, Slack and Teams.
   B6  Walk-through, "How your feed is ordered": highlights the whole feed, not just the date strip.
   B7  From "Edit your insights setup", clicking an item in the Insights & Alerts menu leaves the setup.
   E16 After time away: a small bubble under "Ask about this page" replaces the welcome-back pop-up,
       and no walk-through starts on this page. ═══ */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  /* B4  drop "now 9.63 out of 10"-style figures from metric and alert descriptions */
  const strip = ()=>{
    const L = V30S.lists;
    (L[5]||[]).forEach(o=>{ if(o.sub) o.sub = o.sub.replace(/\s*·\s*now [\d.]+ out of 10/, ''); });
  };

  /* B3 + B5 */
  const ICON = {
    'In Sprinklr': `<span class="v30-chi spr">${typeof SPR_LOGO!=='undefined' ? SPR_LOGO.replace('#1f2329','#fff') : ''}</span>`,
    'Email digest': '<span class="v30-chi mail"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></span>',
    'Slack': '<span class="v30-chi slack"><svg viewBox="0 0 24 24" width="16" height="16"><rect x="10" y="3" width="3.2" height="18" rx="1.6" fill="#36C5F0"/><rect x="3" y="10.4" width="18" height="3.2" rx="1.6" fill="#ECB22E"/><rect x="5.5" y="5" width="3.2" height="9" rx="1.6" fill="#2EB67D"/><rect x="15.3" y="10" width="3.2" height="9" rx="1.6" fill="#E01E5A"/></svg></span>',
    'Microsoft Teams': '<span class="v30-chi teams"><svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M6 7h10v2.4h-3.8V18h-2.4V9.4H6z"/></svg></span>'
  };
  const _list = v30ListHTML;
  v30ListHTML = function(k){
    strip();
    const S = V30S;
    if(k===3){
      const rows = S.lists[3].map((o,i)=>`<label class="v30-mc${o.on?' on':''}"><input type="checkbox" ${o.on?'checked':''} onchange="v30Toggle(3,${i})">
        <b>${v30E(v30Them(o.l))}</b><small>${v30E(v30Them(o.g||''))}</small>${o.h==='Most used'?'<em>Most used</em>':''}</label>`).join('');
      const none = !S.lists[3].some(o=>o.on);
      return `<div class="v30-mgrid">${rows}</div>
        <div class="v30-acts"><button class="v30-btn pri" ${none?'disabled':''} onclick="v30Finish(3)">Use these</button><span>You can change these later</span></div>`;
    }
    let h = _list.apply(this, arguments);
    if(k===4) h = h.replace(/<span class="v30-ol"><b>(In Sprinklr|Email digest|Slack|Microsoft Teams)<\/b>/g, (m, l)=>ICON[l] + m);
    return h;
  };

  const _asks = v30Asks;
  v30Asks = function(k){ const a = _asks.apply(this, arguments); return k===3 ? a.replace('They’re listed under the survey they come from.', 'Each one shows the survey it comes from.') : a; };

  /* B6  "How your feed is ordered" highlights the whole feed */
  const _tour = v30Tour;
  v30Tour = function(i){
    if(window.v30J==='away' && i>=0){ const o = document.getElementById('v24-tour'); if(o) o.remove(); v24TourI = -1; return; }
    const r = _tour.apply(this, arguments);
    const step = (typeof v30T!=='undefined' && v30T[i]) || null;
    if(step && step[1]==='How your feed is ordered'){
      const d = [...document.querySelectorAll('.v7-date')].find(e=>e.offsetParent), g = document.getElementById('card-grid');
      const hole = document.querySelector('#v24-tour .v24-hole'), tip = document.querySelector('#v24-tour .v24-tip');
      if(d && g && hole && tip){
        d.scrollIntoView({block:'start'}); scrollBy(0, -16);
        const a = d.getBoundingClientRect(), gr = g.getBoundingClientRect(), top = a.top - 8;
        Object.assign(hole.style, {top:top+'px', left:(gr.left-8)+'px', width:(gr.width+16)+'px', height:(innerHeight - top - 24)+'px'});
        tip.setAttribute('style', `right:${innerWidth - gr.right + 24}px;bottom:44px;left:auto;top:auto`);
      }
    }
    return r;
  };
  if(typeof v24Tour!=='undefined' && v24Tour!==v30Tour) v24Tour = v30Tour;

  /* B7  leave "Edit your insights setup" when a menu item is clicked */
  const _l2 = v30L2;
  v30L2 = function(){
    if(document.body.classList.contains('v30-setup') && typeof V30S!=='undefined' && V30S.mode!=='admin') v30SetupLeave();
    return _l2.apply(this, arguments);
  };

  /* E16  welcome-back bubble; remember the journey so no walk-through starts on the after-time-away page */
  const _go = v30Go;
  v30Go = function(m, j){ window.v30J = j; v30WbBubbleClose(); return _go.apply(this, arguments); };
  v30WelcomeBack = function(){
    const a = document.getElementById('v3-ask'); if(!a) return;
    let o = document.getElementById('v30-wbb');
    if(!o){ o = document.createElement('div'); o.id = 'v30-wbb'; document.body.appendChild(o); }
    const unread = [...document.querySelectorAll('#card-grid .insight-card')].filter(c=>c.offsetParent && c.classList.contains('v7-unread')).length;
    o.innerHTML = `<div class="v30-wbb" role="status"><button class="v30-wbb-x" title="Dismiss" onclick="v30WbBubbleClose()">✕</button>
      <p><b>Welcome back, Dipit.</b> You’ve been away since ${typeof LAST_VISIT!=='undefined'?LAST_VISIT:'8 Sep'}: 3 updates and ${unread} unread insights.</p>
      <button class="v30-wbb-go" onclick="v30WbBubbleGo()">${v30Svg('copilot',14)} Ask Copilot to sum up what I missed</button></div>`;
    const r = a.getBoundingClientRect();
    o.style.cssText = `position:fixed;top:${r.bottom+10}px;right:${innerWidth - r.right}px;z-index:60`;
    o.classList.add('show');
  };
  window.v30WbBubbleClose = function(){ const o = document.getElementById('v30-wbb'); if(o){ o.classList.remove('show'); o.innerHTML = ''; } };
  window.v30WbBubbleGo = function(){ v30WbBubbleClose(); v3OpenPageCopilot(); setTimeout(()=>v3PageAsk('Just summarise what I missed'), 250); };
  window.addEventListener('scroll', ()=>{ const o = document.getElementById('v30-wbb'), a = document.getElementById('v3-ask'); if(o && o.innerHTML && a){ const r = a.getBoundingClientRect(); if(r.bottom<0) v30WbBubbleClose(); else o.style.top = (r.bottom+10)+'px'; } }, {passive:true});
  /* the bubble goes when the page changes */
  ['v30L1','v30NavLevel','openInvestigate','v3OpenPageCopilot'].forEach(fn=>{
    const f = window[fn]; if(typeof f!=='function') return;
    window[fn] = function(){ if(fn!=='v3OpenPageCopilot' || document.getElementById('v30-wbb')?.innerHTML) v30WbBubbleClose(); return f.apply(this, arguments); };
  });
  const _l2b = v30L2; v30L2 = function(){ v30WbBubbleClose(); return _l2b.apply(this, arguments); };
})();
