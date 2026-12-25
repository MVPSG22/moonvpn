const $=q=>document.querySelector(q), main=$('main'), modal=$('dialog')
const plans=[['Basic','2 устройства · 150 ГБ',249,669,2390],['Pro','5 устройств · 350 ГБ',349,939,3350],['Family','10 устройств · 700 ГБ',549,1479,5270]]
const terms=[30,90,365], systems=['iOS','Android','Windows','macOS'], devices=['iPhone','MacBook']
const paths=[
'M3 3h5v7h8V3h5v11l-9 7-9-7z',
'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
'M2 4h9M4 7h8v13H4zM14 2h8v12h-8zM12 16h3',
'M6 2h12v20H6zM11 5h2',
'M2 4h20M4 7h16v13H4z',
'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
'M4 14V9a8 8 0 0116 0v6a6 6 0 01-6 6h-2M4 10h4v7H4zM16 10h4v7h-4z']
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const btn=(a,t,c='secondary')=>`<button data-a="${a}" class="${c}">${t}</button>`
const price=n=>'★ '+n.toLocaleString('ru-RU'), total=()=>plans[plan][term+2]
let page=0,plan=1,term=0,tg
function size(){
 const frame=$('#frame'),app=$('#app'),h=Math.min(frame.clientHeight,tg?.viewportHeight||Infinity)
 const base=(innerHeight<=620?710:800)-(tg?64:0)
 const scale=Math.min(frame.clientWidth/370,h/base,1.24)
 app.style.height=Math.min(900,h/scale)+'px'
 app.style.setProperty('--scale',scale)
 app.style.top=h/2+'px'
}
function sync(){if(tg?.isVersionAtLeast('6.1'))(page||modal.open)?tg.BackButton.show():tg.BackButton.hide()}
function connect(){
 const api=window.Telegram?.WebApp
 if(tg||!api||(!api.initData&&api.platform==='unknown'))return
 tg=api;document.body.classList.add('tg')
 tg.ready();tg.expand();tg.onEvent('viewportChanged',size)
 if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(back)
 if(tg.isVersionAtLeast('6.9'))tg.setHeaderColor('#120e1c')
 size();sync()
}
function home(){
 return `<div class="hero"><img src="moon.webp" alt="Золотой месяц"><h1>Moon VPN</h1><p>Подписка активна</p></div>
 <section><div class="line"><h3>Мой тариф</h3>${btn('tab1','Все тарифы  ›','link')}</div>
 <div class="card"><div class="line"><h2>Pro <span class="gold">★ 349</span></h2><small>Осталось 24 дня</small></div>
 <div class="line"><small>Трафик за период</small><b>42 / 350 ГБ</b></div><div class="meter"></div>
 <div class="line"><small>Устройства</small><b>${devices.length} из 5</b></div></div></section>
 <div class="actions">${addBtn()}${btn('renew','Продлить подписку')}</div>`
}
const addBtn=()=>btn('add','＋ Добавить устройство','primary')
function rates(){
 return `<h1>Тарифы</h1><p>Выбери срок и количество устройств</p>
 <div class="segments">${terms.map((n,i)=>btn('term'+i,n+' дней',term===i?'selected':'')).join('')}</div>
 ${plans.map(([name,desc],i)=>btn('plan'+i,`<i></i><div><b>${name}</b>${i===1?'<em>Сейчас</em>':''}<small>${desc}</small></div><b class="gold">${price(plans[i][term+2])}</b>`,'item'+(plan===i?' selected':''))).join('')}
 <div class="total"><div class="line"><small>${plans[plan][0]} · ${terms[term]} дней</small><h3 class="gold">${price(total())}</h3></div>${btn('buy','Продолжить','primary')}<p>Оплата в Telegram Stars · Демо</p></div>`
}
const row=(a,t,sub,i)=>btn(a,`<span class="icon">${icon(i)}</span><div><b>${t}</b><small>${sub}</small></div>›`,'item')
function list(){
 return `<h1>Устройства</h1><p>Тариф Pro · ${devices.length} из 5</p>
 <div class="rows">${devices.map((n,i)=>row('device'+i,n,'Управление доступом',/iPhone|Android/.test(n)?3:4)).join('')||'<p>Пока нет устройств</p>'}</div>
 ${addBtn()}<h3>Помощь</h3>${row('help','Как подключиться?','Инструкции для четырёх платформ',5)}${row('support','Написать в поддержку','Чат в Telegram',6)}`
}
function draw(){
 main.className=['home','rates','devices'][page]
 main.innerHTML=[home,rates,list][page]()
 $('nav').innerHTML=['Главная','Тарифы','Устройства'].map((n,i)=>btn('tab'+i,icon(i)+n,page===i?'on':'')).join('')
 document.querySelectorAll('.segments button,.rates .item').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('selected')))
 sync()
}
function popup(t,p,content=''){
 modal.innerHTML='<h2 id="heading">'+t+'</h2><p>'+p+'</p>'+content+btn('close','Закрыть')
 if(!modal.open)modal.showModal()
 sync()
}
function back(){if(modal.open)modal.close();else{page=0;draw()}}
function action(a){
 const i=Number(a.slice(-1))
 if(a.startsWith('tab'))page=i
 else if(a.startsWith('term'))term=i
 else if(a.startsWith('plan'))plan=i
 else if(a==='close')return modal.close()
 else if(a==='about')return popup('Moon VPN','Демонстрационный режим. Активная подписка не означает, что VPN включён. Изменения устройств сохраняются до перезагрузки.')
 else if(a==='renew'||a==='buy')return popup('Подтверждение',(a==='renew'?'Pro · 30 дней · 349':plans[plan][0]+' · '+terms[term]+' дней · '+total())+' Stars. Это макет. Stars не спишутся.',btn('done','Проверить оплату','primary'))
 else if(a==='done')return popup('Готово','Проверка завершена. Подписка не изменилась, Stars не списаны.')
 else if(a==='support')return popup('Поддержка','Чат поддержки пока не подключён. В демо сообщения не отправляются.')
 else if(a==='add'&&devices.length>=5)return popup('Лимит устройств','Удали одно из устройств в разделе «Устройства».')
 else if(a==='add'||a==='help')return popup(a==='add'?'Новое устройство':'Как подключиться?','Для какой системы нужен доступ?',systems.map((n,j)=>btn(a+'Sys'+j,n)).join(''))
 else if(a.includes('Sys'))return popup(systems[i],['Открой VPN-клиент на iPhone и разреши добавление конфигурации при импорте.','Открой VPN-клиент на Android, импортируй профиль и подтверди запрос VPN.','Открой VPN-клиент в Windows и выбери импорт профиля из буфера обмена.','Открой клиент на Mac, импортируй профиль и разреши добавление VPN в настройках системы.'][i]+' В демо профиль не выдаётся.',a.startsWith('add')?btn('insert'+i,'Добавить в демо','primary'):'')
 else if(a.startsWith('device'))return popup(devices[i],'Удалить устройство из демо-списка?',btn('remove'+i,'Удалить','primary'))
 else if(a.startsWith('remove')){devices.splice(i,1);modal.close()}
 else if(a.startsWith('insert')&&devices.length<5){
 const base=['iPhone','Android','Windows','MacBook'][i];let name=base,n=2
 while(devices.includes(name))name=base+' '+n++
 devices.push(name);modal.close();draw();if(page===2)$('.rows').scrollTop=$('.rows').scrollHeight
 return popup('Готово',name+' добавлен в демо-список.')
 }
 draw()
}
document.onclick=e=>{const b=e.target.closest('button');if(b)action(b.dataset.a)}
modal.onclose=sync
window.addEventListener('resize',size)
new ResizeObserver(size).observe($('#frame'))
draw();size();connect()
