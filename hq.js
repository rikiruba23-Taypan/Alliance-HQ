// Alliance HQ 2.1.1 • Общий клиент. Коды игроков передаются в теле запроса. В ссылке только код штаба.
const HQ=(()=>{
  const by=id=>document.getElementById(id);
  const fields={ice:'#8dd9ff',amber:'#ffc57f',mint:'#87e9d2',violet:'#d4b8ff'};
  const marks={shield:'⛨',star:'★',ice:'❄',crown:'♛',flag:'⚑'};
  const valid=s=>/^[a-z][a-z0-9-]{2,23}$/.test(s);
  const url=new URL(location.href);
  let slug=(url.searchParams.get('hq')||'').trim().toLowerCase();
  if(!valid(slug))slug='';
  let refreshNav;
  let profile=null,user=null,latest=null,pending=false;
  const title=document.title;
  const namespace=()=> 'ahq2/'+slug+'/';
  function storage(db){
    function key(k){
      if(k==='harmony_passcode')return namespace()+'access';
      const who=user?(user.playerId||user.nick):'guest';
      return namespace()+encodeURIComponent(who)+'/'+k;
    }
    return {
      getItem(k){
        if(!slug)return null;
        if(k==='harmony_session_cache')return latest;
        return db.getItem(key(k));
      },
      setItem(k,v){
        if(!slug)return;
        if(k==='harmony_session_cache'){latest=v;return}
        db.setItem(key(k),String(v))
      },
      removeItem(k){
        if(k==='harmony_session_cache'){latest=null;return}
        if(k==='harmony_passcode'&&slug)forgetLayout();
        if(slug)db.removeItem(key(k))
      }
    }
  }
  const session=storage(window.sessionStorage),local=storage(window.localStorage);
  // Оформление меню в текущей вкладке. Для доступа всегда нужен ответ сервера.
  const layoutKey=()=>namespace()+'menuLayout';
  function forgetLayout(){
    try{window.sessionStorage.removeItem(layoutKey())}catch(_){}
  }
  function rememberLayout(p){
    try{
      window.sessionStorage.setItem(layoutKey(),JSON.stringify({
        name:p.name,badge:p.badge,tone:p.tone,wide:!!user?.isOfficer
      }));
    }catch(_){}
  }
  const screen=location.pathname.split('/').pop().split('.')[0]||'index';
  const standard=['index','roster','raids','guides','calculators'].includes(screen);
  const html=document.documentElement;
  let starting=false;
  try{
    starting=!!(slug&&(session.getItem('harmony_passcode')||local.getItem('harmony_passcode')));
  }catch(_){}
  if(starting&&standard){
    const css=document.createElement('style');
    css.textContent=`
    html[data-hq-start] #authScreen,html[data-hq-start] #floatingSaveToast,
    html[data-hq-start] header:not(.hqHeader),html[data-hq-start] .hqHeader #userRoleBadge,
    html[data-hq-start] #portalApp>main,html[data-hq-start="roster"] body>main,
    html[data-hq-start="raids"] body>main{display:none!important}
    html[data-hq-start] #portalApp.hidden{display:flex!important}
    html[data-hq-start] .hqSync{visibility:hidden}
    #hqWait{font:500 14px/1.5 system-ui;color:#bcd3ec;margin:0 auto;width:min(92%,1060px);padding:32px 0}
    #hqWait div{display:flex;align-items:center;gap:12px}
    #hqWait div::before{content:'';border:2px solid #293d57;border-top-color:var(--hq,#8dd9ff);border-radius:50%;width:18px;height:18px;animation:hqTurn .8s linear infinite}
    #hqWait i{display:block;height:14px;background:#142134;margin:18px 0;border-radius:6px;max-width:100%}
    #hqWait i:first-of-type{height:56px;margin-top:24px;background:linear-gradient(110deg,#101d30,#192b40)}
    #hqWait i:last-child{width:63%}
    @keyframes hqTurn{to{transform:rotate(360deg)}}
    @media(prefers-reduced-motion:reduce){#hqWait div::before{animation:none}}
    `;
    document.head.append(css);html.dataset.hqStart=screen;
  }
  function showLayout(){
    if(!starting)return;
    let hint;
    try{hint=JSON.parse(window.sessionStorage.getItem(layoutKey()))}catch(_){}
    if(hint&&typeof hint.name==='string'){
      html.style.setProperty('--hq',fields[hint.tone]||fields.ice);
      refreshNav?.(hint,null,slug,hint.wide===true);
    }
    const header=document.querySelector('header.hqHeader');
    if(!header)return;
    if(by('headerUserNick'))by('headerUserNick').textContent='Обновление…';
    if(by('syncIcon'))by('syncIcon').closest('button').disabled=true;
    const label={index:'Загружаем карточку',roster:'Загружаем состав',raids:'Загружаем рейды'}[screen];
    if(!label)return;
    const wait=document.createElement('section');
    wait.id='hqWait';wait.setAttribute('role','status');
    const text=document.createElement('div');text.textContent=label+'…';
    wait.append(text);
    for(let i=0;i<3;i++)wait.append(document.createElement('i'));
    header.after(wait);
  }
  function finishStart(){
    if(!starting)return;
    starting=false;
    // Дать странице применить ответ и обновить статус до следующей отрисовки.
    setTimeout(()=>{
      by('hqWait')?.remove();
      if(by('syncIcon'))by('syncIcon').closest('button').disabled=false;
      if(by('floatingSaveToast')&&typeof hideFloatingSaveToast==='function')hideFloatingSaveToast();
      delete html.dataset.hqStart;
    },0);
  }
  function link(path){
    if(!slug)return path;
    const dest=new URL(path,location.href);dest.searchParams.set('hq',slug);
    return dest.href;
  }
  function links(){
    document.querySelectorAll('a[href]').forEach(a=>{
      let raw=a.dataset.hqPath||a.getAttribute('href');
      if(!raw||!/^(\.\.\/)?(events\/)?[a-z]+\.html(?:\?.*)?$/.test(raw))return;
      if(!a.dataset.hqPath)a.dataset.hqPath=raw.split('?')[0];
      a.href=link(a.dataset.hqPath);
    })
  }
  function showError(text){
    if(by('loginErrorBox')){
      by('loginErrorBox').classList.remove('hidden');
      by('loginErrorText').textContent=text;
    }
  }
  function setProfile(p){
    profile=p;
    const mark=marks[p.badge]||'⛨',accent=fields[p.tone]||fields.ice;
    document.documentElement.style.setProperty('--hq',accent);
    document.title=p.name+' · '+title;
    document.querySelectorAll('[data-hq-label]').forEach(el=>{el.textContent=mark+' '+p.name});
    if(by('hqBanner')){
      by('hqBanner').hidden=false;
      by('hqCurrent').textContent=mark+' '+p.name+(p.realm?' · Штат '+p.realm:'')+' · '+slug;
      by('hqPlan').textContent=({forever:'Бессрочный доступ',term:'Подписка',trial:'Пробный доступ'})[p.plan]+(p.until?' до '+p.until:'');
      by('hqEdit').hidden=!user?.isOwner;
      by('hqInvite').value=link('index.html');
    }
    refreshNav?.(p,user,slug);
    rememberLayout(p);
    if(!p.ai&&by('hqAdvice'))by('hqAdvice').hidden=false;
  }
  async function request(_,options){
    const body=JSON.parse(options.body);
    const firstSync=starting&&standard&&body.action==='sync';
    const controller=firstSync?new AbortController():null;
    const timeout=controller?setTimeout(()=>controller.abort(),45000):null;
    try{
      const data=await send(body,controller?{...options,signal:controller.signal}:options);
      if(firstSync&&!data.ok){
        forgetLayout();
        showError(data.error||'Войдите заново.');
      }
      return {ok:true,json:async()=>data};
    }catch(error){
      if(!firstSync)throw error;
      const message='Не удалось обновить данные. Проверьте соединение и обновите страницу.';
      showError(message);
      return {ok:true,json:async()=>({ok:false,error:message})};
    }finally{
      if(firstSync){
        clearTimeout(timeout);
        finishStart();
      }
    }
  }
  async function send(body,options){
    const entry=['sync','login'].includes(body.action);
    const target=body.action==='login'?by('hqSlug').value.trim().toLowerCase():slug;
    if(!valid(target))return ({ok:false,error:'Введите код штаба, который выдал владелец.'});
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(window.HQ_ENDPOINT||''))return ({ok:false,error:'Сначала подключите новый реестр через файл настройки. Демо доступно без подключения.'});
    if(!entry&&!user)return ({ok:false,error:'Дождитесь завершения входа.'});
    if(entry&&by('loginSubmitBtn')){
      if(pending)return ({ok:false,error:'Дождитесь ответа на предыдущий запрос.'});
      pending=true;by('loginSubmitBtn').disabled=true;by('loginSubmitBtn').textContent='Открываем штаб…';by('hqSlug').disabled=true;by('passcodeInput').disabled=true;
    }
    try{
      const response=await fetch(window.HQ_ENDPOINT,{...options,method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({...body,hq:target})});
      const data=await response.json();
      if(entry&&data.ok){
        if(!data.user||data.hq?.slug!==target)throw new Error('Сервер не подтвердил код штаба.');
        if(body.action==='sync'&&body.passcode!==(session.getItem('harmony_passcode')||local.getItem('harmony_passcode'))){
          return {ok:false,error:'Вход изменился. Обновите страницу.'};
        }
        slug=target;user=data.user;latest=null;
        if(body.action==='login'){
          local.removeItem('harmony_passcode');
          history.replaceState(null,'',link('index.html'));
        }
        session.setItem('harmony_passcode',body.passcode);
        links();setProfile(data.hq);
      }else if(entry&&!data.ok){
        if(body.action==='sync'){forgetLayout();showError(data.error||'Войдите заново.')}
        if(body.action==='sync'&&by('authScreen')===null)location.replace(link(location.pathname.includes('/events/')?'../index.html':'index.html'));
      }
      if(!data.ok&&data.code==='HQ_ACCESS'&&user){
        forgetLayout();user=null;latest=null;alert(data.error);
        location.replace(location.pathname.includes('/events/')?'../index.html':'index.html');
      }
      return data;
    }finally{
      if(entry&&by('loginSubmitBtn')){
        pending=false;by('loginSubmitBtn').disabled=false;by('loginSubmitBtn').textContent='Войти в штаб';by('hqSlug').disabled=false;by('passcodeInput').disabled=false
      }
    }
  }
  function paint(){
    const form=by('hqSettings').elements;
    const ex=by('hqExample');ex.textContent=marks[form.badge.value]+' '+(form.name.value||'Ваш альянс')+(form.realm.value?' · '+form.realm.value:'');
    ex.style.color=fields[form.tone.value];
  }
  document.addEventListener('DOMContentLoaded',()=>{
    if(typeof HTMLDialogElement!=='undefined'&&HTMLDialogElement.prototype.showModal){
      refreshNav=mountHQNavigation();
      if(profile)refreshNav?.(profile,user,slug);
    }
    if(!profile)showLayout();
    const form=by('loginForm');
    if(form){
      const input=by('passcodeInput');
      input.spellcheck=false;input.setAttribute('autocapitalize','characters');
      input.setAttribute('autocorrect','off');
      input.placeholder='Можно без дефисов';
      form.addEventListener('submit',()=>{
        const flat=input.value.replace(/[\s–—−-]/g,'').toUpperCase();
        if(/^(?:[A-F0-9]{20}|[A-HJ-NP-Z2-9]{15})$/.test(flat))input.value=flat.match(/.{5}/g).join('-');
      },true);
    }
    links();
    if(!by('hqSlug'))return;
    by('hqSlug').value=slug;
    by('hqEdit').onclick=()=>{
      if(!user?.isOwner)return;
      const f=by('hqSettings').elements;
      for(const field of ['name','realm','tone','badge'])f[field].value=profile[field];
      by('hqHint').textContent='';paint();by('hqPanel').showModal()
    };
    by('hqSettings').oninput=paint;
    by('hqSettings').onsubmit=async e=>{
      e.preventDefault();
      const p=Object.fromEntries(new FormData(e.target));by('hqSave').disabled=true;
      try{
        const data=await (await request(null,{headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'hq_settings',passcode:session.getItem('harmony_passcode'),settings:p})})).json();
        if(!data.ok)throw new Error(data.error);
        setProfile(data.hq);by('hqPanel').close()
      }catch(err){by('hqHint').textContent=err.message}finally{by('hqSave').disabled=false}
    }
  });
  return {get name(){return profile?.name||'Alliance HQ'},request,link,local,session};
})();

