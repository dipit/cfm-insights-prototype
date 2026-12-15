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

const V30_STEPS = {1:'Your role', 2:'Your goals', 3:'Your key metrics', 4:'Update frequency', 5:'Instant alerts'};
const V30_STARTERS = [
  ['Run one store','Fix problems and coach staff','I manage the RT ATYAF MALL store. Each week I decide what to fix in the store and which staff to coach.'],
  ['Look after several stores','Compare stores and regions','I look after 30 stores in one region and decide which stores need attention and what to fix first.'],
  ['Own one area, like checkout','Find what goes wrong and why','I own checkout and payments across our stores. I want to know where it goes wrong and what to fix first.']
];
const v30Fresh = ()=>({
  phase:'entry', active:1, done:{}, edited:{}, draft:'', freq:null, edit:false,
  role: V30_STARTERS[0][2],
  lists:{
    2:[{l:'Which problems to fix in my store', s:'Fix store problems', h:'From your answer', on:true},
       {l:'Which staff or shifts to coach', s:'Coach staff', h:'From your answer', on:true},
       {l:'Whether a change I made worked', s:'Check changes worked', h:'', on:false},
       {l:'How my store compares with other stores', s:'Compare with other stores', h:'', on:false},
       {l:'Which issues to raise with head office', s:'Raise with head office', h:'', on:false}],
    3:[{g:'Store experience survey', l:'Overall satisfaction', sub:'now 9.63 out of 10', s:'Overall satisfaction, store', h:'Most used', on:true},
       {g:'Store experience survey', l:'Staff helpfulness', sub:'now 9.1 out of 10', s:'Staff helpfulness', h:'', on:false},
       {g:'Store experience survey', l:'Store cleanliness', sub:'now 7.4 out of 10', s:'Store cleanliness', h:'', on:false},
       {g:'Online experience survey', l:'Overall satisfaction', sub:'online orders', s:'Overall satisfaction, online', h:'Most used', on:true},
       {g:'Online experience survey', l:'Delivery speed', sub:'online orders', s:'Delivery speed', h:'', on:false},
       {g:'All your surveys', l:'Responses a week', sub:'now about 16 at your store', s:'Responses a week', h:'', on:false}],
    5:[{l:'Overall satisfaction drops sharply', sub:'Store experience survey · now 9.63 out of 10', s:'Satisfaction drops', on:true},
       {l:'A complaint topic spikes', sub:'Like the payment failures at the till on 14–15 Sep', s:'Complaint spikes', on:true},
       {l:'Responses a week drop sharply', sub:'Usually about 16 · a sign the survey itself has a problem', s:'Response drops', on:true},
       {l:'Staff helpfulness drops sharply', sub:'Store experience survey · now 9.1 out of 10', s:'Staff helpfulness drops', on:false}]
  }
});
let V30S = v30Fresh();
const v30Logo = ()=>`<span class="v30-ai" aria-hidden="true">${typeof SPR_LOGO!=='undefined' ? SPR_LOGO.replace('#1f2329','#fff') : ''}</span>`;
const v30On = k=>V30S.lists[k].filter(o=>o.on).map(o=>o.s);
function v30RoleName(t){
  if(/30 stores|several stores|region/i.test(t)) return 'Area manager, 30 stores';
  if(/checkout|payment/i.test(t)) return 'Checkout and payments owner';
  if(/store/i.test(t)) return 'Store manager';
  return t.length>40 ? t.slice(0,40)+'…' : t;
}

/* ── entering and leaving ── */
function v30Root(){
  let r = document.getElementById('v30-ft');
  if(!r){ const m = document.getElementById('main-col'); m.insertAdjacentHTML('beforeend','<div id="v30-ft"></div>'); r = document.getElementById('v30-ft'); }
  return r;
}
function v30SetupEnter(){
  V30S = v30Fresh();
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  setJourney('not-setup');
  document.body.classList.add('v30-setup');
  v30NavLevel(1); v30Mark('insights');
  v30Render();
}
function v30SetupEdit(){
  V30S = v30Fresh();
  Object.assign(V30S, {phase:'chat', active:6, edit:true, freq:'Weekly', done:{1:1,2:1,3:1,4:1,5:1}});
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
  if(V30S.edit){ v30SetupLeave(); return; }
  V30S = v30Fresh(); v30Render();
}

