/* ═══ v30 (15 Dec) — item I, agreed with Pradeep on 15 Dec: a dedicated Ask Copilot page in the main menu.
   Copilot is the main feature: ask anything about your survey responses, across all your surveys or one.
   Each answer says what it is based on (surveys, responses, dates) and links the insights behind it.
   Beside it, store managers can read the open-text responses themselves and filter them.
   It also carries the two elements Pradeep asked for on 8 Dec (after the Discuss.io review):
   choosing the scope of a question, and answers tailored to the person's role and goals.
   Answers and responses reuse the prototype's existing sample content. ═══ */

const V30_CP_SCOPES = [['all','All my surveys'],['store','Store experience survey'],['online','Online experience survey'],['returns','Returns & exchanges survey']];
const V30_CP_STARTERS = ['Why did satisfaction change this period?','What are people saying about checkout and payments?','What do unhappy shoppers mention most?','Which part of the visit is rated lowest right now?'];
let V30CP = {scope:'all', msgs:[], f:{sent:'all', survey:'all', topic:'all', q:''}, focus:null};

/* open-text answers to "What could we improve?" — the quotes already used across the prototype */
function v30CpResponses(){
  if(v30CpResponses.c) return v30CpResponses.c;
  const out = [], surveyOf = id=>/^AL-03|^AM-14/.test(id) ? 'online' : /^AL-04/.test(id) ? 'returns' : 'store';
  const Q = typeof V11_QUOTES!=='undefined' ? V11_QUOTES : {};
  Object.keys(Q).forEach(id=>Q[id].forEach(([s,t,x])=>out.push({s, t:t.replace(/,.*$/,''), x, v:surveyOf(id)})));
  [['neg','Payment failure','My card was declined twice at the till but the bank says the payment never reached them.'],
   ['neg','Payment failure','Apple Pay wasn’t working, I had to leave the items.'],
   ['neg','Payment failure','Waited ten minutes at checkout because the card machine kept failing.']].forEach(([s,t,x])=>out.unshift({s,t,x,v:'store'}));
  return (v30CpResponses.c = out);
}
const V30_CP_TOPIC = [[/checkout|payment|till/i,['Checkout','Weekend checkout','Payment failure']],[/clean|fitting|tidy/i,['Cleanliness','Fitting rooms','Fitting-room help']],
  [/staff|helpful|service/i,['Staff']],[/deliver/i,['Late delivery']],[/refund|return/i,['Refund delay','Online return']],[/price|offer|promo/i,['Pricing','Offer clarity']],
  [/unhappy|detractor|complain|lowest|worst/i,['Cleanliness','Fitting rooms','Checkout','Payment failure']]];

function v30Copilot(){
  if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
  v26Ph(null);
  document.body.classList.add('v30-cp');
  let r = document.getElementById('v30-cp');
  if(!r){ document.getElementById('main-col').insertAdjacentHTML('beforeend','<div id="v30-cp"></div>'); r = document.getElementById('v30-cp'); }
  v30CpRender();
}
function v30CpLeave(){ document.body.classList.remove('v30-cp'); const r = document.getElementById('v30-cp'); if(r) r.innerHTML = ''; }

function v30CpAsk(q){
  q = (q || (document.getElementById('v30-cp-in')||{}).value || '').trim(); if(!q) return;
  const scope = V30_CP_SCOPES.find(s=>s[0]===V30CP.scope)[1];
  let ans = typeof v17AnswerFor==='function' ? v17AnswerFor(q) : {a:'<p>…</p>', src:''};
  if(/why did satisfaction change/i.test(q) && typeof V17_ANS!=='undefined') ans = v17AnswerFor('overall satisfaction score');
  const topics = (V30_CP_TOPIC.find(([re])=>re.test(q))||[null,[]])[1];
  const n = v30CpResponses().filter(r=>topics.indexOf(r.t)>-1 && (V30CP.scope==='all' || r.v===V30CP.scope)).length;
  V30CP.msgs.push({q, a:ans.a, src:ans.src, ins:ans.ins||[], scope, topics, n});
  V30CP.focus = topics.length ? topics : null;
  v30CpRender(true);
}
function v30CpFocus(i){ const m = V30CP.msgs[i]; V30CP.focus = m && m.topics.length ? m.topics : null; v30CpRender(); }
function v30CpOpenInsight(id){
  v30CpLeave(); v30NavLevel(2); v30L2('seg-insights');
  setTimeout(()=>{ const c = document.querySelector(`#card-grid .insight-card[data-id="${id}"]`); if(c) openInvestigate(c); }, 150);
}

