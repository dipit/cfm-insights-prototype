/* ═══ v30 (15 Dec) — Pradeep's 10 Dec feedback, part 1: structure and navigation.
   1  Two modes as tabs at the bottom: Self-serve (the user sets up their own feed) and Admin-led (an admin sets it up).
   2  Each mode has its own journey toggles at the top; every other prototype view sits under "Other views".
   3f One-column navigation. Level 1: Home, Ask Copilot, Insights & alerts, Dashboards, Cases, Action plans,
      with Help, Settings and the profile at the bottom. Opening Insights & alerts replaces it with level 2
      (Back, All insights, Followed, Shared with me, Shared by me, Archived; Alerts; Customise at the bottom).
   Not applied to customer versions (?customer=…), which keep what was shown to them. ═══ */

const V30_ON = !new URLSearchParams(location.search).get('customer');
const v30E = s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* one icon set; the lightbulb is the Insights icon everywhere */
const V30_IC = {
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  copilot:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v4M17 5h4"/>',
  insight:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>',
  dash:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  cases:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  plans:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 12.5l2.5 2.5 4.5-5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  back:'<path d="M15 18l-6-6 6-6"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  inbox:'<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
  send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  box:'<path d="M3 7h18v13H3zM3 7l2-4h14l2 4M9 12h6"/>',
  bell:'<path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20a2 2 0 004 0"/>',
  sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  chev:'<path d="M6 9l6 6 6-6"/>'
};
const v30Svg = (k,s)=>`<svg width="${s||16}" height="${s||16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${V30_IC[k]}</svg>`;

/* ── 1 / 2  modes and journeys ── */
const V30_MODES = {
  self:  {label:'Self-serve', sub:'The user sets up their own feed', journeys:[
           ['first','First-time user'], ['active','Returning user · active'], ['away','Returning user · after time away']]},
  admin: {label:'Admin-led', sub:'An admin sets up the feed for them', journeys:[
           ['setup','Admin setup'], ['first','First-time user · from the email']]}
};
let v30Mode = 'self', v30J = 'active';

function v30Go(mode, j){
  v30Mode = mode; v30J = j || V30_MODES[mode].journeys[0][0];
  try{ localStorage.setItem('v30-view', v30Mode+'|'+v30J); }catch(e){}
  v30PaintBar();
  document.body.classList.remove('v30-setup'); v30AdminLine(false);
  if(typeof v30SetupLeave==='function') v30SetupLeave();
  if(typeof v15AdminMode==='function') v15AdminMode(false);
  if(typeof v15Close==='function') v15Close();
  v30Fit(); scrollTo(0,0);
  document.body.classList.remove('v30-mailon'); if(typeof v30Me==='function') v30Me(false);
  if(mode==='admin' && v30J==='setup'){ if(typeof v30AdminStart==='function'){ setJourney('returning'); v30AdminStart(); } else v15Journey(); return; }
  v30NavLevel(2);
  if(mode==='self' && v30J==='first'){
    if(typeof v30SetupEnter==='function') v30SetupEnter(); else setJourney('not-setup');
    return;
  }
  if(mode==='self' && v30J==='away'){ setJourney('away'); if(typeof v30WelcomeBack==='function') v30WelcomeBack(); return; }
  if(mode==='admin' && v30J==='first'){ if(typeof v30Email==='function'){ v30Email(); return; } setJourney('first-ready'); v30AdminLine(true); return; }
  setJourney('returning');
}

/* Push: the one visible difference is that the admin set the feed up */
function v30AdminLine(on){
  document.querySelectorAll('.v30-admin-line').forEach(e=>e.remove());
  const b = document.getElementById('first-ready-banner'); if(!on || !b) return;
  const t = [...b.querySelectorAll('p,div,span')].find(e=>/Your insights feed is ready/.test(e.textContent) && e.children.length<4) || b;
  t.insertAdjacentHTML('beforeend', '<span class="v30-admin-line">Your admin set this up for you: Store managers · Store experience and Online experience surveys.</span>');
}
function v30PaintBar(){
  const top = document.getElementById('v30-top'); if(!top) return;
  top.querySelector('.v30-js').innerHTML = V30_MODES[v30Mode].journeys.map(([k,l])=>
    `<button class="v30-j${k===v30J?' on':''}" onclick="v30Go('${v30Mode}','${k}')">${l}</button>`).join('');
  top.querySelector('.v30-mode').textContent = V30_MODES[v30Mode].label + ' ·';
  document.querySelectorAll('#v30-tabs [data-mode]').forEach(b=>b.classList.toggle('on', b.dataset.mode===v30Mode));
}