// Alliance HQ 2.1 • общее меню
function mountHQNavigation(){
  const header=document.querySelector('header');
  if(!header)return;
  const by=id=>document.getElementById(id);
  const el=(tag,cls,txt)=>{
    const x=document.createElement(tag);x.className=cls||'';if(txt)x.textContent=txt;return x;
  };
  const sections=[
    ['index','Моя карточка','M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM6 16c0-3 6-3 6 0M11 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM15 10h3m-3 4h3'],
    ['roster','Состав','M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M17 5a4 4 0 0 1 0 7m1 3q4 1 4 5'],
    ['raids','Рейды','M3 3l5 1 11 12-3 3L4 8ZM14 20l6-6m-2 4 4 4M14.5 8.5 17 5l4-1-1 4-3 3M9 14l-6 7m1-7 6 6'],
    ['map','Карта','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15'],
    ['calculators','Калькуляторы','M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2Zm2 5h8m-8 4h.1m3.9 0h.1m3.9 0h.1M8 15h.1m3.9 0h.1m3.9 0v3M8 18h.1m3.9 0h.1'],
    ['guides','Гайды и герои','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14'],
    ['ai','ИИ-советник','M10 3c1 7 2 9 8 10-6 1-7 2-8 9-1-7-2-8-8-9 6-1 7-3 8-10Zm9-1v6m-3-3h6']
  ];
  function symbol(path){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);
    svg.append(line);svg.classList.add('hqIcon');return svg;
  }
  const embedded=header.querySelector('nav');
  const current=location.pathname.split('/').pop().split('.')[0]||'index';
  if(!embedded&&!['ai','map'].includes(current))return;
  const sheet=document.createElement('style');
  sheet.textContent=`/* Alliance HQ 2.1 */
.hqHeader,#hqMenu,button.hqOpen{font-family:system-ui,sans-serif;--accent:var(--hq,#8dd9ff);color:#eaf3ff}
.hqIcon{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
header.hqHeader,#portalApp>header.hqHeader{padding:0 20px;background:#0a1322f7;border:0;border-bottom:1px solid #25354b;box-shadow:0 6px 22px #03081633}
.hqFrame{max-width:1184px;margin:auto;display:flex;align-items:center;flex-wrap:wrap;column-gap:20px}
.hqBrand,.hqName,.hqActions,.hqTabs,.hqMenuTop{display:flex;align-items:center}
.hqBrand{flex:1;min-width:0;gap:12px;padding:12px 0}
.hqCrest{color:var(--accent);filter:drop-shadow(0 3px 9px #57c8ff4d)}
.hqCrest svg{width:40px;height:42px;stroke-width:1.45;fill:#17334b}
.hqIdentity,.hqName{min-width:0}
.hqName{gap:10px}
.hqName>span:first-child,.hqHeader #headerUserNick,.hqHere{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hqName>span:first-child{font-size:17px;font-weight:720;color:#f1f6fc;letter-spacing:-.3px}
.hqName #userRoleBadge{flex:none;font:600 11px/1.6 system-ui;border:none;border-radius:5px}
.hqHeader #headerUserNick,.hqHere{color:#a7bacf;font-size:12px;font-weight:500;margin-top:1px}
.hqHere{display:none;color:var(--accent)}
.hqHeader #hqBanner{display:grid;gap:0;padding:0;text-align:right;background:none;border:0;font:500 12px/1.6 system-ui}
.hqHeader #hqCurrent{padding:0;color:#d4dfeb}
.hqHeader #hqPlan{font-size:11px;color:#99aec6;margin:0}
.hqActions{gap:8px}
.hqActions button,.hqActions #hqEdit,button.hqOpen,#hqMenu button{border:1px solid #30445e;border-radius:10px;background:#122137;display:inline-flex;align-items:center;justify-content:center;gap:8px;color:#d3e2f5;font-size:13px;font-weight:550;min-height:40px;padding:7px 13px;white-space:nowrap}
.hqActions button.hqExit{background:transparent;border-color:transparent;color:#a6bad1}
.hqActions button.hqOpen{display:none}
button.hqOpen.hqToolMenu{font-size:0;gap:0;min-height:36px;width:36px;padding:0;flex:none}
.hqHeader .hqTabs{flex-basis:100%;border-top:1px solid #233249;justify-content:space-between;gap:5px}
.hqTabs a.nav-pill{display:flex;align-items:center;gap:9px;color:#b5c6db;position:relative;padding:0 8px;min-height:49px;justify-content:center;font:550 14px/1.4 system-ui;white-space:nowrap;border:none;border-radius:0;background:none;box-shadow:none!important}
.hqTabs a.nav-pill.hidden{display:none!important}
.hqTabs .nav-pill .hqIcon{color:#8ba3c1}
.hqTabs a.nav-pill.active,.hqTabs a.active .hqIcon{color:var(--accent)}
.hqHeader a.active::after{content:'';position:absolute;inset:auto 0 -1px;height:3px;background:var(--accent);border-radius:4px 4px 0 0;box-shadow:0 -4px 16px #59bbef33}
.hqHeader button:hover,.hqHeader #hqEdit:hover,#hqMenu button:hover,.hqTabs a.nav-pill:hover,button.hqOpen:hover{color:white;background:#1a2e47}
.hqHeader .hqExit:hover,#hqMenu .hqExit:hover{color:#ffb5c3;background:#341e2b}
.hqHeader :focus-visible,#hqMenu :focus-visible,button.hqOpen:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
#hqMenu{color-scheme:dark;position:fixed;inset:0;margin:auto;padding:16px;border:1px solid #354761;width:min(410px,calc(100% - 24px));max-width:none;max-height:92vh;max-height:92dvh;overscroll-behavior:contain;background:#0c1829;border-radius:20px;box-shadow:0 22px 80px #0009}
#hqMenu:not([open]){display:none}
#hqMenu::backdrop{background:#010710c7;backdrop-filter:blur(4px)}
html:has(#hqMenu[open]){overflow:hidden}
.hqMenuTop{gap:12px;justify-content:space-between}
#hqMenuName{font:700 19px/1.3 system-ui;overflow-wrap:anywhere;letter-spacing:-.35px}
#hqMenu button.hqClose{padding:0;min-width:44px;height:44px}
.hqSummary{font-size:13px;color:#afc3db;line-height:1.6;overflow-wrap:anywhere;margin:3px 0 14px}
#hqMenu .hqTabs{display:grid;gap:2px;border-top:1px solid #263852;padding:9px 0 0}
#hqMenu a.nav-pill{padding:0 13px;gap:14px;min-height:48px;justify-content:start;border-radius:10px;font-size:15px}
#hqMenu a.nav-pill.active{background:#172d45;background:color-mix(in srgb,var(--accent) 12%,#0b1729)}
#hqMenu a::after{content:'';margin-left:auto;width:8px;height:8px;border-top:1.5px solid #8098b3;border-right:1.5px solid #8098b3;transform:rotate(45deg)}
#hqMenu a.active::after{border:0;background:var(--accent);border-radius:100%}
#hqMenu .hqExit{width:100%;min-height:44px;margin-top:12px}
@media(min-width:900px) and (max-width:1020px){
  .hqHeader .hqTabs a.nav-pill{font-size:13px;padding:0 4px;gap:6px}
}
@media(max-width:899px){
  header.hqHeader,#portalApp>header.hqHeader{padding:0 12px}
  .hqFrame{flex-wrap:nowrap;gap:8px}
  .hqHeader #hqBanner,.hqName #userRoleBadge,.hqHeader #headerUserNick,.hqActions #hqEdit span,.hqActions .hqSync span{display:none}
  .hqActions button.hqOpen{display:inline-flex;font-weight:650;min-height:44px;padding:0 12px}
  .hqActions #hqEdit,.hqActions button.hqSync{min-height:44px;width:44px;padding:0}
  .hqName>span:first-child{font-size:15px}
  .hqBrand{gap:8px;padding:10px 0}
  .hqCrest svg{width:30px;height:35px}
  .hqHere{display:block}
}
@media(max-width:374px){
  .hqCrest{display:none}
  .hqActions,.hqFrame{gap:5px}
  .hqActions button.hqOpen{padding:0 9px;gap:5px}
}
#passModalCodeBox{overflow-wrap:anywhere;font-size:clamp(14px,4vw,18px)}
`;
  document.head.append(sheet);
  const nav=embedded||el('nav');
  nav.className='hqTabs';nav.setAttribute('aria-label','Разделы штаба');
  const row=header.firstElementChild,focus=document.createElement('dialog');
  focus.id='hqMenu';focus.setAttribute('aria-labelledby','hqMenuName');
  const open=el('button','hqOpen','Меню'),close=el('button','hqClose');
  open.type=close.type='button';
  open.prepend(symbol('M3 5h18M3 12h18M3 19h18'));open.setAttribute('aria-haspopup','dialog');
  open.setAttribute('aria-controls',focus.id);open.setAttribute('aria-expanded','false');
  close.setAttribute('aria-label','Закрыть меню');close.append(symbol('M6 6l12 12M6 18 18 6'));
  const top=el('div','hqMenuTop'),heading=el('h2','','Меню штаба'),sub=el('div','hqSummary');
  heading.id='hqMenuName';top.append(heading,close);focus.append(top,sub);document.body.append(focus);
  let title='',exit,actions,label,meta,identity,crest;
  const keys=[];
  for(const [key,name,path] of sections){
    const a=Array.from(nav.querySelectorAll('a')).find(x=>x.dataset.hqPath===key+'.html'||x.getAttribute('href')===key+'.html')||el('a');
    if(!a.hasAttribute('href'))a.setAttribute('href',key+'.html');
    if(key===current){
      title=name;a.setAttribute('aria-current','page');
      a.addEventListener('click',event=>{
        if(event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)event.preventDefault()
      });
    }
    a.title=({roster:'Таблица альянса',map:'Карта альянса',raids:'Штаб рейдов'})[key]||name;
    a.dataset.section=key;
    const restricted=['roster','raids'].includes(key);
    if(restricted)keys.push(a);
    a.className='nav-pill'+(key===current?' active':'')+(restricted?' hidden':'');
    a.replaceChildren(symbol(path),el('span','',name));nav.append(a);
  }
  const mobile=matchMedia('(max-width: 899px)');
  if(embedded){
    header.classList.add('hqHeader');row.className='hqFrame';
    const brand=row.firstElementChild;brand.className='hqBrand';
    label=brand.querySelector('[data-hq-label]');
    label.removeAttribute('data-hq-label');
    const badge=by('userRoleBadge'),nick=by('headerUserNick');
    identity=el('div','hqIdentity');
    crest=el('div','hqCrest');
    crest.append(symbol('M12 2 3 5v6q0 7 9 11 9-4 9-11V5ZM6.5 14l4.8-7 6.2 8M9 11l2.5 1 2.1-1.6'));
    const name=el('div','hqName');name.append(label,badge);
    identity.append(name,nick,el('div','hqHere',title));brand.replaceChildren(crest,identity);
    actions=row.querySelector(':scope > div:last-child');actions.className='hqActions';
    exit=actions.querySelector('button[onclick*="logoutPortal"]');
    if(exit){exit.classList.add('hqExit');exit.replaceChildren(symbol('M10 4H4v16h6M9 12h12m-5-5 5 5-5 5'),el('span','','Выйти'))}
    const sync=by('syncIcon')?.closest('button');
    if(sync){sync.classList.add('hqSync');sync.setAttribute('aria-label','Обновить данные')}
    if(by('hqBanner')){
      meta=by('hqBanner');meta.className='hqMeta';row.insertBefore(meta,actions);
      const edit=by('hqEdit');edit.setAttribute('aria-label','Настроить штаб');edit.title='Настроить штаб';
      edit.replaceChildren(symbol('M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z'),el('span','','Настроить штаб'));
      actions.prepend(edit)
    }
    actions.append(open);row.append(nav);
  }else{
    open.classList.add('hqToolMenu');
    open.setAttribute('aria-label','Меню штаба');open.title='Меню штаба';
    open.replaceChildren(symbol('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'));
    const back=header.querySelector('a');
    back.setAttribute('aria-label',current==='map'?'Назад':'На портал');
    back.after(open);
  }
  function dock(){
    if(focus.open)focus.close();
    if(embedded&&!mobile.matches){
      row.append(nav);if(exit)actions.append(exit);
    }else{
      focus.append(nav);if(exit)focus.append(exit);
    }
  }
  dock();mobile.addEventListener('change',dock);
  open.onclick=()=>{
    if(!focus.showModal)return;
    focus.showModal();open.setAttribute('aria-expanded','true');focus.scrollTop=0;
  };
  focus.onclose=()=>open.setAttribute('aria-expanded','false');
  close.onclick=()=>focus.close();
  focus.addEventListener('click',e=>{
    if(e.target.closest('a, .hqExit')){focus.close();return}
    if(e.target!==focus)return;
    const b=focus.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)focus.close()
  },true);
  return (p,u,slug,wide=false)=>{
    keys.forEach(a=>a.classList.toggle('hidden',u?!u.isOfficer:!wide));
    const details=[p.realm?'Штат '+p.realm:'',slug].filter(Boolean).join(' · ');
    if(label){
      const motifs={
        shield:'M6.5 14l4.8-7 6.2 8M9 11l2.5 1 2.1-1.6',
        star:'M12 6l1.5 3.4 3.8.5-2.8 2.7.7 3.8-3.2-1.8-3.2 1.8.7-3.8-2.8-2.7 3.8-.5Z',
        ice:'M12 6v11m-4.8-8.3 9.6 5.6m-9.6 0 9.6-5.6M10.5 7l1.5 1.5L13.5 7m-3 9 1.5-1.5 1.5 1.5',
        crown:'M7 9l2.5 2L12 7l2.5 4L17 9l-1.3 6H8.3Z',
        flag:'M9 17V7q2-1 4 0t3.5 0v5q-1.5 1-3.5 0t-4 0'
      };
      crest.replaceChildren(symbol('M12 2 3 5v6q0 7 9 11 9-4 9-11V5Z '+(motifs[p.badge]||motifs.shield)));
      label.textContent=p.name;identity.title=p.name+' · '+details;
      if(meta)by('hqCurrent').textContent=details;
    }
    heading.textContent=p.name;
    if(!u){sub.textContent='Обновление…';return}
    sub.replaceChildren(el('div','',[u?.nick,u?.role,u?.alliance].filter(Boolean).join(' · ')),
      el('div','',[details,by('hqPlan')?.textContent].filter(Boolean).join(' · ')));
  }
}
