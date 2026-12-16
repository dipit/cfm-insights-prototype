/* ═══ v30 (15 Dec) — Pradeep's 10 Dec feedback, part 2: the first-time user's setup, in one flow.
   3a/3b  No journey tabs, no Copilot and no Insights menu until the feed exists.
   3c     One Insights icon (the lightbulb), a card that explains what you get, one button: Get started.
   3d/3e  Setup is one chat, built on Pradeep's "Insights setup – One chat prototype": the first answer goes into
          the chat; the chat scrolls inside the page while "What I have learned so far" stays fixed, with
          placeholders for the steps still to come (no stepper); AI turns carry the Sprinklr logo; step names are
          all statements; key metrics are listed under the survey they come from; "Weekly (Recommended)".
   3f     No separate "ready to build" screen: the chat ends with a review, and Build stays disabled (with a hint)
          until every step is answered.
   3g     Building happens on the same page ("Edit setup", no Copilot), the first insights load in place,
          and the walk-through starts.
   3h     Walk-through rewritten: welcome, how insights are ordered, alerts, Shared with me + Shared by me together.
   3i     "Customise insights feed" reopens this same chat with your answers filled in.
   Sample content: the store manager at RT ATYAF MALL, using figures already in the prototype. ═══ */

/* 16 Dec (approved): the same chat serves the admin (Push) setup, with three admin-only steps at the end
   (custom fields, who gets this feed, feed name); step 4 becomes "Updates and delivery" in both flows;
   self-serve shows the admin's custom fields read-only; no survey or question selection in either flow. */
const V30_REV = 9;
const V30_NAMES = {
  self: {1:'Your role', 2:'Your goals', 3:'Your key metrics', 4:'Updates and delivery', 5:'Instant alerts'},
  admin:{1:'Their role', 2:'Their goals', 3:'Key metrics', 4:'Updates and delivery', 5:'Instant alerts', 6:'Custom fields', 7:'Who gets this feed', 8:'Feed name'}
};
const v30Keys = ()=>V30S.mode==='admin' ? [1,2,3,4,5,6,7,8] : [1,2,3,4,5];
const v30Name = k=>V30_NAMES[V30S.mode==='admin'?'admin':'self'][k];
const V30_STEPS = V30_NAMES.self;
const V30_FIELDS_SELF = 'Store, City, Visit type';
const V30_STARTERS = [
  ['Run one store','Fix problems and coach staff','I manage the RT ATYAF MALL store. Each week I decide what to fix in the store and which staff to coach.'],
  ['Look after several stores','Compare stores and regions','I look after 30 stores in one region and decide which stores need attention and what to fix first.'],
  ['Own one area, like checkout','Find what goes wrong and why','I own checkout and payments across our stores. I want to know where it goes wrong and what to fix first.']
];
const V30_GROUPS = [['Store managers',214],['Area managers',38],['Checkout & payments team',5],['Central CX team',6],['CX head',4]];
const V30_QUICK = [['Store managers, KSA',42],['Store managers, UAE',31],['New store managers this month',9]];
const v30Fresh = ()=>({
  mode:'self', phase:'entry', active:1, done:{}, edited:{}, draft:'', freq:'Weekly', edit:false, name:'', groups:['Store managers'], people:'', quick:[],
  role: V30_STARTERS[0][2],
  lists:{
    2:[{l:'Which problems to fix in my store', s:'Fix store problems', h:'From your answer', on:true},
       {l:'Which staff or shifts to coach', s:'Coach staff', h:'From your answer', on:true},
       {l:'Whether a change I made worked', s:'Check changes worked', h:'', on:false},
       {l:'How my store compares with other stores', s:'Compare with other stores', h:'', on:false},
       {l:'Which issues to raise with head office', s:'Raise with head office', h:'', on:false}],
    3:[{g:'Store experience survey', l:'Overall satisfaction', sub:'now 9.63 out of 10', s:'Overall satisfaction, store', h:'Most used', on:true},
       {g:'Store experience survey', l:'Likelihood to recommend', sub:'NPS', s:'NPS', h:'', on:false},
       {g:'Store experience survey', l:'Staff helpfulness', sub:'now 9.1 out of 10', s:'Staff helpfulness', h:'', on:false},
       {g:'Store experience survey', l:'Store cleanliness', sub:'now 7.4 out of 10', s:'Store cleanliness', h:'', on:false},
       {g:'Online experience survey', l:'Overall satisfaction', sub:'online orders', s:'Overall satisfaction, online', h:'Most used', on:true},
       {g:'Online experience survey', l:'Delivery speed', sub:'online orders', s:'Delivery speed', h:'', on:false},
       {g:'All your surveys', l:'Responses a week', sub:'now about 16 at your store', s:'Responses a week', h:'', on:false}],
    4:[{l:'In Sprinklr', sub:'Your feed, with a notification for each update', s:'In Sprinklr', on:true, lock:true},
       {l:'Email digest', sub:'The top insights by email, linking back to the feed', s:'Email', on:true},
       {l:'Slack', sub:'#store-ops · connected by your admin', s:'Slack', on:false},
       {l:'Microsoft Teams', sub:'Store managers › General · connected by your admin', s:'Teams', on:false}],
    5:[{l:'Overall satisfaction drops sharply', sub:'Store experience survey · now 9.63 out of 10', s:'Satisfaction drops', on:true},
       {l:'A complaint topic spikes', sub:'Like the payment failures at the till on 14–15 Sep', s:'Complaint spikes', on:true},
       {l:'Responses a week drop sharply', sub:'Usually about 16 · a sign the survey itself has a problem', s:'Response drops', on:true},
       {l:'Staff helpfulness drops sharply', sub:'Store experience survey · now 9.1 out of 10', s:'Staff helpfulness drops', on:false}],
    6:[{l:'Store', h:'Used to tell one store from another', s:'Store', on:true, d:''},
       {l:'Country', h:'Used to compare countries', s:'Country', on:true, d:''},
       {l:'City', h:'Used to spot city-level patterns', s:'City', on:true, d:''},
       {l:'Product category', h:'Used to find which products comments are about', s:'Product category', on:true, d:''},
       {l:'Visit type', h:'In store, click & collect or return', s:'Visit type', on:true, d:''},
       {l:'Loyalty tier', h:'Members often score differently from other shoppers', s:'Loyalty tier', on:true, d:''},
       {l:'Basket value', h:'Useful once you say what counts as a big basket', s:'Basket value', on:true, d:''},
       {l:'Customer ID', h:'Not useful: a different value for every respondent', s:'Customer ID', on:false, d:'', bad:true}]
  }
});
let V30S = v30Fresh();
const v30Logo = ()=>`<span class="v30-ai" aria-hidden="true">${typeof SPR_LOGO!=='undefined' ? SPR_LOGO.replace('#1f2329','#fff') : ''}</span>`;
const v30On = k=>V30S.lists[k].filter(o=>o.on).map(o=>o.s);
const v30Them = s=>V30S.mode!=='admin' ? s : String(s).replace(/\bmy store\b/g,'their store').replace(/\bI made\b/g,'they made').replace(/at your store/g,'per store').replace(/\byour surveys\b/gi,'their surveys');
function v30RoleName(t){
  if(V30S.mode==='admin' && V30S.sid && typeof V30_SUGG!=='undefined'){ const g = V30_SUGG.find(x=>x.id===V30S.sid); if(g) return g.name; }
  if(/30 stores|several stores|region|area manager/i.test(t)) return 'Area manager';
  if(/checkout|payment/i.test(t)) return 'Checkout and payments';
  if(/themes across|central cx|other teams/i.test(t)) return 'Central CX';
  if(/store/i.test(t)) return 'Store manager';
  return t.length>40 ? t.slice(0,40)+'…' : t;
}
const v30People = ()=>V30S.groups.reduce((n,g)=>n+((V30_GROUPS.find(x=>x[0]===g)||[0,0])[1]),0) + V30S.quick.reduce((n,q)=>n+((V30_QUICK.find(x=>x[0]===q)||[0,0])[1]),0) + (V30S.people.trim() ? V30S.people.split(',').filter(x=>x.trim()).length : 0);