function v30CpRender(scroll){
  const r = document.getElementById('v30-cp'); if(!r) return;
  const S = V30CP, F = S.f;
  const msgs = S.msgs.map((m,i)=>`<div class="v30-cp-q"><p>${v30E(m.q)}</p></div>
    <div class="v30-msg">${v30Logo()}<div class="v30-cp-a">${m.a}
      <p class="v30-cp-src"><b>Based on</b> ${v30E(m.src)}${m.scope!=='All my surveys'?` · asked about ${v30E(m.scope)}`:''}</p>
      <div class="v30-cp-links">${m.n?`<button onclick="v30CpFocus(${i})">${v30Svg('list',14)}Read the ${m.n} responses behind this</button>`:''}
        ${m.ins.filter(id=>INSIGHT_META[id]).map(id=>`<button onclick="v30CpOpenInsight('${id}')">${v30Svg('insight',14)}${v30E(INSIGHT_META[id].title)}</button>`).join('')}</div>
    </div></div>`).join('');
  const all = v30CpResponses();
  const list = all.filter(x=>(S.focus ? S.focus.indexOf(x.t)>-1 : true) && (F.sent==='all' || x.s===F.sent) && (F.survey==='all' || x.v===F.survey)
    && (F.topic==='all' || x.t===F.topic) && (!F.q || x.x.toLowerCase().includes(F.q.toLowerCase())));
  const topics = [...new Set(all.map(x=>x.t))].sort();
  const sname = k=>(V30_CP_SCOPES.find(s=>s[0]===k)||['',''])[1];
  r.innerHTML = `<div class="v30-cpage">
    <section class="v30-cp-main">
      <div class="v30-cp-head"><h1>Ask Copilot</h1>
        <div class="v30-cp-scope" role="group" aria-label="Which surveys to ask about">${V30_CP_SCOPES.map(([k,l])=>`<button class="${S.scope===k?'on':''}" onclick="V30CP.scope='${k}';v30CpRender()">${l}</button>`).join('')}</div></div>
      <p class="v30-cp-me">${v30Svg('copilot',14)}Answers are tailored to you as <b>store manager</b>, using your goals: fix store problems and coach staff. <button onclick="v30CpChange()">Change</button></p>
      <div class="v30-cp-thread" id="v30-cp-thread">
        ${S.msgs.length ? msgs : `<div class="v30-cp-empty"><span class="v30-bulb">${v30Svg('copilot',24)}</span>
          <h2>Ask anything about your survey responses</h2><p>Copilot reads every response in ${S.scope==='all'?'all your surveys':v30E(sname(S.scope))}, tells you what it found, and shows the responses and insights behind each answer.</p>
          <div class="v30-cp-st">${V30_CP_STARTERS.map(q=>`<button onclick="v30CpAsk('${q.replace(/'/g,"\\'")}')">${v30E(q)}</button>`).join('')}</div></div>`}
      </div>
      <div class="v30-comp"><div class="v30-comp-row">
        <input id="v30-cp-in" placeholder="Ask about ${S.scope==='all'?'all your surveys':v30E(sname(S.scope))}, for example “Why did satisfaction drop last week?”" onkeydown="if(event.key==='Enter'){event.preventDefault();v30CpAsk()}">
        <button class="v30-send" aria-label="Ask" onclick="v30CpAsk()">${v30Svg('up',18)}</button></div></div>
    </section>
    <aside class="v30-cp-resp" aria-label="Responses">
      <div class="v30-cp-rh"><h3>Responses</h3><span>What could we improve?</span></div>
      ${S.focus ? `<p class="v30-cp-focus">Showing the responses behind your last answer · <button onclick="V30CP.focus=null;v30CpRender()">Show all</button></p>` : ''}
      <input class="v30-cp-search" placeholder="Search responses" value="${v30E(F.q)}" oninput="V30CP.f.q=this.value;v30CpRender();const i=document.querySelector('.v30-cp-search');i.focus();i.setSelectionRange(i.value.length,i.value.length)">
      <div class="v30-cp-fl">
        <select onchange="V30CP.f.sent=this.value;v30CpRender()"><option value="all">Any sentiment</option><option value="neg" ${F.sent==='neg'?'selected':''}>Negative</option><option value="pos" ${F.sent==='pos'?'selected':''}>Positive</option></select>
        <select onchange="V30CP.f.survey=this.value;v30CpRender()"><option value="all">All surveys</option>${V30_CP_SCOPES.slice(1).map(([k,l])=>`<option value="${k}" ${F.survey===k?'selected':''}>${l}</option>`).join('')}</select>
        <select onchange="V30CP.f.topic=this.value;v30CpRender()"><option value="all">All topics</option>${topics.map(t=>`<option ${F.topic===t?'selected':''}>${v30E(t)}</option>`).join('')}</select>
      </div>
      <p class="v30-cp-n">${list.length} ${list.length===1?'response':'responses'}</p>
      <div class="v30-cp-list">${list.map(x=>`<div class="v30-cp-r"><i class="${x.s}"></i><div><p class="v30-cp-rm"><b>${v30E(x.t)}</b> · ${v30E(sname(x.v))}</p><p>“${v30E(x.x)}”</p></div></div>`).join('') || '<p class="v30-cp-none">No responses match these filters.</p>'}</div>
    </aside></div>`;
  const t = document.getElementById('v30-cp-thread'); if(t && scroll) t.scrollTop = t.scrollHeight;
}

if(V30_ON){
  // leaving the page by any other menu item, or by changing journey, closes it
  const _v30cpL1 = v30L1; v30L1 = function(k){ if(k!=='copilot') v30CpLeave(); return _v30cpL1.apply(this, arguments); };
  const _v30cpL2 = v30L2; v30L2 = function(){ v30CpLeave(); return _v30cpL2.apply(this, arguments); };
  const _v30cpGo = v30Go; v30Go = function(){ v30CpLeave(); return _v30cpGo.apply(this, arguments); };
  const _v30cpNav = v30NavLevel; v30NavLevel = function(n){ const r = _v30cpNav.apply(this, arguments); if(n===2) v30CpLeave(); return r; };
}

/* "Change" opens the user's setup; Cancel or Save brings them back here */
function v30CpChange(){
  v30CpLeave();
  if(v30Mode==='self' && v30J==='first' && !window.v30Built){ v30SetupEnter(); return; }
  v30SetupEdit(); V30S.back = 'copilot';
}
if(V30_ON){
  const _v30SL = v30SetupLeave;
  v30SetupLeave = function(){ const back = V30S && V30S.back; const r = _v30SL.apply(this, arguments); if(back==='copilot'){ V30S.back = null; v30Copilot(); v30Mark('copilot'); } return r; };
}
