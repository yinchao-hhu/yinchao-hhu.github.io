'use strict'
const $ = id => document.getElementById(id)
const decode = text => Uint8Array.from(atob(text), ch => ch.charCodeAt(0))
const utf8 = new TextEncoder()
const pin = $('pin'), enter = $('enter'), note = $('entry-note'), reveal = $('reveal')
const packet = JSON.parse($('bundle').textContent)
const api = window.crypto && window.crypto.subtle
if (api) enter.disabled = false
else note.textContent = '请用新版浏览器通过 HTTPS 打开此页。'
function clearError(){
 pin.removeAttribute('aria-invalid')
 if(api)note.textContent = ''
}
pin.addEventListener('input',clearError)
reveal.onclick = () => {
 const show = pin.type === 'password'
 pin.type = show ? 'text' : 'password'
 reveal.setAttribute('aria-label', show ? '隐藏密码' : '显示密码')
 reveal.setAttribute('aria-pressed', String(show))
 pin.focus()
}
function decrypt(key,context,bytes){
 return api.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),additionalData:utf8.encode('palette/v1/'+context)},key,bytes.subarray(12))
}
function imageReader(key,assets) {
 const urls=new Map()
 async function get(id) {
  const name=assets[id]
  if(!name || !/^[0-9a-f]{24}\.bin$/.test(name))throw Error('Unknown image')
  const response=await fetch('sealed/'+name,{credentials:'omit'})
  if(!response.ok)throw Error('Unavailable image')
  const data=await decrypt(key,'image/'+id,new Uint8Array(await response.arrayBuffer()))
  return URL.createObjectURL(new Blob([data],{type:'image/webp'}))
 }
 return id=>{
  if(!urls.has(id)) urls.set(id,get(id).catch(error=>{urls.delete(id);throw error}))
  return urls.get(id)
 }
}
function fail(message) {
 pin.readOnly=false
 pin.setAttribute('aria-invalid','true')
 enter.disabled=false
 note.textContent=message
 enter.querySelector('span').textContent='打开图册'
 pin.focus()
 pin.select()
}
$('unlock').addEventListener('submit',async event=>{
 event.preventDefault()
 if(enter.disabled)return
 if(!/^\d{4}$/.test(pin.value))return fail('请输入 4 位数字密码。')
 clearError()
 enter.disabled=true
 pin.readOnly=true
 enter.querySelector('span').textContent='正在打开…'
 let key,album
 try {
  const material=await api.importKey('raw',utf8.encode(pin.value),'PBKDF2',false,['deriveKey'])
  key=await api.deriveKey({name:'PBKDF2',salt:decode(packet.salt),iterations:packet.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
  const buffer=await decrypt(key,'album',decode(packet.data))
  album=JSON.parse(new TextDecoder().decode(buffer))
 }catch(error){
  pin.value=''
  return fail(error.name==='OperationError'?'密码不正确，请重新输入。':'图册未能打开，请刷新后重试。')
 }
 pin.value=''
 document.body.innerHTML=album.layout
 document.documentElement.scrollTop=0
 function conceal(){
  document.body.replaceChildren()
  document.title='嘉禾华府 · 家居搭配册'
 }
 $('lock').onclick=()=>{conceal();location.reload()}
 window.addEventListener('pagehide',conceal,{once:true})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 openGallery(album.plans,imageReader(key,album.assets))
})

function openGallery(catalog,photo) {
const {rooms,diningViews,shapes,stones,woods,cabs,cmap,smap,dining,cupboard,views,defaults,entries}=catalog
const database=new Map(entries)
const icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
function dinner(v,s,f,b){return dining[v][s===2?1:0][s===2?b*2+f:f*4+b*2+s]}
const chosen=defaults.slice()
const details=d=>[rooms[d.r],d.view,d.label].filter((t,i,a)=>a.indexOf(t)===i).join(' · ')
let selected,base,table=35,chair=51,bedcolor=1,windowcolor=0,generation=0
let favorites=[]
try{favorites=JSON.parse(localStorage.getItem('palette.favs.v1')||'[]').filter(x=>database.has(x))}catch{}
function refreshFav(){
 $('count').textContent=favorites.length
 $('saved').classList.toggle('has',favorites.length>0)
 const on=favorites.includes(selected.id)
 $('favorite').setAttribute('aria-pressed',String(on))
 $('favorite').title=on?'取消收藏':'收藏这张图'
 $('favorite').setAttribute('aria-label',$('favorite').title)
}
function flash(message){
 $('toast').textContent=message;$('toast').hidden=false
 clearTimeout(flash.t);flash.t=setTimeout(()=>$('toast').hidden=true,2600)
}
function toggleSave(id){
 if(favorites.includes(id))favorites=favorites.filter(n=>n!==id)
 else favorites.unshift(id)
 try{localStorage.setItem('palette.favs.v1',JSON.stringify(favorites))}catch{flash('当前浏览器仅能临时保存')}
 refreshFav()
}
function previews(container){
 for (const img of container.querySelectorAll('img[data-photo]')) {
  photo(+img.dataset.photo).then(src=>{if(img.isConnected)img.src=src})
   .catch(()=>{if(img.isConnected)img.alt='缩略图加载失败'})
 }
}
function saves(){
 $('list').innerHTML=favorites.length?favorites.map(id=>'<article><button data-jump="'+id+'"><img data-photo="'+id+'" alt="">'+details(database.get(id))+'</button><button data-remove="'+id+'" class="remove" aria-label="移除收藏">'+icon('close')+'</button></article>').join(''):'<p style="grid-column:1/-1">点图片右上角的爱心，就能把喜欢的搭配存到这里。</p>'
 previews($('list'))
}
$('favorite').onclick=()=>{toggleSave(selected.id);flash(favorites.includes(selected.id)?'已加入收藏':'已取消收藏')}
$('saved').onclick=()=>{saves();$('saves').showModal()}
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.jump){$('saves').close();go(+b.dataset.jump)}else{toggleSave(+b.dataset.remove);saves()}}
const button=(n,txt,act,cl='choice')=>'<button type="button" class="'+cl+'" data-id="'+n+'" aria-pressed="'+!!act+'">'+txt+'</button>'
const opts=(title,labels,ids,actual,symbols=[],hint='',key='')=>'<div class="group" role="group" aria-label="'+title+'"><div class="label">'+title+(hint?'<small>'+hint+'</small>':'')+'</div><div class="options" style="--n:'+labels.length+'">'+labels.map((s,j)=>button(ids[j],(symbols[j]?(key==='shape'?icon(symbols[j]):'<span aria-hidden="true" class="symbol '+symbols[j]+'"></span>'):'')+s,j===actual,'choice '+key)).join('')+'</div></div>'
function sibling(d,v){
 if(d.r===3){return views[3][v][1][v===2?windowcolor:(v<2?bedcolor:0)]}
 if(d.g==='table')return dinner(v,d.s,d.f,d.b)
 if(d.g==='cab'||d.g==='open')return v===0?cupboard[(database.get(chair).f*2)+d.b]:[47,39][d.b]
 return v===d.v?d.id:views[d.r][v][1][0]
}
function options(d){
 let html='',names=[],r=d.r
 $('eyebrow').textContent=d.view
 $('title').textContent=r?rooms[r]:d.g==='table'?'餐厅搭配':'餐边柜'
 const {s,f,b}=d
 if(!r){
  const prev=database.get(table), keep=d.g==='open'||(!f&&prev.s===2)
  const a=d.g==='table'?d.id:dinner(prev.v,keep?prev.s:Math.min(1,prev.s),keep?prev.f:f,b)
  html+=opts('查看内容',['桌柜搭配','柜体细节'],[a,d.g==='table'?cupboard[(s===2?0:f)*2+b]:d.id],d.g==='table'?0:1)
  if(d.g==='table'){
   names=diningViews
   html+=opts('餐桌样式',shapes,[0,1,2].map(t=>dinner(d.v,t,f,b)),s,['round','rect','wood'],'','shape')
   html+=opts(s===2?'木桌颜色':s?'桌面瓷板':'转盘瓷板',s===2?woods:stones,[0,1].map(i=>dinner(d.v,s,i,b)),f,s===2?['honey','brown']:smap,s===2?'':'与餐边柜同色')
   html+=opts('餐边柜样式',cabs,[0,1].map(i=>dinner(d.v,s,f,i)),b,cmap)
  }else{
   names=['柜体全貌','双门打开']
   if(!d.v)html+=opts('台面与背板',stones,[0,1].map(i=>cupboard[i*2+b]),f,smap)
   html+=opts('餐边柜样式',cabs,d.v?[47,39]:cupboard.slice(f*2,f*2+2),b,cmap)
   html+=opts('下柜收纳',['关门','双门打开'],[sibling(d,0),sibling(d,1)],d.v,[],d.v?'粉白云纹台面':'')
  }
 }else{
  names=views[r].map(arr=>arr[0])
  const [,ids,ls]=views[r][d.v]
  if(r===2 && ids.length===8){
   // Toggle one option without losing either of the other two.
   const pair=mask=>[ids[d.k & ~mask],ids[d.k | mask]]
   html+=opts(d.question,stones,pair(1),d.k&1,smap)
   html+=opts('抽屉布局',['通长单抽','并排双抽'],pair(2),(d.k>>1)&1)
   html+=opts('抽屉状态',['合上抽屉','拉开抽屉'],pair(4),d.k>>2)
  }else if(r===2&&ids.length===6){
   const variant=d.k%2, state=Math.floor(d.k/2)
   const labels=ls.slice(0,2).map(s=>s.split(' · ')[0])
   html+=opts(d.question,labels,ids.slice(2*state,2*state+2),variant)
   html+=opts('玄关下柜',['关门看整体','日常收纳','拆板检修'],ids.filter((_,k)=>k%2===variant),state)
  }else if(ids.length>1)html+=opts(d.question,ls,ids,d.k,d.material||[])
  else html+=opts('画面',[ls[0]||d.view],[d.id],0)
  if(r===3&&d.v!==2)html+=opts('窗边墙面',['看墙纸','看天鹅绒漆'],[91,92],-1,['fabric','velvet'])
 }
 $('config').innerHTML=html
 $('about').textContent=d.note
 $('views').innerHTML=names.length>1?names.map((title,j)=>{const id=sibling(d,j);return button(id,'<img alt="" data-photo="'+id+'">'+title,d.v===j,'thumb')}).join(''):''
 $('views').hidden=names.length<2
 $('compare').hidden=names.length===1&&d.g==='room'&&views[r][0][1].length===1
}
async function loadPhoto(d){
 const n=++generation
 const ref=base
 $('loading').hidden=true
 $('mainphoto').style.visibility='hidden'
 $('before').style.visibility='hidden'
 const delay=setTimeout(()=>{if(n===generation){$('loading').textContent='正在加载高清图…';$('loading').hidden=false}},440)
 try{
  const [src,other]=await Promise.all([photo(d.id),ref?photo(ref.id):null])
  if(n!==generation)return
  const image=new Image()
  image.src=src
  await image.decode()
  if(n!==generation)return
  clearTimeout(delay);$('loading').hidden=true
  const stage=$('stage')
  stage.style.aspectRatio=image.naturalWidth+'/'+image.naturalHeight
  stage.style.maxHeight=image.naturalWidth/image.naturalHeight<1?'min(77vh, 845px)':'none'
  $('mainphoto').src=image.src;$('mainphoto').alt=details(d)
  $('mainphoto').style.visibility=''
  if(ref){
   $('before').src=other
   $('before').alt=details(ref)
   $('before').style.visibility=''
  }
 }catch{
  if(n===generation){clearTimeout(delay);$('loading').textContent='加载失败，点击重试';$('loading').hidden=false}
 }
}
$('loading').onclick=()=>loadPhoto(selected)
const sameView=(a,b)=>a&&b&&a.r===b.r&&a.g===b.g&&a.v===b.v
function render(d,ref){
 const last=document.activeElement, active=last?.textContent
 const changed=selected?.r!==d.r
 selected=d;base=ref;chosen[d.r]=d.id
 if(!d.r){if(d.g==='table')table=d.id;else if(d.g==='cab')chair=d.id}
 if(d.r===3){if(d.v<2)bedcolor=d.k;else if(d.v===2)windowcolor=d.k}
 if(changed)$('rooms').innerHTML=rooms.map((r,i)=>button(chosen[i],r,i===d.r,'tab')).join('')
 if(changed){const t=$('rooms').children[d.r];$('rooms').scrollLeft=t.offsetLeft-($('rooms').clientWidth-t.offsetWidth)/2}
 options(d);refreshFav()
 if(last&&+last.dataset?.id===d.id&&!changed&&document.activeElement===document.body){const b=[...document.querySelectorAll('button[data-id="'+d.id+'"]')].find(t=>t.textContent===active);if(b)b.focus({preventScroll:true})}
 const comp=!!base
 $('stage').dataset.state=comp?(sameView(d,ref)?'split':'pair'):'single'
 $('compare').setAttribute('aria-pressed',String(comp))
 $('compare').innerHTML=icon('split')+(comp?'结束':'对比')
 for(const el of ['compareui','against','compnote'])$(el).hidden=!comp
 if(comp){
  $('anote').textContent='原搭配 · '+ref.label+(sameView(d,ref)?'　拖动分界线比较':'　并排看两个视角')
  $('slider').value='50';$('stage').style.setProperty('--pct','50%')
 }
 document.title=details(d)+' | 嘉禾华府'
 loadPhoto(d)
 previews($('views'))
}
function go(id,ref=base?.id,method='pushState'){
 const d=database.get(id)||database.get(35)
 let a=database.get(ref)
 if(a?.r!==d.r || a?.id===d.id)a=null
 if(selected?.id===d.id&&base?.id===a?.id)return
 if(method)history[method](null,'','#p='+d.id+(a?'&a='+a.id:''))
 render(d,a)
}
function readhash(){
 const q=new URLSearchParams(location.hash.slice(1))
 go(Number(q.get('p')),Number(q.get('a')),null)
}
window.addEventListener('hashchange',readhash)
for(const el of ['rooms','views','config'])$(el).onclick=e=>{
 const b=e.target.closest('button[data-id]');if(!b)return
 if(el==='rooms'&&b.getAttribute('aria-pressed')==='true')return
 const id=+b.dataset.id
 if(el==='config'&&$('stage').getBoundingClientRect().top<0&&window.innerWidth<881) $('stage').scrollIntoView({block:'start'})
 if(base&&id===base.id){go(id,selected.id);return}
 if(base?.r===2&&base.v===selected.v&&views[2][selected.v][1].length>=4&&el==='config'){
  const ids=views[2][selected.v][1], next=database.get(id)
  // Keep the same difference between both pictures while changing a shared setting.
  if(ids.length===8){go(id,ids[next.k ^ selected.k ^ base.k]);return}
  const comparingVariants=Math.floor(selected.k/2)===Math.floor(base.k/2)
  if(comparingVariants)go(id,ids[next.k^1])
  else if(next.k%2!==selected.k%2)go(id,ids[base.k^1])
  else go(id)
  return
 }
 if(base&&base.g==='table'&&selected.g==='table'&&el==='views'){go(id,sibling(base,database.get(id).v));return}
 go(id)
}
$('slider').oninput=()=>{$('stage').style.setProperty('--pct',$('slider').value+'%')}
$('compare').onclick=()=>{
 if(base){go(selected.id,null);return}
 const d=selected
 let other
 if(d.g==='table') other=dinner(d.v,d.s===0?1:d.s===1?0:2,d.s===2?1-d.f:d.f,d.b)
 else if(d.g==='cab')other=cupboard[d.f*2+1-d.b]
 else if(d.g==='open')other=[47,39][1-d.b]
 else {
  const arr=views[d.r][d.v][1]
  other=arr.length>1?arr[d.k^1]:sibling(d,(d.v+1)%views[d.r].length)
 }
 go(other,d.id)
}
$('endcompare').onclick=()=>go(selected.id,null)
$('copy').onclick=async()=>{
 const link=location.href.split('#')[0]+'#p='+selected.id+(base?'&a='+base.id:'')
 try{await navigator.clipboard.writeText(link);flash('已复制当前搭配链接')}catch{ $('url').value=link;$('sharebox').showModal();$('url').select() }
}
for(const item of document.querySelectorAll('.close'))item.onclick=()=>item.closest('dialog').close()
let scale=1,fit=1,drag
const sc=$('scroller'),big=$('large')
function enlarge(to,reset=false){
 const old=scale,xc=(sc.scrollLeft+sc.clientWidth/2)/Math.max(1,big.width),yc=(sc.scrollTop+sc.clientHeight/2)/Math.max(1,big.height)
 fit=Math.min(sc.clientWidth/big.naturalWidth,sc.clientHeight/big.naturalHeight,1)
 scale=reset?fit:Math.max(fit,Math.min(3,to))
 big.style.width=Math.round(big.naturalWidth*scale)+'px'
 $('percent').textContent=Math.round(scale*100)+'%'
 $('smaller').disabled=scale<=fit;$('larger').disabled=scale>=3
 sc.scrollLeft=big.width*(reset||old===fit ? .5 : xc)-sc.clientWidth/2
 sc.scrollTop=big.height*(reset||old===fit ? .5 : yc)-sc.clientHeight/2
}
async function showLarge(){
 const requested=selected
 let src
 try{src=await photo(requested.id)}catch{flash('大图暂时无法加载，请重试');return}
 if(requested!==selected||$('light').open)return
 $('bigtitle').textContent=big.alt=details(selected);big.onload=()=>enlarge(1,true)
 $('light').showModal();big.src=src
 if(big.complete&&big.naturalWidth)enlarge(1,true)
}
$('full').onclick=$('mainphoto').onclick=showLarge
$('percent').onclick=big.ondblclick=()=>enlarge(scale===fit?(fit<.95?1:1.8):fit)
$('larger').onclick=()=>enlarge(scale*1.5)
$('smaller').onclick=()=>enlarge(scale/1.5)
sc.onpointerdown=e=>{if(e.pointerType!=='mouse')return;drag=[e.clientX+sc.scrollLeft,e.clientY+sc.scrollTop];sc.setPointerCapture(e.pointerId)}
sc.onpointermove=e=>{if(!drag)return;sc.scrollLeft=drag[0]-e.clientX;sc.scrollTop=drag[1]-e.clientY}
sc.onlostpointercapture=()=>drag=null
window.addEventListener('resize',()=>{if($('light').open)enlarge(1,true)})
window.addEventListener('keydown',e=>{if(!$('light').open)return;if(e.key==='+'||e.key==='=')enlarge(scale*1.5);if(e.key==='-')enlarge(scale/1.5)})
readhash()

}