/* ── entering and leaving ── */
function v30Root(){
  let r = document.getElementById('v30-ft');
  if(!r){ const m = document.getElementById('main-col'); m.insertAdjacentHTML('beforeend','<div id="v30-ft"></div>'); r = document.getElementById('v30-ft'); }
  return r;
}
function v30SetupEnter(){
  V30S = v30Fresh(); window.v30Built = false;
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  setJourney('not-setup');
  document.body.classList.add('v30-setup');
  v30NavLevel(1); v30Mark('insights');
  v30Render();
}
function v30SetupEdit(){
  V30S = v30Fresh();
  Object.assign(V30S, {phase:'chat', active:V30_REV, edit:true, done:{1:1,2:1,3:1,4:1,5:1}});
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  document.body.classList.add('v30-setup');
  v30Render(true);
}
function v30SetupLeave(){
  V30S.phase = 'gone';
  document.body.classList.remove('v30-setup');
  const r = document.getElementById('v30-ft'); if(r) r.innerHTML = '';
}
function v30Cancel(){
  if(V30S.mode==='admin'){ v30AdminManager(); return; }
  if(V30S.edit){ v30SetupLeave(); return; }
  V30S = v30Fresh(); v30Render();
}

/* ── steps ── */
function v30Next(){ const k = v30Keys().find(k=>!V30S.done[k]); return k || V30_REV; }
function v30Finish(k, patch){
  if(k===1 && !V30S.done[2]) v30Preset();
  if(V30S.done[k]) V30S.edited[k] = true;
  V30S.done[k] = true;
  Object.assign(V30S, patch||{});
  V30S.draft = ''; V30S.active = v30Next(); V30S.phase = 'chat';
  v30Render(true);
}
function v30Toggle(k,i){ const o = V30S.lists[k][i]; if(o.lock) return; o.on = !o.on; v30Render(); }
function v30EditStep(n){ V30S.active = n; v30Render(true); }
function v30Send(){
  const k = V30S.active, t = (V30S.draft||'').trim();
  if(k===1){ if(t) V30S.role = t; return v30Finish(1); }
  if(k===4){ if(t) v30Finish(4, {freq:t}); return; }
  if(k===8){ if(t) v30Finish(8, {name:t}); return; }
  if(k===7){ if(t){ V30S.people = (V30S.people ? V30S.people+', ' : '') + t; } return v30Finish(7); }
  if([2,3,5,6].includes(k)){ if(t) V30S.lists[k].push({l:t, s:t, h:'Added by you', on:true, d:'', g: k===3 ? 'Added by you' : undefined}); return v30Finish(k); }
  if(k===V30_REV && t){ V30S.lists[2].push({l:t, s:t, h:'Added by you', on:true}); V30S.edited[2] = true; V30S.draft = ''; v30Render(true); }
}
/* 16 Dec: the recommended setup follows the role — store manager, area manager, or checkout and payments */
const V30_PRESETS = {
  'Store manager':        {goals:['Fix store problems','Coach staff'], metrics:['Overall satisfaction, store','Overall satisfaction, online'], freq:'Weekly', alerts:['Satisfaction drops','Complaint spikes','Response drops']},
  'Area manager':         {goals:['Compare with other stores','Raise with head office'], metrics:['Overall satisfaction, store','NPS'], freq:'Weekly', alerts:['Satisfaction drops','Complaint spikes']},
  'Checkout and payments':{goals:['Fix store problems','Check changes worked'], metrics:['Overall satisfaction, store','Overall satisfaction, online'], freq:'Daily', alerts:['Complaint spikes']}
};
function v30Preset(){
  if(V30S.mode==='admin') return;
  const p = V30_PRESETS[v30RoleName(V30S.role)]; if(!p) return;
  V30S.lists[2].forEach(o=>{ if(o.h==='Added by you') return; o.on = p.goals.includes(o.s); o.h = o.on ? 'From your answer' : ''; });
  V30S.lists[3].forEach(o=>{ if(o.h==='Added by you') return; o.on = p.metrics.includes(o.s); });
  V30S.lists[5].forEach(o=>{ if(o.h==='Added by you') return; o.on = p.alerts.includes(o.s); });
  V30S.freq = p.freq;
}
function v30Skip(){
  if(!V30S.done[1]) v30Preset();
  v30Keys().forEach(k=>V30S.done[k] = true);
  if(V30S.mode==='admin' && !String(V30S.role).trim() && typeof V30_SUGG!=='undefined'){ V30S.role = V30_SUGG[0].role; V30S.sid = 'sm'; }
  if(V30S.mode==='admin' && !V30S.groups.length) V30S.groups = ['Store managers'];
  if(V30S.mode==='admin' && !V30S.name) V30S.name = v30RoleName(V30S.role) + ' feed';
  V30S.active = V30_REV; V30S.phase = 'chat'; v30Render(true);
}
function v30AllDone(){ return v30Keys().every(k=>V30S.done[k]); }

