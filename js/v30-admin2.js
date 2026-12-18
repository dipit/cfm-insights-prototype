/* ═══ 18 Dec — Admin setup, after the 16 Dec call with Pradeep (item F, approved by Dipit):
   1  The chat is the same as self-serve and ends at review (role, goals, key metrics, updates and delivery, instant alerts).
   2  A "Finish setup" page follows: who gets this feed (the same User groups and Users dropdowns as Share, no quick picks),
      broken down by (optional custom fields), what people can change, and the feed name. Go live is at its foot.
   3  "Let people change their goals, key metrics and alerts" switch, on by default; the breakdown stays locked.
   4  Feeds manager lists feeds in priority order with up/down controls; someone in more than one group gets the
      feed ranked highest. The Finish page warns when this feed's groups overlap another feed's.
   The overlap counts between user groups are sample data (see "About the data"). ═══ */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  /* 1  the chat stops at review for admins too: steps 6–8 (custom fields, who gets it, name) move to the Finish page,
        so they count as answered in the chat and are not shown there */
  const _render = v30Render;
  v30Render = function(){
    const S = V30S; if(S.mode==='admin') Object.assign(S.done, {6:1, 7:1, 8:1});
    const r = _render.apply(this, arguments);
    if(S.mode==='admin' && document.querySelector('.v30-split')){
      [6,7,8].forEach(k=>{ const b = document.getElementById('v30-b'+k); if(b) b.remove(); });
      document.querySelectorAll('.v30-panel ol > li:nth-child(n+6)').forEach(li=>li.remove());
    }
    return r;
  };

  const _sum = v30SummaryText;
  v30SummaryText = function(){
    const S = V30S; if(S.mode!=='admin') return _sum.apply(this, arguments);
    const g = v30On(2).join(' and ').toLowerCase(), m = v30On(3).join('; '), a = v30On(5).length, ch = v30On(4).join(', ');
    return `That’s everything I need. This feed will help ${v30E(v30RoleName(S.role)).toLowerCase()}s ${g || 'with their goals'}, led by ${m || 'their key metrics'}, updated ${(S.freq||'weekly').toLowerCase()} (${ch}). ${a ? `They’ll be alerted straight away on ${a} ${a===1?'event':'events'}.` : 'Instant alerts are off.'}`;
  };
  const _chat = v30ChatHTML;
  v30ChatHTML = function(){
    let h = _chat.apply(this, arguments);
    if(V30S.mode!=='admin') return h;
    return h.replace(/onclick="v30GoLive\(\)">(Go live|Save changes) /g, 'onclick="v30AdminFinish()">Continue ')
      .replace(/When it looks right, (make it live|save your changes)\./, 'When it looks right, continue to the last step: who gets this feed, how insights are broken down, and its name.');
  };
  const _new = v30AdminNew;
  v30AdminNew = function(sid){
    _new.apply(this, arguments);
    if(V30S.phase==='chat'){ V30S.done = {1:1,2:1,3:1,4:1,5:1}; V30S.active = V30_REV; v30Render(true); }
  };

  /* 2  Finish setup */
  const V30_OVERLAP = {'Store managers|Area managers':6, 'Area managers|Central CX team':2, 'Checkout & payments team|Central CX team':1, 'Central CX team|CX head':2};
  const overlap = (a,b)=>V30_OVERLAP[a+'|'+b] || V30_OVERLAP[b+'|'+a] || 0;
  window.V30FN = {open:''};

  window.v30AdminFinish = function(){
    const S = V30S; if(!v30AllDone()) return;
    if(!S.users) S.users = S.people ? S.people.split(',').map(x=>x.trim()).filter(Boolean) : [];
    if(S.allowEdit===undefined) S.allowEdit = true;
    if(!S.name) S.name = v30RoleName(S.role) + ' feed';
    S.quick = []; S.phase = 'finish'; V30FN.open = ''; v30Render(); scrollTo(0,0);
  };
  window.v30FnPick = function(kind, v){
    const a = kind==='groups' ? V30S.groups : V30S.users, i = a.indexOf(v);
    if(i>-1) a.splice(i,1); else a.push(v);
    V30S.people = V30S.users.join(', '); v30Render();
  };
  window.v30FnOpen = function(k){ V30FN.open = V30FN.open===k ? '' : k; v30Render(); };

  function dd(kind){
    const S = V30S, isG = kind==='groups', sel = isG ? S.groups : S.users;
    const items = isG ? V30_GROUPS.map(([g,c])=>[g, c+' people']) : V26_PEOPLE;
    const label = sel.length ? (sel.length===1 ? sel[0] : sel.length+' selected') : (isG ? 'Select user groups' : 'Select users');
    return `<div class="v26-dd v30-fn-dd"><button class="v26-dd-btn${V30FN.open===kind?' on':''}" onclick="v30FnOpen('${kind}')">${v30E(label)}<span>▾</span></button>
      ${V30FN.open===kind ? `<div class="v26-dd-menu">${items.map(([n,sub])=>`<label class="v26-dd-opt"><input type="checkbox" ${sel.indexOf(n)>-1?'checked':''} onchange="v30FnPick('${kind}','${v30E(n)}')"><span><b>${v30E(n)}</b><small>${v30E(sub)}</small></span></label>`).join('')}</div>` : ''}</div>`;
  }
  function overlapNote(){
    const S = V30S, notes = [];
    V30AD.feeds.forEach((f,i)=>{
      if(S.edit && S.idx===i) return;
      (f.groups||[]).forEach(g=>S.groups.forEach(mine=>{
        const n = mine===g ? (V30_GROUPS.find(x=>x[0]===g)||[0,0])[1] : overlap(mine, g);
        if(n) notes.push(`${n} ${n===1?'person':'people'} in ${mine} ${mine===g?'already get':'are also in'} “${v30E(f.name)}”${mine===g?'':` (${v30E(g)})`}`);
      }));
    });
    if(!notes.length) return '';
    return `<p class="v30-fn-warn">${v30Svg('bell',14)}<span>${notes.join('. ')}. Each person gets one feed: whichever is ranked higher in Insights Feeds. You can change the order there.</span></p>`;
  }

  V30_SCREENS.finish = function(){
    const S = V30S, n = v30People(), F = S.lists[6], on = F.filter(o=>o.on).length;
    const sumRow = (k, vals)=>`<div class="v30-fn-sr"><span>${k}</span><div class="v30-pv">${vals.length ? vals.map(c=>`<span>${v30E(c)}</span>`).join('') : '<em>None</em>'}</div></div>`;
    return `<div class="v30-page">${v30Head()}
      <div class="v30-fn">
        <div class="v30-fn-sum"><div class="v30-fn-sh"><p class="v30-fn-k">From your chat with Copilot</p>
            <button class="v30-btn" onclick="V30S.phase='chat';V30S.active=V30_REV;v30Render(true)">${v30Svg('edit',14)}Edit in chat</button></div>
          ${sumRow('Role', [v30RoleName(S.role)])}${sumRow('Goals', v30On(2))}${sumRow('Key metrics', v30On(3))}${sumRow('Updates', [S.freq, ...v30On(4)])}${sumRow('Instant alerts', v30On(5))}</div>

        <section class="v30-fn-s"><h3>Who gets this feed</h3><p>Pick user groups, people, or both. Everyone you add can still adjust their own feed if you allow it below.</p>
          <div class="v30-fn-row"><div><p class="v30-grp-l">User groups</p>${dd('groups')}</div><div><p class="v30-grp-l">Users</p>${dd('users')}</div></div>
          <p class="v30-fn-n"><b>${n}</b> ${n===1?'person':'people'} will get this feed</p>${overlapNote()}</section>

        <section class="v30-fn-s"><h3>Broken down by <em>Optional</em></h3><p>Copilot ticked the custom fields that help explain differences between responses. People in this feed see these breakdowns; they don’t choose them.</p>
          <div class="v30-fn-f">${F.map((o,i)=>`<label class="v30-fn-fo${o.on?' on':''}${o.bad?' bad':''}"><input type="checkbox" ${o.on?'checked':''} onchange="v30Toggle(6,${i})"><span><b>${v30E(o.l)}</b><small>${v30Svg('copilot',11)} ${v30E(o.h)}</small></span></label>`).join('')}</div>
          <p class="v30-fn-n">${on} of ${F.length} fields used${on?'':' · insights won’t be broken down by any custom field'}</p></section>

        <section class="v30-fn-s"><div class="v30-fn-sw"><div><h3>Let people change their goals, key metrics and alerts</h3>
            <p>${S.allowEdit ? 'People start with this setup and can adjust it to suit them. How insights are broken down stays as you set it.' : 'Everyone gets exactly this setup. They can’t change it.'}</p></div>
          <button type="button" role="switch" aria-checked="${!!S.allowEdit}" class="v30-sw${S.allowEdit?' on':''}" onclick="V30S.allowEdit=!V30S.allowEdit;v30Render()"><i></i></button></div></section>

        <section class="v30-fn-s"><h3>Feed name</h3><p>People see this name in their feed and in the weekly email.</p>
          <input class="v30-fd wide" id="v30-fname" value="${v30E(S.name)}" oninput="V30S.name=this.value"></section>

        <div class="v30-fn-foot"><button class="v30-btn" onclick="V30S.phase='chat';V30S.active=V30_REV;v30Render(true)">Back to chat</button>
          <span class="v30-ctaw" ${n?'':'data-hint="Choose at least one user group or person first"'}><button class="v30-btn pri" ${n?'':'disabled'} onclick="v30GoLive()">${S.edit?'Save changes':'Go live'} ${v30Svg('arrow',15)}</button></span></div>
      </div></div>`;
  };

  /* Go live from the Finish page */
  v30GoLive = function(){
    const S = V30S, n = v30People(); if(!v30AllDone() || !n) return;
    S.name = (S.name||'').trim() || v30RoleName(S.role) + ' feed';
    const who = [...S.groups, ...S.users].join(', ') || 'Selected people';
    const f = {sid:S.sid, name:S.name, who, groups:[...S.groups], n, live:true, allowEdit:S.allowEdit,
      goals:v30On(2).join(', '), metrics:v30On(3).join(', '), updates:[S.freq, ...v30On(4)].join(' · '), alerts:v30On(5).join(', '),
      fields:v30On(6).join(', '), state:JSON.parse(JSON.stringify(Object.assign({}, S, {phase:'chat'})))};
    if(S.edit && S.idx!=null) V30AD.feeds[S.idx] = f; else V30AD.feeds.push(f);
    v30AdminManager();
    toast(S.edit ? 'Changes saved. People see them from the next update.' : `“${f.name}” is live. ${f.n} people get their first insights within 24 hours.`);
  };

  /* 4  priority order in the Feeds manager */
  window.v30Rank = function(i, d){ const F = V30AD.feeds, j = i + d; if(j<0 || j>=F.length) return; [F[i], F[j]] = [F[j], F[i]]; v30Render(); };
  const _mgr = V30_SCREENS.mgr;
  V30_SCREENS.mgr = function(){
    let h = _mgr.apply(this, arguments), i = 0;
    const F = V30AD.feeds; if(!F.length) return h;
    h = h.replace(/<div class="v30-fc">\s*<div class="v30-fch"><b>/g, ()=>{
      const k = i++;
      return `<div class="v30-fc"><div class="v30-rank"><span>Priority ${k+1}</span>${F.length>1?`<button title="Move up" ${k===0?'disabled':''} onclick="v30Rank(${k},-1)">↑</button><button title="Move down" ${k===F.length-1?'disabled':''} onclick="v30Rank(${k},1)">↓</button>`:''}</div><div class="v30-fch"><b>`;
    });
    i = 0;
    h = h.replace(/(\$?)<div class="v30-fcf"><button class="v30-btn" onclick="v30AdminEdit\((\d+)\)/g, (m, d, idx)=>{
      const f = F[+idx]; if(!f) return m;
      const rows = `<div class="v30-fr"><span>Broken down by</span><b>${v30E(f.fields||'None')}</b></div><div class="v30-fr"><span>People can change it</span><b>${f.allowEdit===false?'No':'Yes, except breakdowns'}</b></div>`;
      return rows + m;
    });
    return h.replace('<div class="v30-fgrid">', `<p class="v30-rankp">${v30Svg('list',14)} Feeds are in priority order. Someone in more than one group gets the feed ranked highest.</p><div class="v30-fgrid">`);
  };

  /* dropdowns close on a click outside or on Esc */
  document.addEventListener('mousedown', e=>{ if(V30FN.open && V30S.phase==='finish' && !(e.target.closest && e.target.closest('.v30-fn-dd'))){ V30FN.open=''; v30Render(); } }, true);
  window.addEventListener('keydown', e=>{ if(e.key==='Escape' && V30FN.open && V30S.phase==='finish'){ V30FN.open=''; v30Render(); } }, true);

  const n = document.getElementById('proto-notes');
  if(n) n.insertAdjacentHTML('beforeend', ' <b>18 December:</b> on the admin Finish setup page, the number of people who are in two user groups at once (for example, store managers who are also area managers) is sample data, used to show the overlap warning.');
})();
