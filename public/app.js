(function(){
const data={"shareable":true,"guides":{"/lanx-travel-preview/guides/shanghai-with-kids/":{"id":"SH03","summary":"River walks, gardens and crafts."},"/lanx-travel-preview/guides/shanghai-family-workshops/":{"id":"SH05","summary":"Try a local craft together."},"/lanx-travel-preview/guides/shanghai-family-budget/":{"id":"SH04","summary":"Plan for the cost of each day."},"/lanx-travel-preview/guides/china-travel-basics/":{"id":"CN01","summary":"Six things to check before you go."}},"credits":"\u003csmall>Sunlit rice terraces in the Guilin hills · Aaron Greenwood / Unsplash\u003c/small>\u003csmall>People crossing a Shanghai street in front of a building with upturned eaves · Filiz Elaerts / Unsplash\u003c/small>\u003csmall>A pavilion beside a pond under leafy branches at Yu Garden in Shanghai · Allan N / Unsplash\u003c/small>\u003csmall>The Oriental Pearl Tower and Shanghai skyline beyond a bridge at dusk · Rich Xu / Unsplash\u003c/small>\u003csmall>Tiled roofs at the Summer Palace in Beijing · P C / Unsplash\u003c/small>\u003csmall>The riverside promenade curving along the Bund in Shanghai · Nick Guenov / Unsplash\u003c/small>\u003csmall>The Lujiazui skyline reflected in the Huangpu River · Freeman Zhou / Unsplash\u003c/small>\u003csmall>The river winding through limestone peaks at sunrise in Yangshuo · Willian Justen de Vasconcellos / Unsplash\u003c/small>\u003csmall>A corner tower of the Forbidden City above the moat in Beijing · Di Weng / Unsplash\u003c/small>\u003csmall>A giant panda resting its head between two branches · Supplied for preview\u003c/small>\u003csmall>A winding path through tea fields in Xinchang · Declan Sun / Unsplash\u003c/small>\u003csmall>Visitors approaching a red gate at the Summer Palace in Beijing · wang binghua / Unsplash\u003c/small>"};
function initEnquiry(form,enquiry){
  if(!form)return
  const submit=form.querySelector('[type=submit]'), receipt=form.querySelector('[data-receipt]')
  const inputs=form.elements
  const controller=enquiry?.(form,submit,receipt)
  const resetReceipt=()=>{
    if(controller)return controller.edit()
    receipt.hidden=true;receipt.textContent='';submit.disabled=false
  }
  const switchChannel=()=>{
    for (const name of ['email','whatsapp']){
      const field=inputs.namedItem(name)
      field.disabled=field.name!==inputs.channel.value
      field.closest('label').hidden=field.disabled
      field.setCustomValidity('')
    }
    resetReceipt()
  }
  form.onchange=e=>{if(e.target.name==='channel') switchChannel()}
  form.oninput=e=>{e.target.setCustomValidity('');resetReceipt()}
  form.onsubmit=e=>{
    e.preventDefault()
    if(submit.disabled)return
    const name=inputs.namedItem('name'),address=inputs.namedItem(inputs.channel.value)
    if(!name.value.trim()) name.setCustomValidity('Enter your name.')
    if(address.type==='tel'&&!/^\+[1-9]\d{6,14}$/.test(address.value.replace(/[\s()-]/g,''))) address.setCustomValidity('Start with + and include your country code.')
    if(!form.reportValidity())return
    if(controller){
      const channel=inputs.channel.value
      const value=channel==='whatsapp'?address.value.replace(/[\s()-]/g,''):address.value.trim()
      const details=inputs.namedItem('trip_details').value.trim()
      return controller.send({name:name.value.trim(),contact:{channel,value},...(details?{trip_details:details}:{})})
    }
    // Preview: simulate acknowledgement without transmitting or persisting any field.
    submit.disabled=true
    const id=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
    receipt.textContent='Preview complete. Sample receipt EQ-'+id+'. No message was sent.'
    receipt.hidden=false
  }
  switchChannel()
}
(function selectListing(){
 const templates=Array.from(document.querySelectorAll('template[data-listing]'))
 if(!templates.length)return
 const query=new URLSearchParams(location.search)
 const wanted=new URLSearchParams()
 for(const key of ['type','page']){
  const value=query.get(key)
  if(value&&!(key==='page'&&value==='1'))wanted.set(key,value)
 }
 const match=templates.find(t=>t.dataset.listing===wanted.toString())
 if(match)document.querySelector('main').replaceChildren(match.content.cloneNode(true))
 for(const t of templates)t.remove()
})();
function initHome(enquiry){
  const hero=document.querySelector('.lx-hero')
  if(!hero || hero.dataset.ready) return
  hero.dataset.ready='1'
  const handlers=new AbortController(), opts={signal:handlers.signal}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const frames=[...hero.querySelectorAll('img')]
  let active=frames[0], paused=reduce.matches, inside=true, timer
  function update(){
    clearTimeout(timer)
    const slides=frames.filter(img=>!img.hidden)
    if(!slides.includes(active)) active=slides[0]
    if(active&&!active.complete)active.loading="eager"
    frames.forEach(img=>{
      img.classList.toggle('lx-on',img===active)
      img.setAttribute('aria-hidden',String(img!==active))
    })
    const index=slides.indexOf(active)
    if(slides.length>1&&!paused&&inside&&!document.hidden&&hero.isConnected) timer=setTimeout(()=>{
      // Skip a stalled download for this turn only. Keep the current frame
      // if none of the alternatives are ready.
      for(let step=1;step<slides.length;step++){
        const next=slides[(index+step)%slides.length]
        if(next.complete && next.naturalWidth){active=next;break}
        if(!next.complete)next.loading='eager'
      }
      update()
    },6000)
  }
  frames.forEach(img=>{
    img.addEventListener('error',()=>{img.hidden=true;update()})
    if(img.complete&&!img.naturalWidth)img.hidden=true
  })
  hero.addEventListener('focusin',()=>{paused=true;update()},opts)
  hero.addEventListener('focusout',()=>{paused=reduce.matches;update()},opts)
  reduce.addEventListener('change',()=>{paused=reduce.matches||hero.contains(document.activeElement);update()},opts)
  document.addEventListener('visibilitychange',update,opts)
  const observer=new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;update()})
  observer.observe(hero)
  window.addEventListener('pagehide',()=>{clearTimeout(timer);observer.disconnect()},opts)
  window.addEventListener('pageshow',()=>{observer.observe(hero);update()},opts)
  window.stopHome=()=>{clearTimeout(timer);observer.disconnect();handlers.abort()}
  update()

  const tabs=[...document.querySelectorAll('.lx-themes [role=tab]')]
  if(tabs.length){
    const rail=tabs[0].parentElement
    const line=rail.querySelector('.lx-tab-line')
    function alignLine(animate=false){
      const selected=rail.querySelector('[aria-selected=true] .lx-tab-title')
      if(!selected||!rail.isConnected)return
      const label=selected.getBoundingClientRect()
      if(!label.width)return
      // Scroll coordinates keep the marker attached even when the row is swiped.
      const width=label.width*.88
      const x=label.left-rail.getBoundingClientRect().left+rail.scrollLeft+(label.width-width)/2
      line.classList.toggle('lx-glide',animate)
      line.style.width=width+'px'
      line.style.transform='translateX('+x+'px)'
      rail.classList.add('lx-aligned')
    }
    alignLine()
    if(typeof ResizeObserver==='function'){
      const geometry=new ResizeObserver(()=>alignLine())
      geometry.observe(rail)
      tabs.forEach(tab=>geometry.observe(tab.querySelector('.lx-tab-title')))
      handlers.signal.addEventListener('abort',()=>geometry.disconnect(),{once:true})
    }else{
      window.addEventListener('resize',()=>alignLine(),opts)
      document.fonts?.ready.then(()=>alignLine())
    }
    function choose(tab,focus=true) {
      for(const t of tabs){
        const selected=t===tab
        t.tabIndex=selected?0:-1
        t.setAttribute('aria-selected',String(selected))
        const panel=document.getElementById(t.getAttribute('aria-controls'))
        panel.setAttribute('aria-hidden',String(!selected))
        panel.toggleAttribute('inert',!selected)
      }
      alignLine(true)
      // Hover must not move keyboard focus or scroll the tabs under the pointer.
      if(!focus)return
      tab.focus({preventScroll:true})
      const r=rail.getBoundingClientRect(),t=tab.getBoundingClientRect()
      if(t.left<r.left)rail.scrollLeft+=t.left-r.left
      else if(t.right>r.right)rail.scrollLeft+=t.right-r.right
    }
    tabs.forEach((tab,i)=>{
      tab.addEventListener('pointerenter',e=>{
        if(e.pointerType==='mouse'&&!e.buttons)choose(tab,false)
      },opts)
      tab.onclick=()=>choose(tab)
      tab.onkeydown=e=>{
        const targets={Home:0,End:tabs.length-1,ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length}
        if (!(e.key in targets))return
        e.preventDefault()
        choose(tabs[targets[e.key]])
      }
    })
  }

  const form=document.querySelector('form.lx-form')
  if(form)initEnquiry(form,enquiry)
  function focusInquiry(){
    if(location.hash.endsWith('#inquiry'))
      document.querySelector('#inquiry-title')?.focus({preventScroll:true})
  }
  // Native fragment navigation can clear early focus after the script runs.
  // Restore it once after navigation without taking it back from a visitor.
  function initialFocus(){
    if(document.activeElement===document.body&&!document.querySelector('#primary details[open]'))focusInquiry()
  }
  window.addEventListener('pageshow',()=>requestAnimationFrame(initialFocus),opts)
  window.addEventListener('hashchange',focusInquiry,opts)
  initialFocus()
}
function initArticle(){
  window.lanxArticleListeners?.abort()
  const toc=document.querySelector('.article-toc')
  if(!toc) return
  const {signal}=window.lanxArticleListeners=new AbortController()
  const media=matchMedia('(max-width: 959px)')
  const links=[...toc.querySelectorAll('a')]
  const headings=links.map(a=>document.getElementById(a.hash.slice(1)))
  const adjust=()=>{toc.open=!media.matches}
  adjust()
  media.addEventListener('change',adjust,{signal})
  let current=-1
  function show(){
    const line=Math.max(120,innerHeight*.26)
    const index=Math.max(0,headings.findLastIndex(h=>h&&h.getBoundingClientRect().top<=line))
    if(index===current) return
    links[current]?.removeAttribute('aria-current')
    links[index]?.setAttribute('aria-current','location')
    current=index
  }
  show()
  window.addEventListener('scroll',show,{passive:true,signal})
  window.addEventListener('resize',show,{passive:true,signal})
}
// Shared reading, filtering and sharing controls. Loaded before the client entry point.
function overlay(title,contents){
 const d=$('dialog')
 $('#dialog-title').textContent=title
 $('#dialog-content').innerHTML=contents
 d.showModal()
 $('.dismiss').onclick=()=>d.close()
}
// A failed cover, logo or slow font must never cost the visitor the QR.
// Use a typographic edition, without fetching or substituting another photo.
async function poster(url){
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1440
 const c=canvas.getContext('2d')
 const path=address().pathname,guide=data.guides[path],title=$('h1').textContent
 async function bounded(job){
  let timer
  try{return await Promise.race([job(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})])}
  catch{return null}
  finally{clearTimeout(timer)}
 }
 const decode=image=>bounded(async()=>{
  if(image.dataset?.unavailable)return null
  await image.decode()
  if(image.dataset?.unavailable)return null
  return image.naturalWidth&&image.naturalHeight?image:null
 })
 const [pic,logo]=await Promise.all([decode($('.article-cover')),decode($('.brand img')),bounded(()=>document.fonts.ready)])
 if(address().pathname!==path)return
 c.fillStyle='white';c.fillRect(0,0,1080,1440)
 if(logo)c.drawImage(logo,64,40,256,64)
 else{
  c.fillStyle='#191919';c.font='600 45px "DM Sans",sans-serif'
  c.fillText('Lanx Travel',64,94)
 }
 if(pic){
  const scale=Math.max(1080/pic.naturalWidth,620/pic.naturalHeight)
  const w=1080/scale,h=620/scale
  c.drawImage(pic,(pic.naturalWidth-w)/2,(pic.naturalHeight-h)/2,w,h,0,144,1080,620)
 }else{
  c.fillStyle='#191919';c.fillRect(0,144,1080,620)
  c.fillStyle='#ffd12d';c.fillRect(64,218,86,10)
  c.fillStyle='white';c.font='500 34px "DM Sans",sans-serif'
  c.fillText('FAMILY TRAVEL GUIDES',64,298)
  c.font='600 152px "DM Sans",sans-serif'
  c.fillText(guide.id.startsWith('SH')?'Shanghai':'China',56,640,958)
 }
 function line(s,y,size,weight,max){
  c.fillStyle='#191919';c.font=weight+' '+size+'px "DM Sans",sans-serif'
  let row=''
  for(const word of s.split(' ')){
   if(row&&c.measureText(row+' '+word).width>max){c.fillText(row,64,y);row='';y+=size+14}
   row+=(row?' ':'')+word
  }
  c.fillText(row,64,y);return y
 }
 const bottom=line(title,858,60,600,952)
 line(guide.summary,bottom+68,36,400,952)
 line('Scan to read this guide',1220,36,600,590)
 line(data.shareable?'Lanx Travel':'Local preview only',1280,30,400,540)
 const qr=qrcode(0,'M');qr.addData(url);qr.make()
 const n=qr.getModuleCount(),unit=Math.floor(360/(n+8)),offset=Math.floor((360-unit*n)/2)
 c.fillStyle='black'
 for(let r=0;r<n;r++)for(let i=0;i<n;i++)if(qr.isDark(r,i))c.fillRect(656+offset+i*unit,1050+offset+r*unit,unit,unit)
 const link=document.createElement('a')
 link.download='Lanx-'+guide.id+'.png'
 link.href=canvas.toDataURL('image/png');link.click()
}
function share(){
 const path=address().pathname
 const url=(offline?location.href.split('#')[0]+'#':location.origin)+path+'?src=share'
 overlay('Share this guide','<button data-system>Share</button><button data-copy>Copy link</button><button data-poster>Save poster</button><small role="status">Local preview. Links and QR codes work only where this preview is available.</small><input aria-label="Copy this link" hidden readonly>')
 const status=$('dialog small'),field=$('dialog input')
 if(data.shareable)status.textContent='Share the link or save a poster with a QR code.'
 const manual=()=>{field.hidden=false;field.value=url;field.focus();field.select();status.textContent='Copy this preview link manually.'}
 $('[data-system]').onclick=async()=>{
  track('share_click',{method:'system'})
  status.textContent=''
  if(!navigator.share||offline)return manual()
  try{await navigator.share({title:document.title,url})}catch(e){if(e.name!=='AbortError')manual()}
 }
 $('[data-copy]').onclick=async()=>{
  track('share_click',{method:'copy'})
  try{await navigator.clipboard.writeText(url);status.textContent=data.shareable?'Link copied.':'Local link copied.'}catch{manual()}
 }
 const save=$('[data-poster]')
 save.onclick=async()=>{
  if(save.disabled)return
  save.disabled=true
  status.textContent='Preparing your poster…'
  track('share_click',{method:'poster'})
  try{await poster(url);status.textContent=data.shareable?'Your poster is ready.':'Preview poster ready. QR is local only.'}catch{status.textContent='Could not save. Try again or copy the link.'}
  finally{save.disabled=false}
 }
}
// Server-side filters must query the entire visible pool, not just this page.
function editionFilters(panel,toggle,compact){
 const select=panel.querySelector('select')
 const signal=filterScope.signal
 const restore=()=>{
  select.value=address().searchParams.get('type')||''
  if(select.selectedIndex<0)select.value=''
  toggle.setAttribute('aria-expanded','false')
 }
 const commit=()=>{
  const url=address()
  url.searchParams.delete('page')
  select.value?url.searchParams.set('type',select.value):url.searchParams.delete('type')
  if(url.href===location.href){restore();return}
  try{sessionStorage.setItem('lanx-filter',url.pathname+'?type='+select.value)}catch{}
  location.assign(url.href)
 }
 // Record a single successful apply on arrival. Never store arbitrary queries.
 try{
  const key=sessionStorage.getItem('lanx-filter')
  sessionStorage.removeItem('lanx-filter')
  if(key===current+'?type='+select.value)
   track('filter_apply',{collection_key:pageMeta(current).page_code,count:Number(panel.dataset.count),type:select.value})
 }catch{}
 toggle.onclick=()=>{
  if(toggle.getAttribute('aria-expanded')==='true')restore()
  else toggle.setAttribute('aria-expanded','true')
 }
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){
   restore()
   toggle.focus()
  }
 },{signal})
 select.onchange=()=>{if(!compact.matches)commit()}
 panel.querySelector('[data-apply]').onclick=commit
 compact.addEventListener('change',restore,{signal})
 window.addEventListener('pageshow',restore,{signal})
}
function filter(){
 const panel=$('#filters')
 if(!panel)return
 const controls=$$('#filters select,#filters input'),rows=$$('[data-results] > a')
 const toggle=$('.toggle'),params=address().searchParams
 const compact=matchMedia('(max-width: 959.98px)')
 if(panel.hasAttribute('data-edition'))return editionFilters(panel,toggle,compact)
 for(const c of controls)c.value=params.get(c.name)||''
 const apply=panel.querySelector('[data-apply]')
 function collapse(){toggle.setAttribute('aria-expanded','false');toggle.focus()}
 function restore(){for(const c of controls)c.value=address().searchParams.get(c.name)||''}
 toggle.onclick=()=>{
  if(toggle.getAttribute('aria-expanded')==='true'){restore();collapse()}
  else toggle.setAttribute('aria-expanded','true')
 }
 if(apply){
  apply.onclick=()=>{update('commit');collapse()}
  compact.addEventListener('change',()=>{restore();update(false)},{signal:filterScope.signal})
 }
 function update(user){
  const u=address()
  let count=0,active=0
  for(const c of controls){
   if(c.value)active++
   // Never place search text in the URL or event log.
   if(c.name!=='q')c.value?u.searchParams.set(c.name,c.value):u.searchParams.delete(c.name)
  }
  for(const row of rows){
   row.hidden=controls.some(c=>c.value&&(c.name==='q'?!row.dataset.place.includes(c.value.trim().toLowerCase()):row.dataset[c.name]!==c.value))
   if(!row.hidden)count++
  }
  $('#filters small').textContent=count+($('#filters input')?' destination':' guide')+(count===1?'':'s')
  $('[data-empty]').hidden=count!==0
  $('#filters [data-clear]').hidden=!active
  toggle.textContent='Filters'+(active?' ('+active+')':'')
  if(user){
   try{history.replaceState(null,'',offline?'#'+u.pathname+u.search:u.pathname+u.search)}catch{}
   if(user==='commit')track('filter_apply',{collection_key:pageMeta(current).page_code,count,type:$('[name=type]')?.value,status:$('[name=status]')?.value})
  }
 }
 controls.forEach(c=>{c.onchange=()=>{if(!apply||!compact.matches)update('commit');else $('#filters [data-clear]').hidden=!c.value};if(c.name==='q')c.oninput=()=>update('typing')})
 $$('[data-clear]').forEach(b=>b.onclick=()=>{controls.forEach(c=>c.value='');update('commit')})
 update(false)
}
function watchArticleImages(){
 for(const image of $$('.article-cover,.article-photo,.article-chat-cover')){
  const replace=()=>{
   image.dataset.unavailable='true'
   image.removeAttribute?.('srcset')
   image.alt='Photograph unavailable'
   image.src=offline?media['lanx-brand-mark.svg']:'/lanx-travel-preview/public/lanx-brand-mark.svg'
  }
  if(image.complete&&!image.naturalWidth)replace()
  else image.addEventListener('error',replace,{once:true})
 }
}