/* ── render ── */
function v30Render(scroll){
  const r = v30Root(), S = V30S;
  if(S.phase==='entry') r.innerHTML = v30EntryHTML();
  else if(S.phase==='hero') r.innerHTML = v30HeroHTML();
  else if(S.phase==='building') r.innerHTML = v30BuildHTML();
  else if(typeof V30_SCREENS!=='undefined' && V30_SCREENS[S.phase]) r.innerHTML = V30_SCREENS[S.phase]();
  else {
    const th = document.getElementById('v30-thread'), keep = th ? th.scrollTop : 0;
    r.innerHTML = v30ChatHTML();
    const t = document.getElementById('v30-thread');
    if(t){
      if(scroll){
        const tgt = document.getElementById('v30-b'+S.active);
        t.scrollTop = (S.active===V30_REV || !tgt) ? t.scrollHeight : Math.max(0, tgt.offsetTop - 12);
      } else t.scrollTop = keep;
    }
    const inp = document.getElementById('v30-input'); if(inp && scroll) inp.focus({preventScroll:true});
  }
}

function v30EntryHTML(){
  return `<div class="v30-page"><div class="v30-entry">
    <span class="v30-bulb">${v30Svg('insight',26)}</span>
    <h1>Get your insights feed</h1>
    <p class="v30-lead">Each week, Sprinklr Copilot reads your customers’ survey responses and tells you what changed, why it happened and what needs your attention, so you don’t have to build dashboards or read every comment.</p>
    <div class="v30-get">
      <div><b>What changed</b><span>Spikes, drops and new topics in your survey responses, with the number behind each one.</span></div>
      <div><b>Why it happened</b><span>Where it happened, what customers said, and how sure Copilot is.</span></div>
      <div><b>What to do next</b><span>Suggested actions you can take yourself or share with your team.</span></div>
    </div>
    <p class="v30-small">Setup takes about two minutes. Tell Copilot what you’re responsible for and it does the rest.</p>
    <button class="v30-btn pri lg" onclick="V30S.phase='hero';v30Render()">Get started</button>
  </div></div>`;
}

