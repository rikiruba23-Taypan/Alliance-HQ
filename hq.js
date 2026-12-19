// Общий клиент. Коды игроков передаются в теле запроса. В ссылке только код штаба.
const HQ=(()=>{
  const by=id=>document.getElementById(id);
  const fields={ice:'#8dd9ff',amber:'#ffc57f',mint:'#87e9d2',violet:'#d4b8ff'};
  const marks={shield:'⛨',star:'★',ice:'❄',crown:'♛',flag:'⚑'};
  const valid=s=>/^[a-z][a-z0-9-]{2,23}$/.test(s);
  const url=new URL(location.href);
  let slug=(url.searchParams.get('hq')||'').trim().toLowerCase();
  if(!valid(slug))slug='';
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
        if(slug)db.removeItem(key(k))
      }
    }
  }
  const session=storage(window.sessionStorage),local=storage(window.localStorage);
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
    if(!p.ai&&by('hqAdvice'))by('hqAdvice').hidden=false;
  }
  async function request(_,options){
    const body=JSON.parse(options.body),entry=['sync','login'].includes(body.action);
    const target=body.action==='login'?by('hqSlug').value.trim().toLowerCase():slug;
    const reply=obj=>({ok:true,json:async()=>obj});
    if(!valid(target))return reply({ok:false,error:'Введите код штаба, который выдал владелец.'});
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(window.HQ_ENDPOINT||''))return reply({ok:false,error:'Сначала подключите новый реестр через файл настройки. Демо доступно без подключения.'});
    if(!entry&&!user)return reply({ok:false,error:'Дождитесь завершения входа.'});
    if(entry&&by('loginSubmitBtn')){
      if(pending)return reply({ok:false,error:'Дождитесь ответа на предыдущий запрос.'});
      pending=true;by('loginSubmitBtn').disabled=true;by('loginSubmitBtn').textContent='Открываем штаб…';by('hqSlug').disabled=true;by('passcodeInput').disabled=true;
    }
    try{
      const response=await fetch(window.HQ_ENDPOINT,{...options,method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({...body,hq:target})});
      const data=await response.json();
      if(entry&&data.ok){
        if(!data.user||data.hq?.slug!==target)throw new Error('Сервер не подтвердил код штаба.');
        slug=target;user=data.user;latest=null;
        if(body.action==='login'){
          local.removeItem('harmony_passcode');
          history.replaceState(null,'',link('index.html'));
        }
        session.setItem('harmony_passcode',body.passcode);
        links();setProfile(data.hq);
      }else if(entry&&!data.ok){
        if(body.action==='sync')showError(data.error||'Войдите заново.');
        if(body.action==='sync'&&by('authScreen')===null)location.replace(link(location.pathname.includes('/events/')?'../index.html':'index.html'));
      }
      if(!data.ok&&data.code==='HQ_ACCESS'&&user){
        user=null;latest=null;alert(data.error);
        location.replace(location.pathname.includes('/events/')?'../index.html':'index.html');
      }
      return reply(data)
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