// PULSA R38 entrance logic, scoped to Lanx editorial units. Keep navigation,
// carousel tracks, article anchors, and form controls immediately usable.
let stopReveal
function initScrollReveal(){
 stopReveal?.()
 const page=document.querySelector('main')
 if(!page||!('IntersectionObserver' in window))return
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduced.matches)return
 const home=!!page.querySelector('.lx-hero')
 const units=[
  '.section-head','.lx-themes>h2','.lx-theme-panels','.lx-prep>h2','.lx-prep>div>a',
  '.guide-card','.city','.lx-story','.lx-invite','.contact','.further',
  '.lx-about section>h2','.lx-values>div','.lx-trio>li','.lx-cars>div',
  '.faq>h2','.faq>details','.article-overview','.article-chapter','.article-check','.article-related>h2'
 ].join(',')
 const outside=new WeakSet()
 const observer=new IntersectionObserver(entries=>{
  const siblings=new Map()
  for(const {target,isIntersecting,boundingClientRect:box} of entries){
   if(!isIntersecting){
    // Don't hide the visible sliver above the inset, including restored scroll positions.
    if(home&&!outside.has(target)&&box.top<window.innerHeight&&box.bottom>0){
     observer.unobserve(target)
     continue
    }
    outside.add(target)
    if(home)target.classList.add('reveal-pending')
    continue
   }
   observer.unobserve(target)
   target.classList.remove('reveal-pending')
   if(!outside.has(target)||reduced.matches||target.matches(':focus-within,:target')||target.querySelector(':target'))continue
   const parent=target.parentElement,order=siblings.get(parent)||0
   siblings.set(parent,order+1)
   target.dataset.revealOrder=String(Math.min(order,2))
   target.classList.add('scroll-reveal')
  }
 },{rootMargin:home?'0px 0px -48px 0px':'0px'})
 function reset(unit){
  unit.classList.remove('scroll-reveal','reveal-pending')
  delete unit.dataset.revealOrder
 }
 function finish(event){
  if(event.animationName==='lanx-content-enter')reset(event.target)
 }
 const handlers=new AbortController(),opts={signal:handlers.signal}
 page.addEventListener('animationend',finish,opts)
 page.addEventListener('animationcancel',finish,opts)
 for(const unit of page.querySelectorAll(units)){
  if(!unit.parentElement.closest(units))observer.observe(unit)
 }
 stopReveal=()=>{
  observer.disconnect()
  handlers.abort()
  page.querySelectorAll('.scroll-reveal,.reveal-pending').forEach(reset)
  stopReveal=null
 }
 reduced.addEventListener('change',stopReveal,opts)
}