function v30Head(){
  const S = V30S;
  if(S.mode==='admin') return `<div class="v30-head"><div><p class="v30-crumb"><button onclick="v30AdminManager()">Insights Feeds</button> › ${S.edit?v30E(S.name):'New insights feed'}</p><h1>${S.edit?'Edit insights feed':'New insights feed'}</h1></div>
    <button class="v30-btn" onclick="v30Cancel()">${v30Svg('x',14)}Cancel</button></div>`;
  return `<div class="v30-head"><h1>${S.edit?'Edit your insights setup':'Insights Setup'}</h1>
    <button class="v30-btn" onclick="v30Cancel()">${v30Svg('x',14)}${S.edit?'Cancel':'Cancel setup'}</button></div>`;
}
function v30Composer(id, val, ph, multi){
  return `<div class="v30-comp${multi?' multi':''}">
    ${multi?`<textarea id="${id}" rows="3" placeholder="${v30E(ph)}" oninput="V30S.role=this.value">${v30E(val)}</textarea>`:''}
    <div class="v30-comp-row">
      <button class="v30-ib" aria-label="Add documents" title="Add documents">${v30Svg('plus',18)}</button>
      ${multi?'<span style="flex:1"></span>':`<input id="${id}" value="${v30E(val)}" placeholder="${v30E(ph)}" oninput="V30S.draft=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();v30Send()}">`}
      <button class="v30-ib" aria-label="Speak" title="Speak">${v30Svg('mic',18)}</button>
      <button class="v30-send" aria-label="Send" onclick="${multi?'v30Finish(1)':'v30Send()'}">${v30Svg('up',18)}</button>
    </div></div>`;
}
const v30Q1 = ()=>V30S.mode==='admin' ? 'What is this group responsible for, and what should their insights help them decide?' : 'What are you responsible for, and what do you want to know?';
function v30HeroHTML(){
  const adm = V30S.mode==='admin';
  return `<div class="v30-page">${v30Head()}
    <div class="v30-hero">
      <p class="v30-eb">Step 1 · ${v30Name(1)}</p>
      <h2>${v30Q1()}</h2>
      <p class="v30-sub">${adm ? 'Describe the group in your own words. I have read all your surveys and user groups, and will ask clarifying questions if needed.' : 'Share as much detail as you can. I have read all the surveys you have access to and will ask clarifying questions if needed.'}</p>
      ${v30Composer('v30-role', V30S.role, adm ? 'For example: store managers decide what to fix in their store each week' : 'For example: I run a store and decide what to fix each week', true)}
      ${adm ? '' : `<div class="v30-starters">${V30_STARTERS.map((s,i)=>`<button onclick="V30S.role=V30_STARTERS[${i}][2];v30Render()"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('')}</div>`}
      <button class="v30-link" onclick="v30Skip()">Skip and use a recommended setup</button>
    </div></div>`;
}

function v30Asks(k){
  const S = V30S, adm = S.mode==='admin';
  return {
    2: adm ? 'What should their insights help them decide? I ticked what I picked up from your answer. Change anything that isn’t right.' : 'Got it. What should your insights help you decide? I ticked what I picked up from your answer. Change anything that isn’t right.',
    3: adm ? 'Which numbers should lead their feed? They’re listed under the survey they come from. Insights still cover every survey each person can access.' : 'Which numbers should lead your feed? They’re listed under the survey they come from. I picked the main score from each of your surveys, and I still analyse the rest and tell you what stands out.',
    4: adm ? 'How often should they get updates, and where? Each person can change this for themselves.' : 'How often should I update you, and where? With about 16 responses a week at your store, weekly works best. This also sets the period I compare against, and I only show changes that are statistically significant.',
    5: adm ? `Insights arrive ${(S.freq||'weekly').toLowerCase()}, but some things shouldn’t wait. Which of these should they hear about straight away?` : `One last thing. Insights arrive ${(S.freq||'weekly').toLowerCase()}, but some things shouldn’t wait. Which of these should I tell you about straight away?`,
    6: 'Which custom fields should insights be broken down by? I use every field by default and marked the ones that won’t help. Add a short description where a field needs business context.',
    7: 'Who should get this feed? Pick user groups or people. Everyone you add can still customise their own feed.',
    8: 'Last step: what should this feed be called? People see this name at the top of their feed.'
  }[k];
}
function v30ListHTML(k){
  const S = V30S, sw = k===5 || k===4; let lastG = null;
  const rows = S.lists[k].map((o,i)=>{
    const g = (k===3 && o.g!==lastG) ? `<p class="v30-grp">${v30E(v30Them(o.g))}</p>` : ''; if(k===3) lastG = o.g;
    if(k===6) return `<div class="v30-opt v30-fld${o.on?' on':''}"><input type="checkbox" ${o.on?'checked':''} onchange="v30Toggle(6,${i})" aria-label="${v30E(o.l)}">
      <span class="v30-ol"><b>${v30E(o.l)}</b><small class="${o.bad?'bad':'ai'}">${v30Svg('copilot',12)} ${v30E(o.h)}</small></span>
      ${o.bad?'':`<input class="v30-fd" placeholder="Add a description (optional)" value="${v30E(o.d)}" oninput="V30S.lists[6][${i}].d=this.value">`}</div>`;
    return `${g}<label class="v30-opt${o.on?' on':''}${o.lock?' lock':''}">
      ${sw?'':`<input type="checkbox" ${o.on?'checked':''} onchange="v30Toggle(${k},${i})">`}
      <span class="v30-ol"><b>${v30E(v30Them(o.l))}</b>${o.sub?`<small>${v30E(v30Them(o.sub))}</small>`:''}</span>
      ${o.h&&k!==6?`<em>${v30E(o.h)}</em>`:''}
      ${sw?`<button type="button" role="switch" aria-checked="${o.on}" ${o.lock?'disabled title="Always on"':''} class="v30-sw${o.on?' on':''}" onclick="v30Toggle(${k},${i})"><i></i></button>`:''}
    </label>`;}).join('');
  const none = !sw && !S.lists[k].some(o=>o.on);
  const foot = k===6 ? `<p class="v30-explain">${S.lists[6].filter(o=>o.on).length} of ${S.lists[6].length} fields used. People in this feed see these as breakdowns; they don’t choose them.</p>` : '';
  return `${k===4 ? `<div class="v30-chips">${['Weekly','Daily','Monthly'].map(f=>`<button class="${S.freq===f?'on':''}" onclick="V30S.freq='${f}';v30Render()">${f}${f==='Weekly'?' (Recommended)':''}</button>`).join('')}</div><p class="v30-grp-l">Where to get them</p>` : ''}
    <div class="v30-list">${rows}</div>${foot}
    ${k===5?`<p class="v30-explain">Alerts are separate from insights. They arrive straight away, by email and in the app, and can be changed any time.</p>`:''}
    <div class="v30-acts"><button class="v30-btn pri" ${none?'disabled':''} onclick="v30Finish(${k})">Use these</button>
      ${k===5?`<button class="v30-btn" onclick="V30S.lists[5].forEach(o=>o.on=false);v30Finish(5)">Not now</button>`:'<span>You can change these later</span>'}</div>`;
}
function v30WhoHTML(){
  const S = V30S, n = v30People();
  return `<p class="v30-grp-l">User groups</p>
    <div class="v30-pick">${V30_GROUPS.map(([g,c])=>`<button class="${S.groups.includes(g)?'on':''}" onclick="v30Pick('groups','${g}')">${S.groups.includes(g)?'✓ ':''}${v30E(g)} <span>${c}</span></button>`).join('')}</div>
    <p class="v30-grp-l">Users</p>
    <input class="v30-fd wide" placeholder="Add people by name or email, separated by commas" value="${v30E(S.people)}" oninput="V30S.people=this.value">
    <p class="v30-grp-l">Quick picks</p>
    <div class="v30-pick">${V30_QUICK.map(([g,c])=>`<button class="${S.quick.includes(g)?'on':''}" onclick="v30Pick('quick','${g}')">${S.quick.includes(g)?'✓ ':''}${v30E(g)} <span>${c}</span></button>`).join('')}</div>
    <div class="v30-acts"><button class="v30-btn pri" ${n?'':'disabled'} onclick="v30Finish(7)">Use these</button><span>${n} ${n===1?'person':'people'} will get this feed</span></div>`;
}
function v30Pick(key, v){ const a = V30S[key], i = a.indexOf(v); if(i>-1) a.splice(i,1); else a.push(v); v30Render(); }
function v30NameHTML(){
  const S = V30S, def = S.name || (v30RoleName(S.role) + ' feed');
  return `<div class="v30-roleedit"><input class="v30-fd wide" id="v30-fname" value="${v30E(def)}"><button class="v30-btn pri" onclick="v30Finish(8,{name:document.getElementById('v30-fname').value.trim()||'${v30E(def)}'})">Use this name</button></div>`;
}
function v30AnswerOf(k){
  const S = V30S;
  if(k===1) return S.role;
  if(k===4) return [S.freq, ...v30On(4)].join(' · ');
  if(k===7) return [...S.groups, ...S.quick, S.people].filter(Boolean).join(', ') + ` · ${v30People()} people`;
  if(k===8) return S.name;
  return v30On(k).join(', ') || (k===5 ? 'No instant alerts for now' : '');
}
function v30BlockHTML(k){
  const S = V30S, act = S.active===k, done = !!S.done[k];
  if(!act && !done) return '';
  let body = '';
  if(act){
    if(k===1) body = `<div class="v30-roleedit"><textarea rows="3" oninput="V30S.role=this.value">${v30E(S.role)}</textarea><button class="v30-btn pri" onclick="v30Finish(1)">Update</button></div>`;
    else if(k===7) body = v30WhoHTML();
    else if(k===8) body = v30NameHTML();
    else body = v30ListHTML(k);
  }
  return `<div class="v30-blk" id="v30-b${k}">
    <div class="v30-div"><span>Step ${k} · ${v30Name(k)}</span></div>
    <div class="v30-msg">${v30Logo()}<div><p>${k===1?v30Q1():v30Asks(k)}</p>${body}</div></div>
    ${done && !act ? `<div class="v30-me-b"><p>${v30E(v30AnswerOf(k))}</p>${S.edited[k]?'<span>Edited</span>':''}</div>` : ''}
  </div>`;
}
function v30SummaryText(){
  const S = V30S, g = v30On(2).join(' and ').toLowerCase(), m = v30On(3).join('; '), a = v30On(5).length, ch = v30On(4).join(', ');
  if(S.mode==='admin') return `That’s everything I need. “${S.name}” will help ${v30People()} people ${g || 'with their goals'}, led by ${m || 'their key metrics'}, updated ${(S.freq||'weekly').toLowerCase()} (${ch}). ${a ? `They’ll be alerted straight away on ${a} ${a===1?'event':'events'}.` : 'Instant alerts are off.'} Insights are broken down by ${v30On(6).length} custom fields.`;
  return `That’s everything I need. Your feed will help you ${g || 'with your goals'}, led by ${m || 'your key metrics'}, updated ${(S.freq||'weekly').toLowerCase()} (${ch}). ${a ? `I’ll alert you straight away on ${a} ${a===1?'event':'events'}.` : 'Instant alerts are off for now.'} Insights are broken down by ${V30_FIELDS_SELF}, as set by your admin.`;
}
function v30ChatHTML(){
  const S = V30S, all = v30AllDone(), adm = S.mode==='admin', keys = v30Keys();
  const missing = keys.filter(k=>!S.done[k]).map(v30Name);
  const label = adm ? (S.edit ? 'Save changes' : 'Go live') : (S.edit ? 'Save changes' : 'Build my insights feed');
  const act = adm ? 'v30GoLive()' : (S.edit ? 'v30SaveEdit()' : 'v30Build()');
  const cta = (where)=>`<span class="v30-ctaw" ${all?'':`data-hint="Answer the remaining ${missing.length===1?'step':'steps'} first: ${v30E(missing.join(', '))}"`}>
      <button class="v30-btn pri ${where==='panel'?'wide':''}" ${all?'':'disabled'} onclick="${act}">${label} ${v30Svg('arrow',15)}</button></span>`;
  const ph = {1:'Update the role above',2:'Or tell me what else to decide',3:'Or name another number to track',4:'Or type how often, like every Monday',5:'Or describe another alert',6:'Or name another field',7:'Or type a name or email',8:'Or type a name',[V30_REV]:S.edit?'Add anything else, or ask me anything':'Add anything else first, or ask me anything'}[S.active] || '';
  const panel = keys.map(n=>{
    const isAct = S.active===n, isDone = !!S.done[n];
    if(!isAct && !isDone) return `<li class="v30-ps empty"><i>${n}</i><span>${v30Name(n)}</span></li>`;
    const vals = n===1 ? [v30RoleName(S.role)] : n===4 ? [S.freq, ...v30On(4)] : n===7 ? [...S.groups, ...S.quick, ...(S.people?[S.people]:[])].concat([`${v30People()} people`]) : n===8 ? [S.name||'—'] : v30On(n).length ? v30On(n) : [n===5?'None for now':'—'];
    return `<li class="v30-ps${isAct?' act':''}"><i class="${isDone&&!isAct?'ok':''}">${isDone&&!isAct?'✓':n}</i><div>
      <p class="v30-pt"><b>${v30Name(n)}</b>${isAct?'<em>In progress</em>':`<button onclick="v30EditStep(${n})">Edit</button>`}</p>
      <div class="v30-pv">${vals.map(v=>`<span>${v30E(v)}</span>`).join('')}</div></div></li>`;
  }).join('') + (adm ? '' : `<li class="v30-ps ro"><i>${v30Svg('lock',11)}</i><div><p class="v30-pt"><b>Broken down by</b><em class="ro">Set by your admin</em></p><div class="v30-pv">${V30_FIELDS_SELF.split(', ').map(v=>`<span>${v}</span>`).join('')}</div></div></li>`);
  return `<div class="v30-page chat">${v30Head()}
    <div class="v30-split">
      <section class="v30-chat">
        <div class="v30-thread" id="v30-thread">
          ${keys.map(v30BlockHTML).join('')}
          ${S.active===V30_REV ? `<div class="v30-blk" id="v30-b${V30_REV}"><div class="v30-div"><span>Review</span></div>
            <div class="v30-msg">${v30Logo()}<div><p>${v30E(v30SummaryText())}</p>
            <p>Check the setup on the right. If anything is missing, tell me below or click Edit. When it looks right, ${adm ? (S.edit?'save your changes':'make it live') : (S.edit?'save your changes':'build your feed')}.</p>${cta('chat')}</div></div></div>` : ''}
        </div>
        <div class="v30-bottom">${S.active===1 ? '' : v30Composer('v30-input', S.draft, ph)}
          ${S.active!==V30_REV && !S.edit ? '<button class="v30-link" onclick="v30Skip()">Skip the rest and use a recommended setup</button>' : ''}</div>
      </section>
      <aside class="v30-panel" aria-label="What I have learned so far">
        <h3>What I have learned so far</h3>
        <p>${adm ? 'This shapes the insights this group will see. Add more in the chat at any time, or edit anything here.' : 'This shapes the insights you’ll see. Add more in the chat at any time, or edit anything here.'}</p>
        <ol>${panel}</ol>
        <div class="v30-pfoot">${cta('panel')}</div>
      </aside>
    </div></div>`;
}

/* ── 3g  build, then the first insights load on the same page ── */
const V30_BUILD = ['Read your 3 surveys','Matched them to your goals and key metrics','Finding what changed and why','Writing your first insights'];
function v30Chips(){
  const S = V30S;
  return [v30RoleName(S.role), ...v30On(2), ...v30On(3), S.freq||'Weekly', ...v30On(4).filter(c=>c!=='In Sprinklr')].map(t=>`<span>${v30E(t)}</span>`).join('');
}
function v30BuildHTML(){
  const n = V30S.buildStep||0;
  return `<div class="v30-page">
    <div class="v30-head"><h1>All insights</h1><button class="v30-btn" onclick="v30SetupEdit()">${v30Svg('edit',14)}Edit setup</button></div>
    <div class="v30-setfor"><b>Set up for</b>${v30Chips()}</div>
    <div class="v30-building">
      <div class="v30-bl">
        <p class="v30-bt">${v30Logo()}<b>Building your insights feed</b></p>
        <div class="v30-bar"><i style="width:${Math.min(100, n/V30_BUILD.length*100)}%"></i></div>
        <ol>${V30_BUILD.map((t,i)=>`<li class="${i<n?'ok':i===n?'run':''}"><i></i>${t}${i===n?'<small>a few seconds left</small>':''}</li>`).join('')}</ol>
        <p class="v30-note">${v30Svg('mail',15)}You can leave this page. I’ll email you and notify you in Sprinklr when your first insights are ready.</p>
      </div>
      <div class="v30-br">
        <b>Surveys in your feed</b>
        <p>A survey needs 100 responses before I can find reliable insights. I keep counting in the background.</p>
        ${[['Store experience survey',261,'Ready'],['Online experience survey',184,'Ready'],['Returns & exchanges survey',97,'Waiting for responses']].map(([s,c,st])=>`<div class="v30-sv"><span>${s}</span><span class="v30-svb"><i style="width:${Math.min(100,c)}%" class="${c>=100?'ok':''}"></i></span><small>${c>=100?c+' responses':c+' of 100'}</small><em class="${c>=100?'ok':''}">${st}</em></div>`).join('')}
      </div>
    </div>
    <p class="v30-skh">Your first insights will appear here</p>
    ${[1,2,3].map(()=>'<div class="v30-sk"><i style="width:30%"></i><i style="width:70%"></i><i style="width:55%"></i></div>').join('')}
  </div>`;
}
function v30Build(){
  if(!v30AllDone()) return;
  V30S.phase = 'building'; V30S.buildStep = 0; v30Render();
  const tick = ()=>{
    if(V30S.phase!=='building') return;
    V30S.buildStep++; v30Render();
    if(V30S.buildStep < V30_BUILD.length) setTimeout(tick, 650);
    else setTimeout(v30Ready, 500);
  };
  setTimeout(tick, 650);
}
function v30Ready(){
  if(V30S.phase!=='building') return;
  window.v30Built = true;
  v30SetupLeave();
  v30NavLevel(2);
  setJourney('first-ready');           // first insights + "Your insights feed is ready" banner; the walk-through starts
}
function v30SaveEdit(){ v30SetupLeave(); v30NavLevel(2); }

/* ── 3h  walk-through ── */
const V30_TOUR = [
  [null,'Welcome to your insights feed','Each week, Sprinklr Copilot analyses your customers’ survey responses based on the goals you set up, and shows you what changed and what needs your attention. Open any insight to see why it happened, and ask Copilot about anything you see.'],
  ['.v7-date','How your feed is ordered','Insights are grouped by the date they were updated, which follows how often you chose to get them (weekly). Within each date, the most important come first: Needs attention, then Worth a look, Bright spot and For awareness.'],
  ['#card-grid .insight-card','Your insights','Each card is one insight from your survey responses. Tags show the topic and the survey it comes from, and the number on the right shows how much the metric changed. Newest insights are at the top.'],
  ['#card-grid .insight-card .btn-pri','Investigate an insight','Click Investigate to see what happened, where it happened, what customers said and suggested next steps. You can also ask follow-up questions.'],
  ['#v30-nav [data-for="seg-followed"]','Followed insights','Insights you follow appear here, so you can track how they change over time. Use the bookmark icon on any insight to follow it.'],
  ['#v3-ask','Ask Copilot','Ask anything about your insights or survey responses, for example “Summarise this week’s insights” or “Why did satisfaction drop last week?”'],
  [['#v30-nav [data-for="seg-shared"]','#v30-nav [data-for="seg-sharedby"]'],'Shared insights','See insights your colleagues shared with you, and the ones you shared with them. All your team’s work stays on the shared insight, so everyone sees the same view.'],
  [['#v30-nav [data-al="al-mine"]','#v30-nav [data-al="al-shared"]','#v30-nav [data-al="al-byme"]'],'Alerts','Alerts tell you straight away when something you’re watching needs action, like a sharp drop in satisfaction. You set them up with your feed, and they’re listed here, separate from your insights.'],
  ['#v30-customise','Customise your feed','Change your goals, key metrics, update frequency and alerts at any time, so your feed shows what matters to you.']
];
let v30T = V30_TOUR;                  // the walk-through being shown (the first-visit one, or a shorter one)
function v30Tour(i){
  v24TourI = i;
  let o = document.getElementById('v24-tour');
  if(i<0 || i>=v30T.length){ if(o) o.remove(); v24TourI = -1; return; }
  const [sel, title, text, pre] = v30T[i];
  if(pre && v30TourPre!==i){ v30TourPre = i; pre(); return setTimeout(()=>v30Tour(i), 450); }
  if(!o){ o = document.createElement('div'); o.id = 'v24-tour'; document.body.appendChild(o); }
  const acts = `<div class="v24-acts"><button class="v24-skip" onclick="v24Tour(-1)">Skip</button>${i>0?`<button class="v14-b" onclick="v24Tour(${i-1})">Back</button>`:''}<button class="v14-b pri" onclick="v24Tour(${i+1})">${i===v30T.length-1?'Done':'Next'}</button></div>`;
  const head = `<p class="v24-k">${i+1} of ${v30T.length}</p><b>${title}</b><p>${text}</p>`;
  if(!sel){
    v30TourLast = i;
    o.innerHTML = `<div class="v30-dim"></div><div class="v24-tip v30-tip-c">${head}${acts}</div>`; return;
  }
  const dir = i>=v30TourLast ? 1 : -1; v30TourLast = i;
  const els = (Array.isArray(sel)?sel:[sel]).map(s=>[...document.querySelectorAll(s)].find(e=>e.offsetParent!==null)).filter(Boolean);
  if(!els.length) return v30Tour(i+dir);
  if(els[0].closest('#main-col')) els[0].scrollIntoView({block:'center'});
  const rs = els.map(e=>e.getBoundingClientRect());
  const r = {top:Math.min(...rs.map(x=>x.top)), left:Math.min(...rs.map(x=>x.left)), right:Math.max(...rs.map(x=>x.right)), bottom:Math.max(...rs.map(x=>x.bottom))};
  const pad = 6, below = r.bottom + 220 < innerHeight;
  const side = r.right < 300;                       // menu items: tip to the right of the menu
  const pos = side ? `left:${r.right+16}px;top:${Math.max(16, Math.min(r.top-8, innerHeight-260))}px`
                   : `left:${Math.max(16, Math.min(r.left, innerWidth-336))}px;${below?`top:${r.bottom+14}px`:`top:${Math.max(16, r.top-200)}px`}`;
  o.innerHTML = `<div class="v24-hole" style="top:${r.top-pad}px;left:${r.left-pad}px;width:${r.right-r.left+pad*2}px;height:${r.bottom-r.top+pad*2}px"></div>
    <div class="v24-tip" style="${pos}">${head}${acts}</div>`;
}
let v30TourLast = 0, v30TourPre = -1;

// one Insights icon everywhere: the lightbulb replaces the star on the "feed is ready" banner
(function(){ const b = document.getElementById('first-ready-banner'); const s = b && b.querySelector('svg'); if(V30_ON && s) s.outerHTML = `<span style="color:#1a56db;display:inline-flex">${v30Svg('insight',18)}</span>`; })();
if(V30_ON){
  v24Tour = v30Tour;
  v24Welcome = function(){ if(document.body.classList.contains('v30-mailon')) return; v30T = V30_TOUR; v30TourLast = 0; v30TourPre = -1; v30Tour(0); };
  v26App = function(k){ if(k==='insights'){ v30L2('seg-insights'); return; } v30L1(k); };
  // the first-insights banner's "customise your feed" link reopens the chat
  document.addEventListener('click', e=>{ const a = e.target.closest('#first-ready-banner a, #first-ready-banner [onclick*="configure"]'); if(a){ e.preventDefault(); e.stopPropagation(); v30SetupEdit(); } }, true);
}
Object.assign(V30_IC, {
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  x:'<path d="M18 6L6 18M6 6l12 12"/>', plus:'<path d="M12 5v14M5 12h14"/>', up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0014 0v-1M12 18v4"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
});
