/* ═══ v30 (15 Dec) — item K: Returning user · after time away (Pradeep 10 Dec, point 5; approved by Dipit).
   On coming back to Insights after a while, a "Welcome back" pop-up offers a catch-up (Pradeep's proposal 2):
   pick what you want answered first, from your goals, or just a summary of what you missed.
   It opens Copilot on the page with that question asked and the answer being written.
   This answers what Sézane and ID.me asked for, without a fixed summary at the top of the feed.
   The answers use the insights already in the feed. ═══ */

const V30_AWAY_Q = [
  ['fix','What should I fix in my store first?','From your goal: fix store problems'],
  ['coach','Which staff or shifts should I coach?','From your goal: coach staff'],
  ['all','Just summarise what I missed','']
];
let v30AwayPick = 'fix';

function v30WelcomeBack(){
  if(!V30_ON) return;
  const need = [...document.querySelectorAll('#card-grid .insight-card')].filter(c=>c.offsetParent && c.dataset.priority==='high' && c.classList.contains('v7-unread')).length;
  const unread = [...document.querySelectorAll('#card-grid .insight-card')].filter(c=>c.offsetParent && c.classList.contains('v7-unread')).length;
  const subs = {fix:`${need} unread ${need===1?'insight needs':'insights need'} attention`, coach:'2 insights about staff and service', all:`${unread} unread insights`};
  let o = document.getElementById('v30-wb');
  if(!o){ o = document.createElement('div'); o.id = 'v30-wb'; document.body.appendChild(o); }
  o.innerHTML = `<div class="v30-wb-box" role="dialog" aria-label="Welcome back">
    <div class="v30-wb-hd">${v30Logo()}<b>Welcome back, Dipit</b><button class="iconbtn" onclick="v30WbClose()" title="Close">✕</button></div>
    <p class="v30-wb-p">You’ve missed 3 weekly updates since your last visit on ${typeof LAST_VISIT!=='undefined'?LAST_VISIT:'8 Sep'}. Pick what you want answered first. I’ll use everything that changed since then.</p>
    <p class="v30-wb-l">From your goals</p>
    ${V30_AWAY_Q.map(([k,q,g])=>`<label class="v30-wb-o${v30AwayPick===k?' on':''}"><input type="radio" name="v30-wb" ${v30AwayPick===k?'checked':''} onchange="v30AwayPick='${k}';v30WelcomeBack()"><span><b>${q}</b><small>${[g, subs[k]].filter(Boolean).join(' · ')}</small></span></label>`).join('')}
    <div class="v30-wb-ft"><button class="v14-b" onclick="v30WbClose()">Skip for now</button><button class="v14-b pri" onclick="v30WbGo()">${v30Svg('copilot',15)} Generate with Copilot</button></div>
  </div>`;
  o.classList.add('show');
}
function v30WbClose(){ const o = document.getElementById('v30-wb'); if(o){ o.classList.remove('show'); o.innerHTML = ''; } }
function v30WbGo(){
  const q = V30_AWAY_Q.find(x=>x[0]===v30AwayPick)[1];
  v30WbClose();
  v3OpenPageCopilot();
  setTimeout(()=>v3PageAsk(q), 250);
}

