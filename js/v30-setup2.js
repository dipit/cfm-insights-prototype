/* ═══ 18 Dec — setup chat, after the 16 Dec call with Pradeep (item B2): Copilot understands what people type.
   Whatever step is open, typed text is matched to goals, key metrics, how often and where, and instant alerts.
   Matching changes are made in the right step, and Copilot replies with what it changed. Typed metric names are
   matched to the survey question they come from ("NPS" → "Likelihood to recommend" in the Store experience survey).
   Text that matches nothing is kept as an extra goal or metric, as before, and Copilot says so.
   Works in both the self-serve and the admin chat. ═══ */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  const METRICS = [
    [/\bnps\b|recommend|net promoter/i, 'NPS', 'NPS is the “Likelihood to recommend” question in the Store experience survey'],
    [/staff|helpful|employee|team member/i, 'Staff helpfulness', 'Staff helpfulness is a question in the Store experience survey'],
    [/clean|tidy|dirty|messy|fitting/i, 'Store cleanliness', 'Store cleanliness is a question in the Store experience survey'],
    [/deliver|shipping|courier/i, 'Delivery speed', 'Delivery speed is a question in the Online experience survey'],
    [/online.*satisf|satisf.*online|\bonline\b.*\bcsat\b/i, 'Overall satisfaction, online', 'that is the overall satisfaction question in the Online experience survey'],
    [/csat|satisfaction|satisfied/i, 'Overall satisfaction, store', 'that is the overall satisfaction question in the Store experience survey'],
    [/responses? (a|per) week|response (rate|volume)|how many responses/i, 'Responses a week', 'that counts responses across all your surveys']
  ];
  const GOALS = [
    [/coach|train|shift/i, 'Coach staff'], [/compar|benchmark|other stores|league/i, 'Compare with other stores'],
    [/head office|escalat|raise/i, 'Raise with head office'], [/worked|did it work|change i made|impact of/i, 'Check changes worked'],
    [/\bfix\b|problem|issue/i, 'Fix store problems']
  ];
  const ALERTS = [
    [/payment|till|card|complain|spike/i, 'Complaint spikes'], [/satisfaction.*drop|drop.*satisfaction|score.*drop|nps.*drop/i, 'Satisfaction drops'],
    [/staff.*drop|drop.*staff/i, 'Staff helpfulness drops'], [/response.*drop|fewer responses|survey.*broken/i, 'Response drops']
  ];
  const FREQ = [[/daily|every day|each day/i, 'Daily'], [/monthly|every month|once a month/i, 'Monthly'], [/weekly|every week|every monday|once a week/i, 'Weekly']];
  const CH = [[/slack/i, 'Slack'], [/teams/i, 'Teams'], [/e-?mail|inbox/i, 'Email']];

  const on = (k, s)=>{ const o = V30S.lists[k].find(x=>x.s===s); if(!o) return false; if(o.on) return 'already'; o.on = true; return o; };
  const isAlert = t=>/alert|tell me (straight away|immediately|right away)|notify|let me know (when|if)|ping me/i.test(t);
  const NAME = {2:'goals', 3:'key metrics', 4:'updates and delivery', 5:'instant alerts'};

  function understand(t){
    const S = V30S, out = {said:[], steps:new Set()};
    const adm = S.mode==='admin', your = adm ? 'their' : 'your';
    if(isAlert(t)){
      ALERTS.forEach(([re,s])=>{ if(!re.test(t)) return; const r = on(5,s); if(r==='already') out.said.push(`kept “${s}”, which is already one of ${your} instant alerts`); else if(r){ out.said.push(`added “${s}” to ${your} instant alerts`); out.steps.add(5); } });
    } else {
      METRICS.some(([re,s,why])=>{ if(!re.test(t)) return false; const o = on(3,s); if(o && o!=='already'){ out.said.push(`added ${s} to ${your} key metrics (${why})`); out.steps.add(3); } else if(V30S.lists[3].some(x=>x.s===s)){ out.said.push(`${s} is already one of ${your} key metrics`); } return true; });
      GOALS.forEach(([re,s])=>{ if(!re.test(t)) return; const r = on(2,s); if(r==='already') out.said.push(`kept “${s.toLowerCase()}”, which is already in ${your} goals`); else if(r){ out.said.push(`ticked “${s.toLowerCase()}” in ${your} goals`); out.steps.add(2); } });
    }
    FREQ.some(([re,f])=>{ if(!re.test(t)) return false; if(S.freq!==f){ S.freq = f; out.said.push(`switched updates to ${f.toLowerCase()}`); out.steps.add(4); } else out.said.push(`kept updates ${f.toLowerCase()}`); return true; });
    CH.forEach(([re,s])=>{ if(!re.test(t) || /\bnot\b|\bno\b|stop/i.test(t)) return; const r = on(4,s), nm = s==='Email' ? 'the email digest' : s; if(r==='already') out.said.push(`kept ${nm} on`); else if(r){ out.said.push(`turned on ${nm}`); out.steps.add(4); } });
    return out;
  }

  const join = a=>a.length<2 ? a.join('') : a.slice(0,-1).join(', ') + ' and ' + a[a.length-1];
  const cap = s=>s.charAt(0).toUpperCase() + s.slice(1);

  function reply(k, q, a){ (V30S.notes = V30S.notes || {}); (V30S.notes[k] = V30S.notes[k] || []).push({q, a}); }

  const _send = v30Send;
  v30Send = function(){
    const S = V30S, k = S.active, t = (S.draft||'').trim();
    if(!t || [1,6,7,8].includes(k)) return _send.apply(this, arguments);
    const r = understand(t);
    if(!r.said.length){
      if(k===4){ reply(k, t, 'I can update you daily, weekly or monthly, in Sprinklr, by email, in Slack or in Teams. Which would you like?'); S.draft=''; v30Render(true); return; }
      const where = k===V30_REV ? 2 : k;
      S.lists[where].push({l:t, s:t, h:'Added by you', on:true, d:'', g: where===3 ? 'Added by you' : undefined});
      reply(k, t, `I couldn’t match that to one of the survey questions or settings, so I added “${t}” to ${S.mode==='admin'?'their':'your'} ${NAME[where] || 'goals'} as you wrote it. I’ll look for it in the open-text answers.`);
      if(k!==V30_REV) return v30Finish(where);
      S.edited[2] = true; S.draft = ''; v30Render(true); return;
    }
    r.steps.forEach(n=>{ if(S.done[n]) S.edited[n] = true; });
    const changed = r.steps.size > 0;
    const others = [...r.steps].filter(n=>n!==k && !S.done[n]);
    reply(k, t, `${changed ? 'Got it. I' : 'Nothing to change: I'} ${join(r.said)}.${others.length ? ` I’ll show you this again when we get to ${join(others.map(n=>NAME[n]))}.` : ''}`);
    S.draft = '';
    if(r.steps.has(k) && k!==V30_REV) return v30Finish(k);
    v30Render(true);
  };

  /* show what was typed and Copilot's reply inside the step where it was typed */
  const _render = v30Render;
  v30Render = function(){
    const out = _render.apply(this, arguments), N = V30S.notes;
    if(N && document.getElementById('v30-thread')){
      Object.keys(N).forEach(k=>{
        const b = document.getElementById('v30-b'+k); if(!b) return;
        b.insertAdjacentHTML('beforeend', N[k].map(n=>`<div class="v30-me-b v30-typed"><p>${v30E(n.q)}</p></div><div class="v30-msg v30-reply">${v30Logo()}<div><p>${v30E(n.a)}</p></div></div>`).join(''));
      });
      const t = document.getElementById('v30-thread'); if(t && V30S.active===V30_REV) t.scrollTop = t.scrollHeight;
    }
    return out;
  };
})();
