/* ═══ v30 (15 Dec) — Pradeep's 10 Dec feedback, part 3: feed, cards and drill-down (approved by Dipit, items A–H).
   A  Read cards look read: grey background, no shadow, regular title, lighter text, softer edge, outlined Investigate.
   B  Every number on a card says which metric it is and what it is compared with.
   C  The Priority filter shows each priority's colour.
   D  Archive reasons: actioned, tracking a similar insight, already known or expected, not relevant, incorrect or misleading.
   E  Share pop-up: Email joins Slack and Teams as a channel, with icons; Export as PDF and Copy external link (no flows behind them).
   F  The "Contact customers who could not pay" action is removed from the payment-failure insight.
   G  Comments and activity are separate: Comments stay in place, Activity is a collapsed section at the end.
   H  "Where it happened" becomes "What's behind this change", with the metric named above the numbers. ═══ */

/* B — the number on each card, spelled out (figures as already used in each insight's drill-down) */
const V30_NUMS = {
  'CTY-01':{u:'payment-failure mentions in 9 of 42 KSA stores on 14–15 Sep, against about 6 in a usual week'},
  'INS-05':{u:'payment-failure mentions on 14–15 Sep, against about 1 in a usual week'},
  'INS-04':{u:'lower cleanliness score: 7.4 out of 10 in Jun–Sep, against 8.0 in Feb–May'},
  'AL-03': {u:'more late-delivery complaints in the last 12 weeks than in the 12 weeks before'},
  'INS-06':{u:'staff helpfulness, out of 10', d:'vs 8.8 in Feb–May'},
  'INS-01':{u:'overall satisfaction, out of 10', d:'vs 9.23 in Feb–May'},
  'SHW-01':{u:'of detractors at RT SHUWAIKH mention fitting-room waits, Jun–Sep'},
  'FOL-01':{u:'weekend checkout score, out of 10'},
  'FOL-02':{u:'points lower fitting-room help score for first-time shoppers than returning shoppers'}
};
function v30Nums(root){
  if(!V30_ON) return;
  (root||document).querySelectorAll('.insight-card, .fol-card, .shr-card').forEach(c=>{
    const id = c.dataset.id || c.dataset.folId; const n = V30_NUMS[id]; if(!n) return;
    const u = c.querySelector('.ic-stat .ic-unit'); if(u && u.textContent!==n.u) u.textContent = n.u;
    const d = c.querySelector('.ic-stat .ic-delta small'); if(d && n.d && d.textContent!==n.d) d.textContent = n.d;
  });
}

/* C — priority colours in the filter */
const V30_PRIO = {'Needs attention':'#c5221f','Worth a look':'#b0730a','Bright spot':'#0e8a5f','For awareness':'#7a8394'};
const _v30Menu = v9OpenMenu;
v9OpenMenu = function(ev, key){
  const r = _v30Menu.apply(this, arguments);
  if(V30_ON && key==='prio'){
    document.querySelectorAll('#v9-menu .v9-opt > span').forEach(s=>{
      const c = V30_PRIO[s.textContent.trim()]; if(c && !s.querySelector('.v30-dot')) s.insertAdjacentHTML('afterbegin', `<i class="v30-dot" style="background:${c}"></i>`);
    });
  }
  return r;
};

/* D — archive reasons */
if(V30_ON){
  V3_REASONS.splice(0, V3_REASONS.length,
    ['actioned','Actioned and not tracking anymore','Closed, with nothing more to do'],
    ['similar','Tracking a similar insight','You’ll keep seeing the one you track'],
    ['known','Already known or expected','We’ll favour newer findings'],
    ['irrelevant','Not relevant to me','Insights like this won’t be shown to you again'],
    ['wrong','Incorrect or misleading','Sent to the team to check']);
}

