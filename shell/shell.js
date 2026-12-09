import {copyDigest} from './wrong-log.js'
import {items,owned,choices,categories,subjects,portrait,companionGifts} from './wardrobe.js'
import {familyStores,observations,paperResults,decode,phaseSummary} from './store.js'
import {illustrate} from './art.js'
import {esc} from './play.js'
import {reviewCards} from './review-registry.js'
import {createReader} from '../cards/english-clue-shop/reader.js'
const app=document.querySelector('#app'),dialog=document.querySelector('#drawer'),family=document.querySelector('#family')
const stores=familyStores(localStorage), badges=['未开始','懂了','通了','精通']

let catalog,profile,filter='全部',cleanup,active=null,serial=0
function notify(s){document.querySelector('#notice').textContent=s}
function badge(c){const n=c.state.cleared||0;return badges[n>=3&&c.observation==='独立完成'?3:Math.min(n,2)]}
const closetDialog=document.querySelector('#closet')
let category='hair',rewardSlot=null,newItem=null
function lobbyWardrobe(){
 const w=stores.current.closet(),master=w.pending.find(slot=>slot.endsWith(':mastered'))
 const prompt=master?'晋升学习之柱！有 1 件专属装扮待挑选':w.pending.length?'有新装扮可以挑啦！':''
 return `<section class="closet-card">${portrait(w.wear)}<div><h2>我的鬼灭小队员</h2><p>闯关奖励已领 ${Object.keys(w.claimedSlots).length}/12 份</p><button data-closet="open">打开衣橱换装</button>${prompt?`<button class="primary" data-prize="${master??w.pending[0]}">${prompt}</button>`:''}</div></section>`
}
function drawCloset(){
 const w=stores.current.closet()
 const heading=rewardSlot?'自选一件和风新装扮':newItem?'收到新装扮啦！':'我的衣橱'
 const head=`<div class="familyhead"><h2>${heading}</h2><button data-close>关闭</button></div>`
 if(rewardSlot && w.pending.includes(rewardSlot)){
   const [id,kind,n]=rewardSlot.split(':')
   closetDialog.innerHTML=head+'<p>'+subjects[id]+(kind==='mastered'?'之柱 · 家长看到你独立完成啦！':' · 第 '+(Number(n)+1)+' 阶，每一步都是自己完成的！')+'</p><div class="prizes">'+choices(w,rewardSlot).map(item=>
     `<button data-claim="${item.id}">${portrait({...w.wear,[item.type]:item.id})}<span>${item.name}</span></button>`).join('')+'</div>'
 }else if(newItem){
   const gifts=companionGifts(newItem.id).map(item=>item.name)
   closetDialog.innerHTML=head+portrait({...w.wear,[newItem.type]:newItem.id})+'<p>'+newItem.name+'已经收进衣橱。'+(gifts.length?'你还可以试戴'+gifts.join('、')+'！':'')+'</p><button class="primary" data-equip="'+newItem.id+'">现在就穿上</button>'
 }else{
   const available=items.filter(item=>item.type===category&&owned(w).includes(item.id))
   const unlockTip=category==='charm' && available.length===1?'<p>挑到新羽织或新伙伴，就有随身佩饰可以戴啦。</p>':''
   closetDialog.innerHTML=head+portrait(w.wear)+'<nav class="filters">'+Object.entries(categories).map(([key,name])=>
     `<button data-category="${key}" aria-pressed="${category===key}">${name}</button>`).join('')+'</nav>'+unlockTip+'<div class="closet-items">'+available.map(item=>
     `<button data-equip="${item.id}" aria-pressed="${w.wear[category]===item.id}">${portrait({...w.wear,[category]:item.id},category)}<span>${item.name}${w.wear[category]===item.id?' ✓':''}</span></button>`).join('')+'</div>'
 }
}
function openCloset(slot=null){
 rewardSlot=slot;newItem=null;drawCloset()
 if(!closetDialog.open)closetDialog.showModal()
}
closetDialog.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-close')){closetDialog.close();return}
 if(b.dataset.category)category=b.dataset.category
 if(b.dataset.claim && stores.current.claim(rewardSlot,b.dataset.claim)){
   newItem=items.find(i=>i.id===b.dataset.claim);rewardSlot=null
 }
 if(b.dataset.equip && stores.current.equip(b.dataset.equip)){
   category=items.find(i=>i.id===b.dataset.equip).type;newItem=null
 }
 drawCloset()
}
closetDialog.onclose=()=>{if(!active&&catalog)home()}
function stageResult(result){
 if(result==='practice'){
   const note=document.createElement('p');note.className='thinking';note.setAttribute('role','status')
   note.textContent='这次把思路学通啦！下次不看思路，每题第一次就做对，就能挑一件新装扮哦。'
   app.querySelector('.gamepaper')?.prepend(note)
 }else openCloset(result)
}
function home(){
 serial++;cleanup?.();cleanup=null;active=null
 const cards=catalog.filter(c=>filter==='全部'||c.subject===filter)
 app.innerHTML=`<section class="hero"><canvas aria-hidden="true"></canvas><div><h1>今天，去哪里冒险？</h1><p>挑一张卡带，开始你的小岛之旅。</p></div></section>${lobbyWardrobe()}<div class="library"><h2>我的游戏卡带</h2><nav class="filters" aria-label="科目">${['全部','数学','英语','语文'].map(s=>`<button data-filter="${s}" aria-pressed="${s===filter}">${s}</button>`).join('')}</nav></div><div class="shelf">${cards.map(c=>`<button class="cart ${esc(c.art)}" data-card="${esc(c.id)}"><canvas aria-hidden="true"></canvas><span class="cardbody"><span class="meta"><span>${esc(c.subject)}</span><small>✧ ${badge(stores.current.card(c.id))}${badge(stores.current.card(c.id))==='精通'?' · '+esc(c.subject)+'之柱':''}</small></span><strong>${esc(c.title)}</strong><span class="desc">${esc(c.description)}</span><span class="enter">打开卡带 <b>↗</b></span></span></button>`).join('')}</div>`
 illustrate(app.querySelector('.hero canvas'),'island')
 app.querySelectorAll('.cart').forEach((b,i)=>illustrate(b.querySelector('canvas'),cards[i].art))
}
async function openCard(c){
 cleanup?.();cleanup=null;active=c.id;const ticket=++serial,sessionStore=stores.current
 try{const plugin=await import(new URL(c.entry,document.baseURI));if(serial!==ticket)return
 const reviewAPI=reviewCards.has(c.id)?{
   reviewSummary:()=>sessionStore.reviewSummary(c.id),
   reserveProblem:(mode,problem,options)=>sessionStore.reserveProblem(c.id,mode,problem,options),
   finishProblem:(mode,problem)=>sessionStore.finishProblem(c.id,mode,problem),
   scheduleReview:entry=>sessionStore.scheduleReview(c.id,entry),
   recordGuided:entry=>sessionStore.recordGuided(c.id,entry),
   recordReviewAttempt:entry=>sessionStore.recordReviewAttempt(c.id,entry)
 }:{}
 cleanup=plugin.mount(app,{...reviewAPI,recordWrong:entry=>sessionStore.recordWrong(c.id,c.subject,entry),loadState:()=>sessionStore.card(c.id).state,stageResult,summary:c.id==='math-word-detective'?()=>phaseSummary(sessionStore.card(c.id)):undefined,saveState:(s,proof)=>sessionStore.save(c.id,s,proof),recordSession:s=>sessionStore.record(c.id,s),exit:home});window.scrollTo(0,0)
 }catch(e){home();notify('卡带暂时没打开：'+e.message)}
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.closet)openCloset();if(b?.dataset.prize)openCloset(b.dataset.prize);if(b?.dataset.filter){filter=b.dataset.filter;home()}if(b?.dataset.card)openCard(catalog.find(c=>c.id===b.dataset.card))})
function togglePreview(){
 if(!catalog||!profile)return
 stores.toggle()
 document.querySelector('#preview-banner').hidden=!stores.preview
 document.querySelector('#preview').textContent=stores.preview?'退出家长试玩':'家长试玩模式'
 if(dialog.open)dialog.close()
 home()
}
document.querySelector('#preview').onclick=togglePreview
const englishPaperReader=createReader(globalThis.window,message=>{
 const status=family.querySelector('[data-paper-audio-status]')
 if(status)status.textContent=message
})
function stopPaperAudio(){
 if(englishPaperReader.status)englishPaperReader.stop()
}
dialog.addEventListener('close',stopPaperAudio)
// A parent may fold the answer while the example is still speaking.
family.addEventListener('toggle',event=>{
 if(event.target.hasAttribute?.('data-audio-answer') && !event.target.open)stopPaperAudio()
},true)

