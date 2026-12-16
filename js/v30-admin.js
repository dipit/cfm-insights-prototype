/* ═══ v30 (16 Dec) — Pradeep's points 6 and 7, approved by Dipit.
   6  Admin setup (Push), one clean path: Settings → Insights Feeds → empty manager → + Insights Feed →
      the same setup chat as self-serve, plus three admin-only steps at the end (custom fields, who gets this feed,
      feed name) → Go live → the manager lists the feed as Live, as a card.
      "Survey Insights" is called "Insights Feeds". Suggested feeds open the chat with their answers filled in.
      No survey or question selection: insights cover every survey each person can access.
   7  First-time user (Push): the first email (Pradeep's proposal, with the prototype's own figures)
      → "Open my Insights Feed" → the same first feed and walk-through as self-serve. ═══ */

const V30_SUGG = [
  {id:'sm', name:'Store manager', group:'Store managers', n:214, obj:'Coach store staff, fix till and shop-floor issues', metrics:['Overall satisfaction, store','NPS'], freq:'Weekly', alerts:'Satisfaction drops, payment failures',
   role:'Store managers run one store each. Each week they decide what to fix in the store and which staff to coach.', goals:['Fix store problems','Coach staff']},
  {id:'am', name:'Area manager', group:'Area managers', n:38, obj:'Spot stores that need help, decide where to send support', metrics:['Overall satisfaction, store','NPS'], freq:'Weekly', alerts:'Store satisfaction drops',
   role:'Area managers look after about 30 stores each. They decide which stores need attention and where to send support.', goals:['Compare with other stores','Raise with head office']},
  {id:'cx', name:'Central CX', group:'Central CX team', n:6, obj:'Track themes across surveys, raise issues with other teams', metrics:['NPS','Overall satisfaction, online'], freq:'Weekly', alerts:'NPS drops, new themes',
   role:'The central CX team tracks what customers say across all surveys and raises issues with the teams that own them.', goals:['Raise with head office','Check changes worked']},
  {id:'cp', name:'Checkout & payments', group:'Checkout & payments team', n:5, obj:'Find where payment goes wrong and what to fix first', metrics:['Overall satisfaction, store'], freq:'Daily', alerts:'Complaint spikes',
   role:'The checkout and payments team owns the till, card machines and online payment. They want to know where payment goes wrong and what to fix first.', goals:['Fix store problems']}
];
const V30_NOFEED = 263;
let V30AD = {feeds:[], showAll:false};