function v30BuildBar(){
  const sw = document.getElementById('journey-switcher'); if(!sw) return;
  const bar = sw.parentElement;                       // the yellow prototype row
  bar.classList.add('v30-old');
  bar.insertAdjacentHTML('beforebegin', `<div id="v30-top">
      <span class="v30-tag">Prototype</span><span class="v30-mode"></span>
      <div class="v30-js"></div>
      <button class="v30-more" id="v30-more-btn" onclick="document.getElementById('v30-top').classList.toggle('more');v30Fit()">Other views ${v30Svg('chev',13)}</button>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="v30-tabs" role="tablist" aria-label="Prototype mode">
      ${Object.entries(V30_MODES).map(([k,m])=>`<button role="tab" data-mode="${k}" title="${m.sub}" onclick="v30Go('${k}')"><b>${m.label}</b><span>${m.sub}</span></button>`).join('')}
    </div>`);
  // the old journey buttons stay working; they just move under "Other views"
  document.addEventListener('click', e=>{
    const t = document.getElementById('v30-top'); if(!t || !t.classList.contains('more')) return;
    if(!e.target.closest('#v30-top') && !e.target.closest('.v30-old')) t.classList.remove('more');
    else if(e.target.closest('.v30-old .journey-btn')) setTimeout(()=>{ t.classList.remove('more'); document.querySelectorAll('.v30-j').forEach(b=>b.classList.remove('on')); }, 0);
  });
}

// full-screen layers (admin setup) open below the prototype controls
function v30Fit(){ const t = document.getElementById('v30-top'); const w = t && t.parentElement; if(w) document.body.style.setProperty('--v30h', w.getBoundingClientRect().height+'px'); }
function v30NavFit(){ const n = document.getElementById('v30-nav'); if(n) n.style.height = Math.max(360, innerHeight - Math.max(0, n.getBoundingClientRect().top)) + 'px'; }
addEventListener('resize', ()=>{ v30Fit(); v30NavFit(); }); addEventListener('scroll', ()=>v30NavFit(), {passive:true});

/* ── 3f  one-column navigation ── */
const V30_L1 = [['home','Home','home'],['copilot','Ask Copilot','copilot'],['insights','Insights & alerts','insight'],['dashboards','Dashboards','dash'],['cases','Cases','cases'],['plans','Action plans','plans']];
const V30_BADGE = {cases:3, plans:2};
const V30_INS = [['seg-insights','All insights','list'],['seg-followed','Followed','bookmark'],['seg-shared','Shared with me','inbox'],['seg-sharedby','Shared by me','send'],['v3-nav-bin','Archived','box']];
const V30_AL = [['al-mine','My alerts','bell',3],['al-shared','Shared with me','inbox',1],['al-byme','Shared by me','send','']];
let v30Level = 2;

