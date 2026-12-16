/* ═══ v30 (15 Dec) — item J: Returning user · active (Pradeep 10 Dec, point 4; approved by Dipit).
   4c/4d  Fewer, clearer examples: the followed insights are your own (cleanliness, overall satisfaction, weekend
          checkout), and one insight is shared with you that you don't follow (Khalid's KSA payment failures).
   4e     A shared insight is the same for everyone: "What happened" no longer talks about your store.
          Your store's view comes from Copilot.
   4f     The link to your own related insight moves to the end, as "Related in your feed".
   4g     1–2 examples from your own store, then a note that other stores' comments are hidden. No "Request access".
   4h     If someone else already acted, it says so at the top of Recommended actions.
   4i     (agreed with Pradeep 15 Dec) Any Copilot answer can be posted as a comment, edited first if needed.
   4j     The followed cleanliness insight is properly designed: no banner; "What happened" is this update;
          "Since you followed" comes right after it, compares all three figures then and now, and sums up the change.
   4l     A short walk-through of followed and shared insights when you switch to this journey.
   Sample figures for the cleanliness insight on Sun 20 Sep (7.6 and 29) are illustrative; see "About the data". ═══ */

function v30Seed(state){
  if(!V30_ON) return;
  // 4c/4d — one shared insight (Khalid's), not followed
  if(typeof sharedWithMe!=='undefined'){
    for(let i=sharedWithMe.length-1;i>=0;i--) if(sharedWithMe[i].id!=='sw3') sharedWithMe.splice(i,1);
  }
  if(typeof followed!=='undefined'){
    delete followed['CTY-01'];
    if(state==='first-ready' || state==='not-setup'){ if(followed['INS-04'] && followed['INS-04'].v30) delete followed['INS-04']; }
    else if(!followed['INS-04']) followed['INS-04'] = {v30:true, daysAgo:7, on:'Sun 20 Sep', atVal:'28%', source:'feed', sharedBy:null, history:null, since:{from:'28%', delta:'+3 pts', dir:'up'}};
    if(followed['INS-01']){ followed['INS-01'].sharedBy = null; if(followed['INS-01'].source==='share') followed['INS-01'].source = 'feed'; }
  }
  if(typeof insightActivity!=='undefined' && insightActivity['INS-01']) insightActivity['INS-01'].events = insightActivity['INS-01'].events.filter(e=>!(e.type==='share' && /Anish/.test(e.by)));
  if(typeof FOLLOW_TRACK!=='undefined' && FOLLOW_TRACK['INS-01']){ const r = FOLLOW_TRACK['INS-01'].rows; r[r.length-1].what = 'The action plan was completed'; }
  ['renderFollowedTab','updateFollowedBadge','updateSharedBadge','applyFeedVisibility'].forEach(f=>{ try{ if(typeof window[f]==='function') window[f](); }catch(e){} });
  if(typeof v28Sync==='function') try{ v28Sync(); }catch(e){}
  // 4e: the shared card itself no longer talks about your store
  document.querySelectorAll('.insight-card[data-id="CTY-01"] .ic-sum, .shr-card .ic-sum, .fol-card .ic-sum').forEach(e=>{ if(/The same spike is visible at your store\./.test(e.innerHTML)) e.innerHTML = e.innerHTML.replace(/\s*The same spike is visible at your store\./,''); });
  if(typeof COPILOT_QA!=='undefined' && COPILOT_QA['CTY-01']) COPILOT_QA['CTY-01'].forEach(q=>{ q[1] = q[1].replace(/\s*Use “Request access” in this panel to ask for it\./,''); });
  // cards for shares that no longer exist leave the feed
  document.querySelectorAll('#card-grid .insight-card').forEach(c=>{ if(/^(SHW-01)$/.test(c.dataset.id)) c.style.display = 'none'; });
}