// Delegate once: offline page changes replace the entire header.
function initNavigation(){
 const expanded=()=>$('.hamb')?.getAttribute('aria-expanded')==='true'
 function fold(except){
  for(const group of $$('#primary details[open]'))if(group!==except)group.open=false
 }
 function close(){
  fold()
  if(expanded())$('.hamb').setAttribute('aria-expanded','false')
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('.hamb')
  if(button){
   if(expanded())close()
   else button.setAttribute('aria-expanded','true')
  }else if(event.target.closest('#primary summary'))fold(event.target.closest('details'))
  else close()
 })
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||$('dialog')?.open)return
  const group=$('#primary details[open]')
  if(group){fold();group.querySelector('summary').focus()}
  else if(expanded()){close();$('.hamb').focus()}
 })
 document.addEventListener('focusin',event=>{
  if(!event.target.closest('#primary,.hamb'))close()
 })
 // Wait for Tab to finish. Folding on pointer focus could move a link
 // between pointerdown and click in the vertically stacked menu.
 document.addEventListener('keyup',event=>{
  if(event.key!=='Tab')return
  if(event.target.closest('#primary'))fold(event.target.closest('details'))
  else close()
 })
 if(typeof matchMedia!=='function')return
 const phone=matchMedia('(pointer:coarse) and (max-width:767.98px), (pointer:coarse) and (max-height:500px) and (max-width:959.98px)')
 // A deferred script can arrive after someone has used the native links.
 // Open the drawer before its CSS takes effect so focus never becomes hidden.
 const active=document.activeElement
 const focused=active?.closest('#primary')
 if(phone.matches&&(focused||$('#primary details[open]'))){
  $('.hamb')?.setAttribute('aria-expanded','true')
 }
 document.documentElement?.classList?.add('nav-ready')
 if(focused){
  if(phone.matches)active.scrollIntoView({block:'nearest'})
  // Native fragment handling can drop focus after deferred scripts finish.
  // Only repair that first load, and never undo a later interaction.
  const pending=new AbortController(),options={capture:true,signal:pending.signal}
  for(const type of ['pointerdown','keydown','focusin'])document.addEventListener(type,()=>pending.abort(),options)
  window.addEventListener('pageshow',event=>{
   pending.abort()
   if(!event.persisted&&document.activeElement===document.body&&active.isConnected&&active.getClientRects().length){
    active.focus()
   }
  },options)
 }
 function reset(){
  const focus=document.activeElement
  const summary=focus?.closest('#primary details')?.querySelector('summary')
  close()
  if(!focus?.closest('#primary,.hamb'))return
  const next=phone.matches?$('.hamb'):summary||(focus.matches('.hamb')?$('#primary > a'):focus)
  next?.focus({preventScroll:true})
 }
 phone.addEventListener('change',reset)
 matchMedia('(pointer:coarse) and (orientation:landscape)').addEventListener('change',reset)
}