function displayResult(config, result, kind, note='') {
 if(config.reading) {
   if(kind==='paperCheck')return result.replace('写对','答全')
   return result.replace('写对',kind==='nextDayIndependent'?'选对新题':'做对')
 }
 if(kind==='paperCheck' && config.spokenOption && note==='口头作答')return result.replace('写对','说对')
 if(kind!=='paperCheck' && !config.writtenRows)return result.replace('写对','做对')
 return result
}
function recentEvidence(config,history,kind,heading,empty) {
 const rows=history.filter(entry=>entry.kind===kind).reverse()
 const line=entry=>{
   const result=displayResult(config,entry.result,kind,entry.note)
   return `<li><time>${esc(entry.date)}</time> · ${esc(config.problemLabel(entry.problem))} · ${esc(result)}${entry.note?' — '+esc(entry.note):''}</li>`
 }
 const earlier=rows.length>1
   ? `<details><summary>更早的记录（${rows.length-1}）</summary><ul>${rows.slice(1).map(line).join('')}</ul></details>`
   : ''
 return `<section class="review-evidence" data-review-evidence="${kind}"><h4>${heading}</h4>${rows.length?'<ul>'+line(rows[0])+'</ul>'+earlier:'<p>'+empty+'</p>'}</section>`
}
function nextReviews(review,config,draft) {
 const active=draft?.date===review.today && draft.problem===review.active.retest ? draft.problem : null
 return review.pending.map(entry=>{
   const count=entry.consecutiveIndependent
   const pace=count>=2?'已降频':'继续复测'
   const skill=config.skillNames[entry.skillId]||entry.skillId
   const error=config.errorNames[entry.lastErrorType]
   const hasFresh=!config.hasFresh || config.hasFresh(entry.skillId,review.seen,active)
   const schedule=hasFresh ? pace+'<br>下次复测 '+esc(entry.dueDate) : '这组新题都练过啦'
   return `<p class="review-due"><b>${esc(skill)}</b> · 连续 ${count} 次独立做对 · ${schedule}${error?' · 上次需要帮助的地方：'+esc(error):''}</p>`
 }).join('')
}
function paperReference(rows) {
 const {top,bottom,ones,tens,tensBags,total}=rows
 const width=String(total).length+2
 const align=n=>String(n).padStart(width)
 const multiply='×'+String(bottom).padStart(width-1)
 const second=String(tens/10).padStart(width-1)+' '
 const line='─'.repeat(width)
 const written=[align(top),multiply,line,align(ones),second,line,align(total)].join('\n')
 return `<details data-paper-answer><summary>看两行竖式参考</summary><pre class="paper-reference">${esc(written)}</pre><ul><li>第二行算的是 ${tensBags} 份，共 ${tens}。纸上写 ${tens/10} 时，末位对准十位，个位留空；也可以写完整的 ${tens}。</li><li>如果改过一行，再看看总数：${ones} ＋ ${tens} ＝ ${total}。</li></ul></details>`
}
function languageReference(config,item,attrs) {
 const audio=config.audio && item.sample
   ? `<button class="listen" data-paper-action="listen" ${attrs} ${englishPaperReader.supported?'':'disabled'}>🔊 听示范</button>
      <span role="status" data-paper-audio-status>${englishPaperReader.supported?'':'本设备不支持朗读'}</span>`
   : ''
 return `<details data-paper-answer ${config.audio?'data-audio-answer':''}><summary>答完再看核对单</summary>
   ${item.sample?`<p lang="${config.audio?'en':'zh-CN'}">${esc(item.sample)}</p>`:''}${audio}
   <ul>${item.checklist.map(point=>`<li>${esc(point)}</li>`).join('')}</ul></details>`
}
function paperCheck(id,config,review,statusMessage) {
 const item=config.getPaper(review.active.paper)
 const cardAttr=`data-paper-card="${esc(id)}"`
 let controls=`<button data-paper-action="start" ${cardAttr}>${config.startLabel}</button>`
 if(item){
   const attrs=`${cardAttr} data-problem="${esc(item.id)}"`
   const mode=config.spokenOption
     ? `<label>这次怎么答<select data-paper-medium ${attrs}><option value="写在纸上">写一句</option><option value="口头作答">说一句</option></select></label>`
     : ''
   const reference=item.rows?paperReference(item.rows):languageReference(config,item,attrs)
   const results=paperResults.map(result=>`<button data-paper-result="${result}" ${attrs}>${esc(displayResult(config,result,'paperCheck'))}</button>`).join('')
   controls=`${item.passage?`<p class="paper-passage">${esc(item.passage)}</p>`:''}
     <div class="paper-prompt"><strong data-paper-problem="${esc(item.id)}">${esc(item.prompt)}</strong><button data-paper-action="swap" ${attrs}>换一道</button></div>
     ${reference}${mode}<div class="paper-results">${results}</div>`
 }
 return `<section class="paper-check"><h4>${esc(config.paperTitle)}</h4><p>${esc(config.instruction)}</p>${controls}<p class="paper-status" role="status">${esc(statusMessage)}</p></section>`
}
function renderReview(id,review,statusMessage,draft) {
 const config=reviewCards.get(id)
 return `<div class="family-review" data-review-card="${esc(id)}">
   ${recentEvidence(config,review.history,'sameDayGuided','当天看思路后做对','还没有看过帮助后做对的记录。')}
   ${recentEvidence(config,review.history,'nextDayIndependent','隔天换题独立做对','还没有隔天独立做对的记录。')}
   ${nextReviews(review,config,draft)}
   ${recentEvidence(config,review.history,'paperCheck',config.spokenOption||config.reading?'家长抽查记录':'纸笔抽查记录','待观察。')}
   ${paperCheck(id,config,review,statusMessage)}
 </div>`
}
function handlePaper(button) {
 const {paperCard:id,paperResult:result,paperAction:action,problem}=button.dataset
 const config=reviewCards.get(id)
 if(!config)return
 const store=stores.current, review=store.reviewSummary(id)
 const item=config.getPaper(problem)
 if(action==='swap' && problem && problem!==review.active.paper){
   renderFamily('这道题已经换过或记过了。',id);return
 }
 if(action==='listen'){
   if(config.audio && item && review.active.paper===problem)englishPaperReader.speak(item.sample)
   return
 }
 const selector=`[data-paper-card="${id}"]`
 let status,focus
 if(result) {
   const mode=family.querySelector('[data-paper-medium]'+selector)
   const note=config.spokenOption && mode?.value==='口头作答'?'口头作答':''
   const saved=item && store.recordPaperCheck(id,{problem,result,skillId:item.skillId,note})
   status=saved?'已记下 · '+displayResult(config,result,'paperCheck',note)+'。':'这道题已经换过或记过了。'
   focus='[data-paper-action="start"]'
 } else {
   const next=config.pickPaper(review.seen)
   if(!next)status='这组抽查题已经都见过了。'
   else {
     const reserved=store.reserveProblem(id,'paper',next,{replace:action==='swap'||!config.getPaper(review.active.paper)})
     status=reserved?'':'这道题刚刚已用过，请再换一道。'
   }
   focus='[data-paper-action="swap"]'
 }
 renderFamily(status,id)
 family.querySelector(focus+selector)?.focus?.({preventScroll:true})
}