/* 4j — the followed cleanliness insight */
const V30_SINCE = {
  'INS-04':{then:'Sun 20 Sep', now:'Sun 27 Sep',
    rows:[['Cleanliness score','out of 10','7.6','7.4','▼ 0.2','neg'],['Link with overall satisfaction','share of its variation','28%','31%','▲ 3 pts','neg'],['Low-score comments','so far this period','29','36','▲ 7','neg']],
    sum:'<b>The problem has grown a little since you followed it.</b> The cleanliness score slipped from 7.6 to 7.4, it now explains more of how satisfied shoppers are (31%, up from 28%), and 7 more low-score comments mention it, mostly about fitting rooms. All three point the same way, so it is still the part of the visit to fix first.'}
};
function v30SinceHTML(id, oldHist){
  const d = V30_SINCE[id];
  return `<div class="v6-sh"><b>Since you followed</b><span>${d.then} → ${d.now}</span></div>
    <p class="v30-since-sum">${d.sum}</p>
    <table class="v30-since"><thead><tr><th></th><th>When you followed<small>${d.then}</small></th><th>Now<small>${d.now} update</small></th><th>Change</th></tr></thead>
      <tbody>${d.rows.map(([m,u,a,b,c,t])=>`<tr><td><b>${m}</b><small>${u}</small></td><td class="num">${a}</td><td class="num"><b>${b}</b></td><td class="num ${t}">${c}</td></tr>`).join('')}</tbody></table>
    <p class="v30-since-n">Each figure covers 01 Jun up to that update. A followed insight is recalculated every update, whether or not it is in the feed.</p>
    ${oldHist ? `<details class="v9-det v30-every"><summary>Every update since you followed</summary>${oldHist}</details>` : ''}`;
}

function v30Drill2(panel){
  if(!V30_ON || !panel) return;
  const head = panel.querySelector('[data-v6-head]'); if(!head) return;
  const id = head.dataset.v6Head, main = panel.querySelector('.v10-main'); if(!main) return;
  const sect = t=>[...main.querySelectorAll(':scope > .id-sect')].find(s=>{ const b = s.querySelector(':scope > .v6-sh > b'); return b && b.textContent.trim()===t; });

  // 4j
  if(V30_SINCE[id] && followed[id] && !main.dataset.v30Since){
    main.dataset.v30Since = '1';
    const ban = main.querySelector(':scope > .v6-case.fol'); if(ban) ban.remove();
    const what = sect('What happened'); if(what){ const sp = what.querySelector('.v6-sh span'); if(sp) sp.textContent = 'This update · ' + V30_SINCE[id].now; }
    const old = sect('Since you followed'); const hist = old ? old.querySelector('.fh-table') : null;
    const s = document.createElement('div'); s.className = 'id-sect v30-since-sec'; s.dataset.v30Since = '1';
    s.innerHTML = v30SinceHTML(id, hist ? hist.outerHTML : '');
    if(old) old.remove();
    if(what) what.insertAdjacentElement('afterend', s);
  }

  // 4e–4h — the shared insight
  if(id==='CTY-01' && !main.dataset.v30Shared){
    main.dataset.v30Shared = '1';
    const w = sect('What happened'), lede = w && w.querySelector('.id-lede');
    if(lede) lede.innerHTML = lede.innerHTML.replace(/\s*Your store shows[\s\S]*?what was shared\./, '');
    const ev = sect('Evidence');
    if(ev) [...ev.children].forEach(c=>{ if(/At your store|Consistent with|Open your store/.test(c.textContent)) c.remove(); });
    const cs = sect('What customers say');
    if(cs){
      [...cs.children].forEach(c=>{ if(!c.classList.contains('v6-sh')) c.remove(); });
      cs.querySelector('.v6-sh span').textContent = 'Examples from your store';
      cs.insertAdjacentHTML('beforeend', `<div class="v30-q"><i></i><div><p class="v30-qm"><b>Respondent</b> · RT ATYAF MALL · 14 Sep</p><p>“My card was declined twice at the till but the bank says the payment never reached them.”</p></div></div>
        <div class="v30-q"><i></i><div><p class="v30-qm"><b>Respondent</b> · RT ATYAF MALL · 15 Sep</p><p>“Waited ten minutes at checkout because the card machine kept failing.”</p></div></div>
        <p class="v30-hid">Comments from the other 41 KSA stores are hidden, because you don’t have access to their data.</p>`);
    }
    const ra = sect('Recommended actions');
    if(ra) ra.querySelector('.v6-sh').insertAdjacentHTML('afterend', `<p class="v30-done">${v30Svg('plans',15)}<span><b>Khalid Al-Mansour created an action plan</b> on 28 Sep: “Confirm payment failures at every affected KSA store”. In progress.</span></p>`);
    const cm = sect('Comments');
    const rel = `<div class="id-sect v30-rel"><div class="v6-sh"><b>Related in your feed</b><span></span></div>
      <p>Your own feed has an insight on the same spike at your store: <b>Payment-failure complaints spiked on 14–15 Sep</b>. 11 of the 64 mentions came from RT ATYAF MALL.</p>
      <button class="btn-sec" onclick="openInsightInFeed('INS-05')">Open your store’s insight →</button></div>`;
    (cm || main.querySelector(':scope > .id-sect:last-of-type')).insertAdjacentHTML('afterend', rel);
  }

  // 4i — post a Copilot answer as a comment
  panel.querySelectorAll('[data-cp-answer]').forEach(a=>{
    if(a.querySelector('.v30-post')) return;
    a.insertAdjacentHTML('beforeend', `<button class="v30-post" onclick="v30PostAnswer(this,'${id}')">${v30Svg('send',13)}Post as comment</button>`);
  });
}
function v30PostAnswer(btn, id){
  const a = btn.closest('[data-cp-answer]'), p = a && a.querySelector('p');
  const inp = document.getElementById('comment-input-' + id); if(!p || !inp) return;
  inp.value = 'From Copilot: ' + p.textContent.trim();
  inp.scrollIntoView({block:'center', behavior:'smooth'}); inp.focus();
  inp.classList.add('v30-hl'); setTimeout(()=>inp.classList.remove('v30-hl'), 1600);
  toast('Edit it if you like, then post. It’s posted as your comment.');
}

