/* ═══ 17 Dec — Responses page, after the 16 Dec call with Pradeep (item 15).
   Store managers read responses every day today, so responses get their own menu item, just below Ask Copilot.
   One card per response, in the style of the insight cards: NPS score, the question asked (faint), the answer with
   its key phrase highlighted, topic and details. Pinned filters at the top. "View full response" shows every answer.
   Quotes are the prototype's existing ones; NPS, ratings, dates, visit type and respondent numbers are sample data
   (see "About the data"). ═══ */
(function(){
  if(typeof V30_ON==='undefined' || !V30_ON) return;

  Object.assign(V30_IC, {
    resp:'<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    pin:'<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>'
  });

  /* menu item, just below Ask Copilot */
  function addNav(){
    const cp = document.querySelector('#v30-nav .v30-l1 [data-l1="copilot"]');
    if(!cp || document.querySelector('#v30-nav [data-l1="responses"]')) return;
    cp.insertAdjacentHTML('afterend', `<button class="v30-i" data-l1="responses" onclick="v30L1('responses')">${v30Svg('resp')}<span>Responses</span></button>`);
  }
  addNav();

  const QTEXT = {store:'What could we improve about your visit?', online:'What could we improve about your online order?', returns:'What could we improve about your return?'};
  const SNAME = {store:'Store experience survey', online:'Online experience survey', returns:'Returns & exchanges survey'};
  const HL = /(card machine kept failing|declined twice|wasn[’']t working|card|wallet|payment|till|queue|counters? open|checkout|dirty|messy|clean\w*|fitting[- ]rooms?|nobody offered|staff|helpful|late|missed deliver\w*|refund\w*|took too long|price\w*|offer|discount|receipt|QR code|blank|another size)/i;
  const DATES = ['23 Sep','22 Sep','21 Sep','20 Sep','18 Sep','15 Sep','14 Sep','12 Sep','09 Sep','06 Sep','03 Sep','30 Aug','27 Aug','24 Aug','20 Aug','16 Aug'];

  /* each response: the existing quote plus sample details, fixed per response so they never change between views */
  function data(){
    if(data.c) return data.c;
    const base = v30CpResponses();
    data.c = base.map((r,i)=>{
      const k = (i*7 + r.x.length) % 10;
      const nps = r.s==='neg' ? [2,3,4,5,6,1,4,3,5,6][k] : r.s==='pos' ? [9,10,10,9,10,9,10,9,9,10][k] : [7,8,7,8,7,8,8,7,7,8][k];
      const grp = nps<=6 ? 'det' : nps<=8 ? 'pas' : 'pro';
      const sat = Math.max(2, Math.min(10, nps + (k%3) - 1));
      return Object.assign({}, r, {i, nps, grp, sat, date:DATES[(i*3)%DATES.length], visit:(i%3===0?'Weekend':'Weekday'),
        id:'R-' + (48210 + i*37), store:r.v==='store' ? 'RT ATYAF MALL' : 'Online order',
        rate:{clean:Math.max(2,Math.min(10, sat + (r.t.match(/clean|fitting/i) ? -2 : 0))), staff:Math.max(3,Math.min(10, sat + 1)), check:Math.max(2,Math.min(10, sat + (r.t.match(/checkout|payment/i) ? -2 : 0)))}});
    });
    return data.c;
  }
  const GRP = {det:['Detractor','0–6'], pas:['Passive','7–8'], pro:['Promoter','9–10']};

  window.V30R = {f:{survey:'all', grp:'all', topic:'all', date:'all', q:''}, topics:null, from:'', open:null};

  window.v30Responses = function(opts){
    opts = opts || {};
    if(typeof closeInvestigatePanel==='function') closeInvestigatePanel(true);
    if(typeof v30CpLeave==='function') v30CpLeave();
    v26Ph(null);
    document.body.classList.add('v30-rp');
    V30R.topics = opts.topics && opts.topics.length ? opts.topics : null; V30R.from = opts.from || ''; V30R.open = null;
    let r = document.getElementById('v30-rp');
    if(!r){ document.getElementById('main-col').insertAdjacentHTML('beforeend','<div id="v30-rp"></div>'); r = document.getElementById('v30-rp'); }
    v30RpRender();
  };
  window.v30RespLeave = function(){ document.body.classList.remove('v30-rp'); const r = document.getElementById('v30-rp'); if(r) r.innerHTML = ''; };

  function list(){
    const F = V30R.f;
    return data().filter(x=>(!V30R.topics || V30R.topics.indexOf(x.t)>-1) && (F.survey==='all' || x.v===F.survey) && (F.grp==='all' || x.grp===F.grp)
      && (F.topic==='all' || x.t===F.topic) && (F.date==='all' || DATES.indexOf(x.date) < (F.date==='7' ? 5 : 11)) && (!F.q || x.x.toLowerCase().includes(F.q.toLowerCase()))).sort((a,b)=>DATES.indexOf(a.date)-DATES.indexOf(b.date) || a.i-b.i);
  }
  const pl = (n,w)=>n + ' ' + w + (n===1?'':'s');
  const hl = t=>v30E(t).replace(HL, '<mark>$1</mark>');

  function card(x){
    return `<div class="v30-rc ${x.grp}${V30R.open===x.i?' sel':''}" onclick="v30RpOpen(${x.i})">
      <div class="v30-rc-top"><span class="v30-nps ${x.grp}">NPS ${x.nps}</span><span class="v30-rc-g">${GRP[x.grp][0]}</span>
        <span class="v26-pill">${v30Svg('list',12)}${v30E(SNAME[x.v])}</span><span class="v30-rc-d">${x.date}</span></div>
      <p class="v30-rc-q">${v30E(QTEXT[x.v])}</p>
      <p class="v30-rc-a">“${hl(x.x)}”</p>
      <div class="v30-rc-foot"><span class="v30-rc-t ${x.s}"><i></i>${v30E(x.t)}</span><span class="v30-rc-m">${v30E(x.store)} · ${x.visit} · ${x.id}</span>
        <button class="v30-rc-v" onclick="event.stopPropagation();v30RpOpen(${x.i})">View full response</button></div>
    </div>`;
  }
  function full(x){
    const row = (q,a)=>`<div class="v30-rfr-r"><p class="v30-rfr-q">${v30E(q)}</p><p class="v30-rfr-a">${a}</p></div>`;
    return `<aside class="v30-rfr" aria-label="Full response">
      <div class="v30-rfr-h"><div><h3>Response ${x.id}</h3><p>${v30E(SNAME[x.v])} · ${x.date}</p></div><button class="iconbtn" title="Close" onclick="V30R.open=null;v30RpRender()">✕</button></div>
      <div class="v30-rfr-b">
        ${row('How likely are you to recommend us to a friend? (0–10)', `<span class="v30-nps ${x.grp}">${x.nps}</span> ${GRP[x.grp][0]}`)}
        ${row('Overall, how satisfied were you with your visit? (1–10)', x.sat)}
        ${x.v==='store' ? row('How clean were the store and fitting rooms? (1–10)', x.rate.clean) + row('How helpful were our staff? (1–10)', x.rate.staff) + row('How satisfied were you with the checkout wait? (1–10)', x.rate.check) : row('How satisfied were you with the delivery? (1–10)', x.rate.check)}
        ${row(QTEXT[x.v], `<span>“${hl(x.x)}”</span><span class="v30-rc-t ${x.s}"><i></i>${v30E(x.t)}</span>`)}
        <p class="v30-rfr-s">Details</p>
        <div class="v30-rfr-kv"><span>Store</span><b>${v30E(x.store)}</b><span>Visit type</span><b>${x.visit}</b><span>Date</span><b>${x.date} 2026</b><span>Respondent</span><b>${x.id}</b></div>
        <button class="v30-btn" onclick="v30RpAsk(${x.i})">${v30Svg('copilot',14)}Ask Copilot about responses like this</button>
      </div></aside>`;
  }
  window.v30RpOpen = function(i){ V30R.open = i; v30RpRender(); };
  window.v30RpAsk = function(i){
    const x = data()[i]; v30RespLeave(); v30Copilot(); v30Mark('copilot');
    v30CpAsk(`What are people saying about ${x.t.toLowerCase()}?`);
  };

  const sel = (key, opts)=>`<select onchange="V30R.f.${key}=this.value;V30R.open=null;v30RpRender()">${opts.map(([v,l])=>`<option value="${v}" ${V30R.f[key]===v?'selected':''}>${v30E(l)}</option>`).join('')}</select>`;

  window.v30RpRender = function(){
    const r = document.getElementById('v30-rp'); if(!r) return;
    const L = list(), all = data(), topics = [...new Set(all.map(x=>x.t))].sort();
    const cnt = g=>L.filter(x=>x.grp===g).length;
    const open = V30R.open!==null ? all[V30R.open] : null;
    r.innerHTML = `<div class="v30-rpage">
      <section class="v30-rp-main">
        <div class="v30-rp-head"><div><h1>Responses</h1><p>Every answer to your surveys, newest first.</p></div>
          <input class="v30-cp-search" placeholder="Search responses" value="${v30E(V30R.f.q)}" oninput="V30R.f.q=this.value;v30RpRender();const i=document.querySelector('.v30-rp-head .v30-cp-search');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></div>
        <div class="v30-rp-fl">${v30Svg('pin',14)}
          ${sel('survey', [['all','All surveys'],['store',SNAME.store],['online',SNAME.online],['returns',SNAME.returns]])}
          ${sel('date', [['all','01 Jun – 23 Sep'],['30','Last 30 days'],['7','Last 7 days']])}
          ${sel('grp', [['all','All NPS groups'],['det','Detractors (0–6)'],['pas','Passives (7–8)'],['pro','Promoters (9–10)']])}
          ${sel('topic', [['all','All topics']].concat(topics.map(t=>[t,t])))}
          <button class="v30-rp-add" onclick="toast('More filters: store, visit type, any question or custom field')">${v30Svg('plus',13)}Add filter</button></div>
        ${V30R.topics ? `<p class="v30-cp-focus">Showing the responses behind “${v30E(V30R.from)}” · <button onclick="V30R.topics=null;V30R.from='';v30RpRender()">Show all</button></p>` : ''}
        <p class="v30-rp-n"><b>${L.length}</b> ${L.length===1?'response':'responses'} · <span class="det">${pl(cnt('det'),'detractor')}</span> · <span class="pas">${pl(cnt('pas'),'passive')}</span> · <span class="pro">${pl(cnt('pro'),'promoter')}</span></p>
        <div class="v30-rp-list">${L.map(card).join('') || '<p class="v30-cp-none">No responses match these filters.</p>'}</div>
      </section>
      ${open ? full(open) : ''}</div>`;
  };

  /* menu wiring: Responses opens this page; anything else closes it */
  const _l1 = v30L1;
  v30L1 = function(k){
    if(k==='responses'){ if(document.body.classList.contains('v30-setup') && typeof v30SetupLeave==='function') v30SetupLeave(); v30Responses(); v30Mark('responses'); return; }
    v30RespLeave(); return _l1.apply(this, arguments);
  };
  const _l2 = v30L2; v30L2 = function(){ v30RespLeave(); return _l2.apply(this, arguments); };
  const _go = v30Go; v30Go = function(){ v30RespLeave(); const r = _go.apply(this, arguments); addNav(); return r; };
  const _nl = v30NavLevel; v30NavLevel = function(n){ const r = _nl.apply(this, arguments); if(n===2) v30RespLeave(); return r; };
  const _cpo = v30Copilot; v30Copilot = function(){ v30RespLeave(); return _cpo.apply(this, arguments); };
})();