// Keep the explicit preview switch when going home, without forwarding filters,
// campaign data, article fragments, or form contents.
function initHomeLinks(){
 if(address().searchParams.get('consult')!=='off')return
 for(const link of document.querySelectorAll('#primary>a:first-child,.top .brand')){
  const url=new URL(link.getAttribute('href'),address())
  link.setAttribute('href',url.pathname+'?consult=off')
 }
}

// A same-page Home click should not reload a partially completed enquiry.
// Cross-page navigation still uses the actual link, including a host's base path.
function returnToTop(event,link){
 if(offline||!link?.matches('.front .brand,.front #primary > a[aria-current="page"]')||
    event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||link.target==='_blank')return false
 const home=new URL(link.getAttribute('href'),address())
 event.preventDefault()
 if(home.href!==location.href)history.pushState(null,'',home.href)
 window.scrollTo(0,0)
 const toggle=document.querySelector('.hamb')
 const focus=link.closest('#primary')&&toggle.getClientRects().length?toggle:link
 focus.focus({preventScroll:true})
 return true
}

// Only the isolated visitor build loads this entry point. No data writes, tracking or real enquiry delivery.
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const offline=false,current=location.pathname,filterScope=new AbortController()
// GitHub Pages also serves explicit index.html URLs. Share the canonical
// directory path so the guide lookup and the poster QR agree.
const address=()=>{
 const url=new URL(location.href)
 url.pathname=url.pathname.replace(/(\/)index\.html$/, '$1')
 return url
}
const track=()=>{}
const pageMeta=()=>({})
initHomeLinks()
initNavigation()
document.addEventListener('click',event=>{
 const target=event.target.closest('button,a,summary')
 if(!target)return
 if(returnToTop(event,target))return
 if(target.matches('[data-share]'))share()
 // Avoid reloading a partly filled home form on campaign and index URLs.
 const hero=target.matches('[data-wa=hero]')
 if(data.shareable&&document.getElementById('inquiry')&&
   (hero||target.matches('a[href$="#inquiry"]')&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey)){
  event.preventDefault()
  if(target.matches('dialog a'))$('dialog').close()
  if(location.hash!=='#inquiry')location.hash='inquiry'
  else document.getElementById('inquiry').scrollIntoView()
  focusEnquiry()
  return
 }
 if(target.matches('[data-wa]')&&data.shareable){
  overlay('Plan your China trip','<p>WhatsApp is not connected in this preview. Try the sample form or find our email on the About page.</p><a class="text-link" href="/lanx-travel-preview/#inquiry">Preview the form</a><a class="text-link" href="/lanx-travel-preview/about-us/#contact">Email Lanx Travel</a>')
 }else if(target.matches('[data-wa]'))overlay('Plan your China trip','<p>Enquiries are closed in this preview. You can still explore our family travel guides.</p><a href="/lanx-travel-preview/guides/">Explore travel guides</a>')
 if(target.matches('dialog a'))$('dialog').close()
 if(target.matches('[data-privacy]'))overlay('Privacy',data.shareable?'<p>The sample form stays in this tab. It does not send or store your details. No analytics are enabled. Use sample information only.</p>':'<p>This private preview does not collect enquiries or send analytics. Filter selections may be kept in this tab.</p>')
 if(target.matches('[data-credits]'))overlay('Photo credits',data.credits)
})
if(address().searchParams.get('consult')==='off'){
 document.documentElement.setAttribute('data-contact-disabled','')
}
initHome()
const sampleForm=$('form.lx-form')
if(data.shareable&&sampleForm?.onsubmit){
 $('#form-fallback')?.remove()
 sampleForm.hidden=false
}
initArticle()
watchArticleImages()
filter()

initScrollReveal()
function focusEnquiry(){
 if(location.hash==='#inquiry')document.getElementById('inquiry-title')?.focus({preventScroll:true})
}
window.addEventListener('hashchange',focusEnquiry)

})();