'use strict';
const $=id=>document.getElementById(id);
const icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const url=i=>'media/'+i+'.webp';
const rooms=['餐厅','客厅','玄关','主卧','北向书房','南向次卧','长辈房','阳台','卫生间'];
const diningViews=['面向厨房','阳台全景','餐厅转角','餐边柜正面'];
const shapes=['圆桌','长方瓷板桌','长方木桌'];
const stones=['粉白云纹','淡冰绿'],woods=['浅暖棕','黑胡桃'],cabs=['奶白拼色','北美黑胡桃'];
const cmap=['cream','brown'],smap=['rose','jade'];
const database=new Map();
const put=(id,d)=>{if(database.has(id))throw Error(id);database.set(id,{id,...d})};
const dining=[
 [[35,60,42,40,36,89,87,88],[41,205,206,34]],
 [[62,63,64,65,66,67,68,69],[200,201,202,53]],
 [[77,78,79,80,81,82,83,84],[208,209,210,211]],
 [[37,70,71,72,73,74,75,76],[212,213,214,215]]
];
function dinner(v,s,f,b){return dining[v][s===2?1:0][s===2?b*2+f:f*4+b*2+s]}
for(let v=0;v<4;v++)for(let s=0;s<3;s++)for(let f=0;f<2;f++)for(let b=0;b<2;b++){
  const id=dinner(v,s,f,b)
  put(id,{r:0,g:'table',v,s,f,b,view:diningViews[v],label:[shapes[s],(s===2?woods:stones)[f],cabs[b]+'柜'].join(' · '),
    note:['圆桌中间放一块瓷板转盘，转盘与餐边柜台面、背板选同一种纹理。','长方桌整面铺瓷板，长边与厨房推拉门平行。餐边柜台面和背板与桌面同色。','这组保留整块木桌面，餐边柜台面和背板统一用粉白云纹。'][s]})
}
const cupboard=[51,52,85,86];
cupboard.forEach((id,j)=>put(id,{r:0,g:'cab',v:0,f:j>>1,b:j%2,view:'餐边柜近景',label:cabs[j%2]+'柜 · '+stones[j>>1],note:'移开餐桌看整柜。左边是通高柜，中间留操作台，下方双门与右侧三抽并排。'}))
;[47,39].forEach((id,b)=>put(id,{r:0,g:'open',v:1,b,f:0,view:'双门打开',label:cabs[b]+'柜 · 叠凳收纳',note:'两扇门同时打开，中间不设隔板和立柱，右边保留三只抽屉。这里用粉白台面演示柜内收纳。'}))
const views={};
function group(r,list){
 views[r]=list
 list.forEach(([name,ids,options,hint,material,question],v)=>ids.forEach((id,k)=>put(id,{r,g:'room',v,k,view:name,label:options[k]||name,note:Array.isArray(hint)?hint[k]:hint,material,question})))
}
group(1,[
 ['电视墙',[3,31],['不加壁灯','加暖光壁灯'],'壁灯落在电视左侧的金属包边上。电视墙下方保留竖向金属管，右端是双拱玻璃柜。',null,'包边灯光'],
 ['望向阳台',[45],[],'从餐桌望向阳台，电视墙在左，沙发在右。'],
 ['沙发墙',[4],[],'浅奶驼皮沙发上方保留吊顶和两盏射灯。'],
 ['靠窗一角',[5],[],'焦糖色躺椅与沙发错开，深色金属包框衔接阳台。']
])
group(2,[['入户端景',[15],['全黑胡桃'],'通顶柜、悬空双抽和置物区背板统一用黑胡桃。灯光照亮随手放钥匙的小台面。']])
group(3,[
 ['进门视角',[93,90],['奶白门板','黑胡桃门板'],'进门正对睡衣区。左侧绕入主卫，右边床尾朝入口，床头靠前方的可可蛋奶色天鹅绒漆墙。',cmap,'衣柜配色'],
 ['衣柜正面',[56,57],['奶白门板','黑胡桃门板'],'三扇通顶宽门一直做到右墙。睡衣挂在高柜的竖向端板上，下方接四抽矮柜。',cmap,'衣柜配色'],
 ['飘窗两侧',[91,92],['保留墙纸','天鹅绒漆'],'对照窗洞左右两块墙。保留灰米色织纹，或改刷与床头墙呼应的可可蛋奶色天鹅绒漆。',['fabric','velvet'],'窗侧墙面'],
 ['床尾九斗柜',[11],[],'面向飘窗时床头在左，九斗柜在右，正对床尾。']
])
group(4,[['从门口看',[19],[],'衣柜尽头竖放古筝。电脑桌靠左，飘窗留空。'],['书桌正面',[23],[],'黑胡桃桌板下放独立抽屉柜。显示器下的长架放手柄、摆件和掌机。'],['回看房门',[12],[],'靠窗的三层架依次放置 3D 打印机、激光打印机和防潮箱。']])
group(5,[['转角衣柜',[13,22],['成品双柜','定制 L 形柜'],'两种方案都在外端放旋转全身镜。定制柜短边采用完整柜门。',['brown','cream'],'衣柜样式'],['书桌与妆台',[14],[],'书桌和梳妆台分开，靠窗留一面独立梳妆镜。']])
group(6,[['门口看飘窗',[16],['胡桃木与浅米色'],'入口短墙遮住一部分床头，衣柜靠右墙，飘窗留坐垫。']])
group(7,[['东侧洗护',[8,25],['两台小乌梅','小乌梅＋洗鞋机'],['内衣和袜子每天都洗，两台小乌梅便于分开处理。鞋子可选耐脏的黑色款，或送洗鞋店。','备选方案在下层放抽屉式洗鞋机，相应少了一台日常洗护设备。'],null,'设备组合'],['吊柜打开',[6],[],'洗护设备上方设双门收纳，常用洗涤用品集中放置。'],['西侧行李柜',[9],[],'底部留出完整高度，便于取放行李箱。']])
group(8,[['主卫',[18,21],['合上柜门','打开柜门'],'镜子左侧是胡桃木镜柜。打开靠镜面的柜门，可看见嵌入式美妆冰箱。',null,'镜柜收纳'],['公卫',[17],[],'左侧留整面镜子，右侧浅色柜门与下方石材呼应。']])
const defaults=[35,31,15,90,23,13,16,8,18]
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
function saves(){
 $('list').innerHTML=favorites.length?favorites.map(id=>'<article><button data-jump="'+id+'"><img src="'+url(id)+'" alt="">'+details(database.get(id))+'</button><button data-remove="'+id+'" class="remove" aria-label="移除收藏">'+icon('close')+'</button></article>').join(''):'<p style="grid-column:1/-1">点图片右上角的爱心，就能把喜欢的搭配存到这里。</p>'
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
  if(ids.length>1)html+=opts(d.question,ls,ids,d.k,d.material||[])
  else html+=opts('画面',[ls[0]||d.view],[d.id],0)
  if(r===3&&d.v!==2)html+=opts('窗边墙面',['看墙纸','看天鹅绒漆'],[91,92],-1,['fabric','velvet'])
 }
 $('config').innerHTML=html
 $('about').textContent=d.note
 $('views').innerHTML=names.length>1?names.map((title,j)=>{const id=sibling(d,j);return button(id,'<img alt="" src="'+url(id)+'">'+title,d.v===j,'thumb')}).join(''):''
 $('views').hidden=names.length<2
 $('compare').hidden=names.length===1&&d.g==='room'&&views[r][0][1].length===1
}
function loadPhoto(d){
 const n=++generation
 $('loading').hidden=true
 const delay=setTimeout(()=>{if(n===generation){$('loading').textContent='正在加载高清图…';$('loading').hidden=false}},440)
 const image=new Image()
 image.onload=()=>{
  if(n!==generation)return
  clearTimeout(delay);$('loading').hidden=true
  const stage=$('stage')
  stage.style.aspectRatio=image.naturalWidth+'/'+image.naturalHeight
  stage.style.maxHeight=image.naturalWidth/image.naturalHeight<1?'min(77vh, 845px)':'none'
  $('mainphoto').src=image.src;$('mainphoto').alt=details(d)
 }
 image.onerror=()=>{if(n===generation){clearTimeout(delay);$('loading').textContent='加载失败，点击重试';$('loading').hidden=false}}
 image.src=url(d.id)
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
  $('before').src=url(ref.id);$('before').alt=details(ref)
  $('anote').textContent='原搭配 · '+ref.label+(sameView(d,ref)?'　拖动分界线比较':'　并排看两个视角')
  $('slider').value='50';$('stage').style.setProperty('--pct','50%')
 }
 document.title=details(d)+' | 栖居'
 loadPhoto(d)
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
  other=arr.length>1?arr[1-d.k]:sibling(d,(d.v+1)%views[d.r].length)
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
function showLarge(){
 $('bigtitle').textContent=big.alt=details(selected);big.onload=()=>enlarge(1,true)
 $('light').showModal();big.src=url(selected.id)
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