function renderFamily(paperStatus="",statusCard=""){
 stopPaperAudio()
 family.innerHTML=`<div class="familyhead"><h2>家长记录</h2><button id="close">关闭</button></div><p>三科轮流，每周一共抽看 1～2 次，每次挑一道就好。</p><button id="family-preview">${stores.preview?'退出家长试玩':'家长试玩模式'}</button><section class="wrong-copy"><button id="copy-wrong">📋 一键复制错题本给 AI</button><details><summary>查看或编辑要复制的文字</summary><textarea id="wrong-preview" aria-label="要复制的错题摘要">${esc(stores.current.wrongDigest())}</textarea></details><p role="status" id="wrong-status">复制后，由你粘贴到圆桌。每张卡保留最近 80 条明细。</p></section><details><summary>期中薄弱点 · 原报告摘录</summary><p>${esc(profile.source)} · ${esc(profile.scope)}</p>${profile.subjects.map(s=>`<h3>${esc(s.subject)} · 第 ${esc(s.page)} 页</h3><ul>${s.facts.map(f=>'<li>'+esc(f)+'</li>').join('')}</ul>`).join('')}</details>${catalog.map(c=>{
 const data=stores.current.card(c.id)
 return `<section class="record"><h3>${esc(c.title)} <small>${badge(data)}</small></h3>${['数学','语文'].includes(c.subject)?'<p>两张'+esc(c.subject)+'卡分开记进度，共用四次装扮奖励。</p>':''}${c.id==='math-word-detective'?'<p><b>本轮四步</b><br>'+esc(phaseSummary(data))+'</p>':''}<label>纸笔 / 口头迁移 <select data-id="${esc(c.id)}">${observations.map(o=>`<option ${data.observation===o?'selected':''}>${o}</option>`).join('')}</select></label>${reviewCards.has(c.id)?renderReview(c.id,stores.current.reviewSummary(c.id),statusCard===c.id?paperStatus:'',data.state.languageReviewDraft):''}${c.transferGuide?'<details><summary>游戏外任务怎么核对</summary><p>'+esc(c.transferGuide)+'</p></details>':''}<details><summary>游玩摘要（${data.sessions.length}）</summary>${data.sessions.slice().reverse().map(s=>`<p><b>${esc(s.task)}</b><br>首次：${esc(s.first)} · ${s.usedHint===undefined?(s.hint?'旧版：显示过线索':'旧版：未显示线索'):(s.usedHint?'点过看思路':'未点看思路')}${s.independent===null?'':' · 新情境'+(s.independent?'独立完成':'借助练习完成')}${s.outcome?' · '+esc(s.outcome):''}</p>`).join('')||'<p>还没有完成的小任务。</p>'}</details></section>`
 }).join('')}<section class="backup"><button id="export">导出备份</button><label class="file">导入存档<input id="import" type="file" accept=".json,application/json"></label><p>存档存在当前浏览器。导入会替换本机记录。</p>${stores.preview?'':'<button id="clear-all">清空全部记录</button>'}<p id="result"  role="status"></p></section>`
}
document.querySelector('#parent').onclick=()=>{if(!catalog||!profile)return;renderFamily();dialog.showModal()}
family.onclick=e=>{
 const button=e.target.closest?.('button')??e.target
 if(button.dataset?.paperAction||button.dataset?.paperResult){handlePaper(button);return}
 if(button.id==='copy-wrong'){
   const field=family.querySelector('#wrong-preview')
   let clipboard
   try{clipboard=globalThis.navigator?.clipboard}catch{}
   return copyDigest(field.value,clipboard,field,family.querySelector('#wrong-status'))
 }
 if(e.target.id==='family-preview'){togglePreview();return}
 if(e.target.id==='clear-all'&&stores.clear(message=>confirm(message))){home();renderFamily();family.querySelector('#result').textContent='已清空本机学习记录。'}
 if(e.target.id==='close')dialog.close()
 if(e.target.id==='export'){const url=URL.createObjectURL(new Blob([stores.current.export()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='学习岛存档.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
}
family.onchange=async e=>{
 if(e.target.hasAttribute?.('data-paper-medium')){
   const config=reviewCards.get(e.target.dataset.paperCard)
   for(const button of e.target.closest('.paper-check').querySelectorAll('[data-paper-result]')){
     button.textContent=displayResult(config,button.dataset.paperResult,'paperCheck',e.target.value)
   }
   return
 }
 if(e.target.matches('select')){stores.current.observe(e.target.dataset.id,e.target.value);renderFamily();if(!active)home()}
 if(e.target.id==='import'&&e.target.files[0]){try{const dest=stores.current;const raw=await e.target.files[0].text();if(dest!==stores.current)return;decode(raw)
 if(!confirm('用这份存档替换当前设备上的学习记录？'))return
 stores.current.import(raw);home();renderFamily();family.querySelector('#result').textContent='已导入存档。'
 }catch(err){family.querySelector('#result').textContent='导入失败：'+err.message}finally{e.target.value=''}}
}
async function read(path){const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
try{[catalog,profile]=await Promise.all([read('./catalog.json'),read('./profile/midterm-weakness.json')]);home()}
catch(e){app.textContent='学习岛没有打开。请用网页地址重新进入。';notify(e.message)}
if(typeof navigator!=='undefined'&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){navigator.serviceWorker.register('./sw.js').catch(()=>{})}