/* ── steps ── */
function v30Next(){ for(let k=1;k<=5;k++) if(!V30S.done[k]) return k; return 6; }
function v30Finish(k, patch){
  if(V30S.done[k]) V30S.edited[k] = true;
  V30S.done[k] = true;
  Object.assign(V30S, patch||{});
  V30S.draft = ''; V30S.active = v30Next(); V30S.phase = 'chat';
  v30Render(true);
}
function v30Toggle(k,i){ const o = V30S.lists[k][i]; o.on = !o.on; v30Render(); }
function v30EditStep(n){ V30S.active = n; v30Render(true); }
function v30Send(){
  const k = V30S.active, t = (V30S.draft||'').trim();
  if(k===1){ if(t) V30S.role = t; return v30Finish(1); }
  if(k===4){ if(t) v30Finish(4, {freq:t}); return; }
  if(k===2 || k===3 || k===5){ if(t) V30S.lists[k].push({l:t, s:t, h:'Added by you', on:true, g: k===3 ? 'Added by you' : undefined}); return v30Finish(k); }
  if(k===6 && t){ V30S.lists[2].push({l:t, s:t, h:'Added by you', on:true}); V30S.edited[2] = true; V30S.draft = ''; v30Render(true); }
}
function v30Skip(){
  [1,2,3,4,5].forEach(k=>V30S.done[k] = true);
  V30S.freq = V30S.freq || 'Weekly'; V30S.active = 6; V30S.phase = 'chat'; v30Render(true);
}
function v30AllDone(){ return [1,2,3,4,5].every(k=>V30S.done[k]); }