/* the catch-up answers, written from the insights in the feed */
const V30_AWAY_A = {
  'What should I fix in my store first?': `<p>Since your last visit, three things need fixing. In this order:</p><ol>
      <li><b>Payment failures at the till on 14–15 Sep.</b> 11 shoppers, 12× a usual week. Khalid saw the same in 9 KSA stores, so check with IT whether it was one outage.</li>
      <li><b>Store and fitting-room cleanliness.</b> The lowest-rated part of the visit (7.4 out of 10) and the one most linked with satisfaction. You follow it, and it has slipped further since 20 Sep.</li>
      <li><b>Late deliveries on online orders.</b> 17% more complaints than in the 12 weeks before.</li></ol>
      <p>All three are unread in your feed.</p><p class="cp-src">Based on 3 updates (13, 20 and 27 Sep) · Store and online experience surveys</p>`,
  'Which staff or shifts should I coach?': `<p><b>Staff helpfulness is your strongest point</b>, at 9.1 out of 10 and up 0.3. It’s the reason promoters give most. Two places to coach:</p><ul>
      <li><b>Fitting-room help for first-time shoppers.</b> They rate it 1.1 points lower than returning shoppers. (Too few first-time shoppers answered in the last update to confirm it again.)</li>
      <li><b>Weekend checkout.</b> The score is back up to 8.0 out of 10, so keep the weekend till cover that helped.</li></ul>
      <p class="cp-src">Based on 3 updates (13, 20 and 27 Sep) · Store experience survey</p>`,
  'Just summarise what I missed': `<p>3 updates came in since your last visit, with 8 unread insights.</p><ul>
      <li><b>Needs attention:</b> payment failures at the till on 14–15 Sep, store and fitting-room cleanliness, late online deliveries.</li>
      <li><b>New:</b> comments about slow refunds appeared in the last 3 weeks.</li>
      <li><b>Good news:</b> overall satisfaction rose to 9.63 out of 10 (up 0.40), and staff helpfulness is at 9.1.</li>
      <li><b>Shared with you:</b> Khalid’s insight on payment failures across 9 KSA stores.</li></ul>
      <p class="cp-src">Based on 3 updates (13, 20 and 27 Sep) · all your surveys</p>`
};
if(V30_ON){
  const _v30PA = v3PageAnswer;
  v3PageAnswer = function(q){ return V30_AWAY_A[String(q).trim()] || _v30PA.apply(this, arguments); };
}
if(V30_ON){
  const _v30GoW = v30Go;
  v30Go = function(){ v30WbClose(); const r = _v30GoW.apply(this, arguments); setTimeout(v30NavFit, 60); return r; };
}

/* ── 15 Dec follow-ups, approved by Dipit ──
   2  One way to close an insight everywhere: "Mark as done" in the drill-down becomes the same archive icon.
   3  A first-time user has shared nothing yet, so "Shared by me" is empty in the first-time journeys. */
let v30ByMeKeep = null;
if(V30_ON){
  const _v30SJ3 = setJourney;
  setJourney = function(state){
    const first = state==='first-ready' || state==='not-setup';
    document.body.classList.toggle('v30-new', first);
    if(first && !v30ByMeKeep){ v30ByMeKeep = V26_BYME.splice(0, V26_BYME.length); }
    if(!first && v30ByMeKeep){ V26_BYME.push(...v30ByMeKeep); v30ByMeKeep = null; }
    const r = _v30SJ3.apply(this, arguments);
    if(typeof v26Counts==='function') v26Counts();
    return r;
  };
  let v30Raf3 = 0;
  new MutationObserver(()=>{ if(v30Raf3) return; v30Raf3 = requestAnimationFrame(()=>{ v30Raf3 = 0;
    document.querySelectorAll('#investigate-panel .v9-acts, #followed-panel .v9-acts, #shared-panel .v9-acts').forEach(a=>{
      const id = a.dataset.v9Acts; if(!id) return;
      a.querySelectorAll('button').forEach(b=>{ if(/Mark as done/.test(b.textContent) && b.style.display!=='none'){
        b.style.display = 'none';
        if(!a.querySelector('[data-v30-arch]')) b.insertAdjacentHTML('afterend', `<button class="v9-ib" data-v30-arch title="Archive" onclick="v3DismissMenu(event,'${id}')"><svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 5h18v4H3zM5 9v10a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4"/></svg></button>`);
      }});
    });
  }); }).observe(document.body, {childList:true, subtree:true});
}

/* 3 (16 Dec): two Copilot entry points, clearly named — the feed's button asks about this page; Ask Copilot in the menu covers all responses */
if(V30_ON){
  const a = document.getElementById('v3-ask');
  if(a){ const t = [...a.childNodes].reverse().find(n=>n.nodeType===3 && n.textContent.trim()); if(t) t.textContent = ' Ask about this page'; else a.insertAdjacentText('beforeend',' Ask about this page'); }
  const st = V30_TOUR.find(s=>s[0]==='#v3-ask');
  if(st){ st[1] = 'Ask about this page'; st[2] = 'Ask Copilot about the insights on this page, for example “Summarise this week’s insights”. For questions about all your survey responses, use Ask Copilot in the main menu.'; }
}