/* 4l — a short walk-through when switching to this journey */
const V30_TOUR2 = [
  ['#card-grid .insight-card[data-id="CTY-01"]','Shared with you','Khalid shared this insight with every store in KSA. Everyone sees the same insight; ask Copilot about it to see what it means for your store. Comments you add are seen by everyone it was shared with.'],
  ['#card-grid .insight-card[data-id="INS-04"]','An insight you follow','You follow this one, so it is recalculated every update and stays under Followed, even when it is no longer new.'],
  ['#investigate-panel .v30-since-sec','Since you followed','Right after what happened, see how the insight has moved since you followed it: the same figures, then and now, with a summary of what changed.',
    ()=>{ const c = document.querySelector('#card-grid .insight-card[data-id="INS-04"]'); if(c) openInvestigate(c); }],
  [['#v30-nav [data-for="seg-followed"]','#v30-nav [data-for="seg-shared"]','#v30-nav [data-for="seg-sharedby"]'],'Followed and shared','Everything you follow, and everything shared with you or by you, is also listed here.',
    ()=>{ if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true); }]
];
function v30Tour2(){ v30T = V30_TOUR2; v30TourLast = 0; v30TourPre = -1; v30Tour(0); }

if(V30_ON){
  const _v30SJ = setJourney;
  setJourney = function(state){ const r = _v30SJ.apply(this, arguments); v30Seed(state); return r; };
  v30Seed();
  let v30Raf2 = 0;
  new MutationObserver(()=>{ if(v30Raf2) return; v30Raf2 = requestAnimationFrame(()=>{ v30Raf2 = 0;
      document.querySelectorAll('.insight-card[data-id="CTY-01"] .ic-sum').forEach(e=>{ if(/The same spike is visible at your store/.test(e.innerHTML)) e.innerHTML = e.innerHTML.replace(/\s*The same spike is visible at your store\./,''); });
      ['investigate-panel','followed-panel','shared-panel'].forEach(pid=>v30Drill2(document.getElementById(pid))); }); })
    .observe(document.body, {childList:true, subtree:true});
  // the walk-through runs when a reviewer switches to this journey (not on page load)
  let v30Booted = false; setTimeout(()=>{ v30Booted = true; }, 1500);
  const _v30Go2 = v30Go;
  v30Go = function(mode, j){ const r = _v30Go2.apply(this, arguments); if(v30Booted && mode==='self' && j==='active') setTimeout(v30Tour2, 600); return r; };
  // About the data
  const n = document.getElementById('proto-notes');
  if(n) n.insertAdjacentHTML('beforeend', `<br><b>December changes:</b> the first-time setup chat, the Ask Copilot page and its responses reuse the prototype’s existing figures and quotes. The cleanliness figures on Sun 20 Sep (7.6 out of 10 and 29 low-score comments), Khalid’s action plan and the two store examples on his shared insight are illustrative. On the Ask Copilot page, the surveys after Returns & exchanges (Click & collect, Mobile app and others) and their response counts are sample data, added to show the survey picker with many surveys.`);
}