/* ── render ── */
function v30Render(scroll){
  const r = v30Root(), S = V30S;
  if(S.phase==='entry') r.innerHTML = v30EntryHTML();
  else if(S.phase==='hero') r.innerHTML = v30HeroHTML();
  else if(S.phase==='building') r.innerHTML = v30BuildHTML();
  else {
    const th = document.getElementById('v30-thread'), keep = th ? th.scrollTop : 0;
    r.innerHTML = v30ChatHTML();
    const t = document.getElementById('v30-thread');
    if(t){
      if(scroll){
        const tgt = document.getElementById('v30-b'+S.active);
        t.scrollTop = (S.active===6 || !tgt) ? t.scrollHeight : Math.max(0, tgt.offsetTop - 12);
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
  return `<div class="v30-head"><h1>${V30S.edit?'Edit your insights setup':'Insights Setup'}</h1>
    <button class="v30-btn" onclick="v30Cancel()">${v30Svg('x',14)}${V30S.edit?'Cancel':'Cancel setup'}</button></div>`;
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
function v30HeroHTML(){
  return `<div class="v30-page">${v30Head()}
    <div class="v30-hero">
      <p class="v30-eb">Step 1 · Your role</p>
      <h2>What are you responsible for, and what do you want to know?</h2>
      <p class="v30-sub">Share as much detail as you can. I have read all the surveys you have access to and will ask clarifying questions if needed.</p>
      ${v30Composer('v30-role', V30S.role, 'For example: I run a store and decide what to fix each week', true)}
      <div class="v30-starters">${V30_STARTERS.map((s,i)=>`<button onclick="V30S.role=V30_STARTERS[${i}][2];v30Render()"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('')}</div>
      <button class="v30-link" onclick="v30Skip()">Skip and use a recommended setup</button>
    </div></div>`;
}

function v30Asks(k){
  const S = V30S;
  return {
    2:'Got it. What should your insights help you decide? I ticked what I picked up from your answer. Change anything that isn’t right.',
    3:'Which numbers should lead your feed? They’re listed under the survey they come from. I picked the main score from each of your surveys, and I still analyse the rest and tell you what stands out.',
    4:'How often should I update you? With about 16 responses a week at your store, weekly works best. This also sets the period I compare against, and I only show changes that are statistically significant.',
    5:`One last thing. Insights arrive ${(S.freq||'weekly').toLowerCase()}, but some things shouldn’t wait. Which of these should I tell you about straight away?`
  }[k];
}
function v30ListHTML(k){
  const S = V30S, sw = k===5; let lastG = null;
  const rows = S.lists[k].map((o,i)=>{
    const g = (k===3 && o.g!==lastG) ? `<p class="v30-grp">${v30E(o.g)}</p>` : ''; if(k===3) lastG = o.g;
    return `${g}<label class="v30-opt${o.on?' on':''}">
      ${sw?'':`<input type="checkbox" ${o.on?'checked':''} onchange="v30Toggle(${k},${i})">`}
      <span class="v30-ol"><b>${v30E(o.l)}</b>${o.sub?`<small>${v30E(o.sub)}</small>`:''}</span>
      ${o.h?`<em>${v30E(o.h)}</em>`:''}
      ${sw?`<button type="button" role="switch" aria-checked="${o.on}" class="v30-sw${o.on?' on':''}" onclick="v30Toggle(${k},${i})"><i></i></button>`:''}
    </label>`;}).join('');
  const none = !sw && !S.lists[k].some(o=>o.on);
  return `<div class="v30-list">${rows}</div>
    ${sw?'<p class="v30-explain">Alerts are separate from your insights. They reach you straight away, by email and in the app, and you can change them any time.</p>':''}
    <div class="v30-acts"><button class="v30-btn pri" ${none?'disabled':''} onclick="v30Finish(${k})">Use these</button>
      ${sw?`<button class="v30-btn" onclick="V30S.lists[5].forEach(o=>o.on=false);v30Finish(5)">Not now</button>`:'<span>You can change these later</span>'}</div>`;
}
function v30AnswerOf(k){
  const S = V30S;
  if(k===1) return S.role;
  if(k===4) return S.freq || '';
  return v30On(k).join(', ') || (k===5 ? 'No instant alerts for now' : '');
}
function v30BlockHTML(k){
  const S = V30S, act = S.active===k, done = !!S.done[k];
  if(!act && !done) return '';
  let body = '';
  if(act){
    if(k===1) body = `<div class="v30-roleedit"><textarea rows="3" oninput="V30S.role=this.value">${v30E(S.role)}</textarea><button class="v30-btn pri" onclick="v30Finish(1)">Update</button></div>`;
    else if(k===4) body = `<div class="v30-chips">${['Weekly','Daily','Monthly'].map(f=>`<button class="${(S.freq||'Weekly')===f?'on':''}" onclick="v30Finish(4,{freq:'${f}'})">${f}${f==='Weekly'?' (Recommended)':''}</button>`).join('')}</div>`;
    else body = v30ListHTML(k);
  }
  return `<div class="v30-blk" id="v30-b${k}">
    <div class="v30-div"><span>Step ${k} · ${V30_STEPS[k]}</span></div>
    <div class="v30-msg">${v30Logo()}<div><p>${k===1?'What are you responsible for, and what do you want to know?':v30Asks(k)}</p>${body}</div></div>
    ${done && !act ? `<div class="v30-me-b"><p>${v30E(v30AnswerOf(k))}</p>${S.edited[k]?'<span>Edited</span>':''}</div>` : ''}
  </div>`;
}
function v30SummaryText(){
  const S = V30S, g = v30On(2).join(' and ').toLowerCase(), m = v30On(3).join('; '), a = v30On(5).length;
  return `That’s everything I need. Your feed will help you ${g ? g.charAt(0)+g.slice(1) : 'with your goals'}, led by ${m || 'your key metrics'}, updated ${(S.freq||'weekly').toLowerCase()}. ${a ? `I’ll alert you straight away on ${a} ${a===1?'event':'events'}.` : 'Instant alerts are off for now.'}`;
}
function v30ChatHTML(){
  const S = V30S, all = v30AllDone();
  const missing = [1,2,3,4,5].filter(k=>!S.done[k]).map(k=>V30_STEPS[k]);
  const cta = (where)=>`<span class="v30-ctaw" ${all?'':`data-hint="Answer the remaining ${missing.length===1?'step':'steps'} first: ${v30E(missing.join(', '))}"`}>
      <button class="v30-btn pri ${where==='panel'?'wide':''}" ${all?'':'disabled'} onclick="${S.edit?'v30SaveEdit()':'v30Build()'}">${S.edit?'Save changes':'Build my insights feed'} ${v30Svg('arrow',15)}</button></span>`;
  const ph = {1:'Update your role above',2:'Or tell me what else you decide',3:'Or name another number to track',4:'Or type how often, like every Monday',5:'Or describe another alert',6:S.edit?'Add anything else, or ask me anything':'Add anything else before I build, or ask me anything'}[S.active] || '';
  const panel = [1,2,3,4,5].map(n=>{
    const isAct = S.active===n, isDone = !!S.done[n];
    if(!isAct && !isDone) return `<li class="v30-ps empty"><i>${n}</i><span>${V30_STEPS[n]}</span></li>`;
    const vals = n===1 ? [v30RoleName(S.role)] : n===4 ? [S.freq || 'Weekly (suggested)'] : v30On(n).length ? v30On(n) : [n===5?'None for now':'—'];
    return `<li class="v30-ps${isAct?' act':''}"><i class="${isDone&&!isAct?'ok':''}">${isDone&&!isAct?'✓':n}</i><div>
      <p class="v30-pt"><b>${V30_STEPS[n]}</b>${isAct?'<em>In progress</em>':`<button onclick="v30EditStep(${n})">Edit</button>`}</p>
      <div class="v30-pv">${vals.map(v=>`<span>${v30E(v)}</span>`).join('')}</div></div></li>`;
  }).join('');
  return `<div class="v30-page chat">${v30Head()}
    <div class="v30-split">
      <section class="v30-chat">
        <div class="v30-thread" id="v30-thread">
          ${[1,2,3,4,5].map(v30BlockHTML).join('')}
          ${S.active===6 ? `<div class="v30-blk" id="v30-b6"><div class="v30-div"><span>Review</span></div>
            <div class="v30-msg">${v30Logo()}<div><p>${v30E(v30SummaryText())}</p>
            <p>Check your setup on the right. If anything is missing, tell me below or click Edit. When it looks right, ${S.edit?'save your changes':'build your feed'}.</p>${cta('chat')}</div></div></div>` : ''}
        </div>
        <div class="v30-bottom">${S.active===1 ? '' : v30Composer('v30-input', S.draft, ph)}
          ${S.active!==6 && !S.edit ? '<button class="v30-link" onclick="v30Skip()">Skip the rest and use a recommended setup</button>' : ''}</div>
      </section>
      <aside class="v30-panel" aria-label="What I have learned so far">
        <h3>What I have learned so far</h3>
        <p>This shapes the insights you’ll see. Add more in the chat at any time, or edit anything here.</p>
        <ol>${panel}</ol>
        <div class="v30-pfoot">${cta('panel')}</div>
      </aside>
    </div></div>`;
}

/* ── 3g  build, then the first insights load on the same page ── */
const V30_BUILD = ['Read your 3 surveys','Matched them to your goals and key metrics','Finding what changed and why','Writing your first insights'];
function v30Chips(){
  const S = V30S;
  return [v30RoleName(S.role), ...v30On(2), ...v30On(3), S.freq||'Weekly'].map(t=>`<span>${v30E(t)}</span>`).join('');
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
  v24Welcome = function(){ v30T = V30_TOUR; v30TourLast = 0; v30TourPre = -1; v30Tour(0); };
  v26App = function(k){ if(k==='insights'){ v30L2('seg-insights'); return; } v30L1(k); };
  // the first-insights banner's "customise your feed" link reopens the chat
  document.addEventListener('click', e=>{ const a = e.target.closest('#first-ready-banner a, #first-ready-banner [onclick*="configure"]'); if(a){ e.preventDefault(); e.stopPropagation(); v30SetupEdit(); } }, true);
}
Object.assign(V30_IC, {
  x:'<path d="M18 6L6 18M6 6l12 12"/>', plus:'<path d="M12 5v14M5 12h14"/>', up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0014 0v-1M12 18v4"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
});