/* E — share pop-up channels and other ways to share */
if(V30_ON && typeof V26_CH!=='undefined' && !V26_CH.some(c=>c[0]==='email')) V26_CH.unshift(['email','Email','anyone, including people outside Sprinklr']);
let v30ShEmail = '';
const V30_CH_IC = {
  email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  slack:'<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  teams:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20h6a4.5 4.5 0 00-6-4.2"/>',
  pdf:'<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/>',
  link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'
};
const v30ChSvg = k=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${V30_CH_IC[k]}</svg>`;
const _v30ShRender = v26ShRender;
v26ShRender = function(){
  _v30ShRender.apply(this, arguments);
  const m = document.getElementById('v26-share'), s = v26Sh; if(!V30_ON || !m || !s) return;
  const lbl = [...m.querySelectorAll('.v26-sh-lbl')].find(p=>/channel/i.test(p.textContent)); if(!lbl) return;
  const old = lbl.nextElementSibling; if(old && old.classList.contains('v26-quick')) old.remove();
  lbl.textContent = 'Or send through';
  const icon = k=>k==='email'?'email':/slack/i.test((V26_CH.find(c=>c[0]===k)||[])[1]||'')?'slack':'teams';
  const box = document.createElement('div'); box.className = 'v30-chs';
  box.innerHTML = V26_CH.map(([k,l,c])=>`<button class="v30-ch${s.ch.indexOf(k)>-1?' on':''}" onclick="v26ShCh('${k}')">${v30ChSvg(icon(k))}<span><b>${v26E(l)}</b><small>${v26E(c)}</small></span>${s.ch.indexOf(k)>-1?'<em>✓</em>':''}</button>`
    + (k==='email' && s.ch.indexOf('email')>-1 ? `<input class="v30-em" placeholder="Email addresses, separated by commas" value="${v26E(v30ShEmail)}" oninput="v30ShEmail=this.value">` : '')).join('');
  lbl.insertAdjacentElement('afterend', box);
  const ft = m.querySelector('.v26-sh-ft');
  if(ft && !m.querySelector('.v30-sh-more')) ft.insertAdjacentHTML('beforebegin', `<div class="v30-sh-more"><span>Other ways to share</span><span class="v30-sp"></span>
      <button onclick="toast('A PDF of this insight would download here')">${v30ChSvg('pdf')}Export as PDF</button>
      <button onclick="toast('An external link would be copied here')">${v30ChSvg('link')}Copy external link</button></div>`);
};

/* F — remove the flagged action */
if(V30_ON && typeof V10_DRILL!=='undefined' && V10_DRILL['INS-05']) V10_DRILL['INS-05'].actions = V10_DRILL['INS-05'].actions.filter(a=>!/Contact customers who could not pay/.test(a.t));

/* G and H — reshape drill-down sections after they render */
function v30Drill(root){
  if(!V30_ON || !root) return;
  root.querySelectorAll('.id-sect').forEach(sec=>{
    const h = sec.querySelector(':scope > .v6-sh > b'); if(!h) return;
    // H
    if(h.textContent.trim()==='Where it happened' && !sec.dataset.v30){
      sec.dataset.v30 = '1';
      h.textContent = 'What’s behind this change';
      const sp = sec.querySelector(':scope > .v6-sh > span'), t = sp ? sp.textContent.trim() : '';
      const mention = /mention/i.test(t), parts = t.split(', ');
      const metric = mention ? 'Mentions' : (parts.slice(1).join(', ') ? parts[0] + ' (' + parts.slice(1).join(', ') + ')' : parts[0]);
      if(sp) sp.textContent = mention ? parts.slice(1).join(', ') : '';
      sec.querySelectorAll('.v17-seg > p:first-child').forEach(p=>{ if(!p.querySelector('.v30-mh')) p.insertAdjacentHTML('beforeend', `<span class="v30-mh">${v30E(metric)}</span>`); p.classList.add('v30-segh'); });
    }
    // G
    if(h.textContent.trim()==='Activity and comments' && !sec.dataset.v30){
      sec.dataset.v30 = '1';
      h.textContent = 'Comments';
      const rows = [...sec.querySelectorAll('div.py-1.pl-1')];
      const main = sec.closest('.v10-main') || sec.parentElement;
      if(rows.length){
        const det = document.createElement('details'); det.className = 'v9-det v30-act';
        det.innerHTML = `<summary>Activity <span>${rows.length}</span></summary><div class="v30-act-in"></div>`;
        rows.forEach(r=>det.querySelector('.v30-act-in').appendChild(r));
        main.appendChild(det);
      }
    }
  });
}

if(V30_ON){
  const _v30Vis = applyFeedVisibility;
  applyFeedVisibility = function(){ const r = _v30Vis.apply(this, arguments); v30Nums(); return r; };
  let v30Raf = 0;
  new MutationObserver(()=>{ if(v30Raf) return; v30Raf = requestAnimationFrame(()=>{ v30Raf = 0; v30Nums(); ['investigate-panel','followed-panel','shared-panel'].forEach(id=>v30Drill(document.getElementById(id))); }); })
    .observe(document.body, {childList:true, subtree:true});
  v30Nums();
}