/* ── screens drawn by v30Render ── */
var V30_SCREENS = {
  gs: ()=>{
    const card = (ic,l,k)=>`<button class="v30-gsc${k?' hot':''}" onclick="${k?'v30AdminManager()':"toast('Not part of this prototype')"}">${k?'<em>New</em>':''}${v30Svg(ic,22)}<span>${l}</span></button>`;
    return `<div class="v30-page"><div class="v30-head"><h1>Global Settings</h1></div>
      <input class="v30-gss" placeholder="Search settings">
      <h3 class="v30-gsh">Program Settings</h3><div class="v30-gsg">${card('gear','Roles')}${card('cases','Accounts')}${card('dash','Hierarchies')}${card('link2','Data Connectors')}${card('insight','Insights Feeds',1)}</div>
      <h3 class="v30-gsh">Response Case Settings</h3><div class="v30-gsg">${card('bell','Response Case Status')}${card('edit','Response Case Properties Widget')}${card('clock','Escalation Criteria')}${card('cases','Canned Responses')}</div>
      <h3 class="v30-gsh">Custom Fields</h3><div class="v30-gsg">${card('edit','Transaction Fields')}${card('edit','Response Custom Fields')}${card('list','Unified Surveys')}</div></div>`;
  },
  mgr: ()=>{
    const F = V30AD.feeds, left = Math.max(0, V30_NOFEED - F.filter(f=>f.live).reduce((n,f)=>n+f.n,0));
    const sugg = V30_SUGG.filter(s=>!F.some(f=>f.sid===s.id)), shown = V30AD.showAll ? sugg : sugg.slice(0,3);
    const row = (k,v)=>`<div class="v30-fr"><span>${k}</span><b>${v30E(v)}</b></div>`;
    const feedCard = (f,i)=>`<div class="v30-fc">
        <div class="v30-fch"><b>${v30E(f.name)}</b><em class="${f.live?'live':'paused'}">${f.live?'Live':'Paused'}</em></div>
        <p class="v30-fcs">${v30E(f.who)} · ${f.n} people</p>
        ${row('Goals', f.goals)}${row('Key metrics', f.metrics)}${row('Updates', f.updates)}${row('Instant alerts', f.alerts||'None')}
        <div class="v30-fcf"><button class="v30-btn" onclick="v30AdminEdit(${i})">${v30Svg('edit',14)}Edit</button>
          <button class="v30-btn" onclick="V30AD.feeds[${i}].live=!V30AD.feeds[${i}].live;v30Render()">${f.live?'Pause':'Resume'}</button>
          <button class="v30-btn" onclick="v30AdminDup(${i})">Duplicate</button><span>Edited just now by you</span></div></div>`;
    const sugCard = s=>`<div class="v30-fc sug"><span class="v30-sg">${v30Svg('copilot',12)} Suggested</span>
        <div class="v30-fch"><b>${s.name}</b></div><p class="v30-fcs">${s.n} people</p>
        ${row('Goals', s.obj)}${row('Key metrics', s.metrics.join(', '))}${row('Updates', s.freq)}${row('Instant alerts', s.alerts)}
        <div class="v30-fcf"><button class="v30-btn" onclick="v30AdminNew('${s.id}')">Review and set up</button></div></div>`;
    return `<div class="v30-page">
      <div class="v30-head"><div><h1>Insights Feeds (${F.length})</h1></div><button class="v30-btn blue" onclick="v30AdminNew()">${v30Svg('plus',15)}Insights Feed</button></div>
      <p class="v30-mdesc">Give each group a ready-made insights feed, so they see what matters to their role from day one. Choose who gets it and what it focuses on. People can still customise their own.</p>
      ${F.length ? `${left ? `<p class="v30-warn inline">${v30Svg('bell',14)} ${left} users with CFM permissions have no insights feed yet</p>` : ''}<div class="v30-fgrid">${F.map(feedCard).join('')}</div>`
        : `<div class="v30-empty"><span class="v30-bulb">${v30Svg('insight',24)}</span><h2>No Insights Feeds set up yet</h2>
          <p class="v30-warn">${v30Svg('bell',14)} ${V30_NOFEED} users with CFM permissions have no insights feed configured</p>
          <button class="v30-btn blue lg" onclick="v30AdminNew()">${v30Svg('plus',15)}Insights Feed</button></div>`}
      ${sugg.length ? `<h3 class="v30-sugh">Suggested Insights Feeds</h3><p class="v30-sugp">Based on all the surveys and user groups in this workspace.</p>
        <div class="v30-fgrid">${shown.map(sugCard).join('')}</div>
        ${!V30AD.showAll && sugg.length>3 ? `<button class="v30-link left" onclick="V30AD.showAll=true;v30Render()">See all ${sugg.length} suggestions</button>` : ''}` : ''}
    </div>`;
  },
  email: ()=>{
    const ins = [
      ['INS-05','Needs attention','Checkout & payments','Anomaly','Payment-failure complaints spiked on 14–15 Sep','11 shoppers said card or wallet payments failed at the till. Usually about 1 shopper a week mentions this.','Payment-failure mentions','12×','against about 1 in a usual week','neg'],
      ['INS-04','Needs attention','Cleanliness','Key driver','Store & fitting-room cleanliness is most associated with low satisfaction','Cleanliness is the part of the visit most linked with overall satisfaction, and the lowest-rated of the 5.','Cleanliness score','7.4<small>/10</small>','▼ from 8.0 in Feb–May','neg'],
      ['INS-06','Bright spot','Staff','Period comparison','Staff helpfulness is the most-praised part of the visit','The highest-scoring of 5 service factors, and still rising. Promoters mention friendly, helpful staff more than anything else.','Staff helpfulness score','9.1<small>/10</small>','▲ from 8.8 in Feb–May','pos']];
    return `<div class="v30-mail">
      <div class="v30-mbar">${v30Svg('list',16)}<b>Mail</b><span class="v30-msrch">Search</span><i>DS</i></div>
      <div class="v30-mhead"><h1>Your first Insights Feed: 3 things need your attention at RT ATYAF MALL</h1>
        <div class="v30-mfrom">${v30Logo()}<div><b>Sprinklr Survey Insights</b> &lt;insights@notifications.sprinklr.com&gt;<small>To: Dipit Sharma</small></div><span>Mon 28/09/2026 08:02</span></div></div>
      <div class="v30-mbody"><div class="v30-mcard">
        <div class="v30-mtop"><b>${v30Svg('insight',16)} Insights Feed</b><span>Edition #1 · Mon 28 Sep</span></div>
        <div class="v30-min">
          <span class="v30-mchip">Your first edition</span>
          <h2>Welcome to your Insights Feed, Dipit</h2>
          <p>Every week, this email sums up what shoppers at your store said in their surveys, focused on what matters most to you: fixing store problems and coaching staff.</p>
          <div class="v30-mstats"><div><b>261</b><span>responses read</span></div><div><b>8</b><span>insights in your feed</span></div><div><b class="neg">3</b><span>need your attention</span></div><div><b class="pos">2</b><span>bright spots</span></div></div>
          <div class="v30-mgoal"><p class="v30-mgh"><b>${v30Svg('copilot',14)} What’s holding your store back</b><span>Your goal: fix store problems</span></p>
            <div class="v30-mgk"><div><small>Overall satisfaction</small><b>9.63</b><em class="pos">▲ 0.40 vs Feb–May</em></div><p>Shoppers are happier overall, but two things pull scores down at your store, and one holds them up.</p></div>
            <ol><li><span>Payment failures at the till, 14–15 Sep</span><em class="neg">12× usual</em></li><li><span>Store and fitting-room cleanliness</span><em class="neg">7.4 / 10</em></li><li><span>Helpful staff</span><em class="pos">9.1 / 10</em></li></ol>
            <p class="v30-mfix"><b>Start with:</b> confirm the till failures with IT, then look at fitting-room cleaning at weekends.</p></div>
          <p class="v30-mtop3"><b>Your top 3 insights</b><span>Store experience survey · 01 Jun – 23 Sep</span></p>
          ${ins.map(([id,p,t,ty,ti,su,ml,v,d,c],i)=>`<div class="v30-mi ${c}"><div><p class="v30-mtags"><span class="${c}">● ${p}</span><span>${t}</span><span>${ty}</span></p><b>${i+1}. ${ti}</b><p>${su}</p></div>
            <div class="v30-mv"><small>${ml}</small><b class="${c}">${v}</b><em class="${c}">${d}</em><button onclick="v30EmailOpen('${id}')">Investigate →</button></div></div>`).join('')}
          <div class="v30-mcta"><b>5 more insights are waiting in your feed</b><p>Open your feed to see where each issue happened, read what shoppers said, and turn insights into action plans for your team.</p>
            <button onclick="v30EmailOpen()">Open my Insights Feed →</button><small>Takes you to Sprinklr. A quick tour will show you around.</small></div>
          <p class="v30-mft">You’re getting this because your admin added you to the Store manager feed. Your next update arrives Monday 5 Oct.<br><a>Manage email settings</a> · Sent by Sprinklr Survey Insights</p>
        </div></div></div></div>`;
  }
};

