/* ═══ 17 Dec — Ask Copilot, after the 16 Dec call with Pradeep (item D):
   12  "Answers are tailored to your role… Change" removed (goals belong to the insights feed).
       A short line says Copilot remembers earlier questions instead.
   13  Works like our Copilot: a list of chats on the left (New chat, earlier chats), one fully written answer,
       and Copy / Share / Copy external link on every answer.
   14  The survey picker sits inside the question box, so the scope can change from one question to the next.
   15  The responses panel is gone from this page; responses have their own page (js/v30-responses.js),
       and "Read the N responses behind this" opens it, filtered.
   Earlier chats are sample chats; see "About the data". ═══ */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  Object.assign(V30_IC, {
    plus:'<path d="M12 5v14M5 12h14"/>',
    chat:'<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.2A8 8 0 1121 12z"/>',
    copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
    link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    share2:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    mem:'<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>'
  });

  /* sample earlier chats (see "About the data") */
  window.V30_CHATS = [
    {id:'c1', when:'Mon 21 Sep', q:'What do unhappy shoppers mention most?'},
    {id:'c2', when:'Thu 17 Sep', q:'Which part of the visit is rated lowest right now?'},
    {id:'c3', when:'Mon 14 Sep', q:'What are people saying about checkout and payments?'}
  ];
  V30CP.chat = null;          // id of the open chat; null = a new, empty chat
  V30CP.cur = null;           // the chat started on this visit, once a question is asked

  window.v30CpNew = function(){ V30CP.msgs = []; V30CP.chat = null; V30CPdd.open = false; v30CpRender(); const i = document.getElementById('v30-cp-in'); if(i) i.focus(); };
  window.v30CpOpenChat = function(id){
    if(V30CP.cur && V30CP.cur.id===id){ V30CP.msgs = V30CP.cur.msgs; V30CP.chat = id; v30CpRender(true); return; }
    const c = V30_CHATS.find(x=>x.id===id); if(!c) return;
    V30CP.msgs = []; V30CP.chat = id; v30CpAsk(c.q, true);
  };

  /* asking: a new chat becomes "today's" chat in the list; the full answer for the satisfaction question */
  const _ask = v30CpAsk;
  v30CpAsk = function(q, fromList){
    const before = V30CP.msgs.length;
    _ask.apply(this, [q]);
    if(V30CP.msgs.length===before) return;
    const m = V30CP.msgs[V30CP.msgs.length-1];
    if(/why did satisfaction change/i.test(m.q)){ m.a = V30_FULL_ANS; m.ins = ['INS-01','INS-06','INS-04','INS-05']; }
    if(!fromList && !V30CP.chat){ V30CP.cur = {id:'cur', when:'Today', q:m.q, msgs:V30CP.msgs}; V30CP.chat = 'cur'; }
    else if(V30CP.chat==='cur' && V30CP.cur) V30CP.cur.msgs = V30CP.msgs;
    v30CpRender(true);
  };

  /* one fully written answer, using only figures already in the prototype */
  const V30_FULL_ANS = `<p><b>Overall satisfaction went up this period, from 9.23 to 9.63 out of 10</b> (Store experience survey, 01 Jun – 23 Sep against 14 Feb – 31 May). Most parts of the visit held steady or improved, and one part went the other way.</p>
    <p class="v30-fa-h">What moved it</p>
    <ul class="v30-fa-l">
      <li><b>Staff helpfulness rose to 9.1</b> (up 0.3). It is the most-praised part of the visit, and still rising.</li>
      <li><b>Cleanliness fell to 7.4</b> (down 0.6) and is now the lowest-rated part of the visit. It is also the factor most linked with overall satisfaction (31%), so it holds the score back.</li>
      <li><b>Checkout wait time slipped to 8.2</b> (down 0.2). On 14–15 Sep, 11 shoppers said their card or wallet payment failed at the till.</li>
    </ul>
    <table class="v30-fa-t"><thead><tr><th>Part of the visit</th><th>Score</th><th>Change</th><th>Link with satisfaction</th></tr></thead><tbody>
      <tr><td>Store & fitting-room cleanliness</td><td>7.4</td><td class="neg">▼ 0.6</td><td>31%</td></tr>
      <tr><td>Staff helpfulness</td><td>9.1</td><td class="pos">▲ 0.3</td><td>24%</td></tr>
      <tr><td>Checkout wait time</td><td>8.2</td><td class="neg">▼ 0.2</td><td>18%</td></tr>
      <tr><td>Size & stock availability</td><td>8.6</td><td>— 0.0</td><td>15%</td></tr>
      <tr><td>Promotion clarity</td><td>7.9</td><td class="pos">▲ 0.1</td><td>12%</td></tr></tbody></table>
    <p class="v30-fa-h">What to look at first</p>
    <p>Cleanliness. Of the 36 low-score comments, 23 are about fitting rooms, and more of them come at weekends. Raising it is the most likely way to keep satisfaction climbing. This is a link, not proof that cleaning more will raise scores.</p>`;

  function v30CpChats(){
    const list = (V30CP.cur ? [V30CP.cur] : []).concat(V30_CHATS);
    return `<aside class="v30-chats" aria-label="Chats">
      <button class="v30-btn v30-newchat" onclick="v30CpNew()">${v30Svg('plus',15)}New chat</button>
      <p class="v30-chats-h">Chats</p>
      ${list.map(c=>`<button class="v30-chatli${V30CP.chat===c.id?' on':''}" onclick="v30CpOpenChat('${c.id}')">${v30Svg('chat',14)}<span><b>${v30E(c.q)}</b><small>${c.when}</small></span></button>`).join('')}
    </aside>`;
  }

  window.v30CpAct = function(kind){
    toast(kind==='copy' ? 'Answer copied' : kind==='share' ? 'Pick people or a user group to share this answer with. They see the answer and what it is based on.' : 'External link copied. Anyone with the link can read this answer.');
  };

  v30CpRender = function(scroll){
    const r = document.getElementById('v30-cp'); if(!r) return;
    const S = V30CP;
    const msgs = S.msgs.map((m,i)=>`<div class="v30-cp-q"><p>${v30E(m.q)}</p></div>
      <div class="v30-msg">${v30Logo()}<div class="v30-cp-a">${m.a}
        <p class="v30-cp-src"><b>Based on</b> ${v30E(m.scope.charAt(0).toUpperCase()+m.scope.slice(1))} · ${m.resp.toLocaleString()} responses · 01 Jun – 23 Sep</p>
        <div class="v30-cp-links">${m.n?`<button onclick="v30CpToResp(${i})">${v30Svg('list',14)}Read the ${m.n} responses behind this</button>`:''}
          ${m.ins.filter(id=>INSIGHT_META[id]).map(id=>`<button onclick="v30CpOpenInsight('${id}')">${v30Svg('insight',14)}${v30E(INSIGHT_META[id].title)}</button>`).join('')}</div>
        <div class="v30-cp-acts"><button onclick="v30CpAct('copy')">${v30Svg('copy',14)}Copy</button><button onclick="v30CpAct('share')">${v30Svg('share2',14)}Share</button><button onclick="v30CpAct('link')">${v30Svg('link',14)}Copy external link</button></div>
      </div></div>`).join('');
    r.innerHTML = `<div class="v30-cpage v30-cpage2">
      ${v30CpChats()}
      <section class="v30-cp-main">
        <div class="v30-cp-head"><h1>Ask Copilot</h1></div>
        <p class="v30-cp-mem">${v30Svg('mem',14)}Copilot remembers what you asked before, so you can pick up where you left off.</p>
        <div class="v30-cp-thread" id="v30-cp-thread">
          ${S.msgs.length ? msgs : `<div class="v30-cp-empty"><span class="v30-bulb">${v30Svg('copilot',24)}</span>
            <h2>Ask anything about your survey responses</h2><p>Copilot reads every response in the surveys you pick, tells you what it found, and shows the responses and insights behind each answer.</p>
            <div class="v30-cp-st">${V30_CP_STARTERS.map(q=>`<button onclick="v30CpAsk('${q.replace(/'/g,"\\'")}')">${v30E(q)}</button>`).join('')}</div></div>`}
        </div>
        <div class="v30-comp v30-comp2"><div class="v30-comp-row">
          ${v30CpDD()}
          <input id="v30-cp-in" placeholder="Ask about ${v30E(v30CpScopeText())}" onkeydown="if(event.key==='Enter'){event.preventDefault();v30CpAsk()}">
          <button class="v30-send" aria-label="Ask" onclick="v30CpAsk()">${v30Svg('up',18)}</button></div></div>
      </section></div>`;
    const t = document.getElementById('v30-cp-thread'); if(t && scroll) t.scrollTop = t.scrollHeight;
  };

  /* "Read the N responses behind this" opens the Responses page, filtered to the answer's topics and surveys */
  window.v30CpToResp = function(i){
    const m = V30CP.msgs[i]; if(!m || typeof v30Responses!=='function') return;
    v30CpLeave(); v30Responses({topics:m.topics, from:m.q}); v30Mark('responses');
  };

  // About the data
  const n = document.getElementById('proto-notes');
  if(n) n.insertAdjacentHTML('beforeend', `<br><b>17 December:</b> the earlier chats listed on the Ask Copilot page are sample chats. The full answer to “Why did satisfaction change this period?” uses only figures already in the prototype. On the Responses page, the responses are the prototype’s existing quotes; each one’s NPS score, ratings, date, visit type and respondent number are sample data, added to show how a response card and a full response would look.`);
})();