function v30BuildNav(){
  if(document.getElementById('v30-nav')) return;
  const sub = document.getElementById('si-subnav'); if(!sub) return;
  const logo = (typeof SPR_LOGO!=='undefined') ? SPR_LOGO : '';
  sub.insertAdjacentHTML('beforebegin', `<aside id="v30-nav" aria-label="Main menu">
    <div class="v30-l1">
      <div class="v30-logo">${logo}</div>
      ${V30_L1.map(([k,l,ic])=>`<button class="v30-i" data-l1="${k}" onclick="v30L1('${k}')">${v30Svg(ic)}<span>${l}</span>${k==='insights'?'<em class="v30-n" id="v30-n-l1"></em>':V30_BADGE[k]?`<em class="v30-n">${V30_BADGE[k]}</em>`:''}</button>`).join('')}
      <div class="v30-foot">
        <button class="v30-i" data-l1="help" onclick="v30L1('help')">${v30Svg('help')}<span>Help &amp; tutorials</span></button>
        <button class="v30-i" data-l1="settings" onclick="v30L1('settings')">${v30Svg('gear')}<span>Settings</span></button>
        <button class="v30-me" onclick="v30L1('profile')"><i>DS</i><span><b>Dipit Sharma</b><small>Store manager</small></span></button>
      </div>
    </div>
    <div class="v30-l2">
      <button class="v30-back" onclick="v30NavLevel(1)">${v30Svg('back',14)}Back</button>
      <p class="v30-h">Insights &amp; Alerts</p>
      <p class="v30-sec">Insights</p>
      ${V30_INS.map(([id,l,ic])=>`<button class="v30-i" data-for="${id}" onclick="v30L2('${id}')">${v30Svg(ic)}<span>${l}</span><em class="v30-c"></em></button>`).join('')}
      <p class="v30-sec">Alerts</p>
      ${V30_AL.map(([id,l,ic,n])=>`<button class="v30-i" data-al="${id}" onclick="v30Alerts('${l}')">${v30Svg(ic)}<span>${l}</span><em class="v30-c">${n}</em></button>`).join('')}
      <div class="v30-foot">
        <button class="v30-i" id="v30-customise" onclick="v30Customise()">${v30Svg('sliders')}<span>Customise insights feed</span></button>
        <button class="v30-i" onclick="v30Alerts('Alert rules')">${v30Svg('bell')}<span>Customise alert rules</span></button>
      </div>
    </div>
  </aside>`);
  // keep counts and the active item in step with the original Insights menu, which stays (hidden) as the engine
  const sync = ()=>{
    V30_INS.forEach(([id])=>{
      const o = document.getElementById(id), n = document.querySelector(`#v30-nav [data-for="${id}"]`); if(!o || !n) return;
      n.classList.toggle('active', o.classList.contains('active'));
      const c = [...o.querySelectorAll('span,em')].filter(s=>!s.classList.contains('sn-t') && s.textContent.trim()).map(s=>s.textContent.trim())[0] || '';
      n.querySelector('.v30-c').textContent = c;
    });
    const all = document.querySelector('#v30-nav [data-for="seg-insights"] .v30-c'), l1 = document.getElementById('v30-n-l1');
    if(l1 && all) l1.textContent = all.textContent;
  };
  new MutationObserver(sync).observe(sub, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class']});
  sync();
  v30NavLevel(2); setTimeout(v30NavFit, 50);
}
function v30NavLevel(n){
  v30Level = n;
  const nav = document.getElementById('v30-nav'); if(!nav) return;
  nav.classList.toggle('lvl1', n===1);
  nav.querySelectorAll('[data-l1]').forEach(b=>b.classList.toggle('active', b.dataset.l1==='insights' && n===1));
}
function v30L1(k){
  // leaving the setup screens for another menu item closes them; Insights & alerts brings a first-time user back to setup
  if(document.body.classList.contains('v30-setup') && k!=='settings' && typeof v30SetupLeave==='function'){
    if(k==='insights' && typeof V30S!=='undefined' && V30S.mode!=='admin' && V30S.phase!=='gone'){ v30Mark('insights'); return; }
    v30SetupLeave();
  }
  if(k==='insights' && v30Mode==='self' && v30J==='first' && typeof v30SetupEnter==='function' && !window.v30Built){ v30SetupEnter(); return; }
  if(k==='insights'){ v30NavLevel(2); v26Ph(null); segNav('insights'); return; }
  if(k==='help'){ v30NavLevel(2); v26Ph(null); segNav('insights'); setTimeout(()=>v24Tour(0), 300); return; }
  if(k==='copilot' && typeof v30Copilot==='function'){ v30Copilot(); v30Mark(k); return; }
  v27Go(k); v30Mark(k);
}
function v30Mark(k){ document.querySelectorAll('#v30-nav [data-l1]').forEach(b=>b.classList.toggle('active', b.dataset.l1===k)); }
function v30L2(id){ v30Mark('insights'); const o = document.getElementById(id); if(o) o.click(); }
function v30Customise(){ if(typeof v30SetupEdit==='function') v30SetupEdit(); else openDrawer('configure'); }
V26_PH.copilot = ['Ask Copilot','Ask anything about your survey responses.'];
function v30Alerts(t){
  v26Ph('alerts'); v30Mark('insights');
  const ph = document.getElementById('v26-ph'); if(!ph) return;
  ph.innerHTML = `<div class="v26-ph"><h1>${v30E(t)}</h1><div class="v26-ph-box"><p><b>Alerts</b></p><p>Alerts flag known issues straight away, like a sharp CSAT drop. They are set up with your insights feed and appear here, separate from insights.</p><p class="v26-ph-n">The alerts flow isn’t part of this prototype yet.</p>
    <button class="v14-b" onclick="v30L2('seg-insights')">Go to All insights</button></div></div>`;
}

/* headings follow the new names */
(function(){
  const h1 = document.getElementById('page-h1'); if(!h1 || !V30_ON) return;
  const fix = ()=>{ if(h1.textContent.trim()==='My insights') h1.textContent = 'All insights'; };
  new MutationObserver(fix).observe(h1, {childList:true, characterData:true, subtree:true}); fix();
})();

/* ── start ── */
if(V30_ON){
  document.body.classList.add('v30');
  v30BuildBar(); v30BuildNav();
  let saved = null; try{ saved = (localStorage.getItem('v30-view')||'').split('|'); }catch(e){}
  const go = ()=>setTimeout(()=>{ if(saved && V30_MODES[saved[0]] && V30_MODES[saved[0]].journeys.some(j=>j[0]===saved[1])) v30Go(saved[0], saved[1]); else v30Go('self','active'); }, 0);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', go); else go();
}