/* ── admin flow ── */
function v30Me(admin){ const m = document.querySelector('.v30-me small'); if(m) m.textContent = admin ? 'CFM admin' : 'Store manager'; }
function v30AdminStart(){ v30Me(true);
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  V30S = v30Fresh(); V30S.mode = 'admin'; V30S.phase = 'gs';
  document.body.classList.add('v30-setup');
  v30NavLevel(1); v30Mark('settings');
  v30Render();
}
function v30AdminManager(){ v30Me(true); V30S = v30Fresh(); V30S.mode = 'admin'; V30S.phase = 'mgr'; document.body.classList.add('v30-setup'); v30NavLevel(1); v30Mark('settings'); v30Render(); scrollTo(0,0); }
function v30AdminNew(sid){
  V30S = v30Fresh(); V30S.mode = 'admin'; V30S.groups = []; V30S.role = '';
  const s = V30_SUGG.find(x=>x.id===sid);
  if(!s){ V30S.phase = 'hero'; v30Render(); return; }
  // a suggestion fills in everything Copilot can; the admin confirms who gets it, then names it
  V30S.sid = s.id; V30S.role = s.role; V30S.freq = s.freq; V30S.groups = [s.group];
  V30S.lists[2].forEach(o=>o.on = s.goals.includes(o.s));
  V30S.lists[3].forEach(o=>o.on = s.metrics.includes(o.s));
  V30S.lists[2].forEach(o=>{ if(o.on) o.h = 'Suggested'; else o.h = ''; });
  Object.assign(V30S, {phase:'chat', done:{1:1,2:1,3:1,4:1,5:1,6:1}, active:7, name: s.name + ' feed'});
  v30Render(true);
}
function v30GoLive(){
  if(!v30AllDone()) return;
  const S = V30S, f = {sid:S.sid, name:S.name, who:[...S.groups, ...S.quick].join(', ') || 'Selected people', n:v30People(), live:true,
    goals:v30On(2).join(', '), metrics:v30On(3).join(', '), updates:[S.freq, ...v30On(4)].join(' · '), alerts:v30On(5).join(', '), state:JSON.parse(JSON.stringify(S))};
  if(S.edit && S.idx!=null) V30AD.feeds[S.idx] = f; else V30AD.feeds.push(f);
  v30AdminManager();
  toast(S.edit ? 'Changes saved. People see them from the next update.' : `“${f.name}” is live. ${f.n} people get their first insights within 24 hours.`);
}
function v30AdminEdit(i){ const st = JSON.parse(JSON.stringify(V30AD.feeds[i].state)); V30S = Object.assign(st, {edit:true, idx:i, active:V30_REV, phase:'chat'}); v30Render(true); }
function v30AdminDup(i){ const f = JSON.parse(JSON.stringify(V30AD.feeds[i])); f.name += ' (copy)'; f.live = false; f.sid = null; f.state.name = f.name; V30AD.feeds.push(f); v30Render(); }

/* ── 7  the first email, then the feed ── */
function v30Email(){ v30Me(false);
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  setJourney('first-ready');
  if(typeof v24Tour==='function') v24Tour(-1);
  V30S = v30Fresh(); V30S.phase = 'email';
  document.body.classList.add('v30-setup', 'v30-mailon');
  v30Render(); scrollTo(0,0);
}
function v30EmailOpen(id){
  document.body.classList.remove('v30-mailon');
  v30SetupLeave(); v30NavLevel(2);
  setJourney('first-ready'); v30AdminLine(true);
  if(id) setTimeout(()=>{ if(typeof v24Tour==='function') v24Tour(-1); const c = document.querySelector(`#card-grid .insight-card[data-id="${id}"]`); if(c) openInvestigate(c); }, 200);
}

if(V30_ON){
  Object.assign(V30_IC, {link2:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>', clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'});
  const _v30L1A = v30L1;
  v30L1 = function(k){ if(k==='settings'){ v30AdminStart(); return; } v30Me(false); document.body.classList.remove('v30-mailon'); if(document.body.classList.contains('v30-setup') && V30S.mode==='admin') v30SetupLeave(); return _v30L1A.apply(this, arguments); };
}
